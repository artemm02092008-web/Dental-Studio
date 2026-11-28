'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function BurgerMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="burger-container">
      {/* Кнопка-бургер (3 полоски) */}
      <button className="burger-btn" onClick={() => setIsOpen(!isOpen)} aria-label="Меню">
        <span className={isOpen ? 'line line--1 active' : 'line line--1'}></span>
        <span className={isOpen ? 'line line--2 active' : 'line line--2'}></span>
        <span className={isOpen ? 'line line--3 active' : 'line line--3'}></span>
      </button>

      {/* Само выпадающее меню */}
      <div className={isOpen ? 'burger-menu open' : 'burger-menu'}>
        <nav className="burger-menu__nav">
          <Link href="/about" onClick={() => setIsOpen(false)} className="burger-menu__link">О клинике</Link>
          <Link href="/services" onClick={() => setIsOpen(false)} className="burger-menu__link">Услуги</Link>
          <Link href="/prices" onClick={() => setIsOpen(false)} className="burger-menu__link">Цены</Link>
          <Link href="/doctors" onClick={() => setIsOpen(false)} className="burger-menu__link">Врачи</Link>
          <Link href="/contacts" onClick={() => setIsOpen(false)} className="burger-menu__link">Контакты</Link>
          
          <a href="#booking" className="btn btn--primary" onClick={() => setIsOpen(false)}>
            Записаться
          </a>
        </nav>
      </div>
    </div>
  );
}