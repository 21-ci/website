import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Container } from "../components/ui/Container";
import { TEMPLATES, getTemplate, type TemplateEntry } from "../content/templateCatalog";

/** Build-time flag: set VITE_TEMPLATES_TELEGRAM_DEMO_URL to show the Telegram demo CTA. */
const TELEGRAM_DEMO_URL = import.meta.env.VITE_TEMPLATES_TELEGRAM_DEMO_URL as string | undefined;

const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-3 text-xs text-white/85">
    <code>{children}</code>
  </pre>
);

const List = ({ title, items }: { title: string; items: string[] }) => (
  <section className="mt-6">
    <h2 className="text-lg font-semibold text-white">{title}</h2>
    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-white/75">
      {items.map((i) => <li key={i}>{i}</li>)}
    </ul>
  </section>
);

function Cta() {
  if (!TELEGRAM_DEMO_URL) return null;
  return (
    <a href={TELEGRAM_DEMO_URL} className="mt-6 inline-block rounded-lg border border-white/25 px-4 py-2 text-sm text-white" rel="noopener">
      Open the Telegram demo
    </a>
  );
}

function Detail({ t, base }: { t: TemplateEntry; base: string }) {
  return (
    <Container className="py-32">
      <Link to={base} className="text-sm text-[#168BCE]">← All templates</Link>
      <h1 className="mt-3 text-3xl font-bold text-white">{t.title}</h1>
      <p className="mt-2 text-white/70">{t.summary}</p>
      <p className="mt-2 text-xs text-white/50">{t.language} · {t.kind === "cli" ? "CLI template" : "Playground source"} · {t.tags.join(", ")}</p>
      {t.scaffold && <><h2 className="mt-6 text-lg font-semibold text-white">Scaffold</h2><Code>{t.scaffold}</Code></>}
      <List title="Features" items={t.features} />
      <List title="Requirements" items={t.requirements} />
      <h2 className="mt-6 text-lg font-semibold text-white">{t.snippet.file}</h2>
      <Code>{t.snippet.code}</Code>
      {t.manifest && <><h2 className="mt-6 text-lg font-semibold text-white">21cloud.yaml</h2><Code>{t.manifest}</Code></>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div><h2 className="text-lg font-semibold text-white">Request</h2><Code>{t.request}</Code></div>
        <div><h2 className="text-lg font-semibold text-white">Output</h2><Code>{t.output}</Code></div>
      </div>
      {t.notes && <List title="Notes" items={t.notes} />}
      <List title="Source references" items={t.sources} />
      {t.kind === "playground" && (
        <p className="mt-6 text-sm text-white/60">
          The <Link className="text-[#168BCE]" to={base.replace(/templates$/, "playground")}>playground</Link> only lets you edit, copy and download this source; it does not execute or deploy it.
        </p>
      )}
      <Cta />
    </Container>
  );
}

export default function TemplatesPage() {
  const { pathname } = useLocation();
  const m = pathname.replace(/\/+$/, "").match(/^(.*\/templates)(?:\/([^/]+))?$/);
  const base = m?.[1] ?? "/templates";
  const slug = m?.[2];
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("all");
  const [kind, setKind] = useState("all");

  const langs = useMemo(() => [...new Set(TEMPLATES.map((t) => t.language))], []);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return TEMPLATES.filter((t) =>
      (lang === "all" || t.language === lang) &&
      (kind === "all" || t.kind === kind) &&
      (!needle || [t.title, t.summary, t.language, ...t.tags, ...t.features].join(" ").toLowerCase().includes(needle)));
  }, [q, lang, kind]);

  if (slug) {
    const t = getTemplate(slug);
    if (t) return <Detail t={t} base={base} />;
    return (
      <Container className="py-40 text-center">
        <p className="text-white/70">Unknown template “{slug}”.</p>
        <Link to={base} className="mt-4 inline-block text-[#168BCE]">← All templates</Link>
      </Container>
    );
  }

  const sel = "rounded-lg border border-white/15 bg-ink px-3 py-2 text-sm text-white";
  return (
    <Container className="py-32">
      <h1 className="text-3xl font-bold text-white sm:text-4xl">Templates</h1>
      <p className="mt-3 max-w-2xl text-white/70">
        Starters taken from the CLI (<code>21 init --template &lt;name&gt;</code>) and the playground sources. Each page links to its source files.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <input type="search" aria-label="Search templates" placeholder="Search templates" value={q} onChange={(e) => setQ(e.target.value)} className={`${sel} min-w-[16rem]`} />
        <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)} className={sel}>
          <option value="all">All languages</option>
          {langs.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value)} className={sel}>
          <option value="all">All kinds</option>
          <option value="cli">CLI templates</option>
          <option value="playground">Playground sources</option>
        </select>
      </div>
      <p className="mt-3 text-xs text-white/50" aria-live="polite">{shown.length} of {TEMPLATES.length}</p>
      <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <li key={t.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <Link to={`${base}/${t.id}`} className="text-lg font-semibold text-white hover:text-[#168BCE]">{t.title}</Link>
            <p className="mt-1 text-xs text-white/50">{t.language} · {t.kind === "cli" ? "CLI" : "Playground"}</p>
            <p className="mt-2 text-sm text-white/70">{t.summary}</p>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-6 text-white/60">No templates match.</p>}
      <Cta />
    </Container>
  );
}
