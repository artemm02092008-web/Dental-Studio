import { Icon } from "./Icon";

const steps = [
  {
    id: 1,
    title: "Диагностика",
    text: "Осмотр, КТ по показаниям. Врач показывает снимки на экране и объясняет, что видит.",
  },
  {
    id: 2,
    title: "План и смета",
    text: "Вы получаете план с ценами на каждый этап. Ничего не делаем, пока план не согласован.",
  },
  {
    id: 3,
    title: "Лечение",
    text: "Стерильные наборы вскрываются при вас. Смета в договоре — итог совпадает.",
  },
  {
    id: 4,
    title: "Контроль",
    text: "Осмотр через 2 недели и через полгода. Напоминаем сами, не ждём, пока заболит.",
  },
];

export function ProcessSection() {
  return (
    <section className="section process">
      <div className="container">
        <div 
          className="process__card"
          style={{
            backgroundColor: "#ffffff", // Белый фон вместо черного
            color: "var(--brand-text)", // Темный текст
            border: "1px solid var(--border)", // Тонкая рамка
            boxShadow: "0 10px 30px rgba(0,0,0,0.05)" // Легкая тень
          }}
          data-reveal
        >
          <div className="process__intro">
            <span className="eyebrow" style={{ color: "var(--brand-primary)" }}>Как проходит лечение</span>
            <h2 className="h2 section__title" style={{ color: "var(--brand-text)" }}>
              Четыре шага, на каждом из которых вы контролируете процесс
            </h2>
            <p className="lead" style={{ color: "var(--text-secondary)" }}>
              От первого звонка до контрольного осмотра пациент проходит один маршрут. Ни один шаг не
              начинается без вашего «да».
            </p>
            <div className="process__badges">
              {/* Бейджи делаем светло-синими, чтобы не сливались с белым фоном */}
              <span className="chip" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary-strong)" }}>
                <Icon name="shield" size={14} />
                Гарантия на работы
              </span>
              <span className="chip" style={{ background: "var(--brand-primary-soft)", color: "var(--brand-primary-strong)" }}>
                <Icon name="price" size={14} />
                Смета в договоре
              </span>
            </div>
          </div>

          <ol className="process__steps">
            {steps.map((s) => (
              <li key={s.id} className="process__step" style={{ borderTopColor: "var(--border)" }}>
                <span className="process__num" style={{ color: "var(--brand-primary)" }}>{String(s.id).padStart(2, "0")}</span>
                <div>
                  <h3 className="h3" style={{ color: "var(--brand-text)" }}>{s.title}</h3>
                  <p className="muted small" style={{ color: "var(--text-secondary)" }}>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}