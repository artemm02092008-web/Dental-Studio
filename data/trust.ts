/**
 * Блоки доверия на главной.
 * Формат { id, attributes } — как в CMS (collection "trust-stat", "sterility-point").
 */
export type TrustStatAttributes = {
  /** Значение (в CMS — поле title) */
  title: string;
  /** Подпись (в CMS — поле description) */
  description: string;
};

export type TrustStat = {
  id: number;
  attributes: TrustStatAttributes;
};

export const trustStats: TrustStat[] = [
  { id: 1, attributes: { title: "14", description: "лет клиника в центре города" } },
  { id: 2, attributes: { title: "26 000+", description: "проведённых приёмов" } },
  { id: 3, attributes: { title: "4,9", description: "средняя оценка пациентов" } },
  { id: 4, attributes: { title: "0 ₽", description: "за консультацию и план лечения" } },
];

export type SterilityPointAttributes = {
  title: string;
  description: string;
  icon: "sterile" | "scanner" | "price" | "doctor";
};

export type SterilityPoint = {
  id: number;
  attributes: SterilityPointAttributes;
};

export const sterilityPoints: SterilityPoint[] = [
  {
    id: 1,
    attributes: {
      title: "Инструмент — на один приём",
      description:
        "Всё многоразовое проходит автоклав класса B. Наборы хранятся в индивидуальных упаковках и вскрываются при вас.",
      icon: "sterile",
    },
  },
  {
    id: 2,
    attributes: {
      title: "Диагностика до лечения",
      description:
        "КТ, снимки и осмотр — прежде чем назвать цену. Вы видите на экране то же, что и врач.",
      icon: "scanner",
    },
  },
  {
    id: 3,
    attributes: {
      title: "Цена в плане, а не «по ходу»",
      description: "Смету фиксируем в договоре. Любое изменение — только по вашему согласию, в письменном виде.",
      icon: "price",
    },
  },
  {
    id: 4,
    attributes: {
      title: "Один врач — один пациент",
      description:
        "Врач ведёт вас от первого визита до контрольного осмотра: вы всегда знаете, к кому идёте.",
      icon: "doctor",
    },
  },
];
