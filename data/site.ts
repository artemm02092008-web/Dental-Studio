/**
 * «Настройки сайта» — single type в CMS (Strapi: single type "site-settings").
 * Здесь живут название, логотип и контакты клиники: правятся без кода.
 *
 * Как сменить бренд:
 *   1. data/site.json → attributes.name / nameLead / nameThin / tagline
 *   2. Логотип: logo.type = "icon" (встроенная SVG-иконка) или "image"
 *      (файл из public/, например "/images/logo.svg").
 *   3. Пересобрать: npm run build
 */
import siteJson from "./site.json";

/** Встроенные SVG-иконки, которые можно поставить в логотип */
export type LogoIconName = "tooth" | "implant" | "braces" | "whitening" | "child" | "hygiene";

export type SiteLogo = {
  /** "icon" — SVG из набора Icon, "image" — картинка из /public или URL */
  type: "icon" | "image";
  icon?: LogoIconName;
  /** Путь к файлу: /images/logo.svg или https://... */
  image?: string;
  alt: string;
};

export type SiteAttributes = {
  /** Полное название — для метаданных, копирайта, JSON-LD */
  name: string;
  /** Слово с жирным начертанием в логотипе */
  nameLead: string;
  /** Слово с тонким начертанием в логотипе (можно оставить пустым) */
  nameThin: string;
  tagline: string;
  description: string;
  license: string;
  logo: SiteLogo;
  contacts: {
    phone: string;
    phoneHref: string;
    email: string;
    hours: string;
    address: string;
  };
};

export type Site = {
  id: number;
  attributes: SiteAttributes;
};

export const site: SiteAttributes = (siteJson as { site: Site[] }).site[0].attributes;

/** Заголовок вкладки: «Страница — Название клиники» */
export const pageTitle = (page: string) => `${page} — ${site.name}`;
