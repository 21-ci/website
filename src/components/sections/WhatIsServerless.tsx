import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { useReveal } from "../../hooks/useReveal";

// ship faster - rocket
const ICONS = [
  <svg key="rocket" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="M12 15l-3-3a22 22 0 0 1 8-10c1.5 1.5 2.5 4 2 6a22 22 0 0 1-7 7z" />
    <path d="M9 12H5s.55-3.03 2-4c1.62-1.08 4 0 4 0M12 15v4s3.03-.55 4-2c1.08-1.62 0-4 0-4" />
  </svg>,
  // no DevOps - person with minus
  <svg key="no-ops" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="9" cy="7" r="4" />
    <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
    <line x1="16" y1="11" x2="22" y2="11" />
  </svg>,
  // scales itself - arrows expanding
  <svg key="scale" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>,
];

export function WhatIsServerless() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const s = dict.whatIsServerless;
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} id="what-is-serverless" className="s-reveal scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="max-w-3xl">
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-blue">{s.label}</span>
          <SectionHeading className="mt-3">{s.title}</SectionHeading>
          <p className={`mt-5 text-lg leading-relaxed ${L ? "text-gray-600" : "text-white/75"}`}>{s.intro}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {s.cards.map((card, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-6 animate-fade-up ${
                L
                  ? "border-gray-200 bg-white shadow-sm"
                  : "border-white/15 bg-black/70 backdrop-blur-sm"
              }`}
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                {ICONS[i]}
              </div>
              <h3 className={`text-base font-semibold ${L ? "text-gray-900" : "text-white"}`}>{card.title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${L ? "text-gray-500" : "text-white/60"}`}>{card.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
