// app/page.tsx
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { TrustSection } from "@/components/TrustSection";
import { PopularPrices } from "@/components/PopularPrices";
import { ProcessSection } from "@/components/ProcessSection";
import { DoctorsSection } from "@/components/DoctorsSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { FaqSection } from "@/components/FaqSection";
import { BookingSection } from "@/components/BookingSection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero без линии сверху, так как он идет сразу под хедером */}
        <Hero />

        {/* Линия под блоком "Доверие" (Стерильность) */}
        <section style={{ borderBottom: "1px solid var(--border)" }}>
          <TrustSection />
        </section>

        {/* Цены на популярные услуги — обещание прозрачности подкреплено цифрами */}
        <section style={{ borderBottom: "1px solid var(--border)" }}>
          <PopularPrices />
        </section>

        {/* Линия под блоком "Процесс" (Честно, без навязывания) */}
        <section style={{ borderBottom: "1px solid var(--border)" }}>
          <ProcessSection />
        </section>

        {/* Врачи */}
        <section style={{ borderBottom: "1px solid var(--border)" }}>
          <DoctorsSection />
        </section>

        {/* Линия под блоком "Отзывы" */}
        <section style={{ borderBottom: "1px solid var(--border)" }}>
          <ReviewsSection />
        </section>

        {/* FAQ */}
        <section style={{ borderBottom: "1px solid var(--border)" }}>
          <FaqSection />
        </section>

        {/* Форма записи — без линии, так как дальше идет футер */}
        <section>
          <BookingSection />
        </section>
      </main>
      <Footer />
    </>
  );
}