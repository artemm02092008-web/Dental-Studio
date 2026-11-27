/* Включается до отрисовки: без JS анимации появления отключены,
   иначе контент остался бы скрытым (opacity: 0). */
try {
  document.documentElement.classList.add("js");
} catch (e) {}
