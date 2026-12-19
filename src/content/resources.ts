import { GITHUB_URL } from "./links";
import { contacts, TOS_URL, TOS_URL_LABEL } from "./contacts";
import { RELEASE, RELEASES_REPO } from "./releases";

/**
 * Copy for /about, /contact, /legal, /status, /blog, /roadmap and /changelog.
 * Every statement comes from a file named in its `source`. Source repos are
 * local checkouts of github.com/21-ci/runtime, read 2026-12-19; paths are
 * relative to that repository. Nothing here is invented: where the repo has
 * no source (status feed, case studies, form backend) the page says so.
 */

export interface Source { label: string; href?: string }
export interface Section { title: string; body: string[]; source?: Source }
export interface ResourcePage { slug: string; eyebrow: string; title: string; lead: string; sections: Section[] }

export const RUNTIME_REPO_URL = `https://github.com/${RELEASES_REPO}`;
export const RUNTIME_DOCS_URL = "https://21-ci.github.io/runtime/";
const src = (path: string): Source => ({ label: `${RELEASES_REPO}: ${path}` });

export const SUPPORT_EMAIL = "contact@21ci.uz";

export const resourcePages: ResourcePage[] = [
  {
    slug: "about",
    eyebrow: "About",
    title: "A self-hosted, multi-tenant serverless runtime",
    lead:
      "21 Cloud Functions Runtime lets an operator host other people's code on their own servers: TypeScript/JavaScript in Deno V8 isolates and WebAssembly components run by wasmtime.",
    sections: [
      {
        title: "What it is",
        body: [
          "Tenants deploy through a REST API or the 21ci CLI. Each service gets an HTTP route, schedules, a durable queue, its own KV, SQL and blob storage, environment variables, sealed secrets and calls to other services.",
          "The platform is one binary (rt) in one container with one data volume, and needs no external database or message broker.",
        ],
        source: src("docs/about/index.md"),
      },
      {
        title: "Who maintains it",
        body: [
          "The runtime is maintained by the 21 Cloud team with contributions from the community. The lead maintainer and project owner is Alex Sayfi; maintainers are listed in .github/CODEOWNERS.",
          "Larger changes (a new std:* module, a breaking API or config change, a new trust boundary) start as a GitHub issue labelled proposal, open for comment for at least 7 days.",
        ],
        source: src("GOVERNANCE.md"),
      },
      {
        title: "License",
        body: ["The runtime repository is licensed under Apache License 2.0."],
        source: src("LICENSE"),
      },
    ],
  },
  {
    slug: "contact",
    eyebrow: "Contact",
    title: "Who to reach, and for what",
    lead:
      "There is no contact form on this site: nothing here submits a message. Use the channels below, which are copied from the repositories.",
    sections: [
      {
        title: "Project and runtime",
        body: [
          `Questions and ideas: GitHub Discussions on ${RELEASES_REPO}. Bugs: a bug report with the output of rt --version and 21ci --version. Features: a feature request. Partnerships, press and anything else: ${SUPPORT_EMAIL}.`,
          "Support is best effort from the maintainers and the community. Only the latest minor release gets fixes, so check that a bug reproduces on it first.",
        ],
        source: src("SUPPORT.md"),
      },
      {
        title: "Security reports",
        body: [
          "Do not open a public issue for a vulnerability. Report it privately through GitHub's Report a vulnerability (private security advisory) on the runtime repository, with the affected version, steps to reproduce and the expected impact.",
        ],
        source: src("SECURITY.md"),
      },
      {
        title: "Regional contacts",
        body: contacts.map((c) =>
          [c.id.toUpperCase() + ": " + c.email, c.phone, c.telegram && `Telegram ${c.telegram}`, c.whatsapp && `WhatsApp ${c.whatsapp}`]
            .filter(Boolean)
            .join(", "),
        ),
        source: { label: "website: src/content/contacts.ts" },
      },
    ],
  },
  {
    slug: "legal",
    eyebrow: "Legal",
    title: "Legal documents in the repositories",
    lead:
      "This page links the documents that exist. It adds no terms of its own and is not legal advice.",
    sections: [
      {
        title: "Terms of Service",
        body: [`The Terms of Service are published at ${TOS_URL_LABEL}.`],
        source: { label: TOS_URL_LABEL, href: TOS_URL },
      },
      {
        title: "Runtime license",
        body: ["The runtime source is under Apache License 2.0. NOTICE lists attributions."],
        source: src("LICENSE, NOTICE"),
      },
      {
        title: "Security policy and supported versions",
        body: [
          "Security fixes ship for the latest minor release; the previous minor gets critical fixes only for 3 months after the next minor ships. Older releases, pre-releases and main between releases get none. Before 1.0 a minor release may contain breaking changes.",
        ],
        source: src("SECURITY.md#supported-versions"),
      },
      {
        title: "Not published",
        body: [
          "No privacy policy, data-processing agreement, SLA or compliance certification is present in the repositories read for this site, so none is claimed here.",
        ],
      },
    ],
  },
  {
    slug: "status",
    eyebrow: "Status",
    title: "There is no live status feed",
    lead:
      "No status page, uptime monitor or incident feed exists for 21 Cloud in the repositories, so this page shows no service health and does not imply any. What it shows is the state of the released software.",
    sections: [
      {
        title: "Release state",
        body: [
          `Latest published release: ${RELEASE.tag}, published ${RELEASE.publishedAt.slice(0, 10)}; it was the only non-draft release when read on ${RELEASE.retrieved}. The runtime is a single node.`,
        ],
        source: { label: RELEASES_REPO + " release " + RELEASE.tag, href: RELEASE.url },
      },
      {
        title: "Known limitations",
        body: [
          "Documented limits include: one process shared by all tenants (a crash or engine vulnerability affects every tenant on the node), no OS-level isolation between tenants yet, control and metrics listeners with no access control of their own, and WebSockets that live on one node.",
        ],
        source: src("docs/about/status.md, SECURITY.md#known-limitations"),
      },
      {
        title: "Incidents",
        body: ["For an outage or defect, use the channels on the contact page. Nothing here is a commitment to respond within a time."],
      },
    ],
  },
  {
    slug: "roadmap",
    eyebrow: "Roadmap",
    title: "What is planned, open or out of scope",
    lead:
      "Taken from the runtime's own status page. No dates are given because the source gives none.",
    sections: [
      {
        title: "Planned",
        body: ["Weighted traffic split and canaries (today: one live version per service; test on a separate staging service, then switch)."],
        source: src("docs/about/status.md"),
      },
      {
        title: "Open decisions",
        body: [
          "A Node built-ins subset (today only what esm.sh polyfills); priority classes in run queues; periodic process recycling; disallowing eval and new Function; built-in backups to S3.",
        ],
        source: src("docs/about/status.md"),
      },
      {
        title: "Non-goals for v1",
        body: [
          "Hosted SaaS, multi-region and multi-node clustering, a web console in the open edition, full Node.js compatibility, built-in TLS/ACME, billing.",
        ],
        source: src("docs/about/status.md"),
      },
      {
        title: "Proposals under discussion",
        body: ["Multi-node failover and load balancing is a written proposal (2026-12-11), not code. See the blog for the design notes."],
        source: src("docs/design/multi-node.md"),
      },
    ],
  },
  {
    slug: "changelog",
    eyebrow: "Changelog",
    title: "Release history",
    lead: "The runtime changelog is generated by release-please from Conventional Commits and follows Keep a Changelog.",
    sections: [
      {
        title: "0.1.1",
        body: [
          `Published ${RELEASE.publishedAt.slice(0, 10)}. First public release; 0.1.0 was tagged but never published because its packaging step failed.`,
          "The changelog file has no further entries yet.",
        ],
        source: { label: RELEASES_REPO + " CHANGELOG.md, release " + RELEASE.tag, href: RELEASE.url },
      },
    ],
  },
];

export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string;
  points: string[];
  /** Path in the runtime repository. */
  path: string;
}

/**
 * Repository design notes, not marketing posts. Dates are the ones written in
 * each document; status is quoted from its header.
 */
export const posts: Post[] = [
  {
    slug: "branching-services-design",
    title: "Branching services: staging a new version, then switching traffic",
    date: "2026-11",
    summary:
      "Design note (status: design, no code changed) for creating a test service from a new version and switching traffic to it while the previous version finishes in-flight work.",
    points: [
      "Chosen approach: a branch is a separate service; switching adopts the branch's version into the parent by content digest and promotes it with drain tracking, so the bytes you tested are the bytes that ship.",
      "Rejected: pointing the parent's route at the branch's version row, promoting by re-upload, and version slots on one service (data, env and queue rows have no version column).",
      "A task captures its version when its spec is built, so a switch does not disturb running tasks; what is missing is a per-version in-flight count and a drained signal.",
    ],
    path: "docs/design/branching-services-design.md",
  },
  {
    slug: "multi-node-proposal",
    title: "Multi-node: service sync, failover and load balancing",
    date: "2026-12-11",
    summary: "Proposal, no code. Today one rt process owns all databases, the schedule timer wheel and the admission scheduler.",
    points: [
      "Recommended default: single writer per data set, with a Raft-lite control plane (openraft for metadata) and asynchronous SQLite WAL replication to followers.",
      "Stated expectations: RPO equals replication lag (async), RTO about failure timeout plus promotion, roughly 10-20 s. Two nodes need a vote-only witness.",
      "Rejected as default: multi-leader CRDT/last-write-wins and synchronous replication.",
    ],
    path: "docs/design/multi-node.md",
  },
  {
    slug: "security-optimization-review",
    title: "Security and optimization review of the platform branch",
    date: "2026-11-06",
    summary:
      "Read-only review of staged changes against SECURITY.md, run as six parallel passes.",
    points: [
      "Headline finding: no Critical and no High. The trust boundaries the branch touches (tenant scoping, MAC before parse, egress guard on new outbound calls, the SQLite authorizer under the data browser, operator-only backups) held.",
      "The remaining findings are Medium and Low correctness, denial-of-service and hygiene issues. Items are marked verified (read in source) or suspected.",
    ],
    path: "docs/design/review-security-optimization.md",
  },
  {
    slug: "project-config-design",
    title: "Project config: one file, one command deploy",
    date: "2026-12-10",
    summary:
      "Design contract for 21ci.toml and deploying an app with 21ci deploy, aiming at the ease of wrangler deploy.",
    points: [
      "Scope: one-command deploy, static assets, domains, TLS, DNS, Node compatibility and TCP.",
      "Names (keys, routes, error codes, flags) are frozen for the parallel implementation slices.",
    ],
    path: "docs/design/project-config.md",
  },
];

export const designNotesUrl = `${RUNTIME_REPO_URL}/tree/main/docs/design`;
export { GITHUB_URL };
