import Link from "next/link";
import { doctors, toUpper } from "@/data/doctors";

/** На главной показываем трёх специалистов — остальные на /doctors */
const featured = doctors.slice(0, 3);

export function DoctorsSection() {
  return (
    <section className="section">
      <div className="container">
        <div className="section__head">
          <div>
            <span className="eyebrow">Команда</span>
            <h2 className="h2 section__title" data-reveal="fade">
              Врачи, к которым не страшно идти
            </h2>
          </div>
          <Link href="/doctors" className="btn btn--ghost btn--small" data-reveal="fade">
            Все врачи
          </Link>
        </div>

        <ul className="doctor-grid">
          {featured.map(({ id, attributes: doc }) => (
            <li key={id} data-reveal data-reveal-group="doctors" data-reveal-step="90">
              <Link href={`/doctors/${doc.slug}`} className="doctor-card">
                <span className="doctor-card__photo">
                  {doc.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={doc.image}
                      alt={`${doc.firstName} ${doc.lastName}`}
                      loading="lazy"
                      style={doc.slug === "volkova-elena" ? { objectPosition: "78% top" } : undefined}
                    />
                  ) : (
                    <span className="doctor-card__initial">{doc.initial}</span>
                  )}
                </span>

                <span className="doctor-card__overlay">
                  <span className="doctor-card__name">
                    <span>{doc.firstName}</span>
                    <span>{doc.lastName}</span>
                  </span>
                  <span className="doctor-card__meta">
                    <span>{toUpper(doc.role)}</span>
                    <span>{toUpper(doc.experience)}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="doctor-note small muted" data-reveal="fade">
          Специализация и опыт каждого врача — на странице команды. Не знаете, к кому записаться?
          Администратор подберёт профильного специалиста.
        </p>
      </div>
    </section>
  );
}
