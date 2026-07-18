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
    titleStart: "21 cloud - ",
    titleAccent: "simple and cheap cloud solutions in Central Asia",
    subtitle: "Just bring your code and we'll deploy it for you. You pay only while it's running, never for idle time like with a VPS.",
    features: [
      {
        lead: "Cut cloud hosting costs by up to 70%",
        text: " with zero idle tax — billed only for real execution time, nothing when idle.",
      },
      {
        lead: "Sub-10ms latency and strict data sovereignty",
        text: ": servers in Tashkent, Almaty, and Frankfurt. Be faster than your competitors and compliant by default - two ducks with one shot",
      },
      {
        lead: "Open-source, zero lock-in *",
        text: ": feel free run the same cloud stack on your own hardware. We support opensource projects - because we're ourselves opensource-first",
      },
    ],
    ctaPrimary: "book a call",
    ctaSecondary: "GitHub",
    footnote: "* Looking for the catch? There isn't one. We just believe in open-source. Premium support and SLAs are available for enterprise clients.",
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
    title: "why 21 cloud?",
    subtitle: "Write or migrate a function - and we handle servers, scaling, uptime and optimizations",
    cards: [
      {
        title: "one account - unlimited services",
        body: "You can A/B test your hypothesises, make your ideas come true - no need to worry about servers scaling, load balancing and other stuff.",
      },
      {
        title: "easy to calculate project spending",
        body: "Why spend money on renting servers 24/7 or guess on spikes? Spend money only when clients use your app and generate you revenue, saving money to deliver a better product.",
      },
      {
        title: "5-10ms cold starts",
        body: "AWS Lambda containers can start for 100ms and code executes for 2-5ms - that's pure robbery! Being with 21 cloud shows that you care about your client time, and your wallet.",
      },
      {
        title: "data stays in your region",
        body: "Servers in Tashkent, Almaty, and Frankfurt: stay compliant and be closer to your customers.",
      },
      {
        title: "open source, zero lock-in",
        body: "Run the exact same software on your own hardware for free. Cancel anytime - your code and data go with you.",
      },
      {
        title: "works with your existing code",
        body: "Make minimal changes (like adding a connector to your framework) and it just works! If you will have any struggles - feel free to contact us, we'll help you migrate - remember, there's no cloud vendor lock-in!",
      },
      {
        title: "smaller infra team needed",
        body: "No infra team needed, one developer can ship and operate a production service - saves money on hiring personnel.",
      },
    ],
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
