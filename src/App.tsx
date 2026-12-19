import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { LocaleProvider, useLocale } from "./context/LocaleContext";
import { Navbar } from "./components/sections/Navbar";
import Hero from "./components/sections/Hero";
import InfrastructureIntro from "./components/sections/InfrastructureIntro";
import HomeProof from "./components/sections/HomeProof";
import ProductPage from "./pages/ProductPage";
import PlaygroundPage from "./pages/PlaygroundPage";
import EvidencePage from "./pages/EvidencePage";
import { QuickStart } from "./components/sections/QuickStart";
import { Pricing } from "./components/sections/Pricing";
import { OpenSource } from "./components/sections/OpenSource";
import { FounderContact } from "./components/sections/FounderContact";
import { Footer } from "./components/sections/Footer";
import { SectionDivider } from "./components/ui/SectionDivider";
import { Container } from "./components/ui/Container";
import { ButtonLink } from "./components/ui/Button";
import ResourcesPage from "./pages/ResourcesPage";
import TemplatesPage from "./pages/TemplatesPage";
import AiPage from "./pages/AiPage";
import DemoAdmin from "./pages/DemoAdmin";
import { TermsOfService } from "./pages/TermsOfService";
import { navLang } from "./components/sections/navData";

const LANGS = ["en", "ru", "uz", "kz", "de"];
/** Product routes served by ProductPage (slug derived from the path). */
const PRODUCT_SLUGS = ["runtime", "console", "self-hosting", "providers", "embedded", "edge", "cloud", "pricing", "security", "docs"];
/** "" = default locale (no prefix). */
const RESOURCE_PATHS = ["/blog", "/blog/:slug", "/changelog", "/roadmap", "/about", "/contact", "/legal", "/status"];
const TEMPLATE_PATHS = ["/templates", "/templates/:slug"];
const DEMO_ENABLED = import.meta.env.VITE_PUBLIC_DEMO_ENABLED === "true";
const PREFIXES = ["", ...LANGS.map((l) => `/${l}`)];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-gradient relative min-h-screen">
      <div aria-hidden className="col-grid pointer-events-none fixed inset-0 z-0" />
      <div className="relative z-10">
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
      </div>
    </div>
  );
}

function Landing() {
  return (
    <Shell>
      <Hero />
      <InfrastructureIntro />
      <HomeProof />
      <SectionDivider />
      <QuickStart />
      <SectionDivider />
      <Pricing />
      <SectionDivider />
      <OpenSource />
      <FounderContact />
    </Shell>
  );
}

const NF = {
  en: { t: "Page not found", p: "This page doesn't exist or has moved.", c: "Back to home" },
  ru: { t: "Страница не найдена", p: "Такой страницы нет или она перемещена.", c: "На главную" },
  uz: { t: "Sahifa topilmadi", p: "Bunday sahifa yo'q yoki ko'chirilgan.", c: "Bosh sahifaga" },
};

function NotFound() {
  const { language } = useLocale();
  const t = NF[navLang(language)];
  return (
    <Shell>
      <Container className="py-40 text-center">
        <p className="font-mono text-sm text-[#168BCE]">404</p>
        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{t.t}</h1>
        <p className="mt-4 text-white/60">{t.p}</p>
        <ButtonLink href="/" className="mt-8">{t.c}</ButtonLink>
      </Container>
    </Shell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LocaleProvider>
          <Routes>
            {PREFIXES.map((p) => [
              <Route key={`${p}/`} path={p || "/"} element={<Landing />} />,
              <Route key={`${p}/playground`} path={`${p}/playground`} element={<Shell><PlaygroundPage /></Shell>} />,
              <Route key={`${p}/ai`} path={`${p}/ai`} element={<Shell><AiPage /></Shell>} />,
              <Route key={`${p}/download`} path={`${p}/download`} element={<Shell><EvidencePage /></Shell>} />,
              <Route key={`${p}/benchmarks`} path={`${p}/benchmarks`} element={<Shell><EvidencePage /></Shell>} />,
              <Route key={`${p}/legal/tos`} path={`${p}/legal/tos`} element={<TermsOfService />} />,
              ...RESOURCE_PATHS.map((r) => (
                <Route key={`${p}${r}`} path={`${p}${r}`} element={<Shell><ResourcesPage /></Shell>} />
              )),
              ...TEMPLATE_PATHS.map((r) => (
                <Route key={`${p}${r}`} path={`${p}${r}`} element={<Shell><TemplatesPage /></Shell>} />
              )),
              ...(DEMO_ENABLED
                ? [<Route key={`${p}/demo-admin`} path={`${p}/demo-admin`} element={<DemoAdmin />} />]
                : []),
              ...PRODUCT_SLUGS.map((slug) => (
                <Route key={`${p}/${slug}`} path={`${p}/${slug}`} element={<Shell><ProductPage /></Shell>} />
              )),
            ])}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </LocaleProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
