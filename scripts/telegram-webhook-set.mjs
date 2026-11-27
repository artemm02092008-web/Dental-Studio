// scripts/telegram-webhook-set.mjs
// Регистрирует webhook: Telegram сам присылает обновления на https://<домен>/api/telegram/webhook
//
// Запуск (сервер уже задеплоен и доступен из интернета):
//   PUBLIC_URL=https://example.com npm run telegram:webhook:set
//
// Создаёт секрет и печатает его — тот же значение нужно положить
// в TELEGRAM_WEBHOOK_SECRET на сервере.

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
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
  const publicUrl = (env.PUBLIC_URL || "").replace(/\/$/, "");

  if (!token) {
    console.error("× Нет TELEGRAM_BOT_TOKEN в .env.local");
    process.exit(1);
  }
  if (!publicUrl.startsWith("http")) {
    console.error("× Укажите адрес сайта: PUBLIC_URL=https://ваш-домен npm run telegram:webhook:set");
    process.exit(1);
  }

  const secret = env.TELEGRAM_WEBHOOK_SECRET || randomBytes(24).toString("hex");
  const webhookUrl = `${publicUrl}/api/telegram/webhook`;

  console.log(`→ Регистрирую webhook: ${webhookUrl}`);
  const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: webhookUrl,
      secret_token: secret,
      allowed_updates: ["message"],
      drop_pending_updates: true,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json();

  if (!data.ok) {
    console.error("× Telegram отказал:", data.description);
    process.exit(1);
  }

  console.log("✓ Webhook зарегистрирован");
  console.log(`\n  TELEGRAM_WEBHOOK_SECRET=${secret}\n`);
  console.log("  Это значение добавьте в переменные окружения на сервере (Vercel → Settings → Environment Variables).");
  console.log("  Далее откройте бота и нажмите /start — он ответит вашим chat_id.");
  console.log("  Проверить регистрацию: npm run telegram:webhook:info");
}

main().catch((error) => {
  console.error("× Ошибка:", error.message);
  console.error("  Убедитесь, что сервер задеплоен и доступен из интернета, а api.telegram.org не блокируется.");
  process.exit(1);
});
