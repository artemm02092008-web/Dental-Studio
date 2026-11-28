#!/usr/bin/env node
/**
 * scripts/seed-strapi.mjs — наполнение Strapi прайсом из data/prices.json.
 *
 * Использует REST API Strapi (без прямого доступа к базе):
 *   1) читает data/prices.json (источник «истины» для цен);
 *   2) создаёт или обновляет разделы коллекции «Раздел прайса» (price-category);
 *   3) печатает адрес готового прайса для сайта.
 *
 * Запуск (Strapi уже работает на :1337):
 *   node scripts/seed-strapi.mjs                     # без токена — через bootstrap в Strapi
 *   STRAPI_TOKEN=<токен> node scripts/seed-strapi.mjs  # через REST API
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STRAPI_URL = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");
const TOKEN = process.env.STRAPI_TOKEN ?? "";

const headers = { "Content-Type": "application/json" };
if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

const { categories } = JSON.parse(readFileSync(path.join(ROOT, "data", "prices.json"), "utf8"));

const api = async (route, init = {}) => {
  const res = await fetch(`${STRAPI_URL}${route}`, { ...init, headers: { ...headers, ...init.headers } });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${route}: ${res.status} ${JSON.stringify(body)}`);
  return body;
};

async function main() {
  // Существующие разделы: документы с публикацией (Strapi 5)…
  const { data: existing } = await api("/api/price-categories?fields[0]=slug&pagination[pageSize]=100");
  // …и «сырые» записи (на случай, если документы не отдаются из-за Status)
  const { data: rawExisting } = await api("/api/price-categories?status=draft&fields[0]=slug&pagination[pageSize]=100").catch(
    () => ({ data: [] }),
  );
  const bySlug = new Map([...existing, ...rawExisting].map((d) => [d.slug, d.documentId]));

  let created = 0;
  let updated = 0;

  for (const [index, category] of categories.entries()) {
    const data = {
      title: category.attributes.title,
      slug: category.attributes.slug,
      description: category.attributes.description,
      image: category.attributes.image ?? null,
      sortOrder: index + 1,
      items: category.attributes.items.map((item) => ({
        title: item.attributes.title,
        note: item.attributes.note,
        price: String(item.attributes.price),
        unit: item.attributes.unit,
      })),
    };

    const documentId = bySlug.get(category.attributes.slug);
    if (documentId) {
      await api(`/api/price-categories/${documentId}`, { method: "PUT", body: JSON.stringify({ data }) });
      updated += 1;
    } else {
      await api("/api/price-categories", { method: "POST", body: JSON.stringify({ data }) });
      created += 1;
    }
  }

  const items = categories.reduce((sum, c) => sum + c.attributes.items.length, 0);
  console.log(`Разделов: ${categories.length} (создано ${created}, обновлено ${updated}), позиций: ${items}`);
  console.log(`Прайс для сайта: ${STRAPI_URL}/api/price-categories?populate=items&sort=sortOrder:asc`);
}

await main();
