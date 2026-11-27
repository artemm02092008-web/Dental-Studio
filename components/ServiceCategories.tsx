// components/ServiceCategories.tsx
import Link from "next/link";
import { serviceCategories } from "@/data/services";
import { Icon } from "./Icon";
import { ServiceMedia } from "./ServiceMedia";

/**
 * Каталог услуг: крупные плитки.
 * По умолчанию — фото (object-fit: cover). При наведении/фокусе фото уходит
 * в лёгкий зум + затемнение, поверх проявляется описание и ссылка «Подробнее…».
 * Если файла картинки ещё нет — показывается градиентный плейсхолдер с иконкой.
 */
export function ServiceCategories() {
  return (
    <ul className="cat-grid">
      {serviceCategories.map(({ id, attributes: c }) => (
        <li key={id} className="cat-card" data-reveal data-reveal-group="categories" data-reveal-step="80">
          <Link href={`/services/kategoriya/${c.slug}`} className="cat-card__link" aria-label={c.title}>
            {/* Фото/плейсхолдер */}
            <span className="cat-card__media">
              <ServiceMedia
                src={c.image}
                alt={c.title}
                icon={c.icon}
                className="cat-card__img"
                mediaClassName="cat-card__media-fill"
                fallbackSize={56}
              />
              <span className="cat-card__scrim" aria-hidden="true" />
            </span>

            {/* Контент: заголовок всегда, описание — на hover/focus */}
            <span className="cat-card__body">
              <span className="cat-card__head">
                <span className="cat-card__title">{c.title}</span>
                <span className="cat-card__icon">
                  <Icon name={c.icon} size={20} />
                </span>
              </span>
              <span className="cat-card__reveal">
                <span className="cat-card__desc">{c.description}</span>
                <span className="cat-card__more">
                  Подробнее
                  <span className="cat-card__more-arrow" aria-hidden="true">
                    <Icon name="check" size={14} />
                  </span>
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
