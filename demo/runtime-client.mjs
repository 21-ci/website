// Demo gateway -> 21cloud runtime control client.
//
// Routes used (runtime/openapi/openapi.json, runtime/docs/api.md):
//   GET    /v1/services?slug={slug}              exact-slug lookup (services:read)
//   POST   /v1/services                          create (services:write)
//   POST   /v1/services/{id}/versions?activate=1&compile=eager  raw-body upload (deploy)
//   GET    /v1/services/{id}                     status (status.build_state)
//   GET    /v1/services/{id}/versions/{v}        build state
//   DELETE /v1/services/{id}                     teardown
//   ANY    {invokeOrigin}/s/{slug}{action.path}  invocation, access:key + `invoke` scope
//
// Security model:
//  * Services are created with access:key. The control token (rtk_, scopes
//    services:read/services:write/deploy) goes only to the control origin; the invoke
//    token (rtk_, scope `invoke` only) goes only to the invoke origin. The two origins
//    must differ and redirects are refused.
//  * Callers pass only a server-generated session id and (for invoke) nothing else.
//    Host, scheme, port, path, template code and action are fixed here or in config.
//  * No operator endpoints (/v1/tenants, /v1/node, /v1/cluster, keys ...), no
//    from-url, no caller-supplied source.

const SESSION_ID_RE = /^[a-f0-9]{16,32}$/;
const SERVICE_ID_RE = /^svc_[A-Za-z0-9]{8,64}$/;
const TOKEN_RE = /^rtk_[A-Za-z0-9._~+\-]{16,512}$/;
const TENANT_RE = /^ten_[A-Za-z0-9]{8,64}$/;
const SLUG_PREFIX_RE = /^[a-z][a-z0-9-]{0,30}$/;
const MAX_RESPONSE_BYTES = 64 * 1024;
const MAX_REQUEST_BYTES = 64 * 1024;
const MAX_ACTION_BODY_BYTES = 4 * 1024;

// Per-service guardrails: tight limits, a single instance, HTTP trigger only.
// Egress is not set: a per-service empty allowed_hosts is not documented as
// deny-all for non-preview services (plan `egress_default` governs); templates make no
// outbound calls.
export const SERVICE_LIMITS = Object.freeze({ wall_ms: 2000, cpu_ms: 200, memory_mb: 64, max_body_bytes: 16 * 1024 });
export const SERVICE_SCALING = Object.freeze({ min_instances: 0, max_instances: 1 });
export const SERVICE_TRIGGERS = Object.freeze({
  http: true, interval: false, cron: false, queue: false, call: false, websocket: false,
});
const DEFAULT_TIMEOUT_MS = 10_000;

export class RuntimeClientError extends Error {
  constructor(code, status = 0, retryAfter = null) {
    super(code);
    this.name = 'RuntimeClientError';
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

// `loopbackHttp` (explicit local-dev opt-in) additionally permits plain http, but only to a
// literal loopback host (127.0.0.1 / [::1] / localhost); production stays https-only.
const LOOPBACK_HOSTS = new Set(['127.0.0.1', '[::1]', 'localhost']);
function fixedOrigin(value, name, loopbackHttp = false) {
  let u;
  try {
    u = new URL(value);
  } catch {
    throw new Error(`${name} must be an absolute URL`);
  }
  if (u.protocol !== 'https:' && !(loopbackHttp && u.protocol === 'http:' && LOOPBACK_HOSTS.has(u.hostname))) {
    throw new Error(`${name} must be https`);
  }
  if (u.username || u.password || u.search || u.hash || u.pathname !== '/') {
    throw new Error(`${name} must be a bare origin`);
  }
  return u.origin;
}

// Fixed reviewed templates. Code is a literal in server-side source (or review-pinned
// file loaded by the operator) - never derived from a request.
export function createTemplate({ id, slugPrefix, source, contentType, action }) {
  if (!SLUG_PREFIX_RE.test(slugPrefix)) throw new Error('bad slugPrefix');
  if (typeof source !== 'string' || !source || Buffer.byteLength(source) > MAX_REQUEST_BYTES) {
    throw new Error('bad template source');
  }
  if (!['application/typescript', 'text/javascript'].includes(contentType)) {
    throw new Error('bad template contentType');
  }
  if (!/^\/[A-Za-z0-9_\-/]{0,64}$/.test(action.path) || !['GET', 'POST'].includes(action.method)) {
    throw new Error('bad template action');
  }
  return Object.freeze({
    id,
    slugPrefix,
    source,
    contentType,
    action: Object.freeze({ method: action.method, path: action.path }),
  });
}

// Application payload validation (distinct from any UI preview): reduces a caller
// update to {update_id?, message:{chat:{id}, text}} and returns bounded JSON text.
export function sanitizeUpdate(update) {
  const m = update && typeof update === 'object' ? update.message : null;
  const id = m?.chat?.id;
  if (!Number.isSafeInteger(id)) throw new RuntimeClientError('bad_payload');
  const text = typeof m.text === 'string' ? m.text.slice(0, 256) : '';
  const out = { message: { chat: { id }, text } };
  if (Number.isSafeInteger(update.update_id)) out.update_id = update.update_id;
  const body = JSON.stringify(out);
  if (Buffer.byteLength(body) > MAX_ACTION_BODY_BYTES) throw new RuntimeClientError('bad_payload');
  return body;
}

export function createRuntimeClient({
  controlOrigin,
  invokeOrigin,
  tenantToken,
  invokeToken,
  tenantId,
  template,
  loopbackHttp = false,
  fetchImpl = globalThis.fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const control = fixedOrigin(controlOrigin, 'controlOrigin', loopbackHttp === true);
  const pub = fixedOrigin(invokeOrigin, 'invokeOrigin', loopbackHttp === true);
  if (pub === control) throw new Error('invokeOrigin must differ from controlOrigin');
  if (!TOKEN_RE.test(tenantToken ?? '')) throw new Error('tenantToken must be an rtk_ key');
  if (!TOKEN_RE.test(invokeToken ?? '') || invokeToken === tenantToken) {
    throw new Error('invokeToken must be a separate rtk_ key');
  }
  if (tenantId !== undefined && !TENANT_RE.test(tenantId)) throw new Error('bad tenantId');
  if (!template || typeof template.slugPrefix !== 'string') throw new Error('template required');
  if (typeof fetchImpl !== 'function') throw new Error('fetch unavailable');

  const slugFor = (sessionId) => {
    if (!SESSION_ID_RE.test(sessionId ?? '')) throw new RuntimeClientError('bad_session_id');
    return `${template.slugPrefix}-${sessionId}`;
  };
  const serviceId = (id) => {
    if (!SERVICE_ID_RE.test(id ?? '')) throw new RuntimeClientError('bad_service_id');
    return id;
  };

  async function send(base, path, { method, headers = {}, body, auth }) {
    const h = { accept: 'application/json', ...headers };
    if (auth === 'control') {
      h.authorization = `Bearer ${tenantToken}`;
      if (tenantId) h['x-rt-tenant'] = tenantId;
    } else if (auth === 'invoke') {
      h.authorization = `Bearer ${invokeToken}`;
    }
    let res;
    try {
      res = await fetchImpl(base + path, {
        method,
        headers: h,
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new RuntimeClientError('upstream_unreachable');
    }
    const text = await readBounded(res);
    if (!res.ok) {
      throw new RuntimeClientError(
        res.status === 429 ? 'upstream_rate_limited' : res.status === 404 ? 'not_found' : 'upstream_error',
        res.status,
        res.headers.get('retry-after'),
      );
    }
    return { status: res.status, text, json: () => (text ? JSON.parse(text) : null) };
  }

  async function readBounded(res) {
    if (!res.body) return '';
    const reader = res.body.getReader();
    const chunks = [];
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      n += value.byteLength;
      if (n > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new RuntimeClientError('response_too_large');
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
  }

  return Object.freeze({
    // Creates an access:key service and deploys + activates the fixed template
    // (eager compile). `await onCreated(serviceId)` runs before upload so the caller can
    // persist the id for cleanup; if it or the deploy fails the service is deleted
    // (a failed delete is left for teardown retry via the persisted id / findBySlug).
    // Returns { serviceId, slug, version }.
    async provision(sessionId, { idempotencyKey, onCreated } = {}) {
      const slug = slugFor(sessionId);
      const create = await send(control, '/v1/services', {
        method: 'POST',
        auth: 'control',
        headers: {
          'content-type': 'application/json',
          ...(idempotencyKey ? { 'idempotency-key': String(idempotencyKey).slice(0, 128) } : {}),
        },
        body: JSON.stringify({
          slug,
          runtime: 'deno',
          access: 'key',
          limits: SERVICE_LIMITS,
          scaling: SERVICE_SCALING,
          triggers: SERVICE_TRIGGERS,
        }),
      });
      const svc = create.json();
      const id = serviceId(svc?.id);
      try {
        if (onCreated) await onCreated(id);
        const up = await send(control, `/v1/services/${id}/versions?activate=1&compile=eager`, {
          method: 'POST',
          auth: 'control',
          headers: { 'content-type': template.contentType },
          body: template.source,
        });
        return { serviceId: id, slug, version: up.json()?.version ?? null };
      } catch (e) {
        await this.teardown(id).catch(() => {});
        throw e;
      }
    },

    // build_state: pending | building | ready | failed; `live` once a route exists.
    async status(id) {
      const svc = (await send(control, `/v1/services/${serviceId(id)}`, { method: 'GET', auth: 'control' })).json();
      return {
        buildState: svc?.status?.build_state ?? 'unknown',
        tier: svc?.status?.tier ?? null,
        failed: svc?.status?.build_state === 'failed',
        ready: svc?.status?.build_state === 'ready',
      };
    },

    // Deterministic lookup (GET /v1/services?slug=, exact match). Returns the service id
    // or null. Used to recover an orphan whose onCreated never persisted.
    async findServiceId(sessionId) {
      const slug = slugFor(sessionId);
      const page = (await send(control, `/v1/services?slug=${encodeURIComponent(slug)}&limit=2`, { method: 'GET', auth: 'control' })).json();
      const hit = (page?.items ?? []).find((s) => s?.slug === slug);
      return hit ? serviceId(hit.id) : null;
    },

    // Fixed method/path from the template; the only caller input is a sanitized, bounded
    // update forwarded as the JSON body on POST templates. Invoke key, invoke origin.
    async invoke(sessionId, update) {
      const slug = slugFor(sessionId);
      const { method, path } = template.action;
      let body;
      if (method === 'POST') {
        body = sanitizeUpdate(update);
      } else if (update !== undefined) {
        throw new RuntimeClientError('payload_not_allowed');
      }
      const res = await send(pub, `/s/${slug}${path}`, {
        method,
        auth: 'invoke',
        ...(body ? { headers: { 'content-type': 'application/json' }, body } : {}),
      });
      return { status: res.status, body: res.text };
    },

    // 404 means already gone: idempotent.
    async teardown(id) {
      try {
        await send(control, `/v1/services/${serviceId(id)}`, { method: 'DELETE', auth: 'control' });
      } catch (e) {
        if (e instanceof RuntimeClientError && e.status === 404) return;
        throw e;
      }
    },
  });
}
