import { indexedRings } from './meridian.js';

const results = new WeakMap();

function overlaps(a, b) {
  return a.west <= b.east && a.east >= b.west && a.south <= b.north && a.north >= b.south;
}

function someEdge(rings, predicate) {
  for (const { points } of rings) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      if (a[0] === b[0] && a[1] === b[1]) continue;
      if (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])) {
        if (predicate(a, b)) return true;
      } else if (predicate(b, a)) return true;
    }
  }
  return false;
}

// Natural Earth shares quantized vertices along land borders. Require a
// complete matching edge, ignoring isolated contacts and zero-length edges.
export function landNeighbours(country, countries) {
  if (!countries?.length) return [];
  if (!results.has(countries)) results.set(countries, new Map());
  const byCountry = results.get(countries);
  if (byCountry.has(country)) return byCountry.get(country);
  const rings = indexedRings(countries);
  const own = rings.get(country) || [];
  const edges = new Map();
  someEdge(own, (left, right) => {
    if (!edges.has(left[0])) edges.set(left[0], []);
    edges.get(left[0]).push([left[1], right[0], right[1]]);
    return false;
  });

  const shared = (left, right) => edges.get(left[0])?.some(([y, x1, y1]) =>
    y === left[1] && x1 === right[0] && y1 === right[1]);
  const neighbours = [];
  for (const [other, borders] of rings) {
    if (other === country) continue;
    const candidates = borders.filter(b => own.some(a => overlaps(a, b)));
    if (someEdge(candidates, shared)) neighbours.push(other);
  }
  neighbours.sort((a, b) => a.name.localeCompare(b.name));
  byCountry.set(country, neighbours);
  return neighbours;
}
