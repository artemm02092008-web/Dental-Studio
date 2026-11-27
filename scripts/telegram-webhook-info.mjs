// scripts/telegram-webhook-info.mjs
// Показывает текущую регистрацию webhook и последнюю ошибку доставки.

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

const ENV_PATH = path.resolve(".env.local");

async function readEnv(file) {
  if (!existsSync(file)) return {};
  const raw = await readFile(file, "utf8");
  return Object.fromEntries(
    raw
      .split(/\r?\n/)
      .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      }),
  );
}

async function main() {
  const env = { ...(await readEnv(ENV_PATH)), ...process.env };
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error("× Нет TELEGRAM_BOT_TOKEN в .env.local");
    process.exit(1);
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`, {
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json();

  if (!data.ok) {
    console.error("× Telegram:", data.description);
    process.exit(1);
  }

  const info = data.result;
  console.log("URL:                ", info.url || "(не задан)");
  console.log("Ожидает обновлений: ", info.pending_update_count ?? 0);
  console.log("Последняя ошибка:   ", info.last_error_message || "нет");
  if (info.ip_address) console.log("IP Telegram:        ", info.ip_address);
  if (info.last_synchronization_error_date) {
    console.log("Время последней ошибки:", new Date(info.last_synchronization_error_date * 1000).toLocaleString("ru-RU"));
  }
}

main().catch((error) => {
  console.error("× Ошибка сети:", error.message);
  process.exit(1);
});
