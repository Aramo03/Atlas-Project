# AI Agent Prompt — Wave 1 — #3 Artush (`data`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **3** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **3**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **3**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#3 Artush**, зона **`data`**, ветка **`feat/artush-data`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **#2 Suro**. Дождись, пока PR Suro окажется в `dev`, и влей свежий `dev` в свою ветку.
- **Зачем твоя зона критична:** твои функции `data_loader.py` и `validators.py` будут напрямую импортировать Mariam, Daniel, Hayk и тесты Karen. Все имена функций, сигнатуры и edge-cases должны совпадать с контрактом до символа!
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/artush-data
```
*(Если ветка уже существует: `git checkout feat/artush-data && git merge dev`.)*

### 3. Карта репозитория и особенности датасета

- В `dev` уже есть `backend/config/settings.py`, `backend/config/urls.py`, `backend/api/urls.py` и 4 заглушки `views_*.py` от Suro.
- Главный файл данных: `backend/data/countries.json` — JSON-массив из **241 территории** (~3.96 МБ).
- Структура каждого объекта: `id` (str), `name` (str), `code` (str), `region` (str), `capital` (str), `centroidLon` (float), `centroidLat` (float), `geometry` (dict GeoJSON).
- **КРИТИЧЕСКИЕ EDGE-CASES В `countries.json`:**
  1. `id == "036"` встречается у 2 записей (`Australia` и `Ashmore and Cartier Is.`).
  2. 29 кодов `code` повторяются! Например, `code == "AM"` есть у `American Samoa` (`id="016"`, `capital="Territory"`) и у `Armenia` (`id="051"`, `capital="Yerevan"`).
  3. Поэтому логика `find_country(identifier)` обязана учитывать этот случай!

### 4. Границы файлов (строго!)

**МОЖНО создавать/изменять ТОЛЬКО эти 2 файла:**
1. `backend/api/data_loader.py`
2. `backend/api/validators.py`

**НЕЛЬЗЯ:**
- Редактировать `settings.py`, `config/urls.py`, `api/urls.py` или любые `views_*.py`.
- Редактировать `backend/data/countries.json`, `requirements.txt`, `tests.py`, `Dockerfile`, `nginx.conf`.
- Добавлять внешние библиотеки или модели БД.

### 5. Подробная пошаговая техническая спецификация

#### Файл 1: `backend/api/data_loader.py`

Определи фиксированный путь к датасету (защита от Path Traversal по [SECURITY.md](../../SECURITY.md)):
```python
from pathlib import Path
import json

DATA_PATH = Path(__file__).resolve().parent.parent / 'data' / 'countries.json'
```

Используй модульный кеш (например `_RAW_BYTES = None` и `_COUNTRIES = None` или `@lru_cache(maxsize=1)`), чтобы файл 3.96 МБ читался с диска **один раз**, а не на каждый запрос!

Обязательные публичные функции (точные имена и сигнатуры):

1. `get_countries_raw_bytes() -> bytes`
   - Возвращает сырые байты файла `DATA_PATH` из кеша (`DATA_PATH.read_bytes()`).
   - Это fast-path для `GET /api/countries` без фильтров — максимальная скорость и 100% совместимость с исходным ATLAS.

2. `get_countries() -> list[dict]`
   - Декодирует `get_countries_raw_bytes().decode('utf-8')` через `json.loads(...)`, кеширует и возвращает список из 241 словаря.
   - Не мутировать кешированные словари внутри функций!

3. `strip_geometry(country: dict) -> dict`
   - Возвращает **новый словарь** — копию `country` без ключа `'geometry'` (`{k: v for k, v in country.items() if k != 'geometry'}`).
   - Исходный словарь в кеше должен оставаться нетронутым!

4. `find_country(identifier: str) -> dict | None`
   - Если `identifier` не строка или `not identifier.strip()` или длина после `strip()` больше 32 символов → вернуть `None`.
   - `needle = identifier.strip()`
   - **Шаг A (точный `id`):** пройти по `get_countries()`; если `country.get('id') == needle`, вернуть этот `country` (первое совпадение: например `"051"` → Armenia, `"036"` → Australia).
   - **Шаг B (регистронезависимый `code`):** собрать все записи из `get_countries()`, у которых `str(country.get('code', '')).upper() == needle.upper()`.
     - Если совпадений нет → вернуть `None`.
     - Если среди совпадений есть хотя бы одна запись с `str(country.get('capital', '')).strip().lower() != 'territory'` → вернуть первую такую запись (гарантирует, что `"AM"` и `"am"` возвращают **Armenia (`Yerevan`)**, а не `American Samoa`!).
     - Иначе вернуть первое совпадение из списка.

#### Файл 2: `backend/api/validators.py`

Обязательные константы и публичные функции (точные имена и сигнатуры):

1. `MAX_QUERY_LENGTH = 100`
2. `parse_slim(value: str | None) -> bool`
   - Если `value is None`: вернуть `False`.
   - `normalized = str(value).strip().lower()`
   - Если `normalized in ('', '0', 'false')`: вернуть `False`.
   - Если `normalized in ('1', 'true')`: вернуть `True`.
   - Иначе: `raise ValueError("Invalid 'slim' parameter. Expected 0, 1, true, or false.")`
3. `parse_query_text(value: str | None, max_len: int = MAX_QUERY_LENGTH) -> str`
   - Если `value is None`: вернуть `''`.
   - `text = str(value).strip()`
   - Если `len(text) > max_len`: `raise ValueError(f"Query parameter 'q' exceeds {max_len} characters.")`
   - Вернуть `text`.
4. `parse_region(value: str | None, max_len: int = MAX_QUERY_LENGTH) -> str`
   - Если `value is None`: вернуть `''`.
   - `text = str(value).strip()`
   - Если `len(text) > max_len`: `raise ValueError(f"Query parameter 'region' exceeds {max_len} characters.")`
   - Вернуть `text`.
5. `json_error(message: str, status: int) -> JsonResponse`
   - Возвращает `JsonResponse({'error': message}, status=status)`.
   - Никаких stack trace или системных путей в ответе!
6. `require_get(request) -> JsonResponse | None` *(удобный хелпер для всех вью)*
   - Если `request.method != 'GET'`, возвращает `json_error('Method not allowed', status=405)`.
   - Иначе возвращает `None`.

### 6. Требования безопасности ([SECURITY.md](../../SECURITY.md))

- Никогда не строить путь к файлу из пользовательского `identifier` (Path Traversal запрещён!).
- Строго ограничивать длину `q` и `region` до 100 символов.
- Не мутировать кешированные объекты `countries` при вызове `strip_geometry`.
- Никаких `eval`, `exec`, `pickle`, `subprocess`.

### 7. Команды самопроверки перед PR

```bash
cd backend
python manage.py check
python -c "import os, django; os.environ['DJANGO_SETTINGS_MODULE']='config.settings'; django.setup(); from api.data_loader import get_countries_raw_bytes, get_countries, strip_geometry, find_country; from api.validators import parse_slim, parse_query_text, parse_region, json_error, require_get; assert len(get_countries_raw_bytes()) > 3_000_000; items = get_countries(); assert len(items) == 241; am_id = find_country('051'); assert am_id['name'] == 'Armenia'; am_code = find_country('am'); assert am_code['name'] == 'Armenia' and am_code['capital'] == 'Yerevan'; assert find_country('UNKNOWN') is None; slim = strip_geometry(am_id); assert 'geometry' not in slim and 'geometry' in am_id; assert parse_slim('1') is True and parse_slim('false') is False and parse_slim(None) is False; err=False\ntry:\n parse_slim('maybe')\nexcept ValueError:\n err=True\nassert err; err2=False\ntry:\n parse_query_text('a'*101)\nexcept ValueError:\n err2=True\nassert err2; print('ALL ARTUSH CHECKS PASSED')"
git status
git diff --name-only origin/dev...HEAD
```

### 8. Definition of Done (Ворота Lead)

Lead не мержит PR, пока не выполнено всё:
- `get_countries()` возвращает 241 территорию и кеширует чтение.
- `find_country("051")` и `find_country("am")` возвращают Armenia (`Yerevan`); `find_country("UNKNOWN")` возвращает `None`.
- `strip_geometry` не изменяет исходный кешированный объект.
- `parse_slim`, `parse_query_text`, `parse_region` бросают `ValueError` на невалидные значения и строки > 100 символов.
- В `git diff` ровно 2 файла (`data_loader.py` и `validators.py`).

---

## English (AI Agent Prompt)

You are the AI agent for student **#3 Artush**, zone **`data`**, branch **`feat/artush-data`**, **Wave 1 (Day 1)**. Wait until **#2 Suro** is merged into `dev`, merge fresh `dev`, and open PR with `base: dev`. Never push `main`.

- **Allowed files ONLY:** `backend/api/data_loader.py`, `backend/api/validators.py`.
- **Forbidden:** editing `settings.py`, `urls.py`, `views_*.py`, `countries.json`, `requirements.txt`, Docker/Nginx, or `tests.py`.
- **Specifications:**
  1. `data_loader.py`: module-level cached loader for `backend/data/countries.json` (241 territories). Export:
     - `get_countries_raw_bytes() -> bytes`
     - `get_countries() -> list[dict]`
     - `strip_geometry(country: dict) -> dict` (non-mutating copy without `'geometry'`)
     - `find_country(identifier: str) -> dict | None`: strip whitespace; match exact `id` first; else case-insensitive `code`, preferring an entry whose `capital` is not `'Territory'` (so `'AM'`/`'am'` resolves to Armenia/Yerevan rather than American Samoa); return `None` if not found or blank/too long.
  2. `validators.py`: export `MAX_QUERY_LENGTH = 100`, `parse_slim(value)` (`''`/`'0'`/`'false'` → `False`, `'1'`/`'true'` → `True`, else `ValueError`), `parse_query_text(value, max_len=100)`, `parse_region(value, max_len=100)`, `json_error(message, status)`, `require_get(request)` (returns `405` JsonResponse for non-GET else `None`).
- **Done when:** 241 records load from cache, `find_country('051')` and `find_country('am')` return Armenia, invalid `slim` and >100-char strings raise `ValueError`, and [SECURITY.md](../../SECURITY.md) passes.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#3 Artush**-ի AI գործակալն ես, գոտին՝ **`data`**, ճյուղը՝ **`feat/artush-data`**, **Wave 1 (Օր 1)**։ Սպասիր **#2 Suro**-ի merge-ին `dev`, ձուլիր թարմ `dev`-ը և բացիր PR `base: dev`։

- **Թույլատրված ֆայլեր (ՄԻԱՅՆ 2 ֆայլ).** `backend/api/data_loader.py`, `backend/api/validators.py`։
- **Արգելված է.** փոխել `settings.py`, `urls.py`, `views_*.py`, `countries.json`, `tests.py` կամ Docker/Nginx։
- **Պահանջներ.**
  1. `data_loader.py`՝ քեշավորված `get_countries_raw_bytes()`, `get_countries()` (241 տարածք), `strip_geometry(country)` (առանց բնօրինակը փոխելու), `find_country(identifier)` (նախ ճշգրիտ `id`, ապա `code`՝ նախընտրելով `capital != 'Territory'`, որպեսզի `'am'`-ը վերադարձնի Armenia/Yerevan)։
  2. `validators.py`՝ `parse_slim`, `parse_query_text` (առավելագույնը 100 նիշ), `parse_region` (առավելագույնը 100 նիշ), `json_error`, `require_get` (ոչ-GET → `405`)։
- **Ավարտված է, երբ** բոլոր ստուգումներն անցնում են, սխալ արժեքները `ValueError` են բարձրացնում, և diff-ում միայն քո 2 ֆայլն է։
