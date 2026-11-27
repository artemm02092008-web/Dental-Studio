import { Icon } from "./Icon";
import { faqItems } from "@/data/faq";

export function FaqSection() {
  return (
    <section className="section">
      <div className="container">
        <div className="section__head">
          <div>
            <span className="eyebrow">Вопросы и ответы</span>
            <h2 className="h2 section__title" data-reveal="fade">
              Отвечаем на частые вопросы
            </h2>
          </div>
          <p className="lead section__desc">
            Если не нашли ответ — позвоните, администратор разберётся вместе с врачом.
          </p>
        </div>

        <div className="faq">
          {faqItems.map(({ id, attributes: item }) => (
            <details key={id} className="faq-item" data-reveal="fade" data-reveal-group="faq" data-reveal-step="40">
              <summary className="faq-item__q">
                <span>{item.question}</span>
                <span className="faq-item__toggle" aria-hidden="true">
                  <Icon name="check" size={16} />
                </span>
              </summary>
              <div className="faq-item__a">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
