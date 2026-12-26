'use client';

import { useEffect, useRef } from 'react';
import { printGlobe } from '../lib/unfold';
import { longitude, clamp } from '../lib/geoUtils';
import { GlobeMark, Arrow } from './Marks';
import './GatewayOverlay.css';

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

export default function GatewayOverlay({
  phase, atlas, regions, loadError, onRetry, onOpen, onFinish, meridian, onTurn,
}) {
  const canvas = useRef(null);
  const globe = useRef(null);
  const drag = useRef(null);
  const trigger = useRef(null);
  const ready = Boolean(atlas);
  const still = phase === 'gateway';

  useEffect(() => {
    if (!atlas || phase === 'atlas' || phase === 'returning') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const opening = phase === 'opening';
    let bounds = globe.current.getBoundingClientRect();
    let frame;
    const start = performance.now();
    const paint = (t, moving) => printGlobe(canvas.current, bounds, atlas, meridian, t, moving);
    function draw(now) {
      if (still) {
        paint(0, !!drag.current);
        return;
      }
      const t = reduced.matches ? 1 : clamp((now - start) / (opening ? 1220 : 960), 0, 1);
      if (t === 1) {
        if (!opening) {
          paint(0, false);
          requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
        }
        onFinish(opening);
        return;
      }
      paint(opening ? t : 1 - t, true);
      frame = requestAnimationFrame(draw);
    }
    const resize = () => {
      bounds = globe.current.getBoundingClientRect();
      if (still) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      }
    };
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [atlas, phase, meridian, still, onFinish]);

  function startDrag(event) {
    if (!ready || event.button !== 0 || drag.current) return;
    const box = globe.current.getBoundingClientRect();
    drag.current = { id: event.pointerId, x: event.clientX, meridian, width: box.width };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function turn(event) {
    const grip = drag.current;
    if (grip?.id !== event.pointerId) return;
    const value = Math.round(grip.meridian + (grip.x - event.clientX) * 155 / grip.width);
    onTurn(((value + 180) % 360 + 360) % 360 - 180);
  }

  function release(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    printGlobe(canvas.current, globe.current.getBoundingClientRect(), atlas, meridian, 0, false);
  }

  return (
    <section className="gateway" aria-label="Atlas gateway" hidden={phase === 'atlas' || phase === 'returning'}>
      <canvas ref={canvas} className="projection" aria-hidden="true" />
      <div className="globe-grip" ref={globe} aria-hidden="true"
        onPointerDown={startDrag} onPointerMove={turn} onPointerUp={release}
        onPointerCancel={release} onLostPointerCapture={release} />
      <div className="cover" inert={!still}>
        <header className="cover-header">
          <div className="imprint"><GlobeMark />World Cartography</div>
          <div className="plate-number legend">Plate I <span /> Orthographic</div>
        </header>
        <div className="title-block">
          <div className="kicker"><Rose /><span className="legend">An interactive<br />world atlas</span></div>
          <h1>ATLAS</h1>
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
        </div>
        <div className="turn-note">
          <span aria-hidden="true">⟷</span> Drag globe to rotate
        </div>
        <footer className="binding">
          <div className="scale-key">
            <label htmlFor="meridian" className="legend">Central meridian</label>
            <output htmlFor="meridian">{longitude(meridian)}</output>
            <span className="source">Geography by Natural Earth</span>
          </div>
          <div className="ruler" style={{ '--position': (meridian + 180) / 3.6 + '%' }}>
            <div className="graduations" aria-hidden="true">
              {Array.from({ length: 13 }, (_, i) => <span key={i}>{longitude(i * 30 - 180)}</span>)}
            </div>
            <input type="range" min="-180" max="180" id="meridian" value={meridian}
              aria-valuetext={longitude(meridian)} onChange={e => onTurn(Number(e.target.value))}
              disabled={!ready} />
          </div>
        </footer>
      </div>
    </section>
  );
}
