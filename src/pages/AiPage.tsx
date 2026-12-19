import type { ReactNode } from "react";
import { Container } from "../components/ui/Container";
import { RUNTIME_REPO_URL } from "../content/resources";

const A = "text-brand-blue hover:underline";

const MCP_DOCS_URL = "https://21ci.uz/mcp/";

const CLAUDE_CODE = `export RT_KEY=rtk_<KEY>
claude mcp add --transport http 21cloud https://<YOUR-API-HOST>/mcp \\
  --header "Authorization: Bearer $RT_KEY"
claude mcp list`;

const CURSOR_CONFIG = `{
  "mcpServers": {
    "21cloud": {
      "url": "https://<YOUR-API-HOST>/mcp",
      "headers": { "Authorization": "Bearer \${env:RT_KEY}" }
    }
  }
}`;

const STDIO_CONFIG = `{
  "mcpServers": {
    "21cloud": {
      "command": "/absolute/path/to/21ci",
      "args": ["mcp"],
      "env": { "RT_API": "https://<YOUR-API-HOST>", "RT_KEY": "rtk_<KEY>" }
    }
  }
}`;

const TOKEN_CMD = `21ci token create --name claude \\
  --scopes services:read,deploy,logs:read --expires-in 30d`;

const TOOLS: readonly [string, string][] = [
  ["whoami", "Tenant, scopes, projects and environments of the connected key."],
  ["list_services / get_service", "Find services and read their configuration and live version."],
  ["get_logs / get_stats", "Recent log records; error rate and latency (needs logs:read)."],
  ["deploy_code / rollback", "Upload and activate code, or make an earlier version live (needs deploy)."],
  ["set_env / set_secret", "Change variables; write secrets that are never echoed back."],
  ["delete_service", "Destructive; only exists for keys with services:write."],
];

const PROMPTS: readonly { title: string; prompt: string; flow: string[] }[] = [
  {
    title: "Debug a failing service",
    prompt: "My service “checkout” returns 500s since the last deploy. Find out why.",
    flow: [
      "Agent calls list_services and get_service to locate it.",
      "It reads get_logs and get_stats and summarizes the error.",
      "It proposes a code change in your repository; you review and apply it.",
    ],
  },
  {
    title: "Deploy and verify",
    prompt: "I fixed the handler. Deploy “checkout” and tell me whether it came up healthy.",
    flow: [
      "Your MCP client asks you to approve deploy_code before it runs, if the client is set to ask.",
      "The agent then reads get_logs and get_stats.",
      "It reports the result, or rolls back with rollback if you ask.",
    ],
  },
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 p-6">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-sm text-white/75">{children}</div>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-4 text-xs text-white/85">
      <code>{children}</code>
    </pre>
  );
}

export function AiPage() {
  return (
    <Container as="section" className="pb-20 pt-20 sm:pt-28">
      <p className="text-sm font-medium uppercase tracking-widest text-brand-green">AI and MCP</p>
      <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Let your coding agent debug and deploy, with your token
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-white/75">
        The runtime exposes an MCP endpoint to clients such as Claude Code and Cursor. The agent acts with a key
        you create, inside the scopes that key has. Nothing here runs anonymously.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Block title="Upstream docs">
          <p>
            The canonical MCP documentation is the runtime documentation; this page only summarizes it. Tool lists,
            scopes and client setup can change there first.
          </p>
          <p>
            <a className={A} href={MCP_DOCS_URL} target="_blank" rel="noopener noreferrer">MCP documentation (21ci.uz/mcp)</a>
            {" · "}
            <a className={A} href={RUNTIME_REPO_URL} target="_blank" rel="noopener noreferrer">Runtime repository</a>
          </p>
        </Block>

        <Block title="What is and is not enabled">
          <ul className="list-disc space-y-2 pl-5">
            <li>Supported: authenticated MCP against a runtime you self-host or have a key for.</li>
            <li>
              Not available: public anonymous MCP and public code generation. They would run code from strangers and
              will not be offered without disposable, isolated environments.
            </li>
            <li>Every tool is a control API call made with the connecting key; it cannot do what the same key cannot do with curl.</li>
          </ul>
        </Block>
      </div>

      <div className="mt-4 grid gap-4">
        <Block title="1. Give the assistant its own key">
          <p>
            Do not hand an assistant your own key or the operator token; the endpoint refuses the operator token. Create a
            key with only the scopes it needs and an expiry you choose (<code>keys:write</code> required):
          </p>
          <Code>{TOKEN_CMD}</Code>
          <p>
            Scopes decide which tools exist. You can also limit a key to one project or environment. Keep the key in an
            environment variable or a mode-0600 file, never in a committed file.
          </p>
        </Block>

        <Block title="2. Connect a client (self-host)">
          <p>The endpoint is <code>&lt;control API&gt;/mcp</code>, with the key in an <code>Authorization: Bearer</code> header.</p>
          <h3 className="font-semibold text-white">Claude Code</h3>
          <Code>{CLAUDE_CODE}</Code>
          <h3 className="font-semibold text-white">Cursor (<code>~/.cursor/mcp.json</code>)</h3>
          <Code>{CURSOR_CONFIG}</Code>
          <h3 className="font-semibold text-white">Claude Desktop and other stdio clients</h3>
          <p>Use the <code>21ci mcp</code> bridge; <code>RT_API</code> is the control API base, without <code>/mcp</code>.</p>
          <Code>{STDIO_CONFIG}</Code>
        </Block>

        <Block title="Example tools">
          <p>
            A key sees only the tools its scopes allow. This is a sample, not the full list; see the upstream docs for
            all of them.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {TOOLS.map(([name, desc]) => (
              <li key={name} className="rounded-xl border border-white/10 p-3">
                <code className="text-white">{name}</code>
                <p className="mt-1">{desc}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Example workflows">
          <div className="grid gap-4 md:grid-cols-2">
            {PROMPTS.map((p) => (
              <div key={p.title} className="rounded-xl border border-white/10 p-4">
                <h3 className="font-semibold text-white">{p.title}</h3>
                <p className="mt-2 italic">“{p.prompt}”</p>
                <ol className="mt-3 list-decimal space-y-1 pl-5">
                  {p.flow.map((f) => <li key={f}>{f}</li>)}
                </ol>
              </div>
            ))}
          </div>
        </Block>
      </div>
    </Container>
  );
}

export default AiPage;
