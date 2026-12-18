# ATLAS — Wave 2 (День 2 · весь Frontend — карта, Gateway, HUD, адаптив)

**RU** · **EN** · **HY**

## Русский

**Git:** [CONTRIBUTING.md](CONTRIBUTING.md) · **Короткий список:** [TASK.md](TASK.md) · **Backend заморожен** · **Ошибки Wave 1:** [docs/fix.md](docs/fix.md) · **Deploy (следующая волна):** [task-wave3.md](task-wave3.md)

Wave 2 собирает **весь клиент ATLAS** на **Next.js 15 / React 19**: Canvas-карта (`FlatAtlas`, `d3-geo`), Gateway, поиск, tooltip, панель выбора, Control Dock, горячие клавиши, адаптив **≤780px**. Backend в `dev` **не ломаем** и не переписываем.

Подробное задание каждого ученика (фаза A и фаза B, файлы, функции, ворота) лежит в его файле:

- [#2 Suro](docs/agents/02-suro.md)
- [#3 Artush](docs/agents/03-artush.md)
- [#4 Hayk](docs/agents/04-hayk.md)
- [#5 Mariam](docs/agents/05-mariam.md)
- [#6 Daniel](docs/agents/06-daniel.md)
- [#7 Karen](docs/agents/07-karen.md)
- [#8 Svet](docs/agents/08-svet.md)

Файл отдаётся AI-агенту целиком. Backend не менять.

### Очередь merge Wave 2 (два прохода, один волновой релиз)

```text
Фаза A (ядро карты):
  Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam

Фаза B (HUD и полировка UI):
  Artush → Mariam → Daniel → Karen → Svet → Hayk
```

Почему два прохода: после фазы A есть рабочая карта под Gateway; фаза B добавляет поиск/HUD без блокировки карты.

### Границы файлов (ноль пересечений внутри одной фазы)

**Фаза A**

| # | Ученик | Ветка | Файлы |
|---|--------|--------|--------|
| 2 | Suro | `feat/suro-platform` | `frontend/package.json`, `next.config.js`, `app/layout.jsx`, `app/page.jsx`, `app/globals.css`, `lib/api.js`, `Dockerfile`, `.dockerignore`, пустой stub `components/AtlasApp.jsx` |
| 3 | Artush | `feat/artush-data` | `frontend/lib/geoUtils.js` |
| 6 | Daniel | `feat/daniel-regions` | `frontend/lib/atlasRenderer.js` |
| 7 | Karen | `feat/karen-canvas` | `frontend/lib/atlasMap.js`, stub `frontend/lib/atlasInteractions.js` |
| 8 | Svet | `feat/svet-controls` | `frontend/lib/atlasInteractions.js` |
| 4 | Hayk | `feat/hayk-gateway` | `components/GatewayOverlay.jsx`, `GatewayOverlay.css` |
| 5 | Mariam | `feat/mariam-search` | `components/AtlasApp.jsx` (базовая оркестрация) |

**Фаза B**

| # | Ученик | Файлы |
|---|--------|--------|
| 3 | Artush | `frontend/lib/searchCountries.js`, `tooltipPosition.js` |
| 5 | Mariam | `components/TopHud.jsx`, `TopHud.css` |
| 6 | Daniel | `components/CountryTooltip.jsx`, `CountryTooltip.css` |
| 7 | Karen | `components/SelectedPanel.jsx`, `SelectedPanel.css` |
| 8 | Svet | `components/ControlDock.jsx`, `ControlDock.css`, `lib/useAtlasHotkeys.js` |
| 4 | Hayk | `components/AtlasApp.jsx` (финальная сборка), `app/responsive.css` |

### Дизайн-токены (обязательны)

```css
:root {
  --bg-space: #03050c;
  --glass-bg: rgba(8, 14, 30, 0.68);
  --glass-border: rgba(120, 180, 255, 0.22);
  --glass-border-strong: rgba(96, 210, 255, 0.45);
  --text-primary: #f1f6ff;
  --text-secondary: #98b0d4;
  --accent: #38bdf8;
  --accent-glow: rgba(56, 189, 248, 0.35);
  --violet: #a78bfa;
}
```

Шрифты: Google Fonts `Inter` (300..700), `Space Grotesk` (400..700).

### Локальная разработка

```bash
# Терминал 1 — backend (уже в dev)
cd backend && python manage.py runserver

# Терминал 2 — frontend (после PR Suro)
cd frontend && npm install && npm run dev
# UI: http://127.0.0.1:3000/  (rewrite /api → backend)
```

### Ворота закрытия Wave 2 (Lead)

После merge **Hayk (фаза B)** на свежем `dev`:

- [ ] `cd frontend && npm run build` — без ошибок
- [ ] `cd backend && python manage.py test` — по-прежнему зелёный (backend не тронут)
- [ ] Gateway → Open → pan/zoom → hover → click/dblclick → search «Armenia» → tooltip → panel → hotkeys
- [ ] Ширина 390px — без горизонтального скролла и наложений
- [ ] Чеклист [SECURITY.md](SECURITY.md) для frontend (нет `dangerouslySetInnerHTML`, секретов в бандле)

Затем Lead открывает [task-wave3.md](task-wave3.md).

---

## English

Wave 2 delivers the **complete ATLAS frontend** (map core + HUD + responsive). Backend stays frozen on `dev`.  
**Merge queue:** Phase A `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`, then Phase B `Artush → Mariam → Daniel → Karen → Svet → Hayk`.  
**Details:** [docs/agents/01-lead.md](docs/agents/01-lead.md) sections 4–5. **Wave 1 fixes:** [docs/fix.md](docs/fix.md).

---

## Հայերեն

Wave 2-ը հավաքում է **ամբողջ frontend ATLAS-ը** (քարտեզ + Gateway + HUD + ադապտիվ)։ Backend-ը `dev`-ում չի փոխվում։  
**Merge հերթ.** Ֆազա A՝ `Lead → Suro → Artush → Daniel → Karen → Svet → Hayk → Mariam`, Ֆազա B՝ `Artush → Mariam → Daniel → Karen → Svet → Hayk`։  
Մանրամասներ՝ [docs/agents/01-lead.md](docs/agents/01-lead.md), Wave 1 սխալներ՝ [docs/fix.md](docs/fix.md)։