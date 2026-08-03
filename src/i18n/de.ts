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
    titlePrefix: "21 cloud ist",
    rotatingPhrases: [
      "eine günstige, quelloffene Cloud",
      "die Pay-per-Use-Cloud",
      "Serverless richtig gemacht",
      "eine AI-Sandbox-Plattform",
      "eine Self-Hosting-Lösung",
    ],
    titleSuffix: "für Ihr Unternehmen",
    subtitle: "Code hochladen — wir deployen ihn selbst. Du zahlst nur, wenn er läuft — nicht wie bei VPS, wo du für Leerlauf zahlst.",
    features: [
      {
        lead: "Code hochladen und abheben",
        text: ": Repo verbinden — wir bauen, deployen und betreiben es. Keine Server zum Mieten, Konfigurieren oder Babysitten.",
      },
      {
        lead: "Nur zahlen, wenn es genutzt wird",
        text: ": abgerechnet nach echter Ausführungszeit auf die Millisekunde genau. Leerlauf kostet nichts — anders als ein VPS, den du 24/7 mietest.",
      },
      {
        lead: "Bis zu 70% günstiger",
        text: ": dasselbe Pay-as-you-go-Modell wie AWS Lambda, zu einem Bruchteil des Preises — mit 1 ms Kaltstart.",
      },
    ],
    ctaPrimary: "Gespräch buchen",
    ctaSecondary: "GitHub",
    footnote: "Keine Kreditkarte zum Start. Premium-Support und SLAs für Enterprise-Kunden verfügbar.",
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
    dubai: "Dubai",
    frankfurt: "Frankfurt",
  },
  features: {
    title: "und ein paar Dinge mehr, die dir gefallen",
    subtitle: "Über Tempo und Preis hinaus — die Details, die den Alltag angenehmer machen.",
    cards: [
      {
        title: "eine Rechnung, beliebig viele Dienste",
        body: "Alle Apps, APIs und Cron-Jobs unter einem Login und einer Rechnung. Neuer Dienst in Sekunden - praktisch für A/B-Tests.",
      },
      {
        title: "Daten bleiben in deiner Region",
        body: "Server in Taschkent, Almaty und Frankfurt: lokale Datenschutzgesetze einhalten und näher an deinen Kunden sein.",
      },
      {
        title: "funktioniert mit bestehendem Code",
        body: "Minimale Änderungen (z. B. ein Konnektor für dein Framework) - und es läuft. Probleme? Wir helfen bei der Migration - kein Vendor-Lock-in.",
      },
    ],
  },
  whatIsServerless: {
    label: "was ist serverless?",
    title: "Server, ohne Server",
    intro: "Du kennst den VPS-Weg: eine Maschine mieten, 24/7 laufen lassen, patchen, skalieren und zahlen, ob jemand vorbeikommt oder nicht. Serverless dreht das um — du lädst nur deinen Code hoch, und die Plattform führt ihn bei Bedarf aus, nur wenn eine Anfrage kommt. Nichts zu verwalten. Das ändert Folgendes:",
    cards: [
      {
        title: "schneller ausliefern",
        body: "Kein Infra-Gebastel — von git push zur Live-URL in Sekunden. Kein Provisioning, keine Dockerfiles, kein CI-Setup. Teste eine Idee noch am selben Tag.",
      },
      {
        title: "kein DevOps nötig",
        body: "Keine Server, die du um 3 Uhr nachts absichern, patchen oder überwachen musst. Ein Entwickler betreibt einen Production-Service — ein ganzes Gehalt, das du sparst.",
      },
      {
        title: "skaliert von selbst",
        body: "Kein Traffic? Skaliert auf null und kostet nichts. Plötzlicher Ansturm? Startet automatisch Tausende Kopien — ohne Load-Balancer, ohne Kapazitätsplanung.",
      },
    ],
  },
  reimagined: {
    label: "Serverless, neu gedacht",
    title: "alles, was an Serverless kaputt war — behoben, und noch mehr!",
    subtitle: "Wir behalten das Pay-per-Use-Modell, das Teams lieben, und entfernen die Kosten, die sie zurück zu Servern trieben.",
    problemsTitle: "altes Serverless",
    solutionsTitle: "21 cloud",
    rows: [
      { problem: "Teuer beim Wachsen", solution: "Selbstoptimierend — bei hoher Last günstiger mit Containern" },
      { problem: "Lange Kaltstarts (100–500 ms)", solution: "1 ms für die meisten Anwendungen" },
      { problem: "Anbieter-Lock-in", solution: "Open-Source-first — überall lauffähig" },
      { problem: "Ressourcenhungrig", solution: "5–15× dichter als aktuelle Software" },
      { problem: "Begrenzte Framework-Unterstützung", solution: "Offenes Framework-Ökosystem, für die Edge optimiert" },
    ],
    bonusTitle: "und noch mehr",
    bonus: [
      "Einfaches A/B-Testing von Interface und Funktionalität",
      "In deiner Region — Taschkent, Almaty, Dubai, Frankfurt (weitere auf Anfrage!)",
      "Alles inklusive — nutze von uns entwickelte Frameworks für deine Business-Cases",
    ],
  },
  trust: {
    eyebrow: "Teams, die auf 21 Cloud bauen, vertrauen uns",
    regions: "Produkte laufen in Usbekistan · Kasachstan · VAE · Deutschland",
    placeholder: "Partner-Logos des Early Access folgen in Kürze",
  },
  quickStart: {
    label: "schnellstart",
    title: "in 2 Minuten in Produktion",
    subtitle: "Stack wählen, Snippet kopieren, pushen. Das ist das ganze Deployment.",
    viewRepo: "Repository öffnen",
  },
  shipAnything: {
    label: "jeder Stack",
    title: "deploye, was du ohnehin schreibst",
    subtitle: "Deine Sprache, dein Framework — 21 Cloud führt es unverändert aus.",
    note: "Deins fehlt? Neue Runtimes kommen jeden Monat — frag einfach nach.",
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
