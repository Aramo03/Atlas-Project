# AI Agent Prompt — #7 Karen (`feat/karen-canvas`)

> **RU:** Отдай файл агенту целиком. Ученица **#7 Karen**. Волна **Wave 2**.  
> **EN:** Student **#7**. Wave **2** frontend.  
> **HY:** Աշակերտ **#7**։ Wave **2**։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md)

`backend/api/tests.py` уже в `dev` (23 теста). Не ломай их и не правь чужие Python-модули.

---

## Русский

### Роль

- **Ветка:** `feat/karen-canvas` · **base:** `dev`.
- **Фаза A** после **Daniel**: `frontend/lib/atlasMap.js` и однострочный stub `frontend/lib/atlasInteractions.js`.
- **Фаза B** после **Daniel tooltip**: `frontend/components/SelectedPanel.jsx` и `SelectedPanel.css`.
- В `atlasMap.js` **нельзя** писать drag, wheel, flyTo, zoom — это Svet.

```bash
git checkout dev && git pull origin dev
git checkout feat/karen-canvas && git merge origin/dev
```

### Фаза A — `FlatAtlas`

`frontend/lib/atlasInteractions.js` ровно:

```js
export function bindAtlasInteractions() {
  return () => {};
}
```

Svet заменит этот файл целиком. После своего PR фазы A ты его не редактируешь.

`frontend/lib/atlasMap.js`:

Импорты:

- `{ geoBounds, geoContains, geoGraticule10, geoNaturalEarth1, geoPath }` из `'d3-geo'`
- `{ clamp, formatCoords, inBox, paletteFor }` из `'./geoUtils'`
- `{ paintBase, paintHighlight, paintLabel }` из `'./atlasRenderer'`
- `{ bindAtlasInteractions }` из `'./atlasInteractions'`
- `export { formatCoords };`

`export class FlatAtlas`:

**Конструктор `(canvas, countries)`** сохраняет:

`canvas`, `countries`, `interactive = false`, `onHover = null`, `onSelect = null`, `ctx = canvas.getContext('2d')`, offscreen `landCanvas` + `landCtx`, `projection = geoNaturalEarth1()`, `path = geoPath(this.projection)`, `graticule = geoGraticule10()`, `colors = new Map()`, `bounds = new Map()`, `dpr = 1`, `width = 0`, `height = 0`, `baseScale = 0`, `baseTranslate = [0, 0]`, `landDirty = true`, `hover = null`, `selected = null`, `anim = 0`.

Цвета: для каждого `country` палитра `paletteFor(country.region)`, индекс `i % palette.length`, `colors.set(country.id, color)`.

Границы: `id="036"` есть у Australia и у Ashmore and Cartier Is. Нельзя хранить bounds только по `id`. Ключ bounds: сам объект `country` или `` `${country.id}:${country.name}` ``. В `paintBase` по-прежнему `colors.get(country.id)`.

Для каждой страны посчитай `geoBounds(country.feature)` и площадь (можно через `geoBounds` или запасённое поле `area`, если его нет — оцени по ширине×высоте bbox). `pick` сортирует совпадения по **возрастанию площади**.

**`resize()`**

- запомнить относительный зум `scale / baseScale` и географический центр `projection.invert([width/2, height/2])`, если размер уже был ненулевой
- `dpr = Math.min(window.devicePixelRatio || 1, 2)`
- выставить `canvas` и `landCanvas`: css-размер = размер родителя/окна, `width/height` атрибуты = css × `dpr`
- `projection.fitExtent([[28, 28], [width - 28, height - 28]], { type: 'Sphere' })`
- сохранить `baseScale = projection.scale()`, `baseTranslate = projection.translate()`
- если был предыдущий центр и зум — восстановить их через `projection.scale` / `translate` вокруг того же lon/lat
- `landDirty = true; this.render()`

**`local(clientX, clientY)`** → `[clientX - rect.left, clientY - rect.top]`.

**`clampView()`** — сфера остаётся в viewport с `margin = 36` (сдвигать `translate`, не давать карте уехать целиком). Используй `clamp` из geoUtils.

**`pick(clientX, clientY)`**

- перевести точку в `[lon, lat]` через `projection.invert`
- если invert пустой — `null`
- собрать страны, у которых `inBox(lon, lat, bounds)` и `geoContains(country.feature, [lon, lat])`
- сортировка по возрастанию площади
- вернуть `{ country: hits[0] ?? null, lon, lat }`

**`select(country, focus = false)`** — `this.selected = country`, `render()`, `this.onSelect?.(country)`, если `country && focus && typeof this.focus === 'function'` вызвать `this.focus(country)`.

**`render()`**

- если `width < 2 || height < 2` — выход
- если `landDirty`: `paintBase` на `landCtx` с `{ ctx: landCtx, width, height, dpr, path, graticule, countries, colors }`, затем `landDirty = false`
- нарисовать `landCanvas` на `ctx` (`setTransform(dpr,...)`, `drawImage`)
- если `hover && hover !== selected`: `paintHighlight` с заливкой `rgba(125, 211, 252, 0.38)`, обводкой `#d7f4ff`, шириной `1.4`
- если `selected`: заливка `rgba(232, 200, 114, 0.42)`, обводка `#f6e7b2`, ширина `1.8`, затем `paintLabel`

В конце конструктора: `this.unbindInteractions = bindAtlasInteractions(this); this.resize();`

**`destroy()`** — `this.unbindInteractions?.()` и снять `resize` с window, если вешала сама (слушатель resize может повесить AtlasApp; не дублируй, если его вешает Mariam).

Коммит: `feat(canvas): add FlatAtlas map core`.

### Фаза B — панель выбранной страны

`SelectedPanel.jsx`, props `{ selected, onClose }`.

```jsx
<div className={selected ? 'selected-panel' : 'selected-panel hidden'}>
```

- `.selected-eyebrow`: текст `SELECTED TERRITORY`
- `.selected-row`: `.tooltip-code` (код), `.selected-name` (имя)
- `.selected-details`: `` `${selected.region} · Capital: ${selected.capital}` ``
- кнопка `.icon-close`, текст `×`, `type="button"`, `title="Close"`, `onClick={onClose}`

Если `selected` нет — панель с классом `hidden` (не падать на `selected.region`).

CSS desktop:

- `position: fixed; bottom: 96px; left: 24px; min-width: 260px; max-width: 320px; z-index: 18`
- стекло: `background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 16px; padding: 14px 16px`
- `.selected-panel.hidden { display: none; }` или `opacity: 0; pointer-events: none`
- `.icon-close`: без рамки, цвет `var(--text-secondary)`, курсор pointer

Коммит: `feat(canvas): add selected territory panel`.

### Ворота

- `npm run build` зелёный на обеих фазах
- Australia и Ashmore and Cartier Is. имеют разные bounds
- клик по стране открывает панель, `×` вызывает `onClose`

---

## English

**#7 Karen**, `feat/karen-canvas`.

**Phase A:** `frontend/lib/atlasMap.js` plus a one-line `atlasInteractions.js` stub `export function bindAtlasInteractions() { return () => {}; }`. Class `FlatAtlas`: Natural Earth, offscreen land cache, `resize` keeping center, `clampView` margin 36, `pick` smallest area first, `select`, `render`, `destroy`. Colors keyed by `country.id` for Daniel's `paintBase`. Bounds keyed by country object or `` `${id}:${name}` `` so Australia and Ashmore do not overwrite each other. Do not implement drag, wheel, or flyTo.

**Phase B:** `SelectedPanel` with eyebrow `SELECTED TERRITORY`, name, `` `${region} · Capital: ${capital}` ``, close button `×`. Desktop position `bottom: 96px; left: 24px; z-index: 18`.

---

## Հայերեն

**#7 Karen**, ճյուղ՝ `feat/karen-canvas`։

**Ֆազա A.** `FlatAtlas` դասը `atlasMap.js`-ում և դատարկ `bindAtlasInteractions` stub։ Քաշել/զում չգրել (դա Svet-ի գոտին է)։ `036` id-ով երկու երկիր ունեն առանձին bounds։

**Ֆազա B.** `SelectedPanel`՝ `SELECTED TERRITORY`, անուն, մայրաքաղաք, `×` կոճակ։ Backend թեստերը չփչացնել։
