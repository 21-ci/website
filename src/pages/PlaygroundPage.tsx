import { useMemo, useState } from "react";

interface Template {
  id: string;
  title: string;
  file: string;
  source: string;
  note: string;
}

// Shapes taken from the runtime docs/README (runtime/README.md, docs/guides/schedules.md):
// Form A = default-exported fetch function; Form B = default-exported object with triggers.
const TEMPLATES: Template[] = [
  {
    id: "hello",
    title: "Hello (kv counter)",
    file: "main.ts",
    note: "Form A: a single default-exported function using std:kv.",
    source: `import { kv } from "std:kv";

export default async function (req: Request): Promise<Response> {
  const name = new URL(req.url).searchParams.get("name") ?? "World";
  const visits = await kv.incr(\`visits:\${name}\`);
  return Response.json({ message: \`Hello, \${name}!\`, visits });
}
`,
  },
  {
    id: "echo",
    title: "JSON echo",
    file: "main.ts",
    note: "Form A with no platform imports; plain Web Request/Response.",
    source: `export default async function (req: Request): Promise<Response> {
  const body = req.method === "POST" ? await req.json().catch(() => null) : null;
  return Response.json({ method: req.method, path: new URL(req.url).pathname, body });
}
`,
  },
  {
    id: "scheduled",
    title: "Fetch + scheduled",
    file: "main.ts",
    note: "Form B: one module exporting several triggers.",
    source: `import { log } from "std:log";

export default {
  async fetch(req: Request): Promise<Response> {
    return new Response("ok");
  },
  async scheduled(event: { payload: unknown; scheduledTime: number }, ctx: { trigger: string }) {
    log.info("tick", { payload: event.payload, trigger: ctx.trigger });
  },
};
`,
  },
];

const panel: React.CSSProperties = {
  border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
  borderRadius: 12,
  background: "color-mix(in srgb, currentColor 5%, transparent)",
};

const btn: React.CSSProperties = {
  border: "1px solid color-mix(in srgb, currentColor 35%, transparent)",
  borderRadius: 8,
  padding: "6px 12px",
  fontSize: 14,
  cursor: "pointer",
  background: "transparent",
  color: "inherit",
};

export default function PlaygroundPage() {
  const [tid, setTid] = useState(TEMPLATES[0].id);
  const tpl = TEMPLATES.find((t) => t.id === tid)!;
  const [code, setCode] = useState(tpl.source);
  const [copied, setCopied] = useState(false);
  const dirty = useMemo(() => code !== tpl.source, [code, tpl]);

  const choose = (id: string) => {
    if (dirty && !window.confirm("Replace your edits with this template?")) return;
    const t = TEMPLATES.find((x) => x.id === id)!;
    setTid(id);
    setCode(t.source);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = tpl.file;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-24" style={{ color: "inherit" }}>
      <h1 className="text-3xl font-semibold">Playground</h1>
      <p className="mt-2 opacity-80">
        Write and download a worker. This is a preview: nothing is executed or deployed from this page.
      </p>

      <div role="group" aria-label="Templates" className="mt-6 flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => choose(t.id)}
            aria-pressed={t.id === tid}
            style={{ ...btn, fontWeight: t.id === tid ? 700 : 400, borderWidth: t.id === tid ? 2 : 1 }}
          >
            {t.title}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm opacity-75">{tpl.note}</p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section style={panel} className="p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="pg-code" className="text-sm font-medium">
              {tpl.file}
            </label>
            <div className="flex gap-2">
              <button type="button" style={btn} onClick={copy}>
                {copied ? "Copied" : "Copy"}
              </button>
              <button type="button" style={btn} onClick={download}>
                Download {tpl.file}
              </button>
            </div>
          </div>
          <textarea
            id="pg-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            rows={18}
            className="w-full resize-y p-3 font-mono text-sm"
            style={{
              background: "transparent",
              color: "inherit",
              border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
              borderRadius: 8,
              tabSize: 2,
            }}
          />
        </section>

        <aside className="flex flex-col gap-4" aria-label="Execution status">
          {[
            ["Invoke", "Running requests against your code is unavailable until the gateway is connected."],
            ["Logs", "No logs are shown because nothing runs here."],
            ["Deploy", "Deployment is unavailable in this preview. Download the file and deploy it with the 21ci CLI."],
          ].map(([h, text]) => (
            <section key={h} style={panel} className="p-4" role="status">
              <h2 className="text-sm font-semibold">
                {h}: <span className="font-normal">not available</span>
              </h2>
              <p className="mt-1 text-sm opacity-80">{text}</p>
            </section>
          ))}
        </aside>
      </div>
    </main>
  );
}
