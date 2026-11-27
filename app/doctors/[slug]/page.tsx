// app/doctors/[slug]/page.tsx
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '../../../components/Header';
import { Footer } from '../../../components/Footer';
import { Icon } from '../../../components/Icon';
import { doctors } from '@/data/doctors';
import { pageTitle } from '@/data/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return doctors.map((doc) => ({
    slug: doc.attributes.slug,
  }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const found = doctors.find((d) => d.attributes.slug === params.slug);
  if (!found) return { title: pageTitle("Врач не найден") };
  return {
    title: pageTitle(found.attributes.title),
    description: found.attributes.description,
  };
}

export default function DoctorDetailPage({ params }: { params: { slug: string } }) {
  const found = doctors.find((d) => d.attributes.slug === params.slug);

  if (!found) {
    notFound();
  }

  const doctor = found.attributes;
  return (
    <>
      <Header />
      <main className="section" style={{ paddingTop: "48px", paddingBottom: "96px" }}>
        <div className="container">

          {/* Хлебные крошки */}
          <nav style={{ marginBottom: "36px", fontSize: "14px", color: "var(--text-secondary)" }}>
            <Link href="/doctors" style={{ color: "var(--brand-primary, #2962FF)", textDecoration: "none" }}>
              Наши врачи
            </Link>
            <span style={{ margin: "0 10px" }}>/</span>
            <span>{doctor.lastName} {doctor.firstName} {doctor.middleName}</span>
          </nav>

          {/* Верхний блок: фото слева + подробное описание справа (как на 1-м скриншоте) */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "56px",
            alignItems: "start",
            marginBottom: "88px"
          }}>
            
            {/* Левая колонка: портретное фото */}
            <div style={{ maxWidth: "420px", width: "100%" }}>
              <div style={{
                width: "100%",
                aspectRatio: "4/5",
                borderRadius: "24px",
                background: "linear-gradient(180deg, #F1F5F9 0%, #E2E8F0 100%)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 20px 40px rgba(15, 23, 42, 0.08)",
                position: "relative"
              }}>
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={`${doctor.lastName} ${doctor.firstName}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
                  />
                ) : (
                  <>
                    <span style={{ fontSize: "56px", fontWeight: "700", color: "var(--brand-primary, #2962FF)", opacity: 0.35 }}>
                      {doctor.initial}
                    </span>
                    <span style={{ fontSize: "13px", color: "#64748B", marginTop: "8px" }}>
                      Фото врача
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Правая колонка: ФИО, образование, обращение врача и кнопка */}
            <div style={{ paddingTop: "8px" }}>
              <h1 className="h1" style={{
                fontSize: "clamp(32px, 4vw, 46px)",
                lineHeight: "1.15",
                margin: "0 0 24px 0",
                color: "#0F172A"
              }}>
                {doctor.lastName} {doctor.firstName}<br />
                {doctor.middleName}
              </h1>

              {/* Короткая линия-разделитель под ФИО */}
              <div style={{
                width: "48px",
                height: "2px",
                backgroundColor: "var(--brand-primary, #2962FF)",
                marginBottom: "24px"
              }} />

              {/* Подзаголовок-должность и стаж */}
              <p style={{
                fontSize: "16px",
                fontWeight: "500",
                color: "#1E293B",
                marginBottom: "20px",
                lineHeight: "1.5"
              }}>
                {doctor.description} <span style={{ color: "var(--brand-primary, #2962FF)", fontWeight: "600" }}>({doctor.experience})</span>
              </p>

              {/* Маркированный список образования и квалификации */}
              <ul style={{
                margin: "0 0 28px 0",
                paddingLeft: "20px",
                display: "grid",
                gap: "10px",
                color: "var(--text-secondary, #475569)",
                fontSize: "15px",
                lineHeight: "1.6"
              }}>
                {doctor.education.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              {/* Прямая речь врача (2 абзаца как на примере) */}
              <div style={{
                display: "grid",
                gap: "16px",
                fontSize: "15px",
                lineHeight: "1.75",
                color: "var(--text-secondary, #475569)",
                fontStyle: "italic",
                marginBottom: "36px"
              }}>
                {doctor.quote.map((paragraph, idx) => (
                  <p key={idx} style={{ margin: 0 }}>{paragraph}</p>
                ))}
              </div>

              {/* Кнопка Записаться на приём */}
              <Link
                href="/contacts"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "52px",
                  padding: "0 36px",
                  borderRadius: "100px",
                  backgroundColor: "var(--brand-primary, #2962FF)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: "600",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  boxShadow: "0 8px 24px rgba(41, 98, 255, 0.25)"
                }}
              >
                Записаться на приём
              </Link>
            </div>
          </div>

          {/* Нижний блок: Дипломы и сертификаты (как на 2-м скриншоте) */}
          <div>
            <div style={{ marginBottom: "32px" }}>
              <h2 className="h2" style={{ margin: "0 0 12px 0", fontSize: "28px" }}>
                Дипломы и сертификаты
              </h2>
              <div style={{
                width: "64px",
                height: "3px",
                borderRadius: "2px",
                backgroundColor: "var(--brand-primary, #2962FF)"
              }} />
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
              gap: "24px"
            }}>
              {doctor.certificates.map((cert, idx) => (
                <div
                  key={idx}
                  style={{
                    aspectRatio: "4/3",
                    borderRadius: "16px",
                    backgroundColor: "#fff",
                    border: "1px solid var(--border, #E2E8F0)",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxShadow: "0 6px 20px rgba(15, 23, 42, 0.04)",
                    overflow: "hidden",
                    position: "relative"
                  }}
                >
                  {cert.image ? (
                    <img
                      src={cert.image}
                      alt={cert.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "10px" }}
                    />
                  ) : (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "36px",
                          height: "36px",
                          borderRadius: "10px",
                          backgroundColor: "var(--brand-primary-soft, #EFF6FF)",
                          color: "var(--brand-primary, #2962FF)"
                        }}>
                          <Icon name="document" size={18} />
                        </span>
                        <span style={{ fontSize: "12px", fontWeight: "600", color: "#94A3B8" }}>
                          {cert.year} г.
                        </span>
                      </div>

                      <div>
                        <div style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: "var(--brand-primary, #2962FF)",
                          marginBottom: "6px"
                        }}>
                          Сертификат
                        </div>
                        <p style={{
                          margin: 0,
                          fontSize: "14px",
                          fontWeight: "500",
                          lineHeight: "1.4",
                          color: "#1E293B"
                        }}>
                          {cert.title}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}
