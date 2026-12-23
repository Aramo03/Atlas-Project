export const PALETTES = {
  europe: ['#3c6e96', '#4e82aa', '#345e82', '#5d90b6', '#2d5474'],
  africa: ['#b08948', '#c4a15a', '#8f6d38', '#d0b06a', '#9a7840'],
  asia: ['#2f7a68', '#3d917c', '#246456', '#4aa08a', '#1d564a'],
  america: ['#3e7d55', '#4f9468', '#326848', '#62a67a', '#2a5a3e'],
  oceania: ['#3a7598', '#4b88ab', '#2e6284', '#5c9abc', '#275672'],
  polar: ['#8ea8ba', '#a3b9c8', '#7b96aa', '#b7c8d4'],
};

export function paletteFor(region) {
  const value = String(region || '').toLowerCase();

  if (['europe', 'mediterranean', 'caucasus'].some((name) => value.includes(name))) {
    return PALETTES.europe;
  }
  if (value.includes('africa')) return PALETTES.africa;
  if (['america', 'caribbean'].some((name) => value.includes(name))) {
    return PALETTES.america;
  }
  if (['oceania', 'pacific', 'atlantic'].some((name) => value.includes(name))) {
    return PALETTES.oceania;
  }
  if (['antarctica', 'arctic'].some((name) => value.includes(name))) {
    return PALETTES.polar;
  }

  return PALETTES.asia;
}

export function inBox(lon, lat, box) {
  const [[x0, y0], [x1, y1]] = box;
  if (lat < y0 || lat > y1) return false;
  if (x0 <= x1) return lon >= x0 && lon <= x1;
  return lon >= x0 || lon <= x1;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function formatCoords(lat, lon) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(1)}° ${ns}, ${Math.abs(lon).toFixed(1)}° ${ew}`;
}
