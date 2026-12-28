import {
  geoAzimuthalEqualArea, geoDistance, geoEqualEarth, geoMercator,
  geoNaturalEarth1, geoOrthographic,
} from 'd3-geo';
import { clamp, paletteFor } from './geoUtils';

export const PROJECTIONS = {
  natural: { name: 'Natural Earth I', create: geoNaturalEarth1, note: 'A balanced view of the whole Earth.' },
  globe: { name: 'Orthographic', create: geoOrthographic, note: 'Drag the hemisphere to turn the globe.' },
  equal: { name: 'Equal Earth', create: geoEqualEarth, note: 'Compare land areas at world scale.' },
  mercator: { name: 'Mercator', create: geoMercator, note: 'Local angles preserved. The polar caps are cropped.' },
  azimuthal: { name: 'Azimuthal equal area', create: geoAzimuthalEqualArea, note: 'Area preserved around a movable centre.' },
};

export const EDITIONS = {
  editorial: {
    name: 'Editorial', paper: '#f6f2e6', ink: '#111e35', blue: '#183993', red: '#b4301c',
    rule: '#aaa99e', sheet: '#fffdf5', muted: '#515867', 'on-blue': '#ffffff',
    ocean: ['#142e6c', '#284f96', '#153273'], line: '#273959', surf: '#bedbe4',
    grid: '#c2d2ef63', landGrid: '#152d592b', seaType: '#d4e2fa', halo: '#fff9eaab',
    selected: '#cf4223', hover: '#ffe396', trace: '#fff4ce', polar: '#e5e8e1',
  },
  midnight: {
    name: 'Midnight', paper: '#111e2c', ink: '#f3e7c5', blue: '#e9c77e', red: '#ffac85',
    rule: '#536274', sheet: '#192c3c', muted: '#c6cfd6', 'on-blue': '#132334',
    ocean: ['#06101d', '#0b2335', '#091421'], line: '#c4cccd', surf: '#699cad',
    grid: '#9ab7cd55', landGrid: '#e8e5ce32', seaType: '#d6ba85', halo: '#071926b0',
    selected: '#bb5e39', hover: '#828156', trace: '#ffe5a7', polar: '#435565',
  },
  mono: {
    name: 'Monochrome', paper: '#f7f6f0', ink: '#1e2020', blue: '#222526', red: '#b42318',
    rule: '#a3a39e', sheet: '#ffffff', muted: '#4b5051', 'on-blue': '#ffffff',
    ocean: ['#ccd0cf', '#e0e2e0', '#c9cecc'], line: '#242725', surf: '#3d413f',
    grid: '#4046415c', landGrid: '#0a0a0a25', seaType: '#343837', halo: '#ffffffc9',
    selected: '#be3325', hover: '#fff', trace: '#4c1714', polar: '#faf9f4',
  },
};

export const KM = 6371.0088;
export const initialLayers = { grid: true, labels: true, borders: true };
export const centerOf = country => [country.centroidLon, country.centroidLat];
export const wrap = lon => ((lon + 180) % 360 + 360) % 360 - 180;

export function projectionFor(kind, meridian, tilt = 0) {
  return PROJECTIONS[kind].create().rotate([-meridian, -tilt]);
}

export const roundView = kind => kind === 'globe' || kind === 'azimuthal';

export function onSheet(atlas, position) {
  if (!position?.every(Number.isFinite)) return false;
  if (atlas.kind === 'globe') return geoDistance(position, [atlas.meridian, atlas.tilt]) <= Math.PI / 2;
  return atlas.kind !== 'mercator' || Math.abs(position[1]) < 85.05113;
}

// Position is in screen pixels. Test the inverse against the cut, the
// hemisphere and the Mercator latitude limit before using it for picking.
export function geographicPoint(atlas, x, y) {
  const point = atlas.projection.invert([x, y]);
  if (!onSheet(atlas, point) || Math.abs(point[1]) > 90) return null;
  const drawn = atlas.projection(point);
  return Math.hypot(drawn[0] - x, drawn[1] - y) < .15 ? point : null;
}

export function scaleBar(atlas) {
  const [tx, ty] = atlas.projection.translate();
  const x = atlas.width / 2;
  const y = atlas.height / 2;
  let a = geographicPoint(atlas, x - 1, y);
  let b = geographicPoint(atlas, x + 1, y);
  if (!a || !b) {
    a = geographicPoint(atlas, tx - 1, ty);
    b = geographicPoint(atlas, tx + 1, ty);
  }
  if (!a || !b) return null;
  const perPixel = geoDistance(a, b) * KM / 2;
  if (!perPixel || !Number.isFinite(perPixel)) return null;
  const limit = perPixel * (atlas.width < 760 ? 58 : 108);
  const unit = 10 ** Math.floor(Math.log10(limit));
  const km = ([5, 2, 1].find(n => unit * n <= limit) || 1) * unit;
  return { km, width: km / perPixel };
}

// A region determines its ink family. Offset the tone within the family,
// including across labels such as Western Asia and Caucasus / Western Asia.
export function inksFor(country, i) {
  const palette = paletteFor(country.region);
  const seed = Array.from(country.region).reduce((n, c) => (31 * n + c.charCodeAt(0)) % 8191, 0);
  const index = (seed + i) % palette.length;
  const hex = palette[index];
  const channels = [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16));
  const shade = (seed % 7) - 3;
  const art = channels.map(c => clamp(c + shade, 0, 255).toString(16).padStart(2, '0')).join('');
  const dark = channels.map((c, n) => Math.round((c - 132) * .39 + [45, 61, 82][n] + index * 3));
  const gray = 242 - ((seed + i) % 5) * 9;
  return {
    editorial: '#' + art, midnight: 'rgb(' + dark.join(',') + ')',
    mono: 'rgb(' + [gray + 3, gray + 3, gray].join(',') + ')',
  };
}
