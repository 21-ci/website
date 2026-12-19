import { useLocation, useNavigate } from "react-router-dom";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
    title: "21 Cloud — Cloud Infrastructure for Central Asia and Beyond",
    description: "Cloud infrastructure for Uzbekistan, Kazakhstan and Frankfurt: serverless functions, containers and managed services on a platform you can run yourself. Pay for what runs, with no vendor lock-in.",
  },
  ru: {
    title: "21 Cloud — облачная инфраструктура для Центральной Азии",
    description: "Облачная инфраструктура в Узбекистане, Казахстане и Франкфурте: serverless-функции, контейнеры и управляемые сервисы на платформе, которую можно развернуть самостоятельно. Без vendor lock-in.",
  },
  uz: {
    title: "21 Cloud — Markaziy Osiyo uchun bulutli infratuzilma",
    description: "O'zbekiston, Qozog'iston va Frankfurtdagi bulutli infratuzilma: serverless funksiyalar, konteynerlar va boshqariladigan xizmatlar. Vendor lock-in yo'q.",
  },
  kz: {
    title: "21 Cloud — Орталық Азияға арналған бұлттық инфрақұрылым",
    description: "Өзбекстан, Қазақстан және Франкфурттағы бұлттық инфрақұрылым: serverless функциялар, контейнерлер және басқарылатын қызметтер. Vendor lock-in жоқ.",
  },
  de: {
    title: "21 Cloud — Cloud-Infrastruktur für Zentralasien",
    description: "Cloud-Infrastruktur in Usbekistan, Kasachstan und Frankfurt: Serverless-Funktionen, Container und Managed Services. Kein Vendor-Lock-in.",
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

/** Split a pathname into its (optional) locale prefix and the page path below it. */
function splitPath(pathname: string): { prefix: LanguageCode | null; rest: string } {
  const segs = pathname.split("/").filter(Boolean);
  const prefix = segs.length && LANG_CODES.includes(segs[0] as LanguageCode) ? (segs[0] as LanguageCode) : null;
  return { prefix, rest: (prefix ? segs.slice(1) : segs).join("/") };
}

/** Canonical URL path of a page in a language: EN unprefixed, others /<lang>/<page>. */
function localizedPath(lang: LanguageCode, rest: string): string {
  if (lang === "en") return `/${rest}`;
  return rest ? `/${lang}/${rest}` : `/${lang}/`;
}

/** Pages with translated content; every other page is English-only. */
const LOCALIZED_PAGES = new Set([""]);
const KNOWN_PAGES = new Set([
  "", "runtime", "console", "self-hosting", "providers", "embedded", "edge", "cloud", "pricing", "security", "docs",
  "playground", "ai", "download", "benchmarks", "blog", "changelog", "roadmap", "about", "contact", "legal", "status",
  "templates", "legal/tos", "demo-admin",
]);

function isKnownPage(rest: string): boolean {
  if (KNOWN_PAGES.has(rest)) return true;
  return /^(blog|templates)\/[^/]+$/.test(rest);
}

function updateSEOHead(pageLang: LanguageCode, rest: string) {
  // English-only pages canonicalize to the unprefixed EN URL whatever the UI language.
  const lang: LanguageCode = LOCALIZED_PAGES.has(rest) ? pageLang : "en";
  const { title, description } = SEO_META[lang];
  const url = `${SITE_ORIGIN}${localizedPath(lang, rest)}`;
  document.title = title;
  setMeta("description", description);
  setMeta("og:title", title, true);
  setMeta("og:description", description, true);
  setMeta("og:url", url, true);
  setMeta("twitter:title", title, true);
  setMeta("twitter:description", description, true);

  if (rest === "demo-admin" || !isKnownPage(rest)) setMeta("robots", "noindex, nofollow");
  else document.querySelector('meta[name="robots"]')?.remove();

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = url;

  const hreflangMap: Record<LanguageCode, string> = { en: "en", ru: "ru", uz: "uz", kz: "kk", de: "de" };
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  const alternates = LOCALIZED_PAGES.has(rest) ? LANG_CODES : (["en"] as LanguageCode[]);
  alternates.forEach((l) => {
    const link = document.createElement("link");
    link.rel = "alternate";
    link.setAttribute("hreflang", hreflangMap[l]);
    link.href = `${SITE_ORIGIN}${localizedPath(l, rest)}`;
    document.head.appendChild(link);
  });
  const xdef = document.createElement("link");
  xdef.rel = "alternate";
  xdef.setAttribute("hreflang", "x-default");
  xdef.href = `${SITE_ORIGIN}${localizedPath("en", rest)}`;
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
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    loadRates().then(setRates);
  }, []);

  // Back/forward into a different language prefix switches the language.
  useEffect(() => {
    const { prefix } = splitPath(location.pathname);
    if (!prefix) return;
    setState((s) => {
      if (s.language === prefix) return s;
      const c = COUNTRIES.find((x) => x.code === LANG_TO_COUNTRY[prefix])!;
      return { ...s, language: prefix, country: c.code, currency: c.defaultCurrency, region: c.defaultRegion };
    });
  }, [location.pathname]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
    document.documentElement.lang = state.language;
  }, [state]);

  // Language changes rewrite the URL of the current page (prefixed or not),
  // keeping its path, query and hash. A bare unprefixed load keeps its URL.
  const langRef = useRef(state.language);
  useEffect(() => {
    if (langRef.current === state.language) return;
    langRef.current = state.language;
    const { pathname, search, hash } = location;
    const { rest } = splitPath(pathname);
    const trailing = rest && pathname.endsWith("/") ? "/" : "";
    const next = `${localizedPath(state.language, rest)}${trailing}`;
    if (next !== pathname) navigate(`${next}${search}${hash}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.language]);

  // Head metadata tracks both the language and SPA navigation.
  useEffect(() => {
    updateSEOHead(state.language, splitPath(location.pathname).rest);
  }, [state.language, location.pathname]);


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
