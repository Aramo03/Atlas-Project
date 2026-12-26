// Printing inks grouped by the region labels returned by the API.
export const PALETTES = {
  europe: ['#f3c66e', '#efd79d', '#efb961', '#f8e0ae', '#ebb073'],
  africa: ['#efb999', '#f1cfad', '#f3a782', '#f5c196', '#edaa86'],
  asia: ['#a3c8af', '#c1d9b8', '#99c4b8', '#b1d2af', '#cdd8a4'],
  north: ['#e0afac', '#f2c3ac', '#efbaa1', '#f2ceba', '#e5ae91'],
  south: ['#e9cf8a', '#eee1a4', '#e9c076', '#efd997', '#edc789'],
  islands: ['#b4c5db', '#c2c8df', '#b0c7cc', '#c6d3e4', '#a7c4d1'],
  polar: ['#e6e7dd', '#d4dfdc'],
};

export function paletteFor(region) {
  if (/Arctic|Antarctica/.test(region)) return PALETTES.polar;
  if (/Western Asia|Middle East|North Asia/.test(region)) return PALETTES.asia;
  if (/Europe|Mediterranean|Caucasus/.test(region)) return PALETTES.europe;
  if (/Africa/.test(region)) return PALETTES.africa;
  if (/South America/.test(region)) return PALETTES.south;
  if (/America|Caribbean/.test(region)) return PALETTES.north;
  if (/Oceania|Pacific|Atlantic/.test(region)) return PALETTES.islands;
  return PALETTES.asia;
}

export function inBox(lon, lat, [[x0, y0], [x1, y1]]) {
  if (lat < y0 || lat > y1) return false;
  return x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function longitude(value, digits = 0) {
  return Math.abs(value).toFixed(digits) + '°' + (value < 0 ? 'W' : value > 0 ? 'E' : '');
}

export function formatCoords(lat, lon) {
  return Math.abs(lat).toFixed(1) + '°' + (lat < 0 ? 'S' : 'N') + '  ' + longitude(lon, 1);
}

export function capitalOf(country) {
  return country.capital === 'Territory' ? '' : country.capital;
}
