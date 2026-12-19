/**
 * Template catalog. Every entry is taken from a file in the repo:
 *  - `21cli/templates/<id>/` (scaffolded by `21 init --template <id>`; manifest in 21cloud.yaml)
 *  - the playground templates in `website/src/pages/PlaygroundPage.tsx` (source only, nothing is executed).
 * Response bodies are the literal strings in each template's source. Nothing here claims a
 * template was run in the anonymous playground: the playground executes nothing.
 */
export type TemplateKind = "cli" | "playground";

export interface TemplateEntry {
  id: string;
  kind: TemplateKind;
  title: string;
  language: "Rust" | "JavaScript" | "Python" | "TypeScript";
  summary: string;
  tags: string[];
  features: string[];
  requirements: string[];
  /** Repo-relative source references. */
  sources: string[];
  /** Shell command that creates it (CLI templates only). */
  scaffold?: string;
  snippet: { file: string; code: string };
  manifest?: string;
  request: string;
  output: string;
  notes?: string[];
}

const DEPLOY = "21 login --host https://api.21cloud.dev --token 21k_...\nmake deploy   # = 21 deploy --manifest 21cloud.yaml --follow";

export const TEMPLATES: TemplateEntry[] = [
  {
    id: "rust-http",
    kind: "cli",
    title: "Rust HTTP handler",
    language: "Rust",
    summary: "Minimal WASI-P2 wasi:http/incoming-handler component that replies 200 with a text body to every request.",
    tags: ["http", "rust", "wasi-p2", "starter"],
    features: ["Answers every method and path with 200 OK", "Real WASI-P2 component built with cargo-component", "Default manifest: balanced profile, 64 MB, GET/POST"],
    requirements: ["rustup target add wasm32-wasip2", "cargo install cargo-component", "21 CLI and an API token to deploy"],
    sources: ["21cli/templates/rust-http/README.md", "21cli/templates/rust-http/src/lib.rs", "21cli/templates/rust-http/21cloud.yaml"],
    scaffold: "21 init --template rust-http",
    snippet: {
      file: "src/lib.rs (excerpt)",
      code: `.set_status_code(200)\n// ...\nout.blocking_write_and_flush(b"Hello from 21 Cloud (Rust, WASI-P2)!\\n")`,
    },
    manifest: `profile: balanced\nartifact: ./target/wasm32-wasip2/release/rust_http.wasm\nlimits:  { request_timeout_ms: 30000, reserved_memory_mb: 64 }\nscaling: { min_instances: 0, max_instances: 10, prewarm_target: 1, reuse_instances: true }\ningress: { allowed_methods: [GET, POST], allow_paths: ["/*"] }\negress:  { allow_outgoing_http: false }`,
    request: "GET <your-service-url>/",
    output: "200 OK\nHello from 21 Cloud (Rust, WASI-P2)!",
    notes: ["README toolchain-drift note: cargo-component/wit-bindgen shapes can change between versions; check the generated bindings if the build fails.", DEPLOY],
  },
  {
    id: "js-http",
    kind: "cli",
    title: "JavaScript HTTP handler",
    language: "JavaScript",
    summary: "WASI-P2 HTTP handler written in JavaScript and componentized with jco; not a Node.js script.",
    tags: ["http", "javascript", "wasi-p2", "starter"],
    features: ["Implements wasi:http/incoming-handler in app.js", "Componentized by @bytecodealliance/jco", "reuse_instances enabled"],
    requirements: ["Node 18+ (recommended)", "npm install (pulls jco)", "wkg wit fetch before building", "wasi:http@0.2.10 (pinned in wit/world.wit)", "wasmtime serve -d stdio for local runs"],
    sources: ["21cli/templates/js-http/README.md", "21cli/templates/js-http/app.js", "21cli/templates/js-http/21cloud.yaml"],
    scaffold: "21 init --template js-http",
    snippet: { file: "app.js (excerpt)", code: `import ... from "wasi:http/types@0.2.10"; // resolved by jco against wit/world.wit\nencoder.encode("Hello from 21 Cloud (JavaScript, WASI-P2)!\\n")` },
    manifest: `profile: balanced\nartifact: ./app.wasm\nlimits:  { request_timeout_ms: 30000, reserved_memory_mb: 96 }\nscaling: { min_instances: 0, max_instances: 10, prewarm_target: 1, reuse_instances: true }\ningress: { allowed_methods: [GET, POST], allow_paths: ["/*"] }`,
    request: "GET <your-service-url>/",
    output: "200 OK\nHello from 21 Cloud (JavaScript, WASI-P2)!",
    notes: ["README: jco flag names and the result<T,E> representation can shift between jco versions; verified against jco 1.26.1, wkg and wasmtime 44.0.0.", DEPLOY],
  },
  {
    id: "python-http",
    kind: "cli",
    title: "Python HTTP handler",
    language: "Python",
    summary: "WASI-P2 HTTP handler in Python via componentize-py, with instance reuse to amortize interpreter start-up.",
    tags: ["http", "python", "wasi-p2", "starter"],
    features: ["Implements the incoming-handler export in app.py", "reuse_instances: true for the interpreter/import cost", "128 MB reserved memory"],
    requirements: ["Python 3.10+", "pip install componentize-py", "Generate bindings once (componentize-py -d wit -w http-handler bindings .) and fix imports in app.py to match your version"],
    sources: ["21cli/templates/python-http/README.md", "21cli/templates/python-http/app.py", "21cli/templates/python-http/21cloud.yaml"],
    scaffold: "21 init --template python-http",
    snippet: { file: "app.py (excerpt)", code: `response.set_status_code(200)\nmessage = b"Hello from 21 Cloud (Python, WASI-P2)!\\n"\nout.blocking_write_and_flush(message)` },
    manifest: `profile: balanced\nartifact: ./app.wasm\nlimits:  { request_timeout_ms: 30000, reserved_memory_mb: 128 }\nscaling: { min_instances: 0, max_instances: 10, prewarm_target: 1, reuse_instances: true }`,
    request: "GET <your-service-url>/",
    output: "200 OK\nHello from 21 Cloud (Python, WASI-P2)!",
    notes: ["app.py carries a TODO: import paths are the most version-sensitive part and must be checked against your componentize-py output.", DEPLOY],
  },
  {
    id: "outbound-http",
    kind: "cli",
    title: "Outbound HTTP (egress)",
    language: "Rust",
    summary: "Rust component that makes its own GET to an allow-listed host and relays the upstream status.",
    tags: ["http", "rust", "egress", "wasi-p2"],
    features: ["Uses wasi:http/outgoing-handler", "Worker enforces egress.allowed_outbound_hosts", "Returns 502 if the upstream call fails"],
    requirements: ["rustup target add wasm32-wasip2", "cargo install cargo-component", "Change allowed_outbound_hosts and UPSTREAM_AUTHORITY together when pointing at another host"],
    sources: ["21cli/templates/outbound-http/README.md", "21cli/templates/outbound-http/src/lib.rs", "21cli/templates/outbound-http/21cloud.yaml"],
    scaffold: "21 init --template outbound-http",
    snippet: { file: "src/lib.rs (excerpt)", code: `const UPSTREAM_AUTHORITY: &str = "example.com";\n// ...\n(status, format!("upstream {UPSTREAM_AUTHORITY} responded {status}\\n"))` },
    manifest: `egress: { allow_outgoing_http: true, allowed_outbound_hosts: [example.com] }\nlimits: { request_timeout_ms: 30000, reserved_memory_mb: 64 }`,
    request: "GET <your-service-url>/",
    output: "upstream example.com responded <status>   (status is whatever the upstream returned; 502 on failure)",
    notes: ["README calls this the most binding-version-sensitive template: the future-response/poll sequence differs across wit-bindgen/cargo-component versions.", DEPLOY],
  },
  {
    id: "scheduled-job",
    kind: "cli",
    title: "Scheduled job",
    language: "Rust",
    summary: "Regular HTTP handler component the worker invokes on the interval declared in 21cloud.yaml.",
    tags: ["cron", "schedule", "rust", "wasi-p2"],
    features: ["schedule: every 5 minutes, GET /", "min-resources profile, max 1 instance, no instance reuse", "run_job in src/lib.rs is where the work goes; its return becomes the response body"],
    requirements: ["rustup target add wasm32-wasip2", "cargo install cargo-component", "Change schedule after deploy with `21 service schedule set`, disable with `21 service schedule clear <ref>`"],
    sources: ["21cli/templates/scheduled-job/README.md", "21cli/templates/scheduled-job/src/lib.rs", "21cli/templates/scheduled-job/21cloud.yaml"],
    scaffold: "21 init --template scheduled-job",
    snippet: { file: "21cloud.yaml (excerpt)", code: `schedule: { every: 5, unit: minute, method: GET, path: /, enabled: true }` },
    manifest: `profile: min-resources\nlimits:  { request_timeout_ms: 60000, reserved_memory_mb: 64 }\nscaling: { min_instances: 0, max_instances: 1, prewarm_target: 0, reuse_instances: false }\ningress: { allowed_methods: [GET], allow_paths: ["/"] }\nschedule: { every: 5, unit: minute, method: GET, path: /, enabled: true }`,
    request: "21 service invoke <ref>   (manual run; the scheduler also calls GET / every 5 minutes)",
    output: "200 OK with the short status body returned by run_job",
    notes: [DEPLOY],
  },
  {
    id: "hello",
    kind: "playground",
    title: "Hello (kv counter)",
    language: "TypeScript",
    summary: "Form A worker: one default-exported function that counts visits with std:kv.",
    tags: ["typescript", "kv", "worker"],
    features: ["Reads ?name= from the URL", "Increments a per-name counter via std:kv", "Returns JSON"],
    requirements: ["Source only on the playground page: it can be edited, copied and downloaded; nothing is executed or deployed there"],
    sources: ["website/src/pages/PlaygroundPage.tsx (template \"hello\")", "runtime/README.md"],
    snippet: {
      file: "main.ts",
      code: `import { kv } from "std:kv";\n\nexport default async function (req: Request): Promise<Response> {\n  const name = new URL(req.url).searchParams.get("name") ?? "World";\n  const visits = await kv.incr(\`visits:\${name}\`);\n  return Response.json({ message: \`Hello, \${name}!\`, visits });\n}`,
    },
    request: "GET /?name=Ada",
    output: `{"message":"Hello, Ada!","visits":<n>}   (derived from the source; n is the counter value)`,
  },
  {
    id: "echo",
    kind: "playground",
    title: "JSON echo",
    language: "TypeScript",
    summary: "Form A worker with no platform imports: plain Web Request/Response.",
    tags: ["typescript", "json", "worker"],
    features: ["Echoes method and path", "Parses a JSON body on POST (null if invalid)"],
    requirements: ["Source only on the playground page; nothing is executed there"],
    sources: ["website/src/pages/PlaygroundPage.tsx (template \"echo\")", "runtime/README.md"],
    snippet: {
      file: "main.ts",
      code: `export default async function (req: Request): Promise<Response> {\n  const body = req.method === "POST" ? await req.json().catch(() => null) : null;\n  return Response.json({ method: req.method, path: new URL(req.url).pathname, body });\n}`,
    },
    request: `POST /ping\ncontent-type: application/json\n\n{"a":1}`,
    output: `{"method":"POST","path":"/ping","body":{"a":1}}   (derived from the source)`,
  },
  {
    id: "scheduled",
    kind: "playground",
    title: "Fetch + scheduled",
    language: "TypeScript",
    summary: "Form B worker: one module exporting fetch and scheduled triggers.",
    tags: ["typescript", "schedule", "worker"],
    features: ["fetch returns \"ok\"", "scheduled logs payload and trigger via std:log"],
    requirements: ["Source only on the playground page; nothing is executed there", "Schedule shapes are documented in docs/guides/schedules.md"],
    sources: ["website/src/pages/PlaygroundPage.tsx (template \"scheduled\")", "docs/guides/schedules.md"],
    snippet: {
      file: "main.ts",
      code: `import { log } from "std:log";\n\nexport default {\n  async fetch(req: Request): Promise<Response> {\n    return new Response("ok");\n  },\n  async scheduled(event: { payload: unknown; scheduledTime: number }, ctx: { trigger: string }) {\n    log.info("tick", { payload: event.payload, trigger: ctx.trigger });\n  },\n};`,
    },
    request: "GET /",
    output: "200 OK\nok",
  },
];

export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id);
