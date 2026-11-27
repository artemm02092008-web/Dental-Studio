import { Icon } from "./Icon";

const reviews = [
  {
    id: 1,
    name: "Анна К.",
    detail: "Имплантация, 2 импланта",
    text: "Ожидала «сейчас назовут одну цену, а потом другую» — как в прошлой клинике. Здесь смета в договоре совпала до рубля.",
  },
  {
    id: 2,
    name: "Дмитрий П.",
    detail: "Лечение кариеса",
    text: "Показали КТ на большом экране и объяснили, почему соседний зуб пока не трогаем. Впервые вышел без тревоги.",
  },
  {
    id: 3,
    name: "Марина С.",
    detail: "Детская стоматология",
    text: "Дочка боялась врачей. Первый визит — только знакомство, без кресла и лечения. На втором сама села в кресло.",
  },
];

export function ReviewsSection() {
  return (
    <section className="section">
      <div className="container">
        <div className="section__head">
          <div>
            <span className="eyebrow">Отзывы пациентов</span>
            <h2 className="h2 section__title" data-reveal="fade">
              Что говорят после лечения
            </h2>
          </div>
          <div className="reviews__rating">
            <span className="reviews__stars" aria-label="Оценка 4,9 из 5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Icon key={i} name="star" size={16} />
              ))}
            </span>
            <span className="small muted">4,9 · 1 284 отзыва на независимых площадках</span>
          </div>
        </div>

        <ul className="reviews-grid">
          {reviews.map((r) => (
            <li key={r.id} className="card review-card" data-reveal data-reveal-group="reviews" data-reveal-step="80">
              <span className="reviews__stars reviews__stars--small">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Icon key={i} name="star" size={13} />
                ))}
              </span>
              <p className="review-card__text">«{r.text}»</p>
              <div className="review-card__author">
                <span className="review-card__avatar">{r.name.charAt(0)}</span>
                <div>
                  <strong className="small">{r.name}</strong>
                  <span className="small muted review-card__detail">{r.detail}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
