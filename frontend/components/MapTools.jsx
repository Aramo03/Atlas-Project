import { useEffect, useMemo, useRef, useState } from 'react';
import { geoDistance } from 'd3-geo';
import { EDITIONS, KM, PROJECTIONS, centerOf } from '../lib/cartography';
import { formatCoords } from '../lib/geoUtils';
import { Arrow, Cross } from './Marks';
import Comparison from './Comparison';
import './MapTools.css';

const TITLES = {
  tools: 'Map tools', compare: 'Compare areas', measure: 'Distance',
  route: 'Journey', help: 'Shortcuts', library: 'Fieldbook',
};
const SHORTCUTS = [
  ['Ctrl / ⌘ K', 'Search'], ['/', 'Search'], ['↑ ↓ ← →', 'Pan the map'],
  ['+ −', 'Adjust zoom'], ['R', 'Fit the world'], ['Alt ← →', 'Back / forward'],
  ['M', 'Grid'], ['L', 'Labels'], ['B', 'Borders'], ['F', 'Full screen'],
  ['H', 'Hide or restore controls'], ['G', 'Return to the globe'],
  ['Esc', 'Close panel or selection'], ['?', 'Show this guide'],
];

const distance = (a, b) => Math.round(geoDistance(a, b) * KM).toLocaleString('en-US');

function Distance({ pins, onClear }) {
  return (
    <div className="measure">
      <p role="status">{!pins.length ? 'Tap the first point on the map.' :
        pins.length === 1 ? 'Choose a second point.' : 'Tap again to start a new measurement.'}</p>
      {pins.map(([lon, lat], i) => <div key={i}>{i ? 'B' : 'A'} &nbsp; {formatCoords(lat, lon)}</div>)}
      {pins.length === 2 && <><strong>≈ {distance(...pins)} km</strong><small>Shortest arc on a spherical Earth.</small></>}
      <button className="tool-line" disabled={!pins.length} onClick={onClear}>Clear points <Cross /></button>
    </div>
  );
}

function Journey({ countries, route, changeRoute, play, onVisit }) {
  const [name, setName] = useState('');
  const total = route.reduce((sum, c, i) => i ? sum + geoDistance(centerOf(route[i - 1]), centerOf(c)) * KM : sum, 0);
  return (
    <div className="journey">
      <p>Choose up to 24 territories. Follow the numbered stops on the map.</p>
      <select value={name} aria-label="Add a stop" disabled={route.length >= 24} onChange={e => {
        const country = countries.find(c => c.name === e.target.value);
        if (country) changeRoute([...route, country]);
        setName('');
      }}>
        <option value="">Add a stop…</option>
        {countries.filter(c => !route.includes(c)).map(c => <option key={c.name}>{c.name}</option>)}
      </select>
      <ol>
        {route.map((c, i) => (
          <li key={c.name}>
            <button onClick={() => onVisit(i)}><span>{i + 1}</span>{c.name}</button>
            <button title="Move up" aria-label={'Move up ' + c.name} disabled={!i} onClick={() => {
              const copy = route.slice();
              copy.splice(i, 1);
              copy.splice(i - 1, 0, c);
              changeRoute(copy);
            }}>↑</button>
            <button aria-label={'Remove ' + c.name} onClick={() => changeRoute(route.filter(item => item !== c))}><Cross /></button>
          </li>
        ))}
      </ol>
      {route.length > 1 && <small>≈ {Math.round(total).toLocaleString('en-US')} km between mapped centroids</small>}
      <button className="action" disabled={route.length < 2} onClick={play}>Play journey <Arrow /></button>
    </div>
  );
}

function Fieldbook({ library, onChoose, count }) {
  const [shelf, setShelf] = useState('recent');
  const places = library[shelf];
  return (
    <div className="fieldbook">
      <h3>{library.recent.length} / {count} explored</h3>
      <progress aria-label="Explored territories" max={count} value={library.recent.length} />
      <div className="shelves">
        <button aria-pressed={shelf === 'recent'} onClick={() => setShelf('recent')}>Visited</button>
        <button aria-pressed={shelf === 'saved'} onClick={() => setShelf('saved')}>Saved</button>
      </div>
      {!places.length && <p>Open a territory and save it to your fieldbook. Entries stay in this browser.</p>}
      {places.map(c => <button className="tool-line" key={c.name} onClick={() => onChoose(c)}>{c.name} <Arrow /></button>)}
    </div>
  );
}

export default function MapTools({
  panel, onPanel, onClose, atlas, onEdition, edition, projection, onProjection,
  layers, onToggle, pins, onClear, onChoose, pair, onPair, onRoute, library, play, onVisit,
  onShare, onExport, onClean, onFull, full, link,
}) {
  const close = useRef(null);
  const countries = useMemo(() => [...atlas.countries].sort((a, b) => a.name.localeCompare(b.name)), [atlas]);
  useEffect(() => {
    close.current?.focus({ preventScroll: true });
  }, [panel]);
  if (!TITLES[panel]) return null;
  return (
    <aside className={'tools-panel tool-' + panel} aria-labelledby="tools-title" key={panel}>
      <div className="tools-heading">
        {panel !== 'tools' && <button aria-label="Back to tools" onClick={() => onPanel('tools')}><Arrow /></button>}
        <h2 id="tools-title">{TITLES[panel]}</h2>
        <button ref={close} aria-label="Close tools" onClick={onClose}><Cross /></button>
      </div>
      {panel === 'tools' && <>
        <div className="tool-section">
          <p className="legend">Edition</p>
          <div className="editions">
            {Object.entries(EDITIONS).map(([key, item]) => (
              <button key={key} aria-pressed={key === edition} onClick={() => onEdition(key)}>
                <svg viewBox="0 0 80 38" aria-hidden="true">
                  <rect width="80" height="38" fill={item.paper} />
                  <ellipse cx="40" cy="19" rx="32" ry="15" fill={item.ocean[1]} />
                  <ellipse cx="40" cy="19" rx="18" ry="15" stroke={item.surf} fill="none" />
                  <path d="M9 19h62" stroke={item.surf} /><path d="M40 1v36" stroke={item.red} strokeWidth="1.6"/>
                </svg>
                {item.name}
              </button>
            ))}
          </div>
        </div>
        <div className="tool-section">
          <label className="legend" htmlFor="map-projection">Projection</label>
          <select id="map-projection" value={projection} onChange={e => onProjection(e.target.value)}>
            {Object.entries(PROJECTIONS).map(([key, p]) => <option key={key} value={key}>{p.name}</option>)}
          </select>
          <small>{PROJECTIONS[projection].note}</small>
          <div className="layer-toggles">
            {Object.keys(layers).map(name => (
              <label key={name}><input type="checkbox" checked={layers[name]} onChange={() => onToggle(name)} />{name}</label>
            ))}
          </div>
        </div>
        <button className="tool-line accent" onClick={() => onPanel('meridian')}>Follow a meridian <Arrow /></button>
        {['compare', 'measure', 'route', 'library'].map(key => (
          <button key={key} className="tool-line" onClick={() => onPanel(key)}>
            {key === 'measure' ? 'Measure distance' : TITLES[key]} <Arrow />
          </button>
        ))}
        <div className="tool-section tool-pair">
          <button onClick={onClean}>Clean view</button><button onClick={onFull}>{full ? 'Exit full screen' : 'Full screen'}</button>
          <button onClick={() => onExport(false)}>Save PNG</button><button onClick={() => onExport(true)}>Print / PDF</button>
          <button onClick={onShare}>Copy view link</button><button onClick={() => onPanel('help')}>Shortcuts</button>
        </div>
        {link && <input className="fallback-link" aria-label="View link" readOnly value={link} onFocus={e => e.target.select()} />}
      </>}
      {panel === 'help' && <>
        <p>Drag to pan. Scroll or pinch to zoom. Double-click or double-tap a territory to frame it.</p>
        {SHORTCUTS.map(([key, action]) => <div className="shortcut" key={key}><kbd>{key}</kbd>{action}</div>)}
      </>}
      {panel === 'compare' && <Comparison countries={countries} pair={pair} onPair={onPair} />}
      {panel === 'measure' && <Distance pins={pins} onClear={onClear} />}
      {panel === 'route' && <Journey countries={countries} route={library.route} changeRoute={onRoute} play={play} onVisit={onVisit} />}
      {panel === 'library' && <Fieldbook library={library} count={countries.length} onChoose={onChoose} />}
    </aside>
  );
}
