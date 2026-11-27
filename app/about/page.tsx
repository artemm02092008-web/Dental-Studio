// app/about/page.tsx
import React from 'react';
import Link from 'next/link';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { Icon } from '../../components/Icon';

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <section className="section" style={{ paddingTop: "60px", paddingBottom: "80px" }}>
          <div className="container">
            
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
              gap: "48px",
              alignItems: "start" 
            }}>
              
              {/* Место под картинку */}
              <div style={{ 
                width: "100%", 
                aspectRatio: "4/3", 
                backgroundColor: "#E2E8F0", 
                borderRadius: "24px", 
                display: "flex", 
                flexDirection: "column",
                alignItems: "center", 
                justifyContent: "center",
                border: "1px dashed #CBD5E1",
                color: "#64748B",
                position: "relative",
                overflow: "hidden"
              }}>
                <div style={{
                  position: "absolute",
                  top: 0, right: 0, bottom: 0, left: 0,
                  background: "linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)",
                  zIndex: 0
                }} />
                
                <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
                  <div style={{ opacity: 0.3, marginBottom: "12px", display: "inline-flex" }}>
                    <Icon name="tooth" size={48} />
                  </div>
                  <p style={{ fontSize: "14px", fontWeight: "500" }}>Здесь будет фото клиники</p>
                </div>
              </div>

              {/* Текст о клинике */}
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", height: "100%" }}>
                <div>
                  <span className="chip" style={{ marginBottom: "20px", display: "inline-block" }}>
                    О клинике
                  </span>
                  <h1 className="h1" style={{ marginBottom: "24px", lineHeight: "1.2" }}>
                    Стоматология, где <span style={{ color: "var(--brand-primary)" }}>цена не меняется</span> по ходу лечения
                  </h1>
                  <p className="lead" style={{ color: "var(--text-secondary)", lineHeight: "1.7", fontSize: "16px", marginBottom: "24px" }}>
                    Наша клиника работает с 2015 года. Мы помогаем пациентам вернуть здоровую улыбку, 
                    используя только сертифицированные материалы и современное оборудование. 
                    Главные принципы нашей работы — это стерильность, честность и прозрачность. 
                    Мы всегда фиксируем стоимость лечения в договоре до начала работ, 
                    чтобы вы были уверены в отсутствии скрытых платежей.
                  </p>
                  <p className="body" style={{ color: "var(--text-secondary)", lineHeight: "1.7", fontSize: "16px", marginBottom: "32px" }}>
                    Один врач ведет вас от первого визита до результата. Мы всегда на связи 
                    и готовы ответить на любые вопросы о вашем лечении.
                  </p>
                </div>

                {/* Идеально ровная кнопка */}
                <div>
                  <Link 
                    href="/contacts" 
                    style={{ 
                      display: "inline-flex", 
                      alignItems: "center", 
                      justifyContent: "center",
                      backgroundColor: "var(--brand-primary, #2962FF)",
                      color: "#fff",
                      height: "56px",
                      padding: "0 40px",
                      borderRadius: "100px",
                      fontSize: "16px",
                      fontWeight: "600",
                      textDecoration: "none",
                      boxShadow: "0 8px 24px rgba(41, 98, 255, 0.25)",
                      transition: "transform 0.2s ease, box-shadow 0.2s ease",
                      border: "none",
                      cursor: "pointer",
                      lineHeight: "1"
                    }}
                  >
                    Записаться на консультацию
                  </Link>
                </div>
              </div>

            </div>

          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
