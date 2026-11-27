/**
 * «Этапы лечения» и «Гарантия» — блоки доверия на странице услуги.
 * В CMS это компоненты "treatment-stage" и "guarantee" коллекции/страницы,
 * поэтому массив объектов приведён к формату { id, attributes }.
 */
export type TreatmentStageAttributes = {
  title: string;
  text: string;
  duration: string;
};

export type TreatmentStage = {
  id: number;
  attributes: TreatmentStageAttributes;
};

export const treatmentStages: TreatmentStage[] = [
  {
    id: 1,
    attributes: {
      title: "Диагностика",
      text: "Осмотр, КТ и фотопротокол. Показываем снимки на экране и объясняем, что видим.",
      duration: "30–40 мин",
    },
  },
  {
    id: 2,
    attributes: {
      title: "План и смета",
      text: "Фиксируем этапы, сроки и стоимость в договоре. План можно взять с собой.",
      duration: "в день визита",
    },
  },
  {
    id: 3,
    attributes: {
      title: "Лечение",
      text: "Работаем по плану. Любое изменение — только после вашего письменного согласия.",
      duration: "по плану",
    },
  },
  {
    id: 4,
    attributes: {
      title: "Контроль",
      text: "Осмотр через 2 недели и контрольный снимок. При необходимости — коррекция бесплатно.",
      duration: "включено",
    },
  },
];

export type GuaranteeAttributes = {
  title: string;
  text: string;
  icon: "shield" | "sterile" | "document" | "doctor";
};

export type Guarantee = {
  id: number;
  attributes: GuaranteeAttributes;
};

export const guarantees: Guarantee[] = [
  {
    id: 1,
    attributes: {
      title: "Гарантия на работы",
      text: "От 1 года на терапию и до 10 лет на импланты. Условия — в договоре, не на словах.",
      icon: "shield",
    },
  },
  {
    id: 2,
    attributes: {
      title: "Стерильность под контролем",
      text: "Автоклав класса B, индивидуальные упаковки, вскрываем при вас. Журнал стерилизации открыт.",
      icon: "sterile",
    },
  },
  {
    id: 3,
    attributes: {
      title: "Фиксированная смета",
      text: "Цена в договоре не меняется. Дополнительные работы — только по согласованию.",
      icon: "document",
    },
  },
  {
    id: 4,
    attributes: {
      title: "Повторные визиты — 0 ₽",
      text: "Контрольный осмотр и коррекция по гарантии — без оплаты.",
      icon: "doctor",
    },
  },
];
