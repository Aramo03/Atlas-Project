import { searchAliases, territoryCode } from './placeNames.js';
import { regionNames } from './namesRegions.js';

const terms = new WeakMap();

function normalize(input) {
  return String(input || '').toLowerCase().normalize('NFKD')
    .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, '');
}

function index(country) {
  if (!terms.has(country)) {
    const entries = [country.name, territoryCode(country), country.id,
      country.capital !== 'Territory' && country.capital, ...searchAliases(country)];
    const unique = new Set(entries.filter(Boolean));
    terms.set(country, [...unique].map(label => ({ label, text: normalize(label) })));
  }
  return terms.get(country);
}

// At most one insertion, deletion, substitution or transposition. Exact and
// prefix matches always outrank spelling corrections.
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
  }
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function searchResults(countries, query) {
  const key = normalize(query);
  if (!key) return [];
  const scored = [];
  for (const country of countries || []) {
    let score = 0;
    let hint = '';
    for (const { label, text } of index(country)) {
      const weight = text === key ? 5 : text.startsWith(key) ? 4 :
        text.includes(key) ? 3 : near(key, text) ? 2 : 0;
      if (weight > score) {
        score = weight;
        hint = label;
      }
      if (score === 5) break;
    }
    if (score) scored.push({ score, country, hint });
  }
  return scored.sort((a, b) => b.score - a.score || a.country.name.localeCompare(b.country.name)).slice(0, 7);
}

export function searchCountries(countries, query) {
  return searchResults(countries, query).map(item => item.country);
}

export function searchRegions(regions, query) {
  const key = normalize(query);
  if (key.length < 2) return [];
  return [...regions.keys()].flatMap(area => {
    const labels = [area, ...(regionNames[area] || [])];
    const hint = labels.find(name => normalize(name).includes(key));
    return hint ? [{ area, hint, exact: normalize(hint) === key }] : [];
  });
}

// Input is latitude, longitude by default. The rest of the atlas uses [lon, lat].
export function parsePoint(input) {
  const pair = input.trim().toUpperCase().replace(/°/g, '').replace(/\s+([NSEW])/g, '$1')
    .match(/^([+-]?\d{1,3}(?:\.\d+)?)([NSEW]?)(?:\s*[,;]\s*|\s+)([+-]?\d{1,3}(?:\.\d+)?)([NSEW]?)$/);
  if (!pair) return null;
  const [, a, first, b, second] = pair;
  if ((first && /^[+-]/.test(a)) || (second && /^[+-]/.test(b))) return null;
  const reversed = /[EW]/.test(first) || /[NS]/.test(second);
  if (reversed && (/[NS]/.test(first) || /[EW]/.test(second))) return null;
  const signed = (v, dir) => /[WS]/.test(dir) ? -Number(v) : Number(v);
  const values = [signed(a, first), signed(b, second)];
  const [lon, lat] = reversed ? values : values.reverse();
  return Math.abs(lon) <= 180 && Math.abs(lat) <= 90 ? [lon, lat] : null;
}

// Keep offsets in the original string even when accents and punctuation
// disappear during lookup.
export function highlightRange(label, query) {
  const key = normalize(query);
  if (!key) return null;
  const start = normalize(label).indexOf(key);
  if (start < 0) return null;
  let cursor = 0;
  let offset = 0;
  let from;
  for (const char of label) {
    cursor += normalize(char).length;
    if (cursor > start && from === undefined) from = offset;
    offset += char.length;
    if (cursor >= start + key.length) return [from, offset];
  }
  return null;
}
