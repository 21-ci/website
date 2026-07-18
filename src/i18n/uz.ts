import type { Dict } from "./en";

export const uz: Dict = {
  nav: {
    pricing: "narxlar",
    openSource: "ochiq kodli",
    manifesto: "manifest",
    contacts: "kontaktlar",
    bookCall: "suhbat belgilash",
  },
  hero: {
    titleStart: "21 cloud - ",
    titleAccent: "Markaziy Osiyoda oddiy va arzon bulutli yechimlar",
    subtitle: "Shunchaki kodingizni keltiring va biz uni siz uchun joylashtiramiz. Siz faqat u ishlab turganda to'laysiz, VPS kabi bo'sh turgan vaqt uchun emas.",
    features: [
      {
        lead: "Bulutli xosting xarajatlarini 70% gacha kamaytiring",
        text: " bo'sh vaqt uchun soliqlarsiz — faqat haqiqiy ishlash vaqti uchun to'laysiz, bo'sh turganda hech narsa.",
      },
      {
        lead: "10ms dan kam kechikish va ma'lumotlar ustidan qat'iy suverenitet",
        text: ": serverlar Toshkent, Olmaota va Frankfurtda. Raqobatchilaringizdan tezroq bo'ling va qoidalarga mos keling - bir o'q bilan ikki quyon",
      },
      {
        lead: "Ochiq kodli, cheklovlarsiz (zero lock-in) *",
        text: ": xuddi shu bulut stekini o'z uskunangizda ishga tushiring. Biz ochiq kodli loyihalarni qo'llab-quvvatlaymiz - chunki biz o'zimiz ham avvalo ochiq kodlimiz",
      },
    ],
    ctaPrimary: "suhbat belgilash",
    ctaSecondary: "GitHub",
    footnote: "* Hiyla qidiryapsizmi? U yo'q. Biz shunchaki ochiq kodli dasturlarga ishonamiz. Korporativ mijozlar uchun premium qo'llab-quvvatlash va SLA mavjud.",
  },
  pricing: {
    title: "narxlar",
    regionLabel: "hudud",
    currencyNote: "Aniq narxlar uchun biz bilan bog'laning",
    tableTitle: "faqat ishlatganingiz uchun to'lang",
    unitColumn: "resurs",
    priceColumn: "{region}dagi narx",
    tiers: {
      free: {
        name: "Bepul",
        tagline: "pet-loyihalar va talabalar uchun",
        features: ["oyiga {requests} ta so'rov bepul", "{compute} GB/s hisoblash bepul", "10ms dan kam sovuq ishga tushirish", "Hamjamiyat yordami"],
        cta: "bepul boshlash",
      },
      payg: {
        name: "To'laganingizcha (Pay-as-you-go)",
        tagline: "uxlasangiz - to'lamaysiz",
        features: [
          "Faqat haqiqiy ishlash vaqti uchun to'lanadi",
          "Noldan cho'qqigacha avtomatik masshtablash",
          "Toshkent, Olmaota va Frankfurtda serverlar",
          "Telegram'da ustuvor yordam",
        ],
        cta: "suhbat belgilash",
      },
      enterprise: {
        name: "Korporativ",
        tagline: "sizning uskunangiz yoki bizniki",
        features: [
          "Ajratilgan uskuna va SLA",
          "On-prem (joyida) o'rnatish yordami",
          "Mahalliy ma'lumotlar qonunlariga muvofiqlik",
        ],
        cta: "biz bilan bog'lanish",
      },
    },
    tierLowLoad: "Past yuklama (arzon narx)",
    tierHighLoad: "Yuqori yuklama (yaxshiroq barqarorlik)",
    perUnitFrom: "{price}dan",
    custom: "kelishilgan",
    perMonth: "/oy",
  },
  openSource: {
    title: "o'zingizning serversiz bulutingizni ishlating",
    body: "21 Cloud avvalo ochiq kodli. Biz ishlatadigan aynan bir xil infratuzilma dasturini o'z uskunangizda ishlating. Uni bepul o'rnating va bulutli xizmatlaringizni bir necha marta bosish orqali on-prem'ga (o'z infratuzilmangizga) o'tkazing.",
    cta: "GitHub ombori",
    terminalRunning: "→ o'z bulutingiz ishlamoqda",
  },
  founder: {
    title: "savollar bormi? asoschimiz bilan gaplashing",
    subtitle:
      "biz Dush-Yaksh 9:00-19:00 ishlaymiz. Ammo shoshilinch ishingiz bo'lsa - xavotir olmang, biz yordamga tayyormiz!",
    role: "21 Cloud asoschisi",
    bio: "5+ yillik Backend va DevOps, seriyali asoschi",
    labels: { email: "email:", phone: "telefon:", telegram: "telegram:", whatsapp: "whatsapp:" },
    regions: {
      uz: "O'zbekiston Respublikasi",
      kz: "Qozog'iston Respublikasi",
      de: "Germaniya",
    },
    cta: {
      title: "siz tayyor bo'lganda biz ham tayyormiz",
      body: "Vaqtni tanlang va to'g'ridan-to'g'ri asoschi bilan gaplashing - o'rtada sotuvchilar jamoasi yo'q.",
      book: "suhbat belgilash",
      telegram: "Telegram'da xabar yozish",
    },
  },
  footer: {
    sharing:
      "21 Cloud veb-saytidan materiallarni ulashganda, iltimos, manbaga havolani ko'rsating (garchi biz buni qat'iy talab qilmasak ham)",
    registration:
      "Ro'yxatdan o'tish: O'zbekiston, Toshkent shahri, Yashnobod tumani, yakka tartibdagi tadbirkor BRASTILOV ALEKSEY MIXAYLOVICH",
    proof:
      "Ro'yxatdan o'tganlikni tasdiqlovchi hujjat va bank o'tkazmasi orqali to'lov tafsilotlari ish kunlarida kontaktlarimizga murojaat qilish orqali taqdim etiladi",
    tosBefore: "Veb-saytda qolishingiz, xizmatlarimizdan foydalanishingiz, materiallarni ulashishingiz bizning xizmat ko'rsatish shartlarimizga rozi ekanligingizni bildiradi: ",
    publicOffer: "Ushbu sahifadagi ma'lumotlar O'zbekiston va Qozog'iston qonunlariga muvofiq ommaviy oferta (taklif) hisoblanmaydi.",
  },
  selector: {
    country: "Mamlakat",
    language: "Til",
    currency: "Valyuta",
  },
  regions: {
    tashkent: "Toshkent",
    almaty: "Olmaota",
    frankfurt: "Frankfurt",
  },
  compare: {
    title: "qanday taqqoslaymiz",
    pingRegionLabel: "Ping (qayerdan)",
    coldStart: "Sovuq ishga tushirish (Cold start)",
    pingCol: "Ping",
    languages: "Runtimelar",
    requests: "1M so'rov uchun",
    provider: "Provayder",
    local: "mahalliy",
  },
  features: {
    title: "nega 21 cloud?",
    subtitle: "Funksiya yozing yoki ko'chiring - serverlar, masshtablash, ishlash vaqti va optimallashtirishni biz o'z zimmamizga olamiz",
    cards: [
      {
        title: "bitta hisob - cheksiz xizmatlar",
        body: "Siz gipotezalaringizni A/B sinovidan o'tkazishingiz, g'oyalaringizni amalga oshirishingiz mumkin - serverlarni masshtablash, yuklamani taqsimlash va boshqa narsalar haqida tashvishlanishga hojat yo'q.",
      },
      {
        title: "loyiha xarajatlarini hisoblash oson",
        body: "Nima uchun serverlarni 24/7 ijaraga olish uchun pul sarflash kerak yoki yuklama ortishini taxmin qilish kerak? Mijozlar ilovangizdan foydalanganda va daromad keltirgandagina pul sarflang, yaxshiroq mahsulot yaratish uchun pulingizni tejang.",
      },
      {
        title: "5-10ms sovuq ishga tushirish",
        body: "AWS Lambda konteynerlari 100ms gacha ishga tushishi va kod 2-5ms davomida bajarilishi mumkin - bu qip-qizil talonchilik! 21 cloud bilan bo'lish - mijozingizning vaqtini va o'z hamyoningizni qadrlashingizni ko'rsatadi.",
      },
      {
        title: "ma'lumotlar sizning hududingizda qoladi",
        body: "Toshkent, Olmaota va Frankfurtda serverlar: qoidalarga mos keling va mijozlaringizga yaqinroq bo'ling.",
      },
      {
        title: "ochiq kodli, cheklovlarsiz (zero lock-in)",
        body: "Xuddi shu dasturni o'z uskunangizda bepul ishlating. Istalgan vaqtda bekor qiling - kodingiz va ma'lumotlaringiz o'zingizda qoladi.",
      },
      {
        title: "mavjud kodingiz bilan ishlaydi",
        body: "Minimal o'zgarishlar qiling (masalan, freymvorkingizga ulagich qo'shish) va u shunchaki ishlaydi! Agar qandaydir qiyinchiliklarga duch kelsangiz - biz bilan bog'laning, ko'chishga yordam beramiz - yodda tuting, bulutli provayderga qaramlik yo'q!",
      },
      {
        title: "kichikroq infratuzilma jamoasi kerak",
        body: "Infratuzilma jamoasi kerak emas, bitta dasturchi ishlab chiqarish xizmatini ishga tushirishi va boshqarishi mumkin - bu xodimlarni yollash xarajatlarini tejaydi.",
      },
    ],
  },
  calc: {
    title: "hisob-kitobingizni baholang",
    memory: "har bir funksiya uchun xotira",
    requests: "oylik so'rovlar",
    execTime: "o'rtacha ishlash vaqti",
    freeTier: "dastlabki {requests} ta so'rov + {compute} GB·s hisoblash har oy bepul",
    total: "sizning bahoingiz",
    breakdown: "hisoblash {compute} · so'rovlar {requests}",
    perMonth: "/oy",
    freeTierLabel: "bepul ta'rif",
  },
};