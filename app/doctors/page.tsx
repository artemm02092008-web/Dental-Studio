// app/doctors/page.tsx
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { doctors, toUpper } from "@/data/doctors";

export default function DoctorsPage() {
  return (
    <>
      <Header />
      <main className="section" style={{ paddingTop: "60px", paddingBottom: "80px" }}>
        <div className="container">
          {/* Заголовок по центру */}
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <h1 className="h1" style={{ margin: "0 0 14px 0" }}>Наши врачи</h1>
            <div
              style={{
                width: "56px",
                height: "4px",
                borderRadius: "100px",
                backgroundColor: "var(--brand-primary, #2962FF)",
                margin: "0 auto",
              }}
            />
          </div>

          {/* Сетка карточек врачей */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
              gap: "24px",
              marginBottom: "64px",
            }}
          >
            {doctors.map(({ id, attributes: doc }) => (
              <Link
                key={id}
                href={`/doctors/${doc.slug}`}
                className="doctor-card"
                data-reveal
                data-reveal-group="doctors-page"
                data-reveal-step="70"
              >
                <div className="doctor-card__photo">
                  {doc.image ? (
                    <img
                      src={doc.image}
                      alt={`${doc.firstName} ${doc.lastName}`}
                      style={doc.slug === "volkova-elena" ? { objectPosition: "78% top" } : undefined}
                    />
                  ) : (
                    <>
                      <span
                        style={{
                          fontSize: "40px",
                          fontWeight: "700",
                          color: "var(--brand-primary, #2962FF)",
                          opacity: 0.35,
                        }}
                      >
                        {doc.initial}
                      </span>
                      <span style={{ fontSize: "12px", marginTop: "6px", opacity: 0.7 }}>
                        Фото врача (4:5)
                      </span>
                    </>
                  )}
                </div>

                <div className="doctor-card__overlay">
                  <div className="doctor-card__name">
                    <div>{doc.firstName}</div>
                    <div>{doc.lastName}</div>
                  </div>
                  <div className="doctor-card__meta">
                    <div>{toUpper(doc.role)}</div>
                    <div>{toUpper(doc.experience)}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Баннер помощи с выбором врача */}
          <div
            style={{
              background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
              borderRadius: "28px",
              padding: "40px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "24px",
            }}
          >
            <div style={{ maxWidth: "560px" }}>
              <h2 className="h3" style={{ margin: "0 0 10px 0", fontSize: "24px" }}>
                Не знаете, к какому врачу записаться?
              </h2>
              <p style={{ margin: 0, fontSize: "15px", lineHeight: "1.6", color: "var(--text-secondary)" }}>
                Опишите вашу задачу — администратор подберёт профильного специалиста и удобное время для
                консультации.
              </p>
            </div>

            <Link
              href="/contacts"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: "52px",
                padding: "0 32px",
                borderRadius: "100px",
                backgroundColor: "var(--brand-primary, #2962FF)",
                color: "#fff",
                fontSize: "15px",
                fontWeight: "600",
                textDecoration: "none",
                boxShadow: "0 8px 24px rgba(41, 98, 255, 0.25)",
                whiteSpace: "nowrap",
              }}
            >
              Подобрать специалиста
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
