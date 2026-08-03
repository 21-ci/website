/** English dictionary - the source of truth for the translation shape. */
export const en = {
  nav: {
    pricing: "pricing",
    openSource: "open source",
    manifesto: "manifesto",
    contacts: "contacts",
    bookCall: "book a call",
  },
  hero: {
    titlePrefix: "21 cloud is",
    rotatingPhrases: [
      "a cheap, open-source cloud",
      "the pay-per-use cloud",
      "serverless, done right",
      "an AI sandbox platform",
      "a self-hosting solution",
    ],
    titleSuffix: "for your business",
    subtitle: "Just bring your code and we'll deploy it for you. You pay only while it's running, never for idle time like with a VPS.",
    features: [
      {
        lead: "Push your code and fly",
        text: ": connect your repo — we build, deploy and run it. No servers to rent, configure or babysit.",
      },
      {
        lead: "Pay only when it's used",
        text: ": billed for real execution time down to the millisecond. Idle costs you nothing — unlike a VPS you rent 24/7.",
      },
      {
        lead: "Up to 70% cheaper",
        text: ": the same pay-as-you-go model as AWS Lambda, at a fraction of the price — with 1 ms cold starts.",
      },
    ],
    ctaPrimary: "book a call",
    ctaSecondary: "GitHub",
    footnote: "No credit card to start. Premium support and SLAs available for enterprise clients.",
  },
  pricing: {
    title: "pricing",
    regionLabel: "region",
    currencyNote: "Please contact us for exact prices",
    tableTitle: "pay only for what you run",
    unitColumn: "resource",
    priceColumn: "price in {region}",
    tiers: {
      free: {
        name: "Free",
        tagline: "for pet projects and students",
        features: ["{requests} requests / month free", "{compute} GB/s compute free", "Cold starts under 10ms", "Community support"],
        cta: "start free",
      },
      payg: {
        name: "Pay-as-you-go",
        tagline: "you sleep - you don't pay",
        features: [
          "Billed only for real execution time",
          "Auto-scaling from zero to peak",
          "Servers in Tashkent, Almaty & Frankfurt",
          "Priority support in Telegram",
        ],
        cta: "book a call",
      },
      enterprise: {
        name: "Enterprise",
        tagline: "your hardware or ours",
        features: [
          "Dedicated hardware & SLA",
          "On-prem installation support",
          "Compliance with local data laws",
        ],
        cta: "contact us",
      },
    },
    tierLowLoad: "Low load (low price)",
    tierHighLoad: "High load (better stability)",
    perUnitFrom: "from {price}",
    custom: "custom",
    perMonth: "/mo",
  },
  openSource: {
    title: "host your own serverless cloud",
    body: "21 Cloud is open-source first. Run the exact same infrastructure software we use on your own hardware. Install it for free and migrate your cloud services to on-prem in a few clicks.",
    cta: "GitHub repository",
    terminalRunning: "→ your own cloud is running",
  },
  founder: {
    title: "questions? get our founder on the phone",
    subtitle:
      "we're working Mon-Sun 9:00-19:00. But if you have anything urgent - don't worry, we got your back!",
    role: "Founder of 21 Cloud",
    bio: "5+ years Backend & DevOps, serial founder",
    labels: { email: "email:", phone: "phone:", telegram: "telegram:", whatsapp: "whatsapp:" },
    regions: {
      uz: "Republic of Uzbekistan",
      kz: "Republic of Kazakhstan",
      de: "Germany",
    },
    cta: {
      title: "ready when you are",
      body: "Pick a time and talk to the founder directly - no sales team in between.",
      book: "book a call",
      telegram: "message on Telegram",
    },
  },
  footer: {
    sharing:
      "When sharing materials from 21 Cloud website, please mention a link to source (though we won't really enforce it)",
    registration:
      "Registration: Uzbekistan, Tashkent city, Yashnobod district, self-employed BRASTILOV ALEKSEY MIXAYLOVICH",
    proof:
      "Proof of registration and payment by bank transfer are available by inquiring our contacts in work days",
    tosBefore: "Continuation of you being on website, using our services, sharing materials make you agree to our ToS at ",
    publicOffer: "The information on this page does not constitute a public offer under the laws of Uzbekistan and Kazakhstan.",
  },
  selector: {
    country: "Country",
    language: "Language",
    currency: "Currency",
  },
  regions: {
    tashkent: "Tashkent",
    almaty: "Almaty",
    dubai: "Dubai",
    frankfurt: "Frankfurt",
  },
  compare: {
    title: "how we compare",
    pingRegionLabel: "Ping from",
    coldStart: "Cold start",
    pingCol: "Ping",
    languages: "Runtimes",
    requests: "Per 1M requests",
    provider: "Provider",
    local: "local",
  },
  features: {
    title: "and a few more things you'll like",
    subtitle: "Beyond speed and price — the details that make day-to-day nicer.",
    cards: [
      {
        title: "one account - unlimited services",
        body: "Run every app, API and cron job under one login and one bill. Spin up a new service in seconds to A/B test an idea.",
      },
      {
        title: "data stays in your region",
        body: "Servers in Tashkent, Almaty, and Frankfurt: stay compliant with local data laws and be closer to your customers.",
      },
      {
        title: "works with your existing code",
        body: "Make minimal changes (like adding a connector to your framework) and it just works. Stuck? We'll help you migrate — there's no vendor lock-in.",
      },
    ],
  },
  whatIsServerless: {
    label: "what is serverless?",
    title: "servers, without the servers",
    intro: "You know the VPS way: rent a machine, keep it running 24/7, patch it, scale it, and pay whether or not anyone visits. Serverless flips that — you upload just your code and the platform runs it on demand, only when a request arrives. Nothing to manage. Here's what that changes:",
    cards: [
      {
        title: "ship faster",
        body: "Skip the infra plumbing — go from a git push to a live URL in seconds. No provisioning, no Dockerfiles, no CI to wire up. Test an idea the same day you have it.",
      },
      {
        title: "no DevOps to hire",
        body: "No servers to secure, patch or monitor at 3 a.m. One developer can ship and run a production service — a whole ops salary you don't pay.",
      },
      {
        title: "scales itself",
        body: "No traffic? It scales to zero and costs nothing. Sudden spike? It spins up thousands of copies automatically — no load balancers, no capacity planning.",
      },
    ],
  },
  reimagined: {
    label: "serverless, reimagined",
    title: "everything wrong with serverless — fixed, and even more!",
    subtitle: "We keep the pay-per-use model teams love, and remove the tax that made them flee back to servers.",
    problemsTitle: "old serverless",
    solutionsTitle: "21 cloud",
    rows: [
      { problem: "Expensive as you grow", solution: "Auto-optimizing - go cheaper with containers on high load" },
      { problem: "Long cold starts (100–500 ms)", solution: "1 ms for most applications" },
      { problem: "Vendor lock-in", solution: "Open-source-first — run it anywhere" },
      { problem: "Resource-heavy", solution: "5–15× denser than current software" },
      { problem: "Limited framework support", solution: "Open framework ecosystem, tuned for the edge" },
    ],
    bonusTitle: "and even more",
    bonus: [
      "Easy A/B interface & functionality testing",
      "In your region — Tashkent, Almaty, Dubai, Frankfurt (and others on request!)",
      "We're batteries included - use frameworks for your business cases, developed by us",
    ],
  },
  trust: {
    eyebrow: "Trusted by teams building on 21 Cloud",
    regions: "Powering products across Uzbekistan · Kazakhstan · UAE · Germany",
    placeholder: "Early-access partner logos coming soon",
  },
  quickStart: {
    label: "quickstart",
    title: "in production in 2 minutes",
    subtitle: "Pick your stack, copy the snippet, push. That's the whole deploy.",
    viewRepo: "View repo",
  },
  shipAnything: {
    label: "any stack",
    title: "ship anything you already write",
    subtitle: "Your language, your framework — 21 Cloud runs it unchanged.",
    note: "Don't see yours? New runtimes ship every month — just ask.",
  },
  calc: {
    title: "estimate your bill",
    memory: "memory per function",
    requests: "monthly requests",
    execTime: "avg execution time",
    freeTier: "first {requests} requests + {compute} GB·s compute are free each month",
    total: "your estimate",
    breakdown: "compute {compute} · requests {requests}",
    perMonth: "/mo",
    freeTierLabel: "free tier",
  },
};

export type Dict = typeof en;
