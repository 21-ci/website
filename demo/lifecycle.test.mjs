import test from 'node:test';
import assert from 'node:assert/strict';
import { createLifetime, extendLifetime, isExpired } from './lifecycle.mjs';

test('starts at +30 minutes', () => {
  const l = createLifetime(1000);
  assert.equal(l.expiresAt, 1_801_000);
  assert.equal(l.extended, false);
});

test('expiry boundary: now >= expiresAt', () => {
  const l = createLifetime(0);
  assert.equal(isExpired(l, 1_799_999), false);
  assert.equal(isExpired(l, 1_800_000), true);
});

test('extends once by exactly 24h, immutably', () => {
  const l = createLifetime(0);
  const r = extendLifetime(l, 1_799_999);
  assert.equal(r.lifetime.expiresAt, 1_800_000 + 86_400_000);
  assert.equal(r.lifetime.extended, true);
  assert.equal(l.expiresAt, 1_800_000);
  assert.equal(extendLifetime(r.lifetime, 5).error.code, 'already_extended');
});

test('extension at expiry instant fails', () => {
  assert.equal(extendLifetime(createLifetime(0), 1_800_000).error.code, 'expired');
});

test('expired takes precedence over already extended', () => {
  const r = extendLifetime(createLifetime(0), 1).lifetime;
  assert.equal(extendLifetime(r, r.expiresAt).error.code, 'expired');
});
