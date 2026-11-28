# Strapi — демо-CMS для правки цен

Настоящий Strapi 5 (SQLite) в подпапке проекта. Нужен, чтобы менять **цены прайса** через админку, а не через файл `data/prices.json`. Заявки, тексты и остальные данные сайта живут в обычных файлах проекта — Strapi ими не управляет.

---

## 1. Запуск

```powershell
cd strapi
npm install          # один раз
npm run build        # один раз и после правки схемы коллекции
npm run start        # → http://localhost:1337/admin
```

Остановка — `Ctrl+C`. Данные сохраняются в SQLite-файле `strapi/.tmp/data.db`.

## 2. Первый вход

1. Откройте http://localhost:1337/admin
2. Заполните форму «Создать первого администратора» — это аккаунт **только для CMS**, к сайту он отношения не имеет.
3. В левом меню — **Content Manager → Раздел прайса**.

При первом запуске Strapi сам наполняет коллекцию из `data/prices.json`: **7 разделов**, **38 позиций** (у каждой название, комментарий, цена и единица — «за приём» и т. п.). Если коллекция уже не пуста, наполнение пропускается: правки из админки не затираются.

## 3. Как поменять цену

1. Content Manager → **Раздел прайса** → откройте раздел (например, «Терапия»);
2. в блоке позиций измените поле **price** нужной услуги;
3. **Save**. Можно добавить позицию, удалить её, поменять название или комментарий.

Цена — целое число рублей, `0` выводится на сайте как «0 ₽».

## 4. Как изменения попадают на сайт

Сайт статический (GitHub Pages), но страница `/prices` при открытии запрашивает Strapi прямо из браузера:

- **CMS доступна** — показываются актуальные цены из Strapi;
- **CMS недоступна или не настроена** — показываются цены из `data/prices.json`, вшитые в сборку.

Настройки сайта (`.env.local` в корне проекта; для деплоя — Variables репозитория):

```
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
NEXT_PUBLIC_STRAPI_TOKEN=<read-only токен из strapi/.tmp/api-token.txt>
```

`localhost` доступен только на вашем компьютере. Чтобы цены из CMS видели посетители опубликованного сайта, Strapi должен работать на сервере или быть выставлен через туннель (`ngrok http 1337`), а его адрес нужно указать:

- в `.env.local` → `NEXT_PUBLIC_STRAPI_URL`;
- в GitHub → Settings → Secrets and variables → Actions → Variables → `NEXT_PUBLIC_STRAPI_URL` и `NEXT_PUBLIC_STRAPI_TOKEN`;
- в `strapi/.env` → `SITE_URL=https://artemm02092008-web.github.io` — иначе браузер заблокирует запрос (CORS).

Если сайт на Pages, а Strapi у вас дома — у посетителей CMS недоступна, и они видят цены из `data/prices.json`. Чтобы зафиксировать новые цены в файле:

```powershell
cd ..                    # в корень проекта
npm run prices:pull      # Strapi → data/prices.json
npm run build            # проверка сборки
git add data/prices.json
git commit -m "prices: обновлены цены"
git push
```

## 5. API-токены

- **Read-only «site-prices-read»** — создаётся автоматически при первом запуске, печатается в консоли и сохраняется в `strapi/.tmp/api-token.txt`. Его читает `npm run prices:pull` и использует сайт.
- Новый токен: **Settings → API Tokens → Create new API Token**. Тип **Read-only** — для сайта и `prices:pull`, **Full access** — для `npm run prices:push`.

Проверить чтение руками:

```powershell
$t = Get-Content strapi\.tmp\api-token.txt -Raw
Invoke-RestMethod "http://localhost:1337/api/price-categories?populate=items&sort=sortOrder:asc" `
  -Headers @{ Authorization = "Bearer $($t.Trim())" }
```

## 6. Что где лежит

| Файл | Назначение |
|---|---|
| `src/api/price-category/content-types/price-category/schema.json` | коллекция «Раздел прайса»: title, slug, description, image, sortOrder, items |
| `src/components/price/item.json` | компонент «Позиция прайса»: title, note, price, unit |
| `src/index.ts` | при старте: создаёт API-токен, наполняет прайс из `data/prices.json`, печатает расхождения с файлом |
| `data/prices.json` | исходные цены проекта (их же читает сайт) |
| `config/middlewares.ts` | CORS: адрес сайта из `SITE_URL` может читать прайс из браузера |
| `../lib/cms.ts` | на сайте: запрос прайса из Strapi с запасным вариантом из файла |

## 7. Полный сброс

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
  Where-Object { $_.CommandLine -like "*strapi*" } | Stop-Process -Force
Remove-Item .tmp -Recurse -Force     # база и старый токен
npm run start                        # заново наполнит прайс из data/prices.json
```

После сброса создайте администратора заново и обновите `NEXT_PUBLIC_STRAPI_TOKEN` в `.env.local` (новый токен появится в `strapi/.tmp/api-token.txt`).

## 8. Docker (если установите)

`strapi/docker-compose.yml` поднимает Strapi 5 на порту 1338 (`http://localhost:1338/admin`). Перенос прайса в контейнер:

```powershell
$env:STRAPI_URL = "http://localhost:1338"
$env:STRAPI_TOKEN = "<токен Full access из админки контейнера>"
cd ..
npm run prices:seed
```
