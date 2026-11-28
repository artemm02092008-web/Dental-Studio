// Сборка статического сайта для GitHub Pages.
//
// GitHub Pages отдаёт только готовые файлы, а у проекта есть серверные роуты
// (app/api/*). Next.js не умеет собирать их при `output: "export"`, поэтому
// на время сборки папка app/api откладывается в сторону, а после — возвращается.
// Заявки на Pages отправляет браузер посетителя прямо в Telegram (LeadForm).
//
// Цены на самой странице берутся из демо-CMS Strapi, если заданы
// NEXT_PUBLIC_STRAPI_URL и NEXT_PUBLIC_STRAPI_TOKEN (переменные пробрасываются
// в сборку Next.js из окружения). Если нет — страница показывает
// закоммиченный data/prices.json.
import { spawnSync } from "node:child_process";
import { existsSync, rmSync, renameSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const apiDir = join(root, "app", "api");
const apiStash = join(root, ".api-stash");
const nextDir = join(root, ".next");

if (process.env.NEXT_PUBLIC_STRAPI_URL) {
  console.log(`Цены страницы /prices будут читаться из Strapi: ${process.env.NEXT_PUBLIC_STRAPI_URL}`);
} else {
  console.log("NEXT_PUBLIC_STRAPI_URL не задан — цены будут из data/prices.json");
}

/** Возвращает app/api на место, если сборка упала посередине */
function restoreApi() {
  if (existsSync(apiStash) && !existsSync(apiDir)) {
    renameSync(apiStash, apiDir);
    console.log("app/api возвращена на место");
  }
}

process.on("exit", restoreApi);
process.on("SIGINT", () => {
  restoreApi();
  process.exit(1);
});

if (!existsSync(apiDir) && existsSync(apiStash)) {
  // Прошлая сборка не завершилась — сначала восстанавливаем
  restoreApi();
}

const basePath = process.env.NEXT_BASE_PATH ?? "";
console.log(`Статическая сборка${basePath ? ` в подпапку ${basePath}` : ""} для GitHub Pages`);

if (existsSync(apiDir)) {
  renameSync(apiDir, apiStash);
}
if (existsSync(nextDir)) {
  rmSync(nextDir, { recursive: true, force: true });
}

const result = spawnSync("npx", ["--no-install", "next", "build"], {
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    GITHUB_PAGES: "true",
    NEXT_PUBLIC_STATIC_EXPORT: "true",
    // Заявка уходит из браузера прямо в Telegram: токен нужен клиенту
    NEXT_PUBLIC_TELEGRAM_BOT_TOKEN:
      process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN ?? process.env.TELEGRAM_BOT_TOKEN ?? "",
    NEXT_PUBLIC_TELEGRAM_CHAT_ID:
      process.env.NEXT_PUBLIC_TELEGRAM_CHAT_ID ?? process.env.TELEGRAM_CHAT_ID ?? "",
  },
});

restoreApi();
process.exit(result.status ?? 1);
