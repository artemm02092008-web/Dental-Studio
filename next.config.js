/** @type {import('next').NextConfig} */

// GitHub Pages отдаёт только статику: серверных /api/* там нет.
// Включается переменной окружения GITHUB_PAGES=true (её выставляет workflow).
const isPages = process.env.GITHUB_PAGES === "true";

// На Pages сайт лежит в подпапке /<repo>/, поэтому ассеты и ссылки должны
// начинаться с неё. Имя репозитория передаётся в сборку как NEXT_BASE_PATH,
// для своего домена — пустая строка (корень).
const basePath = isPages ? (process.env.NEXT_BASE_PATH ?? "") : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Папка лежит внутри другого JS-проекта — фиксируем корень трассировки.
    outputFileTracingRoot: __dirname,
  },

  // --- Статический экспорт для GitHub Pages ---
  ...(isPages
    ? {
        output: "export",
        trailingSlash: true,
        basePath: basePath || undefined,
        assetPrefix: basePath || undefined,
        images: { unoptimized: true },
      }
    : {
        // Локально и на хостинге с Node — обычный сервер + оптимизация картинок
        images: {
          remotePatterns: [
            {
              protocol: "https",
              hostname: "rosretail.com",
              port: "",
              pathname: "/**",
            },
          ],
        },
      }),
};

module.exports = nextConfig;
