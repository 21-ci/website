import { useRef } from "react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { CtaBanner } from "../ui/CtaBanner";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { trackCta, telegramUrl } from "../../lib/analytics";
import { BOOK_CALL_URL } from "../../content/links";

function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    const rotY = ((x / width) - 0.5) * 22;
    const rotX = -((y / height) - 0.5) * 16;
    el.style.transition = "transform 0.06s ease";
    el.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(12px)`;
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.transition = "transform 0.5s cubic-bezier(0.23,1,0.32,1)";
    el.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg) translateZ(0)";
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}

const ICONS = [
  // One bill, unlimited services - stack of servers
  <svg key="stack" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="2" y="3" width="20" height="5" rx="1.5" />
    <rect x="2" y="10" width="20" height="5" rx="1.5" />
    <rect x="2" y="17" width="20" height="5" rx="1.5" />
    <circle cx="19" cy="5.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="19" cy="19.5" r="1" fill="currentColor" stroke="none" />
  </svg>,
  // Zero cost when idle - moon
  <svg key="moon" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>,
  // Sub-10ms cold starts - lightning
  <svg key="bolt" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>,
  // Data stays local - location pin
  <svg key="pin" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
    <circle cx="12" cy="9" r="2.5" />
  </svg>,
  // Open source, zero lock-in - unlock icon
  <svg key="unlock" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </svg>,
  // Works with existing code - code brackets
  <svg key="code" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />
  </svg>,
  // No DevOps / no extra headcount - person with minus
  <svg key="no-devops" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="9" cy="7" r="4" />
    <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
    <line x1="16" y1="11" x2="22" y2="11" />
  </svg>,
];

export function Features() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const f = dict.features;

  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-28">
      <Container>
        {/* Section header */}
        <div className="max-w-2xl">
          <SectionHeading>{f.title}</SectionHeading>
          <p className={`mt-4 text-lg leading-relaxed ${L ? "text-gray-600" : "text-white/75"}`}>{f.subtitle}</p>
        </div>

        {/* Feature cards grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {f.cards.map((card, i) => (
            <TiltCard
              key={i}
              className={`feature-card group rounded-2xl border p-6 transition-colors ${
                L
                  ? "border-gray-200 bg-white shadow-sm hover:border-gray-300 hover:shadow-md"
                  : "border-white/15 bg-black/70 backdrop-blur-sm hover:border-white/25 hover:bg-black/80"
              }`}
            >
              <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
                {ICONS[i]}
              </div>
              <h3 className={`text-base font-semibold ${L ? "text-gray-900" : "text-white"}`}>{card.title}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${L ? "text-gray-500" : "text-white/60"}`}>{card.body}</p>
            </TiltCard>
          ))}
        </div>
        <CtaBanner
          headline="See how much you'd save"
          subtext="Run our interactive calculator — most teams cut their serverless bill by 40–70%."
          accent="green"
          primary={{
            label: "Estimate my bill",
            href: "#pricing",
            onClick: () => trackCta("features", "estimate_bill"),
          }}
          secondary={{
            label: "Talk to the team",
            href: telegramUrl(BOOK_CALL_URL, "cta_features"),
            onClick: () => trackCta("features", "talk_to_team"),
          }}
        />
      </Container>
    </section>
  );
}
