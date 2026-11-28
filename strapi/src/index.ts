import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Core } from '@strapi/strapi';

/**
 * Демо-стенд для правки цен (Strapi 5, SQLite).
 *
 * bootstrap выполняется при каждом запуске (и при авто-перезагрузке в dev):
 *  1) создаёт read-only API-токен для сайта, если его ещё нет —
 *     токен печатается в консоль и сохраняется в strapi/.tmp/api-token.txt;
 *  2) наполняет коллекцию «Раздел прайса» из data/prices.json, если коллекция пуста;
 *  3) сверяет с файлом уже наполненный прайс и печатает в консоль, где цены
 *     отличаются, — правки из админки при этом НЕ затираются.
 *
 * SITE_URL: адрес опубликованного сайта — добавляется в разрешённые Origins CORS,
 * иначе браузер посетителя не сможет прочитать прайс.
 */

const SEED_FILE = join(process.cwd(), 'data', 'prices.json');
const PROJECT_DIR = join(process.cwd(), 'strapi');
const TOKEN_FILE = join(PROJECT_DIR, '.tmp', 'api-token.txt');

type SeedItem = {
  id?: number;
  attributes: { title: string; note: string | null; price: number; unit: string | null };
};
type SeedCategory = {
  id: string;
  attributes: {
    title: string;
    slug: string;
    description: string;
    image?: string | null;
    items: SeedItem[];
  };
};

async function ensureApiToken(strapi: Core.Strapi) {
  const existing = await strapi.db
    .query('admin::api-token')
    .findOne({ where: { name: 'site-prices-read' } });
  if (existing) return;

  const created = await strapi.service('admin::api-token').create({
    name: 'site-prices-read',
    description: 'Чтение прайса сайтом стоматологии (доступен только GET)',
    type: 'read-only',
    lifespan: null,
  });

  strapi
    .log.info(
      `API-токен для сайта (Settings → API Tokens, «site-prices-read»):\n  ${created.accessKey}\n` +
        `  Готовый адрес прайса: http://localhost:${process.env.PORT ?? 1337}/api/price-categories` +
        `?populate=items&sort=sortOrder:asc`,
    );
  try {
    const { mkdirSync, writeFileSync } = await import('node:fs');
    const { dirname } = await import('node:path');
    mkdirSync(dirname(TOKEN_FILE), { recursive: true });
    writeFileSync(TOKEN_FILE, created.accessKey, 'utf8');
    strapi.log.info(`Токен сохранён в ${TOKEN_FILE} — его читает scripts/pull-prices.mjs`);
  } catch (err) {
    strapi.log.warn(`Токен не сохранён в файл: ${(err as Error).message}`);
  }
}

async function seedPrices(strapi: Core.Strapi) {
  if (!existsSync(SEED_FILE)) {
    strapi.log.warn(`Нет файла ${SEED_FILE} — наполнение прайса пропущено`);
    return;
  }

  const total = await strapi.db.query('api::price-category.price-category').count();
  if (total > 0) {
    strapi.log.info(`Прайс уже наполнен: ${total} разделов — наполнение пропущено`);
    return;
  }

  const { categories } = JSON.parse(readFileSync(SEED_FILE, 'utf8')) as { categories: SeedCategory[] };
  await applySeed(strapi, 'create', categories);

  const items = categories.reduce((sum, c) => sum + c.attributes.items.length, 0);
  strapi.log.info(`Прайс наполнен: ${categories.length} разделов, ${items} позиций из data/prices.json`);
}

/** Перезаписать прайс в Strapi данными из data/prices.json (по slug раздела) */
async function resetPrices(strapi: Core.Strapi) {
  if (!existsSync(SEED_FILE)) throw new Error(`Нет файла ${SEED_FILE}`);
  const { categories } = JSON.parse(readFileSync(SEED_FILE, 'utf8')) as { categories: SeedCategory[] };
  await applySeed(strapi, 'update', categories);
  strapi.log.info(`Прайс перезаписан из data/prices.json: ${categories.length} разделов`);
}

async function applySeed(strapi: Core.Strapi, mode: 'create' | 'update', categories: SeedCategory[]) {
  const docs = strapi.documents('api::price-category.price-category');
  const existing = await docs.findMany({ fields: ['slug'] });
  const bySlug = new Map(existing.map((doc) => [(doc as { slug: string }).slug, doc.documentId]));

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
        // biginteger в Strapi — строка
        price: String(item.attributes.price),
        unit: item.attributes.unit,
      })),
    };

    const documentId = bySlug.get(category.attributes.slug);
    if (documentId && mode === 'update') {
      await docs.update({ documentId, data });
    } else if (!documentId) {
      await docs.create({ data });
    }
  }
}

/** Показать, чем прайс в Strapi отличается от data/prices.json (без изменения данных) */
async function comparePrices(strapi: Core.Strapi) {
  if (!existsSync(SEED_FILE)) return;
  const { categories } = JSON.parse(readFileSync(SEED_FILE, 'utf8')) as { categories: SeedCategory[] };
  const docs = await strapi
    .documents('api::price-category.price-category')
    .findMany({ populate: ['items'], sort: { sortOrder: 'asc' } } as never);
  const bySlug = new Map(docs.map((doc) => [(doc as unknown as SeedCategory).attributes?.slug ?? (doc as { slug: string }).slug, doc]));

  const diffs: string[] = [];
  for (const category of categories) {
    const doc = bySlug.get(category.attributes.slug) as
      | { title?: string; items?: { title: string; price: string }[] }
      | undefined;
    if (!doc) {
      diffs.push(`раздел «${category.attributes.title}» есть в файле, но нет в Strapi`);
      continue;
    }
    const strapiItems = new Map((doc.items ?? []).map((item) => [item.title, Number(item.price)]));
    for (const item of category.attributes.items) {
      const price = strapiItems.get(item.attributes.title);
      if (price !== undefined && price !== item.attributes.price) {
        diffs.push(`${category.attributes.title} → ${item.attributes.title}: в Strapi ${price} ₽, в файле ${item.attributes.price} ₽`);
      }
    }
  }

  if (diffs.length === 0) {
    strapi.log.info('Прайс в Strapi совпадает с data/prices.json');
    return;
  }
  strapi.log.info(
    `Прайс в Strapi отличается от data/prices.json (${diffs.length}):\n  ` +
      diffs.slice(0, 15).join('\n  ') +
      (diffs.length > 15 ? `\n  …и ещё ${diffs.length - 15}` : '') +
      '\n  Чтобы синхронизировать: npm run prices:pull (Strapi → файл) ' +
      'или PowerShell: Remove-Item strapi\\.tmp\\data.db и перезапуск (файл → Strapi)',
  );
}

{/** Перезапись файл → Strapi вынесена в scripts/push-prices.mjs (через REST). */}
export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    try {
      await ensureApiToken(strapi);
    } catch (err) {
      strapi.log.warn(`Не удалось создать API-токен: ${(err as Error).message}`);
    }

    try {
      await seedPrices(strapi);
      await comparePrices(strapi);
    } catch (err) {
      strapi.log.error(`Не удалось наполнить прайс: ${(err as Error).message}`);
    }
  },

  async destroy() {},
};
