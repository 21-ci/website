#!/usr/bin/env node
// Deploy `dist` to an existing rt (0.1.1) service as static assets.
//   node scripts/deploy-static.mjs [--dry-run]
// Env: RT_URL (https://… ; http only for loopback), RT_TOKEN (tenant-scoped rtk_… key, scope
// deploy or services:write), RT_SERVICE (svc_<26-char ULID> id; or `service_id` under [deploy] in 21ci.toml).
// Flow: POST asset-uploads {files,config} -> PUT missing blobs -> POST versions?assets=…&activate=after_build
// with the fixed runtime entry as body. No DNS or other mutation.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dryRun = process.argv.includes("--dry-run");
const unknown = process.argv.slice(2).filter((a) => a !== "--dry-run");
if (unknown.length) fail(`unknown argument: ${unknown.join(" ")}`);

function fail(msg) {
  console.error(`deploy-static: ${msg}`);
  process.exit(1);
}

const toml = readFileSync(join(root, "21ci.toml"), "utf8");
function tomlValue(section, key) {
  let cur = "";
  for (const line of toml.split("\n")) {
    const sec = line.match(/^\s*\[(.+)\]\s*$/);
    if (sec) { cur = sec[1]; continue; }
    const kv = line.match(/^\s*([\w-]+)\s*=\s*"([^"]*)"/);
    if (kv && cur === section && kv[1] === key) return kv[2];
  }
  return undefined;
}

const distDir = resolve(root, tomlValue("assets", "directory") ?? "dist");
const config = {};
const nf = tomlValue("assets", "not_found_handling");
const hh = tomlValue("assets", "html_handling");
if (nf) config.not_found_handling = nf;
if (hh) config.html_handling = hh;

const entryName = JSON.parse(readFileSync(join(root, "rt.json"), "utf8")).entry;
if (typeof entryName !== "string" || !entryName) fail("rt.json: `entry` missing");
const entryPath = resolve(root, entryName);
const entryType = entryPath.endsWith(".ts") ? "application/typescript" : "text/javascript";

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.isFile() ? [p] : [];
  });
}
try { statSync(distDir); } catch { fail(`${distDir} not found; run npm run build first`); }

const files = {}; // asset path -> {sha256,size}
const byHash = new Map(); // sha -> absolute path
let headersFile, redirectsFile;
for (const abs of walk(distDir).sort()) {
  const rel = "/" + relative(distDir, abs).split(sep).join("/");
  const buf = readFileSync(abs);
  if (rel === "/_headers") { headersFile = buf.toString("utf8"); continue; }
  if (rel === "/_redirects") { redirectsFile = buf.toString("utf8"); continue; }
  const sha256 = createHash("sha256").update(buf).digest("hex");
  files[rel] = { sha256, size: buf.length };
  byHash.set(sha256, abs);
}
const count = Object.keys(files).length;
if (!count) fail("dist is empty");
const manifest = { files, config, ...(headersFile != null && { headers_file: headersFile }), ...(redirectsFile != null && { redirects_file: redirectsFile }) };

if (dryRun) {
  const bytes = Object.values(files).reduce((n, f) => n + f.size, 0);
  console.log(`dry-run: ${count} files, ${byHash.size} unique blobs, ${bytes} bytes from ${distDir}`);
  console.log(`dry-run: config ${JSON.stringify(config)}; runtime entry ${entryName} (${entryType})`);
  console.log("dry-run: no network, no auth, nothing uploaded");
  process.exit(0);
}

const base = (process.env.RT_URL ?? "").replace(/\/+$/, "");
const token = process.env.RT_TOKEN ?? "";
let service = process.env.RT_SERVICE ?? tomlValue("deploy", "service_id") ?? "";
if (!base || !token || !service) fail("RT_URL, RT_TOKEN and a service id (RT_SERVICE or [deploy] service_id) are required");
if (!/^svc_[0-9A-HJKMNP-TV-Z]{26}$/i.test(service)) fail("service id must be the svc_<ULID> id (e.g. from `21ci service get <slug>`); slugs are not accepted by /v1/services/{id}");
service = `svc_${service.slice(4).toUpperCase()}`;
if (!token.startsWith("rtk_")) fail("RT_TOKEN must be a tenant-scoped rtk_… key, not an operator/root token");
let url;
try { url = new URL(base); } catch { fail("RT_URL is not a valid URL"); }
const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) fail("RT_URL must be https:// (http only for loopback)");

async function call(method, path, { json, body, type } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      ...(json !== undefined ? { "content-type": "application/json" } : type ? { "content-type": type } : {}),
    },
    body: json !== undefined ? JSON.stringify(json) : body,
  });
  const text = await res.text();
  if (!res.ok) fail(`${method} ${path.split("?")[0]} -> ${res.status} ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : null;
}

const svc = `/v1/services/${service}`;
const up = await call("POST", `${svc}/asset-uploads`, { json: manifest });
console.log(`upload ${up.upload_id}: ${up.missing.length} of ${byHash.size} blobs to send`);
for (const sha of up.missing) {
  const abs = byHash.get(sha);
  if (!abs) fail(`server asked for unknown blob ${sha}`);
  await call("PUT", `${svc}/asset-uploads/${up.upload_id}/blobs/${sha}`, { body: readFileSync(abs), type: "application/octet-stream" });
}
const v = await call("POST", `${svc}/versions?assets=${encodeURIComponent(up.upload_id)}&activate=after_build`, {
  body: readFileSync(entryPath),
  type: entryType,
});
console.log(`version submitted: ${JSON.stringify(v)}`);
