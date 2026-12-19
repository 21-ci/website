import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Container } from "../ui/Container";
import { Logo } from "../ui/Logo";
import { LogoContextMenu } from "../ui/LogoContextMenu";
import { LocaleSelector } from "../ui/LocaleSelector";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { GITHUB_URL } from "../../content/links";
import { trackCta } from "../../lib/analytics";
import { NAV_GROUPS, navLang } from "./navData";

const SKIP: Record<string, string> = { en: "Skip to content", ru: "К содержимому", uz: "Kontentga o'tish" };
const MENU: Record<string, [string, string]> = { en: ["Open menu", "Close menu"], ru: ["Открыть меню", "Закрыть меню"], uz: ["Menyuni ochish", "Menyuni yopish"] };

const THEME_LABEL: Record<string, [string, string]> = {
  en: ["Switch to light theme", "Switch to dark theme"],
  ru: ["Включить светлую тему", "Включить тёмную тему"],
  uz: ["Yorug' mavzuga o'tish", "Qorong'i mavzuga o'tish"],
};

function ThemeToggle({ label }: { label: [string, string] }) {
  const { theme, toggle } = useTheme();
  const light = theme === "light";
  return (
    <button
      type="button"
      className="nav-burger flex size-10 items-center justify-center rounded-full border"
      aria-pressed={light}
      aria-label={label[light ? 1 : 0]}
      title={label[light ? 1 : 0]}
      onClick={toggle}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {light ? <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
      </svg>
    </button>
  );
}

export function Navbar() {
  const { language } = useLocale();
  const l = navLang(language);
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!group && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setGroup(null); setOpen(false); }
    };
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setGroup(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [group, open]);

  const close = () => { setGroup(null); setOpen(false); };

  return (
    <header ref={barRef} className="site-header fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl [html[data-theme=light]_&]:[--shell-bg:rgba(251,250,246,0.92)] [html[data-theme=light]_&]:[--shell-panel:#fbfaf6] [html[data-theme=light]_&]:[--shell-border:rgba(20,20,18,0.1)] [html[data-theme=light]_&]:[--shell-fg:rgba(20,20,18,0.75)] [html[data-theme=light]_&]:[--shell-fg-hover:#141412] [html[data-theme=light]_&]:[--shell-hover-bg:rgba(20,20,18,0.05)] [html[data-theme=light]_&]:[--shell-muted:rgba(20,20,18,0.55)]">
      <a href="#main" className="skip-link">{SKIP[l]}</a>
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <LogoContextMenu>
          <Link to="/" aria-label="21 Cloud" className="flex items-center gap-2 rounded-md" onClick={close}>
            <Logo className="h-8 w-auto sm:h-9" />
          </Link>
        </LogoContextMenu>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_GROUPS.map((g) => (
            <div key={g.id} className="relative">
              <button
                type="button"
                aria-expanded={group === g.id}
                aria-controls={`nav-${g.id}`}
                onClick={() => setGroup(group === g.id ? null : g.id)}
                className="nav-link inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium"
              >
                {g.label[l]}
                <svg viewBox="0 0 12 12" className={`size-3 transition-transform ${group === g.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M2 4.5l4 4 4-4" /></svg>
              </button>
              {group === g.id && (
                <ul id={`nav-${g.id}`} className="nav-panel absolute left-0 top-full mt-2 min-w-48 rounded-xl border p-1.5 shadow-xl">
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Link to={it.href} onClick={close} className="nav-link block rounded-lg px-3 py-2 text-sm">{it.label[l]}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle label={THEME_LABEL[l]} />
          <LocaleSelector />
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center rounded-full bg-brand-green px-4 py-2 text-sm font-semibold text-[#0c0c14] transition-opacity hover:opacity-90 md:inline-flex"
            onClick={() => trackCta("navbar", "github")}
          >
            GitHub
          </a>
          <button
            type="button"
            className="nav-burger flex size-10 items-center justify-center rounded-full border md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={MENU[l][open ? 1 : 0]}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>

      {open && (
        <nav id="mobile-nav" className="nav-panel max-h-[calc(100vh-4rem)] overflow-y-auto border-t md:hidden" aria-label="Mobile">
          <Container className="flex flex-col gap-4 py-4">
            {NAV_GROUPS.map((g) => (
              <div key={g.id}>
                <p className="px-4 pb-1 text-xs font-semibold nav-muted">{g.label[l]}</p>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Link to={it.href} onClick={close} className="nav-link block rounded-xl px-4 py-3 text-base">{it.label[l]}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" onClick={close} className="flex items-center justify-center rounded-full bg-brand-green px-5 py-3 text-sm font-semibold text-[#0c0c14]">GitHub</a>
          </Container>
        </nav>
      )}
    </header>
  );
}
