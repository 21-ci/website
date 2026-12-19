import { useState } from "react";
import { Container } from "../ui/Container";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { useLocale } from "../../context/LocaleContext";
import { GITHUB_URL } from "../../content/links";
import { trackCta } from "../../lib/analytics";

type Lang = "en" | "ru" | "uz";

const DEFAULT_SNIPPET = `export default async function (req: Request): Promise<Response> {
  return Response.json({ message: "Hello, world!", platform: "21 Cloud" });
}
`;

const COPY: Record<Lang, {
  badge: string; title: string; accent: string; sub: string; trust: string[];
  editor: string; preview: string; previewNote: string; reset: string;
  playground: string; selfHost: string; github: string;
}> = {
  en: {
    badge: "OPEN-SOURCE SERVERLESS INFRASTRUCTURE",
    title: "Run more.", accent: "On less.",
    sub: "21 Cloud is an open-source serverless runtime. Ship a handler, get an HTTP endpoint, and use it hosted or self-hosted.",
    trust: ["Open source", "Apache 2.0", "Built with Rust"],
    editor: "Editable snippet", preview: "Preview",
    previewNote: "Illustrative preview of the snippet, not executed code or a live deployment.",
    reset: "Reset", playground: "Open playground", selfHost: "Self-host", github: "GitHub",
  },
  ru: {
    badge: "OPEN-SOURCE SERVERLESS-ИНФРАСТРУКТУРА",
    title: "Больше задач.", accent: "Меньше ресурсов.",
    sub: "21 Cloud — open-source serverless-рантайм. Отправьте обработчик, получите HTTP-endpoint и используйте облачную версию или self-hosting.",
    trust: ["Open source", "Apache 2.0", "Built with Rust"],
    editor: "Редактируемый пример", preview: "Превью",
    previewNote: "Иллюстративное превью фрагмента: код не выполняется, это не живой деплой.",
    reset: "Сбросить", playground: "Открыть playground", selfHost: "Self-hosting", github: "GitHub",
  },
  uz: {
    badge: "OPEN-SOURCE SERVERLESS INFRATUZILMA",
    title: "Ko'proq ishlang.", accent: "Kamroq resurs bilan.",
    sub: "21 Cloud — open-source serverless runtime. Handler yuboring, HTTP endpoint oling va hosted yoki self-hosted ishlating.",
    trust: ["Open source", "Apache 2.0", "Built with Rust"],
    editor: "Tahrirlanadigan namuna", preview: "Ko'rinish",
    previewNote: "Namunaning tasviriy ko'rinishi: kod bajarilmaydi, jonli deploy emas.",
    reset: "Tiklash", playground: "Playground'ni ochish", selfHost: "Self-hosting", github: "GitHub",
  },
};

export function Hero() {
  const { language } = useLocale();
  const t = COPY[(language as Lang) in COPY ? (language as Lang) : "en"];
  const [code, setCode] = useState(DEFAULT_SNIPPET);

  // Preview echoes the Response.json argument, purely illustrative.
  const match = code.match(/Response\.json\(([\s\S]*)\)\s*;/);
  const out = match ? match[1].trim() : "";

  return (
    <section id="hero" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgba(22,139,206,0.18),transparent),radial-gradient(40%_40%_at_90%_30%,rgba(73,185,80,0.12),transparent)]" />
      <Container className="relative">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-md border border-[#168BCE]/30 bg-[#168BCE]/10 px-3 py-1.5 font-mono text-xs text-[#168BCE] dark:text-[#5bb6ea]">
              <Logo className="h-4 w-auto" />
              {t.badge}
            </div>
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-ink dark:text-white sm:text-5xl lg:text-6xl">
              <span className="block">{t.title}</span>
              <span className="block">{t.accent}</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/70 dark:text-white/60 sm:text-lg">{t.sub}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ButtonLink href="/playground" size="lg" onClick={() => trackCta("hero", "playground")}>{t.playground}</ButtonLink>
              <ButtonLink href="/self-hosting" variant="outline" size="lg" onClick={() => trackCta("hero", "self_hosting")}>{t.selfHost}</ButtonLink>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 font-mono text-sm text-ink/60 transition-colors hover:text-[#168BCE] dark:text-white/55 dark:hover:text-[#49B950]"
                onClick={() => trackCta("hero", "view_github")}
              >
                {t.github} →
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-ink/60 dark:text-white/60">
              {t.trust.map((x) => (
                <li key={x} className="flex items-center gap-1.5"><span aria-hidden className="text-[#49B950]">✓</span>{x}</li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-xl border border-ink/10 bg-white shadow-xl dark:border-white/10 dark:bg-ink-soft">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-2.5 font-mono text-xs text-ink/50 dark:border-white/10 dark:text-white/45">
              <span>{t.editor} · handler.ts</span>
              <button type="button" onClick={() => setCode(DEFAULT_SNIPPET)} className="rounded px-2 py-0.5 hover:text-[#168BCE]">{t.reset}</button>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              aria-label={t.editor}
              rows={6}
              className="block w-full resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-ink outline-none focus-visible:ring-2 focus-visible:ring-[#168BCE]/50 dark:text-white/90"
            />
            <div className="border-t border-ink/10 bg-[#168BCE]/[0.06] px-4 py-3 dark:border-white/10">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="rounded bg-[#49B950]/15 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-[#2f8a36] dark:text-[#49B950]">{t.preview}</span>
                <span className="text-ink/40 dark:text-white/35">GET /</span>
              </div>
              <pre className="mt-2 min-h-5 font-mono text-sm text-ink dark:text-white">{out}</pre>
              <p className="mt-1 text-xs text-ink/50 dark:text-white/40">{t.previewNote}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;
