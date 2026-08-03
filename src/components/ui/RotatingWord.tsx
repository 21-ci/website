import { useEffect, useLayoutEffect, useRef, useState } from "react";

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/**
 * Cycles through `phrases` with a gap-free vertical roll. Each phrase is kept on
 * a SINGLE line: the font is scaled down just enough that the longest phrase fits
 * the available width, so every phrase is one line tall. That means the reserved
 * height is always exactly one line — the content below never jumps AND no empty
 * gap ever opens under a shorter phrase. Honors prefers-reduced-motion.
 */
export function RotatingWord({
  phrases,
  className = "",
  interval = 2800,
}: {
  phrases: string[];
  className?: string;
  interval?: number;
}) {
  const [index, setIndex] = useState(0);
  const [outgoing, setOutgoing] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState<number | undefined>(undefined);
  const [minH, setMinH] = useState(0);
  const idxRef = useRef(0);
  const clearRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hostRef = useRef<HTMLSpanElement>(null);
  const sizerRef = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();

  // Scale the font so the longest phrase fits one line at the current width.
  useLayoutEffect(() => {
    const measure = () => {
      const host = hostRef.current;
      const sizer = sizerRef.current;
      const h1 = host?.parentElement;
      if (!host || !sizer || !h1) return;
      // Base (unscaled) size comes from the h1's responsive classes.
      const base = parseFloat(getComputedStyle(h1).fontSize) || 36;
      sizer.style.fontSize = `${base}px`;
      const avail = host.clientWidth;
      let widest = 0;
      for (const child of Array.from(sizer.children)) {
        widest = Math.max(widest, (child as HTMLElement).scrollWidth);
      }
      const scale = widest > avail && widest > 0 ? avail / widest : 1;
      const fs = base * scale;
      setFontSize(fs);
      setMinH(Math.ceil(fs * 1.15));
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener("resize", measure);
  }, [phrases]);

  useEffect(() => {
    if (reduce || phrases.length <= 1) return;
    const id = setInterval(() => {
      const cur = idxRef.current;
      const next = (cur + 1) % phrases.length;
      setOutgoing(cur);
      setIndex(next);
      idxRef.current = next;
      clearRef.current = setTimeout(() => setOutgoing(null), 500);
    }, interval);
    return () => {
      clearInterval(id);
      if (clearRef.current) clearTimeout(clearRef.current);
    };
  }, [phrases.length, interval, reduce]);

  return (
    <span ref={hostRef} className="relative block" style={{ minHeight: minH || undefined, fontSize }}>
      {/* Hidden sizer: measures each phrase's single-line width (nowrap). */}
      <span
        ref={sizerRef}
        aria-hidden
        className="pointer-events-none invisible absolute inset-x-0 top-0 block"
      >
        {phrases.map((p, i) => (
          <span key={i} className="block whitespace-nowrap">{p}</span>
        ))}
      </span>

      {reduce ? (
        <span className={`block whitespace-nowrap ${className}`}>{phrases[0]}</span>
      ) : (
        <>
          {/* incoming (in flow) */}
          <span key={index} className="block whitespace-nowrap word-roll-in">
            <span className={className}>{phrases[index]}</span>
          </span>
          {/* outgoing (overlaid, animating away) */}
          {outgoing !== null && outgoing !== index && (
            <span
              key={`out-${outgoing}`}
              aria-hidden
              className="absolute inset-x-0 top-0 block whitespace-nowrap word-roll-out"
            >
              <span className={className}>{phrases[outgoing]}</span>
            </span>
          )}
        </>
      )}
    </span>
  );
}
