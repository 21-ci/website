import { Link } from "react-router-dom";
import { useLocale } from "../../context/LocaleContext";
import { trackCta } from "../../lib/analytics";
import RuntimeArt from "./RuntimeArt";
import "../../landing.css";

type Lang = "en" | "ru" | "uz";

const DEMO_ENABLED = import.meta.env.VITE_PUBLIC_DEMO_ENABLED === "true";

const COPY: Record<Lang, {
  kicker: string; demoCta: string; title: string; accent: string; sub: string; cta: string;
  how: string; howTitle: string; steps: [string, string][];
  runtime: string; selfHost: string; demo: string; playground: string;
}> = {
  en: {
    kicker: "Open-source serverless runtime", title: "Run more.", accent: "On less.",
    sub: "Deploy apps without managing servers. Run more services on the hardware you already own.",
    cta: "Open playground", demoCta: "Deploy Telegram demo",
    how: "How it works", howTitle: "From function to endpoint in three steps.",
    steps: [
      ["Write a handler", "A plain function that takes a Request and returns a Response."],
      ["Deploy it", "Push to the hosted cloud or to your own server. Same runtime either way."],
      ["Call the endpoint", "Every handler gets an HTTP URL, started on demand and idle at zero."],
    ],
    runtime: "Runtime", selfHost: "Self-hosting", demo: "Try the demo admin", playground: "Playground",
  },
  ru: {
    kicker: "Open-source serverless-рантайм", title: "Больше задач.", accent: "Меньше ресурсов.",
    sub: "Разворачивайте приложения без управления серверами. Запускайте больше сервисов на железе, которое у вас уже есть.",
    cta: "Открыть playground", demoCta: "Запустить Telegram-демо",
    how: "Как это работает", howTitle: "От функции до endpoint за три шага.",
    steps: [
      ["Напишите обработчик", "Обычная функция: принимает Request и возвращает Response."],
      ["Разверните", "В облаке или на своём сервере. Рантайм один и тот же."],
      ["Вызовите endpoint", "У каждого обработчика есть HTTP-адрес: запуск по запросу, в простое ноль."],
    ],
    runtime: "Рантайм", selfHost: "Self-hosting", demo: "Демо-админка", playground: "Playground",
  },
  uz: {
    kicker: "Open-source serverless runtime", title: "Ko'proq ishlang.", accent: "Kamroq resurs bilan.",
    sub: "Serverlarni boshqarmasdan ilovalarni joylashtiring. Mavjud uskunangizda ko'proq servis ishga tushiring.",
    cta: "Playground'ni ochish", demoCta: "Telegram demoni ishga tushirish",
    how: "Qanday ishlaydi", howTitle: "Funksiyadan endpointgacha uch qadamda.",
    steps: [
      ["Handler yozing", "Request qabul qilib Response qaytaradigan oddiy funksiya."],
      ["Deploy qiling", "Hosted cloudga yoki o'z serveringizga. Runtime bir xil."],
      ["Endpointni chaqiring", "Har bir handlerga HTTP URL beriladi: so'rov bilan ishga tushadi."],
    ],
    runtime: "Runtime", selfHost: "Self-hosting", demo: "Demo admin", playground: "Playground",
  },
};

export function Hero() {
  const { language } = useLocale();
  const t = COPY[(language as Lang) in COPY ? (language as Lang) : "en"];
  const primary = DEMO_ENABLED
    ? { to: "/demo-admin", label: t.demoCta, id: "demo_admin" }
    : { to: "/playground", label: t.cta, id: "playground" };
  const preview = { to: "/playground", label: t.playground, id: "playground_preview" };

  return (
    <div className="lp">
      <div className="lp-wrap">
        <section id="hero" className="lp-hero">
          <div>
            <p className="lp-kicker">{t.kicker}</p>
            <h1><span>{t.title}</span><span>{t.accent}</span></h1>
            <p className="lp-sub">{t.sub}</p>
            <div className="lp-cta">
              <Link to={primary.to} className="lp-btn" onClick={() => trackCta("hero", primary.id)}>{primary.label}</Link>
              <Link to="/self-hosting" className="lp-link" onClick={() => trackCta("hero", "self_hosting")}>{t.selfHost}</Link>
            </div>
          </div>
          <div className="lp-art"><RuntimeArt /></div>
        </section>

        <section id="how" className="lp-how">
          <div>
            <p className="lp-kicker">{t.how}</p>
            <h2>{t.howTitle}</h2>
            <div className="lp-links">
              <Link to="/runtime" className="lp-link" onClick={() => trackCta("hero", "runtime")}>{t.runtime} →</Link>
              <Link to="/self-hosting" className="lp-link" onClick={() => trackCta("hero", "self_hosting")}>{t.selfHost} →</Link>
              <Link to={preview.to} className="lp-link" onClick={() => trackCta("hero", preview.id)}>{preview.label} →</Link>
            </div>
          </div>
          <ol className="lp-steps">
            {t.steps.map(([h, p]) => (
              <li key={h}><div><b>{h}</b><p>{p}</p></div></li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

export default Hero;
