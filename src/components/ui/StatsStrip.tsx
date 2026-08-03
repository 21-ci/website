import { useTheme } from "../../context/ThemeContext";
import { useReveal } from "../../hooks/useReveal";

const STATS = [
  { value: "1 ms", label: "cold start" },
  { value: "70%", label: "cheaper than Lambda" },
  { value: "4", label: "regions" },
  { value: "2 min", label: "avg deploy" },
];

export function StatsStrip() {
  const { theme } = useTheme();
  const L = theme === "light";
  const ref = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`s-reveal mx-auto max-w-4xl border-y px-6 py-5 ${
        L ? "border-gray-200/70" : "border-white/8"
      }`}
    >
      <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:gap-y-0">
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col items-center gap-0.5 text-center ${
              i < STATS.length - 1
                ? L
                  ? "sm:border-r sm:border-gray-200/70"
                  : "sm:border-r sm:border-white/8"
                : ""
            }`}
          >
            <span
              className={`font-mono text-2xl font-bold tabular-nums ${
                L ? "text-gray-900" : "text-white"
              }`}
            >
              {s.value}
            </span>
            <span
              className={`text-xs uppercase tracking-widest ${
                L ? "text-gray-400" : "text-white/40"
              }`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
