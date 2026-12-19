import type { ReactNode } from "react";

export type Theme = "dark" | "light";
interface ThemeContextValue { theme: Theme; toggle: () => void; }
export function ThemeProvider({ children }: { children: ReactNode }) { return <>{children}</>; }
export const useTheme = (): ThemeContextValue => ({ theme: "dark", toggle: () => {} });
