# AI Agent Prompt — #2 Suro (`feat/suro-platform`)

> **RU:** Отдай этот файл агенту целиком. Ученик **#2 Suro**. Активная волна — **Wave 3 (Deploy)**. Backend API не переписывать.  
> **EN:** Hand this whole file to the agent. Student **#2**. Active wave: **Wave 3 deploy**. Do not rewrite the backend API.  
> **HY:** Ֆայլը տուր գործակալին ամբողջությամբ։ Աշակերտ **#2**։ Ակտիվը **Wave 3 deploy**-ն է։ Backend API-ն չվերագրել։

**Контракт:** [task-wave3.md](../../task-wave3.md) · **Frontend (закрыт):** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md) · **Git:** [CONTRIBUTING.md](../../CONTRIBUTING.md) · **Безопасность:** [SECURITY.md](../../SECURITY.md)

Wave 1 (Django) и Wave 2 (Next.js каркас) **закрыты и уже в `dev`**. Повторно их не делать.

---

## Русский

### Роль

- **Ветка:** `feat/suro-platform` · **PR base:** `dev` · в `main` не пушить · `--force` запрещён.
- **Очередь Wave 3:** `Lead → Suro → Karen → Lead (закрытие)`. Ты **первый** после Lead.
- Новых фич UI нет. Только production Docker Compose + Nginx на порту **8080**.

```bash
git checkout dev
git pull origin dev
git checkout feat/suro-platform
git merge origin/dev
```

### Wave 3 — prod infra

**Можно менять только:**

1. `docker-compose.yml`
2. `nginx/nginx.conf`
3. `frontend/app/globals.css` — только если модульные CSS HUD не подключены в компонентах

**Нельзя:** `backend/` Python, `countries.json`, карта, Gateway, HUD-логика, `AtlasApp.jsx`.

#### `docker-compose.yml`

Сервисы:

- `backend`: `build: ./backend`
- `frontend`: `build: ./frontend`, `BACKEND_URL=http://backend:8000`
- `nginx`: `image: nginx:1.27-alpine`, `ports: ["8080:80"]`, volume `./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro`, `depends_on: [backend, frontend]`

Наружу публикуется **только** `8080:80`. Порты backend/frontend наружу не открывать.

#### `nginx/nginx.conf`

- `gzip on`
- `gzip_types application/json text/css application/javascript;`
- заголовки: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`
- `location /api/` → `http://backend:8000`
- `location /` → `http://frontend:3000`

JSON-заглушка Wave 1 на `/` больше не нужна: корень отдаёт UI.

### Ворота

```bash
docker compose config
cd frontend && npm run build
cd backend && python manage.py test
```

При наличии Docker: `docker compose up --build -d`, затем `http://localhost:8080/` (UI) и `http://localhost:8080/api/health/` (`241` territories).

Коммит: `feat(platform): proxy frontend and api through nginx on 8080`.

PR: **base `dev`**.

---

## English

You are **#2 Suro**, branch `feat/suro-platform`, PR base `dev`. Wave 1 and Wave 2 are done. **Wave 3 now:** production Compose + Nginx on port 8080.

Allowed files: `docker-compose.yml` (`backend`, `frontend`, `nginx` with only `8080:80` published), `nginx/nginx.conf` (`/api/` → `backend:8000`, `/` → `frontend:3000`, gzip and the three security headers), and `frontend/app/globals.css` only if HUD CSS is not already imported by components.

Do not rewrite the API or the map. Gate: `docker compose config`, `npm run build`, `python manage.py test`. Smoke: `http://localhost:8080/` and `/api/health/`.

---

## Հայերեն

Դու **#2 Suro**-ն ես, ճյուղը՝ `feat/suro-platform`, PR-ի base-ը՝ `dev`։ Wave 1-ը և Wave 2-ը փակ են։

**Wave 3.** Միայն `docker-compose.yml` և `nginx/nginx.conf`. `/api/` → backend, `/` → frontend, դրսից միայն `8080:80`։ UI-ն ու քարտեզը չփոխել։

---

## Архив — Wave 2 (закрыта)

Фаза A: каркас Next.js (`package.json`, `layout`, `api.js`, Dockerfile фронта). Спека: [task-wave2.md](../../task-wave2.md).
