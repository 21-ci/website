import { useState } from "react";
import { Container } from "../ui/Container";
import { Logo } from "../ui/Logo";
import { LogoContextMenu } from "../ui/LogoContextMenu";
import { LocaleSelector } from "../ui/LocaleSelector";
import { useLocale } from "../../context/LocaleContext";
import { trackCta } from "../../lib/analytics";

export function Navbar() {
  const { dict } = useLocale();
  const [open, setOpen] = useState(false);

  const links = [
    { label: dict.nav.pricing, href: "#pricing" },
    { label: dict.nav.openSource, href: "#open-source" },
    { label: dict.nav.contacts, href: "#contacts" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-ink/75 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <LogoContextMenu>
          <a href="#" aria-label="21 Cloud - home" className="flex items-center gap-2">
            <Logo className="h-8 w-auto sm:h-9" />
          </a>
        </LogoContextMenu>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 font-mono text-sm text-white/50 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSelector />

          {/* Waitlist CTA — desktop only */}
          <a
            href="#waitlist"
            className="hidden items-center rounded-md border border-brand-green/35 bg-brand-green/[0.07] px-4 py-2 font-mono text-xs font-medium text-brand-green transition-all hover:border-brand-green/60 hover:bg-brand-green/[0.12] md:inline-flex"
            onClick={() => trackCta("navbar", "waitlist")}
          >
            [ {dict.nav.waitlist} ]
          </a>

          {/* Mobile burger */}
          <button
            className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white md:hidden"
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

      {/* Mobile menu */}
      {open && (
        <nav className="border-t border-white/10 bg-ink/95 backdrop-blur-xl md:hidden" aria-label="Mobile">
          <Container className="flex flex-col gap-1 py-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-base text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#waitlist"
              onClick={() => { setOpen(false); trackCta("navbar", "waitlist_mobile"); }}
              className="mt-2 flex items-center justify-center rounded-md border border-brand-green/40 bg-brand-green/[0.08] px-5 py-3 font-mono text-sm font-medium text-brand-green"
            >
              [ {dict.nav.waitlist} ]
            </a>
          </Container>
        </nav>
      )}
    </header>
  );
}
