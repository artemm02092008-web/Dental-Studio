// app/api/lead/validate.ts
// Общая валидация заявки: одна и та же для /api/lead и /api/leads,
// чтобы ошибки и правила не расходились.

import { services } from "@/data/services";

export type ValidLead = {
  name: string;
  phone: string;
  service: string;
  comment: string;
  source: string;
};

/** slug → название услуги, чтобы в заявке было «Гигиена», а не «gigiena» */
const serviceTitles = new Map(services.map(({ attributes }) => [attributes.slug, attributes.title]));

export type ParsedLead =
  | { ok: true; lead: ValidLead }
  | { ok: false; errors: string[] };

/** Проверяет поля из тела запроса; consent проверяет вызывающий, если нужно */
export function readLead(body: unknown): ParsedLead {
  const data = (body ?? {}) as Record<string, unknown>;

  const name = String(data.name ?? "").trim();
  const phone = String(data.phone ?? "").trim();
  const digits = phone.replace(/\D/g, "");

  // Если пришёл только slug («gigiena»), подставляем читаемое название
  let service = String(data.service ?? "").trim().slice(0, 120);
  const serviceSlug = String(data.serviceSlug ?? "").trim();
  if (!service && serviceSlug) {
    service = serviceTitles.get(serviceSlug) ?? serviceSlug;
  }

  const errors: string[] = [];
  if (name.length < 2) errors.push("Укажите имя (минимум 2 символа)");
  if (digits.length < 10 || digits.length > 15) errors.push("Проверьте номер телефона");

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    lead: {
      name: name.slice(0, 80),
      phone,
      service,
      comment: String(data.comment ?? "").trim().slice(0, 800),
      source: String(data.source ?? "unknown").trim().slice(0, 60),
    },
  };
}
