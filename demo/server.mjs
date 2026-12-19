// Demo gateway process: explicit env config -> store, runtime clients, HTTP server, reaper.
import { createServer } from 'node:http';
import { createStore } from './store.mjs';
import { createRuntimeClient } from './runtime-client.mjs';
import { serverTemplates } from './templates.mjs';
import { createGateway, loadConfig } from './gateway.mjs';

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
    }));
  }
  const gw = createGateway({ config, store, templates: serverTemplates, runtimes, log });
  const server = createServer({ maxHeaderSize: 8192, requestTimeout: 30_000, headersTimeout: 10_000, keepAliveTimeout: 5_000 }, (req, res) => {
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
