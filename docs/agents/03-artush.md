# AI Agent Prompt — #3 Artush (`feat/artush-data`)

> **RU:** Отдай файл агенту целиком. Ученик **#3 Artush**. Активная волна — **Wave 2**. Backend не трогать.  
> **EN:** Student **#3**. Active wave: **Wave 2 frontend**. Do not edit the backend.  
> **HY:** Աշակերտ **#3**։ Ակտիվը **Wave 2**-ն է։ Backend-ը չփոխել։

**Контракт:** [task-wave2.md](../../task-wave2.md) · **Ошибки Wave 1:** [docs/fix.md](../fix.md) · **Git:** [CONTRIBUTING.md](../../CONTRIBUTING.md)

Wave 1 (`data_loader.py`, `validators.py`) уже в `dev`. Не переписывать.

---

## Русский

### Роль

- **Ветка:** `feat/artush-data` · **PR base:** `dev` · без `--force` и без push в `main`.
- **Фаза A** — после **Suro** в `dev`. Один файл: `frontend/lib/geoUtils.js`.
- **Фаза B** — отдельный PR после того, как фаза A в `dev` и Mariam начала очередь B не раньше твоего PR: ты **первый в фазе B**. Файлы: `frontend/lib/searchCountries.js`, `frontend/lib/tooltipPosition.js`.
- Два PR, не смешивать фазы в одном diff.

```bash
git checkout dev && git pull origin dev
git checkout feat/artush-data && git merge origin/dev
```

### Фаза A — `frontend/lib/geoUtils.js`

**Нельзя** менять любые другие файлы.

1. `export const PALETTES`

- `europe: ['#3c6e96', '#4e82aa', '#345e82', '#5d90b6', '#2d5474']`
- `africa: ['#b08948', '#c4a15a', '#8f6d38', '#d0b06a', '#9a7840']`
- `asia: ['#2f7a68', '#3d917c', '#246456', '#4aa08a', '#1d564a']`
- `america: ['#3e7d55', '#4f9468', '#326848', '#62a67a', '#2a5a3e']`
- `oceania: ['#3a7598', '#4b88ab', '#2e6284', '#5c9abc', '#275672']`
- `polar: ['#8ea8ba', '#a3b9c8', '#7b96aa', '#b7c8d4']`

2. `export function paletteFor(region)` — `String(region || '').toLowerCase()`:

- содержит `europe` или `mediterranean` или `caucasus` → `PALETTES.europe`
- содержит `africa` → `PALETTES.africa`
- содержит `america` или `caribbean` → `PALETTES.america`
- содержит `oceania` или `pacific` или `atlantic` → `PALETTES.oceania`
- содержит `antarctica` или `arctic` → `PALETTES.polar`
- иначе → `PALETTES.asia`

Порядок проверок именно такой: `caucasus` должен попасть в Европу раньше общего `asia`.

3. `export function inBox(lon, lat, box)`

```js
const [[x0, y0], [x1, y1]] = box;
if (lat < y0 || lat > y1) return false;
if (x0 <= x1) return lon >= x0 && lon <= x1;
return lon >= x0 || lon <= x1;
```

Вторая ветка — переход через антимеридиан (`x0 > x1`).

4. `export function clamp(value, min, max)` → `Math.max(min, Math.min(max, value))`.

5. `export function formatCoords(lat, lon)`:

```js
const ns = lat >= 0 ? 'N' : 'S';
const ew = lon >= 0 ? 'E' : 'W';
return `${Math.abs(lat).toFixed(1)}° ${ns}, ${Math.abs(lon).toFixed(1)}° ${ew}`;
```

`formatCoords(40.28, 44.93)` === `"40.3° N, 44.9° E"`.  
`paletteFor("Caucasus / Western Asia")` === `PALETTES.europe`.

Коммит: `feat(data): add geo palettes and coordinate helpers`.

### Фаза B — поиск и позиция tooltip

**Только после merge фазы A.** Новый PR.

#### `frontend/lib/searchCountries.js`

`export function searchCountries(countries, query)`:

1. `q = String(query || '').trim().toLowerCase()`; пустой `q` → `[]`
2. для каждой страны посчитать score (берётся **первый** подходящий уровень, не сумма):
   - `3`, если `name.toLowerCase().startsWith(q)` или `code.toLowerCase() === q`
   - иначе `2`, если `name` содержит `q` или `capital.toLowerCase().startsWith(q)`
   - иначе `1`, если `capital` содержит `q` или `code` содержит `q`
   - иначе страна не попадает в выдачу
3. сортировка: `b.score - a.score`, при равенстве `a.country.name.localeCompare(b.country.name)`
4. вернуть **первые 7** стран (сами объекты, не обёртки `{score, country}`, если вызывающий код ждёт страны; в массиве результатов должны быть исходные country-объекты)

Проверка: `"arm"`, `"AM"`, `"yerevan"` дают Armenia первой.

#### `frontend/lib/tooltipPosition.js`

`export function computeTooltipStyle(item, viewportW, viewportH)`:

- нет `item` → `undefined`
- `w = 260`, `h = 140`
- `x = item.x + 20`, `y = item.y - 14`
- если `x + w > viewportW` → `x = item.x - w - 20`
- если `y + h > viewportH` → `y = viewportH - h - 16`
- `y = Math.max(16, y)`, `x = Math.max(16, x)`
- вернуть `{ transform: \`translate3d(${x}px, ${y}px, 0) scale(1)\` }`

`item` — `{ x, y }` в координатах окна (clientX/clientY).

Коммит: `feat(data): add country search scoring and tooltip placement`.

### Ворота

- `cd frontend && npm run build` зелёный
- чужие файлы не в diff
- нет `eval`, нет чтения файлов по пользовательской строке

---

## English

**#3 Artush**, branch `feat/artush-data`, base `dev`.

**Phase A** (after Suro): only `frontend/lib/geoUtils.js` with `PALETTES`, `paletteFor` (caucasus/europe/mediterranean → europe; africa; america/caribbean; oceania/pacific/atlantic; antarctica/arctic → polar; else asia), `inBox` (antimeridian when `x0 > x1`), `clamp`, `formatCoords`. `formatCoords(40.28, 44.93)` is `"40.3° N, 44.9° E"`.

**Phase B** (second PR, after Phase A is in `dev`): `searchCountries` (scores 3/2/1, top 7, Armenia first for `arm` / `AM` / `yerevan`) and `computeTooltipStyle` (260×140, flip left/up, clamp to 16px).

---

## Հայերեն

**#3 Artush**, ճյուղ՝ `feat/artush-data`։

**Ֆազա A** (Suro-ից հետո). միայն `frontend/lib/geoUtils.js`՝ գույներ, `paletteFor`, `inBox` (180° միջօրեական), `clamp`, `formatCoords`։

**Ֆազա B** (առանձին PR). `searchCountries` (7 արդյունք, 3/2/1 միավոր) և `computeTooltipStyle` (tooltip-ը չի դուրս գալիս էկրանից)։ Backend-ը չփոխել։
