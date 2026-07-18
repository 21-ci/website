import { useTheme } from "../../context/ThemeContext";
import { Button } from "./Button";

interface PricingCardProps {
  name: string;
  price: string;
  period: string;
  tagline: string;
  features: string[];
  cta: string;
  featured?: boolean;
  onCta?: () => void;
}

export function PricingCard({
  name,
  price,
  period,
  tagline,
  features,
  cta,
  featured = false,
  onCta,
}: PricingCardProps) {
  const { theme } = useTheme();
  const L = theme === "light";

  return (
    <div
      className={`pricing-card group relative flex h-full flex-col rounded-3xl border p-7 sm:p-8 transition-all duration-300 ${
        featured
          ? L
            ? "border-brand-green/30 bg-brand-green/5 shadow-[0_0_40px_-8px_rgba(74,196,79,0.15)] lg:scale-[1.04]"
            : "border-white/40 bg-white/10 shadow-glow-blue lg:scale-[1.04]"
          : L
            ? "border-gray-200 bg-white shadow-sm hover:border-gray-300 hover:shadow-md"
            : "border-white/15 bg-black/70 backdrop-blur-sm hover:border-white/30 hover:bg-black/80"
      }`}
      data-featured={featured ? "true" : undefined}
    >
      <h3 className={`text-sm font-medium uppercase tracking-widest ${L ? "text-gray-500" : "text-white/70"}`}>{name}</h3>
      <div className="mt-3 flex items-baseline gap-1">
        <span className={`text-4xl font-bold ${L ? "text-gray-900" : "text-white"}`}>{price}</span>
        <span className={`text-sm ${L ? "text-gray-500" : "text-white/60"}`}>{period}</span>
      </div>
      <p className={`mt-1 text-sm ${L ? "text-gray-500" : "text-white/60"}`}>{tagline}</p>
      <ul className="mt-6 flex-1 space-y-3">
        {features.map((f) => (
          <li key={f} className={`flex items-start gap-2.5 text-sm ${L ? "text-gray-700" : "text-white/85"}`}>
            <svg
              className={`mt-0.5 size-4 shrink-0 ${L ? "text-brand-green" : "text-white"}`}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden
            >
              <path
                d="M3 8.5L6.5 12L13 4.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {f}
          </li>
        ))}
      </ul>
      <Button
        variant={featured ? "primary" : "outline"}
        className="mt-8 w-full"
        onClick={onCta}
      >
        {cta}
      </Button>
    </div>
  );
}
