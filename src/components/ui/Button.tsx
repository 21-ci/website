import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";
import { useTheme } from "../../context/ThemeContext";

type Variant = "primary" | "dark" | "outline";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium " +
  "transition-all duration-200 cursor-pointer select-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue " +
  "active:scale-[0.97]";

const sizes: Record<Size, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

function variantClass(variant: Variant, light: boolean): string {
  if (variant === "primary") {
    return light
      ? "btn-primary bg-gray-900 text-white hover:bg-gray-700 hover:shadow-glow-blue"
      : "btn-primary bg-white text-ink hover:bg-mist hover:shadow-glow-blue";
  }
  if (variant === "dark") {
    return light
      ? "btn-dark bg-gray-900 text-white hover:bg-gray-700 hover:shadow-glow-green border border-gray-700"
      : "btn-dark bg-ink text-white hover:bg-ink-soft hover:shadow-glow-green border border-white/10";
  }
  // outline
  return light
    ? "btn-outline bg-transparent border border-gray-300 text-gray-700 hover:border-gray-500 hover:bg-gray-50"
    : "btn-outline bg-transparent border border-white/25 text-white hover:border-white/60 hover:bg-white/5";
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;
type LinkProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function Button({ variant = "primary", size = "md", className = "", children, ...rest }: ButtonProps) {
  const { theme } = useTheme();
  const L = theme === "light";
  return (
    <button className={`${base} ${variantClass(variant, L)} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({ variant = "primary", size = "md", className = "", children, ...rest }: LinkProps) {
  const { theme } = useTheme();
  const L = theme === "light";
  return (
    <a className={`${base} ${variantClass(variant, L)} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </a>
  );
}
