import Link from "next/link";
import { Logo } from "./Logo";
import { site } from "@/data/site";
import BurgerMenu from './BurgerMenu';

const nav = [
  { href: "/about", label: "О клинике" },
  { href: "/services", label: "Услуги" },
  { href: "/prices", label: "Цены" },
  { href: "/doctors", label: "Врачи" },
  { href: "/contacts", label: "Контакты" },
];

export function Header() {
  return (
    <header className="header">
      <div className="container header__inner">
        <Link href="/" className="header__logo" aria-label={`${site.name} — на главную`}>
          <Logo />
        </Link>

        {/* Это меню мы скроем на телефонах через CSS */}
        <nav className="header__nav header__nav-desktop">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="header__link">
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Эти кнопки тоже скроем на телефонах */}
        <div className="header__actions header__actions-desktop">
          <a href={site.contacts.phoneHref} className="header__phone">
            {site.contacts.phone}
          </a>
          <a href="#booking" className="btn btn--primary btn--small">
            Записаться
          </a>
        </div>

        {/* Бургер-меню будет видно ТОЛЬКО на телефонах */}
        <BurgerMenu /> 
      </div>
    </header>
  );
}