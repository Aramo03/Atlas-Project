# ATLAS — разбор ошибок и дисциплина (fix list)

**RU** · **EN** · **HY**

Статус backend на `dev` после финальной проверки Lead: **`python manage.py check`** и **`python manage.py test`** — зелёные (23 теста), **`docker compose config`** — валиден.

Этот файл — **личный чеклист** для каждого участника: что было не так в Wave 1 и Wave 2, что уже исправлено Lead, и что важно не повторять в **Wave 3 (Deploy + мелкие правки)**.

---

## Русский

### Общие правила на Wave 3

- **Backend в `dev` заморожен** (кроме багфиксов по согласованию с Lead). Wave 3 меняет только deploy-файлы Suro.
- Ветки **строго** как в [CONTRIBUTING.md](../CONTRIBUTING.md) (`feat/mariam-search`, не `feat/mariam-countries_search`).
- Заглушку в своём файле **заменять**, а не дописывать вторую функцию с тем же именем ниже.
- Перед PR: `git merge origin/dev`, `git diff --name-only origin/dev...HEAD` — только твои файлы.
- Коммиты: `feat(<зона>): <краткое описание на английском>`.

### Wave 2 — что нельзя повторять

- После merge в файле не оставлять две версии компонента (`AtlasApp.jsx`, `GatewayOverlay.jsx`, `GatewayOverlay.css`).
- Контрактные файлы фазы B должны попасть в `dev`: `searchCountries.js`, `tooltipPosition.js`.
- Mariam: только ветка `feat/mariam-search`.
- Hayk / чужие коммиты: не `task wave 2` и не `Fox/gateway`.

### По участникам (Wave 1)

| # | Имя | Ветка | Вердикт Wave 1 | Твоя ошибка / урок | Действие |
|---|-----|--------|----------------|-------------------|----------|
| 1 | **Lead** | `feat/lead` | OK | Доска merge и открытие Wave 2 запоздали; Wave 1 закрыт только после PR #9. | Вести [docs/zones/lead/README.md](zones/lead/README.md), очередь Wave 2, не трогать `frontend/` за учеников. |
| 2 | **Suro** | `feat/suro-platform` | **PASS** | Замечаний по коду нет (PR #2). Ранний PR #1 в `main` закрыт — молодец. | **Wave 2:** каркас Next.js (`frontend/package.json`, `layout`, `api.js`, Dockerfile фронта). **Wave 3:** финальный `docker-compose.yml` + `nginx` с прокси на `frontend` и `backend`. |
| 3 | **Artush** | `feat/artush-data` | **PASS** | PR #4 — чисто. Мелочь: в конце файлов иногда нет перевода строки (стиль). | **Wave 2 (1-й PR):** `frontend/lib/geoUtils.js`. **Wave 2 (2-й PR после Mariam#1):** `searchCountries.js`, `tooltipPosition.js`. |
| 5 | **Mariam** | `feat/mariam-search` | **PASS*** | *Ветка называлась `feat/mariam-countries_search` (PR #5) — не по стандарту.* Логика API верная. | Дальше только `feat/mariam-search`. **Wave 2:** `AtlasApp.jsx`, затем `TopHud.jsx`. |
| 6 | **Daniel** | `feat/daniel-regions` | **PASS*** | *Критично:* в `views_regions.py` **не удалили** 501-заглушку Suro — остался мёртвый код и дублирующий `region_list` (строки 1–7). API работал только потому, что Python перезаписывает имя функции. | **Прочитай файл после правки Lead.** В Wave 2 не повторяй. **Wave 2:** `atlasRenderer.js`, затем `CountryTooltip.jsx`. |
| 4 | **Hayk** | `feat/hayk-gateway` | **PASS** | Заголовок PR/commit: `task wave 1` вместо `feat(detail-health): ...`. Ветка создавалась до полного `dev`, но merge прошёл чисто (PR #7). | **Wave 2:** `GatewayOverlay`, затем доработка `AtlasApp` + `responsive.css`. |
| 8 | **Svet** | `feat/svet-controls` | **PASS** | PR #8 — Dockerfile, nginx, compose по контракту Day 1 (`/` — JSON-заглушка). Это норма для Wave 1. | **Wave 2:** `atlasInteractions.js`, затем `ControlDock` + hotkeys. **Wave 3:** обновить nginx/compose под фронт. |
| 7 | **Karen** | `feat/karen-canvas` | **PASS** | PR #9 — 23 офлайн-теста, все ворота. | **Wave 2:** `atlasMap.js` (+ stub interactions), затем `SelectedPanel.jsx`. В Wave 3 — регрессионный прогон тестов backend после deploy. |

### Что Lead уже исправил в этом PR (`feat/lead`)

- **`backend/api/views_regions.py`** — удалён дублирующий stub и лишний импорт (зона Daniel, hotfix до старта Wave 2).
- Открыты **[task-wave2.md](../task-wave2.md)** и **[task-wave3.md](../task-wave3.md)**, обновлены **[TASK.md](../TASK.md)** и доска Lead.

---

## English

### Wave 3 reminders

- **Backend on `dev` is frozen** (bugfixes only with Lead). Wave 3 changes deploy files only.
- Use canonical branch names from [CONTRIBUTING.md](../CONTRIBUTING.md).
- **Replace** stubs in your zone file — do not append a second function with the same name.
- Before every PR: merge `origin/dev` and verify file boundaries.
- Wave 2 leftover: do not leave two implementations in one file; `searchCountries.js` and `tooltipPosition.js` must exist on `dev`.

### Per student (Wave 1)

| # | Name | Verdict | Your issue / lesson | Next |
|---|------|---------|---------------------|------|
| 1 | Lead | OK | Board & Wave 2 opening were late. | Run Wave 2 merge board. |
| 2 | Suro | **PASS** | Clean platform PR (#2). | Wave 2: Next.js shell. Wave 3: production compose/nginx. |
| 3 | Artush | **PASS** | Minor EOF newline style. | Wave 2: `geoUtils.js` then search/tooltip libs. |
| 5 | Mariam | **PASS*** | *Wrong branch name* `feat/mariam-countries_search`. | Use `feat/mariam-search`. Wave 2: `AtlasApp` + `TopHud`. |
| 6 | Daniel | **PASS*** | *Left Suro's 501 stub* in `views_regions.py` (dead duplicate `region_list`). | Study Lead's fix. Wave 2: renderer + tooltip components. |
| 4 | Hayk | **PASS** | Vague commit/PR title `task wave 1`. | Wave 2: Gateway + final `AtlasApp`/responsive. |
| 8 | Svet | **PASS** | Day-1 nginx `/` stub is expected. | Wave 2: interactions + control dock. Wave 3: full stack proxy. |
| 7 | Karen | **PASS** | 23 tests green (#9). | Wave 2: `FlatAtlas` core + selected panel. |

Lead hotfix in this PR: cleaned **`backend/api/views_regions.py`**.

---

## Հայերեն

### Wave 3 հիշեցում

- **`dev`-ում backend-ը փակված է** (բագֆիքսեր միայն Lead-ի համաձայնությամբ)։ Wave 3-ը փոխում է միայն deploy ֆայլերը։
- Ճյուղի անունները՝ միայն [CONTRIBUTING.md](../CONTRIBUTING.md)-ի պես։
- Stub-ը **փոխարինիր**, նույն անունով երկրորդ ֆունկցիա մի ավելացնիր նույն ֆայլի ներքևում։
- Wave 2-ից հետո ֆայլում երկու իրականացում մի թող. `searchCountries.js` և `tooltipPosition.js` պետք է լինեն `dev`-ում։

### Յուրաքանչյուր աշակերտ (Wave 1)

| # | Անուն | Արդյունք | Սխալ / դաս | Հաջորդը |
|---|------|---------|------------|--------|
| 1 | Lead | OK | Տախտակը ուշ թարմացվեց | Wave 2 հերթ |
| 2 | Suro | **PASS** | Մաքուր PR (#2) | Wave 2՝ Next.js, Wave 3՝ deploy |
| 3 | Artush | **PASS** | Ոճային newline | Wave 2՝ geoUtils, հետո search |
| 5 | Mariam | **PASS*** | *Ճյուղի սխալ անուն* | `feat/mariam-search` |
| 6 | Daniel | **PASS*** | *stub-ը չհեռացրեց* `views_regions.py`-ում | Կարդա Lead-ի ուղղումը |
| 4 | Hayk | **PASS** | Ան amdgpu commit title | Gateway + AtlasApp |
| 8 | Svet | **PASS** | Wave 1 nginx stub — նորմալ | interactions + dock |
| 7 | Karen | **PASS** | 23 թեստ (#9) | atlasMap + panel |

Lead-ը այս PR-ում մաքրել է **`backend/api/views_regions.py`**-ը։