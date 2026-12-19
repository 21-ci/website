import { Container } from "../ui/Container";
import { useLocale } from "../../context/LocaleContext";

type Lang = "en" | "ru" | "uz";

const COPY: Record<Lang, {
  eyebrow: string; title: string; sub: string;
  steps: { k: string; h: string; p: string }[];
  compare: string; proc: string; procP: string; shared: string; sharedP: string; note: string;
}> = {
  en: {
    eyebrow: "Infrastructure", title: "From code to running service",
    sub: "One handler, one deploy, one runtime that executes it.",
    steps: [
      { k: "01", h: "Write", p: "A handler that takes a Request and returns a Response." },
      { k: "02", h: "Deploy", p: "Publish the module to the runtime, hosted or your own." },
      { k: "03", h: "Run", p: "The runtime invokes it on HTTP, schedule or queue triggers." },
    ],
    compare: "Two ways to run code",
    proc: "Process per service", procP: "Each service owns a whole process, kept running whether or not it has traffic.",
    shared: "Shared runtime", sharedP: "Many services are loaded into one runtime that dispatches each request to the right handler.",
    note: "Conceptual diagram.",
  },
  ru: {
    eyebrow: "Инфраструктура", title: "От кода до работающего сервиса",
    sub: "Один обработчик, один деплой, один рантайм, который его исполняет.",
    steps: [
      { k: "01", h: "Напишите", p: "Обработчик, принимающий Request и возвращающий Response." },
      { k: "02", h: "Задеплойте", p: "Опубликуйте модуль в рантайме: облачном или своём." },
      { k: "03", h: "Запустите", p: "Рантайм вызывает его по HTTP, расписанию или очереди." },
    ],
    compare: "Два способа запускать код",
    proc: "Процесс на сервис", procP: "У каждого сервиса свой процесс, который работает независимо от трафика.",
    shared: "Общий рантайм", sharedP: "Много сервисов загружены в один рантайм, который направляет каждый запрос в нужный обработчик.",
    note: "Концептуальная схема.",
  },
  uz: {
    eyebrow: "Infratuzilma", title: "Koddan ishlayotgan servisgacha",
    sub: "Bitta handler, bitta deploy, uni bajaradigan bitta runtime.",
    steps: [
      { k: "01", h: "Yozing", p: "Request qabul qilib, Response qaytaradigan handler." },
      { k: "02", h: "Deploy qiling", p: "Modulni runtime'ga joylang: hosted yoki o'zingizniki." },
      { k: "03", h: "Ishga tushiring", p: "Runtime uni HTTP, jadval yoki navbat orqali chaqiradi." },
    ],
    compare: "Kodni ishga tushirishning ikki usuli",
    proc: "Servis uchun alohida process", procP: "Har bir servis o'z processiga ega va trafikdan qat'i nazar ishlab turadi.",
    shared: "Umumiy runtime", sharedP: "Ko'p servislar bitta runtime'ga yuklanadi va u har bir so'rovni kerakli handler'ga yo'naltiradi.",
    note: "Konseptual sxema.",
  },
};

function Box({ tone, label }: { tone: "blue" | "green"; label: string }) {
  const c = tone === "blue" ? "border-[#168BCE]/50 bg-[#168BCE]/10" : "border-[#49B950]/50 bg-[#49B950]/10";
  return <div className={`rounded-md border px-2 py-1.5 text-center font-mono text-[11px] text-ink/70 dark:text-white/70 ${c}`}>{label}</div>;
}

export function InfrastructureIntro() {
  const { language } = useLocale();
  const t = COPY[(language as Lang) in COPY ? (language as Lang) : "en"];

  return (
    <section id="infrastructure" className="py-20 sm:py-28">
      <Container>
        <p className="font-mono text-xs uppercase tracking-widest text-[#168BCE]">{t.eyebrow}</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">{t.title}</h2>
        <p className="mt-4 max-w-xl text-ink/65 dark:text-white/55">{t.sub}</p>

        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {t.steps.map((s, i) => (
            <li key={s.k} className="rounded-xl border border-ink/10 bg-white p-6 dark:border-white/10 dark:bg-white/[0.03]">
              <span className={`font-mono text-sm font-semibold ${i === 2 ? "text-[#49B950]" : "text-[#168BCE]"}`}>{s.k}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink dark:text-white">{s.h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/65 dark:text-white/55">{s.p}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-16 text-xl font-semibold text-ink dark:text-white">{t.compare}</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-ink/10 p-6 dark:border-white/10">
            <div className="grid grid-cols-3 gap-3" aria-hidden>
              {["A", "B", "C"].map((n) => (
                <div key={n} className="space-y-2 rounded-lg border border-dashed border-ink/20 p-2 dark:border-white/20">
                  <div className="text-center font-mono text-[10px] text-ink/40 dark:text-white/35">process</div>
                  <Box tone="blue" label={`svc ${n}`} />
                </div>
              ))}
            </div>
            <h4 className="mt-5 font-semibold text-ink dark:text-white">{t.proc}</h4>
            <p className="mt-1 text-sm text-ink/65 dark:text-white/55">{t.procP}</p>
          </div>
          <div className="rounded-xl border border-[#49B950]/40 bg-[#49B950]/[0.04] p-6">
            <div className="space-y-2 rounded-lg border border-dashed border-[#49B950]/50 p-2" aria-hidden>
              <div className="text-center font-mono text-[10px] text-ink/40 dark:text-white/35">runtime</div>
              <div className="grid grid-cols-3 gap-3">
                {["A", "B", "C"].map((n) => <Box key={n} tone="green" label={`svc ${n}`} />)}
              </div>
            </div>
            <h4 className="mt-5 font-semibold text-ink dark:text-white">{t.shared}</h4>
            <p className="mt-1 text-sm text-ink/65 dark:text-white/55">{t.sharedP}</p>
          </div>
        </div>
        <p className="mt-4 font-mono text-xs text-ink/40 dark:text-white/35">{t.note}</p>
      </Container>
    </section>
  );
}

export default InfrastructureIntro;
