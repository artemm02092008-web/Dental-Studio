// lib/cms.ts — чтение прайса из Strapi (демо-CMS) в браузере посетителя.
//
// Сайт остаётся статическим: при открытии страницы цен компонент запрашивает
// Strapi, а если CMS недоступна — показывает цены из data/prices.json
// (они вшиты в сборку). Так страница работает и на GitHub Pages.
//
// Настройка (корень проекта, .env.local и GitHub Actions → Variables):
//   NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
//   NEXT_PUBLIC_STRAPI_TOKEN=<read-only токен из strapi/.tmp/api-token.txt>
//
// Чтобы браузер мог обращаться к Strapi, его адрес должен быть в SITE_URL
// (strapi/.env) — см. strapi/config/middlewares.ts.
import type { PriceCategory, PriceItem } from "@/data/prices";

const STRAPI_URL = (process.env.NEXT_PUBLIC_STRAPI_URL ?? "").replace(/\/$/, "");
const STRAPI_TOKEN = process.env.NEXT_PUBLIC_STRAPI_TOKEN ?? "";

/** Настроена ли связь с CMS: без адреса и токена сайт показывает файл */
export const cmsEnabled = Boolean(STRAPI_URL && STRAPI_TOKEN);

type CmsPriceCategory = {
  id: number | string;
  title: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  sortOrder?: number | null;
  items?: { id: number; title: string; note?: string | null; price: string | number; unit?: string | null }[];
};

function toPriceCategory(category: CmsPriceCategory): PriceCategory {
  return {
    id: category.slug,
    attributes: {
      title: category.title,
      slug: category.slug,
      description: category.description ?? "",
      image: category.image ?? null,
      items: (category.items ?? []).map<PriceItem>((item, index) => ({
        id: item.id ?? index + 1,
        attributes: {
          title: item.title,
          note: item.note ?? null,
          // В Strapi поле price — biginteger, оно приходит строкой
          price: Number(item.price) || 0,
          unit: item.unit ?? null,
        },
      })),
    },
  };
}

/**
 * Закэшированный запрос: страница цен и страница услуг запрашивают прайс
 * одновременно, а уходит один запрос.
 */
let cached: Promise<PriceCategory[] | null> | null = null;

export function fetchPriceCategories(): Promise<PriceCategory[] | null> {
  if (!cmsEnabled) return Promise.resolve(null);
  if (!cached) {
    cached = fetch(
      `${STRAPI_URL}/api/price-categories?populate=items&sort=sortOrder:asc&pagination[pageSize]=100`,
      { headers: { Authorization: `Bearer ${STRAPI_TOKEN}` } },
    )
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`Strapi ${res.status}`))))
      .then((payload: { data?: CmsPriceCategory[] }) =>
        Array.isArray(payload.data) && payload.data.length > 0 ? payload.data.map(toPriceCategory) : null,
      )
      .catch(() => {
        cached = null; // при следующем открытии страницы попробуем снова
        return null;
      });
  }
  return cached;
}

export { STRAPI_URL };
