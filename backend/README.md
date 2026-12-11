# ATLAS Backend (Django 5 · JSON API)

**RU** · **EN** · **HY**

## Русский

Каталог backend-приложения ATLAS. Источник данных — `backend/data/countries.json` (241 территория, формат Natural Earth GeoJSON). База данных для чтения территорий не используется; SQLite нужен только для стандартного test runner Django (`python manage.py test`).

- Контракт и распределение файлов Волны 1: [../task-wave1.md](../task-wave1.md)
- Правила Git и PR: [../CONTRIBUTING.md](../CONTRIBUTING.md)
- Политика безопасности: [../SECURITY.md](../SECURITY.md)
- Брифы агентов: [../docs/agents/](../docs/agents/)

**Не редактировать `backend/data/countries.json` в PR учеников.**

## English

ATLAS backend directory. The data source is `backend/data/countries.json` (241 territories, Natural Earth GeoJSON). No database models are used for reading territories; SQLite is kept only for Django's test runner (`python manage.py test`).

- Wave 1 contract and file ownership: [../task-wave1.md](../task-wave1.md)
- Git and PR workflow: [../CONTRIBUTING.md](../CONTRIBUTING.md)
- Security policy: [../SECURITY.md](../SECURITY.md)
- Agent briefs: [../docs/agents/](../docs/agents/)

**Do not modify `backend/data/countries.json` in student pull requests.**

## Հայերեն

ATLAS backend-ի պանակն է։ Տվյալների աղբյուրը `backend/data/countries.json` ֆայլն է (241 տարածք, Natural Earth GeoJSON)։ Տարածքները կարդալու համար տվյալների բազայի մոդելներ չեն օգտագործվում. SQLite-ը մնում է միայն Django-ի թեստերը (`python manage.py test`) աշխատեցնելու համար։

- Ալիք 1-ի պայմանագիրը և ֆայլերի բաշխումը՝ [../task-wave1.md](../task-wave1.md)
- Git և PR կանոններ՝ [../CONTRIBUTING.md](../CONTRIBUTING.md)
- Անվտանգության քաղաքականություն՝ [../SECURITY.md](../SECURITY.md)
- Գործակալների հրահանգներ՝ [../docs/agents/](../docs/agents/)

**Աշակերտների PR-ներում `backend/data/countries.json` ֆայլը չփոփոխել։**
