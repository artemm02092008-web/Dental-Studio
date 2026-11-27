// app/api/lead/route.ts
// Серверный роут заявок в Telegram: POST /api/lead → сообщение в бота.
//
// Роут нужен только на хостинге с Node. На GitHub Pages бот получает заявки
// напрямую из браузера (components/LeadForm.tsx), а этот файл не собирается:
// при GITHUB_PAGES=true next.config.js берёт только *.server-route.ts.
//
// Рядом лежит route.server-route.ts — точная копия этого файла. Правьте оба:
//   npm run sync:routes
// (или один раз, если статическая сборка не нужна).

import { NextResponse } from "next/server";
import { sendLeadToTelegram, telegramConfigured } from "./telegram";
import { readLead } from "./validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT = Number(process.env.LEAD_RATE_LIMIT ?? 5);

/** Лимит по IP — в памяти процесса, для демо достаточно */
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Слишком много заявок за минуту. Позвоните нам." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = readLead(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, errors: parsed.errors }, { status: 422 });
  }

  if (!telegramConfigured) {
    return NextResponse.json(
      { ok: false, error: "Сервер не настроен: нет TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID" },
      { status: 503 },
    );
  }

  const sent = await sendLeadToTelegram(parsed.lead);
  if (!sent.ok) {
    return NextResponse.json(
      { ok: false, error: `Заявка не ушла в Telegram: ${sent.reason}` },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, delivered: "telegram" });
}

export function GET() {
  return NextResponse.json(
    { ok: false, error: "Метод не поддерживается. Заявки принимаются через POST." },
    { status: 405, headers: { Allow: "POST" } },
  );
}
