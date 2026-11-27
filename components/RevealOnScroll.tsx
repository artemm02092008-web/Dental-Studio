// components/RevealOnScroll.tsx — плавное появление блоков при скролле.
//
// Почему так:
// • Компонент сам находит в DOM элементы с data-reveal, поэтому серверные
//   страницы остаются серверными — импортировать его в них не нужно.
// • Анимируются только transform и opacity: они не вызывают пересчёт
//   лэйаута, поэтому при скролле нет «миганий» и дёрганья.
// • Появление однократное — блок проявился и остался видимым.
// • При prefers-reduced-motion или без IntersectionObserver всё видно сразу.
"use client";

import { useEffect } from "react";

const REVEALED = "is-revealed";
const MAX_DELAY = 240;

export function RevealOnScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = () => Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

    const revealAll = () => nodes().forEach((n) => n.classList.add(REVEALED));

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      root.classList.add("reveal-off");
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const el = entry.target as HTMLElement;
          const delay = Number(el.dataset.revealDelay ?? 0);
          el.style.setProperty("--reveal-delay", `${delay}ms`);
          el.classList.add(REVEALED);
          observer.unobserve(el);
        }
      },
      // Чуть заранее: к моменту, когда блок на экране, он уже проявился
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    // Индекс внутри группы — каскадное появление карточек
    const counters = new Map<string, number>();
    const observe = () => {
      for (const el of nodes()) {
        if (el.dataset.revealInit === "1" || el.classList.contains(REVEALED)) continue;

        const group = el.dataset.revealGroup;
        const index = group ? (counters.get(group) ?? 0) : 0;
        if (group) counters.set(group, index + 1);

        const step = Number(el.dataset.revealStep ?? 0);
        if (group && !el.dataset.revealDelay) {
          el.dataset.revealDelay = String(index * step);
        }

        el.dataset.revealInit = "1";
        observer.observe(el);
      }
    };

    observe();

    // Элементы, добавляемые после загрузки (смена состояния, фильтры)
    const mo = new MutationObserver(() => {
      counters.clear();
      nodes().forEach((n) => delete n.dataset.revealInit);
      observe();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
