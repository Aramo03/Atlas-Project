# ATLAS — Wave 3 (Deploy · Docker · Nginx · финальный QA)

**RU** · **EN** · **HY**

## Русский

**Подробно:** [task-wave3.md](task-wave3.md)  
**Frontend (закрыт):** [task-wave2.md](task-wave2.md)  
**Разбор ошибок Wave 1:** [docs/fix.md](docs/fix.md)  
**Git:** [CONTRIBUTING.md](CONTRIBUTING.md) · **Безопасность:** [SECURITY.md](SECURITY.md) · **Доска Lead:** [docs/zones/lead/README.md](docs/zones/lead/README.md)

**Wave 1 (Backend)** и **Wave 2 (весь Frontend)** закрыты в `dev`. Полный ATLAS работает на `http://127.0.0.1:3000`.

Текущая работа — **Wave 3**: production-стек на порту **`8080`** (`backend` + `frontend` + `nginx`) и финальный QA. Новых фич нет — только deploy и мелкие правки.

### Очередь merge Wave 3

`Lead → Suro → Karen → Lead (закрытие)`

| # | Имя | Ветка | Зона (Wave 3) | Агент |
|---|-----|--------|---------------|--------|
| 1 | Lead | `feat/lead` | Доска, ворота, закрытие волны | [01-lead.md](docs/agents/01-lead.md) |
| 2 | Suro | `feat/suro-platform` | `docker-compose.yml`, `nginx/nginx.conf`, CSS-импорты при необходимости | [02-suro.md](docs/agents/02-suro.md) |
| 7 | Karen | `feat/karen-canvas` | Регрессия `python manage.py test` после deploy | [07-karen.md](docs/agents/07-karen.md) |
| 3 | Artush | `feat/artush-data` | Wave 2 закрыта, новых файлов нет | [03-artush.md](docs/agents/03-artush.md) |
| 4 | Hayk | `feat/hayk-gateway` | Wave 2 закрыта, новых файлов нет | [04-hayk.md](docs/agents/04-hayk.md) |
| 5 | Mariam | `feat/mariam-search` | Wave 2 закрыта, новых файлов нет | [05-mariam.md](docs/agents/05-mariam.md) |
| 6 | Daniel | `feat/daniel-regions` | Wave 2 закрыта, новых файлов нет | [06-daniel.md](docs/agents/06-daniel.md) |
| 8 | Svet | `feat/svet-controls` | Wave 2 закрыта; nginx/compose в Wave 3 ведёт Suro | [08-svet.md](docs/agents/08-svet.md) |

---

## English

**Detail:** [task-wave3.md](task-wave3.md). **Frontend (closed):** [task-wave2.md](task-wave2.md). **Wave 1 fix list:** [docs/fix.md](docs/fix.md).

**Wave 1 and Wave 2 are closed on `dev`.** Full ATLAS runs on port 3000.

**Wave 3** = production Docker Compose + Nginx on **port 8080** and final QA. No new features.

**Queue:** `Lead → Suro → Karen → Lead (closure)`.

---

## Հայերեն

**Մանրամասն՝** [task-wave3.md](task-wave3.md)։ **Frontend (փակված)՝** [task-wave2.md](task-wave2.md)։ **Wave 1 սխալներ՝** [docs/fix.md](docs/fix.md)։

**Wave 1-ը և Wave 2-ը փակված են `dev`-ում։** Ամբողջ ATLAS-ը աշխատում է 3000 պորտով։

**Wave 3** = production Docker Compose + Nginx **`8080`** պորտով և վերջնական ստուգում։ Նոր ֆիչեր չկան։

**Հերթ.** `Lead → Suro → Karen → Lead`։

---

## Архив — Wave 2 (весь Frontend, закрыта)

См. [task-wave2.md](task-wave2.md). Фаза A: Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam. Фаза B: Artush → Mariam → Daniel → Karen → Svet → Hayk. После merge Hayk Lead закрыл волну: `npm run build`, 23 backend-теста, Gateway → карта → поиск Armenia → tooltip → панель → хоткеи → mobile 390px.

## Архив — Wave 1 (Backend JSON API, закрыта)

См. [task-wave1.md](task-wave1.md). Все 8 PR в `dev`: #3 Lead, #2 Suro, #4 Artush, #5 Mariam, #6 Daniel, #7 Hayk, #8 Svet, #9 Karen.
