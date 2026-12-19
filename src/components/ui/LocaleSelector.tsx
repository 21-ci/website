import { useEffect, useRef, useState } from "react";
import { useLocale, COUNTRIES, CURRENCIES } from "../../context/LocaleContext";
import { LANGUAGES } from "../../i18n";
import type { CurrencyCode } from "../../lib/currency";
import type { LanguageCode } from "../../i18n";

interface OptionRowProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

function OptionRow<T extends string>({ label, options, value, onChange }: OptionRowProps<T>) {
  return (
    <div className="px-3 py-2.5">
      <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-white/45 [html[data-theme=light]_&]:text-[#141412]/55">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
              value === o.value
                ? "bg-white [html[data-theme=light]_&]:bg-[#141412] text-ink [html[data-theme=light]_&]:text-white font-medium"
                : "bg-white/5 [html[data-theme=light]_&]:bg-[#141412]/[0.08] text-white/80 [html[data-theme=light]_&]:text-[#141412]/75 hover:bg-white/12 [html[data-theme=light]_&]:hover:bg-[#141412]/[0.08]"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LocaleSelector() {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeCountry = COUNTRIES.find((c) => c.code === locale.country)!;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="locale-trigger flex items-center gap-1.5 rounded-full border border-white/15 [html[data-theme=light]_&]:border-[#141412]/[0.14] bg-white/5 [html[data-theme=light]_&]:bg-[#141412]/[0.08] px-2.5 py-1.5 text-xs text-white/85 [html[data-theme=light]_&]:text-[#141412]/85 transition-colors hover:border-white/30 [html[data-theme=light]_&]:hover:border-[#141412]/30 hover:bg-white/10 [html[data-theme=light]_&]:hover:bg-[#141412]/[0.08]"
      >
        <span className="text-sm leading-none">{activeCountry.flag}</span>
        <span className="font-medium uppercase tracking-wide">{locale.language}</span>
      </button>

      {open && (
        <div className="locale-dropdown absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-white/12 [html[data-theme=light]_&]:border-[#141412]/[0.14] bg-ink-soft/95 [html[data-theme=light]_&]:bg-[#fbfaf6] shadow-2xl backdrop-blur-xl">
          {/* Country row - shows flag + name + language for each option */}
          <div className="px-3 py-2.5">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-white/45 [html[data-theme=light]_&]:text-[#141412]/55">
              {locale.dict.selector.country}
            </p>
            <div className="flex flex-col gap-1">
              {COUNTRIES.map((c) => {
                const langLabel = LANGUAGES.find((l) => l.code === c.defaultLanguage)?.label ?? c.defaultLanguage;
                const active = locale.country === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => locale.setCountry(c.code)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                      active ? "bg-white/10 [html[data-theme=light]_&]:bg-[#141412]/[0.08]" : "hover:bg-white/5 [html[data-theme=light]_&]:hover:bg-[#141412]/[0.08]"
                    }`}
                  >
                    <span className="text-xl leading-none">{c.flag}</span>
                    <span className="flex-1">
                      <span className={`block text-sm ${active ? "font-medium text-white [html[data-theme=light]_&]:text-[#141412]" : "text-white/80 [html[data-theme=light]_&]:text-[#141412]/75"}`}>{c.labelKey}</span>
                      <span className="block text-[11px] text-white/40 [html[data-theme=light]_&]:text-[#141412]/55">{langLabel}</span>
                    </span>
                    {active && (
                      <svg viewBox="0 0 16 16" className="size-4 text-brand-green shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M3 8l4 4 6-7" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="h-px bg-white/8 [html[data-theme=light]_&]:bg-[#141412]/[0.08]" />
          <OptionRow<LanguageCode>
            label={locale.dict.selector.language}
            value={locale.language}
            onChange={locale.setLanguage}
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
          />
          <div className="h-px bg-white/8 [html[data-theme=light]_&]:bg-[#141412]/[0.08]" />
          <OptionRow<CurrencyCode>
            label={locale.dict.selector.currency}
            value={locale.currency}
            onChange={locale.setCurrency}
            options={(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => ({
              value: c,
              label: `${CURRENCIES[c].code} ${CURRENCIES[c].symbol}`,
            }))}
          />
        </div>
      )}
    </div>
  );
}
