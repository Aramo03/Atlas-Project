import { geoCentroid, geoNaturalEarth1, geoPath } from 'd3-geo';
import { clamp } from './geoUtils';

const TAP_SLOP = 6;
const DOUBLE_TAP_MS = 320;

// Frame the territory in the part of the sheet left clear by the dossier.
function frame(atlas) {
  const wide = atlas.width >= 760;
  const left = wide ? 360 : 0;
  const top = wide ? 70 : 74;
  const bottom = wide ? 60 : Math.min(265, atlas.height * 0.55);
  const width = atlas.width - left;
  const height = Math.max(1, atlas.height - top - bottom);
  return { width, height, x: left + width / 2, y: top + height / 2 };
}

function contactPoints(pointers) {
  const [a, b] = pointers.values();
  if (!b) return { x: a[0], y: a[1], span: 1 };
  return {
    x: (a[0] + b[0]) / 2,
    y: (a[1] + b[1]) / 2,
    span: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
  };
}

export function bindAtlasInteractions(atlas) {
  const { canvas, projection } = atlas;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointers = new Map();
  let anchor = null;
  let moved = false;
  let lastTap = null;
  let drawFrame = 0;
  let hoverFrame = 0;

  const draw = () => {
    drawFrame = 0;
    atlas.landDirty = true;
    atlas.render();
  };

  // Accumulate all deltas, but redraw at most once per display frame.
  const moveView = (scale, translate) => {
    projection.scale(scale).translate(translate);
    atlas.clampView();
    if (!drawFrame) drawFrame = requestAnimationFrame(draw);
  };

  atlas.clearHover = () => {
    cancelAnimationFrame(hoverFrame);
    hoverFrame = 0;
    const hadHover = Boolean(atlas.hover);
    atlas.hover = null;
    canvas.classList.remove('is-country');
    atlas.onHover?.(null, 0, 0);
    if (hadHover) atlas.render();
  };

  const stopFlight = () => {
    const rest = !!atlas.anim;
    cancelAnimationFrame(atlas.anim);
    atlas.anim = 0;
    if (rest && !drawFrame) drawFrame = requestAnimationFrame(draw);
  };

  atlas.cancelAnim = () => {
    stopFlight();
    lastTap = null;
    for (const id of pointers.keys()) {
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    pointers.clear();
    anchor = null;
    canvas.classList.remove('is-dragging');
  };

  atlas.flyTo = (scale, [x, y], immediate = false, done) => {
    atlas.cancelAnim();
    atlas.clearHover();
    cancelAnimationFrame(drawFrame);
    drawFrame = 0;
    const startScale = projection.scale();
    const [sx, sy] = projection.translate();
    const cx = atlas.width / 2;
    const cy = atlas.height / 2;
    // A hyperbolic camera path pulls back on long trips between close-ups.
    // Positions and half the visible span are expressed in projection units.
    const distance = Math.hypot(
      (cx - sx) / startScale - (cx - x) / scale,
      (cy - sy) / startScale - (cy - y) / scale,
    );
    const span = Math.max(cx, cy);
    const z0 = span / startScale;
    const z1 = span / scale;
    const length = Math.acosh(1 + (distance ** 2 + (z1 - z0) ** 2) / (2 * z0 * z1));
    const finish = () => {
      atlas.anim = 0;
      projection.scale(scale).translate([x, y]);
      draw();
      done?.();
    };
    if (immediate || reduced.matches || length < 0.001) return finish();

    const duration = clamp(420 + length * 145, 480, 1200);
    const start = performance.now();
    const step = now => {
      const t = clamp((now - start) / duration, 0, 1);
      if (t === 1 || reduced.matches) return finish();
      const u = t * t * (3 - 2 * t);
      const a = Math.sinh((1 - u) * length) / Math.sinh(length);
      const b = Math.sinh(u * length) / Math.sinh(length);
      const k = a * startScale + b * scale;
      const boost = Math.max(1, atlas.baseScale * 0.9 / k);
      projection.scale(k * boost).translate([
        cx + boost * (a * (sx - cx) + b * (x - cx)),
        cy + boost * (a * (sy - cy) + b * (y - cy)),
      ]);
      draw();
      atlas.anim = requestAnimationFrame(step);
    };
    atlas.anim = requestAnimationFrame(step);
  };

  atlas.reset = (immediate = false, done) => atlas.flyTo(atlas.baseScale, atlas.baseTranslate, immediate, done);

  atlas.focus = (country, immediate = false) => {
    if (!country?.feature) return;
    const rect = frame(atlas);
    const measuring = geoNaturalEarth1().rotate(projection.rotate()).translate([0, 0]);
    const path = geoPath(measuring);
    let [[x0, y0], [x1, y1]] = path.bounds(country.feature);
    let center = [(x0 + x1) / 2, (y0 + y1) / 2];
    // A cut through an island group can give it a nearly world-wide box.
    // Measure on an unbroken meridian, then aim at the original centroid.
    if (x1 - x0 > Math.PI * measuring.scale()) {
      const point = Number.isFinite(country.centroidLon) && Number.isFinite(country.centroidLat)
        ? [country.centroidLon, country.centroidLat]
        : geoCentroid(country.feature);
      center = measuring(point);
      measuring.rotate([-point[0], 0]);
      [[x0, y0], [x1, y1]] = path.bounds(country.feature);
    }
    const fit = 0.74 * Math.min(rect.width / (x1 - x0), rect.height / (y1 - y0));
    const scale = clamp(fit * measuring.scale(), atlas.baseScale * 1.35, atlas.baseScale * 36);
    const ratio = scale / measuring.scale();
    atlas.flyTo(scale, [rect.x - center[0] * ratio, rect.y - center[1] * ratio], immediate);
  };

  const zoomScale = scale => clamp(scale, atlas.baseScale * 0.9, atlas.baseScale * 56);

  atlas.zoomAt = (x, y, factor) => {
    atlas.cancelAnim();
    atlas.clearHover();
    const scale = zoomScale(projection.scale() * factor);
    const ratio = scale / projection.scale();
    const [tx, ty] = projection.translate();
    moveView(scale, [x - (x - tx) * ratio, y - (y - ty) * ratio]);
  };

  atlas.zoomBy = factor => {
    const { x, y } = atlas.selected ? frame(atlas) : { x: atlas.width / 2, y: atlas.height / 2 };
    atlas.zoomAt(x, y, factor);
  };

  atlas.panBy = (dx, dy) => {
    atlas.cancelAnim();
    atlas.clearHover();
    const [x, y] = projection.translate();
    moveView(projection.scale(), [x + dx, y + dy]);
  };

  const onWheel = event => {
    if (!atlas.interactive || pointers.size) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? atlas.height : 1;
    const [x, y] = atlas.local(event.clientX, event.clientY);
    atlas.zoomAt(x, y, Math.exp(-event.deltaY * unit * 0.00115));
  };

  const reanchor = () => {
    anchor = pointers.size ? {
      ...contactPoints(pointers),
      scale: projection.scale(),
      translate: projection.translate(),
    } : null;
    canvas.classList.toggle('is-dragging', Boolean(anchor));
  };

  const onPointerDown = event => {
    if (!atlas.interactive || event.button !== 0) return;
    stopFlight();
    atlas.clearHover();
    pointers.set(event.pointerId, atlas.local(event.clientX, event.clientY));
    canvas.setPointerCapture(event.pointerId);
    moved = pointers.size > 1;
    if (moved) lastTap = null;
    reanchor();
  };

  const drag = event => {
    pointers.set(event.pointerId, atlas.local(event.clientX, event.clientY));
    const { x, y, span } = contactPoints(pointers);
    if (!moved && Math.hypot(x - anchor.x, y - anchor.y) < TAP_SLOP) return;
    moved = true;
    lastTap = null;
    const scale = zoomScale(anchor.scale * span / anchor.span);
    const ratio = scale / anchor.scale;
    const [tx, ty] = anchor.translate;
    moveView(scale, [x - (anchor.x - tx) * ratio, y - (anchor.y - ty) * ratio]);
  };

  const onPointerMove = event => {
    if (!atlas.interactive) return;
    if (pointers.has(event.pointerId)) return drag(event);
    if (pointers.size || atlas.anim || event.pointerType === 'touch') return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(hoverFrame);
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      if (!atlas.interactive) return;
      const hit = atlas.pick(clientX, clientY);
      const country = hit?.country ?? null;
      if (country !== atlas.hover) {
        atlas.hover = country;
        canvas.classList.toggle('is-country', Boolean(country));
        atlas.render();
      }
      atlas.onHover?.(hit, clientX, clientY);
    });
  };

  const onPointerEnd = event => {
    const { pointerId, clientX, clientY, timeStamp } = event;
    if (!pointers.has(pointerId)) return;
    const released = event.type === 'pointerup' && atlas.interactive;
    if (released) drag(event);
    else lastTap = null;
    pointers.delete(pointerId);
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    reanchor();
    if (!released || moved || pointers.size) return;
    const country = atlas.pick(clientX, clientY)?.country ?? null;
    const doubleTap = Boolean(country && lastTap?.country === country
      && timeStamp - lastTap.timeStamp <= DOUBLE_TAP_MS
      && Math.hypot(clientX - lastTap.clientX, clientY - lastTap.clientY) < 24);
    lastTap = doubleTap ? null : { country, clientX, clientY, timeStamp };
    atlas.select(country, doubleTap);
  };

  const onPointerLeave = () => {
    if (!pointers.size && atlas.interactive) atlas.clearHover();
  };

  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerEnd);
  canvas.addEventListener('pointercancel', onPointerEnd);
  canvas.addEventListener('lostpointercapture', onPointerEnd);
  canvas.addEventListener('pointerleave', onPointerLeave);

  return function cleanup() {
    atlas.cancelAnim();
    cancelAnimationFrame(drawFrame);
    cancelAnimationFrame(hoverFrame);
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerEnd);
    canvas.removeEventListener('pointercancel', onPointerEnd);
    canvas.removeEventListener('lostpointercapture', onPointerEnd);
    canvas.removeEventListener('pointerleave', onPointerLeave);
  };
}
