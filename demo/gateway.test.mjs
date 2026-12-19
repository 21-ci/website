import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createStore, SESSION_TTL_MS, EXTENSION_MS } from './store.mjs';
import { createGateway, loadConfig } from './gateway.mjs';

const ORIGIN = 'https://demo.example.test';
const HOST = 'demo.example.test';
const BASE_HOST = 'sessions.example.test';
const scopedLabel = (id) => `s${createHash('sha256').update(id).digest('hex').slice(0, 32)}`;
const scopedHost = (id) => `${scopedLabel(id)}.${BASE_HOST}`;
const PREFIX = '/demo/api/v1';
const PASSWORD = 'correct horse battery';
const BOT_TOKEN = `123456789:${'A'.repeat(35)}`;
const T0 = 1_800_000_000_000;

const templates = new Map([['hello', { id: 'hello', label: 'Hello', digest: 'sha256:abc' }]]);

function fakeRuntime() {
  const calls = { provision: [], teardown: [], invoke: [], updates: [] };
  let n = 0;
  return {
    calls,
    failTeardown: false,
    async provision(rid, { onCreated }) {
      const serviceId = `svc_fake${String(++n).padStart(8, '0')}`;
      calls.provision.push(rid);
      await onCreated(serviceId);
      return { serviceId, slug: `demo-${rid}`, version: 1 };
    },
    async status() { return { ready: true, failed: false }; },
    async teardown(ref) {
      if (this.failTeardown) throw Object.assign(new Error('x'), { code: 'upstream_error' });
      calls.teardown.push(ref);
    },
    reply: { status: 200, body: JSON.stringify({ reply: { chat_id: 42, text: 'pong' } }) },
    async invoke(rid, update) { calls.invoke.push(rid); calls.updates.push(update); return this.reply; },
  };
}

function fakeTelegram() {
  const calls = { setWebhook: [], deleteWebhook: [], sendMessage: [] };
  return {
    calls,
    async getMe() { return { username: 'demo_bot' }; },
    async setWebhook(_a, opts) { calls.setWebhook.push(opts); },
    async deleteWebhook(_a, opts) { calls.deleteWebhook.push(opts); },
    async sendMessage(_a, opts) { calls.sendMessage.push(opts); },
  };
}

async function setup(overrides = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'demo-gw-'));
  const dbPath = join(dir, 'demo.sqlite');
  const clock = { t: T0 };
  const config = {
    origin: ORIGIN, host: HOST, baseScheme: 'https:', baseHost: BASE_HOST, sealKey: Buffer.alloc(32, 7).toString('base64'),
    globalLimit: 50, ipLimit: 5, rateLimit: 100, rateWindowMs: 3600_000,
    clientIpHeader: 'x-forwarded-for', ...overrides,
  };
  const ctx = { dir, dbPath, clock, config };
  ctx.boot = async () => {
    ctx.store = createStore(dbPath);
    ctx.runtime = ctx.runtime ?? fakeRuntime();
    ctx.telegram = ctx.telegram ?? fakeTelegram();
    ctx.gw = createGateway({
      config, store: ctx.store, templates, runtimes: new Map([['hello', ctx.runtime]]),
      telegram: ctx.telegram, now: () => clock.t, sleep: async () => {},
    });
    ctx.server = http.createServer((q, s) => { ctx.gw.handle(q, s).catch(() => s.destroy()); });
    await new Promise((r) => ctx.server.listen(0, '127.0.0.1', r));
    ctx.port = ctx.server.address().port;
  };
  ctx.halt = async () => {
    ctx.gw.stop();
    await new Promise((r) => ctx.server.close(r));
    await ctx.gw.settled();
    ctx.store.close();
  };
  ctx.close = async () => { await ctx.halt(); rmSync(dir, { recursive: true, force: true }); };
  ctx.req = (method, path, { headers = {}, body, origin, ip = '203.0.113.1', raw } = {}) =>
    new Promise((resolve, reject) => {
      // Per-session routes live on that session's own vhost; everything else on the launcher host.
      const sid = /^\/sessions\/(ses_[^/]+)/.exec(path)?.[1];
      const host = headers.host ?? (sid ? scopedHost(sid) : HOST);
      if (origin === undefined) origin = sid ? `https://${host}` : ORIGIN;
      const payload = raw ?? (body === undefined ? undefined : JSON.stringify(body));
      const h = { 'x-forwarded-for': ip, ...headers, host };
      if (origin) h.origin = origin;
      if (payload !== undefined) { h['content-type'] = 'application/json'; h['content-length'] = Buffer.byteLength(payload); }
      const r = http.request({ host: '127.0.0.1', port: ctx.port, method, path: PREFIX + path, headers: h }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let json = null;
          try { json = text ? JSON.parse(text) : null; } catch { /* none */ }
          resolve({ status: res.statusCode, headers: res.headers, json });
        });
      });
      r.on('error', reject);
      r.end(payload);
    });
  await ctx.boot();
  return ctx;
}

const cookieOf = (res, name) => {
  for (const c of res.headers['set-cookie'] ?? []) {
    const m = new RegExp(`^${name}=([^;]*)`).exec(c);
    if (m && m[1]) return m[1];
  }
  return null;
};

async function create(ctx, opts) {
  const res = await ctx.req('POST', '/sessions', { body: { templateId: 'hello' }, ...opts });
  assert.equal(res.status, 201);
  await ctx.gw.settled();
  // Launcher never sets cookies; the secret rides only in the scoped adminUrl fragment.
  assert.equal(res.headers['set-cookie'], undefined);
  const u = new URL(res.json.adminUrl);
  assert.equal(u.origin, `https://${scopedHost(res.json.id)}`);
  assert.equal(u.pathname, '/admin');
  const frag = new URLSearchParams(u.hash.slice(1));
  assert.equal(frag.get('session'), res.json.id);
  const claimToken = frag.get('claim');
  const claim = await ctx.req('POST', `/sessions/${res.json.id}/claim`, { body: { token: claimToken }, ...opts });
  assert.equal(claim.status, 204);
  return { id: res.json.id, claimToken, setup: cookieOf(claim, 'demo_setup') };
}

async function onboard(ctx, opts) {
  const s = await create(ctx, opts);
  const r = await ctx.req('POST', `/sessions/${s.id}/owner`, {
    headers: { cookie: `demo_setup=${s.setup}` }, body: { username: 'owner', password: PASSWORD }, ...opts,
  });
  assert.equal(r.status, 204);
  return { ...s, cookie: `demo_session=${cookieOf(r, 'demo_session')}` };
}

test('origin is enforced on mutating requests', async () => {
  const ctx = await setup();
  try {
    for (const origin of [null, 'https://evil.example.test']) {
      const r = await ctx.req('POST', '/sessions', { body: { templateId: 'hello' }, origin });
      assert.equal(r.status, 403);
      assert.equal(r.json.error.code, 'origin_forbidden');
    }
    assert.equal(ctx.runtime.calls.provision.length, 0);
  } finally { await ctx.close(); }
});

test('deployment create -> scoped adminUrl -> claim -> owner on scoped host; launcher gets no cookie', async () => {
  const ctx = await setup();
  try {
    const res = await ctx.req('POST', '/sessions', { body: { templateId: 'hello' } });
    assert.equal(res.status, 201);
    assert.equal(res.headers['set-cookie'], undefined);
    assert.equal(ctx.runtime.calls.provision.length, 1);
    const id = res.json.id;
    const claimToken = new URLSearchParams(new URL(res.json.adminUrl).hash.slice(1)).get('claim');
    // Claim on the launcher host or another session's vhost is refused (404, no cookie).
    const onLauncher = await ctx.req('POST', `/sessions/${id}/claim`, { headers: { host: HOST }, origin: ORIGIN, body: { token: claimToken } });
    assert.equal(onLauncher.status, 404);
    assert.equal(onLauncher.headers['set-cookie'], undefined);
    const other = await ctx.req('POST', `/sessions/${id}/claim`, { headers: { host: scopedHost('ses_other') }, origin: `https://${scopedHost('ses_other')}`, body: { token: claimToken } });
    assert.equal(other.status, 404);
    // Spoofed Origin on the right vhost is refused.
    for (const origin of [ORIGIN, 'https://evil.example.test', null]) {
      const bad = await ctx.req('POST', `/sessions/${id}/claim`, { origin, body: { token: claimToken } });
      assert.equal(bad.status, 403);
      assert.equal(bad.json.error.code, 'origin_forbidden');
    }
    const claim = await ctx.req('POST', `/sessions/${id}/claim`, { body: { token: claimToken } });
    assert.equal(claim.status, 204);
    const setupCookie = cookieOf(claim, 'demo_setup');
    assert.ok(setupCookie);
    assert.ok(!/Domain=/i.test(claim.headers['set-cookie'].join(';')));
    // Replay of the claim is denied.
    const replay = await ctx.req('POST', `/sessions/${id}/claim`, { body: { token: claimToken } });
    assert.equal(replay.status, 403);
    assert.equal(replay.json.error.code, 'setup_forbidden');
    assert.equal(replay.headers['set-cookie'], undefined);
    // Owner setup on the wrong vhost is denied; on the scoped host it binds.
    const body = { username: 'owner', password: PASSWORD };
    const wrongVhost = await ctx.req('POST', `/sessions/${id}/owner`, { headers: { host: HOST, cookie: `demo_setup=${setupCookie}` }, origin: ORIGIN, body });
    assert.equal(wrongVhost.status, 404);
    assert.equal(wrongVhost.headers['set-cookie'], undefined);
    const owner = await ctx.req('POST', `/sessions/${id}/owner`, { headers: { cookie: `demo_setup=${setupCookie}` }, body });
    assert.equal(owner.status, 204);
    const session = cookieOf(owner, 'demo_session');
    assert.ok(session);
    const got = await ctx.req('GET', `/sessions/${id}`, { headers: { cookie: `demo_session=${session}` } });
    assert.equal(got.status, 200);
    assert.equal(got.json.ownerBound, true);
    // The owner cookie does not work through the launcher vhost.
    const viaLauncher = await ctx.req('GET', `/sessions/${id}`, { headers: { host: HOST, cookie: `demo_session=${session}` } });
    assert.equal(viaLauncher.status, 404);
  } finally { await ctx.close(); }
});

test('wrong host is refused', async () => {
  const ctx = await setup();
  try {
    const r = await ctx.req('GET', '/templates', { headers: { host: 'other.example.test' } });
    assert.equal(r.status, 421);
  } finally { await ctx.close(); }
});

test('setup: wrong cookie refused, correct binds once, replay refused', async () => {
  const ctx = await setup();
  try {
    const s = await create(ctx);
    const body = { username: 'owner', password: PASSWORD };
    const bad = await ctx.req('POST', `/sessions/${s.id}/owner`, { headers: { cookie: `demo_setup=${'A'.repeat(43)}` }, body });
    assert.equal(bad.status, 403);
    assert.equal(bad.json.error.code, 'setup_forbidden');
    const none = await ctx.req('POST', `/sessions/${s.id}/owner`, { body });
    assert.equal(none.status, 401);
    const ok = await ctx.req('POST', `/sessions/${s.id}/owner`, { headers: { cookie: `demo_setup=${s.setup}` }, body });
    assert.equal(ok.status, 204);
    assert.ok(cookieOf(ok, 'demo_session'));
    const again = await ctx.req('POST', `/sessions/${s.id}/owner`, { headers: { cookie: `demo_setup=${s.setup}` }, body });
    assert.equal(again.status, 409);
    assert.equal(again.json.error.code, 'owner_already_bound');
  } finally { await ctx.close(); }
});

test('setup rejects weak password', async () => {
  const ctx = await setup();
  try {
    const s = await create(ctx);
    const r = await ctx.req('POST', `/sessions/${s.id}/owner`, { headers: { cookie: `demo_setup=${s.setup}` }, body: { username: 'owner', password: 'short' } });
    assert.equal(r.status, 400);
  } finally { await ctx.close(); }
});

test('login: wrong password/username 401, correct issues working cookie, throttled after repeated failures', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    const path = `/sessions/${o.id}/login`;
    const wrongPw = await ctx.req('POST', path, { body: { username: 'owner', password: 'wrong password!!' } });
    const wrongUser = await ctx.req('POST', path, { body: { username: 'someone', password: PASSWORD } });
    assert.equal(wrongPw.status, 401);
    assert.equal(wrongUser.status, 401);
    assert.deepEqual(wrongPw.json.error, wrongUser.json.error);
    const ok = await ctx.req('POST', path, { body: { username: 'owner', password: PASSWORD } });
    assert.equal(ok.status, 204);
    const cookie = `demo_session=${cookieOf(ok, 'demo_session')}`;
    const got = await ctx.req('GET', `/sessions/${o.id}`, { headers: { cookie } });
    assert.equal(got.status, 200);
    assert.equal(got.json.ownerBound, true);
    // Unauthenticated GET is refused.
    assert.equal((await ctx.req('GET', `/sessions/${o.id}`)).status, 401);
    // Throttle: per-IP limit of 5 attempts / window.
    let last;
    for (let i = 0; i < 6; i += 1) last = await ctx.req('POST', path, { body: { username: 'owner', password: 'wrong password!!' }, ip: '198.51.100.9' });
    assert.equal(last.status, 429);
    assert.equal(last.json.error.code, 'rate_limited');
    // A throttled IP cannot succeed even with the right password.
    const blocked = await ctx.req('POST', path, { body: { username: 'owner', password: PASSWORD }, ip: '198.51.100.9' });
    assert.equal(blocked.status, 429);
  } finally { await ctx.close(); }
});

test('login before owner setup is owner_not_bound', async () => {
  const ctx = await setup();
  try {
    const s = await create(ctx);
    const r = await ctx.req('POST', `/sessions/${s.id}/login`, { body: { username: 'owner', password: PASSWORD } });
    assert.equal(r.status, 409);
    assert.equal(r.json.error.code, 'owner_not_bound');
  } finally { await ctx.close(); }
});

test('extension works once, adds exactly 24h, keeps owner signed in', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    const first = await ctx.req('POST', `/sessions/${o.id}/extend`, { headers: { cookie: o.cookie } });
    assert.equal(first.status, 200);
    assert.equal(first.json.extended, true);
    assert.equal(Date.parse(first.json.expiresAt), T0 + SESSION_TTL_MS + EXTENSION_MS);
    const cookie = `demo_session=${cookieOf(first, 'demo_session')}`;
    const second = await ctx.req('POST', `/sessions/${o.id}/extend`, { headers: { cookie } });
    assert.equal(second.status, 409);
    assert.equal(second.json.error.code, 'already_extended');
    const got = await ctx.req('GET', `/sessions/${o.id}`, { headers: { cookie } });
    assert.equal(Date.parse(got.json.expiresAt), T0 + SESSION_TTL_MS + EXTENSION_MS);
    assert.equal(got.json.extended, true);
  } finally { await ctx.close(); }
});

test('expired session: owner calls get 410, extension refused', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    ctx.clock.t = T0 + SESSION_TTL_MS;
    const got = await ctx.req('GET', `/sessions/${o.id}`, { headers: { cookie: o.cookie } });
    assert.equal(got.status, 410);
    assert.equal(got.json.error.code, 'session_expired');
    const ext = await ctx.req('POST', `/sessions/${o.id}/extend`, { headers: { cookie: o.cookie } });
    assert.equal(ext.status, 410);
  } finally { await ctx.close(); }
});

test('admin-context: bare session host yields id and ownerBound; launcher and mismatched hosts reveal nothing; expired is 410', async () => {
  const ctx = await setup();
  try {
    const s = await create(ctx);
    const host = scopedHost(s.id);
    const ask = (h) => ctx.req('GET', '/admin-context', { headers: { host: h }, origin: null });
    const claimed = await ask(host);
    assert.equal(claimed.status, 200);
    assert.deepEqual(claimed.json, { id: s.id, ownerBound: false });
    const r = await ctx.req('POST', `/sessions/${s.id}/owner`, { headers: { cookie: `demo_setup=${s.setup}` }, body: { username: 'owner', password: PASSWORD } });
    assert.equal(r.status, 204);
    const bound = await ask(host);
    assert.equal(bound.status, 200);
    assert.deepEqual(bound.json, { id: s.id, ownerBound: true });
    for (const h of [HOST, scopedHost('ses_other')]) {
      const denied = await ask(h);
      assert.notEqual(denied.status, 200);
      assert.ok(!JSON.stringify(denied.json).includes(s.id));
    }
    ctx.clock.t = T0 + SESSION_TTL_MS;
    const expired = await ask(host);
    assert.equal(expired.status, 410);
    assert.equal(expired.json.error.code, 'session_expired');
  } finally { await ctx.close(); }
});

test('quotas: per-IP active, global capacity, creation rate', async () => {
  const ctx = await setup({ ipLimit: 2, globalLimit: 3, rateLimit: 100 });
  try {
    await create(ctx, { ip: '203.0.113.10' });
    await create(ctx, { ip: '203.0.113.10' });
    const perIp = await ctx.req('POST', '/sessions', { body: { templateId: 'hello' }, ip: '203.0.113.10' });
    assert.equal(perIp.status, 429);
    assert.equal(perIp.json.error.code, 'ip_quota_exceeded');
    await create(ctx, { ip: '203.0.113.11' });
    const global = await ctx.req('POST', '/sessions', { body: { templateId: 'hello' }, ip: '203.0.113.12' });
    assert.equal(global.status, 503);
    assert.equal(global.json.error.code, 'global_capacity_exceeded');
  } finally { await ctx.close(); }
  const ctx2 = await setup({ ipLimit: 5, globalLimit: 10, rateLimit: 2, rateWindowMs: 60_000 });
  try {
    await create(ctx2);
    await create(ctx2);
    const r = await ctx2.req('POST', '/sessions', { body: { templateId: 'hello' } });
    assert.equal(r.status, 429);
    assert.equal(r.json.error.code, 'rate_limited');
    assert.ok(Number(r.headers['retry-after']) >= 1);
  } finally { await ctx2.close(); }
});

test('unknown template and malformed body are 400', async () => {
  const ctx = await setup();
  try {
    assert.equal((await ctx.req('POST', '/sessions', { body: { templateId: 'nope' } })).json.error.code, 'unknown_template');
    assert.equal((await ctx.req('POST', '/sessions', { body: { templateId: 'hello', extra: 1 } })).status, 400);
    assert.equal((await ctx.req('POST', '/sessions', { raw: '{bad' })).status, 400);
  } finally { await ctx.close(); }
});

test('telegram webhook: unauthorized refused, authorized forwards to runtime and replies', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    const cfg = await ctx.req('PUT', `/sessions/${o.id}/telegram`, { headers: { cookie: o.cookie }, body: { botToken: BOT_TOKEN } });
    assert.equal(cfg.status, 200);
    assert.equal(ctx.telegram.calls.setWebhook.length, 1);
    const { url, secret } = ctx.telegram.calls.setWebhook[0];
    assert.equal(url, `${ORIGIN}${PREFIX}/ingress/telegram/${o.id}`);
    const update = { update_id: 1, message: { chat: { id: 42 }, text: 'hi' } };
    const ingress = `/ingress/telegram/${o.id}`;
    const noSecret = await ctx.req('POST', ingress, { body: update, origin: null });
    const badSecret = await ctx.req('POST', ingress, { body: update, origin: null, headers: { 'x-telegram-bot-api-secret-token': 'wrong' } });
    assert.equal(noSecret.status, 404);
    assert.equal(badSecret.status, 404);
    assert.equal(ctx.runtime.calls.invoke.length, 0);
    assert.equal(ctx.telegram.calls.sendMessage.length, 0);
    const ok = await ctx.req('POST', ingress, { body: update, origin: null, headers: { 'x-telegram-bot-api-secret-token': secret } });
    assert.equal(ok.status, 200);
    assert.equal(ctx.runtime.calls.invoke.length, 1);
    assert.deepEqual(ctx.runtime.calls.updates, [update]);
    assert.deepEqual(ctx.telegram.calls.sendMessage, [{ chatId: 42, text: 'pong' }]);
    // Same secret after expiry is refused and nothing more is forwarded.
    ctx.clock.t = T0 + SESSION_TTL_MS;
    const late = await ctx.req('POST', ingress, { body: update, origin: null, headers: { 'x-telegram-bot-api-secret-token': secret } });
    assert.equal(late.status, 404);
    assert.equal(ctx.runtime.calls.invoke.length, 1);
  } finally { await ctx.close(); }
});

test('reaper tears down expired deployments and removes the webhook; failures are retried', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    await ctx.req('PUT', `/sessions/${o.id}/telegram`, { headers: { cookie: o.cookie }, body: { botToken: BOT_TOKEN } });
    const ref = ctx.store.getSession(o.id).deploymentRef;
    assert.match(ref, /^svc_/);
    ctx.clock.t = T0 + SESSION_TTL_MS + 1;
    ctx.runtime.failTeardown = true;
    await ctx.gw.reap();
    assert.equal(ctx.runtime.calls.teardown.length, 0);
    assert.notEqual(ctx.store.getSession(o.id).state, 'expired');
    ctx.runtime.failTeardown = false;
    // Backoff: first failure schedules the retry exactly 15s after the failed attempt.
    const failedAt = ctx.clock.t;
    await ctx.gw.reap();
    assert.equal(ctx.runtime.calls.teardown.length, 0);
    ctx.clock.t = failedAt + 15_000 - 1;
    await ctx.gw.reap();
    assert.equal(ctx.runtime.calls.teardown.length, 0);
    ctx.clock.t = failedAt + 15_000;
    await ctx.gw.reap();
    assert.deepEqual(ctx.runtime.calls.teardown, [ref]);
    assert.equal(ctx.telegram.calls.deleteWebhook.length, 1);
    assert.equal(ctx.telegram.calls.deleteWebhook[0].ownedUrl, `${ORIGIN}${PREFIX}/ingress/telegram/${o.id}`);
    assert.equal(ctx.store.getSession(o.id).state, 'expired');
    await ctx.gw.reap();
    assert.equal(ctx.runtime.calls.teardown.length, 1);
  } finally { await ctx.close(); }
});

test('loadConfig requires distinct invoke origin and a separate non-root invoke token', () => {
  const base = {
    DEMO_ORIGIN: ORIGIN, DEMO_PUBLIC_BASE_ORIGIN: `https://${BASE_HOST}`, DEMO_DB_PATH: '/tmp/x.sqlite', DEMO_SEAL_KEY: Buffer.alloc(32, 7).toString('base64'),
    DEMO_PORT: '8080', DEMO_GLOBAL_LIMIT: '50', DEMO_IP_LIMIT: '5', DEMO_CREATE_RATE_LIMIT: '10', DEMO_CREATE_RATE_WINDOW_SECONDS: '3600',
    DEMO_RUNTIME_CONTROL_ORIGIN: 'https://ctl.example.test', DEMO_RUNTIME_INVOKE_ORIGIN: 'https://run.example.test',
    DEMO_RUNTIME_TENANT_TOKEN: `rtk_${'a'.repeat(24)}`, DEMO_RUNTIME_INVOKE_TOKEN: `rtk_${'b'.repeat(24)}`,
  };
  const cfg = loadConfig(base);
  assert.equal(cfg.invokeOrigin, 'https://run.example.test');
  assert.equal(cfg.invokeToken, base.DEMO_RUNTIME_INVOKE_TOKEN);
  assert.throws(() => loadConfig({ ...base, DEMO_RUNTIME_INVOKE_ORIGIN: base.DEMO_RUNTIME_CONTROL_ORIGIN }), /INVOKE_ORIGIN must differ/);
  assert.throws(() => loadConfig({ ...base, DEMO_RUNTIME_INVOKE_TOKEN: base.DEMO_RUNTIME_TENANT_TOKEN }), /INVOKE_TOKEN must differ/);
  assert.throws(() => loadConfig({ ...base, DEMO_RUNTIME_INVOKE_TOKEN: 'root-key' }), /non-root rtk_/);
  const { DEMO_RUNTIME_INVOKE_TOKEN: _t, ...noTok } = base;
  assert.throws(() => loadConfig(noTok), /DEMO_RUNTIME_INVOKE_TOKEN/);
});

test('owner delete tears the deployment down and invalidates the login', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    const del = await ctx.req('DELETE', `/sessions/${o.id}`, { headers: { cookie: o.cookie } });
    assert.equal(del.status, 204);
    await ctx.gw.settled();
    assert.equal(ctx.runtime.calls.teardown.length, 1);
    const got = await ctx.req('GET', `/sessions/${o.id}`, { headers: { cookie: o.cookie } });
    assert.equal(got.status, 410);
  } finally { await ctx.close(); }
});

test('restart: sessions, owner login, extension and pending cleanup survive a new gateway on the same file', async () => {
  const ctx = await setup();
  try {
    const o = await onboard(ctx);
    await ctx.req('POST', `/sessions/${o.id}/extend`, { headers: { cookie: o.cookie } });
    const gone = await onboard(ctx, { ip: '203.0.113.50' });
    ctx.runtime.failTeardown = true;
    await ctx.req('DELETE', `/sessions/${gone.id}`, { headers: { cookie: gone.cookie }, ip: '203.0.113.50' });
    await ctx.gw.settled();
    assert.equal(ctx.store.getSession(gone.id).state, 'deleting');
    const failedAt = ctx.clock.t;
    ctx.runtime.failTeardown = false;
    await ctx.halt();
    await ctx.boot();
    const login = await ctx.req('POST', `/sessions/${o.id}/login`, { body: { username: 'owner', password: PASSWORD } });
    assert.equal(login.status, 204);
    const cookie = `demo_session=${cookieOf(login, 'demo_session')}`;
    // Old cookie also still valid after restart.
    assert.equal((await ctx.req('GET', `/sessions/${o.id}`, { headers: { cookie: o.cookie } })).status, 200);
    const got = await ctx.req('GET', `/sessions/${o.id}`, { headers: { cookie } });
    assert.equal(got.json.extended, true);
    assert.equal((await ctx.req('POST', `/sessions/${o.id}/extend`, { headers: { cookie } })).json.error.code, 'already_extended');
    // Pending cleanup of the deleted session is picked up by the reaper after restart.
    // The persisted lease forbids reaping before it is due, and allows it exactly at due.
    ctx.clock.t = failedAt + 15_000 - 1;
    await ctx.gw.reap();
    assert.equal(ctx.store.getSession(gone.id).state, 'deleting');
    ctx.clock.t = failedAt + 15_000;
    await ctx.gw.reap();
    assert.equal(ctx.store.getSession(gone.id).state, 'expired');
  } finally { await ctx.close(); }
});
