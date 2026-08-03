import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";

const iconModules = import.meta.glob("../../assets/languages/*/icon.svg", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const frameworkModules = import.meta.glob(
  "../../assets/languages/*/frameworks/*.svg",
  { query: "?url", import: "default", eager: true }
) as Record<string, string>;

interface Language {
  id: string;
  label: string;
  icon: string;
  frameworks: { id: string; label: string; icon: string }[];
}

function extractName(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1].replace(/\.(svg|png|jpg|webp)$/, "");
}

function parseLangId(path: string): string {
  const match = path.match(/languages\/([^/]+)\/icon/);
  return match?.[1] ?? "";
}

function parseLangFromFramework(path: string): string {
  const match = path.match(/languages\/([^/]+)\/frameworks/);
  return match?.[1] ?? "";
}

const languageMap = new Map<string, Language>();

for (const [path, url] of Object.entries(iconModules)) {
  const id = parseLangId(path);
  if (!id) continue;
  if (!languageMap.has(id)) {
    languageMap.set(id, { id, label: id, icon: url, frameworks: [] });
  }
}

for (const [path, url] of Object.entries(frameworkModules)) {
  const langId = parseLangFromFramework(path);
  const fwId = extractName(path);
  const lang = languageMap.get(langId);
  if (lang) {
    lang.frameworks.push({ id: fwId, label: fwId, icon: url });
  }
}

const LANGUAGES: Language[] = Array.from(languageMap.values());

const LANG_LABELS: Record<string, string> = {
  python: "Python",
  nodejs: "Node.js",
  go: "Go",
  rust: "Rust",
  typescript: "TypeScript",
  java: "Java",
  dotnet: ".NET",
  ruby: "Ruby",
  php: "PHP",
  cpp: "C++",
};

const FW_LABELS: Record<string, string> = {
  fastapi: "FastAPI",
  django: "Django",
  flask: "Flask",
  express: "Express",
  nextjs: "Next.js",
  nuxt: "Nuxt",
  gin: "Gin",
  actix: "Actix",
  axum: "Axum",
  rocket: "Rocket",
};

const FW_URLS: Record<string, string> = {
  fastapi: "https://fastapi.tiangolo.com",
  django: "https://www.djangoproject.com",
  flask: "https://flask.palletsprojects.com",
  express: "https://expressjs.com",
  nextjs: "https://nextjs.org",
  nuxt: "https://nuxt.com",
  gin: "https://gin-gonic.com",
  actix: "https://actix.rs",
  axum: "https://docs.rs/axum",
  rocket: "https://rocket.rs",
};

function FolderCard({ lang, open, onToggle }: {
  lang: Language;
  open: boolean;
  onToggle: () => void;
}) {
  const { theme } = useTheme();
  const L = theme === "light";
  const label = LANG_LABELS[lang.id] ?? lang.id;
  const hasFrameworks = lang.frameworks.length > 0;

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full text-left rounded-2xl border transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-brand-green/50 ${
        open
          ? L
            ? "border-brand-green/40 bg-white shadow-sm"
            : "border-brand-green/35 bg-white/[0.08]"
          : L
            ? "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 shadow-sm"
            : "border-white/15 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]"
      }`}
    >
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <img src={lang.icon} alt={label} className="size-8 object-contain" />
        <span className={`text-sm font-semibold ${L ? "text-gray-800" : "text-white"}`}>{label}</span>
        {hasFrameworks && (
          <span className={`ml-auto text-[10px] font-mono ${L ? "text-gray-400" : "text-white/50"}`}>
            {lang.frameworks.length} fw
          </span>
        )}
        {hasFrameworks && (
          <svg
            viewBox="0 0 16 16"
            className={`size-3.5 transition-transform duration-300 ${open ? "rotate-180" : ""} ${L ? "text-gray-400" : "text-white/30"}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        )}
      </div>

      {open && hasFrameworks && (
        <div className={`border-t px-4 pb-4 pt-3 ${L ? "border-gray-100" : "border-white/10"}`}>
          <div className="flex flex-wrap gap-2">
            {lang.frameworks.map((fw) => {
              const url = FW_URLS[fw.id];
              const chipClass = `flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition-colors ${
                L
                  ? "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100"
                  : "border-white/15 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
              }`;
              const content = (
                <>
                  <img src={fw.icon} alt={fw.label} className="size-4 object-contain" />
                  <span className={`text-xs font-medium ${L ? "text-gray-700" : "text-white/80"}`}>
                    {FW_LABELS[fw.id] ?? fw.id}
                  </span>
                  {url && (
                    <svg viewBox="0 0 12 12" className={`size-2.5 ${L ? "text-gray-400" : "text-white/30"}`} fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M2 10L10 2M5 2h5v5" />
                    </svg>
                  )}
                </>
              );
              return url ? (
                <a key={fw.id} href={url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={chipClass}>
                  {content}
                </a>
              ) : (
                <div key={fw.id} className={chipClass}>{content}</div>
              );
            })}
          </div>
        </div>
      )}
    </button>
  );
}

export function LanguageGrid() {
  const [openId, setOpenId] = useState<string | null>(LANGUAGES[0]?.id ?? null);
  const { theme } = useTheme();
  const L = theme === "light";

  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <div className="mt-10">
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className={`text-xs font-medium uppercase tracking-wider ${L ? "text-gray-500" : "text-white/40"}`}>
            Supported runtimes
          </p>
          <p className={`mt-1 text-sm ${L ? "text-gray-600" : "text-white/55"}`}>
            Click a language to see available frameworks.
          </p>
        </div>
        <p className={`text-[11px] hidden sm:block ${L ? "text-gray-500" : "text-white/30"}`}>
          More coming —{" "}
          <a href="#contacts" className="underline underline-offset-2 hover:text-brand-green transition-colors">
            reach out
          </a>{" "}
          to request a runtime
        </p>
      </div>

      {LANGUAGES.length === 0 ? (
        <div className={`rounded-2xl border border-dashed py-12 text-center ${L ? "border-gray-200 bg-gray-50" : "border-white/15 bg-white/[0.02]"}`}>
          <p className={`text-sm ${L ? "text-gray-500" : "text-white/40"}`}>
            JS · TS · Python · Go · Rust · WASM — and more
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LANGUAGES.map((lang) => (
            <FolderCard key={lang.id} lang={lang} open={openId === lang.id} onToggle={() => toggle(lang.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
