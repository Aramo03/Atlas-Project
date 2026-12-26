import { geoPath } from 'd3-geo';
import { clamp } from './geoUtils';
import { centerOf, projectionFor, roundView } from './cartography';

const TAP_SLOP = 6;
const DOUBLE_TAP_MS = 320;

// Frame the territory in the part of the sheet left clear by the dossier.
function frame(atlas) {
  const wide = atlas.width >= 760;
  const left = wide ? 360 : 0;
  const top = wide ? 70 : 74;
  const bottom = wide ? 60 : Math.min(atlas.sheetHeight || 265, atlas.height * .75);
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
  const { canvas } = atlas;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointers = new Map();
  let anchor = null;
  let moved = false;
  let lastTap = null;
  let drawFrame = 0;
  let hoverFrame = 0;
  let settle = 0;
  let spin = null;
  let inertia = 0;
  let speed;
  let lastMove;

  const rest = () => {
    clearTimeout(settle);
    atlas.moving = false;
    if (atlas.plate?.quick) atlas.rotate(atlas.meridian, atlas.tilt, false);
    else atlas.redraw();
  };

  const schedule = () => {
    atlas.moving = true;
    clearTimeout(settle);
    settle = setTimeout(rest, 125);
    if (!drawFrame) drawFrame = requestAnimationFrame(draw);
  };

  const draw = () => {
    drawFrame = 0;
    if (spin) {
      atlas.rotate(...spin);
      spin = null;
    } else atlas.redraw();
  };

  // Accumulate all deltas, but redraw at most once per display frame.
  const moveView = (scale, translate) => {
    atlas.projection.scale(scale).translate(translate);
    atlas.clampView();
    schedule();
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
    cancelAnimationFrame(inertia);
    inertia = 0;
    const interrupted = !!atlas.anim;
    cancelAnimationFrame(atlas.anim);
    atlas.anim = 0;
    if (interrupted && !drawFrame) drawFrame = requestAnimationFrame(draw);
  };

  atlas.cancelAnim = () => {
    stopFlight();
    spin = null;
    clearTimeout(settle);
    atlas.moving = false;
    if (atlas.plate?.quick) atlas.rotate(atlas.meridian, atlas.tilt, false);
    lastTap = null;
    for (const id of pointers.keys()) {
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    pointers.clear();
    anchor = null;
    canvas.classList.remove('is-dragging');
  };

  atlas.flyTo = (scale, [x, y], immediate = false, done) => {
    const { projection } = atlas;
    const continuation = !!atlas.anim;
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
    if (immediate || reduced.matches || length < 0.001 || document.hidden) return finish();

    const duration = clamp(420 + length * 145, 480, 1200);
    const start = performance.now();
    const step = now => {
      const t = clamp((now - start) / duration, 0, 1);
      if (t === 1 || reduced.matches) return finish();
      const u = continuation ? 1 - (1 - t) ** 2 : t * t * (3 - 2 * t);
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

  atlas.frameRoute = points => {
    if (points.length < 2) return atlas.reset();
    const wide = atlas.width >= 760;
    const width = atlas.width - (wide ? 375 : 24);
    const height = Math.max(96, atlas.height - (wide ? 160 : 445));
    const measuring = projectionFor(atlas.kind, atlas.meridian, atlas.tilt).translate([0, 0]);
    const [[x0, y0], [x1, y1]] = geoPath(measuring).bounds({ type: 'LineString', coordinates: points });
    if (![x0, y0, x1, y1].every(Number.isFinite)) return atlas.reset();
    const ratio = Math.min(.7 * width / (x1 - x0), .7 * height / (y1 - y0));
    const scale = clamp(ratio * measuring.scale(), .9 * atlas.baseScale, 32 * atlas.baseScale);
    const factor = scale / measuring.scale();
    atlas.flyTo(scale, [
      (atlas.width - (wide ? 344 : 0) - (x0 + x1) * factor) / 2,
      (atlas.height - (wide ? 0 : Math.min(300, atlas.height * .43)) - (y0 + y1) * factor) / 2,
    ]);
  };

  atlas.goto = (point, zoom = 5, panel = false) => {
    let [lon, lat] = point;
    if (roundView(atlas.kind)) atlas.configure(atlas.kind, lon, lat);
    if (atlas.kind === 'mercator') lat = clamp(lat, -85.05, 85.05);
    const [x, y] = atlas.projection([lon, lat]);
    const [tx, ty] = atlas.projection.translate();
    const scale = atlas.baseScale * zoom;
    const factor = scale / atlas.projection.scale();
    const wide = atlas.width >= 760;
    const cx = (atlas.width - (panel && wide ? 340 : 0)) / 2;
    const cy = (atlas.height - (panel && !wide ? 206 : 0)) / 2;
    atlas.flyTo(scale, [cx - (x - tx) * factor, cy - (y - ty) * factor]);
  };

  atlas.focus = (country, immediate = false) => {
    if (!country?.feature) return;
    const rect = frame(atlas);
    const point = centerOf(country);
    if (roundView(atlas.kind)) atlas.configure(atlas.kind, ...point);
    const measuring = projectionFor(atlas.kind, atlas.meridian, atlas.tilt).translate([0, 0]);
    const path = geoPath(measuring);
    let [[x0, y0], [x1, y1]] = path.bounds(country.feature);
    let center = [(x0 + x1) / 2, (y0 + y1) / 2];
    // A cut through an island group can give it a nearly world-wide box.
    // Measure on an unbroken meridian, then aim at the original centroid.
    if (x1 - x0 > Math.PI * measuring.scale() && !roundView(atlas.kind) && country.region !== 'Antarctica') {
      center = measuring(point);
      measuring.rotate([-point[0], 0]);
      [[x0, y0], [x1, y1]] = path.bounds(country.feature);
    }
    if (!Number.isFinite(center[0] + center[1])) return atlas.goto(point, 5);
    const fit = 0.74 * Math.min(rect.width / (x1 - x0), rect.height / (y1 - y0));
    const scale = clamp(fit * measuring.scale(), atlas.baseScale * 1.35, atlas.baseScale * 36);
    const ratio = scale / measuring.scale();
    atlas.flyTo(scale, [rect.x - center[0] * ratio, rect.y - center[1] * ratio], immediate);
  };

  const zoomScale = scale => clamp(scale, atlas.baseScale * 0.9, atlas.baseScale * 56);

  atlas.zoomAt = (x, y, factor) => {
    const { projection } = atlas;
    atlas.onManual?.();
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
    atlas.onManual?.();
    atlas.cancelAnim();
    atlas.clearHover();
    if (roundView(atlas.kind) && atlas.zoom <= 1.2) {
      atlas.rotate(atlas.meridian - dx * .3, atlas.tilt + dy * .3, false);
      return;
    }
    const [x, y] = atlas.projection.translate();
    moveView(atlas.projection.scale(), [x + dx, y + dy]);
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
      scale: atlas.projection.scale(),
      translate: atlas.projection.translate(),
      rotation: [atlas.meridian, atlas.tilt],
    } : null;
    canvas.classList.toggle('is-dragging', Boolean(anchor));
  };

  const onPointerDown = event => {
    if (!atlas.interactive || event.button !== 0) return;
    atlas.onManual?.();
    stopFlight();
    speed = null;
    lastMove = null;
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
    if (pointers.size === 1 && roundView(atlas.kind) && atlas.zoom <= 1.2) {
      const factor = 70 / anchor.scale;
      spin = [anchor.rotation[0] - (x - anchor.x) * factor, anchor.rotation[1] + (y - anchor.y) * factor];
      schedule();
      return;
    }
    if (pointers.size === 1 && event.type === 'pointermove') {
      const now = performance.now();
      if (lastMove) {
        const dt = Math.max(12, now - lastMove.now);
        speed = [(x - lastMove.x) / dt, (y - lastMove.y) / dt];
      }
      lastMove = { x, y, now };
    }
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
        atlas.hoverTime = performance.now();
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
    if (moved && released && !pointers.size && !reduced.matches && speed && performance.now() - lastMove.now < 80) {
      let time = performance.now();
      const drift = now => {
        const dt = clamp(now - time, 1, 34);
        time = now;
        speed = speed.map(v => clamp(v, -2.2, 2.2) * Math.exp(-dt / 135));
        if (Math.hypot(...speed) < .04 || document.hidden || reduced.matches) return;
        const [x, y] = atlas.projection.translate();
        moveView(atlas.projection.scale(), [x + speed[0] * dt, y + speed[1] * dt]);
        inertia = requestAnimationFrame(drift);
      };
      inertia = requestAnimationFrame(drift);
    }
    if (!released || moved || pointers.size) return;
    const hit = atlas.pick(clientX, clientY);
    if (atlas.measure) {
      if (hit) atlas.onPin?.([hit.lon, hit.lat]);
      return;
    }
    const country = hit?.country ?? null;
    const doubleTap = Boolean(lastTap?.country === country
      && timeStamp - lastTap.timeStamp <= DOUBLE_TAP_MS
      && Math.hypot(clientX - lastTap.clientX, clientY - lastTap.clientY) < 24);
    lastTap = doubleTap ? null : { country, clientX, clientY, timeStamp };
    if (doubleTap && !country) atlas.zoomAt(...atlas.local(clientX, clientY), 2);
    else atlas.select(country, doubleTap);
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
    clearTimeout(settle);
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
