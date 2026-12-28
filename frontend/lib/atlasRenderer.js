import { geoGraticule, geoPath } from 'd3-geo';
import { longitude } from './geoUtils';
import { inksFor, onSheet, projectionFor, roundView } from './cartography';
import { drawNames } from './atlasLabels';
import { territoryCode } from './placeNames';

export const SPHERE = { type: 'Sphere' };
export const GRID = geoGraticule().step([15, 15])();
const parallel = lat => ({ type: 'LineString', coordinates: Array.from({ length: 181 }, (_, i) => [2 * i - 180, lat]) });
export const EQUATOR = parallel(0);
const UNIT = 4096;
const SPECIAL = [23.44, -23.44, 66.56, -66.56].map(parallel);
const fineGrid = geoGraticule().step([5, 5])();
const detailGrid = geoGraticule().step([1, 1])();

export function engravedPlate(atlas, quick = false) {
  const work = buildPlate(atlas, quick);
  let result = work.next();
  while (!result.done) result = work.next();
  return result.value;
}

// The cover can prepare a few territories during each idle slot. D3 is
// invoked on complete polygons so clipping and holes remain unchanged.
export function* buildPlate(atlas, quick = false) {
  const { countries, meridian, preview, kind, tilt } = atlas;
  const projection = projectionFor(kind, meridian, tilt).scale(UNIT).translate([0, 0]).precision(quick ? 5 : .48);
  const trace = geoPath(projection);
  function shape(feature) {
    const path = new Path2D();
    trace.context(path)(feature);
    return path;
  }
  const lands = new Map();
  for (const [i, country] of countries.entries()) {
    const inks = inksFor(country, i);
    const feature = quick ? preview[i] : country.feature;
    const bounds = trace.bounds(feature);
    const path = shape(feature);
    const center = projection([country.centroidLon, country.centroidLat]);
    lands.set(country, {
      path, preview: quick ? path : shape(preview[i]), label: quick ? center : trace.centroid(feature),
      center, bounds, inks, fill: inks.editorial, area: quick ? 0 : trace.area(feature),
    });
    if (!quick && i % 6 === 5) yield;
  }
  return {
    quick, lands, labels: [...lands.entries()].sort((a, b) => b[1].area - a[1].area),
    sphere: shape(SPHERE), grid: shape(GRID), equator: shape(EQUATOR),
    special: quick ? [] : SPECIAL.map(shape),
    fine: quick ? null : shape(fineGrid),
    get detail() { return this.dense ??= shape(detailGrid); },
  };
}

function place(ctx, projection, dpr) {
  const k = projection.scale() / UNIT;
  const [x, y] = projection.translate();
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y);
  return { k, x, y };
}

function paperPattern(ctx, mode) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 7;
  const pen = tile.getContext('2d');
  pen.strokeStyle = mode === 'midnight' ? '#ffde9344' : '#0b275c38';
  pen.lineWidth = .72;
  pen.beginPath();
  pen.moveTo(0, 7);
  pen.lineTo(7, 0);
  pen.stroke();
  return ctx.createPattern(tile, 'repeat');
}

export function paintBase(atlas) {
  const { landCtx: ctx, dpr, width, height, plate, projection, inks, theme, layers } = atlas;
  const moving = !!atlas.anim || atlas.moving || plate.quick;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = inks.paper;
  ctx.fillRect(0, 0, width, height);
  const { k, x, y } = place(ctx, projection, dpr);
  const zoom = projection.scale() / atlas.baseScale;
  ctx.lineJoin = 'round';
  const gradient = ctx.createLinearGradient(0, -1.5 * UNIT, 0, 1.5 * UNIT);
  inks.ocean.forEach((color, i) => gradient.addColorStop(i / 2, color));
  ctx.fillStyle = gradient;
  ctx.fill(plate.sphere);
  ctx.save();
  // Geometry and graticules are already clipped by the geographic projection.
  // Only the decorative coastal bands need a canvas clip at the paper edge.
  const visible = [];
  for (const [country, part] of plate.lands) {
    const [[x0, y0], [x1, y1]] = part.bounds;
    if (x + k * x0 > width + 9 || x + k * x1 < -9 ||
        y + k * y0 > height + 9 || y + k * y1 < -9) continue;
    visible.push([country, part, moving && zoom < 3 ? part.preview : part.path]);
  }
  if (!moving) {
    ctx.save();
    ctx.clip(plate.sphere);
    // Successive contour strokes are masked by land. Their spacing is
    // decorative and carries no depth or bathymetry information.
    ctx.strokeStyle = inks.surf;
    for (const [weight, alpha] of [[8, .13], [4.6, .23], [2.8, .45]]) {
      ctx.lineWidth = weight * Math.min(1, Math.max(.38, projection.scale() / 205)) / k;
      ctx.globalAlpha = alpha;
      for (const [, , path] of visible) ctx.stroke(path);
    }
    ctx.restore();
  }
  const lineWidth = Math.min(1.6, .58 + Math.log2(zoom + 1) * .16) / k;
  for (const [country, part, path] of visible) {
    ctx.fillStyle = country.region === 'Antarctica' ? inks.polar :
      layers.borders ? part.inks[theme] : { editorial: '#e9dab2', mono: '#efefe9', midnight: '#3f5057' }[theme];
    ctx.fill(path);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = layers.borders ? inks.line : ctx.fillStyle;
    ctx.stroke(path);
  }
  if (!moving && (theme === 'mono' || theme === 'midnight')) {
    atlas.hatch ??= paperPattern(ctx, theme);
    atlas.hatch.setTransform(new DOMMatrix().scale(1 / k));
    ctx.fillStyle = atlas.hatch;
    ctx.globalAlpha = theme === 'mono' ? .62 : .19;
    for (const [, , path] of visible) ctx.fill(path);
    ctx.globalAlpha = 1;
  }
  if (layers.grid) {
    ctx.lineWidth = .76 / k;
    ctx.strokeStyle = theme === 'mono' ? inks.landGrid : inks.grid;
    ctx.stroke(zoom > 11 && !plate.quick ? plate.detail : zoom > 2.5 && plate.fine ? plate.fine : plate.grid);
    ctx.lineWidth = 1.2 / k;
    ctx.strokeStyle = theme === 'mono' ? inks.line : '#ffebacbd';
    ctx.stroke(plate.equator);
    ctx.setLineDash([4 / k, 5 / k]);
    ctx.lineWidth = .95 / k;
    ctx.strokeStyle = theme === 'mono' ? inks.grid : '#ffedc095';
    for (const path of plate.special) ctx.stroke(path);
  }
  ctx.restore();
  ctx.lineWidth = 1.24 / k;
  ctx.strokeStyle = inks.ink;
  ctx.stroke(plate.sphere);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (layers.grid && zoom <= 1.05 && !moving) annotate(ctx, atlas);
  if (layers.labels && !plate.quick) drawNames(ctx, atlas, k, x, y);
  if (atlas.tracing || (layers.grid && zoom <= 1.05 && !roundView(atlas.kind))) {
    ctx.save();
    const line = { type: 'LineString', coordinates: [-90, -45, 0, 45, 90].map(lat => [atlas.tracing?.lon ?? atlas.meridian, lat]) };
    ctx.beginPath();
    geoPath(projection, ctx)(line);
    ctx.lineWidth = atlas.tracing ? 2.6 : 1.1;
    ctx.strokeStyle = theme === 'midnight' ? inks.red : '#e34b2f';
    if (!atlas.tracing) ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.restore();
  }
}

function annotate(ctx, atlas) {
  const { projection, width, height, meridian, kind, inks } = atlas;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '11px Consolas, monospace';
  if (!roundView(kind)) {
    const [x, y0] = projection([meridian, kind === 'mercator' ? 85.05 : 90]);
    ctx.fillStyle = inks.red;
    if (y0 > 91) ctx.fillText(longitude(meridian), x, y0 - 8);
    ctx.fillStyle = inks.ink;
    if (width > 680) {
      for (const lat of [-60, -30, 0, 30, 60]) {
        const [x, y] = projection([meridian - 179.99, lat]);
        if (x < 32 || y < 84 || y > height - 62) continue;
        ctx.fillText(Math.abs(lat) + '°' + (lat ? lat < 0 ? 'S' : 'N' : ''), x - 20, y + 4);
      }
    }
  }
  ctx.restore();
}

export function paintHighlight(atlas, country, selected, amount = 1) {
  const { ctx, plate, projection, dpr, width, height, inks } = atlas;
  const part = plate.lands.get(country);
  if (!part || !Number.isFinite(part.bounds[0][0])) return;
  ctx.save();
  const { k, x, y } = place(ctx, projection, dpr);
  ctx.lineJoin = 'round';
  ctx.fillStyle = selected ? inks.selected : inks.hover;
  ctx.globalAlpha = amount;
  ctx.fill(part.path);
  ctx.strokeStyle = selected ? inks.trace : inks.ink;
  ctx.lineWidth = (selected ? 2.2 : 1.5) / k;
  if (selected && amount < 1) {
    const [[x0, y0], [x1, y1]] = part.bounds;
    const perimeter = Math.max(1, 2 * (x1 - x0 + y1 - y0));
    ctx.setLineDash([perimeter * amount, perimeter * (1 - amount)]);
  }
  ctx.stroke(part.path);
  ctx.restore();
  if (!selected || !atlas.layers.labels) return;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const center = onSheet(atlas, [country.centroidLon, country.centroidLat]);
  const point = part.labelInside || !center ? part.label : part.center;
  const px = point[0] * k + x;
  const py = point[1] * k + y;
  if (px >= 0 && px <= width && py >= 0 && py <= height) {
    ctx.globalAlpha = amount;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#111e35';
    ctx.fill();
    ctx.strokeStyle = '#fffdf2';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = 'bold 16px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#111e35';
    const title = ctx.measureText(country.name).width > width * .8 ? territoryCode(country) || country.name : country.name;
    const top = py - (atlas.journey.length ? 18 : 10);
    ctx.strokeText(title, px, top);
    ctx.fillStyle = '#fffdf2';
    ctx.fillText(title, px, top);
  }
  ctx.restore();
}

export function drawTrack(atlas) {
  const { ctx, pins, journey, inks, projection, dpr, tracing } = atlas;
  const points = pins.length ? pins : journey;
  if (!points.length && !tracing?.point) return;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (points.length > 1) {
    ctx.beginPath();
    geoPath(projection, ctx)({ type: 'LineString', coordinates: points });
    ctx.lineWidth = 4;
    ctx.strokeStyle = inks.paper;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = inks.red;
    ctx.setLineDash(journey.length && !pins.length ? [7, 4] : []);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const list = tracing?.point ? [tracing.point] : points;
  list.forEach((point, i) => {
    if (!onSheet(atlas, point)) return;
    const [x, y] = projection(point);
    ctx.beginPath();
    ctx.arc(x, y, list.length === 1 ? 6 : 10, 0, Math.PI * 2);
    ctx.fillStyle = inks.red;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = inks.paper;
    ctx.stroke();
    if (list.length > 1) {
      ctx.fillStyle = inks.paper;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(pins.length ? ['A', 'B'][i] : i + 1, x, y);
    }
  });
  ctx.restore();
}
