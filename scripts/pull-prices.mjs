/**
 * Страница цен из Strapi (data/prices.json) → data/prices.json сайта.
 *
 * Запуск: npm run prices:pull
 *   - берёт прайс из запущенного Strapi (:1337) и перезаписывает data/prices.json
 *     в формате, который читает сайт (см. data/prices.ts);
 *   - затем `npm run build` публикует обновлённые цены.
 *
 * Нужен токен read-only: его выдаёт Strapi при первом запуске
 * (strapi/.tmp/api-token.txt) или создайте вручную в админке:
 *   Settings → API Tokens → Create → Read-only, права на price-category.
 * Токен — в переменной STRAPI_TOKEN или strapi/.env.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = path.join(ROOT, "data", "prices.json");
const TOKEN_FILE = path.join(ROOT, "strapi", ".tmp", "api-token.txt");

const token = process.env.STRAPI_TOKEN ?? (existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, "utf8").trim() : "");
const base = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");

if (!token) {
  console.error("Нет API-токена. Создайте read-only токен в админке Strapi и положите в STRAPI_TOKEN.");
  process.exit(1);
}

const res = await fetch(`${base}/api/price-categories?populate=items&sort=sortOrder:asc&pagination[pageSize]=100`, {
  headers: { Authorization: `Bearer ${token}` },
});

if (!res.ok) {
  console.error(`Strapi ответил ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}

const { data } = await res.json();
if (!Array.isArray(data) || data.length === 0) {
  console.error("В Strapi нет разделов прайса — проверьте коллекцию price-category.");
  process.exit(1);
}

const categories = data.map((category) => ({
  id: category.slug,
  attributes: {
    title: category.title,
    slug: category.slug,
    description: category.description ?? "",
    image: category.image ?? null,
    items: (category.items ?? []).map((item, index) => ({
      id: item.id ?? index + 1,
      attributes: {
        title: item.title,
        note: item.note ?? null,
        // biginteger приходит строкой — сайту нужен number
        price: Number(item.price) || 0,
        unit: item.unit ?? null,
      },
    })),
  },
}));

// Set-Content меняет кодировку, поэтому пишем байты напрямую в UTF-8 без BOM
writeFileSync(OUT_FILE, JSON.stringify({ categories }, null, 4), "utf8");

const count = categories.reduce((sum, c) => sum + c.attributes.items.length, 0);
console.log(`data/prices.json обновлён из Strapi: ${categories.length} разделов, ${count} позиций.`);
console.log("Дальше: npm run build (или npm run build:pages для GitHub Pages).");
