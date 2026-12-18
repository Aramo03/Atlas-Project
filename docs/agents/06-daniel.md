# AI Agent Prompt — #6 Daniel (`feat/daniel-regions`)

> **RU:** Отдай файл агенту целиком. Ученик **#6 Daniel**. Волна **Wave 2**. В прошлом PR не удаляй чужой код «дописыванием снизу» — файл должен содержать одну реализацию.  
> **EN:** Student **#6**. Wave **2**. Replace files cleanly; do not leave duplicate functions.  
> **HY:** Աշակերտ **#6**։ Wave **2**։ Ֆայլում նույն ֆունկցիան երկու անգամ մի թող։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md)

`backend/api/regions.py` уже в `dev`. Не трогать backend.

---

## Русский

### Роль

- **Ветка:** `feat/daniel-regions` · **base:** `dev`.
- **Фаза A** после **Artush**: только `frontend/lib/atlasRenderer.js`.
- **Фаза B** после **Mariam (TopHud)**: `frontend/components/CountryTooltip.jsx` и `CountryTooltip.css`.
- Два отдельных PR.

```bash
git checkout dev && git pull origin dev
git checkout feat/daniel-regions && git merge origin/dev
```

### Фаза A — `frontend/lib/atlasRenderer.js`

Три чистые функции. Без `document`, `window`, слушателей и побочных эффектов.

#### `export function paintBase({ ctx, width, height, dpr, path, graticule, countries, colors })`

1. `ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);`
2. Фон: `fillStyle = '#03050c'`, прямоугольник `0,0,width,height`.
3. `path.context(ctx)`; `{ type: 'Sphere' }` залить `#0b1c2c`.
4. Вертикальный `createLinearGradient(0, 0, 0, height)` поверх океана:
   - `0` → `rgba(28, 74, 112, 0.35)`
   - `0.55` → `rgba(8, 28, 48, 0)`
   - `1` → `rgba(6, 18, 32, 0.25)`
   снова залить `{ type: 'Sphere' }` этим градиентом.
5. `graticule`: `strokeStyle = 'rgba(186, 214, 230, 0.16)'`, `lineWidth = 0.7`, `path(graticule)`, `stroke()`.
6. Каждая страна: `fillStyle = colors.get(country.id) ?? '#3d7a68'`, `path(country.feature)`, `fill()`.
7. Общие границы: `lineWidth = 0.8`, `strokeStyle = 'rgba(236, 246, 242, 0.38)'`, `lineJoin = 'round'`, обвести все `country.feature`.
8. Контур сферы: `strokeStyle = 'rgba(232, 200, 114, 0.55)'`, `lineWidth = 1.4`, обвести `{ type: 'Sphere' }`.

#### `export function paintHighlight({ ctx, path, country, fill, stroke, width })`

`path.context(ctx)`. Если нет `country?.feature` — выход. Залить `country.feature` цветом `fill`, обвести `stroke` с `lineWidth = width`.

#### `export function paintLabel({ ctx, projection, width, height, country })`

`[x, y] = projection([country.centroidLon, country.centroidLat])`. Если точки нет или `x`/`y` вне `[12, width - 12]` × `[12, height - 12]` — выход.

- `font = '600 13px "Space Grotesk", sans-serif'`
- `textAlign = 'center'`, `textBaseline = 'middle'`
- обводка: `lineWidth = 4`, `strokeStyle = 'rgba(4, 10, 18, 0.82)'`, `strokeText(country.name, x, y)`
- заливка: `fillStyle = '#f7fbff'`, `fillText(country.name, x, y)`

Коммит: `feat(regions): add canvas map renderer`.

### Фаза B — tooltip

Ждать, пока в `dev` есть `computeTooltipStyle` и `formatCoords`.

`frontend/components/CountryTooltip.jsx`:

- `'use client'`
- props: `{ hover }`
- `hover` — объект или `null`. Если есть, в нём страна (`hover.country` или сам объект с `name`) и координаты курсора `x`, `y`, плюс `lat`/`lon` если их передал AtlasApp. Бери поля так: `const country = hover?.country ?? hover`
- `style = computeTooltipStyle(hover ? { x: hover.x, y: hover.y } : null, window.innerWidth, window.innerHeight)` только на клиенте (если `window` нет — без style)
- корень:

```jsx
<div
  className={hover ? 'country-tooltip visible' : 'country-tooltip'}
  aria-hidden={hover ? 'false' : 'true'}
  style={style}
>
```

Внутри, когда `country` есть:

- `.tooltip-header`: `.tooltip-code` (`country.code`), `.tooltip-name` (`country.name`), `.tooltip-region` (`country.region`)
- `.tooltip-meta` из двух колонок: подпись `Capital` / значение `country.capital`; подпись `Coordinates` / значение `formatCoords` по широте и долготе курсора или центроида, класс `.mono`
- `.tooltip-hint`: текст `Click to select · Double-click to zoom in`

`CountryTooltip.css`:

- `.country-tooltip`: `position: fixed; top: 0; left: 0; min-width: 228px; max-width: 280px; pointer-events: none; z-index: 30;` стеклянный фон `var(--glass-bg)`, рамка `1px solid var(--glass-border)`, `border-radius: 14px`, `padding: 12px 14px`, `opacity: 0`, `transform: translate3d(0,0,0) scale(0.96)`
- `.country-tooltip.visible`: `opacity: 1`
- переход `opacity` и `transform` около `160ms ease`
- `.tooltip-code` цветом `var(--accent)`, `.mono` шрифт `ui-monospace, monospace`

Коммит: `feat(regions): add country hover tooltip`.

### Ворота

- `npm run build` зелёный
- рендерер не трогает DOM
- tooltip не вылезает за правый и нижний край (это делает `computeTooltipStyle`, не переписывай его)

---

## English

**#6 Daniel**, `feat/daniel-regions`.

**Phase A:** `frontend/lib/atlasRenderer.js` only. Export `paintBase`, `paintHighlight`, `paintLabel` with the exact colors and line widths in the Russian section (space `#03050c`, ocean `#0b1c2c`, graticule alpha 0.16 / 0.7px, borders 0.8px, sphere stroke gold 1.4px, label Space Grotesk 13px). No DOM access. Fill color is `colors.get(country.id) ?? '#3d7a68'`.

**Phase B:** `CountryTooltip.jsx` + `.css`. Props `{ hover }`. Use Artush `computeTooltipStyle` and `formatCoords`. Fixed tooltip, `pointer-events: none`, `z-index: 30`, min 228px, max 280px. Hint text: `Click to select · Double-click to zoom in`.

---

## Հայերեն

**#6 Daniel**, ճյուղ՝ `feat/daniel-regions`։

**Ֆազա A.** Միայն `atlasRenderer.js`՝ `paintBase`, `paintHighlight`, `paintLabel`։ DOM չօգտագործել։ Գույներն ու գծերի հաստությունները՝ ռուսերեն բաժնում։

**Ֆազա B.** `CountryTooltip.jsx` և CSS։ Օգտագործիր Artush-ի `computeTooltipStyle` և `formatCoords`։ Քարտը հետևում է կուրսորին և չի դուրս գալիս էկրանից։
