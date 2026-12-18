# AI Agent Prompt — #4 Hayk (`feat/hayk-gateway`)

> **RU:** Отдай файл агенту целиком. Ученик **#4 Hayk**. Волна **Wave 2**.  
> **EN:** Student **#4**. Wave **2**.  
> **HY:** Աշակերտ **#4**։ Wave **2**։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md)

`views_health.py` и `views_country_detail.py` уже в `dev`. Не трогать. Коммиты называй `feat(gateway): ...`, не `task wave 1`.

---

## Русский

### Роль

- **Ветка:** `feat/hayk-gateway` · **base:** `dev`.
- **Фаза A** после **Svet**: `frontend/components/GatewayOverlay.jsx` и `GatewayOverlay.css`. Не трогать `AtlasApp.jsx` и `atlasMap.js`.
- **Фаза B** после **Svet (док и хоткеи)**: ты собираешь финальный `frontend/components/AtlasApp.jsx` и добавляешь `frontend/app/responsive.css`. Это второй PR. До него Mariam уже положила базовый `AtlasApp` — ты его **дописываешь**, не выкидывая загрузку карты и Gateway.

```bash
git checkout dev && git pull origin dev
git checkout feat/hayk-gateway && git merge origin/dev
```

### Фаза A — Gateway

Компонент `GatewayOverlay({ phase, ready, loadError, onOpen })`.

Корень:

```jsx
<section className={gatewayClass} aria-label="Atlas Gateway">
```

`gatewayClass` = `'gateway'`

- плюс `is-opening`, если `phase` равен `opening`, `atlas` или `closing`
- плюс `is-gone`, если `phase === 'atlas'`

`.gateway-stage` с `aria-hidden="true"` — 8 слоёв, именно эти классы:

1. `.gw-glow`
2. `.gw-ring.gw-ring-a`
3. `.gw-ring.gw-ring-b` — пунктир, вращение 46s
4. `.gw-ring.gw-ring-c` — вращение 28s reverse
5. `.gw-ring.gw-ring-d`
6. `.gw-ticks` — `repeating-conic-gradient`, маска `radial-gradient`, вращение 80s
7. `.gw-core`
8. `.gw-meridian`

`.gateway-panel`:

- `.galaxy-badge` — текст `GATEWAY · 2D ATLAS`
- `<h1 className="galaxy-title">ATLAS</h1>`
- `<p className="galaxy-subtitle">The gateway opens onto a flat world map.</p>`
- кнопка `className="cta-btn" type="button" onClick={onOpen} disabled={!ready}`
  - текст: `loadError || (ready ? 'Open the Gateway' : 'Loading map')`
  - рядом inline SVG стрелки вправо
- `.gateway-meta` — три `<span>`: `241 territories`, `Pan and zoom`, `Natural Earth`

CSS (обязательные значения):

- секция на весь экран, `position: fixed; inset: 0; z-index: 40`; flex по центру; пока видна — ловит клики
- `.gateway.is-opening .gateway-stage`: анимация к `transform: scale(2.55); opacity: 0` за `1.05s` с `cubic-bezier(0.22, 1, 0.36, 1)`
- `.gateway.is-gone`: `pointer-events: none`
- `.galaxy-title`: градиентный текст (`background-clip: text`), от `--text-primary` к `--accent`
- `.cta-btn`: стекло, рамка `var(--glass-border-strong)`, hover чуть поднимает кнопку (`translateY(-2px)`)
- кольца: `border-radius: 50%`, размеры ступенью (например 100% / 78% / 56% / 34%), цвет `var(--accent)` с прозрачностью
- `@keyframes` с именами `spin`, `spinReverse`, `ticks`

Кнопка `disabled`, пока `ready === false`. После открытия слой не перехватывает карту.

Коммит: `feat(gateway): add atlas gateway overlay`.

### Фаза B — финальный AtlasApp и адаптив

Файлы: `frontend/components/AtlasApp.jsx`, `frontend/app/responsive.css`.

Сохрани из базового AtlasApp Mariam:

- `'use client'`
- состояния `phase`, `countries`, `loadError`, `hover`, `selected`, `coords`
- `fetchCountries`, создание `FlatAtlas`, `openGateway` (1050 ms до `atlas` и `interactive = true`), `returnToGateway`
- canvas `#scene-canvas` и `<GatewayOverlay>`

Добавь:

- импорты `TopHud`, `CountryTooltip`, `SelectedPanel`, `ControlDock`, `searchCountries`, `useAtlasHotkeys`
- `query`, `searchOpen`
- `matches = useMemo(() => searchCountries(countries, query), [countries, query])`
- `chooseCountry(country)` — записать `query` именем страны, закрыть список, `atlasRef.current?.select(country, true)`
- в `returnToGateway` дополнительно сбросить `hover`, `selected`, `query`, `searchOpen`, `coords = '2D Atlas'`
- `onClose` панели: `atlasRef.current?.select(null)` и `setSelected(null)`
- зум-кнопки вызывают `zoomBy(1.4)` / `zoomBy(1 / 1.4)`, reset — `reset()`, gateway — `returnToGateway`
- `useAtlasHotkeys` с `phaseRef` и этими колбэками
- HUD спрятан (`hidden`), пока `phase !== 'atlas'`

`responsive.css`:

`@media (max-width: 780px)`:

- `.gateway-stage` до `min(78vw, 420px)`
- `.search`: `order: 3; width: 100%`
- спрятать `.status-pills` и `.gesture-tip`
- `.selected-panel`: `top: 128px; left: 12px; right: 12px; bottom: auto`
- `.hud-controls` и `.ctrl-btn` компактнее (меньше padding)

`@media (prefers-reduced-motion: reduce)`:

- отключить вращение колец и пульсацию `.brand-dot` (`animation: none`)

Подключи `responsive.css` из `layout.jsx` **нельзя** — `layout.jsx` зона Suro. Импортируй `../app/responsive.css` из `AtlasApp.jsx`.

Коммит: `feat(gateway): wire atlas HUD and responsive layout`.

### Ворота

- `npm run build`
- desktop 1440 и mobile 390 без горизонтального скролла
- кнопка Gateway не активна, пока API не ответил

---

## English

**#4 Hayk**, `feat/hayk-gateway`.

**Phase A:** `GatewayOverlay.jsx` + `.css` only. Props `{ phase, ready, loadError, onOpen }`. Classes `gateway`, `is-opening` for opening/atlas/closing, `is-gone` for atlas. Eight stage layers (glow, rings a–d, ticks, core, meridian). Badge `GATEWAY · 2D ATLAS`, title `ATLAS`, subtitle `The gateway opens onto a flat world map.`, button text `loadError || (ready ? 'Open the Gateway' : 'Loading map')`, meta `241 territories` / `Pan and zoom` / `Natural Earth`. Opening animation `scale(2.55)` and `opacity: 0` in `1.05s` with `cubic-bezier(0.22, 1, 0.36, 1)`. `is-gone` sets `pointer-events: none`.

**Phase B:** extend `AtlasApp.jsx` (do not drop map loading) with TopHud, tooltip, selected panel, control dock, `searchCountries`, hotkeys, and `responsive.css` (max-width 780px and `prefers-reduced-motion`). Import the CSS from `AtlasApp.jsx`.

---

## Հայերեն

**#4 Hayk**, ճյուղ՝ `feat/hayk-gateway`։

**Ֆազա A.** Միայն Gateway էկրանը՝ 8 շերտ, կոճակ `Open the Gateway`, անջատված է մինչև քարտեզը բեռնվի։ Բացվելուց հետո շերտը չի փակում քարտեզը (`pointer-events: none`)։

**Ֆազա B.** Ավարտիր `AtlasApp.jsx`-ը (HUD, որոնում, tooltip, վահանակ, կոճակներ, hotkey) և `responsive.css` (մինչև 780px)։ `atlasMap.js`-ը չփոխել։
