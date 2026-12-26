'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { capitalOf, formatCoords } from '../lib/geoUtils';
import { flagUrl, nativeName, territoryCode } from '../lib/placeNames';
import { landNeighbours } from '../lib/neighbours';
import { Arrow, Cross } from './Marks';
import './SelectedPanel.css';

const locatorPaths = new WeakMap();
const locator = geoNaturalEarth1().fitExtent([[3, 3], [109, 59]], { type: 'Sphere' });

function Locator({ countries, country }) {
  const canvas = useRef(null);
  useEffect(() => {
    let path = locatorPaths.get(countries);
    if (!path) {
      path = new Path2D();
      const draw = geoPath(locator, path);
      for (const item of countries) draw(item.feature);
      locatorPaths.set(countries, path);
    }
    const ctx = canvas.current.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 112, 62);
    ctx.fillStyle = '#647485';
    ctx.fill(path);
  }, [countries]);
  const [x, y] = locator([country.centroidLon, country.centroidLat]);
  return (
    <span className="locator" aria-hidden="true">
      <canvas ref={canvas} width="224" height="124" />
      <svg viewBox="0 0 112 62">
        <path d={geoPath(locator)({ type: 'Sphere' })} fill="none" stroke="currentColor" strokeWidth=".8" />
        <path d={`M${x} 1v60M1 ${y}h110`} stroke="var(--red)" strokeWidth=".7" />
        <circle cx={x} cy={y} r="3" fill="var(--red)" stroke="var(--paper)" />
      </svg>
    </span>
  );
}

function Engraving({ country, countries }) {
  const outline = useMemo(() => {
    const projection = geoNaturalEarth1().rotate([-country.centroidLon, 0])
      .fitExtent([[6, 7], [154, 117]], country.feature);
    return geoPath(projection).digits(2)(country.feature);
  }, [country]);
  return (
    <div className="engraving" aria-hidden="true">
      <svg viewBox="0 0 160 124" className="outline">
        <defs>
          <pattern id="plate-hatching" patternUnits="userSpaceOnUse" width="3" height="3">
            <path d="M0 3L3 0" stroke="var(--paper)" strokeWidth=".8" opacity=".5" />
          </pattern>
          <path id="plate-border" d={outline} pathLength="1" />
        </defs>
        <g className="plate-land">
          <use href="#plate-border" fill="currentColor" />
          <use href="#plate-border" fill="url(#plate-hatching)" />
        </g>
        <use href="#plate-border" className="plate-stroke" stroke="currentColor"
          strokeWidth="1.25" strokeLinejoin="round" fill="none" />
      </svg>
      <Locator countries={countries} country={country} />
    </div>
  );
}

function Icon({ path, filled = false }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const levels = ['small', 'summary', 'full'];

function Dossier({
  selected, countries, onClose, onFocus, onChoose, onSave, saved, onShare,
  onCompare, onRoute, inRoute, onHeight,
}) {
  const neighbours = useMemo(() => landNeighbours(selected, countries), [selected, countries]);
  const [level, setLevel] = useState(1);
  const [notice, setNotice] = useState('');
  const [manualCopy, setManualCopy] = useState(false);
  const sheet = useRef(null);
  const grip = useRef(null);
  const reportHeight = useRef(onHeight);
  const timer = useRef(null);
  const native = nativeName(selected);
  const flag = flagUrl(selected);
  const code = territoryCode(selected) || selected.id;
  const coords = selected.centroidLat.toFixed(5) + ', ' + selected.centroidLon.toFixed(5);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { reportHeight.current = onHeight; }, [onHeight]);

  useEffect(() => {
    const node = sheet.current;
    let pending;
    const observer = new ResizeObserver(() => {
      clearTimeout(pending);
      if (window.innerWidth < 760 && !grip.current) {
        pending = setTimeout(() => reportHeight.current?.(node.offsetHeight + 56), 65);
      }
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimeout(pending);
    };
  }, []);

  function announce(message) {
    setNotice(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(''), 2200);
  }

  async function copyPoint() {
    try {
      await navigator.clipboard.writeText(coords);
      announce('Coordinates copied');
    } catch {
      setManualCopy(true);
    }
  }

  async function share() {
    try {
      announce(await onShare() ? 'Link copied' : 'Could not copy link');
    } catch {
      announce('Could not copy link');
    }
  }

  function start(event) {
    if (event.button !== 0 || grip.current || event.target.closest('button') || window.innerWidth >= 760) return;
    grip.current = { id: event.pointerId, y: event.clientY, height: sheet.current.offsetHeight };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const anchor = grip.current;
    if (event.pointerId !== anchor?.id) return;
    const height = Math.max(44, anchor.height + anchor.y - event.clientY);
    sheet.current.style.transition = 'none';
    sheet.current.style.height = height + 'px';
  }

  function end(event) {
    const anchor = grip.current;
    if (event.pointerId !== anchor?.id) return;
    grip.current = null;
    sheet.current.style.removeProperty('transition');
    sheet.current.style.removeProperty('height');
    if (event.type !== 'pointerup') return;
    const dy = event.clientY - anchor.y;
    if (dy > anchor.height * .65 || (dy > 36 && level === 0)) onClose();
    else if (Math.abs(dy) > 30) setLevel(Math.min(2, Math.max(0, level - Math.sign(dy))));
  }

  const swipe = {
    onPointerDown: start, onPointerMove: move, onPointerUp: end,
    onPointerCancel: end, onLostPointerCapture: end,
  };
  return (
    <aside className="selected-panel" ref={sheet} data-level={levels[level]} aria-labelledby="territory-name">
      <div className="dossier-head" {...swipe}>
        <div className="folio">
          {flag && <svg width="28" height="20" aria-hidden="true"><image width="28" height="20" href={flag} /></svg>}
          <span className="legend"><span>Territory / </span>{code}</span>
          <button type="button" className="sheet-level" aria-expanded={level === 2} aria-controls="territory-detail"
            onClick={() => setLevel(level === 2 ? 0 : level + 1)}>
            {['Details', 'Expand', 'Collapse'][level]}
            <Icon path={level === 2 ? 'M5 8l5 5 5-5' : 'M5 12l5-5 5 5'} />
          </button>
          <button type="button" title={saved ? 'Remove from saved' : 'Save territory'}
            aria-label="Save territory" aria-pressed={saved} onClick={onSave}>
            <Icon path="M5 2h10v16l-5-4-5 4z" filled={saved} />
          </button>
          <button type="button" title="Copy link" aria-label="Copy link to territory" onClick={share}>
            <Icon path="M8 6l2-2a4.25 4.25 0 0 1 6 6l-2 2M12 14l-2 2a4.25 4.25 0 0 1-6-6l2-2M7 13l6-6" />
          </button>
          <button className="icon-close" type="button" title="Close (Esc)" onClick={onClose} aria-label="Close territory">
            <Cross />
          </button>
        </div>
        <div className="dossier-title">
          <h2 id="territory-name" className={selected.name.length > 16 ? 'long-name' : ''}>
            {selected.name}
          </h2>
          {native && native !== selected.name && <bdi>{native}</bdi>}
        </div>
      </div>
      <div className="dossier-body" id="territory-detail">
        <div className="detail">
          <Engraving country={selected} countries={countries} />
          <dl>
            <div><dt>Region</dt><dd>{selected.region}</dd></div>
            <div><dt>Capital</dt><dd>{capitalOf(selected) || '—'}</dd></div>
            <div>
              <dt>Centroid</dt>
              <dd>
                <button type="button" className="centroid" title="Copy coordinates" onClick={copyPoint}>
                  {formatCoords(selected.centroidLat, selected.centroidLon)}
                  <span className="sr-only">Copy coordinates</span>
                  <Icon path="M8 7h9v11H8zM5 14H3V2h9v2" />
                </button>
              </dd>
            </div>
          </dl>
        </div>
        <div className="neighbours">
          <h3 className="legend">Land neighbours <span>{neighbours.length}</span></h3>
          <div>
            {neighbours.map(country => (
              <button key={country.name} type="button" onClick={() => onChoose(country)}>
                {country.name}<Arrow size={14} />
              </button>
            ))}
            {!neighbours.length && <p>No shared border in this atlas.</p>}
          </div>
        </div>
      </div>
      <div className="dossier-actions">
        <button type="button" className="frame-place" onClick={() => { setLevel(1); onFocus(); }}>
          Frame on map <Arrow size={17} />
        </button>
        <button type="button" onClick={onCompare}>Compare</button>
        <button type="button" onClick={onRoute} aria-pressed={inRoute}
          title={inRoute ? 'Remove from route' : 'Add to route'}>{inRoute ? '− Route' : '+ Route'}</button>
      </div>
      {notice && <p className="dossier-notice" role="status">{notice}</p>}
      {manualCopy && (
        <div className="manual-copy">
          <input type="text" readOnly aria-label="Copy coordinates manually" value={coords} onFocus={e => e.target.select()} />
          <button type="button" onClick={() => setManualCopy(false)} aria-label="Dismiss"><Cross /></button>
        </div>
      )}
    </aside>
  );
}

export default function SelectedPanel(props) {
  return props.selected ? <Dossier key={props.selected.name} {...props} /> : null;
}
