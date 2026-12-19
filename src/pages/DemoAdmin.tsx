import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

const API = "/demo/api/v1";

interface TemplateInfo { id: string; name: string; description: string; digest: string }
interface TelegramStatus { configured: boolean; webhookActive: boolean; botUsername?: string | null }
interface Session {
  adminUrl?: string;
  id: string; templateId: string; state: string; ownerBound: boolean;
  expiresAt: string; extended: boolean; telegram: TelegramStatus;
}

class ApiError extends Error {
  constructor(public code: string, message: string, public status: number) { super(message); }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  const res = await fetch(API + path, {
    ...init,
    credentials: "same-origin",
    headers: { Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}) },
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(body?.error?.code ?? "error", body?.error?.message ?? `Request failed (${res.status})`, res.status);
  }
  return body as T;
}

function useCountdown(expiresAt?: string) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!expiresAt) return;
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  const ms = expiresAt ? Date.parse(expiresAt) : NaN;
  return Number.isNaN(ms) ? null : Math.max(0, Math.floor((ms - Date.now()) / 1000));
}

const remaining = (left: number | null) => (left === null ? "—" : left > 0 ? fmt(left) : "expired");

const CSS = `
.da{max-width:640px;margin:0 auto;padding:2rem 1rem;color:#e8e8ed;line-height:1.5}
.da h1{font-size:1.75rem;font-weight:700;margin:0 0 1rem;color:#fff}
.da h2{font-size:1.15rem;font-weight:600;margin:0 0 .75rem;color:#fff}
.da section,.da form{background:#13131e;border:1px solid #2a2a3a;border-radius:.75rem;padding:1.25rem;margin:1rem 0}
.da label{display:block;font-size:.875rem;color:#9898a8;margin:.75rem 0 .25rem}
.da input,.da select{display:block;width:100%;box-sizing:border-box;background:#0c0c14;color:#e8e8ed;border:1px solid #3a3a4e;border-radius:.5rem;padding:.6rem .75rem;font:inherit}
.da button{background:#0c8ce9;color:#fff;border:1px solid #0c8ce9;border-radius:.5rem;padding:.6rem 1.1rem;font:inherit;font-weight:600;cursor:pointer;margin:.75rem .5rem 0 0}
.da button:hover:not(:disabled){background:#2a9df5}
.da button:disabled{background:#23232f;border-color:#2f2f3f;color:#6a6a7a;cursor:not-allowed}
.da input:focus-visible,.da select:focus-visible,.da button:focus-visible,.da a:focus-visible{outline:2px solid #4ac44f;outline-offset:2px}
.da a{color:#4ac44f;text-decoration:underline}
.da dl{display:grid;grid-template-columns:max-content 1fr;gap:.35rem 1rem;margin:0}
.da dt{color:#9898a8}.da dd{margin:0}
.da [role=alert]:not(:empty){background:#3a1519;border:1px solid #8b2c35;color:#ffb4bb;border-radius:.5rem;padding:.6rem .75rem;margin:.75rem 0}
.da [role=status]:not(:empty){background:#12301a;border:1px solid #2c7a35;color:#a6f0ab;border-radius:.5rem;padding:.6rem .75rem;margin:.75rem 0}
@media(max-width:480px){.da dl{grid-template-columns:1fr}.da button{display:block;width:100%;margin-right:0}}
`;

const fmt = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${h ? h + "h " : ""}${m}m ${x}s`;
};

const USER_RE = "[a-zA-Z0-9_\\-]{3,40}";

function Status({ notice, error, errRef }: { notice: string; error: string; errRef: React.RefObject<HTMLParagraphElement> }) {
  return (
    <>
      <div aria-live="polite" role="status">{notice}</div>
      <p ref={errRef} tabIndex={-1} role="alert">{error}</p>
    </>
  );
}

function useRunner(on401?: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const errRef = useRef<HTMLParagraphElement>(null);
  const run = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true); setError(""); setNotice("");
    try { await fn(); } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) on401?.();
      setError(err.message);
      requestAnimationFrame(() => errRef.current?.focus());
    } finally { setBusy(false); }
  }, [on401]);
  return { busy, error, notice, setNotice, setError, errRef, run };
}

/** Website launcher: deploys an approved template and links to its standalone admin. */
export default function DemoAdmin() {
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const { busy, error, notice, setError, errRef, run } = useRunner();
  const left = useCountdown(session?.expiresAt);
  const selected = templates.find((t) => t.id === templateId);

  useEffect(() => {
    api<{ templates: TemplateInfo[] }>("/templates")
      .then((r) => { const t = r?.templates ?? []; setTemplates(t); setTemplateId((t.find((x) => /telegram/i.test(x.id) || /telegram/i.test(x.name)) ?? t[0])?.id ?? ""); })
      .catch((e) => setError(e.message));
  }, [setError]);

  const create = (e: FormEvent) => { e.preventDefault(); run(async () => {
    setSession(await api<Session>("/sessions", { method: "POST", body: JSON.stringify({ templateId }) }));
  }); };

  return (
    <main className="da">
      <style>{CSS}</style>
      <h1>Deploy Telegram demo</h1>
      <Status notice={notice} error={error} errRef={errRef} />
      {!session ? (
        <form onSubmit={create}>
          <label htmlFor="tpl">Approved template</label>
          <select id="tpl" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button disabled={busy || !templateId}>{selected ? `Deploy ${selected.name} demo` : "Deploy demo"}</button>
        </form>
      ) : (
        <section aria-labelledby="st">
          <h2 id="st">Deployment</h2>
          <dl>
            <dt>Template</dt><dd>{session.templateId}</dd>
            <dt>State</dt><dd>{session.state}</dd>
            <dt>Time left</dt><dd>{remaining(left)}</dd>
          </dl>
          {session.adminUrl ? (
            <p><a href={session.adminUrl} target="_blank" rel="noopener noreferrer">Open demo admin</a></p>
          ) : (
            <p>Admin link not available yet.</p>
          )}
        </section>
      )}
    </main>
  );
}

interface AdminContext { id: string; ownerBound: boolean }

// StrictMode runs effects twice; the one-time fragment claim must be consumed exactly once.
let initOnce: Promise<{ id: string; claim: boolean }> | null = null;
async function initAdmin(): Promise<{ id: string; claim: boolean }> {
  const frag = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const token = frag.get("claim");
  const fragId = frag.get("session");
  if (window.location.hash) history.replaceState(null, "", window.location.pathname + window.location.search);
  try {
    const ctx = await api<AdminContext>("/admin-context");
    const id = fragId || ctx?.id || "";
    if (!id) throw new ApiError("invalid_request", "Open the admin link from the demo launcher.", 400);
    if (token) {
      await api(`/sessions/${id}/claim`, { method: "POST", body: JSON.stringify({ token }) });
      sessionStorage.setItem("demoClaimed", id);
    }
    return { id, claim: !!token };
  } catch (e) { initOnce = null; throw e; }
}

/** Standalone admin served on the session's own host (same-origin API). */
export function StandaloneAdmin() {
  const [sid, setSid] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [botToken, setBotToken] = useState("");
  const on401 = useCallback(() => setNeedLogin(true), []);
  const { busy, error, notice, setNotice, errRef, run } = useRunner(on401);
  const left = useCountdown(session?.expiresAt);

  const refresh = useCallback(async (id: string) => {
    const s = await api<Session>(`/sessions/${id}`);
    setSession(s); setNeedLogin(false);
  }, []);

  useEffect(() => {
    run(async () => {
      const { id, claim } = await (initOnce ??= initAdmin());
      setSid(id);
      const empty: Session = { id, templateId: "", state: "awaiting_owner_setup", ownerBound: false, expiresAt: "", extended: false, telegram: { configured: false, webhookActive: false } };
      try { await refresh(id); } catch (e) {
        if ((e as ApiError).status !== 401) throw e;
        const ctx = await api<AdminContext>("/admin-context");
        if (ctx?.ownerBound) { setSession({ ...empty, ownerBound: true }); setNeedLogin(true); return; }
        if (!claim && sessionStorage.getItem("demoClaimed") !== id) {
          throw new ApiError("claim_required", "This demo is not set up yet. Open the claim link from the demo launcher.", 401);
        }
        setSession(empty); setNeedLogin(false);
      }
    });
  }, [run, refresh]);

  // Poll the cookie-gated GET only while provisioning; stops on any other state or unmount.
  const provisioning = session?.state === "provisioning";
  useEffect(() => {
    if (!provisioning || !sid) return;
    let cancelled = false;
    let timer = 0;
    const tick = async () => {
      try {
        const s = await api<Session>(`/sessions/${sid}`);
        if (cancelled) return;
        setSession(s);
        if (s?.state !== "provisioning") return;
      } catch (e) {
        if (cancelled) return;
        if ((e as ApiError).status === 401) { setNeedLogin(true); return; }
      }
      timer = window.setTimeout(tick, 1500);
    };
    timer = window.setTimeout(tick, 1500);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [provisioning, sid]);

  const bind = (e: FormEvent) => { e.preventDefault(); if (provisioning) return; run(async () => {
    await api(`/sessions/${sid}/owner`, { method: "POST", body: JSON.stringify({ username, password }) });
    setPassword(""); setUsername(""); await refresh(sid); setNotice("Owner password set. You are signed in.");
  }); };

  const login = (e: FormEvent) => { e.preventDefault(); run(async () => {
    await api(`/sessions/${sid}/login`, { method: "POST", body: JSON.stringify({ username, password }) });
    setPassword(""); setUsername(""); await refresh(sid);
  }); };

  const submitToken = (e: FormEvent) => { e.preventDefault(); if (!session) return; run(async () => {
    const t = await api<TelegramStatus>(`/sessions/${sid}/telegram`, { method: "PUT", body: JSON.stringify({ botToken }) });
    setBotToken(""); setSession({ ...session, telegram: t! }); setNotice("Webhook registered.");
  }); };

  const removeTelegram = () => run(async () => {
    await api(`/sessions/${sid}/telegram`, { method: "DELETE" });
    await refresh(sid); setNotice("Bot token and webhook removed.");
  });

  const extend = () => run(async () => {
    await api(`/sessions/${sid}/extend`, { method: "POST" });
    await refresh(sid); setNotice("Session extended by 24 hours.");
  });

  const cleanup = () => run(async () => {
    await api(`/sessions/${sid}`, { method: "DELETE" });
    setSession(null); setNotice("Session and deployment deleted.");
  });

  const tg = session?.telegram;
  const authed = !!session?.ownerBound && !needLogin;
  const credFields = (autoPw: string) => (
    <>
      <label htmlFor="un">Login (3–40: letters, digits, _ or -)</label>{" "}
      <input id="un" type="text" autoComplete="username" pattern={USER_RE} minLength={3} maxLength={40}
        required value={username} onChange={(e) => setUsername(e.target.value)} />{" "}
      <label htmlFor="pw">Password{autoPw === "new-password" ? " (12–128 characters)" : ""}</label>{" "}
      <input id="pw" type="password" autoComplete={autoPw} minLength={autoPw === "new-password" ? 12 : undefined} maxLength={128}
        required value={password} onChange={(e) => setPassword(e.target.value)} />{" "}
    </>
  );

  return (
    <main className="da">
      <style>{CSS}</style>
      <h1>Demo admin</h1>
      <Status notice={notice} error={error} errRef={errRef} />
      <p><small>Config note: Telegram cannot register a webhook for a localhost URL. Registration succeeds only when this demo is exposed through an approved public HTTPS address; otherwise it will report an error.</small></p>
      {session && (
        <>
          <section aria-labelledby="st">
            <h2 id="st">Session</h2>
            <dl>
              <dt>State</dt><dd>{session.state}</dd>
              <dt>Time left</dt><dd>{remaining(left)}</dd>
              <dt>Extended</dt><dd>{session.extended ? "yes" : "no"}</dd>
            </dl>
            <button onClick={() => run(() => refresh(sid))} disabled={busy}>Refresh</button>
          </section>

          {!session.ownerBound && (
            <form onSubmit={bind} aria-labelledby="own">
              <h2 id="own">Set owner login</h2>
              {credFields("new-password")}
              <button disabled={busy || provisioning}>Save</button>
              {provisioning && <p role="status"><small>Provisioning the demo… setup unlocks when it is ready.</small></p>}
            </form>
          )}
        </>
      )}

      {needLogin && (
        <form onSubmit={login} aria-labelledby="lg">
          <h2 id="lg">Sign in</h2>
          {credFields("current-password")}
          <button disabled={busy}>Sign in</button>
        </form>
      )}

      {session && authed && (
        <>
          <section aria-labelledby="tgh">
            <h2 id="tgh">Telegram</h2>
            <p>
              {tg?.configured ? "Bot configured" : "No bot configured"}; webhook{" "}
              {tg?.webhookActive ? "active" : "inactive"}
              {tg?.botUsername ? <> (@{tg.botUsername})</> : null}.
            </p>
            {!tg?.configured ? (
              <form onSubmit={submitToken}>
                <label htmlFor="bt">Bot token (write-only)</label>{" "}
                <input id="bt" type="password" autoComplete="off" spellCheck={false} required
                  value={botToken} onChange={(e) => setBotToken(e.target.value)} />{" "}
                <button disabled={busy}>Register webhook</button>
              </form>
            ) : (
              <button onClick={removeTelegram} disabled={busy}>Remove bot token</button>
            )}
          </section>
          <section aria-labelledby="act">
            <h2 id="act">Actions</h2>
            <button onClick={extend} disabled={busy || session.extended}>Extend by 24 hours (once)</button>{" "}
            <button onClick={cleanup} disabled={busy}>Delete demo</button>
          </section>
        </>
      )}
    </main>
  );
}
