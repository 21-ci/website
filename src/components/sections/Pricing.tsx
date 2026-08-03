import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { PricingCard } from "../ui/PricingCard";
import { PricingCalculator } from "../ui/PricingCalculator";
import { CtaBanner } from "../ui/CtaBanner";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { pricingConfig, resourcePrice, type PricingTier } from "../../content/pricing";
import { interpolate } from "../../i18n";
import { BOOK_CALL_URL, GITHUB_URL } from "../../content/links";
import { trackCta, trackContact, telegramUrl } from "../../lib/analytics";
import { useReveal } from "../../hooks/useReveal";

function fmtFreeTier(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

export function Pricing() {
  const locale = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const ref = useReveal<HTMLElement>();
  const p = locale.dict.pricing;

  const tierName = {
    free: p.tiers.free,
    payg: p.tiers.payg,
    enterprise: p.tiers.enterprise,
  };

  function tierPrice(tier: PricingTier): { price: string; period: string } {
    if (tier.kind === "fixed") return { price: locale.price(tier.amountUsd), period: p.perMonth };
    if (tier.kind === "prepay") return { price: `$${tier.amountUsd}`, period: " one-time" };
    if (tier.kind === "from") {
      const unit = resourcePrice(tier.fromResource, locale.region);
      return { price: interpolate(p.perUnitFrom, { price: locale.price(unit) }), period: "" };
    }
    return { price: p.custom, period: "" };
  }

  const mainTiers = pricingConfig.tiers;

  return (
    <section ref={ref} id="pricing" className="s-reveal scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading>{p.title}</SectionHeading>

          {/* Region toggle */}
          <div className="flex min-w-0 items-center gap-3">
            <span className={`shrink-0 text-sm ${L ? "text-gray-500" : "text-white/50"}`}>{p.regionLabel}</span>
            <div
              className={`region-toggle inline-flex max-w-full overflow-x-auto rounded-full border p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${L ? "border-gray-200 bg-gray-100" : "border-white/15 bg-black/25"}`}
            >
              {pricingConfig.regions.map((r) => {
                const active = locale.region === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => locale.setRegion(r.id)}
                    className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                      active
                        ? L ? "bg-white shadow-sm border border-gray-200 text-gray-900 font-medium" : "region-active bg-white text-ink font-medium"
                        : L ? "text-gray-500 hover:text-gray-900" : "text-white/70 hover:text-white"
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

        <p className={`mt-3 text-sm ${L ? "text-gray-400" : "text-white/45"}`}>{p.currencyNote}</p>

        {/* Per-resource price table */}
        <div className={`mt-8 overflow-hidden rounded-2xl border ${L ? "border-gray-200 bg-white shadow-sm" : "dark-panel border-white/15 bg-black/70 backdrop-blur-sm"}`}>
          <div className={`flex items-center justify-between border-b px-5 py-3 text-xs font-medium uppercase tracking-wider ${L ? "border-gray-100 text-gray-400" : "border-white/10 text-white/45"}`}>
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
                  <div className={`px-5 py-2 text-xs font-semibold uppercase tracking-widest ${L ? "bg-gray-50 text-gray-400 border-b border-gray-100" : "bg-white/[0.03] text-white/35 border-b border-white/8"}`}>
                    {tierLabel}
                  </div>
                )}
                {tierResources.map((res) => (
                  <div
                    key={res.id}
                    className={`flex items-center justify-between px-5 py-3 text-sm ${L ? "odd:bg-gray-50" : "odd:bg-white/[0.02]"}`}
                  >
                    <span className={L ? "text-gray-700" : "text-white/80"}>{res.unit}</span>
                    <span className="font-mono text-brand-green">
                      {locale.price(res.priceUsd[locale.region])}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Main tier cards: Free · PAYG · Enterprise */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {mainTiers.map((tier) => {
            const t = tierName[tier.id];
            const { price, period } = tierPrice(tier);
            const features = tier.id === "free"
              ? t.features.map((f) =>
                  interpolate(f, {
                    requests: fmtFreeTier(pricingConfig.freeTier.requests),
                    compute: fmtFreeTier(pricingConfig.freeTier.computeGbS),
                  })
                )
              : t.features;
            return (
              <PricingCard
                key={tier.id}
                name={t.name}
                price={price}
                period={period}
                tagline={t.tagline}
                features={features}
                cta={t.cta}
                featured={tier.featured}
                onCta={() => {
                  trackCta("pricing", `tier_cta_${tier.id}`);
                  trackContact(`pricing_tier_${tier.id}`);
                  window.open(telegramUrl(BOOK_CALL_URL, `cta_tier_${tier.id}`), "_blank", "noreferrer");
                }}
              />
            );
          })}
        </div>

        <CtaBanner
          headline="Like what you see? Lock in these rates."
          subtext="We're in early access — current pricing is guaranteed for your first year."
          accent="green"
          primary={{
            label: "Book a Call",
            href: telegramUrl(BOOK_CALL_URL, "cta_pricing"),
            onClick: () => { trackCta("pricing", "book_call"); trackContact("pricing_book_call"); },
          }}
          secondary={{
            label: "GitHub",
            href: GITHUB_URL,
            onClick: () => trackCta("pricing", "github"),
          }}
        />

        {/* Interactive cost calculator */}
        <div className="mt-10">
          <p className={`mb-4 text-xs font-medium uppercase tracking-wider ${L ? "text-gray-400" : "text-white/40"}`}>estimate your bill</p>
          <PricingCalculator />
        </div>
      </Container>
    </section>
  );
}
