# Security Policy — ATLAS

**RU** · **EN** · **HY**

## Русский

### 1. Секреты и конфигурация

- **Никогда не коммить секреты** в git: реальные `DJANGO_SECRET_KEY`, пароли, API-токены, приватные ключи и файлы `.env` / `.env.local`.
- В репозитории разрешён только шаблон `backend/.env.example` с пустыми или явно учебными заглушками.
- `DEBUG` в Django **по умолчанию обязан быть `False`**. Включение `DEBUG=True` допускается только локально через переменную окружения `DJANGO_DEBUG=True` и никогда не хардкодится в `settings.py`.
- `ALLOWED_HOSTS` читается из переменной окружения `DJANGO_ALLOWED_HOSTS` (для локального запуска/учебного контейнера допустим fallback, но без отключения проверок `SecurityMiddleware`).

### 2. Безопасность Backend (Django & API)

- Все публичные эндпоинты ATLAS — **только чтение (`GET`)**. На `POST`, `PUT`, `PATCH`, `DELETE` сервер обязан отвечать `405 Method Not Allowed`.
- Все входные query-параметры (`q`, `region`, `slim`, `identifier`) проходят строгую валидацию через `backend/api/validators.py`:
  - максимальная длина текстовых параметров `q` и `region` — **100 символов** (иначе `400 Bad Request`);
  - параметр `slim` принимает только `""`, `"0"`, `"false"`, `"1"`, `"true"` (регистронезависимо), любое другое значение — `400 Bad Request`;
  - длина `identifier` ограничена, никаких операций с файловой системой по `identifier` (защита от Path Traversal).
- Запрещены `eval()`, `exec()`, `pickle`, `subprocess` с `shell=True`, сырой SQL и динамическая загрузка произвольных файлов.
- Ошибки `400` / `404` / `405` возвращают лаконичный JSON (`{"error": "..."}`) без stack trace, путей файловой системы и внутренних переменных.
- Файл `backend/data/countries.json` открывается по фиксированному `Path(__file__).resolve().parent.parent / 'data' / 'countries.json'` в режиме чтения.

### 3. Безопасность инфраструктуры (Docker & Nginx)

- Контейнеры запускаются без лишних привилегий и без проброса `.env` или локальной БД внутрь образа (используйте `.dockerignore`).
- `nginx/nginx.conf` обязан выставлять базовые заголовки безопасности:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- Не открывать лишние порты наружу: наружу в `docker-compose.yml` публикуется только Nginx (`8080:80`).

### 4. Безопасность Frontend (будущие волны и общие правила)

- Запрещены `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval`, `new Function`.
- Никакие секреты не попадают в клиентский бандл (`NEXT_PUBLIC_*` — только для несекретной конфигурации).
- Зависимости устанавливаются строго из закреплённых версий (`package.json` / `requirements.txt`); не добавлять непроверенные пакеты.

### 5. Обязательный чеклист безопасности для каждого PR

Перед открытием PR (и перед merge со стороны Lead) проверить:

- [ ] В `git diff` нет `.env`, ключей, токенов и `db.sqlite3`.
- [ ] `DEBUG` не захардкожен в `True`.
- [ ] Новые/изменённые API-ручки принимают только `GET` и валидируют query-параметры (ограничение длины и допустимых значений).
- [ ] Нет `eval`, `exec`, `shell=True`, `innerHTML`, `dangerouslySetInnerHTML`.
- [ ] Ошибки 400/404/405 не раскрывают traceback или внутренние пути.
- [ ] Ветка мержится только в `dev`, не в `main`.

### 6. Сообщение об уязвимости

Если найдена уязвимость или утечка секрета:
1. **Не публикуй** секрет или эксплойт в публичном Issue/PR.
2. Немедленно сообщи Lead / преподавателю лично.
3. Отозвать скомпрометированный ключ и исправить проблему отдельным PR в `dev`.

---

## English

### 1. Secrets & Configuration

- **Never commit secrets** to git: real `DJANGO_SECRET_KEY` values, passwords, API tokens, private keys, or `.env` / `.env.local` files.
- Only `backend/.env.example` with empty or placeholder values is allowed in version control.
- Django `DEBUG` **must default to `False`**. Enabling `DEBUG=True` is allowed only via local environment variable `DJANGO_DEBUG=True` and must never be hardcoded.
- Read `ALLOWED_HOSTS` from `DJANGO_ALLOWED_HOSTS` and keep Django's `SecurityMiddleware` enabled.

### 2. Backend & API Hardening

- All ATLAS endpoints are **read-only (`GET`)**. Non-GET requests (`POST`, `PUT`, `PATCH`, `DELETE`) must return `405 Method Not Allowed`.
- Validate all query parameters (`q`, `region`, `slim`) and path parameters (`identifier`) through `backend/api/validators.py`:
  - enforce max length of **100 characters** on `q` and `region` (`400 Bad Request` otherwise);
  - accept only `""`, `"0"`, `"false"`, `"1"`, `"true"` (case-insensitive) for `slim` (`400` otherwise);
  - never construct file paths from user input (prevent Path Traversal).
- Forbid `eval()`, `exec()`, `pickle`, `subprocess(..., shell=True)`, raw SQL, and dynamic file loading.
- Return minimal JSON error bodies (`{"error": "..."}`) with no stack traces or filesystem paths.

### 3. Infrastructure & Frontend Hygiene

- Use `.dockerignore` so `.env`, `db.sqlite3`, `node_modules`, and `__pycache__` never enter images.
- Expose only Nginx (`8080:80`) externally in `docker-compose.yml` and set `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- Forbid `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval`, and unpinned third-party packages.

### 4. PR Security Checklist

Before opening or merging any PR:
- [ ] No `.env`, secrets, tokens, or `db.sqlite3` in `git diff`.
- [ ] `DEBUG` is not hardcoded to `True`.
- [ ] Endpoints enforce `GET`-only and strict query validation.
- [ ] No `eval`, `exec`, `shell=True`, `innerHTML`, or `dangerouslySetInnerHTML`.
- [ ] Errors return clean JSON with no tracebacks.
- [ ] PR targets `dev`, never `main`.

### 5. Reporting a Vulnerability

Do **not** open a public issue with exploit details or leaked keys. Report directly to Lead / the instructor so keys can be rotated and fixed privately via `dev`.

---

## Հայերեն

### 1. Գաղտնիքներ և կարգավորումներ

- **Երբեք git չկոմիտ անել գաղտնիքներ**՝ իրական `DJANGO_SECRET_KEY`, գաղտնաբառեր, token-ներ, մասնավոր բանալիներ և `.env` / `.env.local` ֆայլեր։
- Ռեպոզիտորիայում թույլատրվում է միայն `backend/.env.example` օրինակ ֆայլը՝ դատարկ կամ ուսումնական արժեքներով։
- Django-ի `DEBUG`-ը **լռելյայն պետք է լինի `False`**։ `settings.py`-ում `DEBUG = True` չգրել։
- Միացված պահել `SecurityMiddleware`-ը և `ALLOWED_HOSTS`-ը կարդալ env-ից։

### 2. Backend և API անվտանգություն

- ATLAS-ի բոլոր endpoint-ները **միայն կարդալու համար են (`GET`)**։ `POST`/`PUT`/`PATCH`/`DELETE` հարցումներին պատասխանել `405 Method Not Allowed`։
- Բոլոր query պարամետրերը (`q`, `region`, `slim`) ստուգել `backend/api/validators.py`-ով.
  - `q` և `region` դաշտերի առավելագույն երկարությունը **100 նիշ** է (հակառակ դեպքում՝ `400 Bad Request`);
  - `slim`-ը ընդունում է միայն `""`, `"0"`, `"false"`, `"1"`, `"true"` (այլ արժեքը՝ `400`);
  - օգտատիրոջ մուտքով ֆայլային ուղի չկառուցել (Path Traversal-ի բացառում)։
- Արգելված են `eval()`, `exec()`, `pickle`, `shell=True`, հում SQL, `innerHTML` և `dangerouslySetInnerHTML`։
- `400`/`404`/`405` սխալները վերադարձնում են կարճ JSON (`{"error": "..."}`)՝ առանց traceback-ի։

### 3. Docker և Nginx

- Օգտագործել `.dockerignore`, որ `.env`-ը, `db.sqlite3`-ը և քեշերը image չմտնեն։
- `nginx/nginx.conf`-ում պարտադիր ավելացնել `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`։
- Դրսից բացել միայն Nginx-ի `8080:80` պորտը։

### 4. PR անվտանգության ստուգացանկ

- [ ] `git diff`-ում չկան `.env`, բանալիներ և `db.sqlite3`։
- [ ] `DEBUG`-ը `True` չէ։
- [ ] Endpoint-ները միայն `GET` են և ունեն մուտքի վալիդացիա։
- [ ] Չկան `eval`, `exec`, `shell=True`, `innerHTML`, `dangerouslySetInnerHTML`։
- [ ] PR-ը բացված է դեպի `dev`, ոչ `main`։

### 5. Խոցելիության մասին հաղորդում

Խոցելիություն կամ գաղտնիքի արտահոսք հայտնաբերելու դեպքում հանրային Issue չբացել. անմիջապես տեղեկացնել Lead-ին կամ դասախոսին։
