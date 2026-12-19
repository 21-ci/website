import { timingSafeEqual, createHash } from 'node:crypto';

const API_HOST = 'https://api.telegram.org';
const TOKEN_RE = /^\d{3,20}:[A-Za-z0-9_-]{20,128}$/;
const SECRET_RE = /^[A-Za-z0-9_-]{1,256}$/;
const DEFAULT_TIMEOUT_MS = 5000;
const MAX_RESPONSE_BYTES = 64 * 1024;
const MAX_TEXT = 4096;

export class TelegramError extends Error {
  constructor(code) {
    super(code);
    this.name = 'TelegramError';
    this.code = code;
  }
}

function fail(code) {
  throw new TelegramError(code);
}

// Constant-time comparison of the webhook secret header against the expected secret.
export function verifyWebhookSecret(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !expected) return false;
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

async function readLimited(res, limit) {
  const declared = Number(res.headers?.get?.('content-length'));
  if (Number.isFinite(declared) && declared > limit) fail('response_too_large');
  if (!res.body?.getReader) {
    const text = await res.text();
    if (Buffer.byteLength(text) > limit) fail('response_too_large');
    return text;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      try { await reader.cancel(); } catch {}
      fail('response_too_large');
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function call(method, payload, { token, fetch: fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS, maxResponseBytes = MAX_RESPONSE_BYTES } = {}) {
  if (typeof token !== 'string' || !TOKEN_RE.test(token)) fail('invalid_token');
  if (typeof fetchImpl !== 'function') fail('no_fetch');
  const url = `${API_HOST}/bot${token}/${method}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload ?? {}),
      signal: controller.signal,
    });
    if (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) fail('redirect_refused');
    const text = await readLimited(res, maxResponseBytes);
    let json;
    try { json = JSON.parse(text); } catch { fail('bad_response'); }
    if (!res.ok || !json || json.ok !== true) fail('upstream_error');
    return json.result;
  } catch (e) {
    if (e instanceof TelegramError) throw e;
    if (controller.signal.aborted) fail('timeout');
    fail('network_error');
  } finally {
    clearTimeout(timer);
  }
}

function checkWebhookUrl(url) {
  let u;
  try { u = new URL(url); } catch { fail('invalid_webhook_url'); }
  if (u.protocol !== 'https:' || u.username || u.password || u.hash) fail('invalid_webhook_url');
  return u.href;
}

export function getMe(opts) {
  return call('getMe', {}, opts);
}

export function getWebhookInfo(opts) {
  return call('getWebhookInfo', {}, opts);
}

// Sets our webhook only when none is set or the existing one is already ours.
export async function setWebhook(opts, { url, secret, allowedUpdates = ['message'] } = {}) {
  const target = checkWebhookUrl(url);
  if (typeof secret !== 'string' || !SECRET_RE.test(secret)) fail('invalid_secret');
  const info = await getWebhookInfo(opts);
  if (info?.url && info.url !== target) fail('webhook_not_owned');
  return call('setWebhook', {
    url: target,
    secret_token: secret,
    allowed_updates: allowedUpdates,
    drop_pending_updates: false,
  }, opts);
}

// Removes the webhook only when it currently equals the URL we own.
export async function deleteWebhook(opts, { ownedUrl } = {}) {
  const owned = checkWebhookUrl(ownedUrl);
  const info = await getWebhookInfo(opts);
  if (!info?.url) return true;
  if (info.url !== owned) fail('webhook_not_owned');
  return call('deleteWebhook', { drop_pending_updates: false }, opts);
}

export function sendMessage(opts, { chatId, text } = {}) {
  if (!(Number.isSafeInteger(chatId) || (typeof chatId === 'string' && /^-?\d{1,20}$/.test(chatId)))) fail('invalid_chat');
  if (typeof text !== 'string' || !text || text.length > MAX_TEXT) fail('invalid_text');
  return call('sendMessage', { chat_id: chatId, text, disable_web_page_preview: true }, opts);
}
