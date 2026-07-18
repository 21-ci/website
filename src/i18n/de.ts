import type { Dict } from "./en";

export const de: Dict = {
  nav: {
    pricing: "Preise",
    openSource: "Open Source",
    manifesto: "Manifest",
    contacts: "Kontakt",
    bookCall: "Gespräch buchen",
  },
  hero: {
    titleStart: "21 cloud — ",
    titleAccent: "einfache und günstige Cloud-Lösungen in Zentralasien",
    subtitle: "Code hochladen — wir deployen ihn selbst. Du zahlst nur, wenn er läuft — nicht wie bei VPS, wo du für Leerlauf zahlst.",
    features: [
      {
        lead: "Cloud-Kosten um bis zu 70% senken",
        text: " ohne Leerlauf-Steuer — nur für echte Ausführungszeit abgerechnet, nichts im Leerlauf.",
      },
      {
        lead: "Sub-10ms-Latenz und strikte Datensouveränität",
        text: ": Server in Taschkent, Almaty und Frankfurt. Schneller als die Konkurrenz und standardmäßig compliant — zwei Fliegen, eine Klappe",
      },
      {
        lead: "Open-Source, kein Lock-in *",
        text: ": denselben Cloud-Stack auf eigener Hardware betreiben. Wir unterstützen Open-Source-Projekte — weil wir selbst Open-Source-first sind",
      },
    ],
    ctaPrimary: "Gespräch buchen",
    ctaSecondary: "GitHub",
    footnote: "* dachtest du, da ist ein Haken? Nein — wir wollten nur erwähnen: Sicherheits-Patches, Abrechnung und Support sind per Lizenz verfügbar. Schreib uns, wenn du Interesse hast",
  },
  pricing: {
    title: "Preise",
    regionLabel: "Region",
    currencyNote: "Bitte kontaktiere uns für genaue Preise",
    tableTitle: "Nur für das bezahlen, was du nutzt",
    unitColumn: "Ressource",
    priceColumn: "Preis in {region}",
    tiers: {
      free: {
        name: "Kostenlos",
        tagline: "für Hobbyprojekte und Studenten",
        features: ["{requests} Anfragen / Monat kostenlos", "{compute} GB·s Compute kostenlos", "Cold Start unter 10 ms", "Community-Support"],
        cta: "Kostenlos starten",
      },
      payg: {
        name: "Pay-as-you-go",
        tagline: "schläfst du - zahlst du nicht",
        features: [
          "Nur für echte Ausführungszeit",
          "Auto-Skalierung von null bis Peak",
          "Server in Taschkent, Almaty & Frankfurt",
          "Prioritäts-Support per Telegram",
        ],
        cta: "Gespräch buchen",
      },
      enterprise: {
        name: "Enterprise",
        tagline: "eure Hardware oder unsere",
        features: [
          "Dedizierte Hardware & SLA",
          "On-Prem-Installationssupport",
          "Compliance mit Datenschutzgesetzen",
        ],
        cta: "Kontakt aufnehmen",
      },
    },
    tierLowLoad: "Geringe Last (günstiger Preis)",
    tierHighLoad: "Hohe Last (bessere Stabilität)",
    perUnitFrom: "ab {price}",
    custom: "individuell",
    perMonth: "/Monat",
  },
  openSource: {
    title: "Betreibe deine eigene Serverless-Cloud",
    body: "21 Cloud ist Open-Source zuerst. Nutze genau dieselbe Infrastruktursoftware wie wir - auf deiner eigenen Hardware. Kostenlos installieren und Cloud-Dienste mit wenigen Klicks auf On-Prem migrieren.",
    cta: "GitHub-Repository",
    terminalRunning: "→ deine eigene Cloud läuft",
  },
  founder: {
    title: "Fragen? Ruf direkt beim Gründer an",
    subtitle:
      "wir sind Mo–So 9:00–19:00 Uhr erreichbar. Bei Dringendem - wir sind für euch da!",
    role: "Gründer von 21 Cloud",
    bio: "5+ Jahre Backend & DevOps, Serienunternehmer",
    labels: { email: "E-Mail:", phone: "Telefon:", telegram: "Telegram:", whatsapp: "WhatsApp:" },
    regions: {
      uz: "Republik Usbekistan",
      kz: "Republik Kasachstan",
      de: "Deutschland",
    },
    cta: {
      title: "Wir sind bereit, wenn du es bist",
      body: "Wähle einen Termin und sprich direkt mit dem Gründer - kein Vertriebsteam dazwischen.",
      book: "Gespräch buchen",
      telegram: "Nachricht per Telegram",
    },
  },
  footer: {
    sharing:
      "Bitte verlinke bei der Verwendung von Materialien der 21 Cloud Website auf die Quelle (wir werden es nicht streng durchsetzen).",
    registration:
      "Registrierung: Usbekistan, Taschkent, Yashnobod, Selbständiger BRASTILOV ALEKSEY MIXAYLOVICH",
    proof:
      "Registrierungsnachweis und Zahlungsbestätigung per Banküberweisung auf Anfrage an Werktagen.",
    tosBefore: "Durch die weitere Nutzung der Website und unserer Dienste stimmst du unseren Nutzungsbedingungen zu: ",
    publicOffer: "Die Informationen auf dieser Seite stellen kein öffentliches Angebot im Sinne der Gesetze Usbekistans und Kasachstans dar.",
  },
  selector: {
    country: "Land",
    language: "Sprache",
    currency: "Währung",
  },
  regions: {
    tashkent: "Taschkent",
    almaty: "Almaty",
    frankfurt: "Frankfurt",
  },
  features: {
    title: "warum 21 cloud?",
    subtitle: "Schreib oder migriere eine Funktion — wir übernehmen Server, Skalierung, Uptime und Optimierungen",
    cards: [
      {
        title: "eine Rechnung, beliebig viele Dienste",
        body: "10 Microservices, eine API, Cron-Jobs und Webhooks - ein Account. Keine VPS-Instanzen, die du mieten, patchen oder nachts neu starten musst.",
      },
      {
        title: "null Kosten im Leerlauf",
        body: "Ein VPS kostet $30/Monat bei jeder Last - 1 Anfrage oder 1 Million. 21 Cloud berechnet nichts nachts, am Wochenende oder zwischen Spitzen.",
      },
      {
        title: "Cold Starts unter 10 ms",
        body: "Funktionen starten in unter 10 ms. Keine Containerstartverzögerungen - sofortige Antworten für deine Nutzer.",
      },
      {
        title: "Daten bleiben in deiner Region",
        body: "Server in Taschkent, Almaty und Frankfurt. Lokale Datenschutzgesetze einhalten ohne zusätzliche Konfiguration.",
      },
      {
        title: "Open Source, kein Lock-in",
        body: "Dieselbe Software kostenlos auf deiner eigenen Hardware. Kündige jederzeit - Code und Daten gehören dir.",
      },
      {
        title: "funktioniert mit bestehendem Code",
        body: "Keine Sicherheitskonfigurationen oder Umschreibungen nötig. Minimale Änderungen - Deploy in Minuten.",
      },
      {
        title: "kleineres Infra-Team nötig",
        body: "Kein dediziertes Infra-Team nötig — ein Entwickler kann einen Production-Service deployen und betreiben. Spart Personalkosten.",
      },
    ],
  },
  calc: {
    title: "Kosten schätzen",
    memory: "Speicher pro Funktion",
    requests: "Anfragen pro Monat",
    execTime: "Ø Ausführungszeit",
    freeTier: "erste {requests} Anfragen + {compute} GB·s Compute kostenlos pro Monat",
    total: "deine Schätzung",
    breakdown: "Compute {compute} · Anfragen {requests}",
    perMonth: "/Monat",
    freeTierLabel: "kostenlose Stufe",
  },
  compare: {
    title: "Wie wir im Vergleich abschneiden",
    pingRegionLabel: "Ping aus",
    coldStart: "Cold Start",
    pingCol: "Ping",
    languages: "Runtimes (Programmiersprachen und Frameworks)",
    requests: "Pro 1M Anfragen",
    provider: "Anbieter",
    local: "lokal",
  },
};
