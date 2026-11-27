// app/prices/page.tsx — страница цен. SSG: данные из data/prices.json
import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { PriceList } from "@/components/PriceList";
import { priceCategories } from "@/data/prices";
import { pageTitle } from "@/data/site";

export const metadata: Metadata = {
  title: pageTitle("Цены на услуги"),
  description:
    "Полный прайс стоматологической клиники: консультации, терапия, эндодонтия, хирургия, протезирование, ортодонтия, гигиена. Цены указаны до лечения.",
};

const guaranteeNotes = [
  { id: 1, icon: "shield" as const, text: "Гарантия от 1 года на терапию и до 10 лет на импланты" },
  { id: 2, icon: "document" as const, text: "Смета фиксируется в договоре и не меняется" },
  { id: 3, icon: "price" as const, text: "Цены с НДС, без «доплат по ходу лечения»" },
];

export default function PricesPage() {
  return (
    <>
      <Header />
      <main>
        <section className="price-top">
          <div className="container">
            <nav className="breadcrumbs" aria-label="Хлебные крошки">
              <Link href="/">Главная</Link>
              <span aria-hidden="true">/</span>
              <span>Цены</span>
            </nav>
            {/* H1 скрыт визуально (keep a11y/seo), заголовок страницы — первый раздел прайса */}
            <h1 className="visually-hidden">Цены на услуги</h1>
          </div>
        </section>

        <div className="container price-sections">
          {priceCategories.map(({ id, attributes: category }, i) => (
            <section
              key={id}
              id={category.slug}
              className={`price-section ${i % 2 === 1 ? "price-section--reverse" : ""}`}
              data-reveal
            >
              <div className="price-section__media">
                {category.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={category.image} alt={category.title} loading="lazy" width={700} height={800} />
                ) : (
                  <span className="price-section__media-fallback">
                    <span className="price-section__media-letter">{category.title.charAt(0)}</span>
                    <Icon name="tooth" size={40} />
                  </span>
                )}
              </div>

              <div className="price-section__body">
                <h2 className="price-section__title">
                  <span className="price-section__accent">{category.title.charAt(0)}</span>
                  {category.title.slice(1)}
                </h2>
                <p className="muted price-section__lead">{category.description}</p>
                <hr className="divider price-section__divider" />
                <PriceList items={category.items} />
              </div>
            </section>
          ))}
        </div>

        <section className="section section--tight">
          <div className="container">
            <div className="price-notes card">
              <div>
                <span className="eyebrow">Прозрачность</span>
                <h2 className="h2" style={{ marginTop: 14 }}>
                  Что значит «цена до лечения»
                </h2>
              </div>
              <ul className="price-notes__list">
                {guaranteeNotes.map((n) => (
                  <li key={n.id}>
                    <span className="price-notes__icon">
                      <Icon name={n.icon} size={20} />
                    </span>
                    <span className="small">{n.text}</span>
                  </li>
                ))}
              </ul>
              <Link href="/contacts" className="btn btn--primary price-notes__cta">
                Получить смету по вашему случаю
              </Link>
            </div>
            <p className="small muted price-disclaimer">
              Информация на странице не является публичной офертой. Актуальные цены подтверждает
              администратор при записи.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
