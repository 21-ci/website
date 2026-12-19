import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LocaleProvider } from "./context/LocaleContext";
import { Navbar } from "./components/sections/Navbar";
import { Hero } from "./components/sections/Hero";
import { PartnersCarousel } from "./components/ui/PartnersCarousel";
import { StatsStrip } from "./components/ui/StatsStrip";
import { ShipAnything } from "./components/sections/ShipAnything";
import { QuickStart } from "./components/sections/QuickStart";
import { Pricing } from "./components/sections/Pricing";
import { Competitors } from "./components/sections/Competitors";
import { OpenSource } from "./components/sections/OpenSource";
import { FounderContact } from "./components/sections/FounderContact";
import { WaitlistCTA } from "./components/sections/WaitlistCTA";
import { Footer } from "./components/sections/Footer";
import { SectionDivider } from "./components/ui/SectionDivider";
import { TermsOfService } from "./pages/TermsOfService";

function Landing() {
  return (
    <div className="page-gradient relative min-h-screen">
      <div aria-hidden className="col-grid pointer-events-none fixed inset-0 z-0" />
      <div className="relative z-10">
        <Navbar />
        <main>
          {/* 1. Hook */}
          <Hero />
          <StatsStrip />
          <PartnersCarousel />
          <SectionDivider />
          {/* 2. Proof — deploy in 2 minutes */}
          <QuickStart />
          <SectionDivider />
          {/* 3. Proof — beat the competition */}
          <Competitors />
          {/* 4. Any stack */}
          <ShipAnything />
          {/* 5. Pricing */}
          <Pricing />
          <SectionDivider />
          {/* 6. Open source / self-host */}
          <OpenSource />
          {/* 7. CTA — waitlist */}
          <WaitlistCTA />
          {/* 8. Talk to a human */}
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
      <LocaleProvider>
        <Routes>
          <Route path="/:lang" element={<Landing />} />
          <Route path="/:lang/*" element={<Landing />} />
          <Route path="/legal/tos" element={<TermsOfService />} />
          <Route path="/" element={<Landing />} />
        </Routes>
      </LocaleProvider>
    </BrowserRouter>
  );
}
