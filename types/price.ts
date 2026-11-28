/**
 * Коллекция «Цены» (прайс по разделам).
 * Источник — data/prices.json в формате CMS Strapi v4:
 * collection "price-categories" + component "price-item".
 * Поля группы/позиции совпадают по именам с будущей CMS.
 */
import pricesJson from "../data/prices.json";

/** Поля позиции прайса — component "price-item" */
export type PriceItemAttributes = {
  title: string;
  note: string | null;
  /** Цена в рублях. 0 = бесплатно */
  price: number;
  unit: string | null;
};

export type PriceItem = {
  id: number;
  attributes: PriceItemAttributes;
};

/** Поля раздела прайса — collection "price-categories" */
export type PriceCategoryAttributes = {
  title: string;
  slug: string;
  /** Описание раздела (на странице цен выводится как лид) */
  description: string;
  /** Опционально: фото раздела (полный URL или путь в /public) */
  image?: string | null;
  items: PriceItem[];
};

export type PriceCategory = {
  id: string;
  attributes: PriceCategoryAttributes;
};

/* ---------- Загрузчики (в CMS станут async fetch) ---------- */
export const priceCategories = (pricesJson as { categories: PriceCategory[] }).categories;

export const priceCategoriesBySlug: Record<string, PriceCategory> = Object.fromEntries(
  priceCategories.map((c) => [c.attributes.slug, c]),
);

/**
 * Подборка «Популярные цены» для главной.
 * В CMS это отдельное поле `featured: true` у component "price-item"
 * либо relation-коллекция "popular-prices"; здесь задаём список явно:
 * [slug раздела, id позиции].
 */
const popularRefs: [string, number][] = [
  ["konsultacii", 2], // Консультация с анализом КТ
  ["terapiya", 9], // Поверхностный кариес, фотокомпозит
  ["gigiena", 35], // Комплексная гигиена
  ["hirurgiya", 24], // Имплантация Straumann
  ["protezirovanie", 27], // Коронка из диоксида циркония
  ["ortodontiya", 31], // Металлические брекеты
];

export type PopularPrice = PriceItem & {
  /** Раздел прайса, к которому относится позиция — для ссылки на /prices#slug */
  categorySlug: string;
  categoryTitle: string;
};

export const popularPrices: PopularPrice[] = popularRefs.flatMap(([slug, id]) => {
  const category = priceCategoriesBySlug[slug];
  const item = category?.attributes.items.find((i) => i.id === id);
  if (!category || !item) return [];
  return [
    {
      ...item,
      categorySlug: category.attributes.slug,
      categoryTitle: category.attributes.title,
    },
  ];
});

const formatter = new Intl.NumberFormat("ru-RU");

export function formatPrice(price: number): string {
  if (price === 0) return "0 ₽";
  return `${formatter.format(price)} ₽`;
}
