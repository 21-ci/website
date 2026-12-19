import {
  RT_DOCS,
  RT_REPO,
  callCta,
  rtFile,
  type PageEntry,
} from "./technicalPages";
import { pricingConfig } from "./pricing";

/**
 * Audience-led pages. Claims are limited to what the upstream runtime docs
 * and the site's own price list state; gaps are listed under `limits`.
 */

const regionNames: Record<string, string> = {
  tashkent: "Tashkent",
  almaty: "Almaty",
  dubai: "Dubai",
  frankfurt: "Frankfurt",
};
const regionList = pricingConfig.regions.map((r) => regionNames[r.id] ?? r.id).join(", ");

export const solutionPages: PageEntry[] = [
  {
    slug: "providers",
    kind: "solution",
    eyebrow: "For providers",
    title: "Offer serverless on infrastructure you operate",
    summary:
      "Run the runtime on your servers, give each customer a tenant with a plan and scoped keys, and extend it with your own API through operator SDKs.",
    overview: [
      "The runtime lets an operator host other people's code on their own servers. Tenants, plans with quotas and limits, scoped API keys, projects and environments, per-service ingress and egress rules and audit events are built in.",
      "The console adds orgs, projects, custom domains with automatic TLS and an instance admin area, so your customers get a UI without you building one.",
    ],
    modules: [
      {
        title: "Tenants, plans and quotas",
        body: "Service limits cannot exceed the plan's maximum. Lookups across tenants return 404, so existence is not revealed.",
        sources: [0, 1],
      },
      {
        title: "Operator SDKs and bindings",
        body: "Publish your API as an SDK that runs in the runtime under the system tenant. Tenants import its contract; you update or roll back without redeploying them. A binding holds the upstream credentials, which guests never see.",
        sources: [2],
      },
      {
        title: "Custom domains",
        body: "Path, wildcard subdomain and verified custom hosts (DNS TXT), with a reverse proxy for TLS.",
        sources: [3],
      },
      {
        title: "Operations",
        body: "Prometheus metrics, health probes, per-service stats, scheduled backups and active-passive failover.",
        sources: [4],
      },
    ],
    limits: [
      "One node is one trust domain. Do not mix mutually hostile tenants with sensitive operator data on a node; run one node per customer where separation matters.",
      "Console white-label branding is listed upstream as coming in the current release.",
    ],
    sources: [
      { label: "Multi-tenancy", href: rtFile("docs/concepts/multi-tenancy.md") },
      { label: "Tenants and plans", href: rtFile("docs/concepts/tenants-and-plans.md") },
      { label: "Operator SDKs and bindings", href: rtFile("docs/guides/operator-sdks.md") },
      { label: "Custom domains", href: rtFile("docs/guides/custom-domains.md") },
      { label: "Deployment and operations", href: rtFile("docs/deploy.md") },
    ],
    ctas: [
      { label: "Operator guide", href: rtFile("docs/guides/operator-sdks.md"), external: true },
      callCta("providers"),
    ],
  },
  {
    slug: "embedded",
    kind: "solution",
    eyebrow: "Embedded",
    title: "Put a functions platform inside your product",
    summary:
      "Use the runtime as the execution layer behind your own product: deploy through an API, call your platform through bindings, and let AI assistants drive it over MCP.",
    overview: [
      "Everything the CLI does is available through a REST control API with an OpenAPI 3.1 document, so your product can create tenants, push code and read logs and usage.",
      "Guests reach storage, queues and the network only through host capabilities. Your own API reaches them as an operator SDK, so tenants call your product by name.",
    ],
    modules: [
      {
        title: "Control API",
        body: "OpenAPI 3.1 generated from the code, scoped keys, and a Scalar UI served on the control listener.",
        sources: [0],
      },
      {
        title: "Operator SDK",
        body: "Tenants import std:sdk and call your contract. SDK releases roll forward and back without a tenant redeploy.",
        sources: [1],
      },
      {
        title: "MCP endpoint",
        body: "POST /mcp exposes tools for AI assistants, documented for Claude Code, Claude Desktop and Cursor.",
        sources: [2],
      },
      {
        title: "Run existing apps",
        body: "21 Cloud services are WASI P2 components, and a separate integrations repository scaffolds framework adapters for apps that were not written against the 21 Cloud APIs.",
        sources: [3],
      },
    ],
    limits: [
      "Weighted traffic splits and canaries are planned, not shipped: a service has one live version.",
      "Packages that need Node's server sockets or filesystem do not run in the Deno executor.",
    ],
    sources: [
      { label: "Control API", href: rtFile("docs/api.md") },
      { label: "Operator SDKs and bindings", href: rtFile("docs/guides/operator-sdks.md") },
      { label: "MCP server", href: rtFile("docs/mcp.md") },
      { label: "About the runtime", href: rtFile("docs/about/index.md") },
    ],
    ctas: [
      { label: "Control API docs", href: rtFile("docs/api.md"), external: true },
      callCta("embedded"),
    ],
  },
  {
    slug: "edge",
    kind: "solution",
    eyebrow: "Edge",
    title: "A small node close to your users",
    summary:
      "A single node runs on 1 vCPU and 1 GB with the shipped edge-1gb profile, and a WASM gateway can sit in front of your internal services.",
    overview: [
      "The edge-1gb profile is balanced with limits shrunk for a 1 vCPU / 1 GB machine. It is the smallest configuration the project ships.",
      "The edge-gateway tutorial builds a Rust WASM component that checks the request, rate-limits per client address, verifies a JWT and forwards to internal Deno services that only the gateway can reach.",
    ],
    modules: [
      {
        title: "Five tuning profiles",
        body: "balanced, max_density, min_latency, dev and edge-1gb ship in the repository as defconfigs.",
        sources: [0],
      },
      {
        title: "Gateway in WASM",
        body: "Uses the std:host interfaces (kv, call, queue, sdk, log) and access: internal to lock backends down.",
        sources: [1],
      },
      {
        title: "Cost model",
        body: "The performance docs explain what each phase of a request costs (queue, wait_runtime, init, exec) and which setting moves which cost. Measure on your own hardware.",
        sources: [2],
      },
    ],
    limits: [
      "This is one node per place. Clusters are active-passive failover, not distributed execution, and there is no built-in global distribution.",
      "Sizes and latency depend on your code and traffic; the docs give formulas and a method, not a guarantee.",
    ],
    sources: [
      { label: "edge-1gb defconfig", href: rtFile("config/defconfigs/edge-1gb.toml") },
      { label: "Edge gateway tutorial", href: rtFile("docs/tutorials/edge-gateway.md") },
      { label: "Performance characteristics", href: rtFile("docs/concepts/performance.md") },
    ],
    ctas: [
      { label: "Edge gateway tutorial", href: rtFile("docs/tutorials/edge-gateway.md"), external: true },
      { label: "Run a node", href: RT_REPO, variant: "outline", external: true },
    ],
  },
  {
    slug: "cloud",
    kind: "solution",
    eyebrow: "21 Cloud",
    title: "Hosted serverless with regional pricing",
    summary:
      "Deploy without running a node. The hosted price list covers four regions, a free tier and per-use billing.",
    overview: [
      `The price list names these regions: ${regionList}. Each has its own egress price.`,
      "The price list has two execution modes, Low Load and High Load, each metered by requests and GB·s of compute, plus egress.",
    ],
    modules: [
      {
        title: "Execution modes",
        body: "Low Load for light or sporadic traffic and High Load as a dedicated tier, each with its own request and compute prices.",
        sources: [1],
      },
      {
        title: "Free tier and per-use billing",
        body: "A free tier, pay-as-you-go by request and compute, and custom enterprise terms. See the pricing page for the figures.",
        sources: [1],
      },
      {
        title: "Self-host instead",
        body: "The open-source runtime is Apache-2.0 and runs on your own Linux machine if you prefer to operate it yourself. The hosted service's internals are not described by the runtime docs.",
        sources: [2],
      },
    ],
    limits: [
      "Hosted availability, region capacity and service limits are not documented in the runtime repository; confirm them with the team before planning a launch.",
    ],
    sources: [
      { label: "Runtime README", href: rtFile("README.md") },
      {
        label: "pricing.json",
        href: "https://github.com/21-ci/website/blob/main/src/content/pricing.json",
      },
      { label: "Runtime license", href: rtFile("LICENSE") },
    ],
    ctas: [
      { label: "See pricing", href: "/#pricing" },
      callCta("cloud"),
      { label: "Runtime docs", href: RT_DOCS, variant: "outline", external: true },
    ],
  },
];
