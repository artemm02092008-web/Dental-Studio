/**
 * Коллекция «FAQ» — используется на главной блоке «Вопросы и ответы»
 * и для JSON-LD FAQPage. Источник: data/faq.json (формат CMS Strapi v4).
 */
import faqJson from "./faq.json";

export type FaqAttributes = {
  question: string;
  answer: string;
  slug: string;
};

export type FaqItem = {
  id: number;
  attributes: FaqAttributes;
};

export const faqItems = (faqJson as { faq: FaqItem[] }).faq;
