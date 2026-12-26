import { geoBounds } from 'd3-geo';
import { useMemo } from 'react';
import { longitude } from '../lib/geoUtils';
import { Arrow } from './Marks';
import './MeridianIndex.css';

// Check each connected polygon separately. The overall bounds of an
// archipelago can span empty ocean between its islands.
function crosses(country, meridian) {
  const { type, coordinates } = country.feature.geometry;
  const polygons = type === 'Polygon' ? [coordinates] : coordinates;
  return polygons.some(rings => {
    const [[west], [east]] = geoBounds({ type: 'Polygon', coordinates: rings });
    return west <= east ? west <= meridian && east >= meridian :
      west <= meridian || east >= meridian;
  });
}

export default function MeridianIndex({ atlas, meridian, onChoose }) {
  const countries = useMemo(() => atlas.countries.filter(c => crosses(c, meridian))
    .sort((a, b) => b.centroidLat - a.centroidLat), [atlas, meridian]);

  return (
    <section className="meridian-index" aria-label="Meridian index">
      <div className="sheet-title">
        <p className="legend">Plate II &nbsp; / &nbsp; Natural Earth I</p>
        <h2>World map</h2>
        <p>Pinch to zoom · Drag to pan · Tap to select</p>
      </div>
      <div className="along">
        <h2 className="legend">Along {longitude(meridian)} <span>{countries.length} territories</span></h2>
        <ul>
          {countries.map(country => (
            <li key={country.name}>
              <button onClick={() => onChoose(country)}>
                <span>{country.code}</span>{country.name}<Arrow size={20} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
