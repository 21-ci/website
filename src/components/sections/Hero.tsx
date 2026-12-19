import { Container } from "../ui/Container";
import { FeatureItem } from "../ui/FeatureItem";
import { HeroCLI } from "../ui/HeroCLI";
import { useLocale } from "../../context/LocaleContext";
import { GITHUB_URL } from "../../content/links";
import { trackCta } from "../../lib/analytics";

const FEATURE_ICONS = [
  <svg key="deploy" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
    <path d="M10 16V5M6 9l4-4 4 4" /><path d="M4 17h12" />
  </svg>,
  <svg key="cost" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
    <path d="M3 8.5V4.5a1 1 0 011-1h4a1 1 0 01.7.3l7 7a1 1 0 010 1.4l-4 4a1 1 0 01-1.4 0l-7-7A1 1 0 013 8.5z" />
    <circle cx="6.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
  </svg>,
  <svg key="speed" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
    <path d="M11.5 2L6 11h6l-3.5 7 9-11h-6l4-5z" />
  </svg>,
];

export function Hero() {
  const { dict } = useLocale();
  const hero = dict.hero;

  return (
    <section id="hero" className="relative pt-32 pb-20 sm:pt-40 sm:pb-28">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-16">

          {/* Left: headline + features + CTAs */}
          <div>
            {/* Terminal-style status badge */}
            <div className="mb-6 animate-fade-up inline-flex items-center gap-2.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-white/45">
              <span className="relative flex size-1.5 shrink-0">
                <span className="badge-ping absolute inline-flex h-full w-full rounded-full bg-brand-green opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-brand-green" />
              </span>
              {hero.badge}
            </div>

            <h1 className="max-w-xl animate-fade-up text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
              <span className="block text-white">{hero.titlePrefix}</span>
              <span className="block gradient-text-hero">{hero.titleSuffix}</span>
            </h1>

            <p
              className="mt-6 max-w-lg text-base leading-relaxed animate-fade-up text-white/55 sm:text-lg"
              style={{ animationDelay: "150ms" }}
            >
              {hero.subtitle}
            </p>

            <ul className="mt-8 space-y-3.5">
              {hero.features.map((f, i) => (
                <FeatureItem key={f.lead} lead={f.lead} text={f.text} index={i} icon={FEATURE_ICONS[i]} />
              ))}
            </ul>

            <div
              className="mt-10 flex flex-col gap-3 animate-fade-up sm:flex-row sm:items-center"
              style={{ animationDelay: "400ms" }}
            >
              {/* Primary: bracket-style terminal button */}
              <a
                href="#waitlist"
                className="inline-flex items-center justify-center rounded-md border border-brand-green/40 bg-brand-green/[0.08] px-5 py-3 font-mono text-sm font-medium text-brand-green transition-all hover:border-brand-green/70 hover:bg-brand-green/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green/50"
                onClick={() => trackCta("hero", "waitlist")}
              >
                [ {hero.ctaPrimary} ]
              </a>
              {/* Secondary: plain text link */}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-white/10 px-5 py-3 font-mono text-sm text-white/50 transition-all hover:border-white/20 hover:text-white/80"
                onClick={() => trackCta("hero", "view_github")}
              >
                {hero.ctaSecondary} →
              </a>
            </div>

            <p className="mt-6 font-mono text-xs text-white/30">{hero.footnote}</p>
          </div>

          {/* Right: interactive CLI demo - desktop only */}
          <div className="hidden lg:block">
            <HeroCLI />
          </div>
        </div>
      </Container>
    </section>
  );
}
