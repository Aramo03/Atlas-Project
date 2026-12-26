import { geoArea, geoBounds, geoContains, geoPath } from 'd3-geo';
import { clamp, formatCoords, inBox } from './geoUtils';
import { buildPlate, drawTrack, engravedPlate, paintBase, paintHighlight, SPHERE } from './atlasRenderer';
import { bindAtlasInteractions } from './atlasInteractions';
import { motionGeometry } from './unfold';
import {
  EDITIONS, geographicPoint, initialLayers, projectionFor, roundView, scaleBar, wrap,
} from './cartography';

export { formatCoords };

export class FlatAtlas {
  constructor(canvas, countries) {
    this.canvas = canvas;
    this.countries = countries;
    this.preview = motionGeometry(countries);
    this.interactive = false;
    this.ctx = canvas.getContext('2d');
    this.landCanvas = document.createElement('canvas');
    this.landCtx = this.landCanvas.getContext('2d');
    this.kind = 'natural';
    this.layers = initialLayers;
    this.theme = 'editorial';
    this.inks = EDITIONS.editorial;
    this.tilt = 0;
    this.pins = [];
    this.journey = [];
    this.projection = projectionFor('natural', 0);
    this.width = this.height = this.baseScale = this.anim = 0;
    this.hover = this.selected = null;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
    this.index = countries.map(country => ({
      country, box: geoBounds(country.feature), area: geoArea(country.feature),
    })).sort((a, b) => a.area - b.area);
    this.unbindInteractions = bindAtlasInteractions(this);
    this.resize();
  }

  get zoom() {
    return this.projection.scale() / this.baseScale;
  }

  get center() {
    return geographicPoint(this, this.width / 2, this.height / 2) || [this.meridian, this.tilt];
  }

  snapshot() {
    const [x, y] = this.projection.translate();
    return {
      kind: this.kind, lon: this.meridian, tilt: this.tilt, z: this.zoom,
      x: (x - this.baseTranslate[0]) / this.projection.scale(),
      y: (y - this.baseTranslate[1]) / this.projection.scale(),
      country: this.selected?.name || '',
    };
  }

  restore(view, instant = false) {
    if (this.kind !== view.kind || this.meridian !== view.lon || this.tilt !== view.tilt) {
      this.configure(view.kind, view.lon, view.tilt);
    }
    const scale = this.baseScale * view.z;
    const [x, y] = this.baseTranslate;
    this.flyTo(scale, [x + view.x * scale, y + view.y * scale], instant);
  }

  fitProjection() {
    const side = this.width < 760 ? 10 : 36;
    const pad = Math.min(88, this.height * .2);
    this.projection.fitExtent([[side, pad], [this.width - side, this.height - pad + 16]], SPHERE);
    this.baseScale = this.projection.scale();
    this.baseTranslate = this.projection.translate();
    this.path = geoPath(this.projection);
    this.extent = this.path.bounds(SPHERE);
  }

  prepareCover(lon) {
    if (this.readyPlate?.lon === lon || (this.plate && this.kind === 'natural' && this.meridian === lon)) return;
    this.readyPlate = null;
    const work = buildPlate({ countries: this.countries, preview: this.preview, kind: 'natural', meridian: lon, tilt: 0 });
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 16));
    const cancel = window.cancelIdleCallback || clearTimeout;
    let handle;
    const slice = deadline => {
      const start = performance.now();
      do {
        const result = work.next();
        if (result.done) {
          this.readyPlate = { lon, plate: result.value };
          return;
        }
      } while (performance.now() - start < 7 && (!deadline || deadline.timeRemaining() > 2));
      handle = idle(slice, { timeout: 120 });
    };
    handle = idle(slice, { timeout: 160 });
    return () => cancel(handle);
  }

  configure(kind, lon, tilt = 0) {
    this.cancelAnim();
    this.clearHover();
    const latitude = roundView(kind) ? clamp(tilt, -89.99, 89.99) : 0;
    const changed = !this.plate || this.plate.quick || this.kind !== kind ||
      this.meridian !== lon || this.tilt !== latitude;
    this.kind = kind;
    this.meridian = lon;
    this.tilt = latitude;
    this.projection = projectionFor(kind, lon, latitude);
    this.fitProjection();
    if (changed) {
      this.plate = kind === 'natural' && this.readyPlate?.lon === lon ?
        this.readyPlate.plate : engravedPlate(this);
    }
    this.readyPlate = null;
    this.redraw();
  }

  rotate(lon, lat, quick = true) {
    this.meridian = wrap(lon);
    this.tilt = clamp(lat, -89.99, 89.99);
    this.projection.rotate([-this.meridian, -this.tilt]);
    this.plate = engravedPlate(this, quick);
    this.redraw();
  }

  style(theme, layers) {
    if (theme === this.theme && layers === this.layers) return;
    if (this.theme !== theme) this.hatch = null;
    this.theme = theme;
    this.inks = EDITIONS[theme];
    this.layers = layers;
    this.redraw();
  }

  resize() {
    const width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.parentElement.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if ((this.width === width && this.height === height && dpr === this.dpr) || width < 72 || height < 100) return;
    const view = this.plate ? this.snapshot() : null;
    this.cancelAnim();
    this.clearHover();
    Object.assign(this, { width, height, dpr });
    this.landCanvas.width = this.canvas.width = Math.round(width * dpr);
    this.landCanvas.height = this.canvas.height = Math.round(height * dpr);
    this.fitProjection();
    if (!view) return;
    if (this.selected && view.z > 1.1) return this.focus(this.selected, true);
    if (this.interactive && view.z !== 1) return this.restore(view, true);
    this.redraw();
  }

  local(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return [clientX - rect.left, clientY - rect.top];
  }

  clampView() {
    const [[x0, y0], [x1, y1]] = this.extent;
    const [x, y] = this.projection.translate();
    const halfW = (x1 - x0) * this.zoom / 2;
    const halfH = (y1 - y0) * this.zoom / 2;
    const cx = this.width / 2;
    const cy = this.height / 2;
    const maxY = Math.abs(halfH - cy + 76);
    const nextY = clamp(y, cy - maxY, cy + maxY);
    let reach = halfW;
    // Do not allow empty paper in the corners at high zoom.
    if (halfW > cx && this.height > 200) {
      const row = clamp(nextY, 96, this.height - 96);
      const offset = row - nextY;
      if (roundView(this.kind)) reach *= Math.sqrt(Math.max(0, 1 - (offset / halfH) ** 2));
      else {
        const [, lat] = this.projection.invert([x, y + offset]);
        reach = Math.abs(this.projection([this.meridian - 179.999, lat])[0] - x);
      }
    }
    const maxX = halfW > cx ? Math.max(0, reach - cx + 32) : Math.abs(halfW - cx + 32);
    this.projection.translate([clamp(x, cx - maxX, cx + maxX), nextY]);
  }

  pick(clientX, clientY) {
    const point = geographicPoint(this, ...this.local(clientX, clientY));
    if (!point) return null;
    const [lon, lat] = point;
    const match = this.index.find(({ country, box }) =>
      inBox(lon, lat, box) && geoContains(country.feature, point));
    return { country: match?.country ?? null, lon, lat };
  }

  select(country, focus = false) {
    if (country && !this.selected) this.beforeSelection = this.snapshot();
    this.selected = country;
    this.selectionTime = performance.now();
    this.render();
    this.onSelect?.(country);
    if (country && focus) this.focus(country);
  }

  redraw() {
    this.landDirty = true;
    this.render();
  }

  updateReadout() {
    this.onZoom?.(this.zoom, scaleBar(this), this.center);
  }

  render() {
    if (!this.plate || this.width < 2 || this.height < 2) return;
    if (this.landDirty) {
      paintBase(this);
      this.landDirty = false;
      this.updateReadout();
    }
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.landCanvas, 0, 0);
    const now = performance.now();
    let animate = false;
    const show = (country, selected, start, duration) => {
      const amount = this.reduced.matches || !start ? 1 : clamp((now - start) / duration, 0, 1);
      if (amount < 1) animate = true;
      paintHighlight(this, country, selected, 1 - (1 - amount) ** 2);
    };
    if (this.hover && this.hover !== this.selected) show(this.hover, false, this.hoverTime, 165);
    if (this.selected) show(this.selected, true, this.selectionTime, 490);
    drawTrack(this);
    cancelAnimationFrame(this.reveal);
    if (animate && !this.anim && !document.hidden) this.reveal = requestAnimationFrame(() => this.render());
  }

  destroy() {
    cancelAnimationFrame(this.reveal);
    this.unbindInteractions();
  }
}
