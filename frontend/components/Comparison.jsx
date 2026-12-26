import { geoArea, geoAzimuthalEqualArea, geoPath } from 'd3-geo';
import { useMemo } from 'react';
import { centerOf, KM } from '../lib/cartography';

function comparisonShapes(pair) {
  const shapes = pair.map(country => {
    const [lon, lat] = centerOf(country);
    const projection = geoAzimuthalEqualArea().rotate([-lon, -lat]).scale(1000).translate([0, 0]);
    const path = geoPath(projection).digits(3);
    const [[x0, y0], [x1, y1]] = path.bounds(country.feature);
    const area = geoArea(country.feature) * KM ** 2;
    return {
      name: country.name, d: path(country.feature), w: x1 - x0, h: y1 - y0,
      x: (x1 + x0) / 2, y: (y1 + y0) / 2, area,
    };
  });
  const k = Math.min(...shapes.flatMap(s => [140 / s.w, 135 / s.h]));
  return shapes.map(s => ({ ...s, k }));
}

export default function Comparison({ pair, countries, onPair }) {
  const shapes = useMemo(() => comparisonShapes(pair), [pair]);
  const [large, small] = [...shapes].sort((a, b) => b.area - a.area);
  return (
    <div className="comparison">
      <div className="pair">
        {shapes.map((shape, i) => (
          <div key={i}>
            <select value={shape.name} aria-label={i === 0 ? 'First territory' : 'Second territory'}
              onChange={event => onPair(pair.map((c, n) => n === i ?
                countries.find(item => item.name === event.target.value) : c))}>
              {countries.map(c => <option key={c.name} disabled={pair[1 - i] === c}>{c.name}</option>)}
            </select>
            <svg viewBox="0 0 154 150" role="img" aria-label={shape.name + ' at common scale'}>
              <path d={shape.d} fill="currentColor"
                transform={'translate(77 75) scale(' + shape.k + ') translate(' + -shape.x + ' ' + -shape.y + ')'} />
            </svg>
            <strong>{shape.name}</strong>
            <span>≈ {Math.round(shape.area).toLocaleString('en-US')} km²</span>
          </div>
        ))}
      </div>
      <p>{large.name} covers about <b>{(large.area / small.area).toLocaleString('en-US', { maximumFractionDigits: 2 })}×</b> the area of {small.name}.</p>
      <small>Both outlines use the same scale and a local equal-area projection. Areas are estimates from the mapped polygons, including islands.</small>
    </div>
  );
}
