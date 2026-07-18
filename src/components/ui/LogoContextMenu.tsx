import { useState, useEffect, useRef, useCallback } from "react";
import markRaw from "../../assets/logos/logo-mark.svg?raw";
import infraRaw from "../../assets/logos/logo-infra.svg?raw";

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  action: () => Promise<void> | void;
}

function LogoIcon() {
  return (
    <svg viewBox="0 0 200 150" className="size-4" fill="none" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M47 72c0-11.8 9.6-21.3 21.4-21.3S89.8 60.1 89.8 72c0 11.8-9.6 21.3-21.4 21.3C56.6 93.2 47 83.7 47 72Zm21.4-40.1C46.4 32 28.4 49.8 28.4 71.9s18 39.9 40.1 39.9c7.6 0 14.6-2.1 20.7-5.7 5.6 25.1 27.9 43.9 54.7 43.9C174.9 150 200 124.8 200 93.8s-25.1-56.2-56.1-56.2c-15.5 0-29.5 6.3-39.7 16.5C97.7 41 84.1 32 68.4 32Zm38 61.8c0-20.8 16.8-37.6 37.5-37.6s37.5 16.8 37.5 37.6-16.8 37.6-37.5 37.6-37.5-16.8-37.5-37.6Z" fill="#0C8CE9"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M78.7 51.4C78.7 33.3 93.3 18.6 111.3 18.6S143.9 33.3 143.9 51.4s-14.6 32.7-32.6 32.7S78.7 69.5 78.7 51.4ZM111.3 0C83 0 60 23 60 51.4c0 4.1.5 8.1 1.4 12-5.1-2-10.7-3.1-16.6-3.1C20 60.2 0 80.3 0 105.1 0 129.9 20 150 44.8 150s44.8-20.1 44.8-44.9c0-2.5-.2-5-.6-7.4 6.7 3.2 14.2 5.1 22.2 5.1 28.4 0 51.3-23 51.3-51.4S139.7 0 111.3 0ZM18.7 105.1c0-14.5 11.7-26.3 26.1-26.3s26.1 11.8 26.1 26.3-11.7 26.3-26.1 26.3-26.1-11.8-26.1-26.3Z" fill="#4AC44F"/>
    </svg>
  );
}

function InfraIcon() {
  return (
    <svg viewBox="0 0 200 150" className="size-4" fill="none" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M47 72c0-11.8 9.6-21.3 21.4-21.3S89.8 60.1 89.8 72c0 11.8-9.6 21.3-21.4 21.3C56.6 93.2 47 83.7 47 72Zm21.4-40.1C46.4 32 28.4 49.8 28.4 71.9s18 39.9 40.1 39.9c7.6 0 14.6-2.1 20.7-5.7 5.6 25.1 27.9 43.9 54.7 43.9C174.9 150 200 124.8 200 93.8s-25.1-56.2-56.1-56.2c-15.5 0-29.5 6.3-39.7 16.5C97.7 41 84.1 32 68.4 32Zm38 61.8c0-20.8 16.8-37.6 37.5-37.6s37.5 16.8 37.5 37.6-16.8 37.6-37.5 37.6-37.5-16.8-37.5-37.6Z" fill="white" fillOpacity="0.5"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M78.7 51.4C78.7 33.3 93.3 18.6 111.3 18.6S143.9 33.3 143.9 51.4s-14.6 32.7-32.6 32.7S78.7 69.5 78.7 51.4ZM111.3 0C83 0 60 23 60 51.4c0 4.1.5 8.1 1.4 12-5.1-2-10.7-3.1-16.6-3.1C20 60.2 0 80.3 0 105.1 0 129.9 20 150 44.8 150s44.8-20.1 44.8-44.9c0-2.5-.2-5-.6-7.4 6.7 3.2 14.2 5.1 22.2 5.1 28.4 0 51.3-23 51.3-51.4S139.7 0 111.3 0ZM18.7 105.1c0-14.5 11.7-26.3 26.1-26.3s26.1 11.8 26.1 26.3-11.7 26.3-26.1 26.3-26.1-11.8-26.1-26.3Z" fill="white"/>
    </svg>
  );
}

export function LogoContextMenu({ children }: { children: React.ReactNode }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setPos(null), []);

  const copy = useCallback(async (svg: string, key: string) => {
    await navigator.clipboard.writeText(svg);
    setCopied(key);
    setTimeout(() => { setCopied(null); close(); }, 1200);
  }, [close]);

  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [pos, close]);

  const items: MenuItem[] = [
    {
      icon: <LogoIcon />,
      label: copied === "mark" ? "Copied!" : "Copy Logo as SVG",
      action: () => copy(markRaw, "mark"),
    },
    {
      icon: <InfraIcon />,
      label: copied === "infra" ? "Copied!" : "Copy Infra Logo as SVG",
      action: () => copy(infraRaw, "infra"),
    },
  ];

  return (
    <div
      className="relative"
      onContextMenu={(e) => {
        e.preventDefault();
        setPos({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}

      {pos && (
        <div
          ref={menuRef}
          className="fixed z-[9999] min-w-[220px] overflow-hidden rounded-xl border border-white/10 bg-[#111113] py-1 shadow-2xl"
          style={{ left: pos.x, top: pos.y }}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => item.action()}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-white/80 transition-colors hover:bg-white/8 hover:text-white"
            >
              <span className="text-white/50">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
