import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

const API = "/demo/api/v1";

interface TemplateInfo { id: string; name: string; description: string; digest: string }
interface TelegramStatus { configured: boolean; webhookActive: boolean; botUsername?: string | null }
interface Session {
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
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setLeft(Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  return left;
}

const fmt = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${h ? h + "h " : ""}${m}m ${x}s`;
};

export default function DemoAdmin() {
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [botToken, setBotToken] = useState("");
  const errRef = useRef<HTMLParagraphElement>(null);
  const left = useCountdown(session?.expiresAt);

  useEffect(() => {
    api<{ templates: TemplateInfo[] }>("/templates")
      .then((r) => { const t = r?.templates ?? []; setTemplates(t); setTemplateId(t[0]?.id ?? ""); })
      .catch((e) => setError(e.message));
  }, []);

  const run = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true); setError(""); setNotice("");
    try { await fn(); } catch (e) {
      const err = e as ApiError;
      if (err.status === 401 && session?.ownerBound) setNeedLogin(true);
      setError(err.message);
      requestAnimationFrame(() => errRef.current?.focus());
    } finally { setBusy(false); }
  }, [session?.ownerBound]);

  const refresh = async (id: string) => {
    const s = await api<Session>(`/sessions/${id}`);
    setSession(s); setNeedLogin(false);
  };

  const create = (e: FormEvent) => { e.preventDefault(); run(async () => {
    const s = await api<Session>("/sessions", { method: "POST", body: JSON.stringify({ templateId }) });
    setSession(s);
  }); };

  const bind = (e: FormEvent) => { e.preventDefault(); if (!session) return; run(async () => {
    await api(`/sessions/${session.id}/owner`, { method: "POST", body: JSON.stringify({ username, password }) });
    setPassword(""); setUsername(""); await refresh(session.id); setNotice("Owner password set. You are signed in.");
  }); };

  const login = (e: FormEvent) => { e.preventDefault(); if (!session) return; run(async () => {
    await api(`/sessions/${session.id}/login`, { method: "POST", body: JSON.stringify({ username, password }) });
    setPassword(""); setUsername(""); await refresh(session.id);
  }); };

  const submitToken = (e: FormEvent) => { e.preventDefault(); if (!session) return; run(async () => {
    const t = await api<TelegramStatus>(`/sessions/${session.id}/telegram`, { method: "PUT", body: JSON.stringify({ botToken }) });
    setBotToken(""); setSession({ ...session, telegram: t! }); setNotice("Webhook registered.");
  }); };

  const removeTelegram = () => session && run(async () => {
    await api(`/sessions/${session.id}/telegram`, { method: "DELETE" });
    await refresh(session.id); setNotice("Bot token and webhook removed.");
  });

  const extend = () => session && run(async () => {
    await api(`/sessions/${session.id}/extend`, { method: "POST" });
    await refresh(session.id); setNotice("Session extended by 24 hours.");
  });

  const cleanup = () => session && run(async () => {
    await api(`/sessions/${session.id}`, { method: "DELETE" });
    setSession(null); setNotice("Session and deployment deleted.");
  });

  const tg = session?.telegram;
  const authed = session?.ownerBound && !needLogin;

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "2rem 1rem" }}>
      <h1>Demo admin</h1>
      <div aria-live="polite" role="status">{notice}</div>
      <p ref={errRef} tabIndex={-1} role="alert">{error}</p>

      {!session && (
        <form onSubmit={create}>
          <label htmlFor="tpl">Template</label>{" "}
          <select id="tpl" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>{" "}
          <button disabled={busy || !templateId}>Create demo</button>
        </form>
      )}

      {session && (
        <>
          <section aria-labelledby="st">
            <h2 id="st">Session</h2>
            <dl>
              <dt>State</dt><dd>{session.state}</dd>
              <dt>Time left</dt><dd>{left > 0 ? fmt(left) : "expired"}</dd>
              <dt>Extended</dt><dd>{session.extended ? "yes" : "no"}</dd>
            </dl>
            <button onClick={() => run(() => refresh(session.id))} disabled={busy || !session.ownerBound}>Refresh</button>
          </section>

          {!session.ownerBound && (
            <form onSubmit={bind} aria-labelledby="own">
              <h2 id="own">Set owner password</h2>
              <label htmlFor="un">Login (3–40: letters, digits, _ or -)</label>{" "}
              <input id="un" type="text" autoComplete="username" pattern="[a-zA-Z0-9_\-]{3,40}" minLength={3} maxLength={40}
                required value={username} onChange={(e) => setUsername(e.target.value)} />{" "}
              <label htmlFor="pw">Password (12–128 characters)</label>{" "}
              <input id="pw" type="password" autoComplete="new-password" minLength={12} maxLength={128}
                required value={password} onChange={(e) => setPassword(e.target.value)} />{" "}
              <button disabled={busy}>Save</button>
            </form>
          )}

          {needLogin && (
            <form onSubmit={login} aria-labelledby="lg">
              <h2 id="lg">Sign in</h2>
              <label htmlFor="lun">Login</label>{" "}
              <input id="lun" type="text" autoComplete="username" pattern="[a-zA-Z0-9_\-]{3,40}" minLength={3} maxLength={40}
                required value={username} onChange={(e) => setUsername(e.target.value)} />{" "}
              <label htmlFor="lpw">Password</label>{" "}
              <input id="lpw" type="password" autoComplete="current-password" required
                value={password} onChange={(e) => setPassword(e.target.value)} />{" "}
              <button disabled={busy}>Sign in</button>
            </form>
          )}

          {authed && (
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
        </>
      )}
    </main>
  );
}
