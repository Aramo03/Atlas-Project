import { geographicPoint, onSheet } from './cartography';
import { territoryCode } from './placeNames';

// These are typographic anchors within an ocean or continent, never points
// of interest, political boundaries or coordinates of capital cities.
const water = [
  ['ATLANTIC', -38, 25, -.33], ['PACIFIC', -137, -14, .13],
  ['INDIAN', 81, -25, -.22], ['PACIFIC', 156, 23, -.14],
];
const continents = [
  ['AFRICA', 19, 8], ['ASIA', 98, 46], ['EUROPE', 18, 51],
  ['N. AMERICA', -103, 47], ['S. AMERICA', -58, -13],
  ['OCEANIA', 136, -26], ['ANTARCTICA', 20, -81],
];

function curve(ctx, text, x, y, extent, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const radius = extent * 2.8;
  for (let i = 0; i < text.length; i++) {
    const a = (i / (text.length - 1) - .5) * extent / radius;
    ctx.save();
    ctx.translate(Math.sin(a) * radius, (1 - Math.cos(a)) * radius);
    ctx.rotate(a);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

export function drawNames(ctx, atlas, k, tx, ty) {
  const { width, height, plate, inks, projection } = atlas;
  const zoom = projection.scale() / atlas.baseScale;
  const markers = atlas.tracing?.point ? [atlas.tracing.point] :
    atlas.pins.length ? atlas.pins : atlas.journey;
  const occupied = markers.filter(p => onSheet(atlas, p)).map(p => {
    const [x, y] = projection(p);
    return { x, y, hw: 13, hh: 13 };
  });
  const reserve = (x, y, hw, hh) => {
    if (x - hw < 4 || x + hw > width - 4 || y < hh || y > height - hh) return false;
    if (!geographicPoint(atlas, x - hw, y) || !geographicPoint(atlas, x + hw, y)) return false;
    if (occupied.some(r => Math.abs(x - r.x) < r.hw + hw && Math.abs(y - r.y) < r.hh + hh)) return false;
    occupied.push({ x, y, hw, hh });
    return true;
  };
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (zoom < 3.7 && projection.scale() > 104) {
    const extent = Math.min(projection.scale() * .46, 146);
    ctx.fillStyle = inks.seaType;
    ctx.font = 'italic ' + Math.min(17, 10 + extent / 20) + 'px Georgia, serif';
    ctx.globalAlpha = Math.min(.86, (3.7 - zoom) * .65);
    for (const [name, lon, lat, angle] of water) {
      if (!onSheet(atlas, [lon, lat])) continue;
      const [x, y] = projection([lon, lat]);
      const span = extent * name.length / 8;
      if (span < name.length * 9 || !reserve(x, y, span / 2 + 6, 16)) continue;
      curve(ctx, name, x, y, span, angle);
    }
  }
  ctx.fillStyle = inks.ink;
  ctx.strokeStyle = inks.halo;
  ctx.lineWidth = 2.9;
  const world = Math.min(1, Math.max(0, (1.38 - zoom) * 3.8));
  if (world) {
    ctx.globalAlpha = world;
    for (const [label, lon, lat] of continents) {
      if (!onSheet(atlas, [lon, lat])) continue;
      const [x, y] = projection([lon, lat]);
      const size = Math.max(9, Math.min(16, width / 98));
      const space = width < 600 ? .5 : 2;
      ctx.font = 'bold ' + size + 'px Georgia, serif';
      ctx.letterSpacing = space + 'px';
      const hw = ctx.measureText(label).width / 2 + 3;
      if (hw > projection.scale() * .59 || !reserve(x, y, hw, 9)) continue;
      ctx.strokeText(label, x, y);
      ctx.fillText(label, x, y);
    }
    ctx.letterSpacing = '0px';
  }
  if (zoom > 1.03) {
    const reveal = Math.min(1, (zoom - 1.03) * 3);
    for (const [country, part] of plate.labels) {
      const size = Math.sqrt(part.area) * k;
      if (size < 18) break;
      const [cx, cy] = part.label;
      const x = tx + cx * k;
      const y = ty + cy * k;
      if (!Number.isFinite(x + y) || x < 8 || x > width - 8 || y < 8 || y > height - 8) continue;
      const pixels = Math.max(11, Math.min(16, size / 8));
      ctx.font = '600 ' + pixels + 'px "DM Sans", sans-serif';
      const name = ctx.measureText(country.name).width > size * 1.24 ?
        territoryCode(country) || country.name : country.name;
      const hw = ctx.measureText(name).width / 2 + 4;
      if (hw * 1.45 > size) continue;
      if (part.labelInside === undefined) {
        part.labelInside = ctx.isPointInPath(part.path, cx * atlas.dpr, cy * atlas.dpr);
      }
      if (!part.labelInside) continue;
      const hh = pixels / 2 + 3;
      // Offset labels away from measurement pins and numbered journey stops.
      // Keep the text on the same territory when there is enough room.
      let dy = 0;
      if (!reserve(x, y, hw, hh)) {
        if (!markers.length || size < 55) continue;
        dy = [-27, 27].find(offset =>
          ctx.isPointInPath(part.path, cx * atlas.dpr, (cy + offset / k) * atlas.dpr) &&
          reserve(x, y + offset, hw, hh));
        if (!dy) continue;
      }
      ctx.globalAlpha = reveal * Math.min(1, (size - 18) / 9);
      ctx.strokeText(name, x, y + dy);
      ctx.fillText(name, x, y + dy);
    }
  }
  ctx.restore();
}
