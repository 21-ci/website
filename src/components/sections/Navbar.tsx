import { useState } from "react";
import { Container } from "../ui/Container";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { LogoContextMenu } from "../ui/LogoContextMenu";
import { LocaleSelector } from "../ui/LocaleSelector";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { BOOK_CALL_URL } from "../../content/links";
import { trackCta, trackContact, telegramUrl } from "../../lib/analytics";

export function Navbar() {
  const { dict } = useLocale();
  const { theme, toggle: toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const links = [
    { label: dict.nav.pricing, href: "#pricing" },
    { label: dict.nav.openSource, href: "#open-source" },
    { label: dict.nav.contacts, href: "#contacts" },
  ];

  const L = theme === "light";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 backdrop-blur-xl ${L ? "bg-white/80 border-b border-gray-200/60" : "bg-ink/70"}`}>
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <LogoContextMenu>
          <a href="#" aria-label="21 Cloud - home" className="flex items-center gap-2">
            <Logo className="h-8 w-auto sm:h-9" />
          </a>
        </LogoContextMenu>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${L ? "text-gray-600 hover:bg-gray-100 hover:text-gray-900" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            className="flex size-9 items-center justify-center rounded-full border outline-none transition-colors focus-visible:ring-1 theme-toggle border-white/15 text-white/60 hover:border-white/30 hover:text-white focus-visible:ring-white/40"
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden>
                <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4.22 2.22a1 1 0 011.42 1.42l-.7.7a1 1 0 11-1.42-1.42l.7-.7zM18 9a1 1 0 110 2h-1a1 1 0 110-2h1zm-2.22 6.56a1 1 0 01-1.42 0l-.7-.7a1 1 0 011.42-1.42l.7.7a1 1 0 010 1.42zM10 16a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zm-5.56-1.44a1 1 0 01-1.42-1.42l.7-.7a1 1 0 111.42 1.42l-.7.7zM3 11a1 1 0 110-2H2a1 1 0 110 2h1zm.22-7.56a1 1 0 011.42-1.42l.7.7A1 1 0 114 4.14l-.7-.7A1 1 0 013.22 3.44zM10 6a4 4 0 100 8 4 4 0 000-8z" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden>
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>
          <LocaleSelector />
          <ButtonLink
            href={telegramUrl(BOOK_CALL_URL, "cta_navbar")}
            target="_blank"
            rel="noreferrer"
            variant="primary"
            className="hidden md:inline-flex"
            onClick={() => { trackCta("navbar", "book_call"); trackContact("navbar_book_call"); }}
          >
            {dict.nav.bookCall}
          </ButtonLink>

          {/* mobile burger */}
          <button
            className={`flex size-10 items-center justify-center rounded-full border md:hidden ${L ? "border-gray-300 text-gray-700" : "border-white/20 text-white"}`}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>

      {open && (
        <nav className={`border-t backdrop-blur-xl md:hidden ${L ? "border-gray-200 bg-white/95" : "border-white/10 bg-ink/95"}`} aria-label="Mobile">
          <Container className="flex flex-col gap-1 py-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-base transition-colors ${L ? "text-gray-700 hover:bg-gray-100 hover:text-gray-900" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
              >
                {l.label}
              </a>
            ))}
            <ButtonLink
              href={telegramUrl(BOOK_CALL_URL, "cta_navbar_mobile")}
              target="_blank"
              rel="noreferrer"
              variant="primary"
              className="mt-2"
              onClick={() => { trackCta("navbar", "book_call_mobile"); trackContact("navbar_book_call_mobile"); }}
            >
              {dict.nav.bookCall}
            </ButtonLink>
          </Container>
        </nav>
      )}
    </header>
  );
}
