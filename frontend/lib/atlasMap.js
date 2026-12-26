import { geoArea, geoBounds, geoContains, geoNaturalEarth1, geoPath } from 'd3-geo';
import { clamp, formatCoords, inBox } from './geoUtils';
import { engravedPlate, paintBase, paintHighlight, SPHERE } from './atlasRenderer';
import { bindAtlasInteractions } from './atlasInteractions';
import { motionGeometry } from './unfold';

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
    this.projection = geoNaturalEarth1();
    this.path = geoPath(this.projection);
    this.width = this.height = this.baseScale = this.anim = 0;
    this.hover = this.selected = null;
    // Neither the dataset ID nor the short code is unique for all territories.
    this.index = countries.map(country => ({
      country, box: geoBounds(country.feature), area: geoArea(country.feature),
    })).sort((a, b) => a.area - b.area);
    this.unbindInteractions = bindAtlasInteractions(this);
    this.resize();
  }

  setMeridian(meridian) {
    if (this.meridian === meridian) return;
    this.meridian = meridian;
    this.projection.rotate([-meridian, 0]);
    this.plate = engravedPlate(this.countries, meridian, this.preview);
    this.reset(true);
  }

  resize() {
    const width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.parentElement.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if ((this.width === width && this.height === height && dpr === this.dpr) || !width || !height) return;
    const zoom = this.baseScale ? this.projection.scale() / this.baseScale : 1;
    const [x, y] = this.projection.translate();
    const cx = (this.width / 2 - x) / this.projection.scale();
    const cy = (this.height / 2 - y) / this.projection.scale();
    this.cancelAnim();
    this.clearHover();
    Object.assign(this, { width, height, dpr });
    this.landCanvas.width = this.canvas.width = Math.round(width * dpr);
    this.landCanvas.height = this.canvas.height = Math.round(height * dpr);

    const side = width < 760 ? 10 : 36;
    const pad = Math.min(88, height * .2);
    this.projection.fitExtent([[side, pad], [width - side, height - pad + 16]], SPHERE);
    this.baseScale = this.projection.scale();
    this.baseTranslate = this.projection.translate();
    if (!this.plate) return;
    if (this.selected && zoom > 1.1) return this.focus(this.selected, true);
    if (this.interactive && zoom !== 1) {
      const scale = this.baseScale * zoom;
      this.projection.scale(scale).translate([width / 2 - scale * cx, height / 2 - scale * cy]);
      this.clampView();
    }
    this.landDirty = true;
    this.render();
  }

  local(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return [clientX - rect.left, clientY - rect.top];
  }

  clampView() {
    const [[x0, y0], [x1, y1]] = this.path.bounds(SPHERE);
    const [x, y] = this.projection.translate();
    const limit = (span, view, margin) => {
      const other = view - margin - span;
      return [Math.min(margin, other), Math.max(margin, other)];
    };
    const nextY = y + clamp(y0, ...limit(y1 - y0, this.height, 76)) - y0;
    let nextX = x + clamp(x0, ...limit(x1 - x0, this.width, 32)) - x0;
    // Near a pole, the bounding rectangle includes large blank corners.
    // Keep the widest visible parallel within reach when panning diagonally.
    if (x1 - x0 > this.width && this.height > 200) {
      const row = clamp(nextY, 96, this.height - 96);
      const [, lat] = this.projection.invert([x, y + row - nextY]);
      const radius = Math.abs(this.projection([this.meridian - 179.999, lat])[0] - x);
      const reach = Math.max(radius + 32, this.width / 2);
      nextX = clamp(nextX, this.width - reach, reach);
    }
    this.projection.translate([nextX, nextY]);
  }

  pick(clientX, clientY) {
    const point = this.local(clientX, clientY);
    const inverted = this.projection.invert(point);
    if (!inverted) return null;
    const [lon, lat] = inverted;
    const [x, y] = this.projection(inverted);
    // Natural Earth can invert the margin into the opposite hemisphere.
    if (Math.abs(lat) > 90 || !(Math.hypot(x - point[0], y - point[1]) < 0.1)) return null;
    const match = this.index.find(({ country, box }) =>
      inBox(lon, lat, box) && geoContains(country.feature, inverted));
    return { country: match?.country ?? null, lon, lat };
  }

  select(country, focus = false) {
    this.selected = country;
    this.render();
    this.onSelect?.(country);
    if (country && focus) this.focus(country);
  }

  render() {
    if (!this.plate || this.width < 2 || this.height < 2) return;
    if (this.landDirty) {
      paintBase(this);
      this.landDirty = false;
      this.onZoom?.(this.projection.scale() / this.baseScale);
    }
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.drawImage(this.landCanvas, 0, 0);
    if (this.hover && this.hover !== this.selected) paintHighlight(this, this.hover, false);
    if (this.selected) paintHighlight(this, this.selected, true);
  }

  destroy() {
    this.unbindInteractions();
  }
}
