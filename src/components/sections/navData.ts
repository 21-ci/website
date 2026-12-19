export type NavLang = "en" | "ru" | "uz";
export interface NavItem { href: string; label: Record<NavLang, string> }
export interface NavGroup { id: string; label: Record<NavLang, string>; items: NavItem[] }

const i = (en: string, ru: string, uz: string): Record<NavLang, string> => ({ en, ru, uz });

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "product",
    label: i("Product", "Продукт", "Mahsulot"),
    items: [
      { href: "/runtime", label: i("Runtime", "Рантайм", "Runtime") },
      { href: "/console", label: i("Console", "Консоль", "Konsol") },
      { href: "/cloud", label: i("Cloud", "Облако", "Bulut") },
      { href: "/pricing", label: i("Pricing", "Цены", "Narxlar") },
    ],
  },
  {
    id: "solutions",
    label: i("Solutions", "Решения", "Yechimlar"),
    items: [
      { href: "/self-hosting", label: i("Self-hosting", "Self-hosting", "Self-hosting") },
      { href: "/providers", label: i("Providers", "Провайдеры", "Provayderlar") },
      { href: "/embedded", label: i("Embedded", "Embedded", "Embedded") },
      { href: "/edge", label: i("Edge", "Edge", "Edge") },
    ],
  },
  {
    id: "developers",
    label: i("Developers", "Разработчикам", "Dasturchilar"),
    items: [
      { href: "/playground", label: i("Playground", "Playground", "Playground") },
      { href: "/docs", label: i("Docs", "Документация", "Hujjatlar") },
      { href: "/download", label: i("Downloads", "Загрузки", "Yuklab olish") },
      { href: "/ai", label: i("AI & MCP", "AI и MCP", "AI va MCP") },
      { href: "/templates", label: i("Templates", "Шаблоны", "Shablonlar") },
    ],
  },
  {
    id: "resources",
    label: i("Resources", "Ресурсы", "Resurslar"),
    items: [
      { href: "/benchmarks", label: i("Benchmarks", "Бенчмарки", "Benchmarklar") },
      { href: "/blog", label: i("Blog", "Блог", "Blog") },
      { href: "/changelog", label: i("Changelog", "Список изменений", "O'zgarishlar") },
      { href: "/roadmap", label: i("Roadmap", "Дорожная карта", "Yo'l xaritasi") },
      { href: "/status", label: i("Status", "Статус", "Holat") },
      { href: "/about", label: i("About", "О нас", "Biz haqimizda") },
      { href: "/contact", label: i("Contact", "Контакты", "Aloqa") },
      { href: "/security", label: i("Security", "Безопасность", "Xavfsizlik") },
    ],
  },
];

export const navLang = (l: string): NavLang => (l === "ru" || l === "uz" ? l : "en");
