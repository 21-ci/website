import { useState } from "react";
import { Container } from "../ui/Container";
import { useLocale } from "../../context/LocaleContext";
import { useReveal } from "../../hooks/useReveal";
import { BOOK_CALL_URL } from "../../content/links";
import { trackCta } from "../../lib/analytics";

const WAITLIST_URL = import.meta.env.VITE_WAITLIST_URL as string | undefined;

export function WaitlistCTA() {
  const { dict } = useLocale();
  const w = dict.waitlist;
  const ref = useReveal<HTMLElement>();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setState("loading");
    trackCta("waitlist", "submit");

    if (!WAITLIST_URL) {
      window.open(`${BOOK_CALL_URL}`, "_blank", "noreferrer");
      setState("success");
      return;
    }

    try {
      await fetch(WAITLIST_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || undefined,
          timestamp: new Date().toISOString(),
        }),
      });
      setState("success");
    } catch {
      setState("error");
    }
  };

  return (
    <section ref={ref} id="waitlist" className="s-reveal scroll-mt-24 py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-md">
          {/* Terminal-style frame */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
            {/* Faux terminal titlebar */}
            <div className="flex items-center gap-2 border-b border-white/8 px-4 py-3">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="ml-2 font-mono text-xs text-white/30">21cloud — waitlist</span>
            </div>

            <div className="px-6 py-8 sm:px-8">
              {state === "success" ? (
                <div className="py-4 text-center">
                  <p className="font-mono text-sm text-brand-green">{w.success}</p>
                  <p className="mt-2 font-mono text-xs text-white/35">[ ctrl+c to exit ]</p>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{w.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-white/55">{w.subtitle}</p>

                  <form onSubmit={handleSubmit} className="mt-7 space-y-3">
                    <div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={w.email}
                        className="w-full rounded-md border border-white/12 bg-white/[0.04] px-4 py-3 font-mono text-sm text-white placeholder-white/25 outline-none transition-colors focus:border-brand-green/50 focus:bg-white/[0.06]"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={w.name}
                        className="w-full rounded-md border border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-white/20 focus:bg-white/[0.05]"
                      />
                    </div>

                    {state === "error" && (
                      <p className="font-mono text-xs text-red-400">{w.error}</p>
                    )}

                    <button
                      type="submit"
                      disabled={state === "loading"}
                      className="w-full rounded-md border border-brand-green/40 bg-brand-green/[0.08] px-5 py-3 font-mono text-sm font-medium text-brand-green transition-all hover:border-brand-green/70 hover:bg-brand-green/[0.14] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green/50"
                    >
                      {state === "loading" ? "[ ... ]" : `[ ${w.submit} ]`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
