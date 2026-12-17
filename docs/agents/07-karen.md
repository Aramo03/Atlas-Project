# AI Agent Prompt — Wave 1 — #7 Karen (`backend-tests`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **7** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **7**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **7**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#7 Karen**, зона **`backend-tests`**, ветка **`feat/karen-canvas`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **#8 Svet** — ты **последний** в очереди Wave 1 и закрываешь день полным зелёным набором автотестов!
- **Критическое правило тестировщика:** если какой-то тест падает из-за бага в чужом файле (`views_*.py`, `search.py`, `data_loader.py` и т.д.) — **НЕ редактируй чужие файлы**, чтобы «позеленить» тест! Сообщи о баге Lead.
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/karen-canvas
```
*(Если ветка уже существует: `git checkout feat/karen-canvas && git merge dev`.)*

### 3. Карта репозитория (что уже лежит в `dev`)

К твоему старту в `dev` уже смержены ВСЕ модули Wave 1:
- Suro: `settings.py`, `config/urls.py`, `api/urls.py`, `.env.example`
- Artush: `api/data_loader.py`, `api/validators.py`
- Mariam: `api/search.py`, `api/views_countries.py`
- Daniel: `api/regions.py`, `api/views_regions.py`
- Hayk: `api/views_health.py`, `api/views_country_detail.py`
- Svet: `backend/Dockerfile`, `backend/.dockerignore`, `nginx/nginx.conf`, `docker-compose.yml`

Контракт: [task-wave1.md](../../task-wave1.md). Безопасность: [SECURITY.md](../../SECURITY.md).

### 4. Границы файлов (строго!)

**МОЖНО создавать/изменять ТОЛЬКО этот файл:**
1. `backend/api/tests.py`

**НЕЛЬЗЯ:**
- Редактировать `settings.py`, `urls.py`, `views_*.py`, `data_loader.py`, `validators.py`, `search.py`, `regions.py`, `countries.json`, `Dockerfile`, `nginx.conf`, `docker-compose.yml`.
- Делать тесты, которым нужен интернет, запущенный `runserver`, Docker или Postgres. Все тесты запускаются офлайн через `django.test.SimpleTestCase` или `django.test.TestCase` и `self.client`.

### 5. Подробная пошаговая техническая спецификация (`backend/api/tests.py`)

Напиши чистый, читаемый набор тестов (минимум **15 тестовых методов**, сгруппированных в логические классы, например `HealthApiTests`, `CountriesListApiTests`, `CountryDetailApiTests`, `RegionsApiTests`, `SecurityAndConfigTests`), полностью покрывающий контракт [task-wave1.md](../../task-wave1.md) и [SECURITY.md](../../SECURITY.md):

1. **`HealthApiTests`:**
   - `GET /api/health` и `GET /api/health/` оба дают `200` и тело `{"status": "ok", "service": "atlas-api", "territories": 241}`.
   - `POST /api/health/` даёт `405` с ключом `"error"`.

2. **`CountriesListApiTests`:**
   - `GET /api/countries` и `GET /api/countries/` оба дают `200`, возвращают JSON-массив из `241` объекта, у каждого есть ключи `id`, `name`, `code`, `region`, `capital`, `centroidLon`, `centroidLat`, `geometry`.
   - `GET /api/countries/?q=armenia` возвращает список, где первый элемент — `Armenia` (`code == "AM"`, `capital == "Yerevan"`).
   - `GET /api/countries/?q=yerevan` находит `Armenia` по столице.
   - `GET /api/countries/?region=caucasus` возвращает только территории, у которых `'caucasus' in region.lower()`.
   - Комбинированный фильтр `?region=europe&q=paris` находит `France`.
   - `GET /api/countries/?slim=1` (и `?slim=true`) возвращает 241 объект, ни в одном нет ключа `geometry`; при этом повторный `GET /api/countries/` по-прежнему содержит `geometry` (кеш не мутирован!).
   - `GET /api/countries/?slim=invalid` даёт `400` с ключом `"error"`.
   - `GET /api/countries/?q=<101 символ>` и `?region=<101 символ>` дают `400`.
   - `POST /api/countries/` даёт `405`.

3. **`CountryDetailApiTests`:**
   - `GET /api/countries/051` и `/api/countries/051/` возвращают `200`, `Armenia` (`id == "051"`), с `geometry`.
   - `GET /api/countries/AM/` и `/api/countries/am/` возвращают `200`, `Armenia` (`capital == "Yerevan"`, не `American Samoa`!).
   - `GET /api/countries/ZW/?slim=1` возвращает `200`, `Zimbabwe` без `geometry`.
   - `GET /api/countries/ZW/?slim=wrong` возвращает `400`.
   - `GET /api/countries/UNKNOWN/` возвращает `404` и `{"error": "Country not found"}`.
   - `DELETE /api/countries/AM/` возвращает `405`.

4. **`RegionsApiTests`:**
   - `GET /api/regions` и `/api/regions/` возвращают `200`, `total_territories == 241`, `total_regions == 35`.
   - Сумма `count` по всем регионам строго равна `241`, список отсортирован по алфавиту, у каждого региона `1 <= len(sample_codes) <= 5` и нет дубликатов в `sample_codes`.
   - `POST /api/regions/` даёт `405`.

5. **`SecurityAndConfigTests`:**
   - Проверка `settings.DEBUG is False` (если `DJANGO_DEBUG` не задана в env) и наличие `'django.middleware.security.SecurityMiddleware'` в `settings.MIDDLEWARE`.
   - Проверка, что ответы `400`/`404`/`405` возвращают JSON с ключом `'error'` и НЕ содержат `'Traceback'`.
   - Проверка, что `Path Traversal`-попытка вроде `/api/countries/..%2Fsettings.py/` безопасно даёт `404`.

### 6. Команды самопроверки перед PR

```bash
cd backend
python manage.py check
python manage.py test -v 2
git status
git diff --name-only origin/dev...HEAD
```

### 7. Definition of Done (Ворота Lead)

Lead не мержит PR, пока не выполнено всё:
- `cd backend && python manage.py test -v 2` проходит 100% зелёным (все тесты `OK`, 0 ошибок, 0 пропусков, без сети).
- Покрыты все 4 эндпоинта, коды `200`/`400`/`404`/`405`, дубль `AM`, `slim=1`, неизменность кеша и правила [SECURITY.md](../../SECURITY.md).
- В `git diff` ровно 1 файл: `backend/api/tests.py`.

---

## English (AI Agent Prompt)

You are the AI agent for student **#7 Karen**, zone **`backend-tests`**, branch **`feat/karen-canvas`**, **Wave 1 (Day 1)**. Wait until **#8 Svet** is merged into `dev` (you are last in queue `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`). Merge fresh `dev` and open PR with `base: dev`. Never push `main`.

- **Allowed file ONLY:** `backend/api/tests.py`.
- **Forbidden:** modifying any production file (`settings.py`, `urls.py`, `views_*.py`, `data_loader.py`, `validators.py`, `search.py`, `regions.py`, `countries.json`, Docker/Nginx). If a real bug causes a test failure, report it to Lead rather than editing someone else's code.
- **Specifications:** write at least 15 offline Django tests (`SimpleTestCase` / `TestCase` + `self.client`, zero network/external DB) covering:
  - `/api/health` & `/api/health/` (200 with 241 territories, POST → 405);
  - `/api/countries` & `/api/countries/` (241 items & keys, `?q=armenia`, `?q=yerevan`, `?region=caucasus`, `?slim=1` without mutating cache, invalid `slim` → 400, >100-char `q`/`region` → 400, POST → 405);
  - `/api/countries/<identifier>/` (`051` → Armenia, `AM`/`am` → Armenia not American Samoa, `ZW/?slim=1`, invalid `slim` → 400, `UNKNOWN` → 404, DELETE → 405);
  - `/api/regions/` (`total_territories == 241`, `total_regions == 35`, counts sum to 241, sorted alphabetically, unique `sample_codes` <= 5, POST → 405);
  - Security checks (`SecurityMiddleware` enabled, no `'Traceback'` in error JSON, safe 404 on traversal-like input).
- **Done when:** `cd backend && python manage.py test -v 2` is 100% green and diff contains only `backend/api/tests.py`.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#7 Karen**-ի AI գործակալն ես, գոտին՝ **`backend-tests`**, ճյուղը՝ **`feat/karen-canvas`**, **Wave 1 (Օր 1)**։ Սպասիր **#8 Svet**-ի merge-ին `dev` (հերթում վերջինն ես)։ Ձուլիր թարմ `dev`-ը և բացիր PR `base: dev`։

- **Թույլատրված ֆայլ (ՄԻԱՅՆ 1 ֆայլ).** `backend/api/tests.py`։
- **Արգելված է.** փոխել ուրիշի կոդը՝ թեստը «կանաչացնելու» համար։ Եթե բագ գտնես, հաղորդիր Lead-ին։ Ցանց և արտաքին ԲԴ չօգտագործել։
- **Պահանջներ.** առնվազն 15 օֆլայն թեստ բոլոր 4 endpoint-ների համար (`200`/`400`/`404`/`405`, 241 տարածք, `Armenia`/`Yerevan`, `AM` կրկնություն, `slim=1`, քեշի անփոփոխություն, 35 տարածաշրջան, [SECURITY.md](../../SECURITY.md) ստուգումներ)։
- **Ավարտված է, երբ** `python manage.py test -v 2`-ը 100% կանաչ է և diff-ում միայն `backend/api/tests.py`-ն է։
