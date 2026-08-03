import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DICTS, type Dict, type LanguageCode } from "../i18n";
import {
  CURRENCIES,
  convertFromUsd,
  formatMoney,
  loadRates,
  type CurrencyCode,
  type Rates,
} from "../lib/currency";
import type { RegionId } from "../content/pricing";

export type CountryCode = "UZ" | "KZ" | "DE" | "INT";

export interface CountryOption {
  code: CountryCode;
  labelKey: string;
  flag: string;
  defaultLanguage: LanguageCode;
  defaultCurrency: CurrencyCode;
  /** Which pricing region this country maps to. */
  defaultRegion: RegionId;
}

export const COUNTRIES: CountryOption[] = [
  { code: "UZ",  labelKey: "Uzbekistan",   flag: "🇺🇿", defaultLanguage: "uz", defaultCurrency: "UZS", defaultRegion: "tashkent" },
  { code: "KZ",  labelKey: "Kazakhstan",   flag: "🇰🇿", defaultLanguage: "ru", defaultCurrency: "KZT", defaultRegion: "almaty"   },
  { code: "DE",  labelKey: "Germany",      flag: "🇩🇪", defaultLanguage: "de", defaultCurrency: "EUR", defaultRegion: "frankfurt" },
  { code: "INT", labelKey: "International",flag: "🌍", defaultLanguage: "en", defaultCurrency: "USD", defaultRegion: "tashkent" },
];

interface LocaleState {
  country: CountryCode;
  language: LanguageCode;
  currency: CurrencyCode;
  region: RegionId;
}

interface LocaleContextValue extends LocaleState {
  dict: Dict;
  rates: Rates;
  /** Convert a USD amount into the active currency and format it. */
  price: (usd: number) => string;
  setCountry: (code: CountryCode) => void;
  setLanguage: (code: LanguageCode) => void;
  setCurrency: (code: CurrencyCode) => void;
  setRegion: (id: RegionId) => void;
}

const STORAGE_KEY = "21cloud:locale";
const FALLBACK_RATES: Rates = { USD: 1, UZS: 12076, KZT: 465, EUR: 0.92 };

const LocaleContext = createContext<LocaleContextValue | null>(null);

const LANG_CODES: LanguageCode[] = ["en", "ru", "uz", "kz", "de"];

const LANG_TO_COUNTRY: Record<LanguageCode, CountryCode> = {
  en: "INT",
  ru: "KZ",
  uz: "UZ",
  kz: "KZ",
  de: "DE",
};

// URL format: /:lang/  e.g. /ru/ or /uz/
function parsePathLocale(): Partial<LocaleState> | null {
  try {
    const segments = window.location.pathname.split("/").filter(Boolean);
    const lang = segments[0] as LanguageCode;
    if (!LANG_CODES.includes(lang)) return null;
    const country = LANG_TO_COUNTRY[lang];
    const c = COUNTRIES.find((x) => x.code === country)!;
    return { language: lang, country, currency: c.defaultCurrency, region: c.defaultRegion };
  } catch {
    return null;
  }
}

const SITE_ORIGIN = "https://21cloud.uz";

const SEO_META: Record<LanguageCode, { title: string; description: string }> = {
  en: {
    title: "21 Cloud — Cheap Serverless Hosting in Central Asia",
    description: "Pay-as-you-go serverless and container hosting in Uzbekistan & Kazakhstan. Sub-10ms cold starts, 70% cheaper than AWS Lambda. No idle fees, no vendor lock-in.",
  },
  ru: {
    title: "21 Cloud — Дешёвый Serverless-хостинг в Центральной Азии",
    description: "Serverless и контейнерный хостинг в Узбекистане и Казахстане. Оплата только за реальное время выполнения — до 70% дешевле AWS Lambda. Без idle-платежей.",
  },
  uz: {
    title: "21 Cloud — O'zbekistonda Arzon Serverless Hosting",
    description: "O'zbekiston va Qozog'istonda serverless va konteyner hosting. Faqat ishlagan vaqt uchun to'lang — AWS Lambda'dan 70% arzon. Idle to'lovlarsiz.",
  },
  kz: {
    title: "21 Cloud — Қазақстанда Арзан Serverless Хостинг",
    description: "Өзбекстан мен Қазақстанда serverless және контейнер хостинг. Тек жұмыс істеген уақыт үшін төлеңіз — AWS Lambda-дан 70% арзан.",
  },
  de: {
    title: "21 Cloud — Günstiges Serverless-Hosting in Zentralasien",
    description: "Pay-as-you-go Serverless- und Container-Hosting in Usbekistan und Kasachstan. Bis zu 70% günstiger als AWS Lambda. Keine Leerlaufgebühren, kein Vendor-Lock-in.",
  },
};

function setMeta(name: string, content: string, prop = false) {
  const attr = prop ? "property" : "name";
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function updateSEOHead(lang: LanguageCode) {
  const { title, description } = SEO_META[lang];
  document.title = title;
  setMeta("description", description);
  setMeta("og:title", title, true);
  setMeta("og:description", description, true);
  setMeta("og:url", `${SITE_ORIGIN}/${lang}/`, true);
  setMeta("twitter:title", title, true);
  setMeta("twitter:description", description, true);

  // canonical
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = `${SITE_ORIGIN}/${lang}/`;

  // hreflang alternates
  const langs: LanguageCode[] = ["en", "ru", "uz", "kz", "de"];
  const hreflangMap: Record<LanguageCode, string> = { en: "en", ru: "ru", uz: "uz", kz: "kk", de: "de" };
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  langs.forEach((l) => {
    const link = document.createElement("link");
    link.rel = "alternate";
    link.setAttribute("hreflang", hreflangMap[l]);
    link.href = `${SITE_ORIGIN}/${l}/`;
    document.head.appendChild(link);
  });
  // x-default
  const xdef = document.createElement("link");
  xdef.rel = "alternate";
  xdef.setAttribute("hreflang", "x-default");
  xdef.href = `${SITE_ORIGIN}/en/`;
  document.head.appendChild(xdef);
}

function loadInitial(): LocaleState {
  const base: LocaleState = { country: "UZ", language: "en", currency: "UZS", region: "tashkent" };
  // Path segment takes priority over localStorage
  const fromUrl = parsePathLocale();
  if (fromUrl) return { ...base, ...fromUrl };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...base, ...(JSON.parse(raw) as Partial<LocaleState>) };
  } catch {
    /* ignore */
  }
  return base;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LocaleState>(loadInitial);
  const [rates, setRates] = useState<Rates>(FALLBACK_RATES);

  useEffect(() => {
    loadRates().then(setRates);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
    document.documentElement.lang = state.language;
    // Sync language into URL path as /:lang/ (skip for /legal/* pages)
    if (!window.location.pathname.startsWith("/legal")) {
      window.history.replaceState(null, "", `/${state.language}/${window.location.search}${window.location.hash}`);
    }
    // Update canonical + hreflang links dynamically
    updateSEOHead(state.language);
  }, [state]);

  const value = useMemo<LocaleContextValue>(() => {
    const dict = DICTS[state.language];
    return {
      ...state,
      dict,
      rates,
      price: (usd: number) => formatMoney(convertFromUsd(usd, state.currency, rates), state.currency),
      // Choosing a country presets language + currency + region, but each
      // remains independently overridable afterwards.
      setCountry: (code) =>
        setState((s) => {
          const c = COUNTRIES.find((x) => x.code === code)!;
          return {
            ...s,
            country: code,
            language: c.defaultLanguage,
            currency: c.defaultCurrency,
            region: c.defaultRegion,
          };
        }),
      setLanguage: (language) => setState((s) => ({ ...s, language })),
      setCurrency: (currency) => setState((s) => ({ ...s, currency })),
      setRegion: (region) => setState((s) => ({ ...s, region })),
    };
  }, [state, rates]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

export { CURRENCIES };
export type { CurrencyCode };
