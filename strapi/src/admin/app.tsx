// src/admin/app.tsx
// Локализация админки: интерфейс по-русски (перевод интерфейса Strapi,
// названия коллекций берутся из schema.json — displayName уже на русском).
import type { StrapiApp } from '@strapi/strapi/admin';

export default {
  config: {
    locales: ['ru'],
  },
  bootstrap(_app: StrapiApp) {
    // место для расширений админки
  },
};
