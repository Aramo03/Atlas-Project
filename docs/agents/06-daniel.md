# AI Agent Prompt — Wave 1 — #6 Daniel (`regions`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **6** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **6**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **6**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#6 Daniel**, зона **`regions`**, ветка **`feat/daniel-regions`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **#5 Mariam**. Дождись, пока Mariam окажется в `dev`, и влей свежий `dev` в свою ветку.
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/daniel-regions
```
*(Если ветка уже существует: `git checkout feat/daniel-regions && git merge dev`.)*

### 3. Карта репозитория (что уже лежит в `dev`)

- `backend/api/urls.py` (Suro) уже подключил `/api/regions` и `/api/regions/` на `api.views_regions.region_list`.
- `backend/api/data_loader.py` (Artush) даёт `get_countries()`.
- `backend/api/validators.py` (Artush) даёт `require_get(request)` и `json_error(message, status)`.
- В `countries.json` ровно **241 территория** в **35 уникальных регионах** (`region`).
- Контракт волны: [task-wave1.md](../../task-wave1.md). Безопасность: [SECURITY.md](../../SECURITY.md).

### 4. Границы файлов (строго!)

**МОЖНО создавать/изменять ТОЛЬКО эти 2 файла:**
1. `backend/api/regions.py` (новый файл)
2. `backend/api/views_regions.py` (заменить 501-заглушку)

**НЕЛЬЗЯ:**
- Менять `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, `search.py`, `views_countries.py`, `views_health.py`, `views_country_detail.py`, `countries.json`, `tests.py`.
- Читать `countries.json` напрямую с диска вместо `get_countries()`.

### 5. Подробная пошаговая техническая спецификация

#### Файл 1: `backend/api/regions.py`

Реализуй чистую функцию:
```python
def build_regions_summary(countries: list[dict]) -> dict:
```
Алгоритм:
1. Сгруппируй записи из `countries` по значению `str(country.get('region', 'Unknown')).strip() or 'Unknown'`.
2. Для каждого региона посчитай:
   - `count`: количество территорий в этом регионе (int).
   - `codes`: множество уникальных непустых кодов `str(country.get('code', '')).strip().upper()`.
   - `sample_codes`: `sorted(codes)[:5]` (до 5 уникальных отсортированных по алфавиту кодов).
3. Отсортируй список регионов по полю `region` в алфавитном порядке (`key=lambda item: item['region'].lower()`).
4. Верни словарь строго такой структуры:
```python
{
    'total_territories': len(countries),
    'total_regions': len(regions_list),
    'regions': regions_list,  # каждый элемент: {'region': str, 'count': int, 'sample_codes': list[str]}
}
```
Проверка инвариантов на `countries.json`:
- `total_territories == 241`
- `total_regions == 35`
- `sum(r['count'] for r in regions) == 241`
- У каждого элемента `1 <= len(sample_codes) <= 5` и `sample_codes == sorted(set(sample_codes))`.

#### Файл 2: `backend/api/views_regions.py`

Замени 501-заглушку на `region_list(request)`:
1. Проверь HTTP-метод через `require_get(request)` (`405` для не-GET).
2. Вызови `summary = build_regions_summary(get_countries())` (результат можно также кешировать на уровне модуля, но функция `build_regions_summary` обязана оставаться чистой и принимать `countries` для тестов!).
3. Верни `JsonResponse(summary, status=200)`.

### 6. Требования безопасности ([SECURITY.md](../../SECURITY.md))

- Эндпоинт строго `GET`-only (`405` на `POST`/`PUT`/`PATCH`/`DELETE`).
- Не мутировать кешированный список из `get_countries()`.
- Нет `eval`, `exec`, `pickle`, сырых файловых операций.

### 7. Команды самопроверки перед PR

```bash
cd backend
python manage.py check
python -c "import os, django; os.environ['DJANGO_SETTINGS_MODULE']='config.settings'; django.setup(); from django.test import Client; c = Client(); r = c.get('/api/regions/'); assert r.status_code == 200; d = r.json(); assert d['total_territories'] == 241; assert d['total_regions'] == 35; regs = d['regions']; assert len(regs) == 35; assert sum(x['count'] for x in regs) == 241; names = [x['region'] for x in regs]; assert names == sorted(names, key=str.lower); assert all(1 <= len(x['sample_codes']) <= 5 and x['sample_codes'] == sorted(set(x['sample_codes'])) for x in regs); assert c.get('/api/regions').status_code == 200; assert c.post('/api/regions/').status_code == 405; print('ALL DANIEL CHECKS PASSED')"
git status
git diff --name-only origin/dev...HEAD
```

### 8. Definition of Done (Ворота Lead)

Lead не мержит PR, пока не выполнено всё:
- `GET /api/regions` и `/api/regions/` возвращают `200` с `total_territories == 241`, `total_regions == 35`, сумма `count == 241`.
- Регионы отсортированы по алфавиту, `sample_codes` содержит до 5 уникальных отсортированных кодов.
- `POST /api/regions/` отвечает `405`.
- В `git diff` ровно 2 файла (`regions.py` и `views_regions.py`).

---

## English (AI Agent Prompt)

You are the AI agent for student **#6 Daniel**, zone **`regions`**, branch **`feat/daniel-regions`**, **Wave 1 (Day 1)**. Wait until **#5 Mariam** is merged into `dev`, merge fresh `dev`, and open PR with `base: dev`. Never push `main`.

- **Allowed files ONLY:** `backend/api/regions.py`, `backend/api/views_regions.py`.
- **Forbidden:** editing `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, other `views_*.py`, `countries.json`, or `tests.py`.
- **Specifications:**
  1. `regions.py` exports pure `build_regions_summary(countries: list[dict]) -> dict` returning `{"total_territories": len(countries), "total_regions": len(regions), "regions": [{"region", "count", "sample_codes"}]}` sorted alphabetically by `region`, with up to 5 unique sorted uppercase `sample_codes` per region.
  2. `views_regions.region_list(request)`: enforces `GET` via `require_get` (405 otherwise) and returns `200 JsonResponse(build_regions_summary(get_countries()))`.
- **Done when:** `total_territories == 241`, `total_regions == 35`, sum of counts equals 241, sorted alphabetically, non-GET returns 405, and [SECURITY.md](../../SECURITY.md) passes.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#6 Daniel**-ի AI գործակալն ես, գոտին՝ **`regions`**, ճյուղը՝ **`feat/daniel-regions`**, **Wave 1 (Օր 1)**։ Սպասիր **#5 Mariam**-ի merge-ին `dev`, ձուլիր թարմ `dev`-ը և բացիր PR `base: dev`։

- **Թույլատրված ֆայլեր (ՄԻԱՅՆ 2 ֆայլ).** `backend/api/regions.py`, `backend/api/views_regions.py`։
- **Արգելված է.** փոխել `urls.py`, `settings.py`, `data_loader.py`, `validators.py`, այլ `views_*.py` կամ `countries.json`։
- **Պահանջներ.** `build_regions_summary(countries)`՝ խմբավորել ըստ `region`-ի, հաշվել `count` և մինչև 5 եզակի տեսակավորված `sample_codes`, տեսակավորել այբբենական կարգով։ `region_list(request)`՝ միայն `GET` (`405`), վերադարձնել `200` JSON։
- **Ավարտված է, երբ** `total_territories == 241`, `total_regions == 35`, գումարը 241 է, `POST`-ը `405` է, և diff-ում միայն քո 2 ֆայլն է։
