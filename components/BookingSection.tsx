import { Icon } from "./Icon";
import { LeadForm } from "./LeadForm";

const benefits = [
  { id: 1, title: "Запись в течение дня", text: "Подберём время на этой неделе — перезвоним за 15 минут." },
  { id: 2, title: "Осмотр и план — 0 ₽", text: "Без навязывания лечения: план можно взять с собой." },
  { id: 3, title: "КТ без пересъёмки", text: "Снимок делаем у себя, результаты отдаём вам на руки." },
];

export function BookingSection() {
  return (
    <section className="section" id="booking">
      <div className="container">
        <div className="booking card">
          <div className="booking__info" data-reveal>
            <span className="eyebrow">Заявка</span>
            <h2 className="h2 section__title">Запишитесь на консультацию</h2>
            <p className="lead booking__lead">
              Оставьте номер — администратор перезвонит в рабочее время, подберёт врача и свободный слот.
              Никакой рекламы и повторных звонков.
            </p>

            <ul className="booking__benefits">
              {benefits.map((b) => (
                <li key={b.id}>
                  <span className="booking__check">
                    <Icon name="sterile" size={15} />
                  </span>
                  <div>
                    <strong className="small">{b.title}</strong>
                    <span className="small muted booking__benefit-text">{b.text}</span>
                  </div>
                </li>
              ))}
            </ul>

            <hr className="divider" />

            <div className="booking__contacts">
              <a href="tel:+74951234567" className="booking__phone">
                <Icon name="doctor" size={18} />
                +7 (495) 123-45-67
              </a>
              <span className="small muted">Пн–Сб, 9:00–21:00 · Москва, ул. Примерная, 14</span>
            </div>
          </div>

          <LeadForm source="home-booking" />
        </div>      </div>
    </section>
  );
}
