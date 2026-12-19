import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { ButtonLink } from "../ui/Button";
import { useLocale } from "../../context/LocaleContext";
import { navLang } from "./navData";
import { trackCta } from "../../lib/analytics";

const RUNTIME_REPO = "https://github.com/21-ci/runtime";
const RUNTIME_BENCH = `${RUNTIME_REPO}/blob/main/bench/RESULTS.md`;
const RUNTIME_LICENSE = `${RUNTIME_REPO}/blob/main/LICENSE`;
const RUNTIME_LIMITS = `${RUNTIME_REPO}/blob/main/SECURITY.md#known-limitations`;

const COPY = {
  en: {
    audTitle: "Built for three audiences, equally",
    aud: [
      { t: "Self-hosters", d: "One binary on your own hardware. Start with one node; a cluster is optional.", c: "Self-hosting", h: "/self-hosting" },
      { t: "Platform builders", d: "Embed the runtime in your product: tenants, quotas, scoped keys and operator SDKs.", c: "Embedded runtime", h: "/embedded" },
      { t: "Developers and AI agents", d: "Deploy with the 21ci CLI, the REST API or the MCP endpoint.", c: "Runtime and docs", h: "/docs" },
    ],
    capTitle: "What the runtime does today",
    caps: [
      ["Two executors", "V8 isolates (TypeScript/JavaScript) and WASM components (WASI 0.2). Opt-in warm reuse."],
      ["Triggers", "HTTP, cron and interval schedules, durable queues with DLQ, pub/sub, WebSockets."],
      ["State", "KV, SQLite per service, blobs, durable objects, locks, sealed secrets."],
      ["Multi-tenancy", "Plans and quotas, scoped API keys, per-service ingress and egress rules, SSRF guard."],
      ["Scheduler", "Per-tenant fair queues, CPU and wall-clock limits, memory governor."],
      ["Operations", "OpenAPI 3.1 control API, CLI, MCP endpoint, Prometheus metrics, rollback."],
    ],
    gapTitle: "Current gaps, stated plainly",
    gaps: [
      "Pre-1.0: API and config may change between minor releases.",
      "Prebuilt V8 without its sandbox: a V8 memory bug in guest JS reaches the rt process.",
      "No seccomp or Landlock filtering beyond the basics.",
      "Local-disk storage only; no OTLP export.",
      "Clustering is active-passive and not a zero-data-loss guarantee.",
    ],
    gapLink: "Read the full known limitations",
    benchTitle: "Verified benchmark highlights",
    bench: [
      ["61,754", "req/s", "WASM hello, concurrency 256, warm"],
      ["25,274", "req/s", "JS hello, concurrency 16, warm"],
      ["0.11 ms", "p50", "JS hello, concurrency 1, warm"],
    ],
    benchNote: "Measured with oha on an Apple M4 (10 cores) MacBook Air, load generator on the same machine, hello-world handlers, release build. These are not guarantees or a capacity plan; measure your own workload.",
    benchLink: "Method and full results",
    anyTitle: "Run anywhere: goals versus what is verified",
    goals: "Design goals",
    goalsList: ["Many tenants on commodity hardware", "About 1,000 idle services on 4 vCPU / 2 GiB (a target)", "Laptop, VM, Docker or Kubernetes"],
    verified: "Verified",
    verifiedList: ["Benchmarks above on one Apple M4 laptop", "Release builds run via Homebrew, Docker and install script", "Density target is not yet claimed as measured here"],
    osTitle: "Apache-2.0, source available",
    osBody: "The runtime source is open under the Apache License 2.0. Read it, run it, audit it.",
    src: "View source",
    lic: "License",
    ctaTitle: "Run a node and deploy your first service",
    cta: "Start with self-hosting",
  },
  ru: {
    audTitle: "Для трёх аудиторий, на равных",
    aud: [
      { t: "Self-hosting", d: "Один бинарник на вашем железе. Начните с одного узла; кластер по желанию.", c: "Self-hosting", h: "/self-hosting" },
      { t: "Строители платформ", d: "Встройте рантайм в продукт: тенанты, квоты, ключи с областями и SDK оператора.", c: "Встраиваемый рантайм", h: "/embedded" },
      { t: "Разработчики и ИИ-агенты", d: "Деплой через CLI 21ci, REST API или MCP-эндпоинт.", c: "Рантайм и документация", h: "/docs" },
    ],
    capTitle: "Что рантайм умеет сегодня",
    caps: [
      ["Два исполнителя", "V8-изоляты (TypeScript/JavaScript) и WASM-компоненты (WASI 0.2). Тёплое переиспользование по желанию."],
      ["Триггеры", "HTTP, расписания cron и interval, надёжные очереди с DLQ, pub/sub, WebSocket."],
      ["Состояние", "KV, SQLite на сервис, blob, durable objects, блокировки, зашифрованные секреты."],
      ["Мультитенантность", "Тарифы и квоты, ключи с областями, правила ingress/egress на сервис, защита от SSRF."],
      ["Планировщик", "Честные очереди по тенантам, лимиты CPU и времени, регулятор памяти."],
      ["Эксплуатация", "Control API OpenAPI 3.1, CLI, MCP, метрики Prometheus, откат."],
    ],
    gapTitle: "Текущие ограничения — прямо",
    gaps: [
      "До 1.0: API и конфиг могут меняться между минорными релизами.",
      "Готовый V8 без собственной песочницы: ошибка памяти V8 в гостевом JS достигает процесса rt.",
      "Нет seccomp и Landlock сверх базовых мер.",
      "Только локальный диск; нет экспорта OTLP.",
      "Кластер активно-пассивный и не гарантирует отсутствие потери данных.",
    ],
    gapLink: "Полный список известных ограничений",
    benchTitle: "Проверенные результаты бенчмарков",
    bench: [
      ["61 754", "запр/с", "WASM hello, конкурентность 256, тёплый"],
      ["25 274", "запр/с", "JS hello, конкурентность 16, тёплый"],
      ["0,11 мс", "p50", "JS hello, конкурентность 1, тёплый"],
    ],
    benchNote: "Замер oha на MacBook Air с Apple M4 (10 ядер), генератор нагрузки на той же машине, обработчики hello-world, release-сборка. Это не гарантии и не план ёмкости; замерьте свою нагрузку.",
    benchLink: "Методика и полные результаты",
    anyTitle: "Запуск где угодно: цели и проверенное",
    goals: "Цели проекта",
    goalsList: ["Много тенантов на обычном железе", "Около 1000 простаивающих сервисов на 4 vCPU / 2 GiB (цель)", "Ноутбук, VM, Docker или Kubernetes"],
    verified: "Проверено",
    verifiedList: ["Бенчмарки выше на одном ноутбуке Apple M4", "Release-сборки запускаются через Homebrew, Docker и скрипт установки", "Целевая плотность здесь как измеренная не заявляется"],
    osTitle: "Apache-2.0, исходный код открыт",
    osBody: "Исходный код рантайма открыт под лицензией Apache 2.0. Читайте, запускайте, аудируйте.",
    src: "Исходный код",
    lic: "Лицензия",
    ctaTitle: "Запустите узел и задеплойте первый сервис",
    cta: "Начать с self-hosting",
  },
  uz: {
    audTitle: "Uch auditoriya uchun, teng darajada",
    aud: [
      { t: "Self-hosting", d: "O'z uskunangizda bitta binar fayl. Bitta tugundan boshlang; klaster ixtiyoriy.", c: "Self-hosting", h: "/self-hosting" },
      { t: "Platforma quruvchilar", d: "Runtime'ni mahsulotingizga joylang: tenantlar, kvotalar, cheklangan kalitlar va operator SDK.", c: "Embedded runtime", h: "/embedded" },
      { t: "Dasturchilar va AI agentlar", d: "21ci CLI, REST API yoki MCP orqali deploy qiling.", c: "Runtime va hujjatlar", h: "/docs" },
    ],
    capTitle: "Runtime bugun nima qiladi",
    caps: [
      ["Ikki ijrochi", "V8 izolyatlar (TypeScript/JavaScript) va WASM komponentlar (WASI 0.2). Ixtiyoriy issiq qayta ishlatish."],
      ["Triggerlar", "HTTP, cron va interval jadvallar, DLQ bilan barqaror navbatlar, pub/sub, WebSocket."],
      ["Holat", "KV, har servisga SQLite, blob, durable objects, qulflar, shifrlangan sirlar."],
      ["Multi-tenantlik", "Tariflar va kvotalar, cheklangan kalitlar, servis uchun ingress/egress qoidalari, SSRF himoyasi."],
      ["Rejalashtiruvchi", "Tenant bo'yicha adolatli navbatlar, CPU va vaqt limitlari, xotira boshqaruvchisi."],
      ["Ekspluatatsiya", "OpenAPI 3.1 control API, CLI, MCP, Prometheus metrikalari, rollback."],
    ],
    gapTitle: "Hozirgi kamchiliklar, ochiq aytamiz",
    gaps: [
      "1.0 gacha: API va konfiguratsiya minor relizlarda o'zgarishi mumkin.",
      "Tayyor V8 o'z sandboxisiz: mehmon JS'dagi V8 xotira xatosi rt jarayoniga yetadi.",
      "Asosiy choralardan tashqari seccomp va Landlock yo'q.",
      "Faqat lokal disk; OTLP eksporti yo'q.",
      "Klaster aktiv-passiv va ma'lumot yo'qotilmasligini kafolatlamaydi.",
    ],
    gapLink: "Ma'lum cheklovlarning to'liq ro'yxati",
    benchTitle: "Tekshirilgan benchmark natijalari",
    bench: [
      ["61 754", "so'rov/s", "WASM hello, parallellik 256, issiq"],
      ["25 274", "so'rov/s", "JS hello, parallellik 16, issiq"],
      ["0,11 ms", "p50", "JS hello, parallellik 1, issiq"],
    ],
    benchNote: "oha bilan Apple M4 (10 yadro) MacBook Air'da o'lchandi, yuklama generatori o'sha mashinada, hello-world handlerlar, release build. Bu kafolat yoki sig'im rejasi emas; o'z yukingizni o'lchang.",
    benchLink: "Usul va to'liq natijalar",
    anyTitle: "Istalgan joyda ishlash: maqsadlar va tekshirilgani",
    goals: "Dizayn maqsadlari",
    goalsList: ["Oddiy uskunada ko'p tenant", "4 vCPU / 2 GiB'da taxminan 1000 bo'sh servis (maqsad)", "Noutbuk, VM, Docker yoki Kubernetes"],
    verified: "Tekshirilgan",
    verifiedList: ["Yuqoridagi benchmarklar bitta Apple M4 noutbukda", "Release buildlar Homebrew, Docker va o'rnatish skripti orqali ishlaydi", "Zichlik maqsadi bu yerda o'lchangan deb da'vo qilinmaydi"],
    osTitle: "Apache-2.0, manba ochiq",
    osBody: "Runtime manba kodi Apache License 2.0 ostida ochiq. O'qing, ishga tushiring, audit qiling.",
    src: "Manba kodi",
    lic: "Litsenziya",
    ctaTitle: "Tugunni ishga tushiring va birinchi servisni deploy qiling",
    cta: "Self-hosting bilan boshlash",
  },
} as const;

const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-6";
const link = "text-[#168BCE] underline-offset-4 hover:underline";

export default function HomeProof() {
  const { language } = useLocale();
  const t = COPY[navLang(language)];
  const prefix = language === "en" ? "" : `/${language}`;
  const to = (h: string) => `${prefix}${h}`;

  return (
    <section id="proof" className="scroll-mt-24 py-20 sm:py-28">
      <Container className="space-y-20">
        <div>
          <SectionHeading>{t.audTitle}</SectionHeading>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {t.aud.map((a) => (
              <div key={a.t} className={card}>
                <h3 className="text-xl font-semibold text-white">{a.t}</h3>
                <p className="mt-3 text-white/75">{a.d}</p>
                <a
                  href={to(a.h)}
                  className={`${link} mt-4 inline-block font-medium`}
                  onClick={() => trackCta("open_source", `audience_${a.h.slice(1)}`)}
                >
                  {a.c} →
                </a>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionHeading>{t.capTitle}</SectionHeading>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.caps.map(([h, d]) => (
              <div key={h} className={card}>
                <h3 className="font-semibold text-white">{h}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-400/[0.05] p-6">
            <h3 className="font-semibold text-amber-200">{t.gapTitle}</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/75">
              {t.gaps.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <a href={RUNTIME_LIMITS} target="_blank" rel="noreferrer" className={`${link} mt-4 inline-block text-sm`}>
              {t.gapLink} ↗
            </a>
          </div>
        </div>

        <div>
          <SectionHeading>{t.benchTitle}</SectionHeading>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {t.bench.map(([n, u, d]) => (
              <div key={d} className={card}>
                <p className="text-4xl font-bold text-white">
                  {n} <span className="text-base font-medium text-white/60">{u}</span>
                </p>
                <p className="mt-2 text-sm text-white/70">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-sm text-white/60">{t.benchNote}</p>
          <a href={RUNTIME_BENCH} target="_blank" rel="noreferrer" className={`${link} mt-2 inline-block text-sm`}>
            {t.benchLink} ↗
          </a>
        </div>

        <div>
          <SectionHeading>{t.anyTitle}</SectionHeading>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className={card}>
              <h3 className="font-semibold text-white">{t.goals}</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/75">
                {t.goalsList.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
            <div className={card}>
              <h3 className="font-semibold text-white">{t.verified}</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/75">
                {t.verifiedList.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className={`${card} flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <h3 className="text-xl font-semibold text-white">{t.osTitle}</h3>
            <p className="mt-2 max-w-xl text-white/75">{t.osBody}</p>
            <p className="mt-3 text-sm">
              <a href={RUNTIME_REPO} target="_blank" rel="noreferrer" className={link}>{t.src} ↗</a>
              {" · "}
              <a href={RUNTIME_LICENSE} target="_blank" rel="noreferrer" className={link}>{t.lic} ↗</a>
            </p>
          </div>
        </div>

        <div className="text-center">
          <h3 className="text-2xl font-bold text-white sm:text-3xl">{t.ctaTitle}</h3>
          <ButtonLink href={to("/self-hosting")} size="lg" className="mt-6" onClick={() => trackCta("open_source", "final_cta")}>
            {t.cta}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
