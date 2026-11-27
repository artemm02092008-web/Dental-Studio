import Link from "next/link";
import { Logo } from "./Logo";
import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo />
            <p className="small muted footer__note">
              {site.license}
              <br />
              Помощь оказывается по предварительной записи.
            </p>
          </div>

          <div className="footer__col">
            <span className="footer__title">Клиника</span>
            <Link href="/about">О клинике</Link>
            <Link href="/doctors">Врачи</Link>
            <Link href="/services">Услуги</Link>
            <Link href="/prices">Цены</Link>
            <Link href="/contacts">Контакты</Link>
          </div>

          <div className="footer__col">
            <span className="footer__title">Контакты</span>
            <a href={site.contacts.phoneHref}>{site.contacts.phone}</a>
            <a href={`mailto:${site.contacts.email}`}>{site.contacts.email}</a>
            <span className="muted small">{site.contacts.hours}</span>
            <span className="muted small">{site.contacts.address}</span>
          </div>
        </div>

        <hr className="divider" />

        <div className="footer__bottom small muted">
          <span>© {new Date().getFullYear()} {site.name}. Все права защищены.</span>
          <span>Не является публичной офертой. Цены указаны до лечения, итог — в плане.</span>
        </div>
      </div>
    </footer>
  );
}
