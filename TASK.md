# ATLAS — Wave 1 (Backend JSON API)

**RU** · **EN** · **HY**

## Русский

**Подробно:** [task-wave1.md](task-wave1.md)  
**Git:** [CONTRIBUTING.md](CONTRIBUTING.md)  
**Безопасность:** [SECURITY.md](SECURITY.md)  
**Доска Lead:** [docs/zones/lead/README.md](docs/zones/lead/README.md)

Текущая работа — **Wave 1 (День 1)**: модульный JSON-API на Django 5 поверх `backend/data/countries.json` (241 территория, без БД), упаковка Docker/Nginx и полный набор офлайн-тестов. Один кусок на ученика. В `main` не пушить. PR только в `dev`.

| # | Имя | Ветка | Зона | Агент |
|---|-----|--------|------|--------|
| 1 | Lead | `feat/lead` | Доска merge Wave 1, ревью ворот, смоук (код фич не пишет) | [01-lead.md](docs/agents/01-lead.md) |
| 2 | Suro | `feat/suro-platform` | Каркас Django: `settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`, заглушки вью | [02-suro.md](docs/agents/02-suro.md) |
| 3 | Artush | `feat/artush-data` | Кеш-загрузчик `data_loader.py` и валидация `validators.py` | [03-artush.md](docs/agents/03-artush.md) |
| 4 | Hayk | `feat/hayk-gateway` | `GET /api/health/` и `GET /api/countries/<identifier>/` | [04-hayk.md](docs/agents/04-hayk.md) |
| 5 | Mariam | `feat/mariam-search` | `search.py` и `GET /api/countries/` (`?q=`, `?region=`, `?slim=1`) | [05-mariam.md](docs/agents/05-mariam.md) |
| 6 | Daniel | `feat/daniel-regions` | `regions.py` и `GET /api/regions/` (сводка по 35 регионам) | [06-daniel.md](docs/agents/06-daniel.md) |
| 7 | Karen | `feat/karen-canvas` | Полный набор офлайн-тестов `backend/api/tests.py` | [07-karen.md](docs/agents/07-karen.md) |
| 8 | Svet | `feat/svet-controls` | `backend/Dockerfile`, `nginx/nginx.conf` (security headers), `docker-compose.yml` | [08-svet.md](docs/agents/08-svet.md) |

Очередь merge: **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**.

---

## English

**Detail:** [task-wave1.md](task-wave1.md). **Git:** [CONTRIBUTING.md](CONTRIBUTING.md). **Security:** [SECURITY.md](SECURITY.md). **Lead board:** [docs/zones/lead/README.md](docs/zones/lead/README.md).

Current work — **Wave 1 (Day 1)**: modular Django 5 JSON API on top of `backend/data/countries.json` (241 territories, no DB models), Docker/Nginx packaging, and a full offline Django test suite. One zone per student. Do not push `main`. PRs into `dev` only.

| # | Name | Branch | Zone | Agent |
|---|------|--------|------|--------|
| 1 | Lead | `feat/lead` | Wave 1 merge board, gate review, smoke checks (no feature code) | [01-lead.md](docs/agents/01-lead.md) |
| 2 | Suro | `feat/suro-platform` | Django core: `settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`, view stubs | [02-suro.md](docs/agents/02-suro.md) |
| 3 | Artush | `feat/artush-data` | Cached `data_loader.py` and query `validators.py` | [03-artush.md](docs/agents/03-artush.md) |
| 4 | Hayk | `feat/hayk-gateway` | `GET /api/health/` and `GET /api/countries/<identifier>/` | [04-hayk.md](docs/agents/04-hayk.md) |
| 5 | Mariam | `feat/mariam-search` | `search.py` and `GET /api/countries/` (`?q=`, `?region=`, `?slim=1`) | [05-mariam.md](docs/agents/05-mariam.md) |
| 6 | Daniel | `feat/daniel-regions` | `regions.py` and `GET /api/regions/` (35-region summary) | [06-daniel.md](docs/agents/06-daniel.md) |
| 7 | Karen | `feat/karen-canvas` | Full offline test suite `backend/api/tests.py` | [07-karen.md](docs/agents/07-karen.md) |
| 8 | Svet | `feat/svet-controls` | `backend/Dockerfile`, `nginx/nginx.conf` (security headers), `docker-compose.yml` | [08-svet.md](docs/agents/08-svet.md) |

Merge queue: **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**.

---

## Հայերեն

**Մանրամասն՝** [task-wave1.md](task-wave1.md)։ **Git՝** [CONTRIBUTING.md](CONTRIBUTING.md)։ **Անվտանգություն՝** [SECURITY.md](SECURITY.md)։ **Lead-ի տախտակ՝** [docs/zones/lead/README.md](docs/zones/lead/README.md)։

Ընթացիկ աշխատանքը **Wave 1 (Օր 1)** է՝ մոդուլային Django 5 JSON API `backend/data/countries.json`-ի վրա (241 տարածք, առանց ԲԴ մոդելների), Docker/Nginx փաթեթավորում և ամբողջական օֆլայն թեստեր։ Մեկ գոտի՝ մեկ աշակերտի։ `main` չpush անել։ PR-ը միայն `dev`։

| # | Անուն | Ճյուղ | Գոտի | Գործակալ |
|---|------|--------|------|-----------|
| 1 | Lead | `feat/lead` | Wave 1-ի տախտակ, դռների ստուգում, սմոուք (ֆիչեր չի գրում) | [01-lead.md](docs/agents/01-lead.md) |
| 2 | Suro | `feat/suro-platform` | Django հիմք՝ `settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`, stub-եր | [02-suro.md](docs/agents/02-suro.md) |
| 3 | Artush | `feat/artush-data` | Քեշ-բեռնիչ `data_loader.py` և վալիդատոր `validators.py` | [03-artush.md](docs/agents/03-artush.md) |
| 4 | Hayk | `feat/hayk-gateway` | `GET /api/health/` և `GET /api/countries/<identifier>/` | [04-hayk.md](docs/agents/04-hayk.md) |
| 5 | Mariam | `feat/mariam-search` | `search.py` և `GET /api/countries/` (`?q=`, `?region=`, `?slim=1`) | [05-mariam.md](docs/agents/05-mariam.md) |
| 6 | Daniel | `feat/daniel-regions` | `regions.py` և `GET /api/regions/` (35 տարածաշրջան) | [06-daniel.md](docs/agents/06-daniel.md) |
| 7 | Karen | `feat/karen-canvas` | Օֆլայն թեստերի փաթեթ `backend/api/tests.py` | [07-karen.md](docs/agents/07-karen.md) |
| 8 | Svet | `feat/svet-controls` | `backend/Dockerfile`, `nginx/nginx.conf` (security headers), `docker-compose.yml` | [08-svet.md](docs/agents/08-svet.md) |

Merge-ի հերթը՝ **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**։
