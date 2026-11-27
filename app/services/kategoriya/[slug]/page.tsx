// app/services/kategoriya/[slug]/page.tsx — страница направления (SSG)
// Макет: слева фото/описание/этапы, справа прайс с точками-лидерами.
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { ServiceMedia } from "@/components/ServiceMedia";
import { serviceCategories, serviceCategoryBySlug } from "@/data/services";
import { priceCategoriesBySlug } from "@/data/prices";
import { pageTitle } from "@/data/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceCategories.map((c) => ({ slug: c.attributes.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const category = serviceCategoryBySlug[params.slug];
  if (!category) return { title: pageTitle("Услуга не найдена") };
  return {
    title: pageTitle(category.attributes.title),
    description: category.attributes.description,
  };
}

const formatter = new Intl.NumberFormat("ru-RU");

export default function ServiceCategoryPage({ params }: { params: { slug: string } }) {
  const categoryRaw = serviceCategoryBySlug[params.slug];
  if (!categoryRaw) notFound();

  const category = categoryRaw.attributes;
  const priceSection = priceCategoriesBySlug[category.priceSlug];
  const steps = [
    "Консультация и диагностика: осмотр, снимки или КТ по показаниям.",
    "План лечения со сметой — вы видите все позиции до начала работ.",
    "Лечение по плану, с контролем на каждом этапе.",
    "Контрольный осмотр и гарантийное сопровождение.",
  ];

  return (
    <>
      <Header />
      <main>
        <div className="container">
          <nav className="breadcrumbs breadcrumbs--pad" aria-label="Хлебные крошки">
            <Link href="/">Главная</Link>
            <span aria-hidden="true">/</span>
            <Link href="/services">Услуги</Link>
            <span aria-hidden="true">/</span>
            <span>{category.title}</span>
          </nav>

          <div className="dir-layout">
            {/* Левая колонка */}
            <div className="dir-aside" data-reveal>
              <ServiceMedia src={category.image} alt={category.title} icon={category.icon} />

              <h1 className="dir-title">
                <span className="dir-title__accent">{category.title.charAt(0)}</span>
                {category.title.slice(1)}
              </h1>

              <p className="dir-lead">{category.description}</p>

              <h2 className="dir-subtitle">Как все происходит?</h2>
              <p className="dir-text">{category.howItWorks}</p>

              <ol className="dir-steps">
                {steps.map((s, i) => (
                  <li key={i}>
                    <span className="dir-steps__num">{String(i + 1).padStart(2, "0")}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>

              <div className="dir-actions">
                <Link href="/contacts" className="btn btn--primary">
                  Записаться на консультацию
                </Link>
                <Link href={`/services/${category.relatedSlug}`} className="btn btn--ghost">
                  Подробнее об услуге
                </Link>
              </div>
            </div>

            {/* Правая колонка: прайс */}
            <div className="dir-main" data-reveal>
              <h2 className="dir-price-title">
                <span className="dir-price-title__accent">Цены</span> на услуги
              </h2>

              {priceSection ? (
                <ul className="dir-prices">
                  {priceSection.attributes.items.map(({ id, attributes: item }) => (
                    <li key={id} className="dir-prices__row">
                      <span className="dir-prices__main">
                        <span className="dir-prices__name">{item.title}</span>
                        {item.note ? <span className="dir-prices__note">{item.note}</span> : null}
                      </span>
                      <span className="dir-prices__dots" aria-hidden="true" />
                      <span className="dir-prices__value">
                        {item.price === 0 ? "0 ₽" : `${formatter.format(item.price)} ₽`}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="dir-disclaimer">
                Стоимость зависит от клинической ситуации. Итоговая смета — в плане лечения, до начала работ.
                Информация не является публичной офертой.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
