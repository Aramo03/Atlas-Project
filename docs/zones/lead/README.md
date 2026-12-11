# 1 — Lead (Доска merge ATLAS)

**RU** · **EN** · **HY**

## Русский

**Номер ученика:** 1 · **Ветка:** `feat/lead`  
**Текущее задание:** [task-wave1.md](../../../task-wave1.md) · **Короткий список:** [TASK.md](../../../TASK.md) · **Безопасность:** [SECURITY.md](../../../SECURITY.md)  
**Агент Lead:** [docs/agents/01-lead.md](../../agents/01-lead.md) (отдать агенту целиком).

Lead не пишет код фич за учеников. Вся работа Lead — проверять PR по воротам, соблюдать очередь merge, контролировать чеклист [SECURITY.md](../../../SECURITY.md), обновлять колонку «Статус» и открывать следующую волну только после полного закрытия текущей.

---

## Доска merge — Wave 1 (День 1 · Backend JSON API)

Колонка `#` — номер участника (совпадает с `TASK.md` и `docs/agents/`). Колонка «После кого» — кто уже должен быть в `dev`, прежде чем мержить эту строку. Номер PR не ставить до реального merge.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | в ревью |
| 2 | Suro | `feat/suro-platform` | platform | Lead | — | не начато |
| 3 | Artush | `feat/artush-data` | data | Suro | — | не начато |
| 5 | Mariam | `feat/mariam-search` | countries-search | Artush | — | не начато |
| 6 | Daniel | `feat/daniel-regions` | regions | Mariam | — | не начато |
| 4 | Hayk | `feat/hayk-gateway` | detail-health | Daniel | — | не начато |
| 8 | Svet | `feat/svet-controls` | infra | Hayk | — | не начато |
| 7 | Karen | `feat/karen-canvas` | backend-tests | Svet | — | не начато |

Очередь именами: **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**.

Допустимые значения колонки «Статус»:
- `не начато` — PR этой волны ещё не открыт
- `в ревью` — PR открыт в `dev`, ворота проверяются
- `в dev` — смержено в `dev` после того, как участник из «После кого» уже в `dev`

### Ворота merge (Wave 1)

Один PR = одна зона, `base = dev`. Перед каждым merge проверить чеклист [SECURITY.md](../../../SECURITY.md):

- **Suro (#2):** `python manage.py check` проходит; `DEBUG` по умолчанию `False`; секреты не захардкожены; в `api/urls.py` подключены все 4 эндпоинта (со слешем и без) на 4 отдельные заглушки `views_*.py`; `countries.json` не изменён.
- **Artush (#3):** `data_loader.py` кеширует сырые байты и 241 словарь; `find_country("051")` и `find_country("am")` возвращают Armenia (`Yerevan`); `validators.py` бросает `ValueError` на невалидный `slim` и строки длиннее 100 символов; чужие файлы не затронуты.
- **Mariam (#5):** `GET /api/countries` без параметров отдаёт сырые байты (241 запись); `?q=armenia` ставит Armenia первой; `?region=caucasus` фильтрует; `?slim=1` убирает `geometry`; плохой `slim` и длинный `q` → `400`; `POST` → `405`.
- **Daniel (#6):** `GET /api/regions/` возвращает `total_territories: 241`, `total_regions: 35`, алфавитный список с `region`, `count`, `sample_codes` (до 5 уникальных), сумма `count == 241`; `POST` → `405`.
- **Hayk (#4):** `GET /api/health/` отдаёт `{"status":"ok","service":"atlas-api","territories":241}`; `GET /api/countries/051/` и `/api/countries/AM/` возвращают Armenia; `?slim=1` работает; неизвестный id → `404`; `POST` → `405`.
- **Svet (#8):** есть `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf` (gzip + `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` + `/api/` → `backend:8000`) и `docker-compose.yml` (наружу только `8080:80`); Python-файлы не тронуты.
- **Karen (#7):** `backend/api/tests.py` содержит полный офлайн-прогон (200/400/404/405, 241 территория, `AM`, `051`, `Yerevan`, `Caucasus`, `slim=1`, `regions`, `DEBUG=False`); `python manage.py test` зелёный целиком; чужие файлы не изменены.

### Чеклист закрытия Wave 1 (отмечать только после merge #7 Karen)

- [ ] Все 7 PR учеников смержены в `dev` в правильном порядке
- [ ] `cd backend && python manage.py check` — 0 ошибок
- [ ] `cd backend && python manage.py test` — все тесты зелёные без сети
- [ ] `GET /api/health/`, `/api/countries/`, `/api/countries/AM/`, `/api/regions/` проверены вручную
- [ ] `docker compose config` проходит без ошибок
- [ ] Чеклист [SECURITY.md](../../../SECURITY.md) пройден (нет `.env`, нет `db.sqlite3`, `DEBUG=False`)

---

## English

Student **1**, branch `feat/lead`. Do not write feature code for students. Merge PRs strictly in queue order into `dev` after checking each student's gates in [task-wave1.md](../../../task-wave1.md) and [SECURITY.md](../../../SECURITY.md).

### Wave 1 Board (Day 1 · Backend JSON API)

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | in review |
| 2 | Suro | `feat/suro-platform` | platform | Lead | — | not started |
| 3 | Artush | `feat/artush-data` | data | Suro | — | not started |
| 5 | Mariam | `feat/mariam-search` | countries-search | Artush | — | not started |
| 6 | Daniel | `feat/daniel-regions` | regions | Mariam | — | not started |
| 4 | Hayk | `feat/hayk-gateway` | detail-health | Daniel | — | not started |
| 8 | Svet | `feat/svet-controls` | infra | Hayk | — | not started |
| 7 | Karen | `feat/karen-canvas` | backend-tests | Svet | — | not started |

Queue: **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**.

Status values: `not started`, `in review`, `in dev`. Do not close Wave 1 until all 7 student PRs are in `dev`, `python manage.py check` and `python manage.py test` are green, `docker compose config` passes, and [SECURITY.md](../../../SECURITY.md) is satisfied.

---

## Հայերեն

Աշակերտ **1**, ճյուղը՝ `feat/lead`։ Աշակերտների փոխարեն ֆիչերի կոդ չգրել։ PR-ները merge անել `dev` խիստ հերթով՝ ստուգելով [task-wave1.md](../../../task-wave1.md)-ի դռները և [SECURITY.md](../../../SECURITY.md)-ի պահանջները։

### Wave 1-ի տախտակ (Օր 1 · Backend JSON API)

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | — | գրախոսության մեջ |
| 2 | Suro | `feat/suro-platform` | platform | Lead | — | չսկսված |
| 3 | Artush | `feat/artush-data` | data | Suro | — | չսկսված |
| 5 | Mariam | `feat/mariam-search` | countries-search | Artush | — | չսկսված |
| 6 | Daniel | `feat/daniel-regions` | regions | Mariam | — | չսկսված |
| 4 | Hayk | `feat/hayk-gateway` | detail-health | Daniel | — | չսկսված |
| 8 | Svet | `feat/svet-controls` | infra | Hayk | — | չսկսված |
| 7 | Karen | `feat/karen-canvas` | backend-tests | Svet | — | չսկսված |

Հերթը՝ **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**։

Կարգավիճակի արժեքներ՝ `չսկսված`, `գրախոսության մեջ`, `dev-ում`։ Wave 1-ը չփակել, քանի դեռ բոլոր 7 PR-ները `dev`-ում չեն, `manage.py check`-ը և `manage.py test`-ը կանաչ չեն, և [SECURITY.md](../../../SECURITY.md)-ը ստուգված չէ։
