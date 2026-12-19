import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { PricingCalculator } from "../ui/PricingCalculator";
import { useLocale } from "../../context/LocaleContext";
import { pricingConfig } from "../../content/pricing";
import { interpolate } from "../../i18n";
import { GITHUB_URL } from "../../content/links";
import { trackCta } from "../../lib/analytics";
import { useReveal } from "../../hooks/useReveal";

function fmtFreeTier(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

export function Pricing() {
  const locale = useLocale();
  const ref = useReveal<HTMLElement>();
  const p = locale.dict.pricing;

  return (
    <section ref={ref} id="pricing" className="s-reveal scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading>{p.title}</SectionHeading>

          {/* Region toggle */}
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 text-sm text-white/50">{p.regionLabel}</span>
            <div className="region-toggle inline-flex max-w-full overflow-x-auto rounded-full border border-white/15 bg-black/25 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {pricingConfig.regions.map((r) => {
                const active = locale.region === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => locale.setRegion(r.id)}
                    className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                      active
                        ? "region-active bg-white text-ink font-medium"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    <span>{r.flag}</span>
                    {locale.dict.regions[r.id]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm text-white/45">{p.currencyNote}</p>

        {/* Free tier callout */}
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-brand-green/25 bg-brand-green/[0.05] px-5 py-3.5">
          <span className="inline-block size-2 shrink-0 rounded-full bg-brand-green" />
          <p className="text-sm text-white/80">
            <span className="font-medium text-brand-green">Free tier:</span>
            {" "}first {fmtFreeTier(pricingConfig.freeTier.requests)} requests
            {" "}+ {fmtFreeTier(pricingConfig.freeTier.computeGbS)} GB·s compute per month — always free, no credit card.
          </p>
        </div>

        {/* Per-resource price table */}
        <div className="dark-panel mt-5 overflow-hidden rounded-2xl border border-white/15 bg-black/70 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs font-medium uppercase tracking-wider text-white/45">
            <span>{p.unitColumn}</span>
            <span>{interpolate(p.priceColumn, { region: locale.dict.regions[locale.region] })}</span>
          </div>
          {(["low-load", "high-load", undefined] as const).map((tier) => {
            const tierResources = pricingConfig.resources.filter((r) => r.tier === tier);
            if (!tierResources.length) return null;
            const tierLabel = tier === "low-load" ? p.tierLowLoad : tier === "high-load" ? p.tierHighLoad : undefined;
            return (
              <div key={tier ?? "other"}>
                {tierLabel && (
                  <div className="border-b border-white/8 bg-white/[0.03] px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white/35">
                    {tierLabel}
                  </div>
                )}
                {tierResources.map((res) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between px-5 py-3 text-sm odd:bg-white/[0.02]"
                  >
                    <span className="text-white/80">{res.unit}</span>
                    <span className="font-mono text-brand-green">
                      {locale.price(res.priceUsd[locale.region])}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Enterprise note */}
        <p className="mt-3 text-xs text-white/35">
          Need dedicated hardware, custom SLA, or on-prem?{" "}
          <a href="#contacts" className="text-white/55 underline-offset-4 hover:underline">
            Talk to us →
          </a>
        </p>

        {/* Lock-in CTA */}
        <div className="mt-8 rounded-2xl border border-brand-green/20 bg-brand-green/[0.05] px-6 py-5 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-white">Like what you see? Lock in these rates.</p>
            <p className="mt-1 text-xs text-white/50">Early access — current pricing is guaranteed for your first year.</p>
          </div>
          <div className="mt-4 flex shrink-0 gap-3 sm:mt-0 sm:ml-6">
            <a
              href="#waitlist"
              onClick={() => trackCta("pricing", "join_waitlist")}
              className="inline-flex items-center rounded-md border border-brand-green/40 bg-brand-green/[0.08] px-4 py-2 font-mono text-sm text-brand-green transition-all hover:border-brand-green/70 hover:bg-brand-green/[0.14]"
            >
              [ join waitlist ]
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackCta("pricing", "github")}
              className="inline-flex items-center rounded-md border border-white/10 px-4 py-2 font-mono text-sm text-white/50 transition-colors hover:border-white/20 hover:text-white/80"
            >
              github →
            </a>
          </div>
        </div>

        {/* Interactive cost calculator */}
        <div className="mt-10">
          <p className="mb-4 text-xs font-medium uppercase tracking-wider text-white/40">estimate your bill</p>
          <PricingCalculator />
        </div>
      </Container>
    </section>
  );
}
