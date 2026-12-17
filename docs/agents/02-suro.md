# AI Agent Prompt — Wave 1 — #2 Suro (`platform`)

> **RU:** Скопируй и отдай этот файл своему AI-агенту целиком. Номер ученика: **2** (совпадает с [TASK.md](../../TASK.md) и [task-wave1.md](../../task-wave1.md)).  
> **EN:** Hand this entire file to your AI coding agent. Student number: **2**.  
> **HY:** Այս ֆայլն ամբողջությամբ տուր քո AI գործակալին։ Աշակերտի համարը՝ **2**։

> **АКТИВНА WAVE 2 (Frontend).** Контракт: [task-wave2.md](../../task-wave2.md). Замечания Wave 1: [docs/fix.md](../fix.md). Подробные шаги Wave 2 — [01-lead.md](01-lead.md) (секции 4–5).

---

## Русский (Подробный промпт для AI-агента)

### 1. Кто ты и твоя роль в очереди

Ты — AI-агент ученика **#2 Suro**, зона **`platform`**, ветка **`feat/suro-platform`**, волна **Wave 1 (День 1 · Backend JSON API)**.

- **Очередь merge Wave 1:** `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`.
- **После кого ты мержишься:** после **Lead** (ты **первый** среди разработчиков!). От чистоты твоей конфигурации и маршрутизации зависят все 6 следующих учеников.
- **Базовая ветка PR:** `dev`. В `main` не пушить, `--force` не делать. Один PR = одна зона.

### 2. Команды Git перед началом работы

```bash
git checkout dev
git pull origin dev
git checkout -b feat/suro-platform
```
*(Если ветка `feat/suro-platform` уже существует: `git checkout feat/suro-platform && git merge dev`.)*

### 3. Карта репозитория (что уже есть в `dev`)

- `backend/manage.py` — стандартный entrypoint с `DJANGO_SETTINGS_MODULE = 'config.settings'`.
- `backend/requirements.txt` — `Django==5.1.4`, `gunicorn==23.0.0` (других пакетов не нужно и добавлять нельзя).
- `backend/config/__init__.py`, `backend/config/wsgi.py`.
- `backend/api/__init__.py`, `backend/api/apps.py` (`ApiConfig`, `name = 'api'`).
- `backend/data/countries.json` — датасет Natural Earth (241 территория, ~3.96 МБ). **НЕ редактировать!**
- Контракт волны: [task-wave1.md](../../task-wave1.md). Политика безопасности: [SECURITY.md](../../SECURITY.md).

### 4. Границы файлов (строго!)

**МОЖНО создавать/изменять ТОЛЬКО эти файлы:**
1. `backend/config/settings.py`
2. `backend/config/urls.py`
3. `backend/api/urls.py`
4. `backend/.env.example`
5. Начальные 501-заглушки (чтобы `api/urls.py` импортировался без ошибок, а следующие ученики правили каждый свой файл без единого конфликта):
   - `backend/api/views_health.py`
   - `backend/api/views_countries.py`
   - `backend/api/views_country_detail.py`
   - `backend/api/views_regions.py`

**НЕЛЬЗЯ:**
- Писать бизнес-логику загрузчика (`data_loader.py`), валидатора (`validators.py`), поиска (`search.py`), регионов (`regions.py`) или реальную реализацию эндпоинтов — это зоны Artush, Mariam, Daniel и Hayk.
- Создавать модели БД, миграции, подключать Django Admin, DRF или Postgres.
- Трогать `backend/data/countries.json`, `backend/requirements.txt`, `README.md`, `TASK.md`, `SECURITY.md`, `docs/`.
- Создавать `Dockerfile`, `nginx.conf`, `docker-compose.yml` (это зона Svet) или `tests.py` (это зона Karen).
- Коммитить `.env` или `db.sqlite3`.

### 5. Подробная пошаговая техническая спецификация

#### Шаг 1. `backend/config/settings.py`
Реализуй чистый, безопасный конфиг Django 5, соблюдая [SECURITY.md](../../SECURITY.md):
- `BASE_DIR = Path(__file__).resolve().parent.parent`
- `SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'atlas-local-dev-insecure-key-change-me')` — реальный prod-секрет в код не хардкодить!
- `DEBUG = os.environ.get('DJANGO_DEBUG', 'False').strip().lower() in ('1', 'true', 'yes')` — **по умолчанию строго `False`!**
- `ALLOWED_HOSTS`: читать `os.environ.get('DJANGO_ALLOWED_HOSTS', '*')`, разбивать по запятой, убирать пробелы и пустые элементы; если список пуст — `['localhost', '127.0.0.1']`.
- `INSTALLED_APPS = ['api.apps.ApiConfig']`
- `MIDDLEWARE = ['django.middleware.security.SecurityMiddleware', 'django.middleware.common.CommonMiddleware']`
- `ROOT_URLCONF = 'config.urls'`
- `WSGI_APPLICATION = 'config.wsgi.application'`
- `DATABASES`: оставить SQLite `{'default': {'ENGINE': 'django.db.backends.sqlite3', 'NAME': BASE_DIR / 'db.sqlite3'}}` — это нужно для встроенного test runner Django (`python manage.py test`).
- `TEMPLATES`: минимальная конфигурация `DjangoTemplates` с `DIRS: []`, `APP_DIRS: True`, `context_processors: []`.
- `LANGUAGE_CODE = 'en-us'`, `TIME_ZONE = 'UTC'`, `USE_I18N = True`, `USE_TZ = True`, `STATIC_URL = 'static/'`, `DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'`.
- `APPEND_SLASH = False` (необязательно, но безопасно — так как мы явно объявляем маршруты и со слешем, и без слеша).

#### Шаг 2. `backend/.env.example`
Создай файл-шаблон без реальных секретов:
```dotenv
# Copy to .env for local development (never commit .env)
DJANGO_SECRET_KEY=replace-with-random-secret-key
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
```

#### Шаг 3. `backend/config/urls.py`
```python
from django.urls import include, path

urlpatterns = [
    path('api/', include('api.urls')),
]
```

#### Шаг 4. `backend/api/urls.py`
Подключи ВСЕ 4 эндпоинта контракта Wave 1 (каждый — **и без завершающего слеша, и со слешем**, итого 8 `path(...)` записей):
- `path('health', views_health.health, name='api-health-noslash')`
- `path('health/', views_health.health, name='api-health')`
- `path('countries', views_countries.country_list, name='api-countries-noslash')`
- `path('countries/', views_countries.country_list, name='api-countries')`
- `path('countries/<str:identifier>', views_country_detail.country_detail, name='api-country-detail-noslash')`
- `path('countries/<str:identifier>/', views_country_detail.country_detail, name='api-country-detail')`
- `path('regions', views_regions.region_list, name='api-regions-noslash')`
- `path('regions/', views_regions.region_list, name='api-regions')`

**ВАЖНО:** После твоего PR файл `backend/api/urls.py` больше никто не редактирует! Убедись, что имена функций (`health`, `country_list`, `country_detail`, `region_list`) и имя параметра `<str:identifier>` точны до символа!

#### Шаг 5. Четыре файла-заглушки (`views_*.py`)
Создай 4 минимальных файла, чтобы `python manage.py check` и запуск сервера сразу работали:
- `backend/api/views_health.py` → `def health(request): return JsonResponse({'error': 'Not implemented yet'}, status=501)`
- `backend/api/views_countries.py` → `def country_list(request): return JsonResponse({'error': 'Not implemented yet'}, status=501)`
- `backend/api/views_country_detail.py` → `def country_detail(request, identifier): return JsonResponse({'error': 'Not implemented yet'}, status=501)`
- `backend/api/views_regions.py` → `def region_list(request): return JsonResponse({'error': 'Not implemented yet'}, status=501)`

### 6. Требования безопасности ([SECURITY.md](../../SECURITY.md))

- `DEBUG` по умолчанию строго `False`.
- В `settings.py` включён `SecurityMiddleware`.
- В `git diff` нет `.env`, `db.sqlite3` и реальных секретных ключей.
- Нет `eval`, `exec`, `pickle`, `shell=True`.

### 7. Команды самопроверки перед PR

```bash
cd backend
python manage.py check
python -c "import os, django; os.environ['DJANGO_SETTINGS_MODULE']='config.settings'; django.setup(); from django.conf import settings; assert settings.DEBUG is False; from django.urls import resolve; assert resolve('/api/health').func.__name__=='health'; assert resolve('/api/health/').func.__name__=='health'; assert resolve('/api/countries').func.__name__=='country_list'; assert resolve('/api/countries/').func.__name__=='country_list'; assert resolve('/api/countries/AM').func.__name__=='country_detail'; assert resolve('/api/countries/AM/').func.__name__=='country_detail'; assert resolve('/api/regions').func.__name__=='region_list'; assert resolve('/api/regions/').func.__name__=='region_list'; print('ALL SURO CHECKS PASSED')"
git status
git diff --name-only origin/dev...HEAD
```

### 8. Definition of Done (Ворота Lead)

Lead не мержит PR, пока одновременно не выполнено всё:
- `python manage.py check` завершается с `System check identified no issues (0 silenced)`.
- `settings.DEBUG` равен `False` при отсутствии переменной `DJANGO_DEBUG`.
- Все 8 маршрутов резолвятся на правильные функции в `views_health.py`, `views_countries.py`, `views_country_detail.py`, `views_regions.py`.
- В `git diff` только 8 разрешённых файлов, нет бизнес-логики эндпоинтов, нет `.env` и нет правок `countries.json`.

---

## English (AI Agent Prompt)

You are the AI agent for student **#2 Suro**, zone **`platform`**, branch **`feat/suro-platform`**, **Wave 1 (Day 1)**. Merge base: `dev` (immediately after Lead; first code PR in queue `Lead → Suro → Artush → Mariam → Daniel → Hayk → Svet → Karen`). Never push `main`.

- **Allowed files ONLY:** `backend/config/settings.py`, `backend/config/urls.py`, `backend/api/urls.py`, `backend/.env.example`, and the four minimal 501 stub files: `backend/api/views_health.py` (`health`), `backend/api/views_countries.py` (`country_list`), `backend/api/views_country_detail.py` (`country_detail(request, identifier)`), `backend/api/views_regions.py` (`region_list`).
- **Forbidden:** real endpoint implementations, `data_loader.py`, `validators.py`, `search.py`, `regions.py`, `tests.py`, `Dockerfile`/`nginx.conf`, DB models/migrations, editing `countries.json` or `requirements.txt`.
- **Requirements:**
  1. `settings.py` reads `DJANGO_SECRET_KEY`, `DJANGO_DEBUG` (defaults strictly to `False`), and `DJANGO_ALLOWED_HOSTS` from `os.environ`; enables `SecurityMiddleware` + `CommonMiddleware`; installs `api.apps.ApiConfig`; keeps SQLite for Django's test runner.
  2. `config/urls.py` mounts `path('api/', include('api.urls'))`.
  3. `api/urls.py` registers all 4 endpoints both with and without trailing slashes (`health`, `countries`, `countries/<str:identifier>`, `regions` — 8 patterns total) pointing to the 4 stub views so later students never conflict on `urls.py`.
  4. `backend/.env.example` documents env vars with non-secret placeholders only.
- **Done when:** `python manage.py check` reports 0 issues, `settings.DEBUG is False` by default, all 8 routes resolve cleanly, and [SECURITY.md](../../SECURITY.md) passes.

---

## Հայերեն (AI գործակալի հրահանգ)

Դու աշակերտ **#2 Suro**-ի AI գործակալն ես, գոտին՝ **`platform`**, ճյուղը՝ **`feat/suro-platform`**, **Wave 1 (Օր 1)**։ PR-ի base-ը `dev` է (Lead-ից անմիջապես հետո, հերթի առաջին կոդը)։ `main` չpush անել։

- **Թույլատրված ֆայլեր (ՄԻԱՅՆ սրանք).** `backend/config/settings.py`, `backend/config/urls.py`, `backend/api/urls.py`, `backend/.env.example`, և 4 մինիմալ 501 stub ֆայլ՝ `views_health.py` (`health`), `views_countries.py` (`country_list`), `views_country_detail.py` (`country_detail`), `views_regions.py` (`region_list`)։
- **Արգելված է.** գրել endpoint-ների իրական լոգիկան, `data_loader.py`, `validators.py`, `search.py`, `regions.py`, `tests.py`, Docker/Nginx, ԲԴ մոդելներ, փոփոխել `countries.json`-ը կամ կոմիտ անել `.env`։
- **Պահանջներ.** `DEBUG`-ը լռելյայն խիստ `False` է (`DJANGO_DEBUG`), `SecurityMiddleware`-ը միացված է, `api/urls.py`-ում միացված են բոլոր 4 հասցեները՝ և `/` նշանով, և առանց դրա (8 route)։
- **Ավարտված է, երբ** `python manage.py check`-ը 0 սխալ ունի, `DEBUG`-ը `False` է, բոլոր 8 route-երը ճիշտ են resolve լինում, և [SECURITY.md](../../SECURITY.md)-ի ստուգացանկը անցած է։
