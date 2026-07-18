import { useTheme } from "../../context/ThemeContext";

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
  const logos = theme === "light" && lightLogos.length > 0 ? lightLogos : darkLogos;

  if (logos.length === 0) return null;

  // Duplicate for seamless loop
  const track = [...logos, ...logos];

  return (
    <section className="py-10 overflow-hidden">
      <p className="text-center text-[11px] font-medium uppercase tracking-widest text-white/25 mb-6">
        Trusted by teams building on 21 Cloud
      </p>
      <div className="marquee-wrapper">
        <div className="marquee-track gap-10 items-center">
          {track.map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
              className="h-8 w-auto object-contain opacity-50 hover:opacity-80 transition-opacity grayscale hover:grayscale-0"
              draggable={false}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
