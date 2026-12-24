# 1 — Lead (Доска merge ATLAS)

**RU** · **EN** · **HY**

## Русский

**Номер ученика:** 1 · **Ветка:** `feat/lead`  
**Текущее задание:** [task-wave3.md](../../../task-wave3.md) · **Frontend (закрыт):** [task-wave2.md](../../../task-wave2.md) · **Fix list:** [docs/fix.md](../../fix.md) · **Короткий список:** [TASK.md](../../../TASK.md) · **Безопасность:** [SECURITY.md](../../../SECURITY.md)  
**Агент Lead:** [docs/agents/01-lead.md](../../agents/01-lead.md) (отдать агенту целиком).

Lead не пишет код фич за учеников. Вся работа Lead — проверять PR по воротам, соблюдать очередь merge, контролировать чеклист [SECURITY.md](../../../SECURITY.md), обновлять колонку «Статус» и открывать следующую волну только после полного закрытия текущей.

---

## Доска merge — Wave 3 (Deploy · порт 8080)

Колонка «После кого» — кто уже `в dev` перед этим PR. Контракт: [task-wave3.md](../../../task-wave3.md). Wave 2 закрыта: полный ATLAS на `http://127.0.0.1:3000`.

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | — | не начато |
| 2 | Suro | `feat/suro-platform` | prod-infra | Lead | — | не начато |
| 7 | Karen | `feat/karen-canvas` | backend-regression | Suro | — | не начато |

**Очередь:** `Lead → Suro → Karen → Lead (закрытие)`

Остальные участники Wave 3 не открывают PR, пока Lead не попросит мелкий фикс.

### Как мержить (Wave 3) — для преподавателя

1. **Lead** `feat/lead` — доска Wave 3, закрытие Wave 2 в docs.
2. **Suro** `feat/suro-platform` — только `docker-compose.yml`, `nginx/nginx.conf`, при необходимости импорт CSS в `frontend/app/globals.css`. Ворота: `docker compose config`; `/api/` → `backend:8000`; `/` → `frontend:3000`; наружу только `8080:80`.
3. **Karen** `feat/karen-canvas` — прогон `python manage.py test`, без правок API если тесты зелёные.

Перед каждым merge: `git diff --name-only origin/dev...<ветка>` — только файлы зоны; чеклист [SECURITY.md](../../../SECURITY.md).

### Ворота закрытия Wave 3

- [ ] `cd backend && python manage.py check && python manage.py test -v 2` — зелёный
- [ ] `cd frontend && npm run build` — зелёный
- [ ] `docker compose config` валиден; при наличии Docker: `docker compose up --build -d`
- [ ] `http://localhost:8080/` — UI, `http://localhost:8080/api/health/` — `241` territories
- [ ] Сценарии: Gateway → Atlas → Search Armenia → Tooltip → Panel → Hotkeys → Mobile 390px
- [ ] [SECURITY.md](../../../SECURITY.md) пройден

### Журнал Wave 3

- Wave 2 закрыта локально: `npm run build` зелёный, 23 backend-теста зелёные, сценарий Gateway → Armenia → tooltip → panel → hotkeys → 390px пройден.
- Контрактные файлы Wave 2, которых не было на `dev` после merge: `frontend/lib/searchCountries.js`, `frontend/lib/tooltipPosition.js`. Склеенные после merge `AtlasApp.jsx` / `GatewayOverlay.*` собраны в одну реализацию.
- Wave 3 открыта: очередь `Lead → Suro → Karen`.
- Локальный deploy: `docker compose config` валиден; `docker compose up --build -d` поднял `backend` + `frontend` + `nginx`. `http://localhost:8080/` отдаёт UI, `http://localhost:8080/api/health/` → `241` territories. Наружу только `8080`. Сценарий Gateway → Open → Search Armenia на production пройден.

---

## Архив — Wave 2 (весь Frontend, закрыта)

**Фаза A:** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`  
**Фаза B:** `Artush → Mariam → Daniel → Karen → Svet → Hayk`

| # | Имя | Ветка | PR Wave 2 | Статус |
|---|-----|--------|-----------|--------|
| 1 | Lead | `feat/lead` | #12, #14, #18 | в dev |
| 2 | Suro | `feat/suro-platform` | #13 | в dev |
| 3 | Artush | `feat/artush-data` | #16 | в dev |
| 6 | Daniel | `feat/daniel-regions` | #21 | в dev |
| 7 | Karen | `feat/karen-canvas` | #19 | в dev |
| 8 | Svet | `feat/svet-controls` | #22 | в dev |
| 4 | Hayk | `feat/hayk-gateway` | #20 | в dev |
| 5 | Mariam | `feat/mariam-countries_search` | #17 | в dev |

Чеклист закрытия Wave 2: [x] `npm run build` · [x] `manage.py test` · [x] Gateway → поиск Armenia → tooltip → panel → hotkeys · [x] 390px без горизонтального скролла · [x] SECURITY frontend.

Замечания Wave 2:
- Mariam снова открыла PR с ветки `feat/mariam-countries_search` (#17), не `feat/mariam-search`.
- После merge Hayk (#20) в `AtlasApp.jsx` и `GatewayOverlay.*` остались две реализации; `searchCountries.js` и `tooltipPosition.js` в `dev` не попали. Исправлено при закрытии волны.
- Коммиты `task wave 2` / `Fox/gateway` без префикса `feat(...)`.

---

## Архив — Wave 1 (Backend, закрыта · `dev` @ `a82497c`)

| # | Имя | PR | Статус |
|---|-----|-----|--------|
| 1 | Lead | #3 | в dev |
| 2 | Suro | #2 | в dev |
| 3 | Artush | #4 | в dev |
| 5 | Mariam | #5 | в dev |
| 6 | Daniel | #6 | в dev |
| 4 | Hayk | #7 | в dev |
| 8 | Svet | #8 | в dev |
| 7 | Karen | #9 | в dev |

Чеклист закрытия Wave 1: [x] все PR · [x] `manage.py check/test` · [x] `docker compose config` · [x] hotfix `views_regions.py` (см. [fix.md](../../fix.md)).

Допустимые значения колонки «Статус»:
- `не начато` — PR этой волны ещё не открыт
- `в ревью` — PR открыт в `dev`, ворота проверяются
- `в dev` — смержено в `dev` после того, как участник из «После кого» уже в `dev`

---

## English

Student **1**, branch `feat/lead`. Wave 2 is closed. Wave 3 deploy is open. Queue: **Lead → Suro → Karen → Lead (closure)**. Contract: [task-wave3.md](../../../task-wave3.md). Full ATLAS already runs on port 3000; Wave 3 publishes the same app on **8080**.

### Wave 3 Board

| # | Name | Branch | After | Status |
|---|------|--------|-------|--------|
| 1 | Lead | `feat/lead` | — | not started |
| 2 | Suro | `feat/suro-platform` | Lead | not started |
| 7 | Karen | `feat/karen-canvas` | Suro | not started |

Suro owns `docker-compose.yml` and `nginx/nginx.conf` (`/api/` → backend, `/` → frontend, only `8080:80` published). Karen reruns `python manage.py test`.

### Wave 2 archive

Phase A and Phase B PRs are on `dev` (#12–#22). Closing gates passed: production build, 23 backend tests, Gateway → Armenia search → tooltip → panel → hotkeys → 390px.

---

## Հայերեն

Աշակերտ **1**, ճյուղը՝ `feat/lead`։ Wave 2-ը փակված է։ Բաց է Wave 3 deploy-ը։ Հերթ՝ **Lead → Suro → Karen → Lead**։ Պայմանագիր՝ [task-wave3.md](../../../task-wave3.md)։

Suro-ն թարմացնում է `docker-compose.yml` և `nginx/nginx.conf` (`8080` պորտ)։ Karen-ը կրկնում է backend թեստերը։ Wave 2-ի PR-ները արդեն `dev`-ում են (#12–#22)։
