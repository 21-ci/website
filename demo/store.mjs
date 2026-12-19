import { DatabaseSync } from 'node:sqlite';
import { createHash, timingSafeEqual } from 'node:crypto';

// Durable demo-gateway store. Synchronous SQL via node:sqlite.
// Stores only: hashes of tokens/secrets/IPs, caller-supplied password hash and
// caller-supplied ciphertext. Never plaintext credentials, cookies or source.
// All times are epoch milliseconds supplied by the caller (`now`).

export const SESSION_TTL_MS = 1800 * 1000;
export const EXTENSION_MS = 86400 * 1000;
export const ACTIVE_STATES = ['provisioning', 'awaiting_owner_setup', 'ready'];

const SCHEMA = `
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL,
  template_digest TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('provisioning','awaiting_owner_setup','ready','failed','deleting','expired')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  extended INTEGER NOT NULL DEFAULT 0,
  setup_token_hash TEXT,
  owner_bound INTEGER NOT NULL DEFAULT 0,
  password_hash TEXT,
  deployment_ref TEXT,
  tg_ciphertext BLOB,
  tg_secret_hash TEXT,
  tg_bot_username TEXT,
  tg_webhook_active INTEGER NOT NULL DEFAULT 0,
  cleanup_done INTEGER NOT NULL DEFAULT 0,
  cleanup_lease_until INTEGER NOT NULL DEFAULT 0,
  cleanup_attempts INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE INDEX IF NOT EXISTS sessions_ip_idx ON sessions(ip_hash, state);
CREATE INDEX IF NOT EXISTS sessions_cleanup_idx ON sessions(cleanup_done, expires_at);
CREATE TABLE IF NOT EXISTS creations (
  ip_hash TEXT NOT NULL,
  at INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS creations_idx ON creations(ip_hash, at);
CREATE TABLE IF NOT EXISTS logins (
  token_hash TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS logins_session_idx ON logins(session_id);
CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT NOT NULL,
  at INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS login_attempts_idx ON login_attempts(key, at);
`;

export const sha256hex = (v) => createHash('sha256').update(String(v)).digest('hex');

export const hostLabel = (id) => `s${sha256hex(id).slice(0, 32)}`;

function hashEq(aHex, bHex) {
  if (typeof aHex !== 'string' || typeof bHex !== 'string') return false;
  const a = Buffer.from(aHex, 'hex');
  const b = Buffer.from(bHex, 'hex');
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

function toSession(r, ipActive) {
  if (!r) return null;
  return {
    id: r.id,
    templateId: r.template_id,
    templateDigest: r.template_digest,
    state: r.state,
    ownerBound: !!r.owner_bound,
    createdAt: r.created_at,
    expiresAt: r.expires_at,
    extended: !!r.extended,
    deploymentRef: r.deployment_ref,
    telegram: {
      configured: r.tg_ciphertext != null,
      webhookActive: !!r.tg_webhook_active,
      botUsername: r.tg_bot_username ?? null,
    },
    ...(ipActive === undefined ? {} : { ipActive }),
  };
}

export function createStore(path) {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA synchronous = FULL;');
  db.exec(SCHEMA);
  // Additive migration for databases created before owner usernames were persisted.
  if (!db.prepare('PRAGMA table_info(sessions)').all().some((c) => c.name === 'owner_username')) {
    db.exec('ALTER TABLE sessions ADD COLUMN owner_username TEXT');
  }
  // Additive migration: single-use claim marker (setup link already exchanged for a cookie token).
  if (!db.prepare('PRAGMA table_info(sessions)').all().some((c) => c.name === 'setup_claimed')) {
    db.exec('ALTER TABLE sessions ADD COLUMN setup_claimed INTEGER NOT NULL DEFAULT 0');
  }

  // Additive migration: indexed session-vhost label (derived from the id hash) for host -> session lookup.
  if (!db.prepare('PRAGMA table_info(sessions)').all().some((c) => c.name === 'host_label')) {
    db.exec('ALTER TABLE sessions ADD COLUMN host_label TEXT');
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS sessions_host_label_idx ON sessions(host_label)');
  {
    const upd = db.prepare('UPDATE sessions SET host_label = ? WHERE id = ?');
    for (const r of db.prepare('SELECT id FROM sessions WHERE host_label IS NULL').all()) upd.run(hostLabel(r.id), r.id);
  }

  const q = {
    get: db.prepare('SELECT * FROM sessions WHERE id = ?'),
    countGlobal: db.prepare(`SELECT COUNT(*) AS n FROM sessions WHERE state IN ('provisioning','awaiting_owner_setup','ready') AND expires_at > ?`),
    countIp: db.prepare(`SELECT COUNT(*) AS n FROM sessions WHERE ip_hash = ? AND state IN ('provisioning','awaiting_owner_setup','ready') AND expires_at > ?`),
    countRate: db.prepare('SELECT COUNT(*) AS n, MIN(at) AS oldest FROM creations WHERE ip_hash = ? AND at > ?'),
    pruneCreations: db.prepare('DELETE FROM creations WHERE at <= ?'),
    insert: db.prepare(`INSERT INTO sessions (id, template_id, template_digest, ip_hash, state, created_at, expires_at, setup_token_hash, host_label)
      VALUES (?, ?, ?, ?, 'provisioning', ?, ?, ?, ?)`),
    byLabel: db.prepare('SELECT id, state, expires_at, owner_bound FROM sessions WHERE host_label = ?'),
    insertCreation: db.prepare('INSERT INTO creations (ip_hash, at) VALUES (?, ?)'),
    setReady: db.prepare(`UPDATE sessions SET state = 'awaiting_owner_setup', deployment_ref = ? WHERE id = ? AND state = 'provisioning'`),
    setRef: db.prepare(`UPDATE sessions SET deployment_ref = ? WHERE id = ? AND state = 'provisioning'`),
    setFailed: db.prepare(`UPDATE sessions SET state = 'failed' WHERE id = ? AND state = 'provisioning'`),
    markDeleting: db.prepare(`UPDATE sessions SET state = 'deleting', setup_token_hash = NULL, cleanup_lease_until = 0 WHERE id = ? AND state NOT IN ('deleting','expired')`),
    bind: db.prepare(`UPDATE sessions SET owner_bound = 1, state = 'ready', owner_username = ?, password_hash = ?, setup_token_hash = NULL
      WHERE id = ? AND owner_bound = 0 AND state = 'awaiting_owner_setup' AND expires_at > ?`),
    insertLogin: db.prepare('INSERT INTO logins (token_hash, session_id, expires_at) VALUES (?, ?, ?)'),
    getLogin: db.prepare('SELECT session_id, expires_at FROM logins WHERE token_hash = ?'),
    delLogin: db.prepare('DELETE FROM logins WHERE token_hash = ?'),
    delLogins: db.prepare('DELETE FROM logins WHERE session_id = ?'),
    pruneLogins: db.prepare('DELETE FROM logins WHERE expires_at <= ?'),
    extend: db.prepare(`UPDATE sessions SET expires_at = expires_at + ?, extended = 1
      WHERE id = ? AND extended = 0 AND owner_bound = 1 AND state = 'ready' AND expires_at > ?`),
    setTg: db.prepare(`UPDATE sessions SET tg_ciphertext = ?, tg_secret_hash = ?, tg_bot_username = ?, tg_webhook_active = ?
      WHERE id = ? AND state = 'ready' AND expires_at > ? AND tg_ciphertext IS NULL`),
    replaceTg: db.prepare(`UPDATE sessions SET tg_ciphertext = ?, tg_secret_hash = ?, tg_bot_username = ?, tg_webhook_active = ?
      WHERE id = ? AND state = 'ready' AND expires_at > ?`),
    tgActive: db.prepare('UPDATE sessions SET tg_webhook_active = ?, tg_bot_username = COALESCE(?, tg_bot_username) WHERE id = ? AND tg_ciphertext IS NOT NULL'),
    clearTg: db.prepare('UPDATE sessions SET tg_ciphertext = NULL, tg_secret_hash = NULL, tg_bot_username = NULL, tg_webhook_active = 0 WHERE id = ?'),
    tgSecret: db.prepare('SELECT tg_secret_hash, state, expires_at FROM sessions WHERE id = ? AND tg_ciphertext IS NOT NULL'),
    tgCipher: db.prepare('SELECT tg_ciphertext FROM sessions WHERE id = ?'),
    pwHash: db.prepare('SELECT owner_username, password_hash, state, expires_at, owner_bound FROM sessions WHERE id = ?'),
    claimSetup: db.prepare(`UPDATE sessions SET setup_token_hash = ?, setup_claimed = 1
      WHERE id = ? AND setup_token_hash = ? AND setup_claimed = 0 AND owner_bound = 0
        AND state IN ('provisioning','awaiting_owner_setup','ready') AND expires_at > ?`),
    setupHash: db.prepare('SELECT setup_token_hash FROM sessions WHERE id = ?'),
    dueForCleanup: db.prepare(`SELECT id FROM sessions
      WHERE cleanup_done = 0 AND cleanup_lease_until <= ? AND (state = 'deleting' OR state = 'failed' OR expires_at <= ?)
      ORDER BY cleanup_lease_until, cleanup_attempts, expires_at LIMIT ?`),
    claim: db.prepare(`UPDATE sessions SET cleanup_lease_until = ?, cleanup_attempts = cleanup_attempts + 1,
      state = CASE WHEN state IN ('deleting','failed') THEN state ELSE 'deleting' END
      WHERE id = ? AND cleanup_done = 0 AND cleanup_lease_until <= ?`),
    cleanupDone: db.prepare(`UPDATE sessions SET cleanup_done = 1, state = CASE WHEN state = 'failed' THEN 'failed' ELSE 'expired' END,
      owner_username = NULL, password_hash = NULL, setup_token_hash = NULL, tg_ciphertext = NULL, tg_secret_hash = NULL, tg_webhook_active = 0, cleanup_lease_until = 0
      WHERE id = ?`),
    cleanupRelease: db.prepare('UPDATE sessions SET cleanup_lease_until = ? WHERE id = ? AND cleanup_done = 0 AND cleanup_lease_until > 0'),
    purge: db.prepare('DELETE FROM sessions WHERE cleanup_done = 1 AND expires_at <= ?'),
    attemptCount: db.prepare('SELECT COUNT(*) AS n, MIN(at) AS oldest FROM login_attempts WHERE key = ? AND at > ?'),
    attemptAdd: db.prepare('INSERT INTO login_attempts (key, at) VALUES (?, ?)'),
    attemptClear: db.prepare('DELETE FROM login_attempts WHERE key = ?'),
    attemptPrune: db.prepare('DELETE FROM login_attempts WHERE at <= ?'),
  };

  // BEGIN IMMEDIATE transaction; rolls back on throw. Not re-entrant.
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const r = fn();
      db.exec('COMMIT');
      return r;
    } catch (e) {
      try { db.exec('ROLLBACK'); } catch { /* already rolled back */ }
      throw e;
    }
  }

  const live = (r, now) => r && r.expires_at > now && ACTIVE_STATES.includes(r.state);

  return {
    transaction,
    close: () => db.close(),

    // Atomic admission: global cap, per-IP active cap, per-IP creation rate; then insert.
    // Returns {ok:true, session} | {ok:false, code:'global_capacity_exceeded'|'ip_quota_exceeded'|'rate_limited', retryAfterSeconds}.
    createSession({ id, templateId, templateDigest, ip, setupToken, now, globalLimit, ipLimit, rateLimit, rateWindowMs }) {
      const ipHash = sha256hex(ip);
      return transaction(() => {
        q.pruneCreations.run(now - rateWindowMs);
        if (q.countGlobal.get(now).n >= globalLimit) return { ok: false, code: 'global_capacity_exceeded', retryAfterSeconds: 30 };
        const active = q.countIp.get(ipHash, now).n;
        if (active >= ipLimit) return { ok: false, code: 'ip_quota_exceeded', retryAfterSeconds: 60 };
        const rate = q.countRate.get(ipHash, now - rateWindowMs);
        if (rate.n >= rateLimit) {
          return { ok: false, code: 'rate_limited', retryAfterSeconds: Math.max(1, Math.ceil((rate.oldest + rateWindowMs - now) / 1000)) };
        }
        q.insert.run(id, templateId, templateDigest, ipHash, now, now + SESSION_TTL_MS, sha256hex(setupToken), hostLabel(id));
        q.insertCreation.run(ipHash, now);
        return { ok: true, session: toSession(q.get.get(id), active + 1) };
      });
    },

    // Read-only lookup by session vhost label; never allocates. Returns {id, active, ownerBound} | null.
    adminContextByLabel(label, now) {
      const r = q.byLabel.get(label);
      if (!r) return null;
      return { id: r.id, active: r.expires_at > now && ACTIVE_STATES.includes(r.state), ownerBound: !!r.owner_bound };
    },
    getSession(id) { return toSession(q.get.get(id)); },
    ipActive(ip, now) { return q.countIp.get(sha256hex(ip), now).n; },

    // Records the just-created service while provisioning so cleanup can reap it even if
    // markProvisioned never runs; returns whether the row was still provisioning.
    recordDeploymentRef(id, serviceId) { return q.setRef.run(serviceId ?? null, id).changes === 1; },
    // provisioning -> awaiting_owner_setup; returns whether the transition happened.
    markProvisioned(id, deploymentRef) { return q.setReady.run(deploymentRef ?? null, id).changes === 1; },
    markFailed(id) { return q.setFailed.run(id).changes === 1; },
    // Owner/system delete: state -> deleting, invalidates logins. Cleanup then claims it.
    markDeleting(id) {
      return transaction(() => {
        q.delLogins.run(id);
        return q.markDeleting.run(id).changes === 1;
      });
    },

    // Atomic single-use exchange: the hashed original link token is replaced by the hash of a new
    // cookie token in one conditional UPDATE, so exactly one caller can ever win. Owner binding
    // still verifies (and consumes) the cookie token afterwards.
    exchangeSetupToken({ id, linkToken, cookieToken, now }) {
      return q.claimSetup.run(sha256hex(cookieToken), id, sha256hex(linkToken), now).changes === 1;
    },

    // Constant-time check of the setup cookie value against the stored hash.
    verifySetupToken(id, token) {
      const r = q.setupHash.get(id);
      return !!r?.setup_token_hash && hashEq(r.setup_token_hash, sha256hex(token));
    },

    // One-time owner binding. Verifies setup token, consumes it, stores the password hash and
    // issues a login token, all atomically. Returns {ok:true,expiresAt} or
    // {ok:false, code:'session_not_found'|'session_expired'|'setup_forbidden'|'owner_already_bound'}.
    bindOwner({ id, username, setupToken, passwordHash, loginToken, now }) {
      return transaction(() => {
        const r = q.get.get(id);
        if (!r) return { ok: false, code: 'session_not_found' };
        if (r.expires_at <= now || !ACTIVE_STATES.includes(r.state)) return { ok: false, code: 'session_expired' };
        if (r.owner_bound) return { ok: false, code: 'owner_already_bound' };
        if (!r.setup_token_hash || !hashEq(r.setup_token_hash, sha256hex(setupToken))) return { ok: false, code: 'setup_forbidden' };
        if (r.state !== 'awaiting_owner_setup' || q.bind.run(username, passwordHash, id, now).changes !== 1) {
          return { ok: false, code: 'session_expired' };
        }
        q.insertLogin.run(sha256hex(loginToken), id, r.expires_at);
        return { ok: true, expiresAt: r.expires_at };
      });
    },

    // Data for login verification (caller verifies the password hash itself).
    // Returns {ok:true,username,passwordHash} or {ok:false, code}.
    getLoginCredential(id, now) {
      const r = q.pwHash.get(id);
      if (!r) return { ok: false, code: 'session_not_found' };
      if (r.expires_at <= now || !ACTIVE_STATES.includes(r.state)) return { ok: false, code: 'session_expired' };
      if (!r.owner_bound) return { ok: false, code: 'owner_not_bound' };
      return { ok: true, username: r.owner_username, passwordHash: r.password_hash };
    },

    // Login cookie token never outlives the session. Returns expiresAt or null.
    createLogin({ id, loginToken, now }) {
      return transaction(() => {
        const r = q.get.get(id);
        if (!r || !r.owner_bound || !live(r, now)) return null;
        q.pruneLogins.run(now);
        q.insertLogin.run(sha256hex(loginToken), id, r.expires_at);
        return r.expires_at;
      });
    },
    // Scoped: token must belong to this session id. Returns session or null.
    authenticateOwner(id, loginToken, now) {
      if (!loginToken) return null;
      const l = q.getLogin.get(sha256hex(loginToken));
      if (!l || l.session_id !== id || l.expires_at <= now) return null;
      const r = q.get.get(id);
      return live(r, now) && r.owner_bound ? toSession(r, q.countIp.get(r.ip_hash, now).n) : null;
    },
    logout(id, loginToken) {
      const l = q.getLogin.get(sha256hex(loginToken));
      if (!l || l.session_id !== id) return false;
      return q.delLogin.run(sha256hex(loginToken)).changes === 1;
    },

    // One-time extension: exactly +86400s to the original expiry, never revives.
    // Returns {ok:true,expiresAt} | {ok:false, code:'session_not_found'|'session_expired'|'already_extended'}.
    extend(id, now) {
      return transaction(() => {
        const r = q.get.get(id);
        if (!r) return { ok: false, code: 'session_not_found' };
        if (r.expires_at <= now || !ACTIVE_STATES.includes(r.state)) return { ok: false, code: 'session_expired' };
        if (r.extended) return { ok: false, code: 'already_extended' };
        if (q.extend.run(EXTENSION_MS, id, now).changes !== 1) return { ok: false, code: 'session_expired' };
        return { ok: true, expiresAt: r.expires_at + EXTENSION_MS };
      });
    },

    // Telegram. Caller supplies ciphertext (Buffer/Uint8Array) and the plaintext webhook secret
    // is hashed here; only the hash is stored.
    // Returns {ok:true} | {ok:false, code:'telegram_already_configured'|'session_expired'}.
    setTelegram({ id, ciphertext, webhookSecret, botUsername, webhookActive, now, replace = false }) {
      const stmt = replace ? q.replaceTg : q.setTg;
      const res = stmt.run(ciphertext, sha256hex(webhookSecret), botUsername ?? null, webhookActive ? 1 : 0, id, now);
      if (res.changes === 1) return { ok: true };
      const r = q.get.get(id);
      return { ok: false, code: r && live(r, now) && r.tg_ciphertext ? 'telegram_already_configured' : 'session_expired' };
    },
    setTelegramWebhookActive(id, active, botUsername) { return q.tgActive.run(active ? 1 : 0, botUsername ?? null, id).changes === 1; },
    clearTelegram(id) { return q.clearTg.run(id).changes === 1; },
    getTelegramCiphertext(id) { return q.tgCipher.get(id)?.tg_ciphertext ?? null; },
    // Ingress auth: constant-time; false for unknown/unconfigured/inactive sessions alike.
    verifyWebhookSecret(id, provided, now) {
      const r = q.tgSecret.get(id);
      const ok = !!r && r.tg_secret_hash != null && hashEq(r.tg_secret_hash, sha256hex(provided ?? ''));
      return ok && r.expires_at > now && r.state === 'ready';
    },

    // Login attempt throttling keyed by caller (e.g. sessionId + ip hash).
    // Returns {limited, retryAfterSeconds}.
    loginThrottle(key, { now, limit, windowMs }) {
      q.attemptPrune.run(now - windowMs);
      const r = q.attemptCount.get(key, now - windowMs);
      return r.n >= limit
        ? { limited: true, retryAfterSeconds: Math.max(1, Math.ceil((r.oldest + windowMs - now) / 1000)) }
        : { limited: false, retryAfterSeconds: null };
    },
    recordLoginFailure(key, now) { q.attemptAdd.run(key, now); },
    clearLoginFailures(key) { q.attemptClear.run(key); },

    // Cleanup claiming: leases due sessions (expired, deleting, failed) so exactly one worker
    // handles each. Returns [{id, deploymentRef, state}]. Lease lapses after leaseMs if the
    // worker dies; completeCleanup finalizes, releaseCleanup retries immediately.
    claimCleanup({ now, leaseMs, limit = 10 } = {}) {
      if (!Number.isFinite(now) || !Number.isFinite(leaseMs) || leaseMs <= 0 || !Number.isInteger(limit) || limit < 1) return [];
      return transaction(() => {
        const out = [];
        for (const { id } of q.dueForCleanup.all(now, now, limit)) {
          if (q.claim.run(now + leaseMs, id, now).changes === 1) {
            q.delLogins.run(id);
            const r = q.get.get(id);
            out.push({ id, deploymentRef: r.deployment_ref, state: r.state, cleanupAttempts: r.cleanup_attempts });
          }
        }
        return out;
      });
    },
    completeCleanup(id) { return transaction(() => { q.delLogins.run(id); return q.cleanupDone.run(id).changes === 1; }); },
    // Schedules the next attempt at retryAtMs (nonzero epoch ms). Service ref and sealed
    // credentials stay until completeCleanup. Invalid retryAtMs leaves the current lease
    // in place (no early re-claim) and returns false.
    releaseCleanup(id, retryAtMs) {
      if (!Number.isFinite(retryAtMs) || retryAtMs <= 0) return false;
      return q.cleanupRelease.run(Math.floor(retryAtMs), id).changes === 1;
    },
    // Remove finished rows (and their audit-free data) older than retention.
    purgeFinished(before) { return q.purge.run(before).changes; },
  };
}
