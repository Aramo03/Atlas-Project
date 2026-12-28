'use client';

import { useLayoutEffect, useRef } from 'react';
import { territoryCode } from '../lib/placeNames';
import { capitalOf, formatCoords } from '../lib/geoUtils';
import { computeTooltipStyle } from '../lib/tooltipPosition';
import './CountryTooltip.css';

export default function CountryTooltip({ hover }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!hover) return;
    const box = ref.current;
    Object.assign(box.style, computeTooltipStyle(hover, window.innerWidth, window.innerHeight,
      box.offsetWidth, box.offsetHeight));
  }, [hover]);
  if (!hover) return null;
  const { country, lat, lon } = hover;

  return (
    <aside className="country-tooltip" role="tooltip" ref={ref}>
      <div className="tooltip-region legend">{territoryCode(country) || country.id} · {country.region}</div>
      <strong>{country.name}</strong>
      {capitalOf(country) && <div>Capital · {capitalOf(country)}</div>}
      <p>{formatCoords(lat, lon)}</p>
    </aside>
  );
}
