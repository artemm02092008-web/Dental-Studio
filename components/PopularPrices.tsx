// components/PopularPrices.tsx — «Цены на популярные услуги» на главной.
// Композиция карточки: заголовок (категория) → подзаголовок (уточнение) → цена.
// Данные — popularPrices из data/prices.ts (в CMS это флаг featured у price-item).
import Link from "next/link";
import { popularPrices, formatPrice } from "@/data/prices";
import { Icon } from "./Icon";

export function PopularPrices() {
  return (
    <section className="section">
      <div className="container">
        <div className="section__head">
          <div>
            <span className="eyebrow">Прозрачные цены</span>
            <h2 className="h2 section__title" data-reveal="fade">
              Сколько стоит популярное лечение
            </h2>
          </div>
          <p className="lead section__desc">
            Цены из действующего прайса клиники — без «от» и мелкого шрифта. Итоговую смету
            фиксируем в договоре после диагностики.
          </p>
        </div>

        <ul className="pop-grid">
          {popularPrices.map((item) => (
            <li key={`${item.categorySlug}-${item.id}`} data-reveal data-reveal-group="popular-prices" data-reveal-step="80">
              <Link
                href={`/prices#${item.categorySlug}`}
                className="card pop-card"
              >
                <span className="pop-card__kind">
                  <Icon name="price" size={14} />
                  {item.categoryTitle}
                </span>

                <span className="pop-card__title">{item.attributes.title}</span>

                <span className="pop-card__note">
                  {item.attributes.note ?? "Позиция прайса"}
                </span>

                <span className="pop-card__foot">
                  <span className="pop-card__value">
                    {formatPrice(item.attributes.price)}
                  </span>
                  {item.attributes.unit ? (
                    <span className="pop-card__unit">{item.attributes.unit}</span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="pop-foot" data-reveal="fade">
          <p className="small muted pop-foot__text">
            В прайсе более 40 позиций: терапия, эндодонтия, хирургия, протезирование,
            ортодонтия и гигиена.
          </p>
          <Link href="/prices" className="btn btn--ghost btn--small">
            Смотреть все цены
          </Link>
        </div>
      </div>
    </section>
  );
}
