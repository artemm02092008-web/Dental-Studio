/**
 * Коллекция «Врачи».
 * Источник данных — data/doctors.json (формат ответа CMS Strapi v4).
 * Поля соответствуют коллекции "doctors": title, slug, description, icon + профильные.
 */
import doctorsJson from "./doctors.json";
import type { ServiceIcon } from "./services";

export type Certificate = {
  title: string;
  year: string;
  image?: string;
};

/** Поля врача — совпадают с коллекцией CMS "doctors" */
export type DoctorAttributes = {
  slug: string;
  /** Полное ФИО одной строкой (CMS-поле title) */
  title: string;
  lastName: string;
  firstName: string;
  middleName: string;
  /** Инициалы для плейсхолдера фото */
  initial: string;
  /** Специализация / должность */
  role: string;
  /** Короткое описание (CMS-поле description) */
  description: string;
  experience: string;
  /** Имя иконки специализации */
  icon: ServiceIcon;
  image?: string;
  education: string[];
  quote: string[];
  certificates: Certificate[];
};

export type Doctor = {
  id: number;
  attributes: DoctorAttributes;
};

export const doctors = (doctorsJson as { doctors: Doctor[] }).doctors;

export const doctorBySlug: Record<string, Doctor | undefined> = Object.fromEntries(
  doctors.map((d) => [d.attributes.slug, d]),
);

/** Верхний регистр для подписи в карточке (в CMS это отдельное поле или transform) */
export const toUpper = (value: string) => value.toUpperCase();
