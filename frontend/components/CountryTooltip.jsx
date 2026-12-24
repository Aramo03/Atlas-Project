'use client';

import { formatCoords } from '../lib/geoUtils';
import { computeTooltipStyle } from '../lib/tooltipPosition';
import './CountryTooltip.css';

export default function CountryTooltip({ hover }) {
  const country = hover?.country ?? hover ?? null;
  const hasWindow = typeof window !== 'undefined';

  const style =
    hasWindow && hover
      ? computeTooltipStyle(
          { x: hover.x, y: hover.y },
          window.innerWidth,
          window.innerHeight
        )
      : undefined;

  const lat = hover?.lat ?? country?.centroidLat;
  const lon = hover?.lon ?? country?.centroidLon;
  const coordsText =
    typeof lat === 'number' && typeof lon === 'number'
      ? formatCoords(lat, lon)
      : '—';

  return (
    <div
      className={hover ? 'country-tooltip visible' : 'country-tooltip'}
      aria-hidden={hover ? 'false' : 'true'}
      style={style}
    >
      {country && (
        <>
          <div className="tooltip-header">
            <span className="tooltip-code">{country.code}</span>
            <span className="tooltip-name">{country.name}</span>
            <span className="tooltip-region">{country.region}</span>
          </div>

          <div className="tooltip-meta">
            <div>
              <div className="tooltip-label">Capital</div>
              <div className="tooltip-value">{country.capital || '—'}</div>
            </div>
            <div>
              <div className="tooltip-label">Coordinates</div>
              <div className="tooltip-value mono">{coordsText}</div>
            </div>
          </div>

          <div className="tooltip-hint">Click to select · Double-click to zoom in</div>
        </>
      )}
    </div>
  );
}