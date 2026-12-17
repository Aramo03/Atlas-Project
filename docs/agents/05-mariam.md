# AI Agent Prompt — Wave 1 — #5 Mariam (`countries-search`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **5** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **5**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **5**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#5 Mariam**, зона **`countries-search`**, ветка **`feat/mariam-search`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **#3 Artush**. Дождись, пока Artush окажется в `dev`, и влей свежий `dev` в свою ветку.
- **Важность зоны:** `GET /api/countries` — главный эндпоинт всего ATLAS, который отдаёт 241 территорию и поддерживает фильтрацию по названию/столице/коду/региону и режим `?slim=1`.
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/mariam-search
```
*(Если ветка уже существует: `git checkout feat/mariam-search && git merge dev`.)*

### 3. Карта репозитория (что уже лежит в `dev`)

- `backend/api/urls.py` (Suro) уже подключил `/api/countries` и `/api/countries/` на `api.views_countries.country_list`.
- `backend/api/data_loader.py` (Artush) даёт: `get_countries_raw_bytes()`, `get_countries()`, `strip_geometry(country)`.
- `backend/api/validators.py` (Artush) даёт: `parse_query_text(value)`, `parse_region(value)`, `parse_slim(value)`, `json_error(message, status)`, `require_get(request)`.
- Контракт волны: [task-wave1.md](../../task-wave1.md). Безопасность: [SECURITY.md](../../SECURITY.md).

### 4. Границы файлов (строго!)

**МОЖНО создавать/изменять ТОЛЬКО эти 2 файла:**
1. `backend/api/search.py` (новый файл)
2. `backend/api/views_countries.py` (заменить 501-заглушку)

**НЕЛЬЗЯ:**
- Менять `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, `views_health.py`, `views_country_detail.py`, `views_regions.py`, `countries.json`, `tests.py`.
- Писать своё чтение `countries.json` или свою валидацию `slim` / длины запроса — использовать только хелперы Artush.

### 5. Подробная пошаговая техническая спецификация

#### Файл 1: `backend/api/search.py`

Реализуй чистую функцию:
```python
def filter_countries(countries: list[dict], query: str = '', region: str = '') -> list[dict]:
```
Алгоритм:
1. `q = query.strip().lower()` и `reg = region.strip().lower()`.
2. **Фильтр по региону (`reg`):**
   - Если `reg` не пуст, оставить только те `country`, у которых `reg in str(country.get('region', '')).lower()`.
   - Если `reg` пуст — берём все `countries`.
3. **Если `q` пуст:** вернуть полученный список (в исходном порядке, без пересортировки).
4. **Если `q` не пуст — скоринг и ранжирование:**
   Для каждого `country` из отфильтрованного списка:
   - `name = str(country.get('name', '')).lower()`
   - `code = str(country.get('code', '')).lower()`
   - `capital = str(country.get('capital', '')).lower()`
   - Вычислить `score`:
     - `3`, если `name.startswith(q) or code == q`
     - `2`, иначе если `q in name or capital.startswith(q)`
     - `1`, иначе если `q in capital or q in code`
     - `0`, иначе (запись исключается из выдачи)
   - Отсортировать совпадения по ключу `(-score, name)` — сначала наиболее релевантные, при равном скоре по алфавиту `name`.
   - Вернуть список объектов `[country for _, country in scored]`.

#### Файл 2: `backend/api/views_countries.py`

Замени 501-заглушку на `country_list(request)`:
1. Проверь HTTP-метод через `require_get(request)` (`405` для не-GET).
2. Разбери query-параметры строго через валидаторы Artush:
   ```python
   try:
       query = parse_query_text(request.GET.get('q'))
       region = parse_region(request.GET.get('region'))
       slim = parse_slim(request.GET.get('slim'))
   except ValueError as exc:
       return json_error(str(exc), status=400)
   ```
3. **Fast-path (максимальная производительность):**
   - Если `not query and not region and not slim`:
     вернуть `HttpResponse(get_countries_raw_bytes(), content_type='application/json')` (статус `200`, все 241 территория с `geometry`, без лишней повторной сериализации 4 МБ JSON!).
4. **Обычный путь (есть `q`, `region` или `slim=True`):**
   - `items = filter_countries(get_countries(), query=query, region=region)`
   - Если `slim`: `items = [strip_geometry(item) for item in items]`
   - Вернуть `JsonResponse(items, safe=False, status=200)`.

### 6. Требования безопасности ([SECURITY.md](../../SECURITY.md))

- Строго `GET`-only (`405` на `POST`/`PUT`/`PATCH`/`DELETE`).
- Все query-параметры проходят через `validators.py` (защита от сверхдлинных строк > 100 символов и невалидных флагов).
- Не мутировать объекты из `get_countries()` (при `slim=True` использовать только `strip_geometry`).

### 7. Команды самопроверки перед PR

```bash
cd backend
python manage.py check
python -c "import os, django; os.environ['DJANGO_SETTINGS_MODULE']='config.settings'; django.setup(); from django.test import Client; c = Client(); r0 = c.get('/api/countries'); assert r0.status_code == 200 and len(r0.json()) == 241 and 'geometry' in r0.json()[0]; r1 = c.get('/api/countries/?q=armenia'); d1 = r1.json(); assert r1.status_code == 200 and d1[0]['name'] == 'Armenia'; r2 = c.get('/api/countries/?q=yerevan&slim=1'); d2 = r2.json(); assert r2.status_code == 200 and d2[0]['name'] == 'Armenia' and 'geometry' not in d2[0]; r3 = c.get('/api/countries/?region=caucasus&slim=1'); assert r3.status_code == 200 and len(r3.json()) >= 1 and all('caucasus' in x['region'].lower() for x in r3.json()); assert c.get('/api/countries/?slim=bad').status_code == 400; assert c.get('/api/countries/?q=' + 'x'*101).status_code == 400; assert c.post('/api/countries/').status_code == 405; print('ALL MARIAM CHECKS PASSED')"
git status
git diff --name-only origin/dev...HEAD
```

### 8. Definition of Done (Ворота Lead)

Lead не мержит PR, пока не выполнено всё:
- `GET /api/countries` и `/api/countries/` без параметров возвращают все 241 записи через `get_countries_raw_bytes()`.
- `?q=armenia` и `?q=yerevan` ставят Armenia на 1-е место; `?region=caucasus` фильтрует по региону; `?slim=1` убирает `geometry`.
- Невалидный `slim` и `q`/`region` > 100 символов дают `400`; `POST` даёт `405`.
- В `git diff` ровно 2 файла (`search.py` и `views_countries.py`).

---

## English (AI Agent Prompt)

You are the AI agent for student **#5 Mariam**, zone **`countries-search`**, branch **`feat/mariam-search`**, **Wave 1 (Day 1)**. Wait until **#3 Artush** is merged into `dev`, merge fresh `dev`, and open PR with `base: dev`. Never push `main`.

- **Allowed files ONLY:** `backend/api/search.py`, `backend/api/views_countries.py`.
- **Forbidden:** editing `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, other `views_*.py`, `countries.json`, or `tests.py`.
- **Specifications:**
  1. `search.py` exports `filter_countries(countries, query='', region='')`: filters case-insensitively by `region` substring, then scores by `query` (`3`: name startsWith or exact code; `2`: query in name or capital startsWith; `1`: query in capital or code), sorting by `(-score, name.lower())`. Blank `query` preserves order.
  2. `views_countries.country_list(request)`: enforces `GET` via `require_get` (405); parses `q`, `region`, `slim` via Artush's validators (`ValueError` → 400); uses fast-path `HttpResponse(get_countries_raw_bytes(), content_type='application/json')` when no filters/slim are active; otherwise filters, optionally strips geometry via `strip_geometry`, and returns `JsonResponse(items, safe=False)`.
- **Done when:** unfiltered returns all 241 items from raw cache, `?q=armenia` ranks Armenia first, `?region=caucasus` filters properly, `?slim=1` omits `geometry`, invalid params return 400, non-GET returns 405, and [SECURITY.md](../../SECURITY.md) passes.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#5 Mariam**-ի AI գործակալն ես, գոտին՝ **`countries-search`**, ճյուղը՝ **`feat/mariam-search`**, **Wave 1 (Օր 1)**։ Սպասիր **#3 Artush**-ի merge-ին `dev`, ձուլիր թարմ `dev`-ը և բացիր PR `base: dev`։

- **Թույլատրված ֆայլեր (ՄԻԱՅՆ 2 ֆայլ).** `backend/api/search.py`, `backend/api/views_countries.py`։
- **Արգելված է.** փոխել `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, այլ `views_*.py` կամ `countries.json`։
- **Պահանջներ.**
  1. `filter_countries(countries, query='', region='')`՝ զտում ըստ `region`-ի և որոնման դասակարգում 3/2/1 միավորներով (`-score, name.lower()`)։
  2. `country_list(request)`՝ միայն `GET` (`405`), վալիդացիա Artush-ի ֆունկցիաներով (`400`), առանց պարամետրերի վերադարձնել քեշավորված հում բայթերը (241 տարր), `slim=1`-ով հանել `geometry`-ն։
- **Ավարտված է, երբ** բոլոր ստուգումներն անցնում են և diff-ում միայն քո 2 ֆայլն է։
