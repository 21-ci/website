import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { CtaBanner } from "../ui/CtaBanner";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { trackCta, telegramUrl } from "../../lib/analytics";
import { BOOK_CALL_URL } from "../../content/links";
import { useReveal } from "../../hooks/useReveal";

const XIcon = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="size-3.5 shrink-0 sm:size-4">
    <path d="M5 5l10 10M15 5L5 15" />
  </svg>
);

const CheckIcon = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5 shrink-0 sm:size-4">
    <path d="M4 10.5l4 4 8-9" />
  </svg>
);

export function Reimagined() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const r = dict.reimagined;
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} id="reimagined" className="s-reveal scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-green">{r.label}</span>
          <SectionHeading className="mt-3">{r.title}</SectionHeading>
          <p className={`mt-4 text-lg leading-relaxed ${L ? "text-gray-600" : "text-white/75"}`}>{r.subtitle}</p>
        </div>

        <div className="mt-12">
          {/* column headers */}
          <div className="mb-3 grid grid-cols-2 gap-3 px-1 sm:gap-4">
            <span className={`text-[11px] font-semibold uppercase tracking-widest sm:text-xs ${L ? "text-red-500/70" : "text-red-400/70"}`}>{r.problemsTitle}</span>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-brand-green sm:text-xs">{r.solutionsTitle}</span>
          </div>

          {/* aligned rows: old serverless (left) → 21 cloud (right) */}
          <div className="space-y-3">
            {r.rows.map((row, i) => (
              <div
                key={i}
                className="grid animate-fade-up grid-cols-2 gap-3 sm:gap-4"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 sm:px-4 ${
                  L ? "border-red-200 bg-red-50/60" : "border-red-500/20 bg-red-500/[0.07]"
                }`}>
                  <span className="text-red-500">{XIcon}</span>
                  <span className={`text-[13px] leading-snug line-through decoration-red-400/40 sm:text-sm ${L ? "text-red-700/90" : "text-red-200/80"}`}>{row.problem}</span>
                </div>

                <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 sm:px-4 ${
                  L ? "border-green-200 bg-green-50/70" : "border-brand-green/25 bg-brand-green/[0.09]"
                }`}>
                  <span className="text-brand-green">{CheckIcon}</span>
                  <span className={`text-[13px] font-medium leading-snug sm:text-sm ${L ? "text-green-800" : "text-brand-green"}`}>{row.solution}</span>
                </div>
              </div>
            ))}
          </div>

          {/* …and even more — bonus perks, all green */}
          {r.bonus?.length > 0 && (
            <div className="mt-8">
              <div className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-widest text-brand-green sm:text-xs">{r.bonusTitle}</div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {r.bonus.map((b, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 rounded-xl border px-3 py-3 sm:px-4 ${
                      L ? "border-green-200 bg-green-50/70" : "border-brand-green/25 bg-brand-green/[0.09]"
                    }`}
                  >
                    <span className="mt-0.5 text-brand-green">{CheckIcon}</span>
                    <span className={`text-[13px] font-medium leading-snug sm:text-sm ${L ? "text-green-800" : "text-brand-green"}`}>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <CtaBanner
          headline="See how much you'd save"
          subtext="Run our interactive calculator — most teams cut their serverless bill by 40–70%."
          accent="green"
          primary={{
            label: "Estimate my bill",
            href: "#pricing",
            onClick: () => trackCta("reimagined", "estimate_bill"),
          }}
          secondary={{
            label: "Talk to the team",
            href: telegramUrl(BOOK_CALL_URL, "cta_reimagined"),
            onClick: () => trackCta("reimagined", "talk_to_team"),
          }}
        />
      </Container>
    </section>
  );
}
