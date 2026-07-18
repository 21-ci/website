import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LocaleProvider } from "./context/LocaleContext";
import { ThemeProvider } from "./context/ThemeContext";
import { DotField } from "./components/effects/DotField";
import { Navbar } from "./components/sections/Navbar";
import { Hero } from "./components/sections/Hero";
import { PartnersCarousel } from "./components/ui/PartnersCarousel";
import { Features } from "./components/sections/Features";
import { Pricing } from "./components/sections/Pricing";
import { Competitors } from "./components/sections/Competitors";
import { OpenSource } from "./components/sections/OpenSource";
import { FounderContact } from "./components/sections/FounderContact";
import { Footer } from "./components/sections/Footer";
import { SectionDivider } from "./components/ui/SectionDivider";
import { TermsOfService } from "./pages/TermsOfService";

function Landing() {
  return (
    <div className="page-gradient relative min-h-screen">
      <DotField />
      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <PartnersCarousel />
          <SectionDivider />
          <Features />
          <SectionDivider />
          <Pricing />
          <Competitors />
          <SectionDivider />
          <OpenSource />
          <FounderContact />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LocaleProvider>
          <Routes>
            {/* Language-prefixed routes for SEO crawlability */}
            <Route path="/:lang" element={<Landing />} />
            <Route path="/:lang/*" element={<Landing />} />
            <Route path="/legal/tos" element={<TermsOfService />} />
            <Route path="/" element={<Landing />} />
          </Routes>
        </LocaleProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
