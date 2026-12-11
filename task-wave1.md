# ATLAS — Wave 1 (День 1 · Backend JSON API)

**RU** · **EN** · **HY**

## Русский

**Git:** [CONTRIBUTING.md](CONTRIBUTING.md) · **Короткий список:** [TASK.md](TASK.md) · **Безопасность:** [SECURITY.md](SECURITY.md) · **Доска Lead:** [docs/zones/lead/README.md](docs/zones/lead/README.md)

Wave 1 собирает чистый, модульный и протестированный **Backend JSON-API** на Django 5 поверх готового датасета `backend/data/countries.json` (241 территория), плюс базовую упаковку Docker и Nginx. Модели БД и Postgres не используются. Frontend в Wave 1 не трогаем.

Номер ученика один и тот же в [TASK.md](TASK.md), в заголовках ниже и в имени файла `docs/agents/`. Файл из колонки «Агент» ученик отдаёт своему AI-агенту целиком.

---

## Команда и очередь merge

| # | Имя | Ветка | Зона | Агент |
|---|-----|--------|------|--------|
| 1 | Lead | `feat/lead` | `lead` | [01-lead.md](docs/agents/01-lead.md) |
| 2 | Suro | `feat/suro-platform` | `platform` | [02-suro.md](docs/agents/02-suro.md) |
| 3 | Artush | `feat/artush-data` | `data` | [03-artush.md](docs/agents/03-artush.md) |
| 4 | Hayk | `feat/hayk-gateway` | `detail-health` | [04-hayk.md](docs/agents/04-hayk.md) |
| 5 | Mariam | `feat/mariam-search` | `countries-search` | [05-mariam.md](docs/agents/05-mariam.md) |
| 6 | Daniel | `feat/daniel-regions` | `regions` | [06-daniel.md](docs/agents/06-daniel.md) |
| 7 | Karen | `feat/karen-canvas` | `backend-tests` | [07-karen.md](docs/agents/07-karen.md) |
| 8 | Svet | `feat/svet-controls` | `infra` | [08-svet.md](docs/agents/08-svet.md) |

Очередь merge (порядок имён, не номера учеников):

```text
Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen
```

Почему именно такой порядок:
1. **Suro** первым заводит `settings.py`, `config/urls.py`, `api/urls.py` и пустые 501-заглушки в отдельных файлах `views_*.py`, чтобы дальше никто не конфликтовал на `urls.py`.
2. **Artush** вторым кладёт общий кеш-загрузчик `data_loader.py` и валидатор `validators.py`, от которых зависят все эндпоинты.
3. **Mariam**, **Daniel** и **Hayk** заполняют каждый свой отдельный файл вью и хелперов без единого общего файла.
4. **Svet** добавляет `backend/Dockerfile`, `nginx/nginx.conf` и `docker-compose.yml` уже на готовый API.
5. **Karen** последним пишет полный набор офлайн-тестов `backend/api/tests.py` поверх смерженного API.

Старт: `git checkout dev && git pull origin dev`, затем своя `feat/...` (с `git merge dev` после предыдущего в очереди). Один PR, **base = `dev`**. В `main` не пушить. `--force` не делать.

---

## Контракт данных и API

### Особенности `backend/data/countries.json`

- Всего **241** объект-территория (~3.96 МБ).
- Обязательные ключи каждого объекта: `id`, `name`, `code`, `region`, `capital`, `centroidLon`, `centroidLat`, `geometry` (GeoJSON `Polygon` или `MultiPolygon`).
- **Важные особенности датасета (учитывать в коде и тестах):**
  - Значение `id="036"` встречается у двух записей (`Australia` и `Ashmore and Cartier Is.`).
  - 29 двухбуквенных кодов `code` повторяются у разных территорий (например, `code="AM"` есть и у `American Samoa` (`id="016"`, `capital="Territory"`), и у `Armenia` (`id="051"`, `capital="Yerevan"`)).
  - Поэтому `find_country(identifier)` работает по строгому правилу:
    1. Обрезать пробелы; пустая строка → `None`.
    2. Сначала искать **точное совпадение по `id`** (вернуть первое совпадение; например `"051"` → Armenia).
    3. Если по `id` не найдено — искать **регистронезависимо по `code`**: если совпадений несколько, вернуть первое, у которого `capital != "Territory"` (например `"AM"` / `"am"` → Armenia, а не American Samoa); если у всех `capital == "Territory"`, вернуть первое совпадение.
    4. Если ничего не найдено → `None`.

### Общие правила HTTP и безопасности ([SECURITY.md](SECURITY.md))

- Каждый маршрут работает **и без завершающего слеша, и со слешем** (`/api/countries` и `/api/countries/`).
- Все эндпоинты принимают **только `GET`**. Любой другой метод (`POST`, `PUT`, `PATCH`, `DELETE`) отвечает **405** с JSON `{"error": "Method not allowed"}`.
- Невалидные query-параметры отвечают **400** с JSON `{"error": "<краткое описание>"}`.
- Отсутствующая страна отвечает **404** с JSON `{"error": "Country not found"}`.
- `DEBUG` по умолчанию `False` (управляется через `DJANGO_DEBUG=True`). Реальные секреты не коммитить.

### Таблица маршрутов

| Метод | Путь | Владелец | Описание |
|--------|------|----------|----------|
| `GET` | `/api/health` и `/api/health/` | Hayk | Проверка жизни сервиса и числа территорий |
| `GET` | `/api/countries` и `/api/countries/` | Mariam | Список всех 241 территорий, опционально `?q=`, `?region=`, `?slim=1` |
| `GET` | `/api/countries/<identifier>` и `/api/countries/<identifier>/` | Hayk | Одна территория по `id` или `code`, опционально `?slim=1` |
| `GET` | `/api/regions` и `/api/regions/` | Daniel | Сводка по регионам и числу территорий |

### Точные форматы ответов

1. **`GET /api/health/`** → `200 OK`

```json
{
  "status": "ok",
  "service": "atlas-api",
  "territories": 241
}
```

2. **`GET /api/countries/`** → `200 OK` (JSON-массив)
   - **Без параметров (`q`, `region`, `slim` не заданы):** возвращает сырые закешированные байты `countries.json` (`Content-Type: application/json`), все 241 запись с `geometry`.
   - **Query `region`:** нечувствительный к регистру поиск подстроки в `country["region"]` (макс. 100 символов, иначе `400`).
   - **Query `q`:** поиск и ранжирование по скорингу (макс. 100 символов, иначе `400`):
     - `3`: `name.lower().startswith(q)` или `code.lower() == q`
     - `2`: `q in name.lower()` или `capital.lower().startswith(q)`
     - `1`: `q in capital.lower()` или `q in code.lower()`
     - Сортировка результатов: по убыванию `score`, при равенстве — по алфавиту `name.lower()`.
   - **Query `slim`:** `""` / `"0"` / `"false"` → с `geometry`; `"1"` / `"true"` → копия каждого объекта без ключа `geometry`; любое другое значение → `400`.

3. **`GET /api/countries/<identifier>/`** → `200 OK` (JSON-объект) или `404 Not Found`
   - Поиск через `find_country(identifier)`.
   - Поддерживает `?slim=1` (невалидное значение `slim` → `400`).

4. **`GET /api/regions/`** → `200 OK`

```json
{
  "total_territories": 241,
  "total_regions": 35,
  "regions": [
    {
      "region": "Africa",
      "count": 2,
      "sample_codes": ["..."]
    }
  ]
}
```

`regions` отсортирован по `region` (А–Я / A–Z), `sample_codes` — до 5 уникальных отсортированных кодов `code` региона, сумма `count` по всем элементам строго равна `241`.

---

## Чьи файлы (матрица границ)

| # | Ученик | Можно менять | Нельзя менять |
|---|--------|--------------|----------------|
| 1 | Lead | `docs/zones/lead/README.md` | код `backend/`, `nginx/`, `docker-compose.yml`, `countries.json` |
| 2 | Suro | `backend/config/settings.py`, `backend/config/urls.py`, `backend/api/urls.py`, `backend/.env.example`, начальные 501-заглушки `views_health.py`, `views_countries.py`, `views_country_detail.py`, `views_regions.py` | логику поиска/регионов/деталей, `countries.json`, Docker/Nginx, frontend |
| 3 | Artush | `backend/api/data_loader.py`, `backend/api/validators.py` | `settings.py`, `urls.py`, `views_*.py`, `countries.json`, Docker/Nginx |
| 4 | Hayk | `backend/api/views_health.py`, `backend/api/views_country_detail.py` | `data_loader.py`, `validators.py`, `views_countries.py`, `views_regions.py`, `urls.py`, `settings.py` |
| 5 | Mariam | `backend/api/search.py`, `backend/api/views_countries.py` | `data_loader.py`, `validators.py`, `views_health.py`, `views_country_detail.py`, `views_regions.py`, `urls.py` |
| 6 | Daniel | `backend/api/regions.py`, `backend/api/views_regions.py` | `data_loader.py`, `validators.py`, `search.py`, `views_countries.py`, `views_health.py`, `views_country_detail.py`, `urls.py` |
| 7 | Karen | `backend/api/tests.py` | `settings.py`, `urls.py`, `views_*.py`, `data_loader.py`, `validators.py`, `search.py`, `regions.py`, `countries.json` |
| 8 | Svet | `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf`, `docker-compose.yml` | Python-файлы `backend/api/` и `backend/config/`, `countries.json` |

---

## Разделы по участникам

### 1 — Lead
**Ветка:** `feat/lead` · **Доска:** [docs/zones/lead/README.md](docs/zones/lead/README.md) · **Агент:** [docs/agents/01-lead.md](docs/agents/01-lead.md)  
Вести очередь merge, сверять каждый PR с воротами ниже и чеклистом [SECURITY.md](SECURITY.md), обновлять таблицу статусов. Код фич за учеников не писать.  
**Не закрывать Wave 1, пока:** все 7 учеников в `dev`, `python manage.py check` и `python manage.py test` зелёные целиком, `GET /api/health/`, `/api/countries/`, `/api/countries/AM/`, `/api/regions/` отвечают по контракту, `docker compose config` валиден, чеклист `SECURITY.md` пройден.

### 2 — Suro · platform
**Ветка:** `feat/suro-platform` · **Агент:** [docs/agents/02-suro.md](docs/agents/02-suro.md)  
Создать `backend/config/settings.py`, `backend/config/urls.py`, `backend/api/urls.py`, `backend/.env.example` и 4 файла с минимальными `501 Not Implemented` заглушками (`views_health.py`, `views_countries.py`, `views_country_detail.py`, `views_regions.py`).  
**Lead не мержит, пока:** `python manage.py check` проходит без ошибок; `DEBUG` по умолчанию `False`; реального секрета в коде нет; все 8 URL-паттернов (со слешем и без) подключены в `api/urls.py`; в diff нет логики эндпоинтов и правок `countries.json`.

### 3 — Artush · data
**Ветка:** `feat/artush-data` · **Агент:** [docs/agents/03-artush.md](docs/agents/03-artush.md)  
Ждать Suro. Реализовать `backend/api/data_loader.py` и `backend/api/validators.py` строго по контракту (кеш байт и JSON, `strip_geometry`, `find_country` с правилом приоритета `id` → `code` с `capital != "Territory"`, валидаторы `parse_slim`, `parse_query_text`, `parse_region`, `json_error`).  
**Lead не мержит, пока:** `len(get_countries()) == 241`; `find_country("051")` и `find_country("am")` возвращают Armenia (`Yerevan`); `parse_slim("invalid")` и строка длиной 101 символ бросают `ValueError`; чужие файлы не затронуты.

### 5 — Mariam · countries-search
**Ветка:** `feat/mariam-search` · **Агент:** [docs/agents/05-mariam.md](docs/agents/05-mariam.md)  
Ждать Artush. Реализовать `backend/api/search.py` (`filter_countries`) и заменить заглушку в `backend/api/views_countries.py` (`country_list`).  
**Lead не мержит, пока:** `GET /api/countries` без параметров отдаёт 241 запись из кеша сырых байт; `?q=armenia` ставит Armenia первой; `?region=caucasus` фильтрует по региону; `?slim=1` убирает `geometry`; невалидный `slim` и длинный `q` дают `400`; `POST` даёт `405`.

### 6 — Daniel · regions
**Ветка:** `feat/daniel-regions` · **Агент:** [docs/agents/06-daniel.md](docs/agents/06-daniel.md)  
Ждать Mariam. Реализовать `backend/api/regions.py` (`build_regions_summary`) и заменить заглушку в `backend/api/views_regions.py` (`region_list`).  
**Lead не мержит, пока:** `GET /api/regions/` возвращает `total_territories == 241`, `total_regions == 35`, отсортированный список регионов, сумма `count == 241`, `sample_codes` до 5 уникальных кодов, `POST` даёт `405`.

### 4 — Hayk · detail-health
**Ветка:** `feat/hayk-gateway` · **Агент:** [docs/agents/04-hayk.md](docs/agents/04-hayk.md)  
Ждать Daniel. Заменить заглушки в `backend/api/views_health.py` (`health`) и `backend/api/views_country_detail.py` (`country_detail`).  
**Lead не мержит, пока:** `GET /api/health/` возвращает `{"status":"ok","service":"atlas-api","territories":241}`; `GET /api/countries/051/` и `/api/countries/AM/` возвращают Armenia; `?slim=1` убирает `geometry`; неизвестный id даёт `404`; `POST` даёт `405`.

### 8 — Svet · infra
**Ветка:** `feat/svet-controls` · **Агент:** [docs/agents/08-svet.md](docs/agents/08-svet.md)  
Ждать Hayk. Создать `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf` (gzip, `/api/` → `backend:8000`, security headers из `SECURITY.md`, заглушка на `/` для Дня 1) и `docker-compose.yml` (`backend` + `nginx` на `8080:80`).  
**Lead не мержит, пока:** все 4 файла валидны; в `nginx.conf` стоят все 3 заголовка безопасности; наружу открыт только порт `8080:80`; Python-файлы backend в diff отсутствуют.

### 7 — Karen · backend-tests
**Ветка:** `feat/karen-canvas` · **Агент:** [docs/agents/07-karen.md](docs/agents/07-karen.md)  
Ждать Svet (последний в Wave 1). Написать `backend/api/tests.py` (минимум 14 осмысленных офлайн-тестов через `django.test.TestCase` на все эндпоинты, edge-cases, коды `200`/`400`/`404`/`405` и проверку `DEBUG=False`).  
**Lead не мержит, пока:** `python manage.py test` проходит полностью зелёным без сети; тесты не правят чужие файлы ради «зелёного прогона».

---

## English

Wave 1 builds the modular **Django 5 JSON API** over `backend/data/countries.json` (241 territories, no database models), base Docker/Nginx packaging, and a full offline Django test suite. Frontend is not part of Wave 1.

Merge queue: **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**.  
One PR per zone, `base: dev`, never push `main`, follow [SECURITY.md](SECURITY.md).

### API Contract Summary

- All routes work with and without trailing slashes and accept **GET only** (other methods return `405 {"error": "Method not allowed"}`).
- `GET /api/health/` → `200 {"status": "ok", "service": "atlas-api", "territories": 241}`.
- `GET /api/countries/` → raw cached `countries.json` bytes (241 items) when no query params are supplied; supports `?q=` (scored 3/2/1, max 100 chars), `?region=` (case-insensitive substring, max 100 chars), and `?slim=1` (strips `geometry`). Invalid params return `400`.
- `GET /api/countries/<identifier>/` → exact `id` match first, else case-insensitive `code` match preferring `capital != "Territory"` (so `AM` resolves to Armenia, `051` resolves to Armenia). Supports `?slim=1`. Missing territory returns `404 {"error": "Country not found"}`.
- `GET /api/regions/` → `200 {"total_territories": 241, "total_regions": 35, "regions": [{"region", "count", "sample_codes"}]}` sorted alphabetically.

### Ownership

- **#1 Lead:** `docs/zones/lead/README.md` only.
- **#2 Suro:** `settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`, initial 501 view stubs.
- **#3 Artush:** `api/data_loader.py`, `api/validators.py`.
- **#5 Mariam:** `api/search.py`, `api/views_countries.py`.
- **#6 Daniel:** `api/regions.py`, `api/views_regions.py`.
- **#4 Hayk:** `api/views_health.py`, `api/views_country_detail.py`.
- **#8 Svet:** `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf`, `docker-compose.yml`.
- **#7 Karen:** `backend/api/tests.py` (`python manage.py test` green offline).

---

## Հայերեն

Wave 1-ը հավաքում է մոդուլային **Django 5 JSON API** `backend/data/countries.json`-ի վրա (241 տարածք, առանց ԲԴ մոդելների), հիմնական Docker/Nginx փաթեթավորում և օֆլայն թեստերի ամբողջական փաթեթ։ Frontend-ը Wave 1-ում չի մտնում։

Merge-ի հերթը՝ **Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen**։  
Մեկ PR = մեկ գոտի, `base: dev`, `main` չpush անել, պահպանել [SECURITY.md](SECURITY.md)-ի կանոնները։

### API պայմանագրի ամփոփում

- Բոլոր ուղիներն աշխատում են վերջնական `/` նշանով և առանց դրա, և ընդունում են **միայն `GET`** (այլ մեթոդները՝ `405`)։
- `GET /api/health/` → `200 {"status": "ok", "service": "atlas-api", "territories": 241}`։
- `GET /api/countries/` → առանց պարամետրերի վերադարձնում է `countries.json`-ի քեշավորված հում բայթերը (241 տարր), իսկ `?q=`, `?region=`, `?slim=1`-ով՝ զտված/դասակարգված ցանկը։ Սխալ պարամետրը՝ `400`։
- `GET /api/countries/<identifier>/` → նախ ճշգրիտ `id`, ապա `code` (առավելություն տալով `capital != "Territory"` գրառմանը, որպեսզի `AM`-ը վերադարձնի Armenia)։ Անհայտ երկիրը՝ `404`։
- `GET /api/regions/` → `total_territories: 241`, `total_regions: 35` և այբբենական ցանկ՝ `region`, `count`, `sample_codes`։

### Ֆայլերի պատասխանատվություն

- **#1 Lead՝** միայն `docs/zones/lead/README.md`։
- **#2 Suro՝** `settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`, սկզբնական 501 stub-եր։
- **#3 Artush՝** `api/data_loader.py`, `api/validators.py`։
- **#5 Mariam՝** `api/search.py`, `api/views_countries.py`։
- **#6 Daniel՝** `api/regions.py`, `api/views_regions.py`։
- **#4 Hayk՝** `api/views_health.py`, `api/views_country_detail.py`։
- **#8 Svet՝** `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf`, `docker-compose.yml`։
- **#7 Karen՝** `backend/api/tests.py` (`python manage.py test` ամբողջությամբ կանաչ)։
