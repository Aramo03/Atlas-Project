# AI Agent Prompt — #7 Karen (`feat/karen-canvas`)

> **RU:** Отдай файл агенту целиком. Ученица **#7 Karen**. Волна **Wave 3**.  
> **EN:** Student **#7**. Wave **3**.  
> **HY:** Աշակերտ **#7**։ Wave **3**։

**Контракт:** [task-wave3.md](../../task-wave3.md) · **Frontend (закрыт):** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md)

`backend/api/tests.py` уже в `dev` (23 теста). Не ломай их и не правь чужие Python-модули.

---

## Русский

### Роль

- **Ветка:** `feat/karen-canvas` · **base:** `dev`.
- **Wave 3** после **Suro (compose + nginx)**: регрессионный прогон backend после deploy.
- Новых файлов карты и панели нет. Wave 2 (`atlasMap.js`, `SelectedPanel`) закрыта.

```bash
git checkout dev && git pull origin dev
git checkout feat/karen-canvas && git merge origin/dev
```

### Wave 3 — регрессия backend

1. Дождись merge Suro в `dev`.
2. Запусти:

```bash
cd backend
python manage.py check
python manage.py test -v 2
```

3. Если все 23 теста зелёные — **не меняй API**. Можно открыть пустой/docs-only PR только если Lead попросит зафиксировать прогон. Обычно достаточно отчёта Lead.
4. Если тест упал из-за deploy — сообщи Lead, не чини чужие файлы в одиночку.

Дополнительно после `docker compose up`: `GET http://localhost:8080/api/health/` должен вернуть `territories: 241`.

### Ворота

- `python manage.py test -v 2` зелёный
- API-контракт Wave 1 не изменён
- `countries.json` не тронут

---

## English

**#7 Karen**, `feat/karen-canvas`. Wave 2 map and selected panel are done.

**Wave 3:** after Suro merges Compose/Nginx, rerun `python manage.py check` and `python manage.py test -v 2`. If all 23 tests stay green, do not edit the API. Confirm `http://localhost:8080/api/health/` returns 241 territories.

---

## Հայերեն

**#7 Karen**, ճյուղ՝ `feat/karen-canvas`։ Wave 2-ը փակ է։

**Wave 3.** Suro-ի deploy-ից հետո կրկնիր `python manage.py test -v 2`։ Եթե 23 թեստը կանաչ է, API-ն մի փոխիր։ Ստուգիր `http://localhost:8080/api/health/` (`241`)։

---

## Архив — Wave 2 (закрыта)

Фаза A: `FlatAtlas` в `atlasMap.js`. Фаза B: `SelectedPanel`. Спека: [task-wave2.md](../../task-wave2.md).
