// app/api/lead/status/route.ts
// Диагностика канала «сайт → Telegram». Открыть в браузере: /api/lead/status
// Показывает только факт настройки и ответ Telegram — сам токен не раскрывается.

import { NextResponse } from "next/server";
import { telegramConfigured, escapeHtml, telHref } from "../telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!telegramConfigured) {
    return NextResponse.json(
      {
        ok: false,
        step: "env",
        message: "Нет TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID в .env.local",
      },
      { status: 503 },
    );
  }

  const token = process.env.TELEGRAM_BOT_TOKEN!;
  const chatId = process.env.TELEGRAM_CHAT_ID!;

  // Заодно проверяем экранирование и ссылку tel: на реальных данных
  const probe = `${escapeHtml("ООО «Тест» & <Ко>")} | ${telHref("+7 (999) 123-45-67")}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/getMe`, {
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await response.json()) as {
      ok: boolean;
      result?: { username: string; first_name: string; can_join_groups: boolean };
      description?: string;
    };

    if (!data.ok || !data.result) {
      return NextResponse.json(
        { ok: false, step: "token", message: data.description ?? "Telegram отверг токен" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      net: "ok",
      bot: `@${data.result.username}`,
      name: data.result.first_name,
      chatIdMasked: `${chatId.slice(0, 3)}…${chatId.slice(-3)}`,
      proxy: process.env.TELEGRAM_PROXY ? "используется" : "нет",
      sanitizerProbe: probe,
    });
  } catch (error) {
    const code = (error as { cause?: { code?: string } })?.cause?.code;
    return NextResponse.json(
      {
        ok: false,
        step: "network",
        message:
          "api.telegram.org недоступен с этого сервера. Укажите TELEGRAM_PROXY или задеплойте на Vercel.",
        code: code ?? (error as Error).message,
      },
      { status: 502 },
    );
  }
}
