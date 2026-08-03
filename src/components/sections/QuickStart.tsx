import { useState } from "react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { trackCta } from "../../lib/analytics";
import snippets from "../../content/snippets.json";
import { useReveal } from "../../hooks/useReveal";

interface Snippet {
  id: string;
  language: string;
  label: string;
  repo: string;
  code: string;
}

const SNIPPETS = snippets as Snippet[];

export function QuickStart() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const q = dict.quickStart;
  const ref = useReveal<HTMLElement>();

  const [activeId, setActiveId] = useState<string>(SNIPPETS[0]?.id ?? "");
  const active = SNIPPETS.find((s) => s.id === activeId) ?? SNIPPETS[0];

  if (!active) return null;

  return (
    <section ref={ref} id="quickstart" className="s-reveal scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-green">{q.label}</span>
          <SectionHeading className="mt-3">{q.title}</SectionHeading>
          <p className={`mt-4 text-lg leading-relaxed ${L ? "text-gray-600" : "text-white/75"}`}>{q.subtitle}</p>
        </div>

        <div className="mt-10 flex flex-col gap-4">
          {/* Language tabs */}
          <div className="flex flex-wrap gap-2">
            {SNIPPETS.map((s) => {
              const on = s.id === active.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveId(s.id)}
                  className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                    on
                      ? L
                        ? "border-brand-green/40 bg-brand-green/10 text-gray-900"
                        : "border-brand-green/40 bg-brand-green/15 text-white"
                      : L
                        ? "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                        : "border-white/15 bg-white/[0.04] text-white/60 hover:border-white/25 hover:bg-white/[0.08]"
                  }`}
                >
                  {s.label}
                  <span className={`ml-2 text-[11px] font-mono ${on ? "text-brand-green" : L ? "text-gray-400" : "text-white/35"}`}>
                    {s.language}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Code panel */}
          <div className={`overflow-hidden rounded-2xl border ${L ? "border-gray-200 bg-gray-950 shadow-sm" : "dark-panel border-white/15 bg-black/70 backdrop-blur-sm"}`}>
            {/* terminal chrome */}
            <div className={`flex items-center gap-2 border-b px-4 py-3 ${L ? "border-white/10" : "border-white/10"}`}>
              <span className="size-3 rounded-full bg-red-400/70" />
              <span className="size-3 rounded-full bg-yellow-400/70" />
              <span className="size-3 rounded-full bg-green-400/70" />
              <span className="ml-2 text-xs font-mono text-white/40">{active.label}</span>
            </div>
            <pre className="overflow-x-auto px-5 py-5 text-[13px] leading-relaxed">
              <code className="font-mono text-white/85">{active.code}</code>
            </pre>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <a
              href={active.repo}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCta("quickstart", `view_repo_${active.id}`)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                L
                  ? "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
                  : "border-white/20 bg-white/[0.06] text-white hover:bg-white/[0.12]"
              }`}
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </svg>
              {q.viewRepo}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
