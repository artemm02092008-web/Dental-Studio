import type { Core } from '@strapi/strapi';

const siteUrl = process.env.SITE_URL;

const config: Core.Config.Middlewares = [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'img-src': ["'self'", 'data:', 'blob:', 'https://medaboutme.ru'],
        },
      },
    },
  },
  {
    name: 'strapi::cors',
    config: {
      // Админка, локальная разработка (3000–3005 — Next подбирает свободный порт)
      // и опубликованный сайт. SITE_URL в .env, например
      // https://artemm02092008-web.github.io
      // Важно: origin — функция, потому что Strapi сравнивает по списку точных
      // строк и регулярные выражения в нём не работают.
      origin: (ctx: { get(name: string): string }) => {
        const requestOrigin = ctx.get('Origin');
        const allowed = [
          'http://localhost:1337',
          'http://127.0.0.1:1337',
          ...(siteUrl ? [siteUrl] : []),
        ];
        if (allowed.includes(requestOrigin) || /^http:\/\/(localhost|127\.0\.0\.1):300\d$/.test(requestOrigin)) {
          return requestOrigin;
        }
        return '';
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS'],
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
      keepHeaderOnError: true,
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
