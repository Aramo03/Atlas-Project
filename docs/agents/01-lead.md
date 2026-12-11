# AI Agent Master Prompt — #1 Lead (ATLAS · 3 Waves / 3 Days)

> **ВАЖНО ДЛЯ LEAD:** Отдай этот файл своему AI-агенту целиком.  
> В этом файле находится твоё задание на **Wave 1**, а также **закрытый мастер-план Wave 2 (День 2) и Wave 3 (День 3)** с готовыми подробными промптами для всех 7 учеников.  
> **НЕ раскрывай ученикам задания Wave 2 и Wave 3 заранее!** Публикуй Wave 2 только после закрытия Wave 1 в `dev`, а Wave 3 — только после закрытия Wave 2 в `dev`.

---

## 1. Твоя роль и общие правила (RU / EN / HY)

### Русский

- **Участник:** #1 Lead · **Ветка:** `feat/lead` · **Базовая ветка PR:** `dev` (в `main` не пушить, `--force` запрещён).
- **Состав команды (8 ролей; Ashot и Vach НЕ участвуют):**
  - `#1 Lead` (`feat/lead`) — доска merge, ревью PR, ворота, смоук-проверки, открытие волн.
  - `#2 Suro` (`feat/suro-platform`)
  - `#3 Artush` (`feat/artush-data`)
  - `#4 Hayk` (`feat/hayk-gateway`)
  - `#5 Mariam` (`feat/mariam-search`)
  - `#6 Daniel` (`feat/daniel-regions`)
  - `#7 Karen` (`feat/karen-canvas`)
  - `#8 Svet` (`feat/svet-controls`)
- **Ритм проекта (3 дня, 3 волны):**
  - **День 1 · Wave 1:** Backend (модульный Django 5 JSON-API поверх `countries.json`, Docker/Nginx, тесты).
  - **День 2 · Wave 2:** Frontend Part 1 (Next.js 15 / React 19, `d3-geo` Canvas `FlatAtlas`, панорамирование/зум/клики, космический экран Gateway, базовый `AtlasApp`).
  - **День 3 · Wave 3:** Frontend Part 2 (`TopHud` с поиском, `CountryTooltip`, `SelectedPanel`, `ControlDock`, горячие клавиши, адаптив 780px, финальный Docker Compose + Nginx на `:8080`, релизный QA).
- **Что Lead МОЖЕТ:** вести `docs/zones/lead/README.md`, проверять PR по воротам и [SECURITY.md](../../SECURITY.md), чинить merge-конфликт только вместе с владельцем файла, публиковать следующую волну (`task-wave2.md`, `task-wave3.md`, обновлять `TASK.md`, `docs/agents/02..08.md`, `docs/zones/lead/README.md`).
- **Что Lead НЕЛЬЗЯ:** писать фичи за учеников, принимать PR вне очереди merge, пропускать проваленный тест или нарушение `SECURITY.md`, раскрывать Wave 2/3 до закрытия предыдущей волны.

### English

- **Role:** #1 Lead · **Branch:** `feat/lead` · **PR base:** `dev` (never push `main`, no `--force`).
- **Team:** Lead (#1) + 7 students (#2 Suro, #3 Artush, #4 Hayk, #5 Mariam, #6 Daniel, #7 Karen, #8 Svet). Ashot and Vach do not participate.
- **Schedule:** Day 1 = Wave 1 (Backend), Day 2 = Wave 2 (Frontend Core & Map), Day 3 = Wave 3 (Frontend HUD, Controls & Release).
- **Rules:** Never write feature code for students; enforce strict merge queue and [SECURITY.md](../../SECURITY.md) checklist; unlock Wave 2 only after Wave 1 passes every gate; unlock Wave 3 only after Wave 2 passes every gate.

### Հայերեն

- **Դերը՝** #1 Lead · **Ճյուղը՝** `feat/lead` · **PR base-ը՝** `dev` (`main` չpush անել, `--force` արգելված է)։
- **Թիմը՝** Lead (#1) + 7 աշակերտ (#2 Suro, #3 Artush, #4 Hayk, #5 Mariam, #6 Daniel, #7 Karen, #8 Svet)։ Ashot-ը և Vach-ը չեն մասնակցում։
- **Ժամանակացույցը՝** Օր 1 = Wave 1 (Backend), Օր 2 = Wave 2 (Frontend հիմք և քարտեզ), Օր 3 = Wave 3 (Frontend HUD, կառավարում և թողարկում)։
- **Կանոններ՝** աշակերտների փոխարեն կոդ չգրել, պահել խիստ հերթը և [SECURITY.md](../../SECURITY.md)-ի կանոնները, Wave 2-ը բացել միայն Wave 1-ի փակումից հետո, Wave 3-ը՝ Wave 2-ից հետո։

---

## 2. Операционный чеклист Lead на Wave 1 (День 1 — АКТИВНА СЕЙЧАС)

**Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.

### Протокол ревью каждого PR

Для каждого PR в очереди выполни строго 5 шагов:
1. **Проверка очереди:** убедись, что участник из колонки «После кого» в `docs/zones/lead/README.md` уже имеет статус `в dev`.
2. **Проверка границ файлов (`git diff --name-only origin/dev...HEAD`):** PR трогает **ТОЛЬКО** разрешённые файлы из таблицы в `task-wave1.md`. Никаких правок `backend/data/countries.json` или чужих модулей.
3. **Проверка безопасности ([SECURITY.md](../../SECURITY.md)):**
   - нет `.env`, секретных ключей, `db.sqlite3`, `venv/`, `__pycache__/`;
   - `DEBUG` не захардкожен в `True`;
   - нет `eval`, `exec`, `pickle`, `shell=True`, сырых путей файловой системы из user input;
   - все API-ручки проверяют `request.method != 'GET'` → `405`.
4. **Проверка ворот ученика:**
   - **Suro (#2):** `cd backend && python manage.py check` = 0 issues; `DEBUG` default `False`; все 8 URL-паттернов подключены в `api/urls.py`; 4 файла `views_*.py` возвращают 501-заглушки.
   - **Artush (#3):** `python -c "import os, django; os.environ['DJANGO_SETTINGS_MODULE']='config.settings'; django.setup(); from api.data_loader import get_countries, find_country; assert len(get_countries())==241; assert find_country('051')['name']=='Armenia'; assert find_country('am')['name']=='Armenia'"` проходит без ошибок.
   - **Mariam (#5):** `GET /api/countries` → 241 объект; `?q=armenia` → Armenia #1; `?region=caucasus` → только Кавказ; `?slim=1` → без `geometry`; `?slim=oops` → 400; `POST /api/countries/` → 405.
   - **Daniel (#6):** `GET /api/regions/` → `total_territories == 241`, `total_regions == 35`, сумма `count == 241`, регионы по алфавиту, `POST` → 405.
   - **Hayk (#4):** `GET /api/health/` → `{"status":"ok","service":"atlas-api","territories":241}`; `GET /api/countries/051/` и `/api/countries/AM/` → Armenia; `/api/countries/NOPE/` → 404; `POST` → 405.
   - **Svet (#8):** `docker compose config` валиден (если Docker установлен) или ручная проверка YAML; в `nginx/nginx.conf` стоят `gzip on`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `/api/` → `backend:8000`; наружу только `8080:80`.
   - **Karen (#7):** `cd backend && python manage.py test -v 2` — 100% зелёный, не меньше 14 тестов, без сети и без правки чужих модулей.
5. **Merge и обновление доски:** после merge в `dev` обнови номер PR и статус `в dev` в `docs/zones/lead/README.md`.

### Закрытие Wave 1 (после merge #7 Karen)

Выполни на свежем `dev`:
```bash
cd backend
python manage.py check
python manage.py test -v 2
```
Отметь чеклист закрытия Wave 1 в `docs/zones/lead/README.md` и переходи к **Секции 3** (открытие Wave 2).

---

## 3. Как Lead открывает следующую волну (процедура переключения)

Когда **Wave 1** закрыта (День 2 утром) — сделай коммит на ветке `feat/lead` (PR в `dev`):
1. Создай файл `task-wave2.md` из **Секции 4** ниже (RU / EN / HY).
2. Обнови `TASK.md`: перенеси Wave 1 в раздел «Архив — Wave 1 (закрыта)» и поставь таблицу **Wave 2** сверху.
3. Обнови `docs/zones/lead/README.md`: поставь доску **Wave 2** сверху, оставь доску Wave 1 в архиве со статусом `в dev`.
4. Обнови файлы `docs/agents/02-suro.md` .. `docs/agents/08-svet.md`: замени (или поставь сверху с пометкой «АКТИВНА WAVE 2») промпт каждого ученика из **Секции 4** ниже.
5. Проверь, что Wave 3 всё ещё НЕ раскрыта в публичных файлах учеников!

Когда **Wave 2** закрыта (День 3 утром) — повтори те же 5 шагов для **Wave 3** из **Секции 5** ниже (`task-wave3.md`, `TASK.md`, `docs/zones/lead/README.md`, `docs/agents/02..08.md`).

---

## 4. ЗАКРЫТЫЙ МАСТЕР-ПЛАН WAVE 2 (ДЕНЬ 2 · FRONTEND PART 1 — ТОЛЬКО ДЛЯ LEAD)

### Архитектура Wave 2

Цель Дня 2 — поднять **Next.js 15 / React 19** фронтенд с живым **Canvas 2D движком карты (`FlatAtlas` на `d3-geo`)** и космическим экраном входа **Gateway** поверх живой карты. Backend Wave 1 не ломается и не переписывается.

**Очередь merge Wave 2:** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`.

**Дизайн-токены (обязательные значения из эталона ATLAS):**
```css
:root {
  --bg-space: #03050c;
  --glass-bg: rgba(8, 14, 30, 0.68);
  --glass-border: rgba(120, 180, 255, 0.22);
  --glass-border-strong: rgba(96, 210, 255, 0.45);
  --text-primary: #f1f6ff;
  --text-secondary: #98b0d4;
  --accent: #38bdf8;
  --accent-glow: rgba(56, 189, 248, 0.35);
  --violet: #a78bfa;
}
```
Шрифты: Google Fonts `Inter` (300..700) и `Space Grotesk` (400..700).

**Границы файлов Wave 2 (ноль пересечений):**
- `#2 Suro` (`feat/suro-platform`, после Lead): `frontend/package.json`, `frontend/next.config.js`, `frontend/app/layout.jsx`, `frontend/app/page.jsx`, `frontend/app/globals.css`, `frontend/lib/api.js`, `frontend/Dockerfile`, `frontend/.dockerignore`.
- `#3 Artush` (`feat/artush-data`, после Suro): `frontend/lib/geoUtils.js`.
- `#6 Daniel` (`feat/daniel-regions`, после Artush): `frontend/lib/atlasRenderer.js`.
- `#7 Karen` (`feat/karen-canvas`, после Daniel): `frontend/lib/atlasMap.js` (+ пустой stub `frontend/lib/atlasInteractions.js` с `export function bindAtlasInteractions() { return () => {}; }`, чтобы билд сразу проходил до PR Svet!).
- `#8 Svet` (`feat/svet-controls`, после Karen): `frontend/lib/atlasInteractions.js`.
- `#4 Hayk` (`feat/hayk-gateway`, после Svet): `frontend/components/GatewayOverlay.jsx`, `frontend/components/GatewayOverlay.css`.
- `#5 Mariam` (`feat/mariam-search`, после Hayk): `frontend/components/AtlasApp.jsx`.

---

### Готовые подробные промпты учеников для Wave 2 (раздать на День 2)

#### Wave 2 Prompt — #2 Suro (`feat/suro-platform`, после Lead)
- **Цель:** Создать каркас Next.js 15 / React 19, дизайн-токены, клиент API и Dockerfile фронтенда.
- **Разрешённые файлы:** `frontend/package.json`, `frontend/next.config.js`, `frontend/app/layout.jsx`, `frontend/app/page.jsx`, `frontend/app/globals.css`, `frontend/lib/api.js`, `frontend/Dockerfile`, `frontend/.dockerignore`.
- **Запрещено:** `backend/`, `nginx/`, `docker-compose.yml`, файлы `atlasMap.js`, `GatewayOverlay.jsx`, `AtlasApp.jsx`.
- **Точная спецификация:**
  1. `frontend/package.json`: `"name": "atlas-web"`, `"private": true`, scripts: `dev: "next dev"`, `build: "next build"`, `start: "next start"`, dependencies: `"d3-geo": "^3.1.1"`, `"next": "^15.1.0"`, `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`.
  2. `frontend/next.config.js`: `reactStrictMode: false` и `async rewrites()` для локальной разработки: `/api/:path*` → `${process.env.BACKEND_URL || 'http://127.0.0.1:8000'}/api/:path*`.
  3. `frontend/app/layout.jsx`: импорт `./globals.css`, `metadata = { title: 'ATLAS — 2D World Atlas' }`, `<html lang="en">`, `<head>` с `preconnect` к `fonts.googleapis.com` и `fonts.gstatic.com` и подключением `Inter` (300;400;500;600;700) и `Space Grotesk` (400;500;600;700).
  4. `frontend/app/page.jsx`: `'use client';` рендерит временную заглушку `<main style={{padding:24}}>ATLAS frontend ready</main>` (в Wave 2 PR Mariam подключит `AtlasApp` — либо сразу создай минимальный файл-заглушку `frontend/components/AtlasApp.jsx` с экспортом `export default function AtlasApp() { return null; }`, чтобы `page.jsx` уже импортировал `AtlasApp` и никто больше `page.jsx` не трогал!). **Рекомендуется:** сделать `page.jsx` сразу с `import AtlasApp from '../components/AtlasApp'; export default function Page() { return <AtlasApp />; }` и пустую заглушку `frontend/components/AtlasApp.jsx`.
  5. `frontend/app/globals.css`: CSS reset (`box-sizing: border-box; margin: 0; padding: 0`), `:root` со всеми 9 токенами выше, `html, body` (`width: 100%; height: 100%; overflow: hidden; background: var(--bg-space); color: var(--text-primary); font-family: 'Inter', ...; user-select: none;`), `#app` (`position: relative; width: 100%; height: 100%; overflow: hidden;`), `#scene-canvas` (`display: block; width: 100%; height: 100%; cursor: default; touch-action: none; transition: filter 0.8s ease;`), `#app.is-gateway #scene-canvas { filter: saturate(0.82) brightness(0.76); }`, `#app.is-atlas #scene-canvas, #app:not(.is-gateway) #scene-canvas { cursor: grab; }`, `#scene-canvas.is-dragging { cursor: grabbing; }`, `#scene-canvas.is-country { cursor: pointer; }`, `.hud-hidden, .hud-hidden * { pointer-events: none !important; }`, `.hud-hidden { opacity: 0 !important; transform: translateY(10px); }`.
  6. `frontend/lib/api.js`: экспортирует `async function fetchCountries(signal)`: делает `fetch('/api/countries', { signal })`, при `!response.ok` бросает `new Error('Countries API failed')`, парсит JSON и возвращает массив, добавляя к каждой стране поле `feature: { type: 'Feature', geometry: country.geometry, properties: { name: country.name } }`.
  7. `frontend/Dockerfile` (`FROM node:22-alpine`, `WORKDIR /app`, `COPY package.json package-lock.json* ./`, `RUN npm install`, `COPY . .`, `RUN npm run build`, `EXPOSE 3000`, `CMD ["npm", "start"]`) и `frontend/.dockerignore` (`node_modules`, `.next`).
- **Ворота Lead:** `cd frontend && npm install && npm run build` зелёный; dev-rewrite на `/api/` работает; backend не изменён; секретов нет.

#### Wave 2 Prompt — #3 Artush (`feat/artush-data`, после Suro)
- **Цель:** Реализовать чистые гео-утилиты, цветовые палитры регионов и форматирование координат.
- **Разрешённые файлы:** `frontend/lib/geoUtils.js`.
- **Запрещено:** любые другие файлы.
- **Точная спецификация (`frontend/lib/geoUtils.js`):**
  1. `export const PALETTES`:
     - `europe: ['#3c6e96', '#4e82aa', '#345e82', '#5d90b6', '#2d5474']`
     - `africa: ['#b08948', '#c4a15a', '#8f6d38', '#d0b06a', '#9a7840']`
     - `asia: ['#2f7a68', '#3d917c', '#246456', '#4aa08a', '#1d564a']`
     - `america: ['#3e7d55', '#4f9468', '#326848', '#62a67a', '#2a5a3e']`
     - `oceania: ['#3a7598', '#4b88ab', '#2e6284', '#5c9abc', '#275672']`
     - `polar: ['#8ea8ba', '#a3b9c8', '#7b96aa', '#b7c8d4']`
  2. `export function paletteFor(region)`: приводим `String(region || '').toLowerCase()`:
     - включает `europe` / `mediterranean` / `caucasus` → `PALETTES.europe`
     - `africa` → `PALETTES.africa`
     - `america` / `caribbean` → `PALETTES.america`
     - `oceania` / `pacific` / `atlantic` → `PALETTES.oceania`
     - `antarctica` / `arctic` → `PALETTES.polar`
     - иначе → `PALETTES.asia`.
  3. `export function inBox(lon, lat, box)`: `const [[x0, y0], [x1, y1]] = box;` если `lat < y0 || lat > y1` → `false`; если `x0 <= x1` → `lon >= x0 && lon <= x1`; иначе (переход через 180° меридиан!) → `lon >= x0 || lon <= x1`.
  4. `export function clamp(value, min, max)`: `Math.max(min, Math.min(max, value))`.
  5. `export function formatCoords(lat, lon)`: `const ns = lat >= 0 ? 'N' : 'S'; const ew = lon >= 0 ? 'E' : 'W'; return \`${Math.abs(lat).toFixed(1)}° ${ns}, ${Math.abs(lon).toFixed(1)}° ${ew}\`;`.
- **Ворота Lead:** `npm run build` зелёный; `inBox` корректно обрабатывает антимеридиан (`x0 > x1`); `formatCoords(40.28, 44.93)` возвращает `"40.3° N, 44.9° E"`; `paletteFor("Caucasus / Western Asia")` возвращает `PALETTES.europe`.

#### Wave 2 Prompt — #6 Daniel (`feat/daniel-regions`, после Artush)
- **Цель:** Реализовать чистый Canvas 2D рендерер карты (океан, сетка координат, страны, подсветки, подписи).
- **Разрешённые файлы:** `frontend/lib/atlasRenderer.js`.
- **Запрещено:** трогать `geoUtils.js`, `globals.css`, `backend/`.
- **Точная спецификация (`frontend/lib/atlasRenderer.js`):**
  Экспортировать 3 чистые функции:
  1. `export function paintBase({ ctx, width, height, dpr, path, graticule, countries, colors })`:
     - `ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);`
     - Залить фон космоса `#03050c`.
     - `path.context(ctx);` нарисовать `{ type: 'Sphere' }`, залить `#0b1c2c`.
     - Наложить вертикальный `createLinearGradient(0, 0, 0, height)` для океана: `0 -> 'rgba(28, 74, 112, 0.35)'`, `0.55 -> 'rgba(8, 28, 48, 0)'`, `1 -> 'rgba(6, 18, 32, 0.25)'`.
     - Нарисовать `graticule`: `strokeStyle = 'rgba(186, 214, 230, 0.16)'`, `lineWidth = 0.7`.
     - Залить каждую страну из `countries` цветом `colors.get(country.id) ?? '#3d7a68'`.
     - Обвести границы всех стран: `lineWidth = 0.8`, `strokeStyle = 'rgba(236, 246, 242, 0.38)'`, `lineJoin = 'round'`.
     - Обвести внешний контур `{ type: 'Sphere' }`: `strokeStyle = 'rgba(232, 200, 114, 0.55)'`, `lineWidth = 1.4`.
  2. `export function paintHighlight({ ctx, path, country, fill, stroke, width })`:
     - `path.context(ctx);` заливает и обводит `country.feature` заданными `fill`, `stroke`, `width`.
  3. `export function paintLabel({ ctx, projection, width, height, country })`:
     - Вычисляет `[x, y] = projection([country.centroidLon, country.centroidLat])`.
     - Если точки нет или вне `[12, width - 12]` × `[12, height - 12]` — выход.
     - `font = '600 13px "Space Grotesk", sans-serif'`, `textAlign = 'center'`, `textBaseline = 'middle'`.
     - Обводка текста: `lineWidth = 4`, `strokeStyle = 'rgba(4, 10, 18, 0.82)'`, `strokeText(country.name, x, y)`.
     - Заливка текста: `fillStyle = '#f7fbff'`, `fillText(country.name, x, y)`.
- **Ворота Lead:** `npm run build` зелёный; никаких глобальных DOM-побочных эффектов внутри рендерера; точные цвета и толщины из спецификации.

#### Wave 2 Prompt — #7 Karen (`feat/karen-canvas`, после Daniel)
- **Цель:** Реализовать ядро класса `FlatAtlas` (проекция Natural Earth, offscreen-кеш, resize с сохранением центра, hit-test `pick`, `clampView`, `render`, `select`, `destroy`).
- **Разрешённые файлы:** `frontend/lib/atlasMap.js` и начальный stub `frontend/lib/atlasInteractions.js` (только 1 строчка `export function bindAtlasInteractions() { return () => {}; }`, которую заполнит Svet).
- **Запрещено:** реализовывать drag/wheel/flyTo внутри `atlasMap.js` (это зона Svet в `atlasInteractions.js`); трогать `backend/`.
- **Точная спецификация (`frontend/lib/atlasMap.js`):**
  - Импортирует `{ geoBounds, geoContains, geoGraticule10, geoNaturalEarth1, geoPath }` из `'d3-geo'`, `{ clamp, formatCoords, inBox, paletteFor }` из `'./geoUtils'`, `{ paintBase, paintHighlight, paintLabel }` из `'./atlasRenderer'`, `{ bindAtlasInteractions }` из `'./atlasInteractions'`.
  - Реэкспортирует `export { formatCoords };`.
  - Класс `export class FlatAtlas`:
    - В конструкторе `(canvas, countries)`: сохраняет `canvas`, `countries`, `interactive = false`, `onHover = null`, `onSelect = null`, создаёт `ctx`, offscreen `landCanvas` + `landCtx`, `projection = geoNaturalEarth1()`, `path = geoPath(this.projection)`, `graticule = geoGraticule10()`, `colors = new Map()`, `bounds = new Map()`, `dpr = 1`, `width = 0`, `height = 0`, `baseScale = 0`, `baseTranslate = [0, 0]`, `landDirty = true`, `hover = null`, `selected = null`, `anim = 0`.
    - Предвычисляет `colors` (через `paletteFor(country.region)[index % palette.length]`, используя ключ `country.id` — **Внимание:** у `id="036"` есть 2 записи, для надёжности можно индексировать `Map` по самому объекту `country` или `${country.id}:${country.name}`, либо проверить `colors.set(country.id, ...)` как в эталоне, но индексация по уникальному ключу объекта `country` ещё безопаснее — зафиксируй `this.bounds.set(country, ...)` или сохрани совместимость с `paintBase`!). Для 100% совместимости с `paintBase` Daniel, который делает `colors.get(country.id)`, передавай `country.id` в `colors`, а в `bounds` используй `country` (объект) или `${country.id}:${country.name}` чтобы `Ashmore and Cartier Is.` не перезаписывал `box` Австралии!
    - `resize()`: сохраняет относительный зум и географический центр при повторном ресайзе; `dpr = Math.min(window.devicePixelRatio || 1, 2)`; обновляет размеры `canvas` и `landCanvas`; вызывает `projection.fitExtent([[28, 28], [width - 28, height - 28]], { type: 'Sphere' })`; сохраняет `baseScale`, `baseTranslate`; восстанавливает центр если был зум; `landDirty = true; this.render();`.
    - `local(clientX, clientY)`: возвращает `[clientX - rect.left, clientY - rect.top]`.
    - `clampView()`: удерживает `Sphere` в пределах viewport с `margin = 36`.
    - `pick(clientX, clientY)`: инвертирует координаты в `[lon, lat]`, проверяет `inBox` + `geoContains`, сортирует совпадения по возрастанию `area` (малые анклавы/острова приоритетнее!), возвращает `{ country: hits[0] ?? null, lon, lat }` или `null`.
    - `select(country, focus = false)`: ставит `this.selected = country`, вызывает `this.render()`, `this.onSelect?.(country)`, и если `country && focus && typeof this.focus === 'function'` вызывает `this.focus(country)`.
    - `render()`: если `width < 2 || height < 2` — выход; если `landDirty` — вызывает `paintBase` на `landCtx` и сбрасывает `landDirty = false`; рисует `landCanvas` на `ctx`; если `hover && hover !== selected` — `paintHighlight(..., 'rgba(125, 211, 252, 0.38)', '#d7f4ff', 1.4)`; если `selected` — `paintHighlight(..., 'rgba(232, 200, 114, 0.42)', '#f6e7b2', 1.8)` + `paintLabel`.
    - В конце конструктора вызывает `this.unbindInteractions = bindAtlasInteractions(this);` и `this.resize();`.
    - `destroy()`: вызывает `this.unbindInteractions?.()`.
- **Ворота Lead:** `npm run build` зелёный; offscreen-кеш работает; `pick` корректно сортирует по площади; `Australia` и `Ashmore and Cartier Is.` оба имеют валидные `bounds`.

#### Wave 2 Prompt — #8 Svet (`feat/svet-controls`, после Karen)
- **Цель:** Реализовать все pointer/wheel взаимодействия, плавные перелёты `flyTo`, фокусировку `focus`, сброс `reset`, `zoomBy`/`zoomAt` и разведение single/double click (`armClick`).
- **Разрешённые файлы:** `frontend/lib/atlasInteractions.js`.
- **Запрещено:** переписывать `atlasRenderer.js`, `geoUtils.js`, `backend/`.
- **Точная спецификация (`frontend/lib/atlasInteractions.js`):**
  Экспортирует `export function bindAtlasInteractions(atlas)`:
  - Навешивает методы на экземпляр `atlas`:
    - `atlas.cancelAnim()`: отменяет `requestAnimationFrame(atlas.anim)` и обнуляет `atlas.anim = 0`.
    - `atlas.flyTo(scale, translate)`: 760ms анимация с cubic-out easing (`1 - Math.pow(1 - t, 3)`), на каждом кадре обновляет `projection.scale`, `projection.translate`, ставит `landDirty = true`, вызывает `atlas.render()`.
    - `atlas.zoomAt(x, y, factor)`: `cancelAnim()`, клампит `nextScale` в `[baseScale * 0.9, baseScale * 22]`, масштабирует вокруг точки `(x, y)`, вызывает `clampView()`, `landDirty = true`, `render()`.
    - `atlas.zoomBy(factor)`: `atlas.zoomAt(atlas.width / 2, atlas.height / 2, factor)`.
    - `atlas.reset()`: `atlas.flyTo(atlas.baseScale, atlas.baseTranslate)`.
    - `atlas.focus(country)`: временно делает `fitExtent` с `pad = 78` по `country.feature`, ограничивает `scale` в `[baseScale * 1.35, baseScale * 12]`, центрирует по `[country.centroidLon, country.centroidLat]`, восстанавливает старую проекцию и вызывает `atlas.flyTo(scale, translate)`.
  - Слушатели на `atlas.canvas`:
    - `wheel` (`{ passive: false }`): если `!atlas.interactive` — выход; `preventDefault()`, `Math.exp(-delta * 0.00115)` → `zoomAt`.
    - `pointerdown`: левая кнопка (`event.button === 0`), `cancelAnim()`, включает `dragging`, добавляет класс `is-dragging`, `setPointerCapture`.
    - `pointermove`: при `dragging` сдвигает `projection.translate`, `clampView()`, `landDirty = true`, `render()`; иначе вызывает `atlas.pick`, обновляет `atlas.hover`, класс `is-country`, вызывает `atlas.render()` при смене страны и `atlas.onHover?.(hit, event.clientX, event.clientY)`.
    - `pointerup`: снимает `dragging` и `is-dragging`; если `moved < 6` — вызывает `armClick` (240ms таймер: 1 клик = `select(country, false)`, 2 клика = `select(country, Boolean(country))`).
    - `pointerleave`: если не `dragging` — сбрасывает `hover`, снимает `is-country`, `render()`, `onHover?.(null, 0, 0)`.
  - Возвращает функцию очистки `cleanup()`, которая вызывает `cancelAnim()`, чистит `clickTimer` и снимает все 5 слушателей событий с `atlas.canvas`.
- **Ворота Lead:** `npm run build` зелёный; при `destroy()` нет утечек слушателей и RAF; pan/zoom/hover/click/dblclick работают плавно.

#### Wave 2 Prompt — #4 Hayk (`feat/hayk-gateway`, после Svet)
- **Цель:** Сверстать космический стартовый экран **Atlas Gateway** (астролябия + заголовок + кнопка входа + анимация открытия).
- **Разрешённые файлы:** `frontend/components/GatewayOverlay.jsx`, `frontend/components/GatewayOverlay.css`.
- **Запрещено:** трогать `atlasMap.js`, `AtlasApp.jsx`, `backend/`.
- **Точная спецификация:**
  - Props компонента `GatewayOverlay({ phase, ready, loadError, onOpen })`:
    - Классы секции `<section className={gatewayClass} aria-label="Atlas Gateway">`: `gateway`, + `is-opening` при `phase === 'opening' || phase === 'atlas' || phase === 'closing'`, + `is-gone` при `phase === 'atlas'`.
    - `.gateway-stage` (`aria-hidden="true"`): 8 слоёв: `.gw-glow`, `.gw-ring.gw-ring-a`, `.gw-ring.gw-ring-b` (dashed, spin 46s), `.gw-ring.gw-ring-c` (spin 28s reverse), `.gw-ring.gw-ring-d`, `.gw-ticks` (repeating-conic-gradient + radial mask, spin 80s), `.gw-core`, `.gw-meridian`.
    - `.gateway-panel`: `.galaxy-badge` (`GATEWAY · 2D ATLAS`), `<h1 className="galaxy-title">ATLAS</h1>`, `<p className="galaxy-subtitle">The gateway opens onto a flat world map.</p>`, `<button className="cta-btn" type="button" onClick={onOpen} disabled={!ready}>` с текстом `loadError || (ready ? 'Open the Gateway' : 'Loading map')` + inline SVG стрелки вправо, `.gateway-meta` с 3 `<span>`: `241 territories`, `Pan and zoom`, `Natural Earth`.
  - В `GatewayOverlay.css`: точные анимации и стили из эталона (`scale(2.55)` + `opacity: 0` за `1.05s cubic-bezier(0.22, 1, 0.36, 1)` для `.gateway.is-opening .gateway-stage`, градиентный текст заголовка, glassmorphism CTA-кнопка с hover lift).
- **Ворота Lead:** `npm run build` зелёный; кнопка `disabled`, пока `ready === false`; анимация открытия не оставляет перекрывающий слой (`pointer-events: none`).

#### Wave 2 Prompt — #5 Mariam (`feat/mariam-search`, после Hayk)
- **Цель:** Собрать базовый оркестратор `AtlasApp.jsx` (загрузка API, монтирование `FlatAtlas`, фазы Gateway ↔ Atlas).
- **Разрешённые файлы:** `frontend/components/AtlasApp.jsx`.
- **Запрещено:** трогать `GatewayOverlay`, `atlasMap.js`, `backend/`.
- **Точная спецификация (`frontend/components/AtlasApp.jsx`):**
  - `'use client';`
  - Импортирует `useEffect, useRef, useState` из `'react'`, `fetchCountries` из `'../lib/api'`, `FlatAtlas, formatCoords` из `'../lib/atlasMap'`, `GatewayOverlay` из `'./GatewayOverlay'`.
  - Состояния: `phase` (`'gateway' | 'opening' | 'atlas' | 'closing'`), `countries`, `loadError`, `hover`, `selected`, `coords` (`'2D Atlas'`). `phaseRef` синхронизирован с `phase` для коллбэков canvas.
  - `useEffect` 1: загружает `fetchCountries(controller.signal)`, при ошибке ставит `loadError = 'The country API is not ready.'` (игнорируя `AbortError`).
  - `useEffect` 2: при наличии `countries.length && canvasRef.current` создаёт `new FlatAtlas(canvasRef.current, countries)`, подписывает `onHover` (обновляет `coords` через `formatCoords` и `hover` только в фазе `'atlas'`) и `onSelect` (обновляет `selected` только в фазе `'atlas'`), вешает `window.resize`, в cleanup вызывает `atlas.destroy()`.
  - Функции `openGateway()` (`opening` → через `1050ms` `atlas` и `atlas.interactive = true`) и `returnToGateway()` (`closing` → сбрасывает состояние и `interactive = false`, через `40ms` `gateway` + `atlas.reset()`).
  - Рендерит `<div id="app" className={phase === 'gateway' || phase === 'closing' ? 'is-gateway' : 'is-atlas'}>` с `<canvas id="scene-canvas" ref={canvasRef} />` и `<GatewayOverlay phase={phase} ready={countries.length > 0} loadError={loadError} onOpen={openGateway} />`.
- **Ворота Lead (закрытие Wave 2):** `npm run build` зелёный; при запуске Django + Next.js на `http://127.0.0.1:3000/` видна живая карта под Gateway, клик по "Open the Gateway" плавно открывает интерактивный 2D-атлас с панорамированием, зумом, hover-подсветкой и выбором страны кликом/двойным кликом!

---

## 5. ЗАКРЫТЫЙ МАСТЕР-ПЛАН WAVE 3 (ДЕНЬ 3 · FRONTEND PART 2, HUD И РЕЛИЗ — ТОЛЬКО ДЛЯ LEAD)

### Архитектура Wave 3

Цель Дня 3 — завершить весь интерфейс ATLAS (`TopHud` + поиск, `CountryTooltip`, `SelectedPanel`, `ControlDock`, горячие клавиши, мобильный адаптив `<= 780px`, `prefers-reduced-motion`) и собрать финальный production-стек **Docker Compose + Nginx** на порту `8080`.

**Очередь merge Wave 3:** `Lead → Artush → Mariam → Daniel → Karen → Svet → Hayk → Suro`.

**Границы файлов Wave 3 (ноль пересечений):**
- `#3 Artush` (`feat/artush-data`, после Lead): `frontend/lib/searchCountries.js`, `frontend/lib/tooltipPosition.js`.
- `#5 Mariam` (`feat/mariam-search`, после Artush): `frontend/components/TopHud.jsx`, `frontend/components/TopHud.css`.
- `#6 Daniel` (`feat/daniel-regions`, после Mariam): `frontend/components/CountryTooltip.jsx`, `frontend/components/CountryTooltip.css`.
- `#7 Karen` (`feat/karen-canvas`, после Daniel): `frontend/components/SelectedPanel.jsx`, `frontend/components/SelectedPanel.css`.
- `#8 Svet` (`feat/svet-controls`, после Karen): `frontend/components/ControlDock.jsx`, `frontend/components/ControlDock.css`, `frontend/lib/useAtlasHotkeys.js`.
- `#4 Hayk` (`feat/hayk-gateway`, после Svet): `frontend/components/AtlasApp.jsx`, `frontend/app/responsive.css`.
- `#2 Suro` (`feat/suro-platform`, после Hayk): `docker-compose.yml`, `nginx/nginx.conf`, финальные CSS-импорты в `frontend/app/globals.css`.

---

### Готовые подробные промпты учеников для Wave 3 (раздать на День 3)

#### Wave 3 Prompt — #3 Artush (`feat/artush-data`, после Lead)
- **Разрешённые файлы:** `frontend/lib/searchCountries.js`, `frontend/lib/tooltipPosition.js`.
- **Точная спецификация:**
  1. `searchCountries(countries, query)`: trim + lowercase; пустой запрос → `[]`; скоринг: `3` (`name.startsWith(q) || code === q`), `2` (`name.includes(q) || capital.startsWith(q)`), `1` (`capital.includes(q) || code.includes(q)`); сортировка `b.score - a.score || a.country.name.localeCompare(b.country.name)`; вернуть первые 7 объектов.
  2. `computeTooltipStyle(item, viewportW, viewportH)`: если `!item` → `undefined`; `w = 260`, `h = 140`; `x = item.x + 20`, `y = item.y - 14`; если `x + w > viewportW` → `x = item.x - w - 20`; если `y + h > viewportH` → `y = viewportH - h - 16`; `y = Math.max(16, y)`; `x = Math.max(16, x)`; вернуть `{ transform: \`translate3d(${x}px, ${y}px, 0) scale(1)\` }`.
- **Ворота Lead:** `npm run build` зелёный; поиск по `"arm"`, `"AM"`, `"yerevan"` возвращает Armenia #1; tooltip не вылетает за края экрана.

#### Wave 3 Prompt — #5 Mariam (`feat/mariam-search`, после Artush)
- **Разрешённые файлы:** `frontend/components/TopHud.jsx`, `frontend/components/TopHud.css`.
- **Точная спецификация:**
  - Props: `{ hidden, query, onQueryChange, searchOpen, onSearchOpenChange, matches, onSelectCountry, coords }`.
  - `<header className={hidden ? 'hud-top hud-hidden' : 'hud-top'}>`:
    1. `.brand`: `.brand-dot` (пульсирующий `#38bdf8`, `@keyframes pulseDot`), `.brand-name` (`ATLAS`), `.brand-sub` (`2D World Atlas`).
    2. `.search`: `<input type="search" aria-label="Find a country" placeholder="Find a country" autoComplete="off" spellCheck={false} ... />`; `onKeyDown` при `Enter` и наличии `matches[0]` выбирает первую страну; `<ul className="search-results" hidden={!searchOpen || !matches.length}>` с кнопками `.search-item` (`onMouseDown` → `onSelectCountry(country)`), внутри `<span>{country.name}</span><small>{country.capital}</small>`. Уникальный `key={`${country.id}-${country.name}`}` (защита от дубля `id="036"`!).
    3. `.status-pills`: пилюля `Flat map` с зелёной точкой `.pill-dot` (`#34d399`) + пилюля `.pill.mono` с `{coords}`.
- **Ворота Lead:** glassmorphism шапка совпадает со стилем эталона, Enter и клик по подсказке работают, дубль `036` не вызывает React key warning.

#### Wave 3 Prompt — #6 Daniel (`feat/daniel-regions`, после Mariam)
- **Разрешённые файлы:** `frontend/components/CountryTooltip.jsx`, `frontend/components/CountryTooltip.css`.
- **Точная спецификация:**
  - Props: `{ hover }`. Использует `computeTooltipStyle` (Artush) и `formatCoords` (Artush).
  - `<div className={hover ? 'country-tooltip visible' : 'country-tooltip'} aria-hidden={hover ? 'false' : 'true'} style={style}>`.
  - Внутри: `.tooltip-header` (`.tooltip-code`, `.tooltip-name`, `.tooltip-region`), `.tooltip-meta` (2 колонки: `Capital` и `Coordinates` с `.mono`), `.tooltip-hint` (`Click to select · Double-click to zoom in`).
  - Стили: `position: fixed; top: 0; left: 0; min-width: 228px; max-width: 280px; pointer-events: none; z-index: 30;` плавный fade/scale.
- **Ворота Lead:** при наведении на страну карточка плавно следует за курсором и не выходит за правый/нижний край окна.

#### Wave 3 Prompt — #7 Karen (`feat/karen-canvas`, после Daniel)
- **Разрешённые файлы:** `frontend/components/SelectedPanel.jsx`, `frontend/components/SelectedPanel.css`.
- **Точная спецификация:**
  - Props: `{ selected, onClose }`.
  - `<div className={selected ? 'selected-panel' : 'selected-panel hidden'}>`: `.selected-eyebrow` (`SELECTED TERRITORY`), `.selected-row` с `.tooltip-code`, `.selected-name`, `.selected-details` (`${selected.region} · Capital: ${selected.capital}`), и кнопкой `.icon-close` (`×`, `title="Close"`, `onClick={onClose}`).
  - Позиция desktop: `position: fixed; bottom: 96px; left: 24px; min-width: 260px; max-width: 320px; z-index: 18;`.
- **Ворота Lead:** клик по стране открывает панель, клик по `×` снимает выделение и скрывает панель.

#### Wave 3 Prompt — #8 Svet (`feat/svet-controls`, после Karen)
- **Разрешённые файлы:** `frontend/components/ControlDock.jsx`, `frontend/components/ControlDock.css`, `frontend/lib/useAtlasHotkeys.js`.
- **Точная спецификация:**
  1. `ControlDock({ hidden, onZoomIn, onZoomOut, onReset, onReturnGateway })`:
     - `<nav className={hidden ? 'hud-controls hud-hidden' : 'hud-controls'} aria-label="Atlas controls">` с кнопками:
       - `Zoom in` (`.ctrl-btn.primary`, `title="Zoom in (+)"`, иконка лупы с `+`)
       - `Zoom out` (`.ctrl-btn`, `title="Zoom out (-)"`, иконка лупы с `-`)
       - `Whole world` (`.ctrl-btn`, `title="Fit the whole world (R)"`, иконка сброса)
       - `.ctrl-divider`
       - `Gateway` (`.ctrl-btn.galaxy-btn`, `title="Return to the Atlas gateway (G)"`, иконка портала)
     - `<div className={hidden ? 'gesture-tip hud-hidden' : 'gesture-tip'}>Drag to pan · Scroll to zoom · Click a country · Double-click to frame it</div>`.
  2. `useAtlasHotkeys({ phaseRef, onOpenGateway, onReturnGateway, onClearSelection, onBlurSearch, onZoomIn, onZoomOut, onReset })`:
     - Если фокус в `HTMLInputElement` или `HTMLTextAreaElement`: обрабатывать только `Escape` (`blur()` + `onBlurSearch()`).
     - В фазе `'gateway'`: `Enter` или `g`/`G` → `onOpenGateway()`.
     - В фазе `'atlas'`: `g`/`G` → `onReturnGateway()`, `Escape` → `onClearSelection()`, `+`/`=` → `onZoomIn()`, `-`/`_` → `onZoomOut()`, `r`/`R` → `onReset()`.
- **Ворота Lead:** все 4 кнопки и все 6 горячих клавиш работают, ввод в строку поиска не срабатывает как хоткей `G`/`R`.

#### Wave 3 Prompt — #4 Hayk (`feat/hayk-gateway`, после Svet)
- **Разрешённые файлы:** `frontend/components/AtlasApp.jsx`, `frontend/app/responsive.css`.
- **Точная спецификация:**
  1. `AtlasApp.jsx`: подключает `TopHud`, `CountryTooltip`, `SelectedPanel`, `ControlDock`, `searchCountries`, `useAtlasHotkeys`. Добавляет `query`, `searchOpen`, `matches = useMemo(...)`, `chooseCountry(country)` (ставит `query`, закрывает dropdown, вызывает `atlasRef.current?.select(country, true)`). В `returnToGateway()` очищает `hover`, `selected`, `query`, `searchOpen`, `coords = '2D Atlas'`.
  2. `frontend/app/responsive.css`: точный блок `@media (max-width: 780px)` (уменьшение `.gateway-stage` до `min(78vw, 420px)`, перенос `.search` на `order: 3; width: 100%;`, скрытие `.status-pills` и `.gesture-tip`, перенос `.selected-panel` на `top: 128px; left: 12px; right: 12px; bottom: auto;`, компактные `.hud-controls` и `.ctrl-btn`), а также `@media (prefers-reduced-motion: reduce)` отключающий вращение колец и пульсацию точки.
- **Ворота Lead:** desktop 1440px и mobile 390px без горизонтального скролла и наложений; все взаимодействия и хоткеи живые.

#### Wave 3 Prompt — #2 Suro (`feat/suro-platform`, после Hayk)
- **Разрешённые файлы:** `docker-compose.yml`, `nginx/nginx.conf`, `frontend/app/globals.css` (импорты модульных CSS, если не подключены в компонентах).
- **Точная спецификация:**
  1. `docker-compose.yml`: сервисы `backend` (`build: ./backend`), `frontend` (`build: ./frontend`), `nginx` (`image: nginx:1.27-alpine`, `ports: ["8080:80"]`, volume `./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro`, `depends_on: [backend, frontend]`).
  2. `nginx/nginx.conf`: `gzip on`, `gzip_types application/json text/css application/javascript;`, заголовки безопасности `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `location /api/` → `http://backend:8000`, `location /` → `http://frontend:3000`.
  3. Финальная проверка, что `frontend/app/responsive.css` и все стили подключены, `npm run build` и `python manage.py test` полностью зелёные.
- **Ворота Lead (финальное закрытие проекта ATLAS):**
  - `cd backend && python manage.py check && python manage.py test -v 2` — 100% зелёный;
  - `cd frontend && npm run build` — 100% зелёный без ошибок;
  - `docker compose config` — валиден (при наличии Docker: `docker compose up --build -d` и проверка `http://localhost:8080/` + `http://localhost:8080/api/health/`);
  - Проверены сценарии: Gateway → Open → Pan/Zoom → Search "Armenia" → Hover Tooltip → Click & Double-Click → Selected Panel Close → Hotkeys (`+`, `-`, `R`, `Esc`, `G`) → Mobile 390px;
  - Весь чеклист [SECURITY.md](../../SECURITY.md) выполнен.
