import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LocaleProvider } from "./context/LocaleContext";
import { ThemeProvider } from "./context/ThemeContext";
import { DotField } from "./components/effects/DotField";
import { Navbar } from "./components/sections/Navbar";
import { Hero } from "./components/sections/Hero";
import { PartnersCarousel } from "./components/ui/PartnersCarousel";
import { StatsStrip } from "./components/ui/StatsStrip";
import { WhatIsServerless } from "./components/sections/WhatIsServerless";
import { ShipAnything } from "./components/sections/ShipAnything";
import { QuickStart } from "./components/sections/QuickStart";
import { Reimagined } from "./components/sections/Reimagined";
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
          {/* 1. Hook — who we are + main promise */}
          <Hero />
          <StatsStrip />
          <PartnersCarousel />
          <SectionDivider />
          {/* 2. Context — what serverless is (for VPS-native devs) */}
          <WhatIsServerless />
          <SectionDivider />
          {/* 3. Problem → solution — the core pitch */}
          <Reimagined />
          <SectionDivider />
          {/* 4. Code cluster — deploy it in 2 minutes */}
          <QuickStart />
          <SectionDivider />
          {/* 5. Proof + close — beat the competition, show what runs, then price */}
          <Competitors />
          <ShipAnything />
          <Pricing />
          <SectionDivider />
          {/* 6. Reassurance — open-source / self-host, then talk to a human */}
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
