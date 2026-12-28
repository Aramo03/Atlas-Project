import { geoContains } from 'd3-geo';
import { inBox, clamp } from './geoUtils';
import { createGlobe } from './unfold';

const wrap = value => ((value + 180) % 360 + 360) % 360 - 180;
const BRAKE = 205;

export function bindCover({ canvas, target, atlas, view, phase, notify }) {
  const stage = createGlobe(canvas, target, atlas, view);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = phase === 'opening';
  const interactive = phase === 'gateway';
  let frame, swing, grip, hover;
  let intro = interactive && view.fresh && !reduced.matches;
  if (intro) stage.prepareIntro();
  const start = performance.now();
  let pending = null;
  let reported = view.lon;
  const canPause = () => canvas.parentElement.querySelector('.spin-toggle')?.getClientRects().length;

  function highlight(country) {
    if (country === hover) return;
    hover = country;
    notify.hover(country);
    stage.paint(1, country);
  }
  function pick(x, y) {
    const point = stage.invert(x, y);
    if (!point) return null;
    const [lon, lat] = point;
    const hit = atlas.index.find(({ country, box }) =>
      inBox(lon, lat, box) && geoContains(country.feature, point));
    return hit?.country ?? null;
  }

  function stopSwing() {
    if (!swing) return;
    // The resting globe rotates around the optical axis on the compositor.
    // Absorb the exact angle before inverting the projection for a hit.
    const transform = getComputedStyle(canvas).transform;
    if (transform !== 'none') {
      const matrix = new DOMMatrixReadOnly(transform);
      view.roll += Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    }
    swing.cancel();
    swing = null;
  }
  function pause(redraw = true) {
    cancelAnimationFrame(frame);
    pending = null;
    stopSwing();
    if (intro || view.idle || hover || view.fast) {
      intro = view.fresh = view.idle = view.fast = false;
      notify.playing(false);
      hover = null;
      notify.hover(null);
      if (redraw) stage.paint();
    }
  }
  function play() {
    if (reduced.matches || !interactive || grip || !canvas.animate || !canPause()) {
      notify.playing(false);
      view.idle = false;
      return;
    }
    pause();
    view.idle = true;
    notify.playing(true);
    swing = canvas.animate([0, 9 - view.roll, 27 - view.roll, 0].map((angle, i) => ({
      transform: 'rotate(' + angle + 'deg)', offset: [0, .25, .75, 1][i], easing: 'ease-in-out',
    })), { duration: 23000, iterations: Infinity });
  }
  function draw(now) {
    if (!interactive) {
      const t = reduced.matches ? 1 : clamp((now - start) / (opening ? 1100 : 900), 0, 1);
      if (t === 1) {
        if (!opening) stage.paint();
        notify.finish(opening);
        return;
      }
      stage.unfold(opening ? t : 1 - t);
    } else {
      const p = clamp((now - start) / 1150, 0, 1);
      stage.paint(p);
      if (p === 1) {
        intro = view.fresh = false;
        if (view.idle) play();
        return;
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function refresh() {
    stage.resize();
    if (swing && !canPause()) pause(false);
    if (interactive) stage.paint(1, hover);
  }
  function visibility() {
    if (document.hidden) swing?.pause();
    else swing?.play();
  }
  const motion = () => { if (interactive && reduced.matches) pause(); };
  if (!interactive || intro) frame = requestAnimationFrame(draw);
  else {
    view.idle = view.fresh = false;
    notify.playing(false);
    stage.paint();
  }
  reduced.addEventListener('change', motion);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('resize', refresh);

  function publish(settled = false) {
    const lon = Math.round(view.lon);
    if (lon !== reported) {
      reported = lon;
      notify.turn(lon);
    }
    view.fast = !settled;
    if (settled) view.lon = lon;
    stage.turn(settled);
  }
  function aim(lon, lat = view.lat, roll = view.roll) {
    if (!interactive || grip) return;
    pause(false);
    view.lon = lon;
    view.lat = clamp(lat, -78, 78);
    view.roll = roll;
    publish();
    // Draw the exact coastlines once the range input is at rest.
    const time = performance.now();
    function settle(now) {
      if (now - time < 120) frame = requestAnimationFrame(settle);
      else publish(true);
    }
    frame = requestAnimationFrame(settle);
  }

  function down(event) {
    if (!interactive || grip || event.button !== 0 || !event.isPrimary) return;
    pause();
    target.setPointerCapture(event.pointerId);
    grip = {
      id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp,
      vx: 0, vy: 0, moved: false, roll: view.roll * Math.PI / 180,
    };
  }
  function move(event) {
    if (!interactive) return;
    if (!grip) {
      if (event.pointerType === 'touch') return;
      if (view.idle || view.fast || intro) pause();
      const { clientX, clientY } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => highlight(pick(clientX, clientY)));
      return;
    }
    if (event.pointerId !== grip.id) return;
    const dx = event.clientX - grip.x, dy = event.clientY - grip.y;
    if (!grip.moved && Math.hypot(dx, dy) < 5) return;
    grip.moved = true;
    const angle = stage.degrees();
    const c = Math.cos(grip.roll), s = Math.sin(grip.roll);
    const lon = -(dx * c + dy * s) * angle / Math.max(.58, Math.cos(view.lat * Math.PI / 180));
    const lat = (dy * c - dx * s) * angle;
    const dt = Math.max(8, event.timeStamp - grip.time);
    grip.vx = clamp(grip.vx * .5 + lon / dt * .5, -.34, .34);
    grip.vy = clamp(grip.vy * .5 + lat / dt * .5, -.22, .22);
    Object.assign(grip, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    view.lon = wrap(view.lon + lon);
    view.lat = clamp(view.lat + lat, -78, 78);
    if (!pending) frame = pending = requestAnimationFrame(() => {
      pending = null;
      publish();
    });
  }
  function up(event) {
    if (!grip || event.pointerId !== grip.id) return;
    const last = grip;
    grip = null;
    if (target.hasPointerCapture(last.id)) target.releasePointerCapture(last.id);
    const released = event.type === 'pointerup';
    if (!last.moved) {
      if (released) {
        const country = pick(event.clientX, event.clientY);
        if (country) notify.pick(country);
      }
      return;
    }
    pending = null;
    cancelAnimationFrame(frame);
    if (!released || reduced.matches || event.timeStamp - last.time > 90) return publish(true);
    let clock = performance.now();
    function coast(now) {
      const dt = clamp(now - clock, 0, 64);
      clock = now;
      const damping = Math.exp(-dt / BRAKE);
      view.lon = wrap(view.lon + last.vx * BRAKE * (1 - damping));
      view.lat = clamp(view.lat + last.vy * BRAKE * (1 - damping), -78, 78);
      last.vx *= damping;
      last.vy *= damping;
      if (Math.abs(view.lat) === 78) last.vy = 0;
      if (reduced.matches || Math.hypot(last.vx, last.vy) < .009) return publish(true);
      publish();
      frame = requestAnimationFrame(coast);
    }
    publish();
    frame = requestAnimationFrame(coast);
  }
  function leave() {
    if (!interactive || grip || view.fast || view.idle || intro) return;
    cancelAnimationFrame(frame);
    highlight(null);
  }
  function destroy() {
    stopSwing();
    cancelAnimationFrame(frame);
    if (grip && target.hasPointerCapture(grip.id)) target.releasePointerCapture(grip.id);
    window.removeEventListener('resize', refresh);
    document.removeEventListener('visibilitychange', visibility);
    reduced.removeEventListener('change', motion);
    view.fresh = view.idle = view.fast = false;
  }
  return { down, move, up, leave, aim, pause, play, destroy };
}
