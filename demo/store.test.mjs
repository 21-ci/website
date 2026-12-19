import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore, SESSION_TTL_MS, EXTENSION_MS, sha256hex } from './store.mjs';

const T0 = 1_800_000_000_000;
const LIM = { globalLimit: 10, ipLimit: 3, rateLimit: 50, rateWindowMs: 3600_000 };

function withStore(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'demo-store-'));
  const path = join(dir, 'demo.sqlite');
  return (async () => {
    try { await fn(path); } finally { rmSync(dir, { recursive: true, force: true }); }
  })();
}

const mk = (s, id, o = {}) => s.createSession({
  id, templateId: 'hello', templateDigest: 'sha256:x', ip: '203.0.113.1', setupToken: `setup-${id}`, now: T0, ...LIM, ...o,
});

function ready(s, id, now = T0) {
  assert.ok(s.markProvisioned(id, `svc_${id}`));
  const r = s.bindOwner({ id, username: 'owner', setupToken: `setup-${id}`, passwordHash: 'h', loginToken: `login-${id}`, now });
  assert.ok(r.ok);
  return r;
}

test('create stores 30 min expiry and only hashes', () => withStore(async (path) => {
  const s = createStore(path);
  const r = mk(s, 'a');
  assert.equal(r.ok, true);
  assert.equal(r.session.state, 'provisioning');
  assert.equal(r.session.expiresAt, T0 + SESSION_TTL_MS);
  assert.equal(s.verifySetupToken('a', 'setup-a'), true);
  assert.equal(s.verifySetupToken('a', 'nope'), false);
  s.close();
}));

test('admission: per-IP, global and creation-rate limits', () => withStore(async (path) => {
  const s = createStore(path);
  for (const id of ['a', 'b', 'c']) assert.ok(mk(s, id).ok);
  assert.equal(mk(s, 'd').code, 'ip_quota_exceeded');
  assert.ok(mk(s, 'e', { ip: '203.0.113.2', globalLimit: 4 }).ok);
  assert.equal(mk(s, 'f', { ip: '203.0.113.3', globalLimit: 4 }).code, 'global_capacity_exceeded');
  const rate = mk(s, 'g', { ip: '203.0.113.9', rateLimit: 1, rateWindowMs: 60_000 });
  assert.ok(rate.ok);
  const blocked = mk(s, 'h', { ip: '203.0.113.9', rateLimit: 1, rateWindowMs: 60_000 });
  assert.equal(blocked.code, 'rate_limited');
  assert.ok(blocked.retryAfterSeconds >= 1);
  // Expired sessions stop counting against quotas.
  assert.ok(mk(s, 'i', { now: T0 + SESSION_TTL_MS, ip: '203.0.113.1' }).ok);
  s.close();
}));

test('owner binding is one-time and requires the right setup token', () => withStore(async (path) => {
  const s = createStore(path);
  mk(s, 'a');
  assert.equal(s.bindOwner({ id: 'a', username: 'o', setupToken: 'setup-a', passwordHash: 'h', loginToken: 'l', now: T0 }).code, 'session_expired'); // still provisioning
  assert.equal(s.bindOwner({ id: 'a', username: 'o', setupToken: 'x', passwordHash: 'h', loginToken: 'l', now: T0 }).code, 'setup_forbidden'); // wrong token never reveals state
  s.markProvisioned('a', 'svc_a');
  assert.equal(s.bindOwner({ id: 'a', username: 'o', setupToken: 'wrong', passwordHash: 'h', loginToken: 'l', now: T0 }).code, 'setup_forbidden');
  const ok = s.bindOwner({ id: 'a', username: 'o', setupToken: 'setup-a', passwordHash: 'h', loginToken: 'l1', now: T0 });
  assert.deepEqual([ok.ok, ok.expiresAt], [true, T0 + SESSION_TTL_MS]);
  assert.equal(s.bindOwner({ id: 'a', username: 'o', setupToken: 'setup-a', passwordHash: 'h', loginToken: 'l2', now: T0 }).code, 'owner_already_bound');
  assert.equal(s.verifySetupToken('a', 'setup-a'), false);
  s.close();
}));

test('login tokens are scoped to their session and expire with it', () => withStore(async (path) => {
  const s = createStore(path);
  mk(s, 'a');
  mk(s, 'b', { ip: '203.0.113.2' });
  ready(s, 'a');
  ready(s, 'b');
  assert.ok(s.authenticateOwner('a', 'login-a', T0 + 1));
  assert.equal(s.authenticateOwner('b', 'login-a', T0 + 1), null);
  assert.equal(s.authenticateOwner('a', 'login-a', T0 + SESSION_TTL_MS), null);
  assert.equal(s.logout('a', 'login-a'), true);
  assert.equal(s.authenticateOwner('a', 'login-a', T0 + 1), null);
  s.close();
}));

test('extension is exactly once, +24h, never revives', () => withStore(async (path) => {
  const s = createStore(path);
  mk(s, 'a');
  assert.equal(s.extend('a', T0).code, 'session_expired'); // not ready/bound
  mk(s, 'b', { ip: '203.0.113.2' });
  ready(s, 'b');
  const r = s.extend('b', T0 + 1000);
  assert.deepEqual([r.ok, r.expiresAt], [true, T0 + SESSION_TTL_MS + EXTENSION_MS]);
  assert.equal(s.extend('b', T0 + 2000).code, 'already_extended');
  assert.equal(s.getSession('b').expiresAt, T0 + SESSION_TTL_MS + EXTENSION_MS);
  mk(s, 'c', { ip: '203.0.113.3' });
  ready(s, 'c');
  assert.equal(s.extend('c', T0 + SESSION_TTL_MS).code, 'session_expired');
  assert.equal(s.extend('zzz', T0).code, 'session_not_found');
  s.close();
}));

test('webhook secret: constant-hash match only while ready and unexpired', () => withStore(async (path) => {
  const s = createStore(path);
  mk(s, 'a');
  ready(s, 'a');
  assert.ok(s.setTelegram({ id: 'a', ciphertext: Buffer.from('ct'), webhookSecret: 'sec', botUsername: 'b', webhookActive: true, now: T0 }).ok);
  assert.equal(s.setTelegram({ id: 'a', ciphertext: Buffer.from('ct2'), webhookSecret: 'sec2', now: T0 }).code, 'telegram_already_configured');
  assert.equal(s.verifyWebhookSecret('a', 'sec', T0 + 1), true);
  assert.equal(s.verifyWebhookSecret('a', 'other', T0 + 1), false);
  assert.equal(s.verifyWebhookSecret('a', 'sec', T0 + SESSION_TTL_MS), false);
  assert.equal(s.verifyWebhookSecret('nope', 'sec', T0), false);
  assert.equal(Buffer.from(s.getTelegramCiphertext('a')).toString(), 'ct');
  s.clearTelegram('a');
  assert.equal(s.verifyWebhookSecret('a', 'sec', T0 + 1), false);
  s.close();
}));

test('login throttle counts within the window and clears', () => withStore(async (path) => {
  const s = createStore(path);
  const o = { limit: 2, windowMs: 1000 };
  assert.equal(s.loginThrottle('k', { now: T0, ...o }).limited, false);
  s.recordLoginFailure('k', T0);
  s.recordLoginFailure('k', T0 + 1);
  assert.equal(s.loginThrottle('k', { now: T0 + 2, ...o }).limited, true);
  assert.equal(s.loginThrottle('k', { now: T0 + 1001, ...o }).limited, false);
  s.recordLoginFailure('k', T0 + 1002);
  s.recordLoginFailure('k', T0 + 1003);
  s.clearLoginFailures('k');
  assert.equal(s.loginThrottle('k', { now: T0 + 1004, ...o }).limited, false);
  s.close();
}));

test('cleanup: expired, deleting and failed are claimed once under a lease; release retries; complete wipes secrets', () => withStore(async (path) => {
  const s = createStore(path);
  mk(s, 'exp');
  ready(s, 'exp');
  s.setTelegram({ id: 'exp', ciphertext: Buffer.from('ct'), webhookSecret: 's', now: T0 });
  mk(s, 'del', { ip: '203.0.113.2' });
  ready(s, 'del');
  mk(s, 'bad', { ip: '203.0.113.3' });
  assert.ok(s.markFailed('bad'));
  assert.ok(s.markDeleting('del'));
  assert.equal(s.authenticateOwner('del', 'login-del', T0 + 1), null);
  mk(s, 'live', { ip: '203.0.113.4', now: T0 + SESSION_TTL_MS });

  const now = T0 + SESSION_TTL_MS + 5;
  const first = s.claimCleanup({ now, leaseMs: 60_000 });
  assert.deepEqual(first.map((c) => c.id).sort(), ['bad', 'del', 'exp']);
  assert.equal(first.find((c) => c.id === 'exp').deploymentRef, 'svc_exp');
  assert.deepEqual(s.claimCleanup({ now: now + 1, leaseMs: 60_000 }), []);
  // Release without a valid retry time keeps the lease (no early re-claim).
  assert.equal(s.releaseCleanup('exp'), false);
  assert.equal(s.releaseCleanup('exp', 0), false);
  assert.deepEqual(s.claimCleanup({ now: now + 2, leaseMs: 60_000 }), []);
  // Release with an explicit retry time: not claimable one ms before, claimable exactly at it.
  assert.equal(s.releaseCleanup('exp', now + 10_000), true);
  assert.deepEqual(s.claimCleanup({ now: now + 9_999, leaseMs: 60_000 }), []);
  assert.deepEqual(s.claimCleanup({ now: now + 10_000, leaseMs: 60_000 }).map((c) => c.id), ['exp']);
  // Lease lapses if the worker dies.
  assert.deepEqual(s.claimCleanup({ now: now + 70_000, leaseMs: 60_000 }).map((c) => c.id).sort(), ['bad', 'del', 'exp']);
  for (const id of ['exp', 'del', 'bad']) assert.ok(s.completeCleanup(id));
  assert.equal(s.getSession('exp').state, 'expired');
  assert.equal(s.getSession('bad').state, 'failed');
  assert.equal(s.getTelegramCiphertext('exp'), null);
  assert.deepEqual(s.claimCleanup({ now: now + 200_000, leaseMs: 60_000 }).map((c) => c.id).filter((i) => i !== 'live'), []);
  assert.equal(s.purgeFinished(T0), 0);
  assert.equal(s.purgeFinished(T0 + 10 * SESSION_TTL_MS), 3);
  assert.equal(s.getSession('exp'), null);
  s.close();
}));

test('restart persistence: state, hashes, quotas, throttle and cleanup leases survive reopen', () => withStore(async (path) => {
  let s = createStore(path);
  mk(s, 'a');
  ready(s, 'a');
  s.extend('a', T0 + 1);
  s.setTelegram({ id: 'a', ciphertext: Buffer.from('ct'), webhookSecret: 'sec', botUsername: 'b', webhookActive: true, now: T0 });
  s.recordLoginFailure('k', T0);
  s.markDeleting('a');
  s.claimCleanup({ now: T0 + 10, leaseMs: 60_000 });
  s.close();

  s = createStore(path);
  const r = s.getSession('a');
  assert.equal(r.state, 'deleting');
  assert.equal(r.extended, true);
  assert.equal(r.ownerBound, true);
  assert.equal(r.deploymentRef, 'svc_a');
  assert.equal(r.expiresAt, T0 + SESSION_TTL_MS + EXTENSION_MS);
  assert.equal(r.telegram.botUsername, 'b');
  assert.equal(s.getLoginCredential('a', T0 + 20).code, 'session_expired');
  assert.equal(s.loginThrottle('k', { now: T0 + 1, limit: 1, windowMs: 1000 }).limited, true);
  assert.equal(s.ipActive('203.0.113.1', T0 + 20), 0);
  // The lease from before the restart is still honoured, then lapses.
  assert.deepEqual(s.claimCleanup({ now: T0 + 20, leaseMs: 60_000 }), []);
  assert.deepEqual(s.claimCleanup({ now: T0 + 61_000, leaseMs: 60_000 }).map((c) => c.id), ['a']);
  // Creation-rate history is persisted too.
  assert.equal(mk(s, 'b', { rateLimit: 1, rateWindowMs: 3600_000, now: T0 + 30 }).code, 'rate_limited');
  assert.equal(sha256hex('x').length, 64);
  s.close();
}));
