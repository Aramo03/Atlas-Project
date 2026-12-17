# ATLAS — Wave 3 (Deploy · Docker · финальный Nginx · мелкие правки)

**RU** · **EN** · **HY**

## Русский

**Предусловие:** [Wave 2](task-wave2.md) закрыта — на `http://127.0.0.1:3000` полный ATLAS (Gateway, карта, HUD, хоткеи, mobile ≤780px).  
**Git:** [CONTRIBUTING.md](CONTRIBUTING.md) · **Список:** [TASK.md](TASK.md) · **Ошибки Wave 1:** [docs/fix.md](docs/fix.md)

### Цель Wave 3

Собрать **production-стек** на одном порту **`8080`**:

- `docker compose up --build` поднимает `backend` + `frontend` + `nginx`;
- `nginx`: gzip, security headers, `/api/` → `backend:8000`, `/` → `frontend:3000`;
- финальный smoke: API + UI + [SECURITY.md](SECURITY.md);
- только **мелкие правки** по списку Lead / [docs/fix.md](docs/fix.md) (без новых фич).

### Очередь merge Wave 3

```text
Lead → Suro → Karen → Lead (закрытие)
```

| # | Ученик | Ветка | Зона | Файлы |
|---|--------|--------|------|--------|
| 1 | Lead | `feat/lead` | release board | `docs/zones/lead/README.md`, чеклист закрытия |
| 2 | Suro | `feat/suro-platform` | prod infra | `docker-compose.yml`, `nginx/nginx.conf`, при необходимости импорты CSS в `frontend/app/globals.css` |
| 7 | Karen | `feat/karen-canvas` | backend regression | только прогон `python manage.py test` в CI/локально; без правок API, если тесты зелёные |

### Ворота закрытия Wave 3 (Lead)

- [ ] `cd backend && python manage.py check && python manage.py test -v 2` — зелёный
- [ ] `cd frontend && npm run build` — зелёный
- [ ] `docker compose config` валиден; при наличии Docker: `docker compose up --build -d`
- [ ] `http://localhost:8080/` — UI, `http://localhost:8080/api/health/` — `241` territories
- [ ] Сценарии: Gateway → Atlas → Search Armenia → Tooltip → Panel → Hotkeys → Mobile 390px
- [ ] [SECURITY.md](SECURITY.md) пройден

Подробные технические значения Nginx/Compose — в [docs/agents/01-lead.md](docs/agents/01-lead.md) (секция Wave 3, промпт Suro).

---

## English

**Prerequisite:** Wave 2 closed — full ATLAS on port 3000.  
**Goal:** production Docker Compose on **port 8080** (backend + frontend + nginx), final QA, small fixes only.  
**Queue:** `Lead → Suro → Karen → Lead (closure)`.

---

## Հայերեն

**Նախապայման.** Wave 2-ը փակված է, ամբողջ UI-ը աշխատում է։  
**Նպատակ.** production Docker Compose **`8080`** պորտով, վերջնական ստուգումներ, միայն փոքր ուղղումներ։  
**Հերթ.** `Lead → Suro → Karen → Lead`։