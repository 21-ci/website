import { Container } from "../ui/Container";
import { Logo } from "../ui/Logo";
import { useLocale } from "../../context/LocaleContext";
import { useTheme } from "../../context/ThemeContext";
import { TOS_URL, TOS_URL_LABEL } from "../../content/contacts";

export function Footer() {
  const { dict } = useLocale();
  const { theme } = useTheme();
  const L = theme === "light";
  const f = dict.footer;

  return (
    <footer className={`border-t py-10 ${L ? "border-gray-200" : "border-white/10"}`}>
      <Container>
        <p className={`text-xs leading-relaxed sm:text-sm ${L ? "text-gray-500" : "text-white/45"}`}>
          {f.sharing} {f.registration} {f.proof} {f.publicOffer}
        </p>
        <div className={`mt-8 flex flex-col items-start gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between ${L ? "border-gray-200" : "border-white/10"}`}>
          <Logo className="h-7 w-auto" />
          <p className={`text-xs ${L ? "text-gray-500" : "text-white/45"}`}>
            {f.tosBefore}
            <a href={TOS_URL} className={`underline-offset-4 hover:underline ${L ? "text-gray-700" : "text-white/70"}`}>
              {TOS_URL_LABEL}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
