import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

const SCRYPT_PARAMS = Object.freeze({ N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const KEY_LEN = 64;
const SALT_LEN = 16;
const FORMAT = 'scrypt';
const SEAL_VERSION = 'v1';
const IV_LEN = 12;
const TAG_LEN = 16;
const B64URL = /^[A-Za-z0-9_-]+$/;

/** Thrown for invalid input or an unusable/tampered sealed value. `code` is stable. */
export class CredentialError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CredentialError';
    this.code = code;
  }
}

/** Returns null when valid, otherwise 'password_invalid' | 'password_too_short' | 'password_too_long'. */
export function validatePassword(password) {
  if (typeof password !== 'string') return 'password_invalid';
  const length = [...password].length;
  if (length < PASSWORD_MIN_LENGTH) return 'password_too_short';
  if (length > PASSWORD_MAX_LENGTH) return 'password_too_long';
  return null;
}

function scryptAsync(password, salt, keylen, params) {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, keylen, params, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

/** Hash an owner password. Rejects with CredentialError on invalid password. Returns a self-describing string. */
export async function hashPassword(password) {
  const problem = validatePassword(password);
  if (problem) throw new CredentialError(problem, `invalid password: ${problem}`);
  const salt = randomBytes(SALT_LEN);
  const { N, r, p } = SCRYPT_PARAMS;
  const key = await scryptAsync(password, salt, KEY_LEN, SCRYPT_PARAMS);
  return [FORMAT, N, r, p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

/** Constant-time verify. Never throws on bad input; returns false for malformed password or stored hash. */
export async function verifyPassword(password, stored) {
  if (validatePassword(password) !== null || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== FORMAT) return false;
  const [N, r, p] = parts.slice(1, 4).map((v) => (/^\d{1,8}$/.test(v) ? Number(v) : NaN));
  if (![N, r, p].every(Number.isSafeInteger) || N !== SCRYPT_PARAMS.N || r !== SCRYPT_PARAMS.r || p !== SCRYPT_PARAMS.p) {
    return false;
  }
  if (!B64URL.test(parts[4]) || !B64URL.test(parts[5])) return false;
  const salt = Buffer.from(parts[4], 'base64url');
  const expected = Buffer.from(parts[5], 'base64url');
  if (salt.length !== SALT_LEN || expected.length !== KEY_LEN) return false;
  try {
    const actual = await scryptAsync(password, salt, KEY_LEN, SCRYPT_PARAMS);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/** Cryptographically random base64url token (default 32 bytes = 256 bits). */
export function generateKey(bytes = 32) {
  if (!Number.isInteger(bytes) || bytes < 16 || bytes > 128) {
    throw new CredentialError('key_size_invalid', 'key size must be an integer of 16..128 bytes');
  }
  return randomBytes(bytes).toString('base64url');
}

/** SHA-256 (base64url) of a high-entropy random key/token, for storing setup/session keys. */
export function hashKey(key) {
  if (typeof key !== 'string' || key.length === 0 || key.length > 512 || !B64URL.test(key)) {
    throw new CredentialError('key_invalid', 'key must be a non-empty base64url string');
  }
  return createHash('sha256').update(key, 'utf8').digest('base64url');
}

/** Constant-time check of a presented key against a stored hashKey digest. Never throws. */
export function verifyKey(key, storedHash) {
  if (typeof storedHash !== 'string' || !B64URL.test(storedHash)) return false;
  let digest;
  try {
    digest = hashKey(key);
  } catch {
    return false;
  }
  const a = Buffer.from(digest);
  const b = Buffer.from(storedHash);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Constant-time string equality (e.g. webhook secret header). Never throws; non-strings are false. */
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ha = createHash('sha256').update(a, 'utf8').digest();
  const hb = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(ha, hb);
}

/** Accepts a 32-byte Buffer/Uint8Array or a base64/base64url string decoding to 32 bytes. */
function resolveSealKey(key) {
  let buf;
  if (key instanceof Uint8Array) buf = Buffer.from(key);
  else if (typeof key === 'string' && /^[A-Za-z0-9_+/-]+={0,2}$/.test(key)) buf = Buffer.from(key, 'base64');
  if (!buf || buf.length !== 32) {
    throw new CredentialError('seal_key_invalid', 'sealing key must be exactly 32 bytes (base64/base64url or raw)');
  }
  return buf;
}

function aad(sessionId) {
  if (typeof sessionId !== 'string' || sessionId.length === 0 || sessionId.length > 256) {
    throw new CredentialError('session_id_invalid', 'sessionId must be a non-empty string (max 256 chars)');
  }
  return Buffer.from(sessionId, 'utf8');
}

/** AES-256-GCM seal of a secret, bound to sessionId as associated data. Returns `v1.iv.tag.ciphertext` (base64url). */
export function sealSecret(plaintext, key, sessionId) {
  if (typeof plaintext !== 'string' || plaintext.length === 0 || plaintext.length > 4096) {
    throw new CredentialError('secret_invalid', 'secret must be a non-empty string (max 4096 chars)');
  }
  const k = resolveSealKey(key);
  const ad = aad(sessionId);
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv('aes-256-gcm', k, iv, { authTagLength: TAG_LEN });
  cipher.setAAD(ad);
  const ct = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return [SEAL_VERSION, iv, cipher.getAuthTag(), ct].map((v) => (typeof v === 'string' ? v : v.toString('base64url'))).join('.');
}

/** Reverse of sealSecret. Throws CredentialError('sealed_invalid') on malformed, tampered, wrong-key or wrong-session input. */
export function unsealSecret(sealed, key, sessionId) {
  const k = resolveSealKey(key);
  const ad = aad(sessionId);
  const fail = () => new CredentialError('sealed_invalid', 'sealed secret is invalid or does not match this session');
  if (typeof sealed !== 'string' || sealed.length > 16384) throw fail();
  const parts = sealed.split('.');
  if (parts.length !== 4 || parts[0] !== SEAL_VERSION || !parts.slice(1).every((v) => B64URL.test(v))) throw fail();
  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  const ct = Buffer.from(parts[3], 'base64url');
  if (iv.length !== IV_LEN || tag.length !== TAG_LEN) throw fail();
  try {
    const decipher = createDecipheriv('aes-256-gcm', k, iv, { authTagLength: TAG_LEN });
    decipher.setAAD(ad);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
  } catch {
    throw fail();
  }
}
