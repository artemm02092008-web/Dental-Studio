/**
 * Коллекция «Услуги» и «Направления».
 * Источник данных — data/services.json (формат ответа CMS Strapi v4).
 * При переходе на реальную CMS меняется только тело загрузчиков
 * (import → fetch), публичная структура `{ id, attributes }` и типы не трогаются.
 */
import servicesJson from "./services.json";

export type ServiceIcon =
  | "tooth"
  | "implant"
  | "braces"
  | "whitening"
  | "child"
  | "hygiene";

/** Поля услуги — совпадают с коллекцией CMS "services" */
export type ServiceAttributes = {
  title: string;
  slug: string;
  description: string;
  /** Цена в рублях, null = «по консультации» */
  price: number | null;
  priceNote?: string;
  /** Имя иконки, маппится на SVG в components/Icon.tsx */
  icon: ServiceIcon;
  duration: string;
  badge?: string;
};

export type Service = {
  id: number;
  attributes: ServiceAttributes;
};

/** Поля направления — совпадают с коллекцией CMS "service-categories" */
export type ServiceCategoryAttributes = {
  title: string;
  slug: string;
  description: string;
  howItWorks: string;
  image: string;
  relatedSlug: string;
  icon: ServiceIcon;
  priceSlug: string;
};

export type ServiceCategory = {
  id: string;
  attributes: ServiceCategoryAttributes;
};

/* ---------- Загрузчики (в CMS станут async fetch) ---------- */

export const services = (servicesJson as { services: Service[] }).services;

export const serviceCategories = (servicesJson as { categories: ServiceCategory[] })
  .categories;

/** select из CMS — используется для сортировки карточек на главной */
export const featuredServices = services.slice(0, 6);

export const serviceBySlug: Record<string, Service | undefined> = Object.fromEntries(
  services.map((s) => [s.attributes.slug, s]),
);

export const serviceCategoryBySlug: Record<string, ServiceCategory | undefined> =
  Object.fromEntries(serviceCategories.map((c) => [c.attributes.slug, c]));
