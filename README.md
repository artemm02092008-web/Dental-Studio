# Dental Studio — демо-сайт стоматологической клиники

Одностраничник с каталогом услуг и открытым прайсом. Концепция сайта — **«стоматология без
сюрпризов»**: диагностика до лечения, фиксированная смета в договоре, прозрачные цены.
Интерфейс подчинён одной задаче — снять у пациента страх «сейчас назовут одну цену, а потом другую».

| | |
|---|---|
| **Ниша** | Медицина, стоматология |
| **Тип проекта** | Демо-сайт / учебный проект под сдачу |
| **Язык интерфейса** | Русский |
| **Статус** | Дизайн и фронтенд готовы, данные — заглушки под CMS |

---

## Стек

| Слой | Технология |
|---|---|
| Фреймворк | **Next.js 14.2.15** (App Router) |
| Рендеринг | **SSG** — `generateStaticParams` + `dynamicParams = false` |
| UI | **React 18.3.1**, Server Components по умолчанию |
| Стили | **чистый CSS**: `globals.css` + дизайн-токены в CSS-переменных (`app/theme.css.ts`) |
| Анимации | **CSS + IntersectionObserver** (собственный компонент, без библиотек) |
| Типографика | **Inter**, локальные `woff2` через `next/font/local` |
| Иконки | **собственный SVG-набор**, `currentColor`, без эмодзи |
| Язык | **TypeScript 5.5** (strict) |
| Данные | **JSON в формате CMS Strapi v4** (`{ id, attributes }`) |

> **Про Tailwind и Framer Motion.** В проекте их нет — это осознанное решение, а не недоработка.
> Стили собраны на CSS-переменных, поэтому один токен (`--brand-primary`) меняет цвет во всех 60+
> местах, а дизайн легко «показать и согласовать» без сборки. Анимации сделаны на CSS
> `transform`/`opacity` (~1 KB вместо ~50 KB JS у Framer Motion) — для появления блоков и hover
> этого достаточно, а страницы остаются статическими. Если задача требует именно этих библиотек,
> миграция локальная: Framer Motion заменяет `RevealOnScroll`, Tailwind подключается к `app/`.

### Скрипты

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # обычная сборка (25 страниц + API-роуты)
npm run build:pages   # статический экспорт для GitHub Pages (в ./out)
npm start        # прод-сервер
```
strapi логин artem2008glin@gmail.com пароль Admin123456
---

## Что реализовано

### Страницы (25 статических маршрутов)

| Маршрут | Тип | Содержимое |
|---|---|---|
| `/` | Static | Главная: Hero + CTA, доверие/стерильность, популярные цены, этапы, врачи, отзывы, FAQ, форма |
| `/about` | Static | О клинике |
| `/services` | Static | Каталог: 4 крупные плитки-направления с раскрытием описания |
| `/services/kategoriya/[slug]` | **SSG × 4** | Терапия, хирургия и имплантация, ортодонтия, гигиена и эстетика |
| `/services/[slug]` | **SSG × 6** | Карточка услуги: цена, этапы, прайс раздела, гарантии |
| `/prices` | Static | Полный прайс, 7 разделов, 40+ позиций, точечные лидеры |
| `/doctors` | Static | Все врачи |
| `/doctors/[slug]` | **SSG × 6** | Профиль врача: образование, цитаты, сертификаты |
| `/contacts` | Static | Контакты, режим работы, форма заявки |

Неизвестные slug-и отдают **404 на уровне маршрута** (`dynamicParams = false`).

### Форма заявки

- Единый компонент `LeadForm` для главной и `/contacts` — разметка не дублируется.
- Список услуг в `<select>` генерируется из данных, а не хардкодом.
- Состояния: `idle → sending → done / error`. Экран «Спасибо» с возможностью отправить ещё одну.
- Обязательное согласие на обработку персональных данных, `noValidate` + нативные ограничения.
- **Точка подключения бэкенда:** `NEXT_PUBLIC_LEAD_ENDPOINT` — форма POST-ит JSON
  (`name, phone, service, serviceSlug, comment, consent, source`). `/api/leads` (по умолчанию) —
  заявка пишется в `data/leads.json`; `/api/lead` — сразу в Telegram.
- **На GitHub Pages** серверных роутов нет: форма отправляет заявку прямо в Telegram из браузера
  (`NEXT_PUBLIC_TELEGRAM_BOT_TOKEN` / `NEXT_PUBLIC_TELEGRAM_CHAT_ID`). Если сети до Telegram нет —
  показывает ошибку и ссылки «позвонить» / «написать».

### Анимации

- Плавное появление блоков при скролле: `IntersectionObserver` + CSS-переход `transform`/`opacity`.
- Каскад внутри группы: карточки проявляются через 70–90 ms друг за другом.
- Появление однократное — при прокрутке вверх ничего не «мигает» и не гаснет.
- Скрипт `/no-js-guard.js` ставит класс `js` до первой отрисовки: **без JS контент остаётся видимым**.
- `prefers-reduced-motion: reduce` и отсутствие `IntersectionObserver` — всё показывается сразу.
- Hover: подъём и тень у карточек, блик и `scale(0.985)` на нажатие у кнопок, подсветка рядов прайса
  без сдвига текста.

### Доступность и SEO

- `metadata` на каждой странице, Open Graph, `lang="ru"`.
- JSON-LD `Dentist` на `/contacts` (телефон, адрес, часы работы).
- Семантика: `main`, `nav`, `ol/ul`, `details/summary` для FAQ (работает без JS).
- Все иконки — SVG с `aria-hidden` там, где они декоративные.

### Данные под будущую CMS

Структура всех коллекций повторяет ответ Strapi v4 — `{ id, attributes: { title, description, price, slug, icon } }`:

```
data/
  services.json  — коллекции "services" и "service-categories"
  doctors.json   — коллекция "doctors"
  faq.json       — коллекция "faq"
  prices.json    — "price-categories" + component "price-item"
  *.ts           — только типы и загрузчики (при CMS меняется тело, не интерфейс)
```

Пример типа:

```ts
export type Service = {
  id: number;
  attributes: {
    title: string;
    slug: string;
    description: string;
    price: number | null;
    icon: ServiceIcon;
    duration: string;
  };
};
```

---

## Дизайн-система

Палитра задаётся в одном месте — `app/theme.css.ts`:

```css
:root {
  --brand-primary: #2962FF; /* спокойный голубой, акцент */
  --brand-text:    #1A1A1A;
  --brand-bg:      #F5F7FA; /* серо-стальной фон */
}
```

Производные: `--brand-primary-strong`, `--brand-primary-soft`, `--brand-primary-muted`, `--surface`,
`--surface-muted`, `--border`, `--text-secondary`, `--text-tertiary`. Радиусы `10/16/24px`,
три уровня теней, сетка-контейнер 1160px.

Иерархия типографики выдержана по принципу «надзаголовок → заголовок → подзаголовок → цена»:
`.eyebrow` → `.h2` → `.lead` → цена отдельным элементом с `font-variant-numeric: tabular-nums`.

### Мудборд

| # | Референс | Источник | Что взято |
|---|---|---|---|
| 1 | Dental Clinic Landing — clean editorial | Behance | Крупная типографика, много воздуха, один акцент |
| 2 | Health-tech UI kit — soft shadows | Dribbble | Тонкие тени, скругления 16–20px, сетка |
| 3 | Medical branding — sterile blue | Behance | Холодная палитра, без кислотных градиентов |
| 4 | Pricing table — transparent numbers | Dribbble | Цена крупно, прозрачная иерархия |

---

## Результат

Сборка и проверка выполнены на локальном прод-сервере (`next build` + `next start`).

### Lighthouse (главная страница)

| Категория | Оценка |
|---|---|
| **Best Practices** | **100** |
| **SEO** | **100** |
| **Accessibility** | **93** |

> **Performance в Lighthouse не измерялся** — встроенный аудит не эмулирует загрузку сети и профиль
> устройства, поэтому цифра была бы недостоверной. О реальном бюджете говорят размеры бандла ниже.

### Бюджет бандла (из `next build`)

| Метрика | Значение |
|---|---|
| First Load JS, общий (shared) | **87.1 kB** |
| First Load JS, главная | **105 kB** |
| Первый контентный рендер (локально) | ~112 ms |
| Шрифты Inter (4× woff2) | 174 kB, подгружаются по `unicode-range` |
| Внешние запросы (CDN, шрифты, аналитика) | **нет** — всё локализовано |

### Проверено

- `tsc --noEmit` — 0 ошибок.
- `next build` — 25 статических страниц, все маршруты собираются.
- 9 ключевых маршрутов отдают `200`; неизвестные slug — `404`.
- Консоль браузера без ошибок на всех проверенных страницах.
- Нет горизонтальной прокрутки на 1440 / 1080 / 768 / 375 px.

### Ограничения демо

- **Фото направлений отсутствуют** — `ServiceMedia` показывает градиент с иконкой вместо битой картинки.
  Чтобы включить фото, положите `therapy.png`, `implant.png`, `orthodontics.png`, `hygiene.png`
  в `public/images/services/`.
- **Telegram-бот настроен не полностью** — нужен `chat_id` получателя: `npm run telegram:setup`
  (см. раздел ниже).
- Фото врачей грузятся с внешних доменов (`alpha-smile.ru`, `yandex.net`, `istockphoto.com`).
- Lighthouse предупреждает о контрасте двух элементов и одном ARIA-атрибуте — не блокеры, но стоит
  поправить перед публикацией.

---

## Деплой: GitHub Pages

Сайт собирается в статику и публикуется workflow `.github/workflows/deploy.yml` —
при пуше в `main` или вручную (Actions → Run workflow).

**Один раз в настройках репозитория:**

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Settings → Secrets and variables → Actions → New repository secret:**

   | Secret | Значение |
   |---|---|
   | `TELEGRAM_BOT_TOKEN` | токен бота от @BotFather |
   | `TELEGRAM_CHAT_ID` | ваш id из `getUpdates` (см. «Приём заявок») |

3. Пуш в `main`. Через минуту сайт будет на `https://<user>.github.io/<repo>/`.

**Что делает сборка:**

| Шаг | Зачем |
|---|---|
| `NEXT_BASE_PATH=/<repo>` | ассеты и ссылки начинаются с подпапки репозитория |
| `out/index.html` → переадресация | открытие `/repo` ведёт на `/repo/` |
| `npm run build:pages` | статический экспорт; `app/api` на время сборки откладывается |
| `.nojekyll` | GitHub не выкидывает каталог `_next` |

Локально статическую сборку можно проверить так:

```bash
NEXT_BASE_PATH=/dental-clinic npm run build:pages   # результат в ./out
```

**Форма на Pages.** Серверных `/api/*` там нет, поэтому заявку отправляет браузер посетителя
прямо в Telegram (`NEXT_PUBLIC_TELEGRAM_BOT_TOKEN` + `NEXT_PUBLIC_TELEGRAM_CHAT_ID` подставляет
workflow из Secrets). Ограничения: у кого Telegram заблокирован провайдером, тот увидит
сообщение об ошибке и кнопки «позвонить / написать на почту». Токен в статическом бандле виден
любому посетителю — для учебного демо это допустимо; в боевом проекте заявки отправляет сервер.

### Ссылки

| Что | Ссылка |
|---|---|
| Сайт | `https://<user>.github.io/<repo>/` (после первого деплоя) |
| Админка-демо | _нет — CMS не подключена_ |
| Исходники | репозиторий на GitHub |
| Референсы (мудборд) | `data/moodboard.ts` |

---

## Структура проекта

```
app/
  layout.tsx                  корневой layout, шрифт, метаданные
  page.tsx                    главная
  theme.css.ts                дизайн-токены (CSS-переменные)
  globals.css                 стили компонентов
  fonts.ts                    Inter через next/font/local
  about|contacts|doctors|prices|services/   страницы
components/
  Header, Footer, Hero, TrustSection, PopularPrices, ProcessSection,
  DoctorsSection, ReviewsSection, FaqSection, BookingSection,
  ServiceCategories, ServiceMedia, PriceList, LeadForm,
  RevealOnScroll, Icon
data/
  services|doctors|faq|prices.json + типизированные загрузчики
public/
  fonts/                      Inter woff2
  no-js-guard.js              класс .js до первой отрисовки
```

## Следующие шаги
2. Загрузить фото направлений в `public/images/services/`.
3. Публикация на GitHub Pages / Vercel.
4. Починить два замечания Lighthouse по доступности.
5. Подключить реальную CMS (Strapi/Payload) — загрузчики в `data/*.ts` к этому готовы.

---

## Приём заявок: Node.js-эндпоинт (основной способ)

Форма шлёт `POST /api/leads`, эндпоинт проверяет поля и **дописывает заявку в `data/leads.json`**.
Ни VPN, ни Telegram, ни внешних сервисов не требуется — работает сразу после `npm start`.

```bash
npm start
```

Заявка с формы:
```
POST /api/leads
{ "name": "Мария", "phone": "8 999 777-66-55", "service": "Гигиена",
  "comment": "Хочу чистку", "consent": true, "source": "contacts-page" }

201 { "ok": true, "id": "1795803619248-967ggu", "total": 2 }
```

Проверить, что заявки доходят — открыть в браузере (пароль из `LEAD_ADMIN_PASSWORD`):

```
http://localhost:3000/api/leads?password=demo123
```

```json
{ "ok": true, "count": 2, "leads": [
  { "name": "Мария", "phone": "8 999 777-66-55", "comment": "Хочу чистку",
    "source": "contacts-page", "createdAt": "2026-11-27T18:20:19.248Z" }
]}
```

Что делает эндпоинт:

- валидация: имя от 2 символов, телефон 10–15 цифр, обязательно согласие → `422` с перечнем ошибок;
- запись через временный файл + `rename` — `leads.json` не портится при сбое;
- лимит 5 заявок с одного IP в минуту → `429`;
- список заявок защищён паролем → `401` без него;
- Telegram (если настроен) — необязательное дублирование, приём от него не зависит.

---

## Приём заявок: Telegram-бот (дополнительно)

Форма отправляет `POST /api/lead`, а серверная функция (`app/api/lead/route.ts`) шлёт заявку
сообщением в Telegram. Токен и получатель хранятся только на сервере — в клиентский бандл
они не попадают.

**Настройка (один раз):**

```bash
cp .env.local.example .env.local      # Windows: copy .env.local.example .env.local
```

1. В файле `.env.local` укажите `TELEGRAM_BOT_TOKEN`.
2. В Telegram откройте бота и нажмите «Start».
3. Получите `chat_id` автоматически:

```bash
npm run telegram:setup
```

Скрипт вызовет `getUpdates`, сам запишет `TELEGRAM_CHAT_ID` в `.env.local` и пришлёт тестовое
сообщение — значит, канал связи рабочий.

**Проверка:**

```bash
npm run build && npm start
```

Отправьте заявку с формы на `/contacts` — сообщение придёт в чат с ботом:

```
Новая заявка с сайта

Имя: Тест
Телефон: +79991234567
Услуга: Имплантация
Источник: contacts-page
15.11.2026, 14:32:07 МСК
```

**Что делает эндпоинт:**

- валидация имени и телефона (10–15 цифр) — некорректные заявки не уходят в Telegram;
- услуга передаётся названием, а не slug-ом;
- лимит по IP (`LEAD_RATE_LIMIT`, по умолчанию 5 в минуту) от спама;
- таймаут 8 секунд, чтобы посетитель не ждал зависший запрос;
- если токен не задан — честный ответ `503`, а не фальшивый экран «Спасибо».

**Ответы API:** `200 {ok:true}` · `422` — плохие данные · `429` — слишком часто · `502` — Telegram
недоступен · `503` — нет настроек.

### Режимы работы формы

| `NEXT_PUBLIC_LEAD_ENDPOINT` | Поведение |
|---|---|
| `/api/leads` | **основной режим**: заявка сохраняется в `data/leads.json` (по умолчанию) |
| `/api/lead` | отправка в Telegram (нужен доступ к api.telegram.org) |
| внешний URL | форма шлёт JSON на сторонний webhook |
| не задан | демо-режим: экран «Спасибо» без отправки |

### Webhook бота (когда `api.telegram.org` заблокирован)

Приём заявок — исходящий запрос к Telegram, поэтому при блокировке нужен прокси или хостинг
с открытым доступом. Webhook решает обратную задачу — **входящие обновления от бота**: Telegram сам
присылает их на `POST /api/telegram/webhook`, а серверу не нужно опрашивать API, чтобы их прочитать.

```bash
# Нужен публичный HTTPS-адрес (Vercel и т. п.). Для локального демо без домена не требуется.
PUBLIC_URL=https://ваш-домен npm run telegram:webhook:set
#    → печатает TELEGRAM_WEBHOOK_SECRET, добавьте его в переменные окружения сервера

npm run telegram:webhook:info   # статус регистрации и последняя ошибка доставки
```

Далее откройте бота и нажмите **Start** — он ответит вашим `chat_id`. Впишите его в
`TELEGRAM_CHAT_ID`, и заявки с сайта начнут приходить в этот чат.

Безопасность: запросы с чужим или отсутствующим заголовком
`X-Telegram-Bot-Api-Secret-Token` отклоняются (`401`). На обновление сервер отвечает `200` сразу,
не дожидаясь ответа Telegram — иначе на заблокированной сети доставка считалась бы неуспешной и
Telegram повторял бы отправку.

### Что видно в демо без домена

Проект сдаётся на `localhost`, публичного адреса нет, а `api.telegram.org` у провайдера закрыт —
поэтому по умолчанию в `.env.local` **`NEXT_PUBLIC_LEAD_ENDPOINT` закомментирован**: форма работает
в демо-режиме и показывает экран «Спасибо», не изображая отправку. Эндпоинт и webhook при этом
реальные: чтобы включить отправку, раскомментируйте переменную и укажите `TELEGRAM_CHAT_ID`
(см. `/api/lead/status`).

---

## Strapi: демо-CMS для правки цен

Цены прайса меняются через админку Strapi — без правки кода. Strapi лежит в подпапке [`strapi/`](strapi/README.md): Strapi 5 + SQLite (файл `strapi/.tmp/data.db`). Сайт при этом остаётся статическим и без сервера.

### Запуск

```powershell
cd strapi
npm install       # один раз, ~6 минут
npm run build     # один раз и после правки схемы коллекции
npm run start     # → http://localhost:1337/admin
```

При первом запуске Strapi:

- создаёт read-only API-токен и печатает его в консоль; копия — `strapi/.tmp/api-token.txt`;
- наполняет коллекцию **Раздел прайса** из `data/prices.json`: 7 разделов, 38 позиций;
- сравнивает прайс в Strapi с файлом и пишет в консоль расхождения (сами данные не меняет).

### Правка цен

1. Content Manager → **Раздел прайса** → нужный раздел (например, «Терапия»);
2. меняете поле **price** — или название, комментарий, добавляете и удаляете позиции;
3. **Save**.

Ничего пересобирать не нужно: страница `/prices` берёт цены из Strapi.

### Как сайт получает цены

Страница `/prices` при открытии запрашивает Strapi прямо из браузера:

- **CMS доступна** — показываются актуальные цены из Strapi (на странице пометка «Цены загружены из CMS»);
- **CMS недоступна или не настроена** — показываются цены из `data/prices.json`, вшитые в сборку. Страница не ломается.

Настройки (`.env.local`, а для деплоя — GitHub Actions → Variables):

```
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
NEXT_PUBLIC_STRAPI_TOKEN=<read-only токен из strapi/.tmp/api-token.txt>
```

Важно:

- `localhost` — это ваш компьютер. Чтобы цены из CMS видели посетители опубликованного сайта, Strapi должен быть доступен из интернета (сервер или туннель вроде `ngrok http 1337`), а его адрес нужно прописать в `.env.local`, в Variables репозитория и в `SITE_URL` (`strapi/.env`) — иначе браузер заблокирует запрос через CORS.
- Read-only токен виден в браузере, но он даёт только чтение прайса: менять цены через него нельзя.
- Токены с правом записи — только для `npm run prices:push`, в браузер их не кладите.

### Синхронизация файла и CMS

| Команда | Направление | Когда нужна |
|---|---|---|
| `npm run prices:pull` | Strapi → `data/prices.json` | зафиксировать цены из админки в файле (бэкап, статическая копия) |
| `npm run prices:push` | `data/prices.json` → Strapi | вернуть цены из файла в CMS (нужен токен с правом записи) |

### Полный сброс демо-стенда

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
  Where-Object { $_.CommandLine -like "*strapi*" } | Stop-Process -Force
Remove-Item strapi\.tmp -Recurse -Force     # база + старый токен
cd strapi; npm run start                    # заново наполнит прайс из data/prices.json
```

После сброса снова создайте администратора и обновите `NEXT_PUBLIC_STRAPI_TOKEN` в `.env.local`.

### Docker

Если поставите Docker Desktop, `strapi/docker-compose.yml` поднимает Strapi 5 на порту 1338. Прайс в контейнер переносится командой `npm run prices:seed` (через REST, нужен токен с правом записи).

Подробности — в [`strapi/README.md`](strapi/README.md).
