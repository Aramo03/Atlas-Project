'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { bindCover } from '../lib/globeControls';
import { meridianStops } from '../lib/meridian';
import { longitude, clamp } from '../lib/geoUtils';
import { Arrow } from './Marks';
import './GatewayOverlay.css';

function Monogram() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="16.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M4 21q16 8 32 0M20 1v38M1 20h38" stroke="currentColor" strokeWidth=".72" />
      <path d="M8 32h6m7-23-10 23m8-22 9 22h4L21 6z" fill="currentColor" stroke="currentColor" />
      <path d="M14 25h14M20 1v38" stroke="var(--red)" strokeWidth="1.2" />
    </svg>
  );
}

function Rose() {
  return (
    <svg width="44" height="44" viewBox="-24 -24 48 48" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} transform={'rotate(' + i * 22.5 + ')'}
          d={'M-2.6 0L0 ' + (i % 4 === 0 ? -24 : i % 2 === 0 ? -16 : -11) + ' 2.6 0Z'}
          fill="currentColor" />
      ))}
      <circle r="2.1" fill="var(--paper)" />
    </svg>
  );
}

function AlongLine({ atlas, meridian, onPick }) {
  const line = useDeferredValue(meridian);
  const stops = useMemo(() => {
    const entries = meridianStops(atlas.countries, line);
    if (entries.length <= 3) return entries;
    // Show samples from the northern, middle and southern reaches of the line.
    return [.14, .5, .86].map(p => entries[Math.floor(p * entries.length)]);
  }, [atlas, line]);
  if (!stops.length) return null;
  return (
    <nav className="line-samples" aria-label={'Explore along ' + longitude(line)}>
      <span>{longitude(line)}</span>
      {stops.map(({ country }) => (
        <button key={country.name} type="button" title={country.name} onClick={() => onPick(country)}>
          <span>{country.name}</span>
        </button>
      ))}
    </nav>
  );
}

export default function GatewayOverlay({
  phase, atlas, regions, loadError, onRetry, onOpen, onFinish, meridian, onTurn, onPick,
}) {
  const canvas = useRef(null);
  const globe = useRef(null);
  const trigger = useRef(null);
  const controls = useRef(null);
  const view = useRef({ lon: meridian, lat: 17, roll: 18, fresh: true, idle: true });
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(null);
  const ready = Boolean(atlas);
  const still = phase === 'gateway';
  const hidden = phase === 'atlas' || phase === 'returning';

  // Keep a stable drawing loop even when an individual degree changes.
  const callbacks = useRef({});
  useEffect(() => {
    callbacks.current = { meridian, onTurn, onFinish, onPick };
  }, [meridian, onTurn, onFinish, onPick]);

  useEffect(() => {
    if (!atlas || hidden) return;
    view.current.lon = callbacks.current.meridian;
    if (!still) {
      setHover(null);
      setPlaying(false);
    }
    const binding = bindCover({
      canvas: canvas.current, target: globe.current, atlas, view: view.current, phase,
      notify: {
        turn: lon => callbacks.current.onTurn(lon),
        hover: setHover,
        playing: setPlaying,
        pick: country => callbacks.current.onPick(country),
        finish: opening => {
          callbacks.current.onFinish(opening);
          if (!opening) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
        },
      },
    });
    controls.current = binding;
    return () => {
      controls.current = null;
      binding.destroy();
    };
  }, [atlas, phase, hidden, still]);

  function tune(event) {
    if (!event.shiftKey) return;
    const key = event.key;
    if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      controls.current?.aim(clamp(meridian + (key === 'ArrowRight' ? 15 : -15), -180, 180));
    } else if (key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      controls.current?.aim(meridian, view.current.lat + (key === 'ArrowUp' ? 5 : -5));
    }
  }

  return (
    <section className="gateway" aria-label="Atlas gateway" hidden={hidden} data-ready={ready}>
      <canvas ref={canvas} className="projection" aria-hidden="true" />
      <div className="globe-grip" ref={globe} aria-hidden="true" data-hit={!!hover}
        onPointerDown={event => controls.current?.down(event)}
        onPointerMove={event => controls.current?.move(event)}
        onPointerUp={event => controls.current?.up(event)}
        onPointerCancel={event => controls.current?.up(event)}
        onLostPointerCapture={event => controls.current?.up(event)}
        onPointerLeave={() => controls.current?.leave()} />
      <div className="cover" inert={!still}>
        <header className="cover-header">
          <div className="imprint"><Monogram />World Cartography</div>
          <div className="plate-number legend">Plate I <span /> Orthographic</div>
        </header>
        <div className="title-block">
          <div className="kicker"><Rose /><span className="legend">An interactive<br />world atlas</span></div>
          <h1 aria-label="ATLAS">
            {Array.from('ATLAS', (letter, i) => (
              <span aria-hidden="true" key={i} style={{ '--order': i }}>{letter}</span>
            ))}
          </h1>
          <p className="scope">
            <span>{ready ? atlas.countries.length : '—'} territories</span>
            <span>{ready ? regions : '—'} regions</span>
          </p>
          <div className="cover-actions">
            <button className="cta-btn" type="button" ref={trigger}
              onClick={loadError ? onRetry : onOpen} disabled={!ready && !loadError}>
              {loadError ? 'Try again' : ready ? 'Unfold the map' : 'Loading map'}
              <Arrow size={32} />
            </button>
            {loadError ? <p role="alert">{loadError}</p> :
              <span className="key-hint">or press <kbd>Enter ↵</kbd></span>}
          </div>
          {ready && still && <AlongLine atlas={atlas} meridian={meridian} onPick={onPick} />}
        </div>
        <div className="turn-note">
          {hover ? <strong key={hover.name}>{hover.name} ↗</strong> :
            <span>Drag to rotate · Select a territory</span>}
          <button className="spin-toggle" type="button" disabled={!ready}
            onClick={() => playing ? controls.current?.pause() : controls.current?.play()}
            aria-label={playing ? 'Pause globe rotation' : 'Start globe rotation'}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={playing ? 'M4 2h2.5v12H4zM10 2h2.5v12H10z' : 'M4 2 14 8 4 14z'} />
            </svg>
          </button>
        </div>
        <footer className="binding">
          <div className="scale-key">
            <label htmlFor="meridian" className="legend">Central meridian</label>
            <output htmlFor="meridian">{longitude(meridian)}</output>
            <button type="button" className="reset-globe" disabled={!ready}
              onClick={() => controls.current?.aim(15, 17, 18)}
              aria-label="Reset globe to 15 degrees east" title="Reset globe to 15°E">
              <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
                <path d="M3 9a7 7 0 1 1 1.35 5.4M3 3v6h6" />
              </svg>
            </button>
            <span className="source">Geography by Natural Earth</span>
          </div>
          <div className="ruler" style={{ '--position': (meridian + 180) / 3.6 + '%' }}>
            <div className="graduations" aria-hidden="true">
              {Array.from({ length: 13 }, (_, i) => <span key={i}>{longitude(i * 30 - 180)}</span>)}
            </div>
            <input type="range" min="-180" max="180" id="meridian" value={meridian}
              aria-valuetext={longitude(meridian)} aria-describedby="globe-help" onKeyDown={tune}
              onChange={event => controls.current?.aim(Number(event.target.value))} disabled={!ready} />
            <span className="sr-only" id="globe-help">
              Use the arrows to rotate by one degree. Shift and left or right rotates by fifteen degrees.
              Shift and up or down changes the latitude. Enter opens the map.
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
}
