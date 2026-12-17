# ATLAS — Wave 2 (весь Frontend)

**RU** · **EN** · **HY**

## Русский

**Подробно:** [task-wave2.md](task-wave2.md)  
**Deploy (следующий этап):** [task-wave3.md](task-wave3.md)  
**Разбор ошибок Wave 1:** [docs/fix.md](docs/fix.md)  
**Git:** [CONTRIBUTING.md](CONTRIBUTING.md) · **Безопасность:** [SECURITY.md](SECURITY.md) · **Доска Lead:** [docs/zones/lead/README.md](docs/zones/lead/README.md)

**Wave 1 (Backend) закрыта в `dev`.** Backend API, Docker/Nginx (Day 1), 23 офлайн-теста — готовы. **Новый код — только `frontend/`.**

Текущая работа — **Wave 2**: полный клиент ATLAS (карта + Gateway + HUD + хоткеи + mobile). **Wave 3** — только deploy (`8080`) и мелкие правки.

### Очередь merge Wave 2

**Фаза A:** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`  
**Фаза B:** `Artush → Mariam → Daniel → Karen → Svet → Hayk`

| # | Имя | Ветка | Зона (Wave 2) | Агент |
|---|-----|--------|---------------|--------|
| 1 | Lead | `feat/lead` | Доска, ворота, без кода фич | [01-lead.md](docs/agents/01-lead.md) |
| 2 | Suro | `feat/suro-platform` | Next.js каркас, токены, `api.js`, frontend Dockerfile | [02-suro.md](docs/agents/02-suro.md) |
| 3 | Artush | `feat/artush-data` | `geoUtils.js` → затем search/tooltip libs | [03-artush.md](docs/agents/03-artush.md) |
| 6 | Daniel | `feat/daniel-regions` | `atlasRenderer.js` → `CountryTooltip` | [06-daniel.md](docs/agents/06-daniel.md) |
| 7 | Karen | `feat/karen-canvas` | `atlasMap.js` → `SelectedPanel` | [07-karen.md](docs/agents/07-karen.md) |
| 8 | Svet | `feat/svet-controls` | `atlasInteractions.js` → Control Dock + hotkeys | [08-svet.md](docs/agents/08-svet.md) |
| 4 | Hayk | `feat/hayk-gateway` | `GatewayOverlay` → финальный `AtlasApp` + responsive | [04-hayk.md](docs/agents/04-hayk.md) |
| 5 | Mariam | `feat/mariam-search` | базовый `AtlasApp` → `TopHud` | [05-mariam.md](docs/agents/05-mariam.md) |

---

## English

**Detail:** [task-wave2.md](task-wave2.md). **Deploy:** [task-wave3.md](task-wave3.md). **Wave 1 fix list:** [docs/fix.md](docs/fix.md).

**Wave 1 is closed on `dev`.** Work only under `frontend/` unless Lead approves a backend bugfix.

**Wave 2** = complete frontend. **Wave 3** = production Docker/Nginx on port 8080 + small fixes.

**Phase A queue:** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`  
**Phase B queue:** `Artush → Mariam → Daniel → Karen → Svet → Hayk`

---

## Հայերեն

**Մանրամասն՝** [task-wave2.md](task-wave2.md)։ **Deploy՝** [task-wave3.md](task-wave3.md)։ **Wave 1 սխալներ՝** [docs/fix.md](docs/fix.md)։

**Wave 1-ը փակված է `dev`-ում։** Նոր կոդը՝ միայն `frontend/`։

**Wave 2** = ամբողջ frontend, **Wave 3** = deploy + փոքր ուղղումներ։

**Ֆազա A.** `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`  
**Ֆազա B.** `Artush → Mariam → Daniel → Karen → Svet → Hayk`

---

## Архив — Wave 1 (Backend JSON API, закрыта)

См. [task-wave1.md](task-wave1.md). Все 8 PR в `dev`: #3 Lead, #2 Suro, #4 Artush, #5 Mariam, #6 Daniel, #7 Hayk, #8 Svet, #9 Karen.