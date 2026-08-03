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
    titlePrefix: "21 cloud —",
    rotatingPhrases: [
      "arzon, ochiq kodli bulut",
      "foydalanganingiz uchun to'lov buluti",
      "to'g'ri ishlangan serverless",
      "AI-sandbox platformasi",
      "o'z serveringizda joylashtirish yechimi",
    ],
    titleSuffix: "biznesingiz uchun",
    subtitle: "Shunchaki kodingizni keltiring va biz uni siz uchun joylashtiramiz. Siz faqat u ishlab turganda to'laysiz, VPS kabi bo'sh turgan vaqt uchun emas.",
    features: [
      {
        lead: "Kodni yukla va uch",
        text: ": repozitoriyni ulang — biz yig'amiz, deploy qilamiz va ishga tushiramiz. Ijaraga olib, sozlab, parvarish qiladigan serverlar yo'q.",
      },
      {
        lead: "Faqat foydalanilganda to'lang",
        text: ": haqiqiy ishlash vaqti millisekundgacha aniqlik bilan hisoblanadi. Bo'sh turish hech narsa turmaydi — 24/7 ijaraga olingan VPS'dan farqli o'laroq.",
      },
      {
        lead: "70% gacha arzon",
        text: ": AWS Lambda kabi foydalanganingiz uchun to'lov modeli, lekin ancha arzon — va 1 ms sovuq start bilan.",
      },
    ],
    ctaPrimary: "suhbat belgilash",
    ctaSecondary: "GitHub",
    footnote: "Boshlash uchun karta kerak emas. Korporativ mijozlar uchun premium qo'llab-quvvatlash va SLA mavjud.",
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
    dubai: "Dubay",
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
    title: "va yana bir nechta yoqadigan narsa",
    subtitle: "Tezlik va narxdan tashqari — kundalik ishni yoqimliroq qiladigan tafsilotlar.",
    cards: [
      {
        title: "bitta hisob - cheksiz xizmatlar",
        body: "Barcha ilovalar, API va cron-vazifalar bitta login va bitta hisob ostida. Yangi xizmat soniyalarda ishga tushadi - A/B sinov uchun qulay.",
      },
      {
        title: "ma'lumotlar sizning hududingizda qoladi",
        body: "Toshkent, Olmaota va Frankfurtda serverlar: mahalliy ma'lumot qonunlariga rioya qiling va mijozlaringizga yaqinroq bo'ling.",
      },
      {
        title: "mavjud kodingiz bilan ishlaydi",
        body: "Minimal o'zgarishlar (masalan, freymvorkingizga ulagich) - va hammasi ishlaydi. Qiyinchilik bo'lsa - ko'chishga yordam beramiz, hech qanday vendorga qaramlik yo'q.",
      },
    ],
  },
  whatIsServerless: {
    label: "serverless nima?",
    title: "serversiz serverlar",
    intro: "VPS'ni bilasiz: mashina ijaraga olasiz, uni 24/7 yoqib turasiz, yangilaysiz, masshtablaysiz va tashrif bor-yo'qligidan qat'i nazar to'laysiz. Serverless buni ag'daradi — siz faqat kodni yuklaysiz, platforma esa uni talab bo'yicha, faqat so'rov kelganda ishga tushiradi. Boshqaradigan narsa yo'q. Mana bu nimani o'zgartiradi:",
    cards: [
      {
        title: "tezroq chiqaring",
        body: "Infratuzilma bilan ovora bo'lmang — git push'dan ishlaydigan URL'gacha soniyalarda. Provisioning, Dockerfile, CI sozlash yo'q. G'oyani o'sha kuni sinab ko'ring.",
      },
      {
        title: "DevOps yollash shart emas",
        body: "Tunda soat 3 da himoya qilinadigan, patch qilinadigan serverlar yo'q. Bitta dasturchi ishlab chiqarish xizmatini yuritadi — bu siz to'lamaydigan butun maosh.",
      },
      {
        title: "o'zi masshtablanadi",
        body: "Trafik yo'qmi? Nolgacha masshtablanadi va hech narsa turmaydi. To'satdan ko'payishmi? Avtomatik ravishda minglab nusxa ochadi — balanser va quvvat rejalashtirishsiz.",
      },
    ],
  },
  reimagined: {
    label: "serverless, qayta o'ylangan",
    title: "serverless'dagi barcha muammolar — hal qilindi, va yana ko'proq!",
    subtitle: "Jamoalar yoqtirgan «foydalanganingiz uchun to'lov» modelini saqlaymiz va ularni serverlarga qaytishga majbur qilgan «soliq»ni olib tashlaymiz.",
    problemsTitle: "eski serverless",
    solutionsTitle: "21 cloud",
    rows: [
      { problem: "O'sish bilan qimmatlashadi", solution: "Avto-optimizatsiya — yuqori yukda konteynerlar bilan arzonroq" },
      { problem: "Uzoq sovuq start (100–500 ms)", solution: "Ko'p ilovalar uchun 1 ms" },
      { problem: "Vendorga bog'lanish", solution: "Ochiq kodli — istalgan joyda ishlating" },
      { problem: "Resurs talab qiladi", solution: "Hozirgi dasturdan 5–15× zichroq" },
      { problem: "Cheklangan framework qo'llab-quvvatlashi", solution: "Ochiq framework ekotizimi, edge uchun moslangan" },
    ],
    bonusTitle: "va yana ko'proq",
    bonus: [
      "Interfeys va funksionallikni qulay A/B sinash",
      "Sizning hududingizda — Toshkent, Olmaota, Dubay, Frankfurt (va so'rov bo'yicha boshqalar!)",
      "Hammasi jamlangan — biz ishlab chiqqan freymvorklardan biznes vazifalaringiz uchun foydalaning",
    ],
  },
  trust: {
    eyebrow: "21 Cloud'da quruvchi jamoalar bizga ishonadi",
    regions: "Mahsulotlar O'zbekiston · Qozog'iston · BAA · Germaniyada ishlaydi",
    placeholder: "Erta kirish hamkorlari logotiplari tez orada",
  },
  quickStart: {
    label: "tez boshlash",
    title: "2 daqiqada ishlab chiqarishda",
    subtitle: "Stekni tanlang, snippetni nusxalang, push qiling. Butun deploy shu.",
    viewRepo: "Repozitoriyni ochish",
  },
  shipAnything: {
    label: "istalgan stek",
    title: "allaqachon yozayotganingizni ishga tushiring",
    subtitle: "Tilingiz, freymvorkingiz — 21 Cloud uni o'zgarishsiz ishga tushiradi.",
    note: "O'zingiznikini topmadingizmi? Yangi rantaymlar har oy chiqadi — bizga yozing.",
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