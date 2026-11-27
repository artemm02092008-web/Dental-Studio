import Link from "next/link";
import { featuredServices } from "@/data/services";
import { Icon } from "./Icon";

const priceFormatter = new Intl.NumberFormat("ru-RU");

export function ServicesSection() {
  return (
    <section className="section" id="prices">
      <div className="container">
        <div className="section__head">
          <div>
            <span className="eyebrow">Услуги и цены</span>
            <h2 className="h2 section__title">Цены до лечения, а не после</h2>
          </div>
          <Link href="/services" className="btn btn--ghost btn--small services__all">
            Весь каталог услуг
          </Link>
        </div>

        <ul className="services-grid">
          {featuredServices.map(({ id, attributes: s }) => (
            <li key={id} className="card service-card">
              <div className="service-card__top">
                <span className="service-card__icon">
                  <Icon name={s.icon} size={22} />
                </span>
                {s.badge ? <span className="chip">{s.badge}</span> : null}
              </div>

              <h3 className="h3">{s.title}</h3>
              <p className="muted service-card__text">{s.description}</p>

              <div className="service-card__meta">
                <span>
                  <Icon name="clock" size={15} />
                  {s.duration}
                </span>
              </div>

              <hr className="divider" />

              <div className="service-card__footer">
                <div>
                  <span className="service-card__price-label">Цена</span>
                  <span className="service-card__price">
                    {s.price === null ? "По консультации" : <>от {priceFormatter.format(s.price)} ₽</>}
                  </span>
                  {s.priceNote ? <span className="small muted">{s.priceNote}</span> : null}
                </div>
                <Link
                  href={`/services/${s.slug}`}
                  className="btn btn--ghost btn--small service-card__cta"
                  aria-label={`Подробнее об услуге «${s.title}»`}
                >
                  Подробнее
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
