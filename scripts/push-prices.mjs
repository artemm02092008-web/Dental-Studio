#!/usr/bin/env node
/**
 * scripts/push-prices.mjs — синхронизация data/prices.json → Strapi.
 *
 * Нужна, когда цены меняют в файле (или файл вернули из git), а Strapi
 * остался со старыми значениями. Скрипт идёт по разделам по полю slug
 * и обновляет существующие, а отсутствующие создаёт.
 *
 * Запуск (Strapi работает на :1337):
 *   npm run prices:push
 * Токен: STRAPI_TOKEN или strapi/.tmp/api-token.txt.
 * Токену нужны права на запись: Settings → API Tokens → тип «Full access»
 * (или Custom с insert/update на price-category).
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOKEN_FILE = path.join(ROOT, "strapi", ".tmp", "api-token.txt");
const token = process.env.STRAPI_TOKEN ?? (existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, "utf8").trim() : "");
const base = (process.env.STRAPI_URL ?? "http://localhost:1337").replace(/\/$/, "");

if (!token) {
  console.error("Нет API-токена. Создайте токен в админке Strapi (Settings → API Tokens) и положите в STRAPI_TOKEN.");
  process.exit(1);
}

const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

const api = async (route, init = {}) => {
  const res = await fetch(`${base}${route}`, { ...init, headers: { ...headers, ...init.headers } });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${route}: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
};

const { categories } = JSON.parse(readFileSync(path.join(ROOT, "data", "prices.json"), "utf8"));

const { data: existing } = await api("/api/price-categories?fields[0]=slug&pagination[pageSize]=100");
const bySlug = new Map(existing.map((doc) => [doc.slug, doc.documentId]));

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

console.log(`Strapi обновлён из data/prices.json: создано ${created}, обновлено ${updated} разделов.`);
