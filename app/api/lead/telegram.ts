// app/api/lead/telegram.ts
// Отправка заявки в Telegram. Отдельный модуль, потому что тот же код
// нужен диагностической ручке /api/lead/status.
//
// Провайдеры в России блокируют api.telegram.org по IP — запрос висит и падает
// по таймауту. Если это происходит, укажите TELEGRAM_PROXY в .env.local:
//   TELEGRAM_PROXY=http://127.0.0.1:10809      HTTP/HTTPS (v2rayN, clash — http-вход)
//   TELEGRAM_PROXY=socks5://127.0.0.1:10808    SOCKS5
// Пакеты undici и socks-proxy-agent уже в зависимостях, ставить ничего не нужно.
// На Vercel прокси не нужен: там исходящий доступ к Telegram открыт.

import { ProxyAgent } from "undici";
import { SocksProxyAgent } from "socks-proxy-agent";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const PROXY = process.env.TELEGRAM_PROXY;

export const telegramConfigured = Boolean(BOT_TOKEN && CHAT_ID);

export type TelegramResult = { ok: true } | { ok: false; reason: string };

// Dispatcher создаётся один раз на процесс: ProxyAgent держит пул соединений
let dispatcher: ProxyAgent | SocksProxyAgent | null | undefined;
let dispatcherError: string | null = null;

function getDispatcher(): ProxyAgent | SocksProxyAgent | null {
  if (!PROXY) return null;
  if (dispatcher !== undefined) return dispatcher;

  try {
    // undici понимает и http://, и https://; socks5 отдаём socks-агенту
    dispatcher = PROXY.startsWith("socks") ? new SocksProxyAgent(PROXY) : new ProxyAgent(PROXY);
  } catch (error) {
    dispatcherError = error instanceof Error ? error.message : String(error);
    console.error("[lead] bad TELEGRAM_PROXY:", dispatcherError);
    dispatcher = null;
  }
  return dispatcher;
}

/** Экранируем HTML: сообщение отправляем с parse_mode=HTML */
export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Ровно цифры с «+» — чтобы {{tel:...}} в Telegram был кликабельным */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("8") && digits.length === 11 ? `+7${digits.slice(1)}` : `+${digits}`;
}

export type LeadMessage = {
  name: string;
  phone: string;
  service?: string;
  comment?: string;
  source?: string;
};

export function formatMessage(lead: LeadMessage): string {
  const lines = [
    "<b>Новая заявка с сайта</b>",
    "",
    `<b>Имя:</b> ${escapeHtml(lead.name)}`,
    `<b>Телефон:</b> <a href="tel:${telHref(lead.phone)}">${escapeHtml(lead.phone)}</a>`,
  ];

  if (lead.service) lines.push(`<b>Услуга:</b> ${escapeHtml(lead.service)}`);
  if (lead.comment) lines.push(`<b>Комментарий:</b> ${escapeHtml(lead.comment)}`);

  lines.push(
    "",
    `<i>Источник: ${escapeHtml(lead.source ?? "неизвестен")}</i>`,
    `<i>${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })} МСК</i>`,
  );

  return lines.join("\n");
}

export async function sendLeadToTelegram(lead: LeadMessage): Promise<TelegramResult> {
  if (!BOT_TOKEN || !CHAT_ID) {
    return { ok: false, reason: "Сервер не настроен: нет TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID" };
  }

  const agent = getDispatcher();
  if (dispatcherError) {
    return { ok: false, reason: `TELEGRAM_PROXY задан неверно: ${dispatcherError}` };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: formatMessage(lead),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      // Посетитель не должен ждать зависший запрос
      signal: AbortSignal.timeout(8000),
      ...(agent ? { dispatcher: agent } : {}),
    } as RequestInit);

    const data = (await response.json()) as { ok: boolean; description?: string };

    if (!response.ok || !data.ok) {
      console.error("[lead] Telegram error:", response.status, data.description);
      return { ok: false, reason: `Telegram не принял сообщение: ${data.description ?? response.status}` };
    }

    return { ok: true };
  } catch (error) {
    const code = (error as { cause?: { code?: string } })?.cause?.code;
    const timedOut = error instanceof Error && /timeout|aborted/i.test(error.message);
    console.error("[lead] Telegram unreachable:", code ?? error);

    return {
      ok: false,
      reason: timedOut || code === "ETIMEDOUT" || code === "ECONNREFUSED"
        ? "api.telegram.org недоступен с этого сервера (блокировка/фаервол). Нужен TELEGRAM_PROXY или деплой на Vercel."
        : "Не удалось связаться с Telegram",
    };
  }
}
