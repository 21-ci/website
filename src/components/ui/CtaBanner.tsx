import type { ReactNode } from "react";
import { useTheme } from "../../context/ThemeContext";

interface CtaAction {
  label: ReactNode;
  href: string;
  onClick?: () => void;
  variant?: "primary" | "outline";
}

interface CtaBannerProps {
  headline: string;
  subtext?: string;
  primary: CtaAction;
  secondary?: CtaAction;
  accent?: "green" | "blue";
  className?: string;
}

const accentStyles = {
  green: {
    border: "border-brand-green/20",
    glow: "shadow-[0_0_60px_-12px_rgba(74,196,79,0.18)]",
    dot: "bg-brand-green",
    dotGlow: "shadow-glow-green",
  },
  blue: {
    border: "border-brand-blue/20",
    glow: "shadow-[0_0_60px_-12px_rgba(12,140,233,0.18)]",
    dot: "bg-brand-blue",
    dotGlow: "shadow-glow-blue",
  },
};

export function CtaBanner({
  headline,
  subtext,
  primary,
  secondary,
  accent = "green",
  className = "",
}: CtaBannerProps) {
  const { theme } = useTheme();
  const L = theme === "light";
  const s = accentStyles[accent];

  return (
    <div
      className={`cta-banner mt-10 flex flex-col gap-5 rounded-3xl border ${s.border} ${
        L ? "bg-gray-50" : "bg-black/30 backdrop-blur-sm"
      } p-7 ${s.glow} sm:flex-row sm:items-center sm:justify-between sm:p-8 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className={`mt-1.5 inline-block size-2 shrink-0 rounded-full ${s.dot} ${s.dotGlow}`} />
        <div>
          <p className={`cta-headline text-lg font-semibold ${L ? "text-gray-900" : "text-white"}`}>{headline}</p>
          {subtext && <p className={`mt-1 max-w-md text-sm ${L ? "text-gray-500" : "text-white/60"}`}>{subtext}</p>}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-3">
        <a
          href={primary.href}
          target="_blank"
          rel="noreferrer"
          onClick={primary.onClick}
          className={`btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all active:scale-[0.97] ${
            L
              ? "bg-gray-900 text-white hover:bg-gray-700 hover:shadow-glow-blue"
              : "bg-white text-ink hover:bg-mist hover:shadow-glow-blue"
          }`}
        >
          {primary.label}
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>

        {secondary && (
          <a
            href={secondary.href}
            target="_blank"
            rel="noreferrer"
            onClick={secondary.onClick}
            className={`btn-outline inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-all active:scale-[0.97] ${
              L
                ? "border-gray-300 text-gray-700 hover:border-gray-500 hover:bg-gray-100"
                : "border-white/25 text-white hover:border-white/50 hover:bg-white/5"
            }`}
          >
            {secondary.label}
          </a>
        )}
      </div>
    </div>
  );
}
