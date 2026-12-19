import { Container } from "../ui/Container";
import { Logo } from "../ui/Logo";
import { useLocale } from "../../context/LocaleContext";
import { TOS_URL, TOS_URL_LABEL } from "../../content/contacts";

export function Footer() {
  const { dict } = useLocale();
  const f = dict.footer;

  return (
    <footer className="border-t border-white/10 py-10">
      <Container>
        <p className="text-xs leading-relaxed text-white/45 sm:text-sm">
          {f.sharing} {f.registration} {f.proof} {f.publicOffer}
        </p>
        <div className="mt-8 flex flex-col items-start gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo className="h-7 w-auto" />
          <p className="text-xs text-white/45">
            {f.tosBefore}
            <a href={TOS_URL} className="underline-offset-4 hover:underline text-white/70">
              {TOS_URL_LABEL}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
