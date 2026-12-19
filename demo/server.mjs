// Demo gateway process: explicit env config -> store, runtime clients, HTTP server, reaper.
import { createServer } from 'node:http';
import { createStore } from './store.mjs';
import { createRuntimeClient } from './runtime-client.mjs';
import { serverTemplates } from './templates.mjs';
import { createGateway, loadConfig, API_PREFIX } from './gateway.mjs';
import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const SESSION_HOST_LABEL_RE = /^s[0-9a-f]{32}$/; // mirrors gateway session labels
const LOCALES = ['en', 'ru', 'uz', 'kz', 'de'];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.glb': 'model/gltf-binary', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const BASE_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'same-origin',
};

// Session vhosts: own scripts/styles/API only; no external analytics, images, fonts or connections.
const ADMIN_CSP = [
  "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:", "font-src 'self'", "connect-src 'self'",
  "base-uri 'none'", "form-action 'self'", "object-src 'none'", "frame-ancestors 'none'",
].join('; ');

// Loads the built site into memory once: regular files only, no symlinks, confined to dist.
export function loadDist(dir = DIST_DIR) {
  const root = realpathSync(dir);
  const files = new Map(); // '/assets/x.js' -> Buffer
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = lstatSync(p);
      if (st.isSymbolicLink()) throw new Error(`dist contains a symlink: ${name}`);
      if (st.isDirectory()) walk(p);
      else if (st.isFile()) {
        const rel = relative(root, realpathSync(p));
        if (rel.startsWith('..')) throw new Error('dist path escapes root');
        files.set(`/${rel.split(sep).join('/')}`, readFileSync(p));
      }
    }
  };
  walk(root);
  const index = files.get('/index.html');
  if (!index) throw new Error('website/dist/index.html missing; build the website first');
  const refs = [...index.toString('utf8').matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)].map((m) => m[1]);
  for (const r of refs) if (!files.has(r)) throw new Error(`dist is incomplete: ${r} missing`);
  return files;
}

export function createStaticHandler(files, config) {
  const index = files.get('/index.html');
  const launcherPages = new Set(['/', '/demo-admin']);
  for (const l of LOCALES) for (const p of ['', '/', '/demo-admin']) launcherPages.add(`/${l}${p}`);
  const asset = (path) => path.startsWith('/assets/') ? files.get(path) : undefined;

  // Returns true when the request was answered; false when it is not a static route.
  return function serve(req, res, kind) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    let path;
    try { path = new URL(req.url, config.origin).pathname; } catch { return false; }
    if (path.includes('\\') || path.includes('\0') || path.split('/').includes('..')) return false;
    let body; let type; let headers;
    if (asset(path)) {
      // Content-hashed filenames: immutable.
      body = files.get(path); type = MIME[path.slice(path.lastIndexOf('.'))];
      headers = { 'cache-control': 'public, max-age=31536000, immutable' };
    } else if (kind === 'admin') {
      if (path !== '/admin') return false;
      body = index; type = MIME['.html'];
      headers = {
        'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow, noarchive',
        'content-security-policy': ADMIN_CSP,
      };
    } else if (kind === 'launcher') {
      if (launcherPages.has(path)) {
        body = index; type = MIME['.html'];
        headers = { 'cache-control': 'no-cache', ...(path.endsWith('demo-admin') ? { 'x-robots-tag': 'noindex' } : {}) };
      } else if (path !== '/index.html' && files.has(path) && MIME[path.slice(path.lastIndexOf('.'))]) {
        body = files.get(path); type = MIME[path.slice(path.lastIndexOf('.'))];
        headers = { 'cache-control': 'public, max-age=3600' };
      } else if (!path.slice(path.lastIndexOf('/') + 1).includes('.')
        && path !== API_PREFIX && !path.startsWith(`${API_PREFIX}/`)
        && !/^(?:\/[a-z]{2})?\/admin(?:\/|$)/.test(path)) {
        // SPA fallback for existing site routes on the exact main host.
        body = index; type = MIME['.html'];
        headers = { 'cache-control': 'no-cache' };
      } else return false;
    } else return false;
    res.writeHead(200, { ...BASE_HEADERS, ...headers, 'content-type': type, 'content-length': body.length });
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  };
}

export function hostKind(config, host) {
  if (host === config.host) return 'launcher';
  if (typeof host === 'string' && host.endsWith(`.${config.baseHost}`)
    && SESSION_HOST_LABEL_RE.test(host.slice(0, -config.baseHost.length - 1))) return 'admin';
  return null;
}

const REAP_INTERVAL_MS = 15_000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

// Structured log lines carry only event names and stable codes; never secrets or request data.
const log = (event, fields = {}) => process.stderr.write(`${JSON.stringify({ t: new Date().toISOString(), event, ...fields })}\n`);

export async function start(env = process.env) {
  const config = loadConfig(env);
  const store = createStore(config.dbPath);
  const runtimes = new Map();
  for (const t of serverTemplates.values()) {
    runtimes.set(t.id, createRuntimeClient({
      controlOrigin: config.controlOrigin,
      invokeOrigin: config.invokeOrigin,
      tenantToken: config.tenantToken,
      invokeToken: config.invokeToken,
      tenantId: config.tenantId,
      template: t.template,
      loopbackHttp: config.devLocal,
    }));
  }
  const gw = createGateway({ config, store, templates: serverTemplates, runtimes, log });
  const files = loadDist();
  const serveStatic = createStaticHandler(files, config);
  const server = createServer({ maxHeaderSize: 8192, requestTimeout: 30_000, headersTimeout: 10_000, keepAliveTimeout: 5_000 }, (req, res) => {
    const kind = hostKind(config, req.headers.host);
    const pathname = (req.url ?? '').split('?', 1)[0];
    if (kind && !pathname.startsWith(`${API_PREFIX}/`) && serveStatic(req, res, kind)) return;
    gw.handle(req, res).catch(() => res.destroy());
  });
  server.maxHeadersCount = 50;
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(config.port, config.listenHost, resolve);
  });
  gw.track(gw.reap());
  const timer = setInterval(() => { gw.track(gw.reap()); }, REAP_INTERVAL_MS);
  let closing = false;
  async function shutdown() {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    gw.stop();
    const closed = new Promise((r) => server.close(r));
    server.closeIdleConnections?.();
    const deadline = new Promise((r) => setTimeout(r, SHUTDOWN_TIMEOUT_MS).unref());
    await Promise.race([Promise.all([closed, gw.settled()]), deadline]);
    server.closeAllConnections?.();
    // Close the store only once background work has really finished.
    await Promise.race([gw.settled(), new Promise((r) => setTimeout(r, 2000).unref())]);
    store.close();
  }
  return { server, shutdown };
}

if (import.meta.main ?? process.argv[1] === new URL(import.meta.url).pathname) {
  start().then(({ shutdown }) => {
    log('listening');
    for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => shutdown().then(() => process.exit(0)));
  }).catch((e) => {
    process.stderr.write(`${e.message}\n`);
    process.exit(1);
  });
}
