// Reviewed, immutable demo templates. Source is literal; never derived from a request.
// Runtime code makes no outbound calls: the gateway owns all Telegram traffic and
// relays the `reply` field this code returns.
import { createHash } from 'node:crypto';
import { createTemplate } from './runtime-client.mjs';

const HELLO_SOURCE = `export default async function (req: Request): Promise<Response> {
  const name = new URL(req.url).searchParams.get("name") ?? "World";
  return Response.json({ message: "Hello, " + String(name).slice(0, 64) + "!" });
}
`;

const TELEGRAM_SOURCE = `export default async function (req: Request): Promise<Response> {
  const update = await req.json().catch(() => null);
  const msg = update && update.message;
  const chatId = msg && msg.chat && msg.chat.id;
  if (typeof chatId !== "number") return Response.json({ reply: null });
  const text = typeof msg.text === "string" ? msg.text.slice(0, 256) : "";
  const reply = text.startsWith("/start")
    ? "Hello! This bot runs on 21cloud. Send any text and I will echo it."
    : text ? "You said: " + text : "I only understand text messages.";
  return Response.json({ reply: { chat_id: chatId, text: reply } });
}
`;

const digest = (s) => `sha256:${createHash('sha256').update(s, 'utf8').digest('hex')}`;

const entries = [
  { id: 'hello', label: 'Hello', source: HELLO_SOURCE, slugPrefix: 'demo-hello', method: 'GET' },
  { id: 'telegram-starter', label: 'Telegram starter', source: TELEGRAM_SOURCE, slugPrefix: 'demo-tg', method: 'POST' },
];

export const serverTemplates = new Map(
  entries.map((e) => [
    e.id,
    Object.freeze({
      id: e.id,
      digest: digest(e.source),
      label: e.label,
      template: createTemplate({
        id: e.id,
        slugPrefix: e.slugPrefix,
        source: e.source,
        contentType: 'application/typescript',
        action: { method: e.method, path: '/' },
      }),
    }),
  ]),
);
