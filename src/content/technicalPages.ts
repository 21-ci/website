import { BOOK_CALL_URL, GITHUB_URL } from "./links";
import { pricingConfig } from "./pricing";

/**
 * Structured copy for the marketing detail pages. Every factual statement is
 * traceable to a source in the same entry; `modules[].sources` index into it.
 * Upstream docs: github.com/21-ci/runtime, github.com/21-ci/runtime-web.
 */

export interface PageSource {
  label: string;
  href: string;
}

export interface PageModule {
  title: string;
  body: string;
  /** 0-based indices into the entry's `sources`. */
  sources?: number[];
}

export interface PageCta {
  label: string;
  href: string;
  variant?: "primary" | "outline";
  external?: boolean;
}

export interface PageEntry {
  slug: string;
  kind: "technical" | "solution";
  eyebrow: string;
  title: string;
  summary: string;
  overview: string[];
  modules: PageModule[];
  /** Honest limits shown next to the claims. */
  limits?: string[];
  sources: PageSource[];
  ctas: PageCta[];
}

export const RT_REPO = "https://github.com/21-ci/runtime";
export const RT_WEB_REPO = "https://github.com/21-ci/runtime-web";
export const RT_DOCS = "https://21-ci.github.io/runtime/";
export const RT_WEB_DOCS = "https://21-ci.github.io/runtime-web/";

export const rtFile = (path: string) => `${RT_REPO}/blob/main/${path}`;

export const callCta = (slug: string): PageCta => ({
  label: "Talk to the team",
  href: `${BOOK_CALL_URL}?start=cta_product_${slug}`,
  variant: "outline",
  external: true,
});

const freeTier = pricingConfig.freeTier;
const regions = pricingConfig.regions.map((r) => r.id);
const regionNames: Record<string, string> = {
  tashkent: "Tashkent",
  almaty: "Almaty",
  dubai: "Dubai",
  frankfurt: "Frankfurt",
};

export const technicalPages: PageEntry[] = [
  {
    slug: "runtime",
    kind: "technical",
    eyebrow: "Runtime",
    title: "One binary that runs many tenants' functions",
    summary:
      "21 Cloud Functions Runtime is a self-hosted, multi-tenant runtime written in Rust. Tenants deploy TypeScript or WASM and every service gets routes, schedules, queues and storage.",
    overview: [
      "A single process, rt serve, runs TypeScript/JavaScript in V8 isolates (the Deno runtime) and WASM components (wasmtime, WASI 0.2). Each task gets a fresh isolate or instance; warm reuse is opt-in and never crosses a tenant, service and version boundary.",
      "You deploy with the 21ci CLI, the REST control API or an MCP endpoint for coding agents. The runtime is Apache-2.0 licensed.",
    ],
    modules: [
      {
        title: "Two executors",
        body: "Deno: a fresh V8 isolate per task with a frozen clock and Web APIs. WASM: a WASI 0.2 wasi:http component per task, built from Rust, JS via jco, or any language with a component toolchain.",
        sources: [0, 2],
      },
      {
        title: "Triggers",
        body: "HTTP routes, interval and cron schedules, durable queues with retries and a dead-letter queue, pub/sub subjects, durable topics with consumer groups, async invocations with idempotency keys, service-to-service calls and WebSockets.",
        sources: [0, 3],
      },
      {
        title: "State",
        body: "KV with TTL, incr and cas; SQL on a SQLite database per service; blobs; durable objects with alarms; named locks; env vars and AES-GCM sealed secrets.",
        sources: [0],
      },
      {
        title: "Scheduler and limits",
        body: "A Go-style scheduler with admission control, per-tenant fair queues, work stealing, CPU and wall-clock limits with preemption and a memory governor that follows the cgroup.",
        sources: [0, 1],
      },
      {
        title: "Builds and rollback",
        body: "TypeScript is transpiled at deploy; npm: and jsr: imports resolve at build time and are pinned in rt.lock. Artifacts are content-addressed and rollback is one command.",
        sources: [0],
      },
    ],
    limits: [
      "Execution does not scale out: clusters are active-passive failover, not distributed execution.",
      "A service has one live version. Weighted traffic splits and canaries are planned, not shipped.",
      "OTLP trace export and S3 backends for artifacts and blobs are planned; local disk and Prometheus metrics are what exist today.",
    ],
    sources: [
      { label: "Runtime README: features", href: rtFile("README.md") },
      { label: "Status: not in this release", href: rtFile("docs/about/status.md") },
      { label: "Guest code reference", href: rtFile("docs/handlers.md") },
      { label: "Triggers", href: rtFile("docs/concepts/triggers.md") },
    ],
    ctas: [
      { label: "Read the runtime docs", href: RT_DOCS, external: true },
      { label: "Source on GitHub", href: RT_REPO, variant: "outline", external: true },
    ],
  },
  {
    slug: "console",
    kind: "technical",
    eyebrow: "Console",
    title: "A browser console for your own runtime",
    summary:
      "Runtime Web is a self-hosted console for writing, deploying and running apps on 21 Cloud Functions Runtime, for your team and on your host.",
    overview: [
      "The console is a React single-page app served by a TypeScript backend that itself runs as an app on the runtime. Its state lives in that app's SQL database and KV store. Caddy terminates TLS for the console and for custom domains.",
      "It is the human side of the runtime and also exposes a JSON API for automation.",
    ],
    modules: [
      {
        title: "Orgs, projects and apps",
        body: "Orgs with owner, admin and member roles; projects with admin, developer and viewer roles; apps created from templates, with versions and rollback.",
        sources: [0],
      },
      {
        title: "Editor, env and secrets",
        body: "An in-browser editor with a file tree, type checking against the runtime's guest API and save with conflict detection. Secrets are write-only and sealed at rest with AES-256-GCM.",
        sources: [0],
      },
      {
        title: "Triggers, logs and domains",
        body: "HTTP routes, schedules and a queue with a dead-letter queue; a live log stream with per-app stats; custom domains verified by DNS TXT with automatic TLS from Caddy.",
        sources: [0],
      },
      {
        title: "Sign-in and audit",
        body: "Password sign-in with TOTP two-factor auth, GitHub, Google and generic OIDC, CSRF and Origin checks, and an audit log.",
        sources: [0],
      },
      {
        title: "Instance admin",
        body: "Runtime connection, users, orgs, node health, backups, alerts, cache, domains and audit, plus cluster controls in Settings.",
        sources: [0],
      },
    ],
    limits: [
      "White-label branding is described upstream as coming in the current release; Russian and Uzbek interfaces are marked coming.",
      "Install needs a Linux host (x86_64 or aarch64); bare mode needs systemd, Node.js 22.5+ and Caddy, docker mode needs Docker with the Compose plugin.",
    ],
    sources: [
      { label: "Runtime Web README", href: `${RT_WEB_REPO}/blob/main/README.md` },
      { label: "Console docs", href: RT_WEB_DOCS },
    ],
    ctas: [
      { label: "Console docs", href: RT_WEB_DOCS, external: true },
      { label: "Source on GitHub", href: RT_WEB_REPO, variant: "outline", external: true },
    ],
  },
  {
    slug: "self-hosting",
    kind: "technical",
    eyebrow: "Self-hosting",
    title: "Run your own node on one Linux machine",
    summary:
      "A node is one process with one data directory and no external database, broker or object store. Pick Homebrew, Docker, an install script or apt.",
    overview: [
      "Three setups are documented, from quickest to most controlled: Docker Compose, a hardened systemd unit, and a small VPS with Caddy for automatic TLS. A single node needs a restart policy and backups.",
      "You supply two secrets: a root token and a 64-hex-character master key that seals tenant secrets. Back the master key up apart from the data; without it sealed secrets cannot be opened.",
    ],
    modules: [
      {
        title: "Install paths",
        body: "Homebrew (macOS, Linux), the ghcr.io/21-ci/rt Docker image, a curl | sh installer that verifies checksums (and signatures when cosign is installed), and apt, with rpm and apk packaging in the repository.",
        sources: [0],
      },
      {
        title: "Ports",
        body: "Public invoke on 8080 behind a TLS proxy; control API on 8081 and metrics on 9090 stay on loopback, an SSH tunnel or a VPN; an internal Unix socket for local sidecars.",
        sources: [1],
      },
      {
        title: "Sizing",
        body: "1 vCPU and 1 GB is the smallest configuration the project ships (the edge-1gb profile); 2 vCPU and 2 GB or more is a comfortable start. Measure on your own hardware.",
        sources: [1],
      },
      {
        title: "Failover and backups",
        body: "Join nodes into an active-passive cluster for failover. Scheduled backups to S3 with age encryption, with documented restore, branches and switches.",
        sources: [2],
      },
    ],
    limits: [
      "The node does not terminate TLS; put a reverse proxy in front of the public listener.",
      "Replication can lag; keep backups with or without a cluster.",
      "Do not put mutually hostile tenants on one node.",
    ],
    sources: [
      { label: "Runtime README: quickstart", href: rtFile("README.md") },
      { label: "Self-hosting guide", href: rtFile("docs/guides/self-hosting.md") },
      { label: "Deployment and operations", href: rtFile("docs/deploy.md") },
    ],
    ctas: [
      { label: "Self-hosting guide", href: rtFile("docs/guides/self-hosting.md"), external: true },
      { label: "Get the runtime", href: RT_REPO, variant: "outline", external: true },
    ],
  },
  {
    slug: "security",
    kind: "technical",
    eyebrow: "Security",
    title: "What protects tenants, and where the release stops",
    summary:
      "The security model is published with its gaps. Read them before you put untrusted code on a node.",
    overview: [
      "Each task runs in a fresh V8 isolate or WASM instance with no filesystem, socket or process APIs; everything the guest can do is a host function the runtime chose to expose. All tenants on a node share one process and one kernel.",
      "The boundary is the correctness of V8, wasmtime and the runtime's own host functions. The docs compare it openly with containers, Firecracker microVMs and VPSes, and say where it is weaker.",
    ],
    modules: [
      {
        title: "Per-task isolation",
        body: "A fresh isolate or instance per task; warm reuse is opt-in and keyed to one tenant, service and version. Each service's KV, SQL and blobs live in their own files.",
        sources: [0],
      },
      {
        title: "Limits",
        body: "Memory, CPU and wall time per service, capped by the plan. Breaches return 502 oom, 502 cpu_limit or 504 timeout.",
        sources: [0],
      },
      {
        title: "Egress guard",
        body: "An SSRF guard on every outbound request. Dependencies are fetched only at build time from allowed hosts and pinned by hash.",
        sources: [0],
      },
      {
        title: "Keys and secrets",
        body: "Scoped API keys, tenant-bound lookups (another tenant's resource returns 404), audit events, sealed secrets and master-key rotation.",
        sources: [0],
      },
      {
        title: "Supply chain",
        body: "CI security scanners, cosign signatures, SLSA provenance and SBOMs are part of the release process.",
        sources: [2],
      },
    ],
    limits: [
      "The V8 sandbox is not in this release; GET /v1/node/status reports v8_sandbox: false.",
      "There is no seccomp syscall filter or Landlock; use container hardening instead.",
      "Control plane, master key and tenant code share one process. Treat a node as one trust domain.",
    ],
    sources: [
      { label: "Security model", href: rtFile("docs/concepts/security.md") },
      { label: "Isolation compared", href: rtFile("docs/concepts/isolation-compared.md") },
      { label: "SECURITY.md", href: rtFile("SECURITY.md") },
      { label: "Multi-tenancy", href: rtFile("docs/concepts/multi-tenancy.md") },
    ],
    ctas: [
      { label: "Read the security model", href: rtFile("docs/concepts/security.md"), external: true },
      { label: "Report an issue", href: rtFile("SECURITY.md"), variant: "outline", external: true },
    ],
  },
  {
    slug: "pricing",
    kind: "technical",
    eyebrow: "Pricing",
    title: "Self-host for free, or pay per use on 21 Cloud",
    summary:
      "The runtime is Apache-2.0 and costs nothing to run yourself. The hosted cloud bills per request and per GB·s of compute, in USD, converted to your currency.",
    overview: [
      `The hosted price list has a free tier of ${freeTier.requests.toLocaleString("en-US")} requests and ${freeTier.computeGbS.toLocaleString("en-US")} GB·s of compute, a pay-as-you-go tier, and a custom enterprise tier.`,
      `Prices vary by region (${regions.map((r) => regionNames[r] ?? r).join(", ")}). Figures live in one JSON file that drives the site's calculator.`,
    ],
    modules: [
      {
        title: "Two execution modes",
        body: "Low Load: on-demand execution for light or sporadic traffic. High Load: a dedicated tier that the price list describes as activated when traffic exceeds the configured RPS threshold.",
        sources: [0],
      },
      {
        title: "What is metered",
        body: "Requests (per 1M), compute (per GB·s) and egress (per GB), by region and mode.",
        sources: [0],
      },
      {
        title: "Calculator",
        body: "The pricing section lets you enter your own workload and compare against the competitor entries in the same file.",
        sources: [0, 1],
      },
      {
        title: "Self-hosting costs",
        body: "No license fee for the runtime (Apache-2.0). You pay for the machine, backups and your own operations.",
        sources: [2],
      },
    ],
    limits: [
      "Competitor figures in the calculator are inputs in pricing.json, not measurements made for this site.",
      "Enterprise terms are custom; ask the team.",
    ],
    sources: [
      {
        label: "pricing.json",
        href: "https://github.com/21-ci/website/blob/main/src/content/pricing.json",
      },
      { label: "Pricing section", href: "/#pricing" },
      { label: "Runtime license", href: rtFile("LICENSE") },
    ],
    ctas: [
      { label: "Open the calculator", href: "/#pricing" },
      callCta("pricing"),
    ],
  },
  {
    slug: "docs",
    kind: "technical",
    eyebrow: "Docs",
    title: "Documentation, API and agent skills",
    summary:
      "Guides, a CLI reference, an OpenAPI 3.1 control API and an llms.txt index are published with the runtime.",
    overview: [
      "The docs site is built from the runtime repository. The control API serves its own OpenAPI document and a Scalar UI at /docs on the control listener.",
      "For AI assistants there is an MCP endpoint (POST /mcp) and installable skills for writing Deno and WASM services and deploying with 21ci.",
    ],
    modules: [
      {
        title: "Guides and concepts",
        body: "Getting started, architecture, request lifecycle, scheduler, storage, triggers, performance cost model and production deployment.",
        sources: [0],
      },
      {
        title: "Reference",
        body: "CLI, configuration (rt.toml, profiles), control API, guest API (std:* modules) and the std:host WIT package for WASM.",
        sources: [1, 2],
      },
      {
        title: "Tutorials and samples",
        body: "Edge gateway, Telegram bot, live queue, events and a CBU rates app, plus Deno and WASM samples.",
        sources: [3],
      },
      {
        title: "For coding agents",
        body: "MCP server docs, an llms.txt index and skills: 21cloud-deno-service, 21cloud-wasm-service and 21ci-deploy.",
        sources: [4],
      },
    ],
    sources: [
      { label: "Docs site", href: RT_DOCS },
      { label: "CLI reference", href: rtFile("docs/cli.md") },
      { label: "Control API", href: rtFile("docs/api.md") },
      { label: "Samples index", href: rtFile("sample/README.md") },
      { label: "llms.txt", href: rtFile("llms.txt") },
    ],
    ctas: [
      { label: "Open the docs", href: RT_DOCS, external: true },
      { label: "GitHub", href: GITHUB_URL, variant: "outline", external: true },
    ],
  },
];
