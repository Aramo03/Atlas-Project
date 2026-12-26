// Keep the original coordinates. Bounding boxes only discard rings that
// cannot intersect a longitude. The travel stops use the actual coastlines.
const cache = new WeakMap();
const rad = Math.PI / 180;

function buildIndex(countries) {
  const entries = [];
  for (const country of countries) {
    const geometry = country.feature?.geometry;
    if (!geometry?.coordinates) continue;
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    const rings = [];
    for (const polygon of polygons) {
      for (const points of polygon) {
        let west = 180;
        let east = -180;
        let south = 90;
        let north = -90;
        for (const point of points) {
          if (point[0] < west) west = point[0];
          if (point[0] > east) east = point[0];
          if (point[1] < south) south = point[1];
          if (point[1] > north) north = point[1];
        }
        // Rings crossing ±180° use wrapped segments below.
        if (east - west > 180) {
          west = -180;
          east = 180;
        }
        rings.push({ points, west, east, north, south });
      }
    }
    entries.push({ country, rings });
  }
  const index = { entries, stops: new Map(), rings: new Map(entries.map(c => [c.country, c.rings])) };
  cache.set(countries, index);
  return index;
}

// The same ring envelopes also narrow the shared-border search.
export function indexedRings(countries) {
  return (cache.get(countries) || buildIndex(countries)).rings;
}

// Intersect the great-circle arc between each pair of vertices with a
// meridian. Half-open longitude intervals count a shared vertex once.
function intersections(points, lon, cuts) {
  for (let i = 1; i < points.length; i++) {
    let a = points[i - 1][0] - lon;
    let b = points[i][0] - lon;
    if (a >= 180) a -= 360;
    if (a < -180) a += 360;
    if (b >= 180) b -= 360;
    if (b < -180) b += 360;
    if ((a > 0) === (b > 0) || Math.abs(b - a) >= 180) continue;
    const slope = (Math.tan(points[i - 1][1] * rad) * Math.sin(b * rad) -
      Math.tan(points[i][1] * rad) * Math.sin(a * rad)) / Math.sin((b - a) * rad);
    cuts.push(Math.atan(slope) / rad);
  }
}

export function meridianStops(countries, meridian) {
  if (!countries?.length || !Number.isFinite(meridian)) return [];
  const index = cache.get(countries) || buildIndex(countries);
  const lon = ((meridian + 180) % 360 + 360) % 360 - 180;
  if (index.stops.has(lon)) return index.stops.get(lon);
  const stops = [];
  for (const { country, rings } of index.entries) {
    const cuts = [];
    for (const { points, west, east } of rings) {
      if (west <= lon && lon <= east) intersections(points, lon, cuts);
    }
    // Alternate entry and exit at every border (including lakes and
    // enclaves). For archipelagos choose the longest uninterrupted crossing.
    cuts.sort((a, b) => b - a);
    let stop;
    for (let i = 1; i < cuts.length; i += 2) {
      const north = cuts[i - 1];
      const south = cuts[i];
      if (north - south > (stop ? stop.north - stop.south : 1e-8)) {
        stop = { country, north, south, lat: (north + south) / 2 };
      }
    }
    if (stop) stops.push(stop);
  }
  stops.sort((a, b) => b.lat - a.lat);
  if (Number.isInteger(lon)) index.stops.set(lon, stops);
  return stops;
}
