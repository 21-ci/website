import { Link } from "react-router-dom";
import { Container } from "../ui/Container";
import { Logo } from "../ui/Logo";
import { useLocale } from "../../context/LocaleContext";
import { TOS_URL, TOS_URL_LABEL } from "../../content/contacts";
import { GITHUB_URL } from "../../content/links";
import { NAV_GROUPS, navLang } from "./navData";

export function Footer() {
  const { dict, language } = useLocale();
  const l = navLang(language);
  const f = dict.footer;

  return (
    <footer className="site-footer border-t py-10 [html[data-theme=light]_&]:bg-[#fbfaf6] [html[data-theme=light]_&]:[--shell-border:rgba(20,20,18,0.1)] [html[data-theme=light]_&]:[--shell-fg:rgba(20,20,18,0.75)] [html[data-theme=light]_&]:[--shell-fg-hover:#141412] [html[data-theme=light]_&]:[--shell-muted:rgba(20,20,18,0.55)]">
      <Container>
        <div className="grid grid-cols-2 gap-8 pb-8 sm:grid-cols-4">
          {NAV_GROUPS.map((g) => (
            <nav key={g.id} aria-label={g.label[l]}>
              <h2 className="text-xs font-semibold nav-muted">{g.label[l]}</h2>
              <ul className="mt-3 space-y-2">
                {g.items.map((it) => (
                  <li key={it.href}><Link to={it.href} className="nav-link text-sm">{it.label[l]}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
          <nav aria-label="Open source">
            <h2 className="text-xs font-semibold nav-muted">Open source</h2>
            <ul className="mt-3 space-y-2">
              <li><a href={GITHUB_URL} target="_blank" rel="noreferrer" className="nav-link text-sm">GitHub</a></li>
            </ul>
          </nav>
        </div>
        <p className="nav-muted border-t pt-6 text-xs leading-relaxed sm:text-sm">
          {f.sharing} {f.registration} {f.proof} {f.publicOffer}
        </p>
        <div className="mt-8 flex flex-col items-start gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo className="h-7 w-auto" />
          <p className="nav-muted text-xs">
            {f.tosBefore}
            <a href={TOS_URL} className="nav-link underline-offset-4 hover:underline">{TOS_URL_LABEL}</a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
