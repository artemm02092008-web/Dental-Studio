// app/services/page.tsx — каталог услуг (SSG, данные из data/services.ts → будущая CMS)
import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ServiceCategories } from "@/components/ServiceCategories";
import { priceCategories } from "@/data/prices";
import { pageTitle } from "@/data/site";

export const metadata: Metadata = {
  title: pageTitle("Услуги и цены"),
  description:
    "Каталог стоматологических услуг: терапия, имплантация, ортодонтия, гигиена. Цены до лечения и фиксированная смета в договоре.",
};

export default function ServicesPage() {
  return (
    <>
      <Header />
      <main>
        <section className="page-head">
          <div className="container">
            <nav className="breadcrumbs" aria-label="Хлебные крошки">
              <Link href="/">Главная</Link>
              <span aria-hidden="true">/</span>
              <span>Услуги</span>
            </nav>

            <div className="page-head__inner">
              <div data-reveal="fade">
                <span className="eyebrow">Каталог</span>
                <h1 className="display page-head__title">Услуги клиники</h1>
              </div>
              <p className="lead page-head__lead" data-reveal="fade">
                Стоимость складывается из конкретных действий, а не из «средней цены по больнице». Весь
                прайс — на странице цен, план лечения — у врача до начала работ.
              </p>
            </div>
          </div>
        </section>

        <section className="section section--tight">
          <div className="container">
            <ServiceCategories />
          </div>
        </section>

        <section className="section section--tight">
          <div className="container">
            <div className="catalog-nav" data-reveal>
              <div>
                <h2 className="h3">Нужен расчёт под ваш случай?</h2>
                <p className="small muted">
                  Полный прайс по разделам — {priceCategories.length} категорий, без сносок
                  «по акции».
                </p>
              </div>
              <div className="catalog-nav__actions">
                <Link href="/prices" className="btn btn--primary">
                  Смотреть все цены
                </Link>
                <Link href="/contacts" className="btn btn--ghost">
                  Записаться на приём
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
