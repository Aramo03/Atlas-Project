'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { longitude } from '../lib/geoUtils';
import { meridianStops } from '../lib/meridian';
import { territoryCode } from '../lib/placeNames';
import { Arrow, Cross } from './Marks';
import './MeridianIndex.css';

function Stops({ stops, meridian, onTravel, onChoose }) {
  const [index, setIndex] = useState(-1);
  const cursor = useRef(-1);
  const list = useRef(null);
  const delay = useRef(null);
  const flight = useRef(onTravel);

  useEffect(() => { flight.current = onTravel; }, [onTravel]);
  useEffect(() => () => clearTimeout(delay.current), []);

  function travel(next) {
    if (!stops[next] || cursor.current === next) return;
    const { lat, country } = stops[next];
    cursor.current = next;
    setIndex(next);
    // Canonicalise the cut. Split island rings may store either sign of 180.
    flight.current([meridian === -180 ? 180 : meridian, lat], country);
  }

  function step(next) {
    if (!stops[next]) return;
    clearTimeout(delay.current);
    list.current.scrollTop = list.current.children[next].offsetTop;
    travel(next);
  }

  function scroll(event) {
    const node = event.currentTarget;
    clearTimeout(delay.current);
    delay.current = setTimeout(() => {
      const top = node.scrollTop;
      let next = 0;
      for (let i = 1; i < node.children.length; i++) {
        if (Math.abs(node.children[i].offsetTop - top) < Math.abs(node.children[next].offsetTop - top)) next = i;
      }
      travel(next);
    }, 120);
  }

  function handleKey(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    step(index + (event.key === 'ArrowDown' ? 1 : -1));
  }

  return (
    <div className="journey-stops" onKeyDown={handleKey}>
      <div className="journey-nav">
        <span className="legend" role="status">
          {index < 0 ? stops.length + (stops.length === 1 ? ' territory' : ' territories') :
            (index + 1) + ' / ' + stops.length + ' · ' + stops[index].country.name}
        </span>
        <button type="button" disabled={index <= 0} aria-label="Previous territory, north"
          title="Previous territory, north" onClick={() => step(index - 1)}><Arrow size={20} /></button>
        <button type="button" disabled={index === stops.length - 1} aria-label="Next territory, south"
          title="Next territory, south" onClick={() => step(index + 1)}><Arrow size={20} /></button>
      </div>
      {stops.length ? (
        <ol ref={list} onScroll={scroll} aria-label="Territories from north to south"
          style={{ '--list-height': stops.length * 50 + 'px' }}>
          {stops.map(({ country, lat }, i) => (
            <li key={country.name} aria-current={index === i ? 'step' : undefined}>
              <button type="button" onClick={() => onChoose(country)}>
                <span>{Math.abs(lat).toFixed(1)}°{lat < 0 ? 'S' : 'N'}</span>
                {country.name}
                <Arrow size={19} />
              </button>
            </li>
          ))}
        </ol>
      ) : <p>No crossings on this meridian.</p>}
    </div>
  );
}

function Journey({ countries, meridian, onClose, onMeridian, onTravel, onChoose }) {
  const [pending, setPending] = useState(null);
  const displayed = pending ?? meridian;
  const stops = useMemo(() => meridianStops(countries, displayed), [countries, displayed]);
  const commit = useRef(onMeridian);
  useEffect(() => { commit.current = onMeridian; }, [onMeridian]);

  // Update the list immediately, only rebuild the map after the slider rests.
  useEffect(() => {
    if (pending === null) return;
    const timer = setTimeout(() => {
      commit.current(pending);
      setPending(null);
    }, 120);
    return () => clearTimeout(timer);
  }, [pending]);

  return (
    <aside className="meridian-journey" aria-label="Meridian journey">
      <div className="journey-header">
        <h2>Meridian journey</h2>
        <button type="button" onClick={onClose} className="icon-close" aria-label="Close meridian journey"><Cross /></button>
      </div>
      <div className="journey-ruler">
        <output htmlFor="travel-longitude">{longitude(displayed)}</output>
        <button type="button" aria-label="One degree west" onClick={() => setPending(displayed === -180 ? 179 : displayed - 1)}>−</button>
        <input type="range" id="travel-longitude" min="-180" max="180" value={displayed}
          onChange={e => setPending(Number(e.target.value))}
          aria-label="Travel longitude" aria-valuetext={longitude(displayed)} />
        <button type="button" aria-label="One degree east" onClick={() => setPending(displayed === 180 ? -179 : displayed + 1)}>+</button>
      </div>
      <p className="journey-tip">Scroll to travel. Select a territory to open its dossier.</p>
      <Stops key={displayed} stops={stops} meridian={displayed} onTravel={onTravel} onChoose={onChoose} />
    </aside>
  );
}

function Overview({ countries, meridian, projection, onStart, onChoose }) {
  const stops = useMemo(() => meridianStops(countries, meridian), [countries, meridian]);
  return (
    <section className="meridian-index" aria-label="Meridian index">
      <div className="sheet-title">
        <p className="legend">Plate II &nbsp; / &nbsp; {projection}</p>
        <h2>World map</h2>
        <p>Pinch to zoom · Drag to pan · Tap to select</p>
      </div>
      <div className="along">
        <h2>
          <button className="legend" type="button" onClick={onStart}>
            Along {longitude(meridian)} <span>{stops.length} {stops.length === 1 ? 'territory' : 'territories'}</span>
            <Arrow size={19} />
          </button>
        </h2>
        <ul>
          {stops.map(({ country }) => (
            <li key={country.name}>
              <button type="button" onClick={() => onChoose(country)}>
                <span>{territoryCode(country) || country.id}</span>{country.name}<Arrow size={20} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function MeridianIndex({ atlas, active, selected, projection = 'Natural Earth I', ...props }) {
  if (selected) return null;
  if (!active && !['natural', 'equal'].includes(atlas.kind)) return null;
  return active ? <Journey countries={atlas.countries} {...props} /> :
    <Overview countries={atlas.countries} projection={projection} {...props} />;
}
