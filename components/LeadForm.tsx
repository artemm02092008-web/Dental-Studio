// components/LeadForm.tsx — клиентская форма заявки.
// Используется на /contacts и в BookingSection.
//
// Режимы отправки (выбираются автоматически):
//   1. NEXT_PUBLIC_LEAD_ENDPOINT → POST на сервер (/api/leads → data/leads.json,
//      при доступе к сети — ещё и в Telegram). Нужен Node-сервер.
//   2. NEXT_PUBLIC_TELEGRAM_BOT_TOKEN + NEXT_PUBLIC_TELEGRAM_CHAT_ID →
//      отправка прямо из браузера посетителя. Работает на статическом хостинге
//      (GitHub Pages), но только там, где сам Telegram доступен.
//   3. Ничего не задано → демо-режим: экран «Спасибо» без отправки.
"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "./Icon";
import { services } from "@/data/services";
import { site } from "@/data/site";

type LeadFormProps = {
  /** Уникальный префикс id — нужен, если на странице больше одной формы */
  idPrefix?: string;
  /** Скрытое поле: с какой страницы/блока отправлена заявка */
  source: string;
  /** Компактный вариант для карточки на главной */
  variant?: "card" | "page";
};

type Status = "idle" | "sending" | "done" | "error";

const endpoint = process.env.NEXT_PUBLIC_LEAD_ENDPOINT;
const botToken = process.env.NEXT_PUBLIC_TELEGRAM_BOT_TOKEN;
const chatId = process.env.NEXT_PUBLIC_TELEGRAM_CHAT_ID;
/** Статический экспорт (GitHub Pages): API-роутов нет, но форма должна работать */
const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";
/** Есть куда отправить: сервер или Telegram напрямую из браузера */
const canSubmit = Boolean(endpoint) || Boolean(botToken && chatId);

/** Название услуги по slug — в заявке должно быть читаемое, а не «implantaciya» */
const serviceTitles = new Map(services.map(({ attributes }) => [attributes.slug, attributes.title]));

/** По какой ссылке открыть готовый текст заявки, если отправить не удалось */
const contactHref = `mailto:${site.contacts.email}?subject=${encodeURIComponent(
  "Заявка с сайта",
)}&body=${encodeURIComponent("Здравствуйте! Хочу записаться на приём.")}`;

/** Телефон «+7 (495) 123-45-67» → «+74951234567»: лишние символы мешают перезвонить */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return `+7${digits.slice(1)}`;
  }
  if (digits.length === 10) return `+7${digits}`;
  return raw.trim();
}

/** Текст заявки для браузерной отправки (без HTML — разметка здесь не нужна) */
function buildPlainText(lead: {
  name: string;
  phone: string;
  service: string;
  comment: string;
  source: string;
}): string {
  return [
    "Новая заявка с сайта",
    "",
    `Имя: ${lead.name}`,
    `Телефон: ${lead.phone}`,
    lead.service ? `Услуга: ${lead.service}` : null,
    lead.comment ? `Комментарий: ${lead.comment}` : null,
    "",
    `Источник: ${lead.source}`,
    `${new Date().toLocaleString("ru-RU")}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function LeadForm({ idPrefix = "lead", source, variant = "card" }: LeadFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    const serviceSlug = String(data.service ?? "");
    const lead = {
      name: String(data.name ?? "").trim(),
      phone: String(data.phone ?? "").trim(),
      service: serviceTitles.get(serviceSlug) ?? "",
      comment: String(data.comment ?? "").trim(),
      source,
    };

    // Отправлять некуда — честно говорим об этом, а не показываем «Спасибо»
    if (!canSubmit) {
      setErrorText(
        isStaticExport
          ? "Отправка заявок на этом адресе не подключена. Позвоните или напишите нам — данные сохранятся."
          : "Отправка заявок не настроена. Позвоните нам — ответим быстрее.",
      );
      setStatus("error");
      return;
    }

    setStatus("sending");
    setErrorText("");

    try {
      if (endpoint) {
        // Режим 1: через сервер (по умолчанию /api/leads — сохранение в файл).
        // Шлём и slug, и название: сервер подставит читаемое, если названия нет.
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: lead.name,
            phone: lead.phone,
            service: lead.service,
            serviceSlug,
            comment: lead.comment,
            consent: data.consent === "on",
            source,
            phoneNormalized: normalizePhone(lead.phone),
          }),
        });
        if (!res.ok) {
          const payload = (await res.json().catch(() => null)) as
            | { error?: string; errors?: string[]; saved?: boolean }
            | null;

          // Заявка уже записана на сервере — для посетителя это успех,
          // но честно говорим, что дублирования в Telegram не было
          if (payload?.saved) {
            form.reset();
            setStatus("done");
            return;
          }

          throw new Error(payload?.errors?.join(". ") ?? payload?.error ?? `HTTP ${res.status}`);
        }
      } else {
        // Режим 2: браузер посетителя → Telegram напрямую.
        // no-cors: запрос уходит, но ответ прочитать нельзя. Ошибку сети
        // (Telegram недоступен) браузер всё равно выбросит — её ловим ниже.
        const params = new URLSearchParams({
          chat_id: chatId!,
          text: buildPlainText(lead),
          disable_web_page_preview: "true",
        });
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage?${params.toString()}`, {
          method: "GET",
          mode: "no-cors",
          cache: "no-store",
          keepalive: true,
        });
      }

      form.reset();
      setStatus("done");
    } catch (error) {
      const detail = error instanceof Error && error.message && !error.message.startsWith("HTTP");
      setErrorText(
        isStaticExport || !endpoint
          ? "Не удалось дозвониться до Telegram — у вашей сети он недоступен. Позвоните или напишите нам."
          : detail
            ? (error as Error).message
            : "Не удалось отправить заявку. Попробуйте ещё раз.",
      );
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="lead-done" role="status">
        <span className="lead-done__icon">
          <Icon name="check" size={30} />
        </span>
        <h3 className="h3 lead-done__title">Заявка отправлена</h3>
        <p className="muted">
          Свяжемся с вами в течение 15 минут в рабочее время — подберём врача и удобный слот.
        </p>
        {variant === "page" ? (
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => {
              setErrorText("");
              setStatus("idle");
            }}
          >
            Отправить ещё одну
          </button>
        ) : null}
      </div>
    );
  }

  const isSending = status === "sending";

  return (
    <form className={variant === "page" ? "lead-form lead-form--page" : "lead-form"} onSubmit={handleSubmit} noValidate>
      <input type="hidden" name="source" value={source} />

      <div className="field">
        <label htmlFor={`${idPrefix}-name`}>Как вас зовут</label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          placeholder="Имя"
          autoComplete="name"
          required
        />
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-phone`}>Телефон</label>
        <input
          id={`${idPrefix}-phone`}
          name="phone"
          type="tel"
          placeholder="+7 (___) ___-__-__"
          autoComplete="tel"
          inputMode="tel"
          required
        />
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-service`}>Услуга</label>
        <select id={`${idPrefix}-service`} name="service" defaultValue="">
          <option value="">Не знаю, нужна консультация</option>
          {services.map(({ id, attributes: s }) => (
            <option key={id} value={s.slug}>
              {s.title}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-comment`}>Комментарий</label>
        <textarea
          id={`${idPrefix}-comment`}
          name="comment"
          rows={variant === "page" ? 4 : 3}
          placeholder="Удобное время, жалобы, вопросы"
        />
      </div>

      <label className="checkbox">
        <input type="checkbox" name="consent" required />
        <span className="small muted">
          Согласен на обработку персональных данных в соответствии с политикой конфиденциальности
        </span>
      </label>

      {status === "error" ? (
        <p className="lead-form__error" role="alert">
          {errorText || "Не удалось отправить заявку."}{" "}
          <a href={site.contacts.phoneHref}>{site.contacts.phone}</a>
          {isStaticExport || !endpoint ? (
            <>
              {" · "}
              <a href={contactHref}>написать на {site.contacts.email}</a>
            </>
          ) : null}
        </p>
      ) : null}

      <button type="submit" className="btn lead-form__submit" disabled={isSending}>
        {isSending ? "Отправляем…" : "Отправить заявку"}
      </button>
    </form>
  );
}
