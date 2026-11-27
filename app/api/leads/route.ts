// app/api/leads/route.ts
// Простой Node.js-эндпоинт заявок — работает без Telegram, VPN и прокси.
//
// Режим задаётся NEXT_PUBLIC_LEAD_ENDPOINT в .env.local:
//   /api/leads — по умолчанию: проверяет поля и пишет в data/leads.json
//   /api/lead  — дополнительно ждёт отправку в Telegram и сообщает результат
//
//   POST — принять заявку, GET — список заявок (для админа/проверки, нужен password)
//
// Хранение: data/leads.json (дописывается, старые заявки не теряются).
// Заявка сохраняется ВСЕГДА, даже если Telegram недоступен: доставка в бота —
// необязательное дублирование и не должна приводить к потере данных.
//
// Рядом лежит route.server-route.ts — точная копия этого файла для статической
// сборки (GitHub Pages). Правьте оба: `npm run sync:routes`.

import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { sendLeadToTelegram, telegramConfigured } from "../lead/telegram";
import { readLead } from "../lead/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LEADS_FILE = path.join(process.cwd(), "data", "leads.json");
const RATE_LIMIT = Number(process.env.LEAD_RATE_LIMIT ?? 5);

type Lead = {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  service: string;
  comment: string;
  source: string;
  consent: boolean;
};

/** Лимит по IP — в памяти процесса, для демо достаточно */
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

async function readLeads(): Promise<Lead[]> {
  try {
    const raw = await fs.readFile(LEADS_FILE, "utf8");
    return JSON.parse(raw) as Lead[];
  } catch {
    // Файла ещё нет — начинаем с пустого списка
    return [];
  }
}

/** Пишем через временный файл: не оставим битый leads.json при сбое */
async function appendLead(lead: Lead): Promise<number> {
  const leads = await readLeads();
  leads.push(lead);

  await fs.mkdir(path.dirname(LEADS_FILE), { recursive: true });
  const tmp = `${LEADS_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(leads, null, 2), "utf8");
  await fs.rename(tmp, LEADS_FILE);

  return leads.length;
}

/** Дублируем в Telegram, только если сервер реально может до него достучаться */
async function mirrorToTelegram(lead: Lead): Promise<void> {
  if (!telegramConfigured) return;

  try {
    // Телефон отдаём ссылкой tel:, остальные поля — уже с экранированием
    await sendLeadToTelegram({ ...lead, phone: `tel:${lead.phone.replace(/\D/g, "")}` });
  } catch {
    // Telegram недоступен — заявка уже сохранена в файле, это не ошибка
    console.warn("[leads] Telegram недоступен, заявка сохранена локально");
  }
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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = readLead(body);
  const errors = parsed.ok ? [] : [...parsed.errors];
  if (body.consent !== true) errors.push("Нужно согласие на обработку данных");

  if (!parsed.ok || errors.length) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  // Форма может быть настроена на старый эндпоинт /api/lead (сразу в Telegram).
  // В любом случае сначала сохраняем заявку: если Telegram недоступен,
  // данные не должны пропасть.
  const viaTelegram = (process.env.NEXT_PUBLIC_LEAD_ENDPOINT ?? "").startsWith("/api/lead");

  const lead: Lead = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    ...parsed.lead,
    consent: true,
  };

  let total: number;
  try {
    total = await appendLead(lead);
  } catch (error) {
    console.error("[leads] не удалось записать заявку:", error);
    return NextResponse.json({ ok: false, error: "Не удалось сохранить заявку" }, { status: 500 });
  }

  if (viaTelegram) {
    if (!telegramConfigured) {
      return NextResponse.json(
        {
          ok: false,
          saved: true,
          error: "Заявка сохранена, но Telegram-бот не настроен (нет TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).",
        },
        { status: 503 },
      );
    }

    // Ждём отправку, чтобы честно сказать, дошла ли заявка
    const sent = await sendLeadToTelegram(parsed.lead);
    if (!sent.ok) {
      return NextResponse.json(
        {
          ok: false,
          saved: true,
          error: `Заявка сохранена, но в Telegram не ушла: ${sent.reason}`,
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, id: lead.id, total, delivered: "telegram" });
  }

  // Обычный режим: Telegram — необязательное дублирование, ответ не ждём
  void mirrorToTelegram(lead);

  return NextResponse.json({ ok: true, id: lead.id, total }, { status: 201 });
}

/** Список заявок. Пароль — LEAD_ADMIN_PASSWORD из .env.local */
export async function GET(request: Request) {
  const password = new URL(request.url).searchParams.get("password");
  const expected = process.env.LEAD_ADMIN_PASSWORD;

  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "Не задан LEAD_ADMIN_PASSWORD в .env.local" },
      { status: 503 },
    );
  }
  if (password !== expected) {
    return NextResponse.json({ ok: false, error: "Неверный пароль" }, { status: 401 });
  }

  const leads = await readLeads();
  return NextResponse.json({ ok: true, count: leads.length, leads: leads.slice(-100).reverse() });
}
