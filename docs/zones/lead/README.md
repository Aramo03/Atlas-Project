# 1 — Lead (Доска merge ATLAS)

**RU** · **EN** · **HY**

## Русский

**Номер ученика:** 1 · **Ветка:** `feat/lead`  
**Текущее задание:** [task-wave2.md](../../../task-wave2.md) · **Deploy:** [task-wave3.md](../../../task-wave3.md) · **Fix list:** [docs/fix.md](../../fix.md) · **Короткий список:** [TASK.md](../../../TASK.md) · **Безопасность:** [SECURITY.md](../../../SECURITY.md)  
**Агент Lead:** [docs/agents/01-lead.md](../../agents/01-lead.md) (отдать агенту целиком).

Lead не пишет код фич за учеников. Вся работа Lead — проверять PR по воротам, соблюдать очередь merge, контролировать чеклист [SECURITY.md](../../../SECURITY.md), обновлять колонку «Статус» и открывать следующую волну только после полного закрытия текущей.

---

## Доска merge — Wave 2 (Фаза A · ядро Frontend)

Колонка «После кого» — кто уже `в dev` перед этим PR. Контракт: [task-wave2.md](../../../task-wave2.md). Ошибки Wave 1: [docs/fix.md](../../fix.md).

| # | Имя | Ветка | Зона | После кого | PR | Статус |
|---|-----|--------|------|------------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | #10 | в dev |
| 2 | Suro | `feat/suro-platform` | next-platform | Lead | — | не начато |
| 3 | Artush | `feat/artush-data` | geo-utils | Suro | — | не начато |
| 6 | Daniel | `feat/daniel-regions` | map-renderer | Artush | — | не начато |
| 7 | Karen | `feat/karen-canvas` | flat-atlas | Daniel | — | не начато |
| 8 | Svet | `feat/svet-controls` | map-interactions | Karen | — | не начато |
| 4 | Hayk | `feat/hayk-gateway` | gateway-ui | Svet | — | не начато |
| 5 | Mariam | `feat/mariam-search` | atlas-app-core | Hayk | — | не начато |

**Фаза A:** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`  
**Фаза B (отдельная доска после закрытия A):** `Artush → Mariam → Daniel → Karen → Svet → Hayk`

### Как мержить учеников (Фаза A) — для преподавателя

Lead уже в `dev` ([PR #10](https://github.com/Aramo03/Atlas-Project/pull/10), `8262391`). Backend не трогать. Ветки `origin/feat/*` сейчас содержат только коммиты **Wave 1** — они уже влиты. Ждать **новые** PR в `dev` после `git merge origin/dev` на ветке ученика.

Порядок (base всегда `dev`, не `main`):

1. **Suro** `feat/suro-platform` — только `frontend/package.json`, `next.config.js`, `app/layout.jsx`, `app/page.jsx`, `app/globals.css`, `lib/api.js`, `Dockerfile`, `.dockerignore`, stub `components/AtlasApp.jsx`. Ворота: `cd frontend && npm install && npm run build`.
2. **Artush** `feat/artush-data` — только `frontend/lib/geoUtils.js`. Ворота: `npm run build`; `formatCoords(40.28, 44.93)` → `40.3° N, 44.9° E`.
3. **Daniel** `feat/daniel-regions` — только `frontend/lib/atlasRenderer.js`. Ворота: `npm run build`.
4. **Karen** `feat/karen-canvas` — `frontend/lib/atlasMap.js` + stub `atlasInteractions.js`. Ворота: `npm run build`.
5. **Svet** `feat/svet-controls` — только `frontend/lib/atlasInteractions.js`. Ворота: `npm run build`.
6. **Hayk** `feat/hayk-gateway` — `GatewayOverlay.jsx` + `.css`. Ворота: `npm run build`; кнопка `disabled`, пока карта не загружена.
7. **Mariam** `feat/mariam-search` — только `frontend/components/AtlasApp.jsx` (ветка именно `feat/mariam-search`). Ворота: карта под Gateway, «Open the Gateway» открывает pan/zoom.

Перед каждым merge: `git diff --name-only origin/dev...<ветка>` — только файлы зоны; чеклист [SECURITY.md](../../../SECURITY.md); участник из «После кого» уже `в dev`. После merge вписать номер PR и статус `в dev` в эту таблицу (следующий коммит на `feat/lead`).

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

### Протокол ревью каждого PR (Wave 1)

Для каждого PR в очереди Lead выполняет строго 5 шагов:
1. **Проверка очереди:** участник из колонки «После кого» уже имеет статус `в dev`.
2. **Проверка границ файлов:** `git diff --name-only origin/dev...HEAD` — PR трогает только разрешённые файлы из таблицы границ в [task-wave1.md](../../../task-wave1.md) (без правок `backend/data/countries.json` и чужих модулей).
3. **Проверка безопасности ([SECURITY.md](../../../SECURITY.md)):** нет `.env`, секретов, `db.sqlite3`, `venv/`, `__pycache__/`; `DEBUG` не захардкожен в `True`; нет `eval`, `exec`, `pickle`, `shell=True`; все API-ручки проверяют `GET`-only (`405`).
4. **Проверка ворот ученика:** запуск точных команд проверки для конкретной зоны.
5. **Merge и обновление доски:** после merge в `dev` вписать номер PR и обновить статус на `в dev`.

### Ворота merge (Wave 1)

Один PR = одна зона, `base = dev`. Перед каждым merge проверить чеклист [SECURITY.md](../../../SECURITY.md):

- **Suro (#2):** `cd backend && python manage.py check` (0 issues); `DEBUG` по умолчанию `False`; секреты не захардкожены; в `api/urls.py` подключены все 8 URL-паттернов (4 эндпоинта со слешем и без) на 4 отдельные `501`-заглушки `views_*.py`; `countries.json` не изменён.
- **Artush (#3):** `data_loader.py` кеширует сырые байты и 241 словарь; `find_country("051")` и `find_country("am")` возвращают Armenia (`Yerevan`); `validators.py` бросает `ValueError` на невалидный `slim` и строки длиннее 100 символов; чужие файлы не затронуты.
- **Mariam (#5):** `GET /api/countries` без параметров отдаёт сырые байты (241 запись); `?q=armenia` ставит Armenia первой; `?region=caucasus` фильтрует; `?slim=1` убирает `geometry`; плохой `slim` и длинный `q` → `400`; `POST` → `405`.
- **Daniel (#6):** `GET /api/regions/` возвращает `total_territories: 241`, `total_regions: 35`, алфавитный список с `region`, `count`, `sample_codes` (до 5 уникальных), сумма `count == 241`; `POST` → `405`.
- **Hayk (#4):** `GET /api/health/` отдаёт `{"status":"ok","service":"atlas-api","territories":241}`; `GET /api/countries/051/` и `/api/countries/AM/` возвращают Armenia; `?slim=1` работает; неизвестный id → `404`; `POST` → `405`.
- **Svet (#8):** есть `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf` (gzip + `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` + `/api/` → `backend:8000`) и `docker-compose.yml` (наружу только `8080:80`, `docker compose config` валиден); Python-файлы не тронуты.
- **Karen (#7):** `backend/api/tests.py` содержит полный офлайн-прогон (минимум 14 тестов: 200/400/404/405, 241 территория, `AM`, `051`, `Yerevan`, `Caucasus`, `slim=1`, `regions`, `DEBUG=False`); `cd backend && python manage.py test -v 2` зелёный целиком; чужие файлы не изменены.

### Журнал очереди и аудит веток (Wave 1)

- **Базовая проверка репозитория (`dev` @ `c2f6e1c`):** `backend/data/countries.json` валиден (`241` территория, `35` регионов; `code="AM"` → `American Samoa` и `Armenia (Yerevan)`; `id="036"` → `Australia` и `Ashmore and Cartier Is.`).
- **Открытые PR в `dev`:** `0` до PR `#1 Lead` (`feat/lead` → `dev`).
- **Замеченные удалённые ветки учеников (предварительный аудит, PR ещё не открыты):**
  - `origin/feat/suro-platform` (`117a729`): изменены ровно 8 разрешённых файлов (`settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`, 4 `views_*.py` с 501-заглушками), `DEBUG` по умолчанию `False`, секретов нет. Ждёт merge `feat/lead` в `dev`, затем открывает PR в `dev` для полного прогона ворот (`manage.py check`).
  - `origin/feat/artush-data` (`c2f6e1c`): ветка создана от `initial`, коммитов пока нет. Ждёт `#2 Suro` в `dev`.
  - `origin/feat/mariam-countries_search` (`c043c37`): **замечания Lead до PR** — (1) имя ветки должно быть `feat/mariam-search` (по [CONTRIBUTING.md](../../../CONTRIBUTING.md) и [TASK.md](../../../TASK.md)); (2) ветка отведена от `initial` до merge Suro и Artush, поэтому после `#3 Artush` в `dev` нужно перенести работу в `feat/mariam-search` поверх свежего `dev` и перепроверить `views_countries.py`.

### Чеклист закрытия Wave 1 (отмечать только после merge #7 Karen)

- [ ] Все 7 PR учеников смержены в `dev` в правильном порядке
- [ ] `cd backend && python manage.py check` — 0 ошибок
- [ ] `cd backend && python manage.py test` — все тесты зелёные без сети
- [ ] `GET /api/health/`, `/api/countries/`, `/api/countries/AM/`, `/api/regions/` проверены вручную
- [ ] `docker compose config` проходит без ошибок
- [ ] Чеклист [SECURITY.md](../../../SECURITY.md) пройден (нет `.env`, нет `db.sqlite3`, `DEBUG=False`)

---

## English

Student **1**, branch `feat/lead`. Wave 2 Phase A is open. Lead is **in dev** via [PR #10](https://github.com/Aramo03/Atlas-Project/pull/10). Next merge: **Suro** (`feat/suro-platform` → `dev`) after a new frontend commit. Contract: [task-wave2.md](../../../task-wave2.md).

### Wave 2 Board (Phase A) — Lead row

| # | Name | Branch | PR | Status |
|---|------|--------|----|--------|
| 1 | Lead | `feat/lead` | #10 | in dev |

Full queue and merge steps are in the Russian section above. Wave 1 archive board:

### Wave 1 Board (archived)

| # | Name | Branch | Zone | After | PR | Status |
|---|------|--------|------|-------|----|--------|
| 1 | Lead | `feat/lead` | lead | — | #3 | in dev |
| 2 | Suro | `feat/suro-platform` | platform | Lead | — | not started |
| 3 | Artush | `feat/artush-data` | data | Suro | — | not started |
| 5 | Mariam | `feat/mariam-search` | countries-search | Artush | — | not started |
| 6 | Daniel | `feat/daniel-regions` | regions | Mariam | — | not started |
| 4 | Hayk | `feat/hayk-gateway` | detail-health | Daniel | — | not started |
| 8 | Svet | `feat/svet-controls` | infra | Hayk | — | not started |
| 7 | Karen | `feat/karen-canvas` | backend-tests | Svet | — | not started |

Queue: **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**.

Status values: `not started`, `in review`, `in dev`. Do not close Wave 1 until all 7 student PRs are in `dev`, `python manage.py check` and `python manage.py test` are green, `docker compose config` passes, and [SECURITY.md](../../../SECURITY.md) is satisfied.

### Wave 1 Review Protocol & Kickoff Audit

1. Verify queue order ("After" column is already `in dev`).
2. Verify file boundaries via `git diff --name-only origin/dev...HEAD` (no edits to `backend/data/countries.json` or other zones).
3. Verify [SECURITY.md](../../../SECURITY.md) checklist (no `.env`/secrets/`db.sqlite3`, `DEBUG` defaults to `False`, `GET`-only with `405`).
4. Run the student's gate checks from [task-wave1.md](../../../task-wave1.md).
5. Merge into `dev` and update PR number + status to `in dev`.

- **Baseline check (`dev` @ `c2f6e1c`):** `backend/data/countries.json` verified (`241` territories, `35` regions; `code="AM"` matches `American Samoa` & `Armenia`; `id="036"` matches `Australia` & `Ashmore and Cartier Is.`).
- **Pre-PR branch audit (`0` open PRs into `dev`):**
  - `origin/feat/suro-platform` (`117a729`): 8 allowed files only, `DEBUG` defaults to `False`, no secrets; waiting for `feat/lead` → `dev`, then Suro opens PR into `dev` for full gate check.
  - `origin/feat/artush-data` (`c2f6e1c`): created from `initial`, no commits yet; waits for `#2 Suro` in `dev`.
  - `origin/feat/mariam-countries_search` (`c043c37`): **needs fixes before PR** — branch must be named `feat/mariam-search` per [CONTRIBUTING.md](../../../CONTRIBUTING.md) and rebased/merged onto fresh `dev` after `#3 Artush` is merged.

---

## Հայերեն

Աշակերտ **1**, ճյուղը՝ `feat/lead`։ Wave 2-ի Ֆազա A-ն բաց է։ Lead-ը **dev-ում** է ([PR #10](https://github.com/Aramo03/Atlas-Project/pull/10))։ Հաջորդ merge-ը՝ **Suro** (`feat/suro-platform` → `dev`)։ Պայմանագիր՝ [task-wave2.md](../../../task-wave2.md)։

### Wave 1-ի տախտակ (Օր 1 · Backend JSON API)

| # | Անուն | Ճյուղ | Գոտի | Ումից հետո | PR | Կարգավիճակ |
|---|------|--------|------|------------|----|------------|
| 1 | Lead | `feat/lead` | lead | — | #3 | dev-ում |
| 2 | Suro | `feat/suro-platform` | platform | Lead | — | չսկսված |
| 3 | Artush | `feat/artush-data` | data | Suro | — | չսկսված |
| 5 | Mariam | `feat/mariam-search` | countries-search | Artush | — | չսկսված |
| 6 | Daniel | `feat/daniel-regions` | regions | Mariam | — | չսկսված |
| 4 | Hayk | `feat/hayk-gateway` | detail-health | Daniel | — | չսկսված |
| 8 | Svet | `feat/svet-controls` | infra | Hayk | — | չսկսված |
| 7 | Karen | `feat/karen-canvas` | backend-tests | Svet | — | չսկսված |

Հերթը՝ **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**։

Կարգավիճակի արժեքներ՝ `չսկսված`, `գրախոսության մեջ`, `dev-ում`։ Wave 1-ը չփակել, քանի դեռ բոլոր 7 PR-ները `dev`-ում չեն, `manage.py check`-ը և `manage.py test`-ը կանաչ չեն, և [SECURITY.md](../../../SECURITY.md)-ը ստուգված չէ։

### Wave 1-ի ստուգման կարգ և մեկնարկային աուդիտ

1. Ստուգել հերթը («Ումից հետո» սյունակի մասնակիցը արդեն `dev-ում` է)։
2. Ստուգել ֆայլերի սահմանները՝ `git diff --name-only origin/dev...HEAD` (`countries.json`-ը և ուրիշների ֆայլերը չպետք է փոխված լինեն)։
3. Ստուգել [SECURITY.md](../../../SECURITY.md)-ի ցանկը (առանց `.env`/գաղտնիքների/`db.sqlite3`, `DEBUG`-ը լռելյայն `False`, միայն `GET` և `405`)։
4. Աշխատեցնել աշակերտի գոտու դռների ստուգումները՝ ըստ [task-wave1.md](../../../task-wave1.md)-ի։
5. Merge անել `dev` և թարմացնել PR-ի համարն ու կարգավիճակը (`dev-ում`)։

- **Հիմնական ստուգում (`dev` @ `c2f6e1c`).** `backend/data/countries.json`-ը վավեր է (`241` տարածք, `35` տարածաշրջան; `code="AM"` → `American Samoa` և `Armenia`; `id="036"` → `Australia` և `Ashmore and Cartier Is.`)։
- **Ճյուղերի նախնական աուդիտ (`dev`-ում բացված PR-ներ՝ `0`).**
  - `origin/feat/suro-platform` (`117a729`). փոխված են միայն թույլատրված 8 ֆայլերը, `DEBUG`-ը լռելյայն `False` է, գաղտնիքներ չկան. սպասում է `feat/lead` → `dev` merge-ին, որից հետո բացի PR դեպի `dev`։
  - `origin/feat/artush-data` (`c2f6e1c`). ստեղծված է `initial`-ից, կոմիտներ դեռ չկան. սպասում է `#2 Suro`-ին `dev`-ում։
  - `origin/feat/mariam-countries_search` (`c043c37`). **ուղղումներ PR-ից առաջ** — ճյուղի անունը պետք է լինի `feat/mariam-search` (ըստ [CONTRIBUTING.md](../../../CONTRIBUTING.md)-ի), և պետք է թարմացվի `dev`-ով `#3 Artush`-ի merge-ից հետո։
