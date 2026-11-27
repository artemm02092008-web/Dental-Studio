// scripts/telegram-setup.mjs
// Настройка Telegram-бота: находит ваш chat_id и записывает его в .env.local.
//
// Как пользоваться:
//   1. В Telegram откройте бота @dental_studio_support_bot и нажмите «Start»
//   2. В терминале: node scripts/telegram-setup.mjs
//
// Если api.telegram.org недоступен напрямую (частая проблема у провайдеров),
// укажите прокси в .env.local:
//   TELEGRAM_PROXY=http://127.0.0.1:10809     (HTTP-прокси, у v2ray обычно так)
//   TELEGRAM_PROXY=socks5://127.0.0.1:10808   (SOCKS5 — ставится через npm i socks-proxy-agent)

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ENV_PATH = path.resolve(".env.local");
const EXAMPLE_PATH = path.resolve(".env.local.example");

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
  const env = { ...(await readEnv(EXAMPLE_PATH)), ...(await readEnv(ENV_PATH)) };
  const token = env.TELEGRAM_BOT_TOKEN;

  if (!token || token.includes("<")) {
    console.error("× В .env.local нет TELEGRAM_BOT_TOKEN. Скопируйте .env.local.example → .env.local");
    process.exit(1);
  }

  // Если сервер настроен на прокси — скрипт идёт тем же путём, что и сайт
  const proxy = env.TELEGRAM_PROXY || process.env.TELEGRAM_PROXY;
  let dispatcher;
  if (proxy) {
    try {
      if (proxy.startsWith("http")) {
        const { ProxyAgent } = await import("undici");
        dispatcher = new ProxyAgent(proxy);
      } else {
        const { SocksProxyAgent } = await import("socks-proxy-agent");
        dispatcher = new SocksProxyAgent(proxy);
      }
      console.log(`→ Иду через прокси ${proxy}`);
    } catch (error) {
      console.error("× Прокси не подключился:", error.message);
      if (proxy.startsWith("socks")) {
        console.error("  Для SOCKS5 нужен пакет: npm i socks-proxy-agent");
      }
      process.exit(1);
    }
  }

  const call = async (method, init) => {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      ...init,
      ...(dispatcher ? { dispatcher } : {}),
      signal: AbortSignal.timeout(15_000),
    });
    return response.json();
  };

  console.log("→ Проверяю бота…");
  const me = await call("getMe");
  if (!me.ok) {
    console.error("× Telegram отверг токен:", me.description);
    process.exit(1);
  }
  console.log(`✓ Бот найден: @${me.result.username} (${me.result.first_name})`);

  console.log("→ Ищу, кто писал боту…");
  const updates = await call("getUpdates?limit=100");
  if (!updates.ok) {
    console.error("× getUpdates:", updates.description);
    process.exit(1);
  }

  const chats = new Map();
  for (const update of updates.result) {
    const chat = update.message?.chat ?? update.edited_message?.chat ?? update.my_chat_member?.chat;
    if (chat) {
      chats.set(chat.id, {
        id: chat.id,
        title:
          [chat.first_name, chat.last_name].filter(Boolean).join(" ") ||
          chat.title ||
          chat.username ||
          "без имени",
        type: chat.type,
      });
    }
  }

  if (chats.size === 0) {
    console.error(
      "\n× Сообщений нет. Откройте бота и нажмите «Start», затем запустите скрипт ещё раз:\n" +
        `  https://t.me/${me.result.username}\n`,
    );
    process.exit(1);
  }

  const found = [...chats.values()];
  console.log("\nКто писал боту:");
  found.forEach((chat, i) => console.log(`  ${i + 1}. ${chat.title} — chat_id ${chat.id} (${chat.type})`));

  // Берём последнего: обычно это владелец, который только что нажал /start
  const target = found[found.length - 1];
  console.log(`\n→ Пишу chat_id ${target.id} в .env.local`);

  let raw = existsSync(ENV_PATH) ? await readFile(ENV_PATH, "utf8") : "";
  if (/^TELEGRAM_CHAT_ID=.*$/m.test(raw)) {
    raw = raw.replace(/^TELEGRAM_CHAT_ID=.*$/m, `TELEGRAM_CHAT_ID=${target.id}`);
  } else {
    raw = raw.trimEnd() + `\nTELEGRAM_CHAT_ID=${target.id}\n`;
  }
  await writeFile(ENV_PATH, raw, "utf8");

  console.log("→ Отправляю тестовое сообщение…");
  const sent = await call("sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: target.id,
      text: "✅ Бот подключён к форме сайта.\n\nСюда будут приходить заявки: имя, телефон, услуга.",
    }),
  });

  if (!sent.ok) {
    console.error("× Не удалось отправить:", sent.description);
    process.exit(1);
  }

  console.log(`\n✓ Готово. Сообщение отправлено @${me.result.username} — проверьте чат с ботом.`);
  console.log("✓ Дальше: npm run build && npm start, затем отправьте тестовую заявку с формы.");
}

main().catch((error) => {
  console.error("× Ошибка:", error.message);
  if (/fetch failed|timeout|aborted/i.test(error.message)) {
    console.error(
      [
        "  api.telegram.org не отвечает напрямую — у этого провайдера так часто бывает.",
        "  Варианты:",
        "    1. Включите VPN и запустите скрипт снова.",
        "    2. Если есть локальный прокси (v2ray/clash): добавьте в .env.local",
        "         TELEGRAM_PROXY=http://127.0.0.1:10809",
        "       затем снова: npm run telegram:setup",
        "    3. Надёжнее всего для сайта — деплой на Vercel: там исходящий доступ к",
        "       api.telegram.org открыт, и бот работает и у вас, и у любого посетителя.",
      ].join("\n"),
    );
  }
  process.exit(1);
});
