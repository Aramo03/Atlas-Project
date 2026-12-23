import { geoCentroid } from 'd3-geo';

const FLY_MS = 760;
const CLICK_WINDOW_MS = 240;
const CLICK_MOVE_LIMIT = 6;
const FOCUS_PAD = 78;

const clampNum = (value, min, max) => Math.min(max, Math.max(min, value));

export function bindAtlasInteractions(atlas) {
  const canvas = atlas.canvas;

  let dragging = false;
  let moved = 0;
  let dragStart = null;
  let clickTimer = 0;


  atlas.cancelAnim = () => {
    cancelAnimationFrame(atlas.anim);
    atlas.anim = 0;
  };

  atlas.flyTo = (scale, translate) => {
    atlas.cancelAnim();
    const projection = atlas.projection;
    const fromScale = projection.scale();
    const fromTranslate = projection.translate();
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / FLY_MS);
      const eased = 1 - Math.pow(1 - t, 3);

      projection.scale(fromScale + (scale - fromScale) * eased);
      projection.translate([
        fromTranslate[0] + (translate[0] - fromTranslate[0]) * eased,
        fromTranslate[1] + (translate[1] - fromTranslate[1]) * eased,
      ]);
      atlas.landDirty = true;
      atlas.render();

      atlas.anim = t < 1 ? requestAnimationFrame(step) : 0;
    };

    atlas.anim = requestAnimationFrame(step);
  };

  atlas.zoomAt = (x, y, factor) => {
    atlas.cancelAnim();
    const projection = atlas.projection;
    const current = projection.scale();
    const next = clampNum(current * factor, atlas.baseScale * 0.9, atlas.baseScale * 22);
    const ratio = next / current;
    const [tx, ty] = projection.translate();

    projection.scale(next);
    projection.translate([x - (x - tx) * ratio, y - (y - ty) * ratio]);

    atlas.clampView();
    atlas.landDirty = true;
    atlas.render();
  };

  atlas.zoomBy = (factor) => {
    atlas.zoomAt(atlas.width / 2, atlas.height / 2, factor);
  };

  atlas.reset = () => {
    atlas.flyTo(atlas.baseScale, atlas.baseTranslate);
  };

  atlas.focus = (country) => {
    if (!country || !country.feature) return;
    const projection = atlas.projection;
    const prevScale = projection.scale();
    const prevTranslate = projection.translate();

    projection.fitExtent(
      [
        [FOCUS_PAD, FOCUS_PAD],
        [atlas.width - FOCUS_PAD, atlas.height - FOCUS_PAD],
      ],
      country.feature,
    );

    const scale = clampNum(projection.scale(), atlas.baseScale * 1.35, atlas.baseScale * 12);

    let lon = country.centroidLon;
    let lat = country.centroidLat;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
      [lon, lat] = geoCentroid(country.feature);
    }

    projection.scale(scale);
    projection.translate([atlas.width / 2, atlas.height / 2]);
    const projected = projection([lon, lat]);

    projection.scale(prevScale);
    projection.translate(prevTranslate);

    if (!projected) return;
    const target = [atlas.width - projected[0], atlas.height - projected[1]];
    atlas.flyTo(scale, target);
  };


  const armClick = (country) => {
    if (clickTimer) {
      clearTimeout(clickTimer);
      clickTimer = 0;
      atlas.select(country, Boolean(country));
      return;
    }
    atlas.select(country, false);
    clickTimer = window.setTimeout(() => {
      clickTimer = 0;
    }, CLICK_WINDOW_MS);
  };


  const onWheel = (event) => {
    if (!atlas.interactive) return;
    event.preventDefault();
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    const [x, y] = atlas.local(event.clientX, event.clientY);
    atlas.zoomAt(x, y, Math.exp(-delta * 0.00115));
  };

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    atlas.cancelAnim();
    dragging = true;
    moved = 0;
    dragStart = {
      x: event.clientX,
      y: event.clientY,
      translate: atlas.projection.translate(),
    };
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event) => {
    if (dragging) {
      const dx = event.clientX - dragStart.x;
      const dy = event.clientY - dragStart.y;
      moved = Math.max(moved, Math.hypot(dx, dy));
      atlas.projection.translate([
        dragStart.translate[0] + dx,
        dragStart.translate[1] + dy,
      ]);
      atlas.clampView();
      atlas.landDirty = true;
      atlas.render();
      return;
    }

    const hit = atlas.pick(event.clientX, event.clientY);
    const country = hit?.country ?? null;
    const changed = country !== atlas.hover;
    atlas.hover = country;
    canvas.classList.toggle('is-country', Boolean(country));
    if (changed) atlas.render();
    atlas.onHover?.(hit, event.clientX, event.clientY);
  };

  const onPointerUp = (event) => {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture?.(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    if (moved < CLICK_MOVE_LIMIT) {
      const hit = atlas.pick(event.clientX, event.clientY);
      armClick(hit?.country ?? null);
    }
  };

  const onPointerLeave = () => {
    if (dragging) return;
    atlas.hover = null;
    canvas.classList.remove('is-country');
    atlas.render();
    atlas.onHover?.(null, 0, 0);
  };

  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);

  return function cleanup() {
    atlas.cancelAnim();
    clearTimeout(clickTimer);
    clickTimer = 0;
    canvas.removeEventListener('wheel', onWheel);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
  };
}