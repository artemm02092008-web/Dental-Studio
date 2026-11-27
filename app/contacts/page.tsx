// app/contacts/page.tsx — серверный компонент.
// Метаданные и JSON-LD отдаются статически, форма вынесена в LeadForm (client).
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Icon } from "@/components/Icon";
import { LeadForm } from "@/components/LeadForm";
import { site, pageTitle } from "@/data/site";

export const metadata: Metadata = {
  title: pageTitle("Контакты и запись на приём"),
  description: `Адрес, телефон и режим работы стоматологии ${site.name}. Оставьте заявку — администратор перезвонит в течение 15 минут и подберёт удобное время.`,
};

const contacts = [
  {
    id: "phone",
    icon: "phone" as const,
    title: "Телефон",
    value: site.contacts.phone,
    href: site.contacts.phoneHref,
  },
  {
    id: "email",
    icon: "document" as const,
    title: "Email",
    value: site.contacts.email,
    href: `mailto:${site.contacts.email}`,
  },
  {
    id: "hours",
    icon: "clock" as const,
    title: "Режим работы",
    value: site.contacts.hours,
  },
  {
    id: "address",
    icon: "scanner" as const,
    title: "Адрес",
    value: site.contacts.address,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dentist",
  name: site.name,
  telephone: site.contacts.phone,
  email: site.contacts.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "ул. Примерная, 14",
    addressLocality: "Москва",
    addressCountry: "RU",
  },
  openingHours: "Mo-Sa 09:00-21:00",
};

export default function ContactsPage() {
  return (
    <>
      <Header />
      <main className="section" style={{ paddingTop: "60px", paddingBottom: "80px" }}>
        <div className="container">
          <div className="section__head" style={{ marginBottom: "48px" }}>
            <div>
              <span className="eyebrow">Контакты</span>
              <h1 className="h1" style={{ marginTop: "12px" }}>
                Запишитесь на приём
              </h1>
            </div>
            <p className="lead section__desc">
              Оставьте заявку — свяжемся в течение 15 минут в рабочее время и подберём удобное время.
            </p>
          </div>

          <div className="contact-layout">
            {/* Информация о клинике */}
            <div className="contact-info" data-reveal>
              <p className="lead contact-info__lead">
                Приходите на консультацию: осмотр, КТ по показаниям и план лечения с ценами — до оплаты
                самого лечения. План можно взять с собой.
              </p>

              <ul className="contact-info__list">
                {contacts.map((c) => (
                  <li key={c.id} className="contact-info__item">
                    <span className="trust-card__icon contact-info__icon">
                      <Icon name={c.icon} size={20} />
                    </span>
                    <div>
                      <h2 className="h4 contact-info__title">{c.title}</h2>
                      {c.href ? (
                        <a href={c.href} className="contact-info__value contact-info__value--link">
                          {c.value}
                        </a>
                      ) : (
                        <span className="contact-info__value">{c.value}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="contact-info__map" aria-hidden="true">
                <Icon name="scanner" size={28} />
                <span className="small muted">Карта проезда — в разработке</span>
              </div>
            </div>

            {/* Форма заявки */}
            <div className="card contact-form-card" data-reveal>
              <h2 className="h3 contact-form-card__title">Заявка на консультацию</h2>
              <LeadForm idPrefix="contacts" source="contacts-page" variant="page" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
