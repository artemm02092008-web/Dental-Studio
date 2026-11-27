import { sterilityPoints } from "@/data/trust";
import { Icon } from "./Icon";

export function TrustSection() {
  return (
    <section className="section">
      <div className="container">
        <div className="section__head">
          <div>
            <span className="eyebrow">Почему нам доверяют</span>
            <h2 className="h2 section__title" data-reveal="fade">
              Стерильность — это процедура, а не обещание
            </h2>
          </div>
          <p className="lead section__desc">
            Мы построили клинику вокруг трёх вещей, которые проверяются, а не декларируются: стерилизация,
            диагностика и прозрачная смета.
          </p>
        </div>

        <ul className="trust-grid">
          {sterilityPoints.map(({ id, attributes: p }) => (
            <li key={id} className="card trust-card" data-reveal data-reveal-group="trust" data-reveal-step="80">
              <span className="trust-card__icon">
                <Icon name={p.icon} size={22} />
              </span>
              <h3 className="h3">{p.title}</h3>
              <p className="muted trust-card__text">{p.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
