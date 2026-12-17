# AI Agent Prompt — Wave 1 — #4 Hayk (`detail-health`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **4** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **4**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **4**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#4 Hayk**, зона **`detail-health`**, ветка **`feat/hayk-gateway`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **#6 Daniel** (к этому моменту в `dev` уже лежат Suro, Artush, Mariam и Daniel). Обязательно влей свежий `dev` перед работой и перед PR!
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/hayk-gateway
```
*(Если ветка уже существует: `git checkout feat/hayk-gateway && git merge dev`.)*

### 3. Карта репозитория (что уже лежит в `dev`)

- `backend/api/urls.py` (Suro) уже подключил:
  - `/api/health` и `/api/health/` → `api.views_health.health`
  - `/api/countries/<str:identifier>` и `/api/countries/<str:identifier>/` → `api.views_country_detail.country_detail`
- `backend/api/data_loader.py` (Artush) даёт: `get_countries()`, `find_country(identifier)`, `strip_geometry(country)`.
- `backend/api/validators.py` (Artush) даёт: `parse_slim(value)`, `json_error(message, status)`, `require_get(request)`.
- Контракт волны: [task-wave1.md](../../task-wave1.md). Безопасность: [SECURITY.md](../../SECURITY.md).

### 4. Границы файлов (строго!)

**МОЖНО изменять ТОЛЬКО эти 2 файла:**
1. `backend/api/views_health.py`
2. `backend/api/views_country_detail.py`

**НЕЛЬЗЯ:**
- Менять `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, `search.py`, `views_countries.py`, `regions.py`, `views_regions.py`, `countries.json`, `tests.py`.
- Писать свою копию поиска страны или чтения `countries.json` — вызывать **только** функции Artush (`get_countries`, `find_country`, `strip_geometry`, `parse_slim`, `json_error`, `require_get`).

### 5. Подробная пошаговая техническая спецификация

#### Файл 1: `backend/api/views_health.py`

Замени 501-заглушку на рабочую функцию `health(request)`:
1. Проверь HTTP-метод через `require_get(request)` (если вернулся `JsonResponse` с 405 — сразу верни его).
2. Получи число территорий через `len(get_countries())` (должно быть `241`).
3. Верни `JsonResponse` со статусом `200` и точной структурой:
```json
{
  "status": "ok",
  "service": "atlas-api",
  "territories": 241
}
```

#### Файл 2: `backend/api/views_country_detail.py`

Замени 501-заглушку на рабочую функцию `country_detail(request, identifier)`:
1. Проверь HTTP-метод через `require_get(request)` (если не `GET` → `405 {"error": "Method not allowed"}`).
2. Разбери опциональный query-параметр `slim` через `parse_slim(request.GET.get('slim'))`:
   - Если `parse_slim` бросил `ValueError as exc`, верни `json_error(str(exc), status=400)`.
3. Найди страну через `country = find_country(identifier)`.
   - Если `country is None`, верни `json_error('Country not found', status=404)`.
4. Если `slim` равен `True`: `payload = strip_geometry(country)`.
   Иначе: `payload = country`.
5. Верни `JsonResponse(payload, status=200)`.

**Проверить важные случаи:**
- `/api/countries/051` и `/api/countries/051/` → `200`, `name == "Armenia"`, `capital == "Yerevan"`, содержит `geometry`.
- `/api/countries/AM/` и `/api/countries/am/` → `200`, `name == "Armenia"` (благодаря логике `find_country` Artush).
- `/api/countries/ZW/?slim=1` → `200`, `name == "Zimbabwe"`, ключ `geometry` отсутствует.
- `/api/countries/ZW/?slim=bad` → `400`, `{"error": "..."}`.
- `/api/countries/UNKNOWN/` → `404`, `{"error": "Country not found"}`.
- `POST /api/health/` или `DELETE /api/countries/AM/` → `405`, `{"error": "Method not allowed"}`.

### 6. Требования безопасности ([SECURITY.md](../../SECURITY.md))

- Оба эндпоинта строго `GET`-only (`405` на все остальные методы).
- Никакого чтения файлов по `identifier` (никакого Path Traversal).
- В ответах об ошибках `400`/`404`/`405` только `{"error": "..."}` без traceback и без отражения небезопасного ввода.
- Кешированный словарь `country` никогда не мутируется.

### 7. Команды самопроверки перед PR

```bash
cd backend
python manage.py check
python -c "import os, json, django; os.environ['DJANGO_SETTINGS_MODULE']='config.settings'; django.setup(); from django.test import Client; c = Client(); r1 = c.get('/api/health/'); assert r1.status_code == 200 and r1.json() == {'status': 'ok', 'service': 'atlas-api', 'territories': 241}; assert c.post('/api/health/').status_code == 405; r2 = c.get('/api/countries/051/'); assert r2.status_code == 200 and r2.json()['name'] == 'Armenia' and 'geometry' in r2.json(); r3 = c.get('/api/countries/am/?slim=1'); assert r3.status_code == 200 and r3.json()['name'] == 'Armenia' and 'geometry' not in r3.json(); assert c.get('/api/countries/AM/?slim=nope').status_code == 400; assert c.get('/api/countries/NOPE/').status_code == 404; assert c.post('/api/countries/AM/').status_code == 405; print('ALL HAYK CHECKS PASSED')"
git status
git diff --name-only origin/dev...HEAD
```

### 8. Definition of Done (Ворота Lead)

Lead не мержит PR, пока не выполнено всё:
- `GET /api/health` и `/api/health/` возвращают `200 {"status": "ok", "service": "atlas-api", "territories": 241}`.
- `GET /api/countries/051/` и `/api/countries/AM/` возвращают Armenia (`200`), `?slim=1` убирает `geometry`, `?slim=bad` даёт `400`, неизвестный id даёт `404`.
- Не-GET методы возвращают `405`.
- В `git diff` ровно 2 файла (`views_health.py` и `views_country_detail.py`).

---

## English (AI Agent Prompt)

You are the AI agent for student **#4 Hayk**, zone **`detail-health`**, branch **`feat/hayk-gateway`**, **Wave 1 (Day 1)**. Wait until **#6 Daniel** is merged into `dev`, merge fresh `dev`, and open PR with `base: dev`. Never push `main`.

- **Allowed files ONLY:** `backend/api/views_health.py`, `backend/api/views_country_detail.py`.
- **Forbidden:** editing `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, `views_countries.py`, `views_regions.py`, `countries.json`, or writing custom JSON loading/lookup instead of calling Artush's helpers.
- **Specifications:**
  1. `views_health.health(request)`: enforce `GET` via `require_get` (405 otherwise); return `200 {"status": "ok", "service": "atlas-api", "territories": len(get_countries())}`.
  2. `views_country_detail.country_detail(request, identifier)`: enforce `GET` via `require_get`; validate `slim` via `parse_slim` (400 on `ValueError`); look up via `find_country(identifier)` (404 `{"error": "Country not found"}` if `None`); apply `strip_geometry` when `slim=True`; return `200` JSON object.
- **Done when:** health returns 241 territories, `/api/countries/051/` and `/api/countries/am/?slim=1` return Armenia properly, missing IDs return 404, non-GET returns 405, and [SECURITY.md](../../SECURITY.md) passes.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#4 Hayk**-ի AI գործակալն ես, գոտին՝ **`detail-health`**, ճյուղը՝ **`feat/hayk-gateway`**, **Wave 1 (Օր 1)**։ Սպասիր **#6 Daniel**-ի merge-ին `dev`, ձուլիր թարմ `dev`-ը և բացիր PR `base: dev`։

- **Թույլատրված ֆայլեր (ՄԻԱՅՆ 2 ֆայլ).** `backend/api/views_health.py`, `backend/api/views_country_detail.py`։
- **Արգելված է.** փոխել `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, `views_countries.py`, `views_regions.py`, `countries.json`։
- **Պահանջներ.**
  1. `health(request)`՝ միայն `GET` (`405` այլ մեթոդին), վերադարձնել `{"status": "ok", "service": "atlas-api", "territories": 241}`։
  2. `country_detail(request, identifier)`՝ միայն `GET`, ստուգել `slim`-ը `parse_slim`-ով (`400` սխալին), փնտրել `find_country(identifier)`-ով (`404` եթե չկա), կիրառել `strip_geometry` եթե `slim=True`։
- **Ավարտված է, երբ** `/api/health/`, `/api/countries/051/`, `/api/countries/am/?slim=1`, `400`, `404` և `405` բոլոր ստուգումներն անցնում են։
