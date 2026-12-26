import { geoArea, geoNaturalEarth1Raw, geoOrthographic, geoPath, geoProjection } from 'd3-geo';
import { clamp } from './geoUtils';
import { EQUATOR, GRID, SPHERE } from './atlasRenderer';

const TAU = Math.PI * 2;
const BLUE = '#163b96';
const INK = '#12244e';
const PAPER = '#f6f2e6';
const RED = '#d84020';
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

// While the sheet opens, bring the hidden hemisphere in from the limb.
// Longitude remains monotonic at every latitude. At t=1 the raw projection
// equals Natural Earth 1 exactly, including the poles and the chosen cut.
function unfolding(t) {
  return geoProjection((lambda, phi) => {
    const [x, y] = geoNaturalEarth1Raw(lambda, phi);
    const edge = clamp(lambda, -Math.PI / 2, Math.PI / 2);
    return [mix(Math.sin(edge) * Math.cos(phi), x, t), mix(Math.sin(phi), y, t)];
  });
}

// Thin dense coastlines only while the globe is moving. Always use the full
// API geometry for both stationary views, selection and hit testing.
export function motionGeometry(countries) {
  const orientation = ring => geoArea({ type: 'Polygon', coordinates: [ring] }) > TAU;
  function ring(points) {
    let prev = points[0];
    const output = [prev];
    for (let i = 1; i < points.length - 1; i++) {
      const next = points[i];
      if (Math.abs(next[0] - prev[0]) + Math.abs(next[1] - prev[1]) < .95) continue;
      output.push(next);
      prev = next;
    }
    output.push(points[points.length - 1]);
    if (output.length < 4) return null;
    // A flipped island describes the rest of the sphere in spherical GeoJSON.
    return orientation(output) === orientation(points) ? output : points;
  }
  return countries.map(({ feature: { geometry } }) => {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    const pieces = [];
    for (const polygon of polygons) {
      const exterior = ring(polygon[0]);
      if (exterior) pieces.push([exterior, ...polygon.slice(1).map(ring).filter(Boolean)]);
    }
    return pieces.length ? { type: 'MultiPolygon', coordinates: pieces } : geometry;
  });
}

function rim(ctx, radius, cx, cy, angle, opacity) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = INK;
  ctx.lineWidth = .85;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 5, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 180; i++) {
    const len = i % 15 === 0 ? 11 : i % 5 === 0 ? 6 : 2;
    ctx.beginPath();
    ctx.moveTo(0, radius + 5);
    ctx.lineTo(0, radius + 5 + len);
    ctx.stroke();
    ctx.rotate(TAU / 180);
  }
  ctx.font = 'bold 12px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = RED;
  ctx.strokeStyle = RED;
  ctx.lineWidth = 1.3;
  [-1, 1].forEach(side => {
    const y = side * radius;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(0, y + side * 23);
    ctx.stroke();
    ctx.fillText(side === -1 ? 'N' : 'S', 0, y + side * 32 + 4);
  });
  ctx.restore();
}

function hatch(ctx, radius, x, y) {
  // Contour hatching, drawn only on the resting globe.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.57);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.clip();
  ctx.strokeStyle = '#0b2063';
  ctx.lineWidth = .72;
  for (let n = -radius; n < radius; n += 3) {
    ctx.globalAlpha = .06 + .32 * Math.pow((n / radius + 1) / 2, 3);
    ctx.beginPath();
    ctx.moveTo(-radius, n);
    ctx.lineTo(radius, n);
    ctx.stroke();
  }
  ctx.restore();
}

export function printGlobe(canvas, bounds, atlas, longitude, progress, moving) {
  const { dpr, width, height, baseScale, baseTranslate } = atlas;
  if (canvas.width !== atlas.canvas.width || canvas.height !== atlas.canvas.height) {
    canvas.width = atlas.canvas.width;
    canvas.height = atlas.canvas.height;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const straighten = smooth(Math.min(progress * 2.4, 1));
  const spread = smooth(clamp((progress - .32) / .68, 0, 1));
  const radius = bounds.width / 2;
  const cx = mix(bounds.left + radius, baseTranslate[0], smooth(progress));
  const cy = mix(bounds.top + radius, baseTranslate[1], smooth(progress));
  const angle = 18 * (1 - straighten);
  const projection = (spread ? unfolding(spread) : geoOrthographic())
    .rotate([-longitude, -17 * (1 - straighten)])
    .angle(-angle)
    .scale(mix(radius, baseScale, spread))
    .translate([cx, cy]).precision(moving ? .8 : .18);
  const path = geoPath(projection, ctx);
  function trace(feature, color, weight) {
    ctx.beginPath();
    path(feature);
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  ctx.beginPath();
  path(SPHERE);
  ctx.fillStyle = BLUE;
  ctx.fill();
  ctx.lineJoin = 'round';
  const countries = atlas.countries;
  ctx.strokeStyle = '#354976';
  ctx.lineWidth = .65;
  if (!moving) {
    const coastline = new Path2D();
    const pen = geoPath(projection, coastline);
    for (const country of countries) pen(country.feature);
    ctx.strokeStyle = '#a9c8ff44';
    ctx.lineWidth = 9;
    ctx.stroke(coastline);
    ctx.strokeStyle = '#cfdbff99';
    ctx.lineWidth = 4;
    ctx.stroke(coastline);
    ctx.fillStyle = '#f5efd8';
    ctx.fill(coastline);
    ctx.strokeStyle = '#354976';
    ctx.lineWidth = .65;
    ctx.stroke(coastline);
  } else {
    for (const [index, country] of countries.entries()) {
      const fill = spread && atlas.plate.lands.get(country).fill;
      ctx.fillStyle = fill ? 'rgb(' + [245, 239, 216].map((v, i) =>
        Math.round(mix(v, parseInt(fill.slice(2 * i + 1, 2 * i + 3), 16), spread))).join(',') + ')' : '#f5efd8';
      ctx.beginPath();
      path(atlas.preview[index]);
      ctx.fill();
      ctx.stroke();
    }
  }
  trace(GRID, '#8aaad4b0', .8);
  trace(EQUATOR, '#f7f2e5d9', 1.1);
  if (!moving) hatch(ctx, radius, cx, cy);
  if (progress < .42) {
    const a = Math.max(0, 1 - progress * 2.4);
    ctx.save();
    ctx.globalAlpha = a;
    const shade = ctx.createRadialGradient(cx - radius * .21, cy - radius * .24,
      radius * .28, cx, cy, radius);
    shade.addColorStop(0, '#eef1ff00');
    shade.addColorStop(.72, '#132d650f');
    shade.addColorStop(1, '#0a225966');
    ctx.fillStyle = shade;
    ctx.beginPath();
    path(SPHERE);
    ctx.fill();
    ctx.restore();
    rim(ctx, radius, cx, cy, angle * Math.PI / 180, a);
  }
  trace(SPHERE, INK, 1.2);
  ctx.save();
  ctx.globalAlpha = 1 - spread;
  trace({ type: 'LineString', coordinates: [[longitude, -90], [longitude, 0], [longitude, 90]] }, RED, 1.5);
  const [x, y] = projection([longitude, 0]);
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, TAU);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = PAPER;
  ctx.stroke();
  ctx.restore();
}
