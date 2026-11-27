import type { Metadata } from "next";
import "./globals.css";
import { themeCss } from "./theme.css";
import { inter } from "./fonts";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `${site.tagline} — ${site.name}`,
  description: site.description,
  openGraph: {
    title: `${site.name} — ${site.tagline.toLowerCase()}`,
    description: site.description,
    type: "website",
    locale: "ru_RU",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={inter.variable}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        {/* До первой отрисовки: без JS класс .js не ставится, и блоки не прячутся */}
        <script src="/no-js-guard.js" />
      </head>
      <body>
        {children}
        <RevealOnScroll />
      </body>
    </html>
  );
}
