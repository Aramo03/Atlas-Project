# AI Agent Prompt — #2 Suro (`feat/suro-platform`)

> **RU:** Отдай этот файл агенту целиком. Ученик **#2 Suro**. Активная волна — **Wave 2 (весь Frontend)**. Backend уже в `dev`, его не трогать.  
> **EN:** Hand this whole file to the agent. Student **#2**. Active wave: **Wave 2 frontend**. Do not edit the backend.  
> **HY:** Ֆայլը տուր գործակալին ամբողջությամբ։ Աշակերտ **#2**։ Ակտիվը **Wave 2 frontend**-ն է։ Backend-ը չփոխել։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md) · **Git:** [CONTRIBUTING.md](../../CONTRIBUTING.md) · **Безопасность:** [SECURITY.md](../../SECURITY.md)

Wave 1 (Django) **закрыта и уже в `dev`**. Повторно её не делать.

---

## Русский

### Роль

- **Ветка:** `feat/suro-platform` · **PR base:** `dev` · в `main` не пушить · `--force` запрещён.
- **Очередь фазы A:** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`. Ты **первый** после Lead.
- **Фаза B у тебя нет.** Поиск, карта, Gateway и HUD — чужие файлы.
- **Wave 3 (deploy)** начинай **только после** сообщения Lead, что Wave 2 закрыта. Спека внизу, раньше её не коммить.

```bash
git checkout dev
git pull origin dev
git checkout feat/suro-platform
git merge origin/dev
```

Один PR = одна фаза. Сначала только фаза A.

### Фаза A — каркас Next.js 15 / React 19

**Можно создать только:**

1. `frontend/package.json`
2. `frontend/next.config.js`
3. `frontend/app/layout.jsx`
4. `frontend/app/page.jsx`
5. `frontend/app/globals.css`
6. `frontend/lib/api.js`
7. `frontend/Dockerfile`
8. `frontend/.dockerignore`
9. Пустая заглушка `frontend/components/AtlasApp.jsx` — чтобы `page.jsx` больше никто не менял.

**Нельзя:** `backend/`, `nginx/`, `docker-compose.yml`, `atlasMap.js`, `atlasRenderer.js`, `geoUtils.js`, `GatewayOverlay.jsx`, логика внутри `AtlasApp` (только `return null`).

#### 1. `frontend/package.json`

```json
{
  "name": "atlas-web",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "d3-geo": "^3.1.1",
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
```

Другие пакеты не добавлять.

#### 2. `frontend/next.config.js`

- `reactStrictMode: false`
- `async rewrites()`: `/api/:path*` → `` `${process.env.BACKEND_URL || 'http://127.0.0.1:8000'}/api/:path*` ``

#### 3. `frontend/app/layout.jsx`

- импорт `./globals.css`
- `export const metadata = { title: 'ATLAS — 2D World Atlas' }`
- `<html lang="en">`
- в `<head>`: `preconnect` на `https://fonts.googleapis.com` и `https://fonts.gstatic.com` (`crossOrigin="anonymous"` у gstatic)
- Google Fonts stylesheet: **Inter** `300;400;500;600;700` и **Space Grotesk** `400;500;600;700`
- `{children}` внутри `<body>`

#### 4. `frontend/app/page.jsx` и заглушка AtlasApp

`page.jsx`:

```jsx
'use client';

import AtlasApp from '../components/AtlasApp';

export default function Page() {
  return <AtlasApp />;
}
```

`frontend/components/AtlasApp.jsx`:

```jsx
'use client';

export default function AtlasApp() {
  return null;
}
```

Mariam заменит тело `AtlasApp`. Ты этот файл после своего PR больше не трогаешь.

#### 5. `frontend/app/globals.css`

Токены:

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

Обязательные правила:

- reset: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }`
- `html, body`: `width/height: 100%`, `overflow: hidden`, `background: var(--bg-space)`, `color: var(--text-primary)`, `font-family: 'Inter', system-ui, sans-serif`, `user-select: none`
- `#app`: `position: relative; width: 100%; height: 100%; overflow: hidden`
- `#scene-canvas`: `display: block; width: 100%; height: 100%; cursor: default; touch-action: none; transition: filter 0.8s ease`
- `#app.is-gateway #scene-canvas { filter: saturate(0.82) brightness(0.76); }`
- `#app.is-atlas #scene-canvas, #app:not(.is-gateway) #scene-canvas { cursor: grab; }`
- `#scene-canvas.is-dragging { cursor: grabbing; }`
- `#scene-canvas.is-country { cursor: pointer; }`
- `.hud-hidden, .hud-hidden * { pointer-events: none !important; }`
- `.hud-hidden { opacity: 0 !important; transform: translateY(10px); }`

#### 6. `frontend/lib/api.js`

Экспорт `async function fetchCountries(signal)`:

1. `fetch('/api/countries', { signal })`
2. если `!response.ok` — `throw new Error('Countries API failed')`
3. `const countries = await response.json()`
4. вернуть массив, у каждой страны добавить

```js
feature: {
  type: 'Feature',
  geometry: country.geometry,
  properties: { name: country.name },
}
```

Не мутировать объекты так, чтобы пропал `geometry` у исходника: собирай новый объект `{ ...country, feature }`.

#### 7. Docker фронтенда

`frontend/Dockerfile`:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

`frontend/.dockerignore`: `node_modules` и `.next`.

### Безопасность

- нет `dangerouslySetInnerHTML`, `eval`, `innerHTML`, секретов, `NEXT_PUBLIC_` с ключами
- не коммитить `node_modules`, `.next`, `.env`

### Самопроверка

```bash
cd frontend
npm install
npm run build
git diff --name-only origin/dev...HEAD
```

В diff только 9 файлов выше. `npm run build` зелёный.

### Wave 3 — deploy (НЕ сейчас)

Когда Lead закроет Wave 2, отдельный PR, только эти файлы:

- `docker-compose.yml`: сервисы `backend` (`build: ./backend`), `frontend` (`build: ./frontend`), `nginx` (`image: nginx:1.27-alpine`, `ports: ["8080:80"]`, volume `./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro`, `depends_on: [backend, frontend]`)
- `nginx/nginx.conf`: `gzip on`; `gzip_types application/json text/css application/javascript;`; заголовки `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`; `location /api/` → `http://backend:8000`; `location /` → `http://frontend:3000`
- при необходимости одна строка импорта в `frontend/app/globals.css`, если стили HUD не подключены

Ворота: `docker compose config` валиден, наружу только `8080:80`, `python manage.py test` и `npm run build` зелёные.

### Коммит

```bash
git add <только-твои-файлы>
git commit -m "feat(platform): scaffold Next.js atlas frontend"
git push -u origin HEAD
```

PR: **base `dev`**.

---

## English

You are **#2 Suro**, branch `feat/suro-platform`, PR base `dev`. Wave 1 is done. **Phase A now:** Next.js 15 / React 19 shell only.

Allowed files: `frontend/package.json` (`atlas-web`, scripts `dev`/`build`/`start`, deps `d3-geo@^3.1.1`, `next@^15.1.0`, `react@^19`, `react-dom@^19`), `next.config.js` (`reactStrictMode: false`, rewrite `/api/:path*` to `BACKEND_URL` or `http://127.0.0.1:8000`), `app/layout.jsx` (tokens fonts Inter + Space Grotesk, title `ATLAS — 2D World Atlas`), `app/page.jsx` rendering `AtlasApp`, stub `components/AtlasApp.jsx` that `return null`, `app/globals.css` (9 CSS tokens and the canvas/HUD rules in the Russian section), `lib/api.js` `fetchCountries(signal)` adding a GeoJSON `feature`, `Dockerfile` (`node:22-alpine`) and `.dockerignore`.

Do not touch `backend/`, nginx, compose, or map/HUD logic. Gate: `npm install && npm run build`. **Wave 3** (compose + nginx proxy to frontend and backend on port 8080) starts only after Lead closes Wave 2.

---

## Հայերեն

Դու **#2 Suro**-ն ես, ճյուղը՝ `feat/suro-platform`, PR-ի base-ը՝ `dev`։ Wave 1-ը փակ է։

**Ֆազա A.** Միայն Next.js կմախքը՝ 9 ֆայլ (`package.json`, `next.config.js`, `layout.jsx`, `page.jsx`, `globals.css`, `api.js`, `Dockerfile`, `.dockerignore`, դատարկ `AtlasApp.jsx`)։ `npm run build`-ը պետք է կանաչ լինի։ Backend, nginx, քարտեզ և HUD չգրել։

**Wave 3** (Docker Compose + Nginx `:8080`) սկսիր միայն այն ժամանակ, երբ Lead-ը փակի Wave 2-ը։
