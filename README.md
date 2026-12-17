# ATLAS — 2D World Atlas (учебный командный проект)

**RU** · **EN** · **HY**

## Русский

Командный проект **ATLAS** — интерактивный 2D-атлас мира на основе данных Natural Earth (241 территория). Проект собирается по волнам строго через ветки `feat/...` и Pull Request в `dev`.

**Текущая активная волна:** Wave 2 (весь Frontend — Next.js, карта, Gateway, HUD).  
**Wave 1 (Backend)** закрыта в `dev`. **Wave 3** — deploy на `:8080` и мелкие правки ([task-wave3.md](task-wave3.md)).  
Разбор ошибок Wave 1: [docs/fix.md](docs/fix.md).

### С чего начать

1. [CONTRIBUTING.md](CONTRIBUTING.md) — правила Git: в `main` не пушить, работа только в своей ветке, PR только в `dev`.
2. [SECURITY.md](SECURITY.md) — правила безопасности кода, секретов, заголовков и проверки PR.
3. [TASK.md](TASK.md) — роли, ветки и очередь merge для **Wave 2**.
4. [task-wave2.md](task-wave2.md) — полный контракт Frontend (фазы A и B).
5. [docs/fix.md](docs/fix.md) — личные замечания Lead по Wave 1.
6. [task-wave1.md](task-wave1.md) — архив Backend (закрыта).
7. [docs/zones/lead/README.md](docs/zones/lead/README.md) — доска merge Lead и статусы PR.
8. `docs/agents/` — подробный промпт для AI-агента каждого участника (отдаётся агенту целиком).

### Стек (Wave 1)

| Слой | Технологии |
|------|------------|
| Backend | Python 3.12, Django 5.1.4, Gunicorn 23.0.0, статический датасет `backend/data/countries.json` (241 территория) |
| Infra | Docker, Docker Compose, Nginx 1.27 (gzip, reverse proxy, security headers) |
| Тесты | `django.test.TestCase` (офлайн, без внешней БД и сети) |

### Быстрый старт (Backend)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python manage.py check
python manage.py test
python manage.py runserver
```

После завершения Wave 1 будут доступны маршруты:

- `GET http://127.0.0.1:8000/api/health/`
- `GET http://127.0.0.1:8000/api/countries/` (а также `?q=`, `?region=`, `?slim=1`)
- `GET http://127.0.0.1:8000/api/countries/<identifier>/`
- `GET http://127.0.0.1:8000/api/regions/`

### Правила команды

- Один ученик = одна ветка = одна зона ответственности.
- Чужие файлы и `backend/data/countries.json` не изменять.
- PR всегда открывается с `base: dev` строго по очереди merge.
- В `main` никто из учеников не пушит.

---

## English

Team project **ATLAS** — an interactive 2D World Atlas powered by Natural Earth data (241 territories). The team builds the project in waves using personal `feat/...` branches and pull requests into `dev`.

**Current active wave:** Wave 2 (full Frontend). Wave 1 Backend is done on `dev`. Wave 3 = deploy + small fixes. See [docs/fix.md](docs/fix.md).

### Start here

1. [CONTRIBUTING.md](CONTRIBUTING.md) — Git workflow: never push `main`, work on your own branch, PRs into `dev` only.
2. [SECURITY.md](SECURITY.md) — security policy, secret hygiene, headers, and PR checklist.
3. [TASK.md](TASK.md) — Wave 1 team roster, branches, and merge queue.
4. [task-wave1.md](task-wave1.md) — full Wave 1 technical contract, file ownership, and merge gates.
5. [docs/zones/lead/README.md](docs/zones/lead/README.md) — Lead merge board and PR status tracking.
6. `docs/agents/` — detailed AI agent prompt for each participant (hand the file to your agent in full).

### Quick start (Backend)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python manage.py check
python manage.py test
python manage.py runserver
```

After Wave 1 closes, the following endpoints are live: `/api/health/`, `/api/countries/` (`?q=`, `?region=`, `?slim=1`), `/api/countries/<identifier>/`, and `/api/regions/`.

---

## Հայերեն

**ATLAS** թիմային նախագիծը ինտերակտիվ 2D աշխարհի ատլաս է՝ հիմնված Natural Earth տվյալների վրա (241 տարածք)։ Նախագիծը հավաքվում է ալիքներով՝ `feat/...` ճյուղերով և Pull Request-ներով դեպի `dev`։

**Ընթացիկ ակտիվ ալիքը՝** Wave 2 (ամբողջ Frontend)։ Wave 1 Backend-ը փակված է։ Wave 3՝ deploy։ [docs/fix.md](docs/fix.md)։

### Ինչից սկսել

1. [CONTRIBUTING.md](CONTRIBUTING.md) — Git կանոններ. `main` չpush անել, աշխատել միայն սեփական ճյուղում, PR-ը միայն `dev`։
2. [SECURITY.md](SECURITY.md) — անվտանգության կանոններ, գաղտնիքների հիգիենա և PR ստուգացանկ։
3. [TASK.md](TASK.md) — Wave 1-ի թիմի ցանկ, ճյուղեր և merge-ի հերթ։
4. [task-wave1.md](task-wave1.md) — Wave 1-ի ամբողջական տեխնիկական պայմանագիրը և դռները։
5. [docs/zones/lead/README.md](docs/zones/lead/README.md) — Lead-ի merge-ի տախտակը։
6. `docs/agents/` — յուրաքանչյուր մասնակցի AI գործակալի մանրամասն հրահանգը (ֆայլը տալ գործակալին ամբողջությամբ)։

### Արագ մեկնարկ (Backend)

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
python manage.py check
python manage.py test
python manage.py runserver
```

Wave 1-ի ավարտից հետո հասանելի են `/api/health/`, `/api/countries/` (`?q=`, `?region=`, `?slim=1`), `/api/countries/<identifier>/` և `/api/regions/` հասցեները։
