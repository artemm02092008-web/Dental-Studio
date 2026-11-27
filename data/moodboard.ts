/** Пример мудборда: референсы (рубрика + прямые ссылки в этот файл, чтобы не ушли в код) */
export type MoodboardItem = {
  id: string;
  title: string;
  source: "Behance" | "Dribbble";
  url: string;
  takeaway: string;
};

export const moodboard: MoodboardItem[] = [
  {
    id: "ref-1",
    title: "Dental Clinic Landing — clean editorial",
    source: "Behance",
    url: "https://www.behance.net/search/projects?search=dental%20clinic%20landing",
    takeaway: "Крупная типографика, много воздуха, один мягкий акцентный цвет",
  },
  {
    id: "ref-2",
    title: "Health-tech UI kit — soft shadows",
    source: "Dribbble",
    url: "https://dribbble.com/search/healthcare-website",
    takeaway: "Карточки с тонкой тенью, скругления 16–20px, сетка 12 колонок",
  },
  {
    id: "ref-3",
    title: "Medical branding — sterile blue",
    source: "Behance",
    url: "https://www.behance.net/search/projects?search=medical%20branding",
    takeaway: "Холодная палитра: серо-стальной + голубой, без градиентных кислот",
  },
  {
    id: "ref-4",
    title: "Pricing table — transparent numbers",
    source: "Dribbble",
    url: "https://dribbble.com/search/pricing-table",
    takeaway: "Цены крупно, подпись «от», прозрачная иерархия, без визуального шума",
  },
];
