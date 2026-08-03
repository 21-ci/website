import { useEffect, useRef, useState } from "react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { ContactBlock } from "../ui/ContactBlock";
import { ButtonLink } from "../ui/Button";
import { LanyardSafe } from "../effects/LanyardSafe";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { contacts, FOUNDER_NAME } from "../../content/contacts";
import { BOOK_CALL_URL } from "../../content/links";
import { trackCta, trackContact, telegramUrl } from "../../lib/analytics";

export function FounderContact() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const f = dict.founder;
  const telegram = contacts.find((c) => c.telegram)?.telegram ?? "@goserverless";

  const sectionRef = useRef<HTMLElement>(null);
  const [lanyardReady, setLanyardReady] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setLanyardReady(true); io.disconnect(); } },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="contacts" className="scroll-mt-24 overflow-visible pb-20 sm:pb-28">
      <Container>
        {/* The "bar" the lanyard hangs from - flush with the top of the canvas */}
        <div className={`h-px ${L ? "bg-gray-200" : "bg-white/12"}`} />

        <div className="grid grid-cols-1 items-start gap-x-8 lg:grid-cols-5">
          {/* Lanyard - canvas starts at the separator line, rope hangs down from it */}
          <div className="order-1 lg:order-none lg:col-span-2">
            <div className="relative h-[520px] sm:h-[600px] lg:h-[700px]">
              {lanyardReady && <LanyardSafe name={FOUNDER_NAME} role={f.role} bio={f.bio} />}
            </div>
          </div>

          {/* Heading + CTA + contacts */}
          <div className="order-2 pt-10 lg:order-none lg:col-span-3 lg:pt-12">
            <SectionHeading>{f.title}</SectionHeading>
            <p className={`mt-4 max-w-xl text-lg ${L ? "text-gray-600" : "text-white/85"}`}>{f.subtitle}</p>

            {/* CTA card - above contacts */}
            <div className={`mt-8 rounded-3xl border p-10 sm:p-14 ${L ? "border-gray-200 bg-gray-50" : "border-white/12 bg-black/25"}`}>
              <h4 className={`text-3xl font-bold sm:text-4xl lg:text-5xl leading-tight ${L ? "text-gray-900" : "text-white"}`}>{f.cta.title}</h4>
              <p className={`mt-4 max-w-lg text-lg ${L ? "text-gray-500" : "text-white/60"}`}>{f.cta.body}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  href={telegramUrl(BOOK_CALL_URL, "cta_contact")}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="lg"
                  onClick={() => { trackCta("founder_contact", "book_call"); trackContact("book_call"); }}
                >
                  {f.cta.book}
                </ButtonLink>
                <ButtonLink
                  href={telegramUrl(`https://t.me/${telegram.replace("@", "")}`, "cta_contact_tg")}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  size="lg"
                  onClick={() => { trackCta("founder_contact", "open_telegram"); trackContact("open_telegram"); }}
                >
                  {f.cta.telegram}
                </ButtonLink>
              </div>
            </div>

            {/* Contacts grid - below CTA */}
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
              {contacts.map((c) => (
                <ContactBlock
                  key={c.id}
                  name={f.regions[c.id]}
                  accent={c.accent}
                  email={c.email}
                  phone={c.phone}
                  telegram={c.telegram}
                  whatsapp={c.whatsapp}
                  labels={f.labels}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
