import { EDITIONS, PROJECTIONS } from './cartography';
import { clamp } from './geoUtils';

const storeKey = 'atlas.fieldbook.v1';
export function readLibrary(countries) {
  let source;
  try { source = JSON.parse(localStorage.getItem(storeKey)); } catch {}
  const index = new Map(countries.map(c => [c.name, c]));
  const load = key => Array.isArray(source?.[key]) ?
    [...new Set(source[key].map(name => index.get(name)).filter(Boolean))] : [];
  return { saved: load('saved'), recent: load('recent'), route: load('route').slice(0, 24) };
}

export function writeLibrary(library) {
  try {
    localStorage.setItem(storeKey, JSON.stringify(Object.fromEntries(
      Object.entries(library).map(([key, list]) => [key, list.map(c => c.name)]),
    )));
    return true;
  } catch {
    return false;
  }
}

export function shareUrl(atlas) {
  const url = new URL(location.href);
  const view = atlas.snapshot();
  const params = new URLSearchParams({ map: view.kind, edition: atlas.theme });
  for (const key of ['lon', 'tilt', 'z', 'x', 'y']) params.set(key, Number(view[key].toFixed(6)));
  if (view.country) params.set('country', view.country);
  params.set('layers', ['grid', 'labels', 'borders'].map(key => Number(atlas.layers[key])).join(''));
  url.hash = params.toString();
  return url.toString();
}

export function sharedView() {
  const p = new URLSearchParams(location.hash.slice(1, 640));
  if (!Object.hasOwn(PROJECTIONS, p.get('map'))) return null;
  const num = (id, fallback, min, max) => {
    const value = parseFloat(p.get(id));
    return Number.isFinite(value) ? clamp(value, min, max) : fallback;
  };
  const theme = p.get('edition');
  const flags = /^[01]{3}$/.test(p.get('layers')) ? p.get('layers') : '111';
  return {
    kind: p.get('map'), lon: num('lon', 0, -180, 180), tilt: num('tilt', 0, -90, 90),
    z: num('z', 1, .9, 56), x: num('x', 0, -4, 4), y: num('y', 0, -4, 4),
    country: p.get('country') || '', theme: Object.hasOwn(EDITIONS, theme) ? theme : 'editorial',
    layers: { grid: flags[0] === '1', labels: flags[1] === '1', borders: flags[2] === '1' },
  };
}

export function recordView(state, next) {
  const prior = state.list[state.index];
  if (prior && ['kind', 'lon', 'tilt', 'country'].every(k => next[k] === prior[k]) &&
      ['z', 'x', 'y'].every(k => Math.abs(next[k] - prior[k]) < .00001)) return false;
  state.list = state.list.slice(0, state.index + 1).concat(next).slice(-48);
  state.index = state.list.length - 1;
  return true;
}
