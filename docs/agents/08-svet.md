# AI Agent Prompt — Wave 1 — #8 Svet (`infra`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **8** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **8**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **8**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#8 Svet**, зона **`infra`**, ветка **`feat/svet-controls`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **#4 Hayk** (до #7 Karen). Дождись, пока Hayk окажется в `dev`, и влей свежий `dev` в свою ветку.
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/svet-controls
```
*(Если ветка уже существует: `git checkout feat/svet-controls && git merge dev`.)*

### 3. Карта репозитория (что уже лежит в `dev`)

- В `dev` уже работает весь backend Django 5 (`backend/requirements.txt`, `backend/config/wsgi.py`, `backend/config/settings.py`, `backend/api/*`, `backend/data/countries.json`).
- В `requirements.txt` уже установлен `gunicorn==23.0.0`.
- Контракт волны: [task-wave1.md](../../task-wave1.md). Политика безопасности: [SECURITY.md](../../SECURITY.md).

### 4. Границы файлов (строго!)

**МОЖНО создавать/изменять ТОЛЬКО эти 4 файла:**
1. `backend/Dockerfile`
2. `backend/.dockerignore`
3. `nginx/nginx.conf`
4. `docker-compose.yml`

**НЕЛЬЗЯ:**
- Редактировать любые Python-файлы в `backend/api/` или `backend/config/`, `requirements.txt`, `countries.json`, `tests.py`.
- Добавлять несуществующий в Wave 1 сервис `frontend` в `docker-compose.yml` (иначе `docker compose up` в День 1 упадёт из-за отсутствующей папки `./frontend`!).
- Публиковать порт `8000` наружу в `docker-compose.yml` (наружу по [SECURITY.md](../../SECURITY.md) публикуется только Nginx `8080:80`).

### 5. Подробная пошаговая техническая спецификация

#### Файл 1: `backend/.dockerignore`
Исключить мусор и секреты из Docker-контекста (требование [SECURITY.md](../../SECURITY.md)):
```dockerignore
__pycache__
*.pyc
*.pyo
db.sqlite3
.env
.env.*
venv
.venv
```

#### Файл 2: `backend/Dockerfile`
```dockerfile
FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2"]
```

#### Файл 3: `nginx/nginx.conf`
Настроить reverse proxy на `backend:8000` с gzip и **обязательными заголовками безопасности** из [SECURITY.md](../../SECURITY.md):
```nginx
server {
    listen 80;
    server_name _;

    server_tokens off;

    gzip on;
    gzip_types application/json text/css application/javascript;

    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        default_type application/json;
        return 200 '{"service":"atlas-gateway","api":"/api/health/"}';
    }
}
```
*(Обрати внимание: `location /` временно отдаёт чистый JSON-ответ, чтобы в День 1 контейнер Nginx сразу запускался и отвечал без 502!)*

#### Файл 4: `docker-compose.yml`
```yaml
services:
  backend:
    build: ./backend
    environment:
      DJANGO_DEBUG: "False"
      DJANGO_ALLOWED_HOSTS: "*"
    restart: unless-stopped

  nginx:
    image: nginx:1.27-alpine
    ports:
      - "8080:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - backend
    restart: unless-stopped
```

### 6. Требования безопасности ([SECURITY.md](../../SECURITY.md))

- `.env` и `db.sqlite3` исключены в `backend/.dockerignore`.
- `DJANGO_DEBUG: "False"` задан явно, реальные секреты в `docker-compose.yml` не записаны.
- Наружу открыт **только** порт `8080:80` (порт backend `8000` наружу не проброшен).
- В `nginx/nginx.conf` есть `server_tokens off;` и все 3 заголовка: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`.

### 7. Команды самопроверки перед PR

```bash
# Если установлен Docker:
docker compose config

# Проверка файлов и заголовков безопасности:
python -c "from pathlib import Path; n = Path('nginx/nginx.conf').read_text(encoding='utf-8'); assert 'gzip on;' in n; assert 'X-Content-Type-Options' in n; assert 'X-Frame-Options' in n; assert 'Referrer-Policy' in n; assert 'proxy_pass http://backend:8000;' in n; c = Path('docker-compose.yml').read_text(encoding='utf-8'); assert '8080:80' in c and '8000:8000' not in c; d = Path('backend/.dockerignore').read_text(encoding='utf-8'); assert '.env' in d and 'db.sqlite3' in d; print('ALL SVET CHECKS PASSED')"

git status
git diff --name-only origin/dev...HEAD
```

### 8. Definition of Done (Ворота Lead)

Lead не мержит PR, пока не выполнено всё:
- Все 4 файла созданы и синтаксически валидны (`docker compose config` без ошибок).
- В `nginx/nginx.conf` включены `gzip on`, `server_tokens off`, все 3 security headers и проксирование `/api/` → `backend:8000`.
- В `docker-compose.yml` наружу открыт только `8080:80` и нет сломанной ссылки на несуществующий сервис.
- В `git diff` ровно 4 файла, Python-файлы не тронуты.

---

## English (AI Agent Prompt)

You are the AI agent for student **#8 Svet**, zone **`infra`**, branch **`feat/svet-controls`**, **Wave 1 (Day 1)**. Wait until **#4 Hayk** is merged into `dev`, merge fresh `dev`, and open PR with `base: dev`. Never push `main`.

- **Allowed files ONLY:** `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf`, `docker-compose.yml`.
- **Forbidden:** editing any Python file, `requirements.txt`, `countries.json`, or `tests.py`; exposing port `8000` externally; referencing a non-existent `frontend` folder in Wave 1.
- **Specifications:**
  1. `backend/.dockerignore` excludes `__pycache__`, `*.pyc`, `db.sqlite3`, `.env`, `.env.*`, `venv`, `.venv`.
  2. `backend/Dockerfile` uses `python:3.12-slim`, installs `requirements.txt`, exposes `8000`, runs `gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 2`.
  3. `nginx/nginx.conf` enables `server_tokens off`, `gzip on`, sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, proxies `/api/` to `http://backend:8000`, and serves a clean JSON stub on `/` for Day 1.
  4. `docker-compose.yml` runs `backend` (`DJANGO_DEBUG: "False"`) and `nginx` (`nginx:1.27-alpine`, exposing only `8080:80`).
- **Done when:** `docker compose config` validates cleanly, all 3 security headers are set, only `8080:80` is exposed, and [SECURITY.md](../../SECURITY.md) passes.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#8 Svet**-ի AI գործակալն ես, գոտին՝ **`infra`**, ճյուղը՝ **`feat/svet-controls`**, **Wave 1 (Օր 1)**։ Սպասիր **#4 Hayk**-ի merge-ին `dev`, ձուլիր թարմ `dev`-ը և բացիր PR `base: dev`։

- **Թույլատրված ֆայլեր (ՄԻԱՅՆ 4 ֆայլ).** `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf`, `docker-compose.yml`։
- **Արգելված է.** փոխել Python ֆայլեր, `countries.json` կամ `8000` պորտը բացել դրսից։
- **Պահանջներ.** `backend/.dockerignore`-ում բացառել `.env`-ն ու `db.sqlite3`-ը, `backend/Dockerfile`-ը գործարկի `gunicorn`, `nginx/nginx.conf`-ում ավելացնել `gzip on`, `server_tokens off`, 3 անվտանգության header-ները և `/api/` պրոքսին `backend:8000`, իսկ `docker-compose.yml`-ում բացել միայն `8080:80`։
- **Ավարտված է, երբ** `docker compose config`-ը անցնում է, բոլոր ստուգումները կանաչ են և diff-ում միայն քո 4 ֆայլն է։
