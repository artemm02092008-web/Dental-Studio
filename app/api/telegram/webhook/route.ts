// app/api/telegram/webhook/route.ts
// Telegram webhook: бот сам «приходит» на этот адрес — серверу не нужно
// опрашивать телеграм и не нужно иметь открытый доступ к его API для чтения.
//
// Порядок настройки (один раз, когда сервер доступен из интернета):
//   1. PUBLIC_URL=https://ваш-домен
//   2. npm run telegram:webhook:set   → регистрирует https://домен/api/telegram/webhook
//   3. Откройте бота и нажмите Start — бот ответит и покажет chat_id
//   4. Впишите chat_id в TELEGRAM_CHAT_ID
//
// Безопасность: Telegram разрешает ставить секретный заголовок при регистрации
// webhook (secret_token). Проверяем его на каждом запросе — чужой не пройдёт.

import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TelegramUpdate = {
  update_id: number;
  message?: {
    message_id: number;
    date: number;
    chat: { id: number; first_name?: string; last_name?: string; username?: string; title?: string; type: string };
    from?: { id: number; first_name?: string; language_code?: string };
    text?: string;
  };
};

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;

const MAIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function reply(chatId: number, text: string): Promise<void> {
  if (!BOT_TOKEN) return;
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    // Telegram недоступен напрямую — это ожидаемо на локальной машине.
    // Webhook всё равно полезен: он показывает chat_id без getUpdates.
    console.error("[telegram-webhook] reply failed:", error instanceof Error ? error.message : error);
  }
}

/** Выполнен ли Action через HTTP API — тот самый запрос, который может блокироваться */
export async function POST(request: Request) {
  if (!BOT_TOKEN) {
    return NextResponse.json({ ok: false, error: "Нет TELEGRAM_BOT_TOKEN" }, { status: 503 });
  }

  // Проверка секрета, если он задан при регистрации webhook
  if (SECRET) {
    const header = request.headers.get("x-telegram-bot-api-secret-token");
    if (header !== SECRET) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const message = update.message;
  if (!message) {
    // Служебные обновления (edited_message, channel_post и т. п.) просто принимаем
    return NextResponse.json({ ok: true });
  }

  const chatId = message.chat.id;
  const who =
    [message.chat.first_name, message.chat.last_name].filter(Boolean).join(" ") ||
    message.chat.title ||
    message.chat.username ||
    "без имени";
  const text = (message.text ?? "").trim();

  console.log(`[telegram-webhook] chat_id=${chatId} who="${who}" text="${text}"`);

  // Отвечаем сразу, не дожидаясь Telegram: на заблокированной сети
  // запрос к API висел бы 8 секунд, и Telegram счёл бы доставку неуспешной.
  void reply(chatId, buildReply(chatId, text));
  return NextResponse.json({ ok: true });
}

/** Текст ответа бота на /start и прочие сообщения */
function buildReply(chatId: number, text: string): string {
  if (text === "/start" || text === "/chatid" || text === "/help") {
    const isOwner = MAIN_CHAT_ID && String(chatId) === String(MAIN_CHAT_ID);
    return [
      "<b>Бот клиники подключён</b>",
      "",
      `Ваш chat_id: <code>${escapeHtml(String(chatId))}</code>`,
      "",
      isOwner
        ? "Вы получатель заявок — всё настроено."
        : "Впишите этот id в TELEGRAM_CHAT_ID, если хотите получать сюда заявки с сайта.",
    ].join("\n");
  }

  return `Ваш chat_id: <code>${escapeHtml(String(chatId))}</code>\n\nСюда будут приходить заявки с сайта.`;
}

/** GET — диагностика: webhook зарегистрирован или нет */
export async function GET() {
  return NextResponse.json({
    ok: true,
    webhook: "принимает POST от Telegram",
    secretRequired: Boolean(SECRET),
  });
}
