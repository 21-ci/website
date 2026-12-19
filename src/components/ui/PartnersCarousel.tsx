import { useLocale } from "../../context/LocaleContext";

const darkLogoModules = import.meta.glob("../../assets/partners/dark/*", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;

const logos = Object.values(darkLogoModules);

export function PartnersCarousel() {
  const { dict } = useLocale();
  const t = dict.trust;

  if (logos.length === 0) return null;

  const track = [...logos, ...logos];

  return (
    <section className="overflow-hidden py-10">
      <p className="mb-2 text-center text-[11px] font-medium uppercase tracking-widest text-white/25">
        {t.eyebrow}
      </p>
      <p className="mb-6 text-center text-sm text-white/45">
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
