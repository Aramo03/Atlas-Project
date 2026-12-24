# ATLAS — 2D World Atlas (учебный командный проект)

**RU** · **EN** · **HY**

## Русский

Командный проект **ATLAS** — интерактивный 2D-атлас мира на основе данных Natural Earth (241 территория). Проект собирается по волнам строго через ветки `feat/...` и Pull Request в `dev`.

**Текущая активная волна:** Wave 3 (Deploy — Docker Compose, Nginx на `:8080`, финальный QA).  
**Wave 1 (Backend)** и **Wave 2 (весь Frontend)** закрыты в `dev`.  
Контракт deploy: [task-wave3.md](task-wave3.md). Разбор ошибок Wave 1: [docs/fix.md](docs/fix.md).

### С чего начать

1. [CONTRIBUTING.md](CONTRIBUTING.md) — правила Git: в `main` не пушить, работа только в своей ветке, PR только в `dev`.
2. [SECURITY.md](SECURITY.md) — правила безопасности кода, секретов, заголовков и проверки PR.
3. [TASK.md](TASK.md) — роли, ветки и очередь merge для **Wave 3**.
4. [task-wave3.md](task-wave3.md) — полный контракт Deploy.
5. [task-wave2.md](task-wave2.md) — архив Frontend (закрыта).
6. [docs/fix.md](docs/fix.md) — личные замечания Lead по Wave 1.
7. [task-wave1.md](task-wave1.md) — архив Backend (закрыта).
8. [docs/zones/lead/README.md](docs/zones/lead/README.md) — доска merge Lead и статусы PR.
9. `docs/agents/` — подробный промпт для AI-агента каждого участника (отдаётся агенту целиком).

### Стек

| Слой | Технологии |
|------|------------|
| Backend | Python 3.12, Django 5.1.4, Gunicorn 23.0.0, статический датасет `backend/data/countries.json` (241 территория) |
| Frontend | Next.js 15, React 19, Canvas 2D, `d3-geo` |
| Infra | Docker, Docker Compose, Nginx 1.27 (gzip, reverse proxy, security headers) |
| Тесты | `django.test.TestCase` (офлайн, без внешней БД и сети) |

### Быстрый старт (локально, Wave 2)

```bash
# Терминал 1
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python manage.py runserver

# Терминал 2
cd frontend
npm install
npm run dev
```

UI: `http://127.0.0.1:3000/` · API: `http://127.0.0.1:8000/api/health/`

### Production (Wave 3)

```bash
docker compose up --build -d
```

- UI: `http://localhost:8080/`
- API: `http://localhost:8080/api/health/` (`241` territories)

Наружу публикуется только Nginx (`8080:80`).

### Правила команды

- Один ученик = одна ветка = одна зона ответственности.
- Чужие файлы и `backend/data/countries.json` не изменять.
- PR всегда открывается с `base: dev` строго по очереди merge.
- В `main` никто из учеников не пушит.

---

## English

Team project **ATLAS** — an interactive 2D World Atlas powered by Natural Earth data (241 territories). The team builds the project in waves using personal `feat/...` branches and pull requests into `dev`.

**Current active wave:** Wave 3 (Deploy on port 8080). Wave 1 Backend and Wave 2 Frontend are closed on `dev`. See [task-wave3.md](task-wave3.md) and [docs/fix.md](docs/fix.md).

### Start here

1. [CONTRIBUTING.md](CONTRIBUTING.md) — Git workflow: never push `main`, work on your own branch, PRs into `dev` only.
2. [SECURITY.md](SECURITY.md) — security policy, secret hygiene, headers, and PR checklist.
3. [TASK.md](TASK.md) — Wave 3 team roster, branches, and merge queue.
4. [task-wave3.md](task-wave3.md) — full Wave 3 deploy contract.
5. [docs/zones/lead/README.md](docs/zones/lead/README.md) — Lead merge board and PR status tracking.
6. `docs/agents/` — detailed AI agent prompt for each participant (hand the file to your agent in full).

### Quick start

Local UI: backend `python manage.py runserver` and frontend `npm run dev` → `http://127.0.0.1:3000/`.  
Production: `docker compose up --build -d` → `http://localhost:8080/` and `http://localhost:8080/api/health/`.

---

## Հայերեն

**ATLAS** թիմային նախագիծը ինտերակտիվ 2D աշխարհի ատլաս է՝ հիմնված Natural Earth տվյալների վրա (241 տարածք)։ Նախագիծը հավաքվում է ալիքներով՝ `feat/...` ճյուղերով և Pull Request-ներով դեպի `dev`։

**Ընթացիկ ակտիվ ալիքը՝** Wave 3 (Deploy `:8080`)։ Wave 1 Backend-ը և Wave 2 Frontend-ը փակված են։ [task-wave3.md](task-wave3.md) · [docs/fix.md](docs/fix.md)։

### Ինչից սկսել

1. [CONTRIBUTING.md](CONTRIBUTING.md) — Git կանոններ. `main` չpush անել, աշխատել միայն սեփական ճյուղում, PR-ը միայն `dev`։
2. [SECURITY.md](SECURITY.md) — անվտանգության կանոններ, գաղտնիքների հիգիենա և PR ստուգացանկ։
3. [TASK.md](TASK.md) — Wave 3-ի թիմի ցանկ, ճյուղեր և merge-ի հերթ։
4. [task-wave3.md](task-wave3.md) — Wave 3-ի ամբողջական պայմանագիրը։
5. [docs/zones/lead/README.md](docs/zones/lead/README.md) — Lead-ի merge-ի տախտակը։
6. `docs/agents/` — յուրաքանչյուր մասնակցի AI գործակալի մանրամասն հրահանգը (ֆայլը տալ գործակալին ամբողջությամբ)։

Տեղային UI՝ `http://127.0.0.1:3000/`։ Production՝ `docker compose up --build -d` և `http://localhost:8080/`։
