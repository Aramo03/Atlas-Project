# AI Agent Prompt — #5 Mariam (`feat/mariam-search`)

> **RU:** Отдай файл агенту целиком. Ученица **#5 Mariam**. Волна **Wave 2**. Ветка **только** `feat/mariam-search` (не `feat/mariam-countries_search`).  
> **EN:** Student **#5**. Branch must be `feat/mariam-search`. Wave **2**.  
> **HY:** Աշակերտ **#5**։ Ճյուղը միայն `feat/mariam-search`։ Wave **2**։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md)

`search.py` и `views_countries.py` уже в `dev`. Не трогать backend.

---

## Русский

### Роль

- **Ветка:** `feat/mariam-search` · **base:** `dev`.
- **Фаза A** после **Hayk (Gateway)**: только `frontend/components/AtlasApp.jsx` — базовая сборка карты и Gateway. Файл мог быть пустой заглушкой Suro: **замени** тело, не оставляй вторую копию компонента.
- **Фаза B** после **Artush (searchCountries)**: `frontend/components/TopHud.jsx` и `TopHud.css`. В фазе B **не меняй** `AtlasApp.jsx` — его финально собирает Hayk.

```bash
git checkout dev && git pull origin dev
git checkout -B feat/mariam-search
git merge origin/dev
```

Если старая ветка `feat/mariam-countries_search` ещё есть — не открывай из неё PR.

### Фаза A — базовый `AtlasApp.jsx`

`'use client'`.

Импорты:

- `useEffect, useRef, useState` из `'react'`
- `fetchCountries` из `'../lib/api'`
- `FlatAtlas, formatCoords` из `'../lib/atlasMap'`
- `GatewayOverlay` из `'./GatewayOverlay'`

Состояния:

- `phase`: `'gateway' | 'opening' | 'atlas' | 'closing'`, старт `'gateway'`
- `countries` — массив, старт `[]`
- `loadError` — `''`
- `hover` — `null`
- `selected` — `null`
- `coords` — `'2D Atlas'`
- `phaseRef` всегда равен текущему `phase` (отдельный `useEffect`)
- `canvasRef`, `atlasRef`

`useEffect` загрузки:

- `AbortController`
- `fetchCountries(controller.signal)` → `setCountries`
- ошибка не `AbortError` → `setLoadError('The country API is not ready.')`
- cleanup: `controller.abort()`

`useEffect` карты, зависимость `[countries]`:

- выйти, если нет `countries.length` или `canvasRef.current`
- `const atlas = new FlatAtlas(canvasRef.current, countries)`
- `atlasRef.current = atlas`
- `atlas.onHover = (hit, x, y) => { ... }` — обновлять `coords` через `formatCoords(hit.lat, hit.lon)` и `hover` **только если** `phaseRef.current === 'atlas'`; если `hit` пустой, `coords` можно оставить или вернуть к `'2D Atlas'`
- `atlas.onSelect = (country) => { if (phaseRef.current === 'atlas') setSelected(country) }`
- `window.addEventListener('resize', () => atlas.resize())`
- cleanup: снять resize, `atlas.destroy()`, `atlasRef.current = null`

`openGateway()`:

- `setPhase('opening')`
- через **1050 ms**: `setPhase('atlas')`, `atlasRef.current.interactive = true`

`returnToGateway()`:

- `setPhase('closing')`
- сбросить `hover`, `selected`, `coords = '2D Atlas'`
- `atlasRef.current.interactive = false`
- через **40 ms**: `setPhase('gateway')`, `atlasRef.current?.reset()`

Рендер:

```jsx
<div id="app" className={phase === 'gateway' || phase === 'closing' ? 'is-gateway' : 'is-atlas'}>
  <canvas id="scene-canvas" ref={canvasRef} />
  <GatewayOverlay
    phase={phase}
    ready={countries.length > 0}
    loadError={loadError}
    onOpen={openGateway}
  />
</div>
```

Коммит: `feat(search): mount atlas app and gateway phases`.

Ворота: `npm run build`. На `http://127.0.0.1:3000/` при запущенном Django видна карта под Gateway. «Open the Gateway» включает pan, zoom, hover и выбор кликом.

### Фаза B — `TopHud`

Только два файла. Не импортируй HUD внутрь AtlasApp (это сделает Hayk).

Props:

`{ hidden, query, onQueryChange, searchOpen, onSearchOpenChange, matches, onSelectCountry, coords }`

```jsx
<header className={hidden ? 'hud-top hud-hidden' : 'hud-top'}>
```

1. `.brand`
   - `.brand-dot` — круг 8px, цвет `#38bdf8`, `@keyframes pulseDot` (opacity/scale)
   - `.brand-name` — `ATLAS`, шрифт Space Grotesk
   - `.brand-sub` — `2D World Atlas`
2. `.search`
   - `<input type="search" aria-label="Find a country" placeholder="Find a country" autoComplete="off" spellCheck={false} value={query} onChange=... onFocus={() => onSearchOpenChange(true)} />`
   - `onKeyDown`: `Enter` и есть `matches[0]` → `onSelectCountry(matches[0])`
   - `<ul className="search-results" hidden={!searchOpen || !matches.length}>`
   - кнопки `.search-item`, `type="button"`, `onMouseDown` (не click — чтобы blur инпута не закрыл список раньше выбора) → `onSelectCountry(country)`
   - внутри `<span>{country.name}</span><small>{country.capital}</small>`
   - **key** строго `` `${country.id}-${country.name}` `` (у `id="036"` две территории)
3. `.status-pills`
   - пилюля `Flat map` и `.pill-dot` цвета `#34d399`
   - пилюля `.pill.mono` с `{coords}`

CSS шапки:

- `position: fixed; top: 16px; left: 16px; right: 16px; z-index: 25`
- `display: flex; align-items: center; gap: 16px`
- стекло: `background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 16px; padding: 10px 14px; backdrop-filter: blur(16px)`
- `.search` растёт (`flex: 1`), инпут без своей тяжёлой рамки, цвет `var(--text-primary)`, фон прозрачный
- `.search-results`: абсолютный список под инпутом, `max-height: 280px; overflow: auto`
- `.pill` — скругление 999px, текст `var(--text-secondary)`

Коммит: `feat(search): add top HUD country search`.

### Ворота

- Enter и клик по подсказке вызывают `onSelectCountry`
- в консоли нет предупреждения React о дублирующемся key для `036`
- нет `dangerouslySetInnerHTML`

---

## English

**#5 Mariam**, branch **`feat/mariam-search`** only, base `dev`.

**Phase A:** replace `frontend/components/AtlasApp.jsx`. Load `/api/countries` via `fetchCountries`. Mount `FlatAtlas` on `#scene-canvas`. Phases: `gateway → opening (1050ms) → atlas` with `interactive = true`, and `closing (40ms) → gateway` plus `reset()`. Hover updates `formatCoords` only in phase `atlas`. Render `GatewayOverlay` with `ready={countries.length > 0}` and `loadError` `The country API is not ready.`

**Phase B:** `TopHud.jsx` + `TopHud.css` only. Do not edit `AtlasApp` in this PR. Header brand `ATLAS` / `2D World Atlas`, search input, results list, pills `Flat map` and coords. React key `` `${country.id}-${country.name}` ``. Enter selects `matches[0]`.

---

## Հայերեն

**#5 Mariam**, ճյուղը՝ **`feat/mariam-search`** (ոչ `feat/mariam-countries_search`)։

**Ֆազա A.** `AtlasApp.jsx`՝ բեռնել երկրները, դնել `FlatAtlas`, Gateway-ի փուլերը (`opening` 1050մվ, հետո ինտերակտիվ քարտեզ)։

**Ֆազա B.** Միայն `TopHud`՝ որոնում, Enter, ցանկ։ `key`-ը `` `${id}-${name}` `` է, որ `036` կրկնօրինակը warning չտա։ `AtlasApp.jsx`-ը այս PR-ում չփոխել։
