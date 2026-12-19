// Demo gateway HTTP handler implementing website/demo/openapi.yaml.
// Pure wiring: store (admission, ownership, expiry), credentials, Telegram, runtime client.
// Never logs or returns passwords, tokens, cookies, secrets or request bodies.

import { isIP } from 'node:net';
import { createHash } from 'node:crypto';
import {
  generateKey,
  safeEqual,
  hashPassword,
  sealSecret,
  unsealSecret,
  validatePassword,
  verifyPassword,
} from './credentials.mjs';
import { ACTIVE_STATES, EXTENSION_MS, SESSION_TTL_MS, hostLabel, sha256hex } from './store.mjs';
import * as defaultTelegram from './telegram.mjs';

export const API_PREFIX = '/demo/api/v1';
const SESSION_ID_RE = /^ses_[A-Za-z0-9_-]{22,64}$/;
const TEMPLATE_ID_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;
const COOKIE_VALUE_RE = /^[A-Za-z0-9_-]{43}$/;
const USERNAME_RE = /^[a-zA-Z0-9_-]{3,40}$/;
const TG_TOKEN_RE = /^[0-9]{5,16}:[A-Za-z0-9_-]{30,50}$/;
const SETUP_COOKIE = 'demo_setup';
const SESSION_COOKIE = 'demo_session';
const BODY_LIMIT = 4096;
const INGRESS_BODY_LIMIT = 64 * 1024;
const LOGIN_WINDOW_MS = 15 * 60_000;
const LOGIN_IP_LIMIT = 5;
const LOGIN_SESSION_LIMIT = 30;
const GENERAL_WINDOW_MS = 60_000;
const GENERAL_IP_LIMIT = 120;
const INGRESS_SESSION_LIMIT = 60;
const INGRESS_GLOBAL_LIMIT = 600;
const MAX_TRACKED_KEYS = 50_000;
const CLEANUP_LEASE_MS = 60_000;
const CLEANUP_BACKOFF_BASE_MS = 15_000;
const CLEANUP_BACKOFF_MAX_MS = 15 * 60_000;
const RETENTION_MS = 24 * 3600_000;
const MAX_REPLY_CHARS = 4096;

const STATUS = {
  invalid_request: 400, unknown_template: 400, telegram_token_invalid: 400,
  unauthenticated: 401, invalid_credentials: 401,
  origin_forbidden: 403, setup_forbidden: 403,
  session_not_found: 404,
  owner_already_bound: 409, owner_not_bound: 409, already_extended: 409, telegram_already_configured: 409,
  session_expired: 410,
  payload_too_large: 413,
  ip_quota_exceeded: 429, rate_limited: 429,
  telegram_unavailable: 502,
  global_capacity_exceeded: 503, deployment_unavailable: 503,
};

class ApiError extends Error {
  constructor(code, message, retryAfterSeconds = null, status = STATUS[code]) {
    super(message);
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const iso = (ms) => new Date(ms).toISOString();

// ---- configuration -------------------------------------------------------------------------

function need(env, name, errors) {
  const v = env[name];
  if (typeof v !== 'string' || v.trim() === '') {
    errors.push(`${name} is required`);
    return null;
  }
  return v.trim();
}

function intIn(env, name, min, max, errors) {
  const v = need(env, name, errors);
  if (v === null) return null;
  const n = /^\d+$/.test(v) ? Number(v) : NaN;
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    errors.push(`${name} must be an integer in [${min}, ${max}]`);
    return null;
  }
  return n;
}

// Every security-relevant value must be set explicitly; nothing is defaulted open.
export function loadConfig(env) {
  const errors = [];
  const originRaw = need(env, 'DEMO_ORIGIN', errors);
  let origin = null;
  // Local development only: allows plain-http loopback origins (localhost / *.localhost).
  const devLocal = env.DEMO_DEV_LOCAL === '1';
  const checkOrigin = (raw, name) => {
    if (!raw) return null;
    try {
      const u = new URL(raw);
      if (u.username || u.password || u.search || u.hash || u.pathname !== '/') throw new Error();
      if (devLocal) {
        if (u.protocol !== 'http:' || !(u.hostname === 'localhost' || u.hostname.endsWith('.localhost'))) throw new Error();
      } else if (u.protocol !== 'https:') throw new Error();
      return u;
    } catch {
      errors.push(devLocal ? `${name} must be a bare http origin on localhost or *.localhost (DEMO_DEV_LOCAL=1)` : `${name} must be a bare https origin`);
      return null;
    }
  };
  const baseRaw = need(env, 'DEMO_PUBLIC_BASE_ORIGIN', errors);
  const baseUrl = checkOrigin(baseRaw, 'DEMO_PUBLIC_BASE_ORIGIN');
  origin = checkOrigin(originRaw, 'DEMO_ORIGIN')?.origin ?? null;
  const dbPath = need(env, 'DEMO_DB_PATH', errors);
  if (dbPath && (dbPath === ':memory:' || dbPath.startsWith('file::memory'))) errors.push('DEMO_DB_PATH must be a persistent file');
  const sealKey = need(env, 'DEMO_SEAL_KEY', errors);
  if (sealKey && !(/^[A-Za-z0-9_+/-]+={0,2}$/.test(sealKey) && Buffer.from(sealKey, 'base64').length === 32)) {
    errors.push('DEMO_SEAL_KEY must be 32 bytes, base64/base64url');
  }
  const port = intIn(env, 'DEMO_PORT', 1, 65535, errors);
  const globalLimit = intIn(env, 'DEMO_GLOBAL_LIMIT', 1, 10_000, errors);
  const ipLimit = intIn(env, 'DEMO_IP_LIMIT', 1, 100, errors);
  const rateLimit = intIn(env, 'DEMO_CREATE_RATE_LIMIT', 1, 1000, errors);
  const rateWindowSeconds = intIn(env, 'DEMO_CREATE_RATE_WINDOW_SECONDS', 1, 86_400, errors);
  const controlOrigin = need(env, 'DEMO_RUNTIME_CONTROL_ORIGIN', errors);
  const invokeOrigin = need(env, 'DEMO_RUNTIME_INVOKE_ORIGIN', errors);
  const tenantToken = need(env, 'DEMO_RUNTIME_TENANT_TOKEN', errors);
  const invokeToken = need(env, 'DEMO_RUNTIME_INVOKE_TOKEN', errors);
  if (tenantToken && !/^rtk_/.test(tenantToken)) errors.push('DEMO_RUNTIME_TENANT_TOKEN must be a non-root rtk_ key');
  if (invokeToken && !/^rtk_/.test(invokeToken)) errors.push('DEMO_RUNTIME_INVOKE_TOKEN must be a non-root rtk_ key');
  if (tenantToken && invokeToken && tenantToken === invokeToken) errors.push('DEMO_RUNTIME_INVOKE_TOKEN must differ from DEMO_RUNTIME_TENANT_TOKEN');
  if (controlOrigin && invokeOrigin && controlOrigin === invokeOrigin) errors.push('DEMO_RUNTIME_INVOKE_ORIGIN must differ from DEMO_RUNTIME_CONTROL_ORIGIN');
  const tenantId = env.DEMO_RUNTIME_TENANT_ID?.trim() || undefined;
  const clientIpHeader = env.DEMO_CLIENT_IP_HEADER?.trim().toLowerCase() || null;
  if (clientIpHeader && !/^[a-z0-9-]+$/.test(clientIpHeader)) errors.push('DEMO_CLIENT_IP_HEADER is malformed');
  const host = env.DEMO_HOST?.trim() || '127.0.0.1';
  if (isIP(host) === 0) errors.push('DEMO_HOST must be an IP literal');
  if (ipLimit !== null && globalLimit !== null && ipLimit > globalLimit) errors.push('DEMO_IP_LIMIT must not exceed DEMO_GLOBAL_LIMIT');
  if (errors.length) throw new Error(`invalid demo configuration: ${errors.join('; ')}`);
  return Object.freeze({
    origin, host: new URL(origin).host, devLocal,
    baseScheme: baseUrl.protocol, baseHost: baseUrl.host, dbPath, sealKey, port, listenHost: host,
    globalLimit, ipLimit, rateLimit, rateWindowMs: rateWindowSeconds * 1000,
    controlOrigin, invokeOrigin, tenantToken, invokeToken, tenantId, clientIpHeader,
  });
}

// ---- helpers -------------------------------------------------------------------------------

// IPv6 addresses are bucketed by /64 so one allocation cannot mint unlimited "IPs".
export function normalizeIp(raw) {
  let ip = String(raw ?? '').split('%')[0];
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) ip = mapped[1];
  const v = isIP(ip);
  if (v === 4) return ip;
  if (v !== 6) return null;
  let groups;
  if (ip.includes('::')) {
    const [h, t] = ip.split('::');
    const head = h ? h.split(':') : [];
    const tail = t ? t.split(':') : [];
    groups = [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail];
  } else groups = ip.split(':');
  if (groups.length !== 8 || groups.slice(0, 4).some((g) => g.includes('.'))) return null;
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':')}::/64`;
}

class WindowLimiter {
  constructor() { this.m = new Map(); }
  // Returns 0 if allowed, else retry-after seconds. A full table refuses new keys.
  hit(key, limit, windowMs, now) {
    let e = this.m.get(key);
    if (!e || e.reset <= now) {
      if (!e && this.m.size >= MAX_TRACKED_KEYS) {
        for (const [k, v] of this.m) if (v.reset <= now) this.m.delete(k);
        if (this.m.size >= MAX_TRACKED_KEYS) return Math.ceil(windowMs / 1000);
      }
      e = { n: 0, reset: now + windowMs };
      this.m.set(key, e);
    }
    if (e.n >= limit) return Math.max(1, Math.ceil((e.reset - now) / 1000));
    e.n += 1;
    return 0;
  }
}

class Semaphore {
  constructor(max, maxQueue) { this.max = max; this.maxQueue = maxQueue; this.active = 0; this.q = []; }
  async run(fn) {
    if (this.active >= this.max) {
      if (this.q.length >= this.maxQueue) throw new ApiError('rate_limited', 'Server busy.', 5);
      await new Promise((r) => this.q.push(r));
    } else this.active += 1;
    try { return await fn(); } finally {
      const next = this.q.shift();
      if (next) next(); else this.active -= 1;
    }
  }
}

function parseCookies(header) {
  const out = new Map();
  const dup = new Set();
  if (typeof header !== 'string') return out;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (out.has(k)) dup.add(k);
    out.set(k, v);
  }
  for (const k of dup) out.delete(k); // ambiguous (e.g. cookie tossing): treat as absent
  return out;
}

// Host-only cookies (no Domain): each session vhost has its own jar. `Secure` is dropped only in
// the explicit local-dev mode, where the origins are plain-http loopback names.
const makeCookie = (secure) => (name, value, maxAgeSeconds) =>
  `${name}=${value}; Max-Age=${Math.max(0, maxAgeSeconds)}; Path=${API_PREFIX}; HttpOnly;${secure ? ' Secure;' : ''} SameSite=Strict`;
const REDEEM_TOKEN_RE = COOKIE_VALUE_RE;
const SESSION_LABEL_RE = /^s[0-9a-f]{32}$/;

async function readBody(req, limit) {
  const declared = req.headers['content-length'];
  if (declared !== undefined && Number(declared) > limit) throw new ApiError('payload_too_large', 'Body too large.');
  const chunks = [];
  let n = 0;
  for await (const c of req) {
    n += c.length;
    if (n > limit) throw new ApiError('payload_too_large', 'Body too large.');
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

async function readJson(req, limit = BODY_LIMIT) {
  const ct = String(req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (ct !== 'application/json') {
    throw new ApiError('invalid_request', 'Content-Type must be application/json.');
  }
  const buf = await readBody(req, limit);
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw new ApiError('invalid_request', 'Malformed JSON.');
  }
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// ---- gateway -------------------------------------------------------------------------------

export function createGateway({
  config,
  store,
  templates,
  runtimes,
  telegram = defaultTelegram,
  now = Date.now,
  log = () => {},
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  provisionPollMs = 1000,
  provisionTimeoutMs = 60_000,
}) {
  const general = new WindowLimiter();
  const ingressLimiter = new WindowLimiter();
  const hashing = new Semaphore(4, 16);
  const pending = new Set();
  let reaping = null;
  let stopped = false;

  const runtimeIdFor = (id) => sha256hex(id).slice(0, 32);
  const runtimeFor = (templateId) => {
    const c = runtimes.get(templateId);
    if (!c) throw new Error('runtime_missing');
    return c;
  };
  const cookie = makeCookie(!config.devLocal);
  const clearCookie = (name) => cookie(name, '', 0);
  const adminOrigin = (id) => `${config.baseScheme}//${hostLabel(id)}.${config.baseHost}`;
  // Request host -> null (main API host) | session label of a session vhost | undefined (unknown).
  function hostKind(host) {
    if (host === config.host) return null;
    if (typeof host !== 'string' || !host.endsWith(`.${config.baseHost}`)) return undefined;
    const label = host.slice(0, -config.baseHost.length - 1);
    return SESSION_LABEL_RE.test(label) ? label : undefined;
  }
  const webhookUrl = (id) => `${config.origin}${API_PREFIX}/ingress/telegram/${id}`;
  const track = (p) => {
    pending.add(p);
    p.then(() => pending.delete(p), () => pending.delete(p));
    return p;
  };
  // Per-session serialization of Telegram config/removal.
  const tgLocks = new Map();
  async function withTelegramLock(id, fn) {
    const prev = tgLocks.get(id) ?? Promise.resolve();
    const run = prev.then(fn, fn);
    const tail = run.then(() => {}, () => {});
    tgLocks.set(id, tail);
    try { return await run; } finally { if (tgLocks.get(id) === tail) tgLocks.delete(id); }
  }
  // Attempt count is persisted by the store (incremented on claim), so backoff survives restarts.
  function releaseWithBackoff(id, attempts) {
    const n = Math.max(1, attempts ?? 1);
    store.releaseCleanup(id, now() + Math.min(CLEANUP_BACKOFF_MAX_MS, CLEANUP_BACKOFF_BASE_MS * 2 ** Math.min(n - 1, 10)));
  }

  function clientIp(req) {
    // The proxied-address header is trusted only from a direct loopback peer (the local proxy).
    const peer = String(req.socket.remoteAddress ?? '');
    const loopbackPeer = peer === '::1' || peer === '127.0.0.1' || peer.startsWith('::ffff:127.');
    const raw = config.clientIpHeader && loopbackPeer
      ? String(req.headers[config.clientIpHeader] ?? '').split(',').pop().trim()
      : peer;
    const ip = normalizeIp(raw);
    if (!ip) throw new ApiError('invalid_request', 'Client address unavailable.');
    return ip;
  }

  function requireOrigin(req) {
    const kind = hostKind(req.headers.host);
    const expected = kind ? `${config.baseScheme}//${req.headers.host}` : config.origin;
    if (req.headers.origin !== expected) throw new ApiError('origin_forbidden', 'Origin not allowed.');
  }

  function view(s, now_, quota) {
    const expired = ACTIVE_STATES.includes(s.state) && s.expiresAt <= now_;
    return {
      id: s.id,
      templateId: s.templateId,
      templateDigest: s.templateDigest,
      state: expired ? 'expired' : s.state,
      ownerBound: s.ownerBound,
      createdAt: iso(s.createdAt),
      expiresAt: iso(s.expiresAt),
      sessionTtlSeconds: SESSION_TTL_MS / 1000,
      telegram: { configured: s.telegram.configured, webhookActive: s.telegram.webhookActive, botUsername: s.telegram.botUsername },
      extended: s.extended,
      quota: { ipActive: quota ?? s.ipActive ?? 0, ipActiveLimit: config.ipLimit },
    };
  }

  function ownerAuth(req, id) {
    const row = store.getSession(id);
    if (!row) throw new ApiError('session_not_found', 'Session not found.');
    const tok = parseCookies(req.headers.cookie).get(SESSION_COOKIE);
    const t = now();
    if (tok && COOKIE_VALUE_RE.test(tok)) {
      const s = store.authenticateOwner(id, tok, t);
      if (s) return s;
    }
    if (!ACTIVE_STATES.includes(row.state) || row.expiresAt <= t) throw new ApiError('session_expired', 'Session expired.');
    throw new ApiError('unauthenticated', 'Authentication required.');
  }

  const sessionCookie = (token, expiresAt) => cookie(SESSION_COOKIE, token, Math.floor((expiresAt - now()) / 1000));

  // -- background provisioning / cleanup

  async function provision(id, client) {
    let ref = null;
    try {
      const out = await client.provision(runtimeIdFor(id), {
        idempotencyKey: id,
        // Persist the service id before upload so a crash or failure can still tear it down.
        onCreated: (serviceId) => { ref = serviceId; store.recordDeploymentRef(id, serviceId); },
      });
      ref = out.serviceId;
      const deadline = now() + provisionTimeoutMs;
      for (;;) {
        const st = await client.status(ref);
        if (st.ready) break;
        if (st.failed || now() >= deadline) throw new Error('not_ready');
        await sleep(provisionPollMs);
        if (stopped) throw new Error('stopped');
      }
      if (!store.markProvisioned(id, ref)) await client.teardown(ref).catch(() => {});
    } catch (e) {
      log('provision_failed', { code: e?.code ?? 'error' });
      if (ref) await client.teardown(ref).catch(() => {});
      store.markFailed(id);
    }
  }

  async function cleanupOne({ id, deploymentRef, cleanupAttempts }) {
    const row = store.getSession(id);
    try {
      const client = runtimeFor(row?.templateId);
      // No persisted ref: the service may exist as an orphan; the slug is derived from the
      // session id, so an exact-slug lookup is safe.
      const ref = deploymentRef || (row ? await client.findServiceId(id) : null);
      if (ref) await client.teardown(ref);
    } catch (e) {
      log('teardown_failed', { code: e?.code ?? 'error' });
      releaseWithBackoff(id, cleanupAttempts);
      return;
    }
    try {
      await removeWebhook(id);
    } catch (e) {
      // Transient failure: keep credentials so the webhook can still be removed on retry.
      log('webhook_delete_failed', { code: e?.code ?? 'error' });
      releaseWithBackoff(id, cleanupAttempts);
      return;
    }
    store.completeCleanup(id);
  }

  async function removeWebhook(id) {
    const sealed = store.getTelegramCiphertext(id);
    if (!sealed) return;
    let token;
    try { token = unsealSecret(Buffer.from(sealed).toString('utf8'), config.sealKey, id); } catch { return; }
    try {
      await telegram.deleteWebhook({ token }, { ownedUrl: webhookUrl(id) });
    } catch (e) {
      // Webhook already replaced by another URL: nothing of ours left to delete.
      if (e?.code === 'webhook_not_owned') return;
      throw e;
    }
  }

  function reap() {
    if (reaping) return reaping;
    reaping = (async () => {
      try {
        const t = now();
        const due = store.claimCleanup({ now: t, leaseMs: CLEANUP_LEASE_MS, limit: 10 });
        await Promise.all(due.map((d) => cleanupOne(d)));
        store.purgeFinished(t - RETENTION_MS);
      } catch (e) {
        log('reap_failed', { code: e?.code ?? 'error' });
      } finally { reaping = null; }
    })();
    return reaping;
  }

  // -- handlers

  const handlers = {
    listTemplates() {
      return { status: 200, body: { templates: [...templates.values()].map((t) => ({ id: t.id, name: t.label, description: t.description ?? t.label, digest: t.digest })) } };
    },

    // Session vhost only. Reveals just the scoped session id and ownerBound; read-only lookup by indexed label.
    adminContext(req) {
      const ctx = store.adminContextByLabel(hostKind(req.headers.host), now());
      if (!ctx) throw new ApiError('session_not_found', 'Session not found.');
      if (!ctx.active) throw new ApiError('session_expired', 'Session expired.');
      return { status: 200, body: { id: ctx.id, ownerBound: ctx.ownerBound } };
    },

    async createSession(req) {
      requireOrigin(req);
      const ip = clientIp(req);
      const body = await readJson(req);
      if (!isPlainObject(body) || Object.keys(body).some((k) => k !== 'templateId') || typeof body.templateId !== 'string' || !TEMPLATE_ID_RE.test(body.templateId)) {
        throw new ApiError('invalid_request', 'Body must be {"templateId": string}.');
      }
      const tpl = templates.get(body.templateId);
      if (!tpl) throw new ApiError('unknown_template', 'Unknown template.');
      const id = `ses_${generateKey(18)}`;
      const setupToken = generateKey(32);
      const t = now();
      const r = store.createSession({
        id, templateId: tpl.id, templateDigest: tpl.digest, ip, setupToken, now: t,
        globalLimit: config.globalLimit, ipLimit: config.ipLimit, rateLimit: config.rateLimit, rateWindowMs: config.rateWindowMs,
      });
      if (!r.ok) throw new ApiError(r.code, r.code === 'global_capacity_exceeded' ? 'Demo is at capacity.' : r.code === 'ip_quota_exceeded' ? 'Too many active sessions.' : 'Too many sessions created.', r.retryAfterSeconds);
      const client = runtimeFor(tpl.id);
      track(provision(id, client));
      // The setup secret travels only in the URL fragment (never sent to a server or logged);
      // the admin page redeems it on the session host, which sets that host's own setup cookie.
      return {
        status: 201,
        body: { ...view(r.session, t, r.session.ipActive), adminUrl: `${adminOrigin(id)}/admin#session=${id}&claim=${setupToken}` },
      };
    },

    getSession(req, id) {
      let s;
      try {
        s = ownerAuth(req, id);
      } catch (e) {
        // Claimed-but-unbound visitor: a valid setup cookie may read the same safe projection (readiness polling).
        const setup = parseCookies(req.headers.cookie).get(SETUP_COOKIE);
        const row = e?.code === 'unauthenticated' && setup && COOKIE_VALUE_RE.test(setup) ? store.getSession(id) : null;
        if (!row || row.ownerBound || !store.verifySetupToken(id, setup)) throw e;
        s = row;
      }
      return { status: 200, body: view(s, now()) };
    },

    deleteSession(req, id) {
      requireOrigin(req);
      ownerAuth(req, id);
      store.markDeleting(id);
      track(reap());
      return { status: 204, headers: { 'set-cookie': [clearCookie(SESSION_COOKIE), clearCookie(SETUP_COOKIE)] } };
    },

    extendSession(req, id) {
      requireOrigin(req);
      ownerAuth(req, id);
      const t = now();
      const r = store.extend(id, t);
      if (!r.ok) throw new ApiError(r.code, r.code === 'already_extended' ? 'Already extended.' : r.code === 'session_not_found' ? 'Session not found.' : 'Session expired.');
      // Login rows are capped at the old expiry; reissue so the owner stays signed in.
      const token = generateKey(32);
      const exp = store.createLogin({ id, loginToken: token, now: t });
      return {
        status: 200,
        headers: exp ? { 'set-cookie': [sessionCookie(token, exp)] } : {},
        body: { extended: true, expiresAt: iso(r.expiresAt) },
      };
    },

    async claimSetup(req, id) {
      requireOrigin(req);
      const row = store.getSession(id);
      if (!row) throw new ApiError('session_not_found', 'Session not found.');
      const body = await readJson(req);
      if (!isPlainObject(body) || Object.keys(body).some((k) => k !== 'token') || typeof body.token !== 'string' || !REDEEM_TOKEN_RE.test(body.token)) {
        throw new ApiError('invalid_request', 'Body must be {"token": string}.');
      }
      const t = now();
      const cookieToken = generateKey(32);
      if (!store.exchangeSetupToken({ id, linkToken: body.token, cookieToken, now: t })) {
        throw new ApiError(row.ownerBound ? 'owner_already_bound' : ACTIVE_STATES.includes(row.state) && row.expiresAt > t ? 'setup_forbidden' : 'session_expired', 'Setup not permitted.');
      }
      return { status: 204, headers: { 'set-cookie': [cookie(SETUP_COOKIE, cookieToken, Math.floor((row.expiresAt - t) / 1000))] } };
    },

    async setupOwner(req, id) {
      requireOrigin(req);
      const setup = parseCookies(req.headers.cookie).get(SETUP_COOKIE);
      if (!setup || !COOKIE_VALUE_RE.test(setup)) throw new ApiError('unauthenticated', 'Setup cookie required.');
      const row = store.getSession(id);
      if (!row) throw new ApiError('session_not_found', 'Session not found.');
      if (!store.verifySetupToken(id, setup)) {
        throw new ApiError(row.ownerBound ? 'owner_already_bound' : ACTIVE_STATES.includes(row.state) && row.expiresAt > now() ? 'setup_forbidden' : 'session_expired', 'Setup not permitted.');
      }
      const body = await readJson(req);
      if (!isPlainObject(body) || Object.keys(body).some((k) => k !== 'username' && k !== 'password') || typeof body.username !== 'string' || !USERNAME_RE.test(body.username) || validatePassword(body.password) !== null) {
        throw new ApiError('invalid_request', 'Username must match [a-zA-Z0-9_-]{3,40}; password 12-128 characters.');
      }
      if (row.state === 'provisioning') throw new ApiError('deployment_unavailable', 'Deployment is still provisioning.', 2);
      if (row.state === 'failed') throw new ApiError('deployment_unavailable', 'Deployment failed.');
      const passwordHash = await hashing.run(() => hashPassword(body.password));
      const loginToken = generateKey(32);
      const t = now();
      const r = store.bindOwner({ id, username: body.username, setupToken: setup, passwordHash, loginToken, now: t });
      if (!r.ok) throw new ApiError(r.code, r.code === 'owner_already_bound' ? 'Owner already bound.' : r.code === 'session_expired' ? 'Session expired.' : r.code === 'session_not_found' ? 'Session not found.' : 'Setup not permitted.');
      return { status: 204, headers: { 'set-cookie': [sessionCookie(loginToken, r.expiresAt), clearCookie(SETUP_COOKIE)] } };
    },

    async login(req, id) {
      requireOrigin(req);
      const ip = clientIp(req);
      const body = await readJson(req);
      if (!isPlainObject(body) || Object.keys(body).some((k) => k !== 'username' && k !== 'password') || typeof body.username !== 'string' || !USERNAME_RE.test(body.username) || typeof body.password !== 'string' || body.password.length > 128) {
        throw new ApiError('invalid_request', 'Password required.');
      }
      const t = now();
      const cred = store.getLoginCredential(id, t);
      if (!cred.ok) throw new ApiError(cred.code, cred.code === 'session_not_found' ? 'Session not found.' : cred.code === 'owner_not_bound' ? 'Owner not set up.' : 'Session expired.');
      const ipKey = `login:${id}:${sha256hex(ip)}`;
      const sessKey = `login:${id}`;
      for (const [key, limit] of [[ipKey, LOGIN_IP_LIMIT], [sessKey, LOGIN_SESSION_LIMIT]]) {
        const th = store.loginThrottle(key, { now: t, limit, windowMs: LOGIN_WINDOW_MS });
        if (th.limited) throw new ApiError('rate_limited', 'Too many login attempts.', th.retryAfterSeconds);
      }
      // Count the attempt up front so concurrent guesses cannot race past the limit.
      store.recordLoginFailure(ipKey, t);
      store.recordLoginFailure(sessKey, t);
      // Always verify the password so a wrong username is indistinguishable from a wrong password.
      const pwOk = await hashing.run(() => verifyPassword(body.password, cred.passwordHash));
      const ok = pwOk && safeEqual(body.username, cred.username ?? '');
      if (!ok) throw new ApiError('invalid_credentials', 'Invalid credentials.');
      store.clearLoginFailures(ipKey);
      const token = generateKey(32);
      const exp = store.createLogin({ id, loginToken: token, now: now() });
      if (!exp) throw new ApiError('session_expired', 'Session expired.');
      return { status: 204, headers: { 'set-cookie': [sessionCookie(token, exp)] } };
    },

    logout(req, id) {
      requireOrigin(req);
      ownerAuth(req, id);
      store.logout(id, parseCookies(req.headers.cookie).get(SESSION_COOKIE));
      return { status: 204, headers: { 'set-cookie': [clearCookie(SESSION_COOKIE)] } };
    },

    async configureTelegram(req, id) {
      requireOrigin(req);
      ownerAuth(req, id);
      const body = await readJson(req);
      if (!isPlainObject(body) || Object.keys(body).some((k) => k !== 'botToken') || typeof body.botToken !== 'string' || !TG_TOKEN_RE.test(body.botToken)) {
        throw new ApiError('invalid_request', 'botToken malformed.');
      }
      const token = body.botToken;
      return withTelegramLock(id, async () => {
        ownerAuth(req, id);
        let me;
        try {
          me = await telegram.getMe({ token });
        } catch (e) {
          if (e?.code === 'upstream_error' || e?.code === 'invalid_token') throw new ApiError('telegram_token_invalid', 'Telegram rejected the token.');
          throw new ApiError('telegram_unavailable', 'Telegram is unreachable.');
        }
        const secret = generateKey(32);
        const sealed = sealSecret(token, config.sealKey, id);
        const stored = store.setTelegram({
          id, ciphertext: Buffer.from(sealed, 'utf8'), webhookSecret: secret,
          botUsername: typeof me?.username === 'string' ? me.username.slice(0, 64) : null, webhookActive: false, now: now(),
        });
        if (!stored.ok) throw new ApiError(stored.code === 'telegram_already_configured' ? stored.code : 'session_expired', stored.code === 'telegram_already_configured' ? 'Telegram already configured; remove it first.' : 'Session expired.');
        try {
          await telegram.setWebhook({ token }, { url: webhookUrl(id), secret });
        } catch (e) {
          if (e?.code === 'webhook_not_owned') {
            // Definitively not ours: nothing registered, safe to drop the credentials.
            store.clearTelegram(id);
            throw new ApiError('telegram_already_configured', 'The bot already has another webhook.');
          }
          // Ambiguous: Telegram may have applied it. Keep the sealed token (inactive) so
          // removal or cleanup can still delete the webhook.
          log('webhook_set_ambiguous', { code: e?.code ?? 'error' });
          throw new ApiError('telegram_unavailable', 'Could not register the webhook; remove Telegram and retry.');
        }
        store.setTelegramWebhookActive(id, true, null);
        const s = store.getSession(id);
        return { status: 200, body: { configured: true, webhookActive: true, botUsername: s.telegram.botUsername } };
      });
    },

    async removeTelegram(req, id) {
      requireOrigin(req);
      ownerAuth(req, id);
      return withTelegramLock(id, async () => {
        try {
          await removeWebhook(id);
        } catch (e) {
          log('webhook_delete_failed', { code: e?.code ?? 'error' });
          throw new ApiError('telegram_unavailable', 'Could not remove the webhook; try again.');
        }
        store.clearTelegram(id);
        return { status: 204 };
      });
    },

    async telegramIngress(req, id) {
      const t = now();
      const provided = req.headers['x-telegram-bot-api-secret-token'];
      // Authenticate before charging any budget so unauthenticated traffic cannot exhaust them.
      if (typeof provided !== 'string' || !store.verifyWebhookSecret(id, provided, t)) throw new ApiError('session_not_found', 'Not found.');
      const limited = ingressLimiter.hit('*', INGRESS_GLOBAL_LIMIT, GENERAL_WINDOW_MS, t) || ingressLimiter.hit(id, INGRESS_SESSION_LIMIT, GENERAL_WINDOW_MS, t);
      if (limited) throw new ApiError('rate_limited', 'Rate limited.', limited);
      const body = await readJson(req, INGRESS_BODY_LIMIT);
      if (!isPlainObject(body) || !Number.isSafeInteger(body.update_id) || !isPlainObject(body.message)) return { status: 200 };
      const chatId = body.message.chat?.id;
      // Re-authorize after the body read: state and expiry must still hold.
      if (!store.verifyWebhookSecret(id, provided, now())) throw new ApiError('session_not_found', 'Not found.');
      const s = store.getSession(id);
      if (!s?.deploymentRef || !Number.isSafeInteger(chatId)) return { status: 200 };
      let sealed = store.getTelegramCiphertext(id);
      if (!sealed) return { status: 200 };
      let reply;
      try {
        reply = await runtimeFor(s.templateId).invoke(runtimeIdFor(id), body);
      } catch (e) {
        log('invoke_failed', { code: e?.code ?? 'error' });
        throw new ApiError('deployment_unavailable', 'Deployment unavailable.', 5);
      }
      let text = null;
      if (reply.status >= 200 && reply.status < 300) {
        try { text = JSON.parse(reply.body)?.reply?.text; } catch { /* not JSON: no reply */ }
      }
      if (typeof text === 'string' && text) {
        try {
          const token = unsealSecret(Buffer.from(sealed).toString('utf8'), config.sealKey, id);
          await telegram.sendMessage({ token }, { chatId, text: text.slice(0, MAX_REPLY_CHARS) });
        } catch (e) {
          log('reply_failed', { code: e?.code ?? 'error' });
        }
      }
      return { status: 200 };
    },
  };

  // ---- routing

  function route(method, path) {
    const p = path.split('/').filter((x, i) => i > 0 || x !== '');
    if (path !== '/' && path.endsWith('/')) return null;
    const idOk = (s) => SESSION_ID_RE.test(s ?? '');
    const m = (allowed, name, ...args) => ({ allowed, name, args });
    if (p.length === 1 && p[0] === 'templates') return m({ GET: 'listTemplates' }, 'templates');
    if (p.length === 1 && p[0] === 'admin-context') return m({ GET: 'adminContext' }, 'admin-context');
    if (p.length === 1 && p[0] === 'sessions') return m({ POST: 'createSession' }, 'sessions');
    if (p[0] === 'sessions' && idOk(p[1])) {
      if (p.length === 2) return m({ GET: 'getSession', DELETE: 'deleteSession' }, 'sessions/{id}', p[1]);
      if (p.length === 3) {
        const sub = { claim: { POST: 'claimSetup' }, extend: { POST: 'extendSession' }, owner: { POST: 'setupOwner' }, login: { POST: 'login' }, logout: { POST: 'logout' }, telegram: { PUT: 'configureTelegram', DELETE: 'removeTelegram' } }[p[2]];
        if (sub) return m(sub, `sessions/{id}/${p[2]}`, p[1]);
      }
    }
    if (p.length === 3 && p[0] === 'ingress' && p[1] === 'telegram' && idOk(p[2])) return m({ POST: 'telegramIngress' }, 'ingress', p[2]);
    return null;
  }

  function send(res, status, body, headers = {}, retryAfter = null) {
    const out = {
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
      ...headers,
    };
    if (retryAfter) out['retry-after'] = String(retryAfter);
    if (status === 204 || body === undefined) {
      res.writeHead(status, out);
      res.end();
      return;
    }
    const buf = Buffer.from(JSON.stringify(body));
    res.writeHead(status, { ...out, 'content-type': 'application/json; charset=utf-8', 'content-length': buf.length });
    res.end(buf);
  }

  async function handle(req, res) {
    let routeName = 'unrouted';
    let status = 500;
    try {
      const kind = hostKind(req.headers.host);
      if (kind === undefined) throw new ApiError('invalid_request', 'Unknown host.', null, 421);
      const url = new URL(req.url, config.origin);
      if (!url.pathname.startsWith(`${API_PREFIX}/`)) throw new ApiError('invalid_request', 'Not found.', null, 404);
      const r = route(req.method, url.pathname.slice(API_PREFIX.length));
      if (!r) throw new ApiError('invalid_request', 'Not found.', null, 404);
      routeName = r.name;
      // A session vhost serves only its own session's routes (and the public template list).
      // The launcher serves only public creation/listing and Telegram ingress; owner routes live on the session vhost.
      if (!kind && !['templates', 'sessions', 'ingress'].includes(r.name)) {
        throw new ApiError('invalid_request', 'Not found.', null, 404);
      }
      if (kind && !['templates', 'admin-context'].includes(r.name) && !(r.name.startsWith('sessions/{id}') && hostLabel(r.args[0]) === kind)) {
        throw new ApiError('invalid_request', 'Not found.', null, 404);
      }
      const fn = r.allowed[req.method];
      if (!fn) {
        const e = new ApiError('invalid_request', 'Method not allowed.', null, 405);
        e.allow = Object.keys(r.allowed).join(', ');
        throw e;
      }
      if (r.name !== 'ingress') {
        const t = now();
        const limited = general.hit(sha256hex(clientIp(req)), GENERAL_IP_LIMIT, GENERAL_WINDOW_MS, t);
        if (limited) throw new ApiError('rate_limited', 'Rate limited.', limited);
      }
      if (['extend', 'logout'].some((s) => r.name.endsWith(s)) || (req.method === 'DELETE')) {
        if (Number(req.headers['content-length'] ?? 0) > 1024) throw new ApiError('payload_too_large', 'Body not accepted.');
      }
      const out = await handlers[fn](req, ...r.args);
      status = out.status;
      send(res, status, out.body, out.headers);
    } catch (e) {
      if (e instanceof ApiError) {
        status = e.status;
        const headers = e.allow ? { allow: e.allow } : {};
        if (e.status === 413 || e.status === 421) headers.connection = 'close';
        send(res, status, { error: { code: e.code, message: e.message, retryAfterSeconds: e.retryAfterSeconds } }, headers, e.retryAfterSeconds);
        if (e.status === 413) req.resume();
      } else {
        status = 503;
        log('internal_error', { route: routeName, code: e?.code ?? 'error' });
        if (!res.headersSent) {
          send(res, 503, { error: { code: 'deployment_unavailable', message: 'Temporary failure.', retryAfterSeconds: null } });
        } else res.destroy();
      }
    }
    log('request', { route: routeName, method: req.method, status });
  }

  return {
    handle,
    reap,
    track,
    // Resolves when background provisioning/cleanup started by requests has finished.
    async settled() { while (pending.size) await Promise.allSettled([...pending]); },
    stop() { stopped = true; },
  };
}
