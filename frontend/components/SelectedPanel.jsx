'use client';

import { useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { capitalOf, formatCoords } from '../lib/geoUtils';
import { Arrow, Cross } from './Marks';
import './SelectedPanel.css';

function Outline({ country }) {
  const outline = useMemo(() => {
    const projection = geoNaturalEarth1().rotate([-country.centroidLon, 0])
      .fitExtent([[9, 8], [211, 114]], country.feature);
    return geoPath(projection).digits(2)(country.feature);
  }, [country]);
  return (
    <svg viewBox="0 0 220 122" className="outline" aria-hidden="true">
      <path d={outline} stroke="currentColor" strokeWidth=".7" fill="currentColor" />
    </svg>
  );
}

export default function SelectedPanel({ selected, onClose, onFocus }) {
  if (!selected) return null;
  return (
    <aside className="selected-panel" key={selected.name} aria-labelledby="territory-name">
      <div className="folio">
        <span className="legend">Territory &nbsp; / &nbsp; {selected.code}</span>
        <button className="icon-close" type="button" title="Close (Esc)" onClick={onClose} aria-label="Close territory">
          <Cross />
        </button>
      </div>
      <h2 id="territory-name">{selected.name}</h2>
      <div className="detail">
        <Outline country={selected} />
        <dl>
          <div><dt>Region</dt><dd>{selected.region}</dd></div>
          <div><dt>Capital</dt><dd>{capitalOf(selected) || '—'}</dd></div>
          <div><dt>Centroid</dt><dd>{formatCoords(selected.centroidLat, selected.centroidLon)}</dd></div>
        </dl>
      </div>
      <button className="frame-place" type="button" onClick={onFocus}>
        Frame on map <Arrow />
      </button>
    </aside>
  );
}
