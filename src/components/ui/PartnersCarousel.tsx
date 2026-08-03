import { useTheme } from "../../context/ThemeContext";
import { useLocale } from "../../context/LocaleContext";

// Dynamically load logos per theme from assets/partners/{theme}/
const darkLogoModules = import.meta.glob("../../assets/partners/dark/*", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const lightLogoModules = import.meta.glob("../../assets/partners/light/*", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const darkLogos = Object.values(darkLogoModules);
const lightLogos = Object.values(lightLogoModules);

export function PartnersCarousel() {
  const { theme } = useTheme();
  const { dict } = useLocale();
  const L = theme === "light";
  const t = dict.trust;
  const logos = L && lightLogos.length > 0 ? lightLogos : darkLogos;

  // No partner logos dropped in yet — hide the whole strip.
  if (logos.length === 0) return null;

  // Duplicate for a seamless marquee loop
  const track = [...logos, ...logos];

  return (
    <section className="overflow-hidden py-10">
      <p className={`mb-2 text-center text-[11px] font-medium uppercase tracking-widest ${L ? "text-gray-400" : "text-white/25"}`}>
        {t.eyebrow}
      </p>
      <p className={`mb-6 text-center text-sm ${L ? "text-gray-500" : "text-white/45"}`}>
        {t.regions}
      </p>

      <div className="marquee-wrapper">
        <div className="marquee-track items-center gap-10">
          {track.map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
              aria-hidden
              className="h-8 w-auto object-contain opacity-50 grayscale transition-opacity hover:opacity-80 hover:grayscale-0"
              draggable={false}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
