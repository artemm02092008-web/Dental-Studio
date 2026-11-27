// components/Hero.tsx
import Image from "next/image";
import { Icon } from "./Icon";
import { trustStats } from "@/data/trust";
import { site } from "@/data/site";

export function Hero() {
  return (
    <section className="hero">
      <div className="container hero__inner">
        <div className="hero__content">
          <span className="chip hero__chip">
            <Icon name="sterile" size={14} />
            Принимаем новых пациентов
          </span>

          <h1 className="display hero__title">
            Стоматология, где цена <span className="hero__accent">не меняется</span> по ходу лечения
          </h1>

          <p className="lead hero__lead">
            Диагностика до плана, план до денег. Мы показываем снимки на экране, фиксируем смету в договоре
            и вскрываем стерильные наборы при вас.
          </p>

          <div className="hero__actions">
            <a href="#booking" className="btn btn--primary">
              Записаться на консультацию
              <Icon name="clock" size={18} />
            </a>
            <a href="/prices" className="btn btn--ghost">
              Посмотреть цены
            </a>
          </div>

          <p className="small muted hero__hint">
            Первый визит: осмотр, КТ по показаниям и план лечения — <strong>0 ₽</strong>, 40 минут.
          </p>
        </div>

        <div className="hero__media" aria-hidden="true">
          <div className="hero__photo">
            {/* Картинка клиники */}
            <Image
              src="https://rosretail.com/storage/uploads/blocks/324/image/3.jpg"
              alt={`Стоматологическая клиника ${site.name}`}
              fill
              priority
              style={{ objectFit: "cover", objectPosition: "center" }}
            />
          </div>
        </div>
      </div>

      <div className="container">
        <dl className="stats">
          {trustStats.map(({ id, attributes: s }) => (
            <div key={id} className="stats__item">
              <dt className="stats__value">{s.title}</dt>
              <dd className="stats__label">{s.description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}