import localFont from "next/font/local";

/**
 * Inter — локальные файлы (public/fonts), поэтому сайт не зависит от внешних
 * CDN и собирается статикой без запросов к Google Fonts.
 * Веса 400/500/600/700 используют один и тот же вариативный woff2 на каждый
 * поднабор (cyrillic / latin / latin-ext / cyrillic-ext).
 */
export const inter = localFont({
  src: [
    {
      path: "../public/fonts/inter-cyrillic.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../public/fonts/inter-latin.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../public/fonts/inter-latin-ext.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../public/fonts/inter-cyrillic-ext.woff2",
      weight: "400 700",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-inter",
  fallback: ["Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
  preload: false,
});
