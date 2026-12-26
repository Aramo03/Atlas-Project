import { geoNaturalEarth1, geoPath, geoGraticule } from 'd3-geo';
import { longitude, paletteFor } from './geoUtils';

export const SPHERE = { type: 'Sphere' };
export const GRID = geoGraticule().step([15, 15])();
export const EQUATOR = {
  type: 'LineString', coordinates: Array.from({ length: 73 }, (_, i) => [i * 5 - 180, 0]),
};
const UNIT = 4096;
const SEA = '#21458e';
const PAPER = '#f6f2e6';
const INK = '#111e35';

// All views of a given central meridian differ only by scale and translation.
// Project the full geometry once, including d3's clipping at the date line.
export function engravedPlate(countries, meridian, preview) {
  const projection = geoNaturalEarth1().rotate([-meridian, 0]).scale(UNIT).translate([0, 0]);
  const trace = geoPath(projection);
  function shape(feature) {
    const path = new Path2D();
    trace.context(path)(feature);
    return path;
  }
  const lands = new Map();
  for (const [i, country] of countries.entries()) {
    const palette = paletteFor(country.region);
    const center = projection([country.centroidLon, country.centroidLat]);
    const path = shape(country.feature);
    const bounds = trace.bounds(country.feature);
    lands.set(country, {
      path, preview: shape(preview[i]), label: trace.centroid(country.feature),
      center, bounds, fill: palette[i % palette.length],
      area: trace.area(country.feature),
    });
  }
  return {
    lands,
    labels: [...lands.entries()].sort((a, b) => b[1].area - a[1].area),
    sphere: shape(SPHERE),
    grid: shape(GRID),
    equator: shape(EQUATOR),
    fine: shape(geoGraticule().step([5, 5])()),
    detail: shape(geoGraticule().step([1, 1])()),
  };
}

function place(ctx, projection, dpr) {
  const k = projection.scale() / UNIT;
  const [x, y] = projection.translate();
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y);
  return { k, x, y };
}

export function paintBase(atlas) {
  const { landCtx: ctx, dpr, width, height, plate, projection } = atlas;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  const { k, x, y } = place(ctx, projection, dpr);
  const zoom = projection.scale() / atlas.baseScale;
  ctx.lineJoin = 'round';
  ctx.fillStyle = SEA;
  ctx.fill(plate.sphere);
  ctx.strokeStyle = '#c4d8ef55';
  ctx.lineWidth = 0.68 / k;
  ctx.stroke(plate.grid);
  ctx.strokeStyle = '#fff6d390';
  ctx.lineWidth = 1 / k;
  ctx.stroke(plate.equator);

  const visible = [];
  for (const part of plate.lands.values()) {
    const [[x0, y0], [x1, y1]] = part.bounds;
    if (x + k * x0 > width + 5 || x + k * x1 < -5 ||
        y + k * y0 > height + 5 || y + k * y1 < -5) continue;
    visible.push(part);
  }
  ctx.strokeStyle = '#a3c3d2a0';
  ctx.lineWidth = 3.6 / k;
  if (!atlas.anim) for (const part of visible) ctx.stroke(part.path);
  ctx.strokeStyle = '#283957';
  ctx.lineWidth = (zoom > 4 ? 1.05 : 0.58) / k;
  for (const part of visible) {
    ctx.fillStyle = part.fill;
    const path = atlas.anim && zoom < 4 ? part.preview : part.path;
    ctx.fill(path);
    ctx.stroke(path);
  }
  ctx.lineWidth = .65 / k;
  ctx.strokeStyle = '#182f5740';
  ctx.stroke(zoom > 11 ? plate.detail : zoom > 2.5 ? plate.fine : plate.grid);
  if (zoom > 2.5) {
    ctx.strokeStyle = '#e9f4ff45';
    ctx.stroke(plate.fine);
  }
  ctx.lineWidth = 1.25 / k;
  ctx.strokeStyle = INK;
  ctx.stroke(plate.sphere);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (zoom <= 1.05 && !atlas.anim) annotate(ctx, atlas);
  drawNames(ctx, atlas, k, x, y);
}

function annotate(ctx, { projection, width, height, meridian }) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '11px Consolas, monospace';
  const [x, y0] = projection([meridian, 90]);
  const y1 = projection([meridian, -90])[1];
  ctx.strokeStyle = '#d84c33';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#b22c16';
  if (y0 > 91) ctx.fillText(longitude(meridian), x, y0 - 8);
  ctx.fillStyle = INK;
  if (width > 680) {
    for (const lat of [-60, -30, 0, 30, 60]) {
      const [x, y] = projection([meridian - 179.99, lat]);
      if (x < 32 || y < 84 || y > height - 62) continue;
      ctx.fillText(Math.abs(lat) + '°' + (lat ? lat < 0 ? 'S' : 'N' : ''), x - 20, y + 4);
    }
  }
  ctx.restore();
}

// Use only centroids that fall inside their own printed polygon, and reserve
// the actual text extents before admitting labels for smaller territories.
function drawNames(ctx, atlas, k, tx, ty) {
  const { width, height, plate } = atlas;
  const occupied = [];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  for (const [country, part] of plate.labels) {
    const size = Math.sqrt(part.area) * k;
    if (size < 32) break;
    const [cx, cy] = part.label;
    const x = tx + cx * k;
    const y = ty + cy * k;
    if (x < 8 || x > width - 8 || y < 8 || y > height - 8) continue;
    const pixels = Math.max(11, Math.min(16, size / 9));
    ctx.font = '600 ' + pixels + 'px "DM Sans", sans-serif';
    const name = ctx.measureText(country.name).width > size * 1.25 && size > 56
      ? country.code : country.name;
    const hw = ctx.measureText(name).width / 2 + 4;
    if (hw * 1.55 > size || x < hw || x > width - hw ||
        occupied.some(rect => Math.abs(x - rect.x) < rect.hw + hw && Math.abs(y - rect.y) < 19)) continue;
    if (part.labelInside === undefined) {
      part.labelInside = ctx.isPointInPath(part.path, cx * atlas.dpr, cy * atlas.dpr);
    }
    if (!part.labelInside) continue;
    occupied.push({ x, y, hw });
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#f6f2e6ab';
    ctx.strokeText(name, x, y);
    ctx.fillText(name, x, y);
  }
}

export function paintHighlight(atlas, country, selected) {
  const { ctx, plate, projection, dpr, width, height } = atlas;
  const part = plate.lands.get(country);
  if (!part) return;
  const { k, x, y } = place(ctx, projection, dpr);
  ctx.lineJoin = 'round';
  ctx.fillStyle = selected ? '#ce4021' : '#ffec94';
  ctx.fill(part.path);
  ctx.strokeStyle = selected ? PAPER : INK;
  ctx.lineWidth = (selected ? 2.2 : 1.5) / k;
  ctx.stroke(part.path);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!selected) return;
  const point = part.labelInside ? part.label : part.center;
  const px = point[0] * k + x;
  const py = point[1] * k + y;
  if (px < 0 || px > width || py < 0 || py > height) return;
  ctx.beginPath();
  ctx.arc(px, py, 4, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'bold 16px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  const title = ctx.measureText(country.name).width > width * .8 ? country.code : country.name;
  ctx.strokeText(title, px, py - 10);
  ctx.fillStyle = PAPER;
  ctx.fillText(title, px, py - 10);
}
