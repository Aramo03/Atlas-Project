# AI Agent Prompt — #8 Svet (`feat/svet-controls`)

> **RU:** Отдай файл агенту целиком. Ученик **#8 Svet**. Волна **Wave 2**.  
> **EN:** Student **#8**. Wave **2**.  
> **HY:** Աշակերտ **#8**։ Wave **2**։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md)

Nginx и Dockerfile backend уже в `dev` (Wave 1). В Wave 2 их не менять. Финальный прокси на фронт — Wave 3, только если Lead отдельно попросит (зона Suro).

---

## Русский

### Роль

- **Ветка:** `feat/svet-controls` · **base:** `dev`.
- **Фаза A** после **Karen**: заменить stub, только `frontend/lib/atlasInteractions.js`.
- **Фаза B** после **Karen (SelectedPanel)**: `frontend/components/ControlDock.jsx`, `ControlDock.css`, `frontend/lib/useAtlasHotkeys.js`.
- Не переписывать `atlasRenderer.js`, `geoUtils.js`, `atlasMap.js`, `backend/`.

```bash
git checkout dev && git pull origin dev
git checkout feat/svet-controls && git merge origin/dev
```

### Фаза A — `bindAtlasInteractions(atlas)`

`export function bindAtlasInteractions(atlas)` вешает методы на экземпляр и слушатели на `atlas.canvas`. Возвращает `cleanup`.

Методы:

1. `atlas.cancelAnim()` — `cancelAnimationFrame(atlas.anim)`, `atlas.anim = 0`.
2. `atlas.flyTo(scale, translate)` — анимация **760 ms**, easing `1 - Math.pow(1 - t, 3)`. На кадре: `projection.scale(scale)`, `projection.translate(translate)`, `landDirty = true`, `atlas.render()`. Хранить id кадра в `atlas.anim`.
3. `atlas.zoomAt(x, y, factor)` — `cancelAnim()`. Новый scale клампить в `[baseScale * 0.9, baseScale * 22]`. Масштаб вокруг точки `(x, y)` (точка под курсором остаётся на месте). Затем `clampView()`, `landDirty = true`, `render()`.
4. `atlas.zoomBy(factor)` — `zoomAt(atlas.width / 2, atlas.height / 2, factor)`.
5. `atlas.reset()` — `flyTo(atlas.baseScale, atlas.baseTranslate)`.
6. `atlas.focus(country)` — временно `fitExtent` с `pad = 78` по `country.feature`. Scale ограничить `[baseScale * 1.35, baseScale * 12]`. Центр по `[country.centroidLon, country.centroidLat]`. Вернуть проекцию к состоянию до fit и вызвать `flyTo(scale, translate)` в посчитанную цель. Не оставлять карту в промежуточном fit.

Слушатели на `atlas.canvas`:

- `wheel`, `{ passive: false }`. Если `!atlas.interactive` — выход. `preventDefault()`. `delta` из `deltaY`. Множитель `Math.exp(-delta * 0.00115)` передать в `zoomAt` в локальных координатах курсора.
- `pointerdown`: только `event.button === 0`. `cancelAnim()`, режим `dragging`, запомнить точку и translate, класс `is-dragging` на canvas, `setPointerCapture`.
- `pointermove`: если `dragging` — сдвинуть `projection.translate`, `clampView()`, `landDirty = true`, `render()`, копить `moved`. Иначе `pick`, обновить `atlas.hover`, класс `is-country` если страна есть, `render()` при смене страны, `atlas.onHover?.(hit, event.clientX, event.clientY)`.
- `pointerup`: снять `dragging` и класс `is-dragging`. Если `moved < 6` — `armClick`: таймер **240 ms**. Первый клик → `select(country, false)`. Второй клик в окне таймера → `select(country, Boolean(country))` (фокус/зум).
- `pointerleave`: если не `dragging` — `hover = null`, снять `is-country`, `render()`, `onHover?.(null, 0, 0)`.

`cleanup()`: `cancelAnim()`, очистить `clickTimer`, снять все 5 слушателей.

Коммит: `feat(controls): add map pan zoom and click gestures`.

### Фаза B — док и хоткеи

#### `ControlDock.jsx`

Props: `{ hidden, onZoomIn, onZoomOut, onReset, onReturnGateway }`.

```jsx
<nav className={hidden ? 'hud-controls hud-hidden' : 'hud-controls'} aria-label="Atlas controls">
```

Кнопки `type="button"`:

| Класс | title | Действие |
| --- | --- | --- |
| `ctrl-btn primary` | `Zoom in (+)` | `onZoomIn` — лупа с `+` |
| `ctrl-btn` | `Zoom out (-)` | `onZoomOut` — лупа с `-` |
| `ctrl-btn` | `Fit the whole world (R)` | `onReset` |
| `ctrl-divider` |  | не кнопка |
| `ctrl-btn galaxy-btn` | `Return to the Atlas gateway (G)` | `onReturnGateway` |

Под nav:

```jsx
<div className={hidden ? 'gesture-tip hud-hidden' : 'gesture-tip'}>
  Drag to pan · Scroll to zoom · Click a country · Double-click to frame it
</div>
```

Иконки — inline SVG, без внешних картинок и без `dangerouslySetInnerHTML`.

CSS: док снизу по центру, `position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 20`; стекло `var(--glass-bg)` и рамка `var(--glass-border)`; `.ctrl-btn.primary` с акцентом `var(--accent)`; `.galaxy-btn` с фиолетовым `var(--violet)`.

#### `useAtlasHotkeys.js`

`export function useAtlasHotkeys({ phaseRef, onOpenGateway, onReturnGateway, onClearSelection, onBlurSearch, onZoomIn, onZoomOut, onReset })`.

`useEffect` на `keydown`:

- если цель — `HTMLInputElement` или `HTMLTextAreaElement`: обработать только `Escape` (`blur()` и `onBlurSearch()`), остальные клавиши не перехватывать
- фаза `phaseRef.current === 'gateway'`: `Enter` или `g`/`G` → `onOpenGateway()`
- фаза `'atlas'`: `g`/`G` → `onReturnGateway()`; `Escape` → `onClearSelection()`; `+` или `=` → `onZoomIn()`; `-` или `_` → `onZoomOut()`; `r`/`R` → `onReset()`

В cleanup снять слушатель с `window`.

Коммит: `feat(controls): add control dock and keyboard shortcuts`.

### Ворота

- `npm run build`
- `destroy()` снимает слушатели и RAF
- буква, набранная в поиске, не вызывает `G`/`R`

---

## English

**#8 Svet**, `feat/svet-controls`.

**Phase A:** replace `frontend/lib/atlasInteractions.js`. `bindAtlasInteractions(atlas)` adds `cancelAnim`, `flyTo` (760ms cubic-out), `zoomAt` (scale clamp `0.9×`–`22×` base), `zoomBy`, `reset`, `focus` (pad 78, scale `1.35×`–`12×`). Canvas listeners: wheel (`passive: false`, `exp(-delta * 0.00115)`), pointer down/move/up/leave. Click vs double-click via a 240ms timer (`moved < 6`). Return a cleanup that removes all five listeners and the animation frame.

**Phase B:** `ControlDock` (zoom in, zoom out, whole world, gateway) and `useAtlasHotkeys`. Ignore `g`/`r`/`+` while an input is focused; `Escape` blurs the search field.

---

## Հայերեն

**#8 Svet**, ճյուղ՝ `feat/svet-controls`։

**Ֆազա A.** `atlasInteractions.js`՝ քաշել, անիվով զում, մեկ/կրկնակի սեղմում, `flyTo` 760մվ, `focus`։ `destroy`-ը պետք է հանի listener-ները։

**Ֆազա B.** `ControlDock` (4 կոճակ) և `useAtlasHotkeys`։ Որոնման դաշտում `G`/`R` չպետք է աշխատեն որպես hotkey։ Backend և nginx չփոխել։
