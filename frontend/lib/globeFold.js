import { geoEquirectangular, geoNaturalEarth1Raw, geoPath } from 'd3-geo';
import { clamp } from './geoUtils';
import { inksFor } from './cartography';
import { EQUATOR, GRID, SPHERE } from './atlasRenderer';

// Cut at the chosen antimeridian exactly once. Each resulting vertex has two
// representations, its collapsed position at the limb and its final position
// on Natural Earth I. Interpolating between the two preserves longitude order.
function foldPaths(meridian) {
  const cut = geoEquirectangular().rotate([-meridian, 0]).scale(1)
    .translate([0, 0]).precision(0);
  const path = geoPath(cut);
  return feature => {
    const lines = [];
    let line, lastX, lastY;
    function vertex(lambda, phi) {
      // Equirectangular canvas y is -latitude. Both projections are odd in y.
      const [x, y] = geoNaturalEarth1Raw(lambda, phi);
      const edge = clamp(lambda, -Math.PI / 2, Math.PI / 2);
      line.push(Math.sin(edge) * Math.cos(phi), Math.sin(phi), x, y);
      lastX = lambda;
      lastY = phi;
    }
    path.context({
      moveTo(x, y) {
        line = [];
        lines.push(line);
        vertex(x, y);
      },
      lineTo(x, y) {
        // Densify the long, straight grid and clipping edges before bending.
        const count = Math.ceil(Math.max(Math.abs(x - lastX), Math.abs(y - lastY)) / .05);
        const fromX = lastX, fromY = lastY;
        for (let j = 1; j < count; j++) {
          vertex(fromX + (x - fromX) * j / count, fromY + (y - fromY) * j / count);
        }
        vertex(x, y);
      },
      closePath() {},
    })(feature);
    return lines.map(line => new Float32Array(line));
  };
}

function trace(ctx, lines, globe, sheet, closed) {
  ctx.beginPath();
  for (const row of lines) {
    ctx.moveTo(globe * row[0] + sheet * row[2], globe * row[1] + sheet * row[3]);
    for (let i = 4; i < row.length; i += 4) {
      ctx.lineTo(globe * row[i] + sheet * row[i + 2], globe * row[i + 1] + sheet * row[i + 3]);
    }
    if (closed) ctx.closePath();
  }
}

const ivory = [245, 239, 216];

export function compileFold(atlas, meridian) {
  const project = foldPaths(meridian);
  const sphere = project(SPHERE);
  const grid = project(GRID);
  const equator = project(EQUATOR);
  const land = atlas.preview.map((geometry, i) => {
    const ink = inksFor(atlas.countries[i], i).editorial;
    const color = /^#[0-9a-f]{6}$/i.test(ink)
      ? ivory.map((v, j) => parseInt(ink.slice(2 * j + 1, 2 * j + 3), 16) - v)
      : [0, 0, 0];
    return { lines: project(geometry), color };
  });

  return function spread(ctx, radius, scale, t) {
    const a = radius * (1 - t), b = scale * t;
    trace(ctx, sphere, a, b, true);
    ctx.fillStyle = '#163b96';
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#354976';
    ctx.lineWidth = .65;
    for (const { lines, color } of land) {
      trace(ctx, lines, a, b, true);
      ctx.fillStyle = 'rgb(' + ivory.map((v, i) => Math.round(v + t * color[i])).join(',') + ')';
      ctx.fill();
      ctx.stroke();
    }
    trace(ctx, grid, a, b, false);
    ctx.strokeStyle = '#8aaad4aa';
    ctx.lineWidth = .75;
    ctx.stroke();
    trace(ctx, equator, a, b, false);
    ctx.strokeStyle = '#f7f2e5d9';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    trace(ctx, sphere, a, b, true);
    ctx.strokeStyle = '#12244e';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.strokeStyle = '#d84020';
    ctx.globalAlpha = 1 - t * .8;
    ctx.beginPath();
    ctx.moveTo(0, -a - b * geoNaturalEarth1Raw(0, Math.PI / 2)[1]);
    ctx.lineTo(0, a + b * geoNaturalEarth1Raw(0, Math.PI / 2)[1]);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
}
