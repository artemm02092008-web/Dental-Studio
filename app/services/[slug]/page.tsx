// app/services/[slug]/page.tsx — страница услуги (SSG через generateStaticParams)
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { PriceList } from "@/components/PriceList";
import { services } from "@/data/services";
import { priceCategoriesBySlug } from "@/data/prices";
import { treatmentStages, guarantees } from "@/data/treatment";
import { pageTitle } from "@/data/site";

/** Связь услуги с разделом прайса: одна услуга → один раздел цен (в CMS это relation) */
const priceSectionBySlug: Record<string, string> = {
  "lechenie-kariesa": "terapiya",
  "implantaciya": "hirurgiya",
  "brekety-i-elajnery": "ortodontiya",
  "otbelivanie": "gigiena",
  "detskaya-stomatologiya": "konsultacii",
  "gigiena-i-profilaktika": "gigiena",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.attributes.slug }));
}

/** Статическая страница — контент известен на этапе сборки */
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const service = services.find((s) => s.attributes.slug === params.slug);
  if (!service) return { title: pageTitle("Услуга не найдена") };
  return {
    title: pageTitle(service.attributes.title),
    description: service.attributes.description,
  };
}

const priceFormatter = new Intl.NumberFormat("ru-RU");

export default function ServicePage({ params }: { params: { slug: string } }) {
  const service = services.find((s) => s.attributes.slug === params.slug);

  if (!service) {
    notFound();
  }

  const { title, description, price, priceNote, icon, duration, badge } = service.attributes;
  const priceSection = priceCategoriesBySlug[priceSectionBySlug[service.attributes.slug] ?? ""];
  const priceRows = priceSection ? priceSection.attributes.items.slice(0, 4) : [];
  const related = services.filter((s) => s.attributes.slug !== service.attributes.slug).slice(0, 3);

  return (
    <>
      <Header />
      <main>
        {/* Шапка услуги */}
        <section className="service-hero">
          <div className="container">
            <nav className="breadcrumbs" aria-label="Хлебные крошки">
              <Link href="/">Главная</Link>
              <span aria-hidden="true">/</span>
              <Link href="/services">Услуги</Link>
              <span aria-hidden="true">/</span>
              <span>{title}</span>
            </nav>

            <div className="service-hero__grid">
              <div className="service-hero__info">
                <div className="service-hero__title-row">
                  <span className="service-hero__icon">
                    <Icon name={icon} size={30} />
                  </span>
                  <h1 className="display service-hero__title">{title}</h1>
                </div>

                {badge ? <span className="chip service-hero__badge">{badge}</span> : null}

                <p className="lead service-hero__lead">{description}</p>

                <ul className="service-hero__facts">
                  <li>
                    <Icon name="clock" size={18} />
                    <span>
                      <strong>{duration}</strong>
                      <span className="small muted">длительность приёма</span>
                    </span>
                  </li>
                  <li>
                    <Icon name="shield" size={18} />
                    <span>
                      <strong>Гарантия по договору</strong>
                      <span className="small muted">от 1 года на работы</span>
                    </span>
                  </li>
                  <li>
                    <Icon name="price" size={18} />
                    <span>
                      <strong>Смета до лечения</strong>
                      <span className="small muted">фиксируется письменно</span>
                    </span>
                  </li>
                </ul>
              </div>

              {/* Карточка цены */}
              <aside className="card service-price">
                <span className="eyebrow">Стоимость</span>
                <div className="service-price__value">
                  {price !== null ? (
                    <>
                      <span className="service-price__from">от</span>
                      {priceFormatter.format(price)} ₽
                    </>
                  ) : (
                    "По консультации"
                  )}
                </div>
                {priceNote ? <span className="small muted service-price__note">{priceNote}</span> : null}

                <hr className="divider" />

                <ul className="service-price__list">
                  <li>
                    <Icon name="check" size={16} /> Первичная консультация и план — 0 ₽
                  </li>
                  <li>
                    <Icon name="check" size={16} /> Снимки и КТ на месте, без пересъёмки
                  </li>
                  <li>
                    <Icon name="check" size={16} /> Анестезия подбирается индивидуально
                  </li>
                </ul>

                <Link href="/contacts" className="btn btn--primary service-price__cta">
                  Записаться на приём
                </Link>
                <a href="tel:+74951234567" className="service-price__phone">
                  <Icon name="phone" size={16} /> +7 (495) 123-45-67
                </a>
              </aside>
            </div>
          </div>
        </section>

        {/* Этапы лечения */}
        <section className="section section--tight">
          <div className="container">
            <div className="section__head">
              <div>
                <span className="eyebrow">Как проходит лечение</span>
                <h2 className="h2 section__title">Четыре шага, каждый — с вашего согласия</h2>
              </div>
              <p className="lead section__desc">
                На каждом этапе вы знаете, что происходит, сколько это стоит и что будет дальше.
              </p>
            </div>

            <ol className="stages-grid">
              {treatmentStages.map(({ id, attributes: stage }) => (
                <li key={id} className="stages-card" data-reveal data-reveal-group="stages" data-reveal-step="80">
                  <span className="stages-card__num">{String(id).padStart(2, "0")}</span>
                  <h3 className="stages-card__title">{stage.title}</h3>
                  <p className="muted stages-card__text">{stage.text}</p>
                  <span className="stages-card__duration">{stage.duration}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Прайс по услуге */}
        {priceSection ? (
          <section className="section section--tight">
            <div className="container">
              <div className="service-pricing">
                <div className="service-pricing__intro">
                  <span className="eyebrow">Прайс раздела</span>
                  <h2 className="h2 section__title">{priceSection.attributes.title}</h2>
                  <p className="lead section__desc">{priceSection.attributes.description}</p>
                  <Link href={`/prices#${priceSection.attributes.slug}`} className="btn btn--ghost btn--small">
                    Полный прайс раздела
                  </Link>
                </div>
                <div className="card service-pricing__list">
                  <PriceList items={priceRows} />
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Гарантия */}
        <section className="section section--tight">
          <div className="container">
            <div className="section__head">
              <div>
                <span className="eyebrow">Гарантия</span>
                <h2 className="h2 section__title">Что вы получаете вместе с лечением</h2>
              </div>
            </div>
            <ul className="trust-grid">
              {guarantees.map(({ id, attributes: g }) => (
                <li key={id} className="card trust-card" data-reveal data-reveal-group="guarantees" data-reveal-step="80">
                  <span className="trust-card__icon">
                    <Icon name={g.icon} size={22} />
                  </span>
                  <h3 className="h3">{g.title}</h3>
                  <p className="muted trust-card__text">{g.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Другие услуги */}
        <section className="section section--tight">
          <div className="container">
            <div className="section__head">
              <h2 className="h2 section__title">Другие услуги</h2>
              <Link href="/services" className="btn btn--ghost btn--small">
                Весь каталог
              </Link>
            </div>
            <ul className="related-grid">
              {related.map(({ id, attributes: s }) => (
                <li key={id}>
                  <Link href={`/services/${s.slug}`} className="card related-card">
                    <span className="service-card__icon">
                      <Icon name={s.icon} size={22} />
                    </span>
                    <span className="related-card__body">
                      <span className="h3">{s.title}</span>
                      <span className="small muted">
                        {s.price === null ? "По консультации" : `от ${priceFormatter.format(s.price)} ₽`}
                      </span>
                    </span>
                    <span className="related-card__arrow" aria-hidden="true">
                      <Icon name="check" size={16} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
