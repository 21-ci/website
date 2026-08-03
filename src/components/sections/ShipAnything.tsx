import { useLayoutEffect, useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { LanguageGrid } from "../ui/LanguageGrid";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import logoInfra from "../../assets/logos/logo-infra.svg";

// Discover language icons and framework icons separately so we can layer them.
const iconModules = import.meta.glob("../../assets/languages/*/icon.svg", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const frameworkModules = import.meta.glob(
  "../../assets/languages/*/frameworks/*.svg",
  { query: "?url", import: "default", eager: true }
) as Record<string, string>;

const LANGUAGE_ICONS: string[] = Object.values(iconModules);
const FRAMEWORK_ICONS: string[] = Object.values(frameworkModules);

const LANGS_PER_RING = 8;
const FRAMEWORKS_PER_RING = 12;
const ICON_HALF = 30;     // half the icon box, kept inside the outer edge

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

interface Ring {
  icons: string[];
  kind: "lang" | "framework";
  duration: number;
  reverse: boolean;
}

// Languages fill the inner rings; frameworks continue outward.
function buildRings(): Ring[] {
  const langRings = chunk(LANGUAGE_ICONS, LANGS_PER_RING).map((icons) => ({ icons, kind: "lang" as const }));
  const fwRings = chunk(FRAMEWORK_ICONS, FRAMEWORKS_PER_RING).map((icons) => ({ icons, kind: "framework" as const }));
  return [...langRings, ...fwRings].map((ring, i) => ({
    ...ring,
    duration: 55 + i * 12,
    reverse: i % 2 === 1,
  }));
}

const RINGS = buildRings();

function OrbitRing({ ring, radius, light }: { ring: Ring; radius: number; light: boolean }) {
  if (ring.icons.length === 0 || radius <= 0) return null;
  const spin = ring.reverse ? "orbit-rotate-rev" : "orbit-rotate";
  const counterSpin = ring.reverse ? "orbit-rotate" : "orbit-rotate-rev";
  const isFramework = ring.kind === "framework";
  const box = isFramework ? "size-11 sm:size-12" : "size-12 sm:size-14";
  const img = isFramework ? "size-6 sm:size-7" : "size-7 sm:size-8";

  return (
    <div
      className="absolute inset-0"
      style={{ animation: `${spin} ${ring.duration}s linear infinite`, transformOrigin: "50% 50%" }}
    >
      {/* faint concentric guide */}
      <div
        className={`absolute rounded-full border ${light ? "border-gray-200" : "border-white/10"}`}
        style={{
          width: radius * 2,
          height: radius * 2,
          left: `calc(50% - ${radius}px)`,
          top: `calc(50% - ${radius}px)`,
        }}
      />
      {ring.icons.map((src, i) => {
        const angle = (360 / ring.icons.length) * i;
        return (
          // 1) place a point on the ring, then un-rotate so local axes stay upright
          <div
            key={i}
            className="absolute left-1/2 top-1/2"
            style={{ transform: `rotate(${angle}deg) translateY(-${radius}px) rotate(${-angle}deg)` }}
          >
            {/* 2) centre the box on the point (static) */}
            <div className="-translate-x-1/2 -translate-y-1/2">
              {/* 3) counter-spin cancels the ring rotation → icon stays upright, no drift */}
              <div style={{ animation: `${counterSpin} ${ring.duration}s linear infinite`, transformOrigin: "50% 50%" }}>
                <div
                  className={`flex items-center justify-center rounded-xl border shadow-sm ${box} ${
                    light ? "border-gray-200 bg-white" : "border-white/15 bg-white/[0.06] backdrop-blur-sm"
                  }`}
                >
                  <img src={src} alt="" aria-hidden className={`object-contain ${img}`} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ShipAnything() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const s = dict.shipAnything;
  const revealRef = useReveal<HTMLElement>();

  // Measure the orbit box so the outermost ring spans the full page width.
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Measure synchronously on mount so the first paint already has the rings.
    setSize(el.offsetWidth);
    const ro = new ResizeObserver(([entry]) => setSize(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const maxRadius = size / 2 - ICON_HALF;
  const n = RINGS.length;
  // Innermost ring: comfortably clear of the centre logo, but never more than
  // ~60% of the way out, so multiple rings stay evenly balanced.
  const innerRadius = Math.min(Math.max(maxRadius * 0.5, 128), maxRadius * 0.62);
  const radiusFor = (i: number) => {
    if (maxRadius <= 0) return 0;
    if (n <= 1) return maxRadius;
    // spread rings evenly from innerRadius out to the page-width edge
    return innerRadius + ((maxRadius - innerRadius) * i) / (n - 1);
  };

  return (
    <section ref={revealRef} id="ship-anything" className="s-reveal scroll-mt-24 overflow-hidden py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-green">{s.label}</span>
          <SectionHeading className="mt-3">{s.title}</SectionHeading>
          <p className={`mt-4 text-lg leading-relaxed ${L ? "text-gray-600" : "text-white/75"}`}>{s.subtitle}</p>
        </div>
      </Container>

      {/* Orbit — mobile/tablet only, with breathing room */}
      <div ref={ref} className="relative mx-4 mt-14 aspect-square sm:mx-10 lg:hidden">
        {size > 0 && RINGS.map((ring, i) => (
          <OrbitRing key={i} ring={ring} radius={radiusFor(i)} light={L} />
        ))}

        {/* Center: 21 Cloud */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            className={`flex size-24 items-center justify-center rounded-3xl border shadow-glow-green sm:size-28 ${
              L ? "border-brand-green/30 bg-white" : "border-brand-green/30 bg-black/60 backdrop-blur-sm"
            }`}
          >
            <img
              src={logoInfra}
              alt="21 Cloud"
              className="size-12 object-contain sm:size-14"
              style={L ? { filter: "brightness(0) saturate(100%) invert(36%) sepia(74%) saturate(500%) hue-rotate(185deg) brightness(95%)" } : undefined}
            />
          </div>
        </div>
      </div>

      <Container>
        <p className={`mt-6 text-center text-sm ${L ? "text-gray-500" : "text-white/50"}`}>{s.note}</p>
      </Container>

      {/* Desktop: language + framework grid */}
      <div className="hidden lg:block">
        <Container>
          <LanguageGrid />
        </Container>
      </div>
    </section>
  );
}
