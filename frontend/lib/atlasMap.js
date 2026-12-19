import { geoBounds, geoContains, geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';

import { clamp, formatCoords, inBox, paletteFor } from './geoUtils';
import { paintBase, paintHighlight, paintLabel } from './atlasRenderer';
import { bindAtlasInteractions } from './atlasInteractions';

export { formatCoords };

function boundsKey(country) {
  return `${country.id}:${country.name}`;
}

function bboxArea(box) {
  const [[x0, y0], [x1, y1]] = box;
  const width = x0 <= x1 ? x1 - x0 : 360 - x0 + x1;
  return Math.abs(width * (y1 - y0));
}

export class FlatAtlas {
  constructor(canvas, countries) {
    this.canvas = canvas;
    this.countries = countries;
    this.interactive = false;
    this.onHover = null;
    this.onSelect = null;
    this.ctx = canvas.getContext('2d');
    this.landCanvas = document.createElement('canvas');
    this.landCtx = this.landCanvas.getContext('2d');
    this.projection = geoNaturalEarth1();
    this.path = geoPath(this.projection);
    this.graticule = geoGraticule10();
    this.colors = new Map();
    this.bounds = new Map();
    this.dpr = 1;
    this.width = 0;
    this.height = 0;
    this.baseScale = 0;
    this.baseTranslate = [0, 0];
    this.landDirty = true;
    this.hover = null;
    this.selected = null;
    this.anim = 0;

    this.countries.forEach((country, i) => {
      const palette = paletteFor(country.region);
      this.colors.set(country.id, palette[i % palette.length]);

      const box = geoBounds(country.feature);
      this.bounds.set(boundsKey(country), box);
      country.area = country.area ?? bboxArea(box);
    });

    this.unbindInteractions = bindAtlasInteractions(this);
    this.resize();
  }

  resize() {
    const hadSize = this.width > 0 && this.height > 0 && this.baseScale > 0;
    const zoom = hadSize ? this.projection.scale() / this.baseScale : 1;
    const center = hadSize ? this.projection.invert([this.width / 2, this.height / 2]) : null;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    const parent = this.canvas.parentElement;
    const cssWidth = parent?.clientWidth || window.innerWidth;
    const cssHeight = parent?.clientHeight || window.innerHeight;

    this.width = cssWidth;
    this.height = cssHeight;

    this.canvas.style.width = `${cssWidth}px`;
    this.canvas.style.height = `${cssHeight}px`;
    this.canvas.width = Math.round(cssWidth * this.dpr);
    this.canvas.height = Math.round(cssHeight * this.dpr);

    this.landCanvas.width = this.canvas.width;
    this.landCanvas.height = this.canvas.height;

    this.projection.fitExtent(
      [
        [28, 28],
        [this.width - 28, this.height - 28],
      ],
      { type: 'Sphere' },
    );
    this.baseScale = this.projection.scale();
    this.baseTranslate = this.projection.translate();

    if (center && zoom) {
      this.projection.scale(this.baseScale * zoom);
      const projected = this.projection(center);
      if (projected) {
        const [tx, ty] = this.projection.translate();
        this.projection.translate([
          tx + this.width / 2 - projected[0],
          ty + this.height / 2 - projected[1],
        ]);
      }
    }

    this.landDirty = true;
    this.render();
  }

  local(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return [clientX - rect.left, clientY - rect.top];
  }

  clampView() {
    const margin = 36;
    const sphere = this.path.bounds({ type: 'Sphere' });
    if (!sphere) return;

    const [[x0, y0], [x1, y1]] = sphere;
    const [tx, ty] = this.projection.translate();
    const minX = margin;
    const maxX = this.width - margin;
    const minY = margin;
    const maxY = this.height - margin;
    const viewW = maxX - minX;
    const viewH = maxY - minY;
    const sphereW = x1 - x0;
    const sphereH = y1 - y0;

    let nextX0 = x0;
    let nextY0 = y0;

    if (sphereW <= viewW) {
      nextX0 = clamp(x0, minX, maxX - sphereW);
    } else {
      nextX0 = clamp(x0, maxX - sphereW, minX);
    }

    if (sphereH <= viewH) {
      nextY0 = clamp(y0, minY, maxY - sphereH);
    } else {
      nextY0 = clamp(y0, maxY - sphereH, minY);
    }

    this.projection.translate([tx + (nextX0 - x0), ty + (nextY0 - y0)]);
  }

  pick(clientX, clientY) {
    const [x, y] = this.local(clientX, clientY);
    const inverted = this.projection.invert([x, y]);
    if (!inverted) return null;

    const [lon, lat] = inverted;
    const hits = [];

    for (const country of this.countries) {
      const box = this.bounds.get(boundsKey(country));
      if (!box) continue;
      if (inBox(lon, lat, box) && geoContains(country.feature, [lon, lat])) {
        hits.push(country);
      }
    }

    hits.sort((a, b) => (a.area ?? bboxArea(this.bounds.get(boundsKey(a)))) - (b.area ?? bboxArea(this.bounds.get(boundsKey(b)))));

    return { country: hits[0] ?? null, lon, lat };
  }

  select(country, focus = false) {
    this.selected = country;
    this.render();
    this.onSelect?.(country);
    if (country && focus && typeof this.focus === 'function') {
      this.focus(country);
    }
  }

  render() {
    if (this.width < 2 || this.height < 2) return;

    if (this.landDirty) {
      paintBase({
        ctx: this.landCtx,
        width: this.width,
        height: this.height,
        dpr: this.dpr,
        path: this.path,
        graticule: this.graticule,
        countries: this.countries,
        colors: this.colors,
      });
      this.landDirty = false;
    }

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.ctx.drawImage(this.landCanvas, 0, 0, this.width, this.height);

    if (this.hover && this.hover !== this.selected) {
      paintHighlight({
        ctx: this.ctx,
        path: this.path,
        country: this.hover,
        fill: 'rgba(125, 211, 252, 0.38)',
        stroke: '#d7f4ff',
        width: 1.4,
      });
    }

    if (this.selected) {
      paintHighlight({
        ctx: this.ctx,
        path: this.path,
        country: this.selected,
        fill: 'rgba(232, 200, 114, 0.42)',
        stroke: '#f6e7b2',
        width: 1.8,
      });
      paintLabel({
        ctx: this.ctx,
        projection: this.projection,
        width: this.width,
        height: this.height,
        country: this.selected,
      });
    }
  }

  destroy() {
    this.unbindInteractions?.();
  }
}
