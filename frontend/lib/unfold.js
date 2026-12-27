import { geoArea, geoOrthographic, geoPath } from 'd3-geo';
import { compileFold } from './globeFold';
import { clamp } from './geoUtils';
import { EQUATOR, GRID, SPHERE } from './atlasRenderer';

const TAU = Math.PI * 2;
const BLUE = '#163b96';
const INK = '#12244e';
const PAPER = '#f6f2e6';
const RED = '#d84020';
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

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

function projectionFor(radius, view) {
  return geoOrthographic().rotate([-view.lon, -view.lat]).angle(-view.roll)
    .scale(radius).translate([0, 0]);
}

function globe(ctx, atlas, radius, view, quality, opacity = 1) {
  const projection = projectionFor(radius, view).precision(quality === 'full' ? .18 : .8);
  const path = geoPath(projection, ctx);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fillStyle = BLUE;
  ctx.fill();

  if (quality !== 'wire') {
    const earth = new Path2D();
    const pen = geoPath(projection, earth);
    if (quality === 'full') {
      for (const country of atlas.countries) pen(country.feature);
      // Graduated impressions extend into the sea without widening borders.
      for (const [width, color] of [[12, '#a9c8ff25'], [7, '#a9c8ff55'], [3, '#dce3ffaa']]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke(earth);
      }
    } else {
      for (const country of atlas.preview) pen(country);
    }
    ctx.fillStyle = '#f5efd8';
    ctx.fill(earth);
    ctx.strokeStyle = '#354976';
    ctx.lineWidth = .65;
    ctx.stroke(earth);
  }

  ctx.lineWidth = .8;
  ctx.strokeStyle = '#8aaad4b0';
  ctx.beginPath();
  path(GRID);
  ctx.stroke();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = '#f7f2e5d9';
  ctx.beginPath();
  path(EQUATOR);
  ctx.stroke();
  if (quality === 'full') hatch(ctx, radius, 0, 0);

  const shade = ctx.createRadialGradient(-radius * .21, -radius * .24, radius * .28, 0, 0, radius);
  shade.addColorStop(0, '#eef1ff00');
  shade.addColorStop(.72, '#132d650f');
  shade.addColorStop(1, '#0a225966');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  rim(ctx, radius, 0, 0, view.roll * Math.PI / 180, opacity);
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  path({ type: 'LineString', coordinates: [[view.lon, -90], [view.lon, 0], [view.lon, 90]] });
  ctx.strokeStyle = RED;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const [x, y] = projection([view.lon, 0]);
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, TAU);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = PAPER;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Reuse the engraved artwork on idle frames. Only real axis changes require
// reprojecting the polygons, and only the picked outline changes on hover.
export function createGlobe(canvas, target, atlas, view) {
  const ctx = canvas.getContext('2d');
  let radius, x, y, size, plate, wire, fold;
  function resize() {
    const bounds = target.getBoundingClientRect();
    radius = bounds.width / 2;
    x = bounds.left + radius;
    y = bounds.top + radius;
    size = Math.ceil(radius + 44) * 2;
    canvas.width = Math.round(canvas.clientWidth * atlas.dpr);
    canvas.height = Math.round(canvas.clientHeight * atlas.dpr);
    plate = wire = null;
  }
  resize();

  function imprint(quality) {
    const texture = document.createElement('canvas');
    texture.width = texture.height = Math.round(size * atlas.dpr);
    const ink = texture.getContext('2d');
    ink.setTransform(atlas.dpr, 0, 0, atlas.dpr, texture.width / 2, texture.height / 2);
    globe(ink, atlas, radius, view, quality);
    return { texture, roll: view.roll };
  }

  function clear(cx = x, cy = y) {
    const dpr = atlas.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    ctx.translate(cx, cy);
  }

  function reveal(art, amount) {
    if (amount <= 0) return;
    ctx.save();
    ctx.rotate((view.roll - art.roll) * Math.PI / 180);
    if (amount < 1) {
      // A sweep from the selected meridian to both coasts.
      const edge = smooth(amount) * size / 2;
      ctx.rotate(view.roll * Math.PI / 180);
      ctx.beginPath();
      ctx.rect(-edge, -size, edge * 2, 2 * size);
      ctx.clip();
      ctx.rotate(-view.roll * Math.PI / 180);
    }
    ctx.drawImage(art.texture, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function paint(intro = 1, hover) {
    clear();
    if (intro < 1) {
      wire ??= imprint('wire');
      reveal(wire, Math.min(1, intro * 1.85));
    } else wire = null;
    if (intro > .25) {
      plate ??= imprint('full');
      reveal(plate, (intro - .25) / .75);
    }
    if (hover) {
      ctx.beginPath();
      geoPath(projectionFor(radius, view).precision(.18), ctx)(hover.feature);
      ctx.fillStyle = '#f4b346e6';
      ctx.fill();
      ctx.strokeStyle = '#912e1c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  function prepareIntro() {
    // Compile and rasterize both impressions before the animation clock starts.
    // The reveal itself then consists only of clipping and cached image draws.
    wire ??= imprint('wire');
    plate ??= imprint('full');
  }
  function turn(settled = false) {
    plate = wire = null;
    if (settled) return paint();
    clear();
    globe(ctx, atlas, radius, view, 'preview');
  }

  function unfold(progress) {
    const align = smooth(Math.min(progress / .32, 1));
    const spread = smooth(clamp((progress - .32) / .68, 0, 1));
    clear(mix(x, atlas.baseTranslate[0], smooth(progress)), mix(y, atlas.baseTranslate[1], smooth(progress)));
    if (progress > .19) fold ??= compileFold(atlas, view.lon);
    if (spread) fold(ctx, radius, atlas.baseScale, spread);
    else globe(ctx, atlas, radius,
      { lon: view.lon, lat: view.lat * (1 - align), roll: view.roll * (1 - align) },
      'preview', 1 - align);
  }
  function invert(clientX, clientY) {
    const dx = clientX - x, dy = clientY - y;
    if (Math.hypot(dx, dy) > radius) return null;
    return projectionFor(radius, view).invert([dx, dy]);
  }

  return { resize, paint, prepareIntro, turn, unfold, invert, degrees: () => 180 / (Math.PI * radius) };
}
