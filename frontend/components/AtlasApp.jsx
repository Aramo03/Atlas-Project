'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchCountries } from '../lib/api';
import { FlatAtlas, formatCoords } from '../lib/atlasMap';
import { useAtlasHotkeys } from '../lib/useAtlasHotkeys';
import ControlDock from './ControlDock';
import CountryTooltip from './CountryTooltip';
import GatewayOverlay from './GatewayOverlay';
import MeridianIndex from './MeridianIndex';
import SelectedPanel from './SelectedPanel';
import TopHud from './TopHud';
import '../app/responsive.css';

export default function AtlasApp() {
  const [phase, setPhase] = useState('gateway');
  const [atlas, setAtlas] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const [coords, setCoords] = useState('');
  const [meridian, setMeridian] = useState(15);
  const [overview, setOverview] = useState(true);
  const canvas = useRef(null);
  const zoom = useRef(null);
  const search = useRef(null);
  const phaseRef = useRef('gateway');
  const changePhase = useCallback(next => {
    phaseRef.current = next;
    setPhase(next);
  }, []);
  const regions = useMemo(() => {
    const list = new Map();
    for (const country of atlas?.countries || []) {
      if (!list.has(country.region)) list.set(country.region, []);
      list.get(country.region).push(country);
    }
    return new Map([...list].sort(([a], [b]) => a.localeCompare(b)));
  }, [atlas]);

  useEffect(() => {
    let map;
    const controller = new AbortController();
    const resize = () => {
      map.resize();
      if (phaseRef.current === 'returning') changePhase('closing');
    };
    fetchCountries(controller.signal).then(countries => {
      if (controller.signal.aborted) return;
      if (!countries.length) throw new Error('Empty atlas');
      map = new FlatAtlas(canvas.current, countries);
      map.onHover = (hit, x, y) => {
        setHover(hit?.country ? { ...hit, x, y } : null);
        setCoords(hit ? formatCoords(hit.lat, hit.lon) : '');
      };
      map.onZoom = value => {
        if (zoom.current) zoom.current.textContent = value.toFixed(1) + '×';
        const [x, y] = map.projection.translate();
        setOverview(!map.anim && value <= 1.02 &&
          Math.hypot(x - map.baseTranslate[0], y - map.baseTranslate[1]) < 5);
      };
      map.onSelect = country => setSelected(country);
      window.addEventListener('resize', resize);
      setAtlas(map);
    }).catch(error => {
      if (error.name !== 'AbortError') setLoadError('Could not load the atlas.');
    });

    return () => {
      controller.abort();
      window.removeEventListener('resize', resize);
      map?.destroy();
    };
  }, [attempt, changePhase]);

  const finish = useCallback(opening => {
    atlas.interactive = opening;
    changePhase(opening ? 'atlas' : 'gateway');
    if (opening) requestAnimationFrame(() => canvas.current?.focus({ preventScroll: true }));
  }, [atlas, changePhase]);

  const open = () => {
    if (!atlas || phaseRef.current !== 'gateway') return;
    atlas.setMeridian(meridian);
    changePhase('opening');
  };
  const back = () => {
    if (!atlas?.interactive) return;
    atlas.interactive = false;
    atlas.cancelAnim();
    atlas.clearHover();
    atlas.select(null);
    changePhase('returning');
    atlas.reset(false, () => changePhase('closing'));
  };
  const close = () => {
    atlas?.select(null);
    canvas.current.focus({ preventScroll: true });
  };
  const choose = country => {
    if (!atlas?.interactive) return;
    canvas.current.focus({ preventScroll: true });
    atlas.select(country, true);
  };
  const fit = () => atlas?.reset();
  const zoomIn = () => atlas?.zoomBy(1.4);
  const zoomOut = () => atlas?.zoomBy(1 / 1.4);
  useAtlasHotkeys({ phaseRef, open, back, close, zoomIn, zoomOut, fit, search });

  const active = phase === 'atlas';
  return (
    <main id="app" data-phase={phase} data-overview={overview && !selected}>
      <canvas id="scene-canvas" ref={canvas} tabIndex={active ? 0 : -1}
        role="img" aria-hidden={!active} aria-label="Interactive world map"
        aria-describedby="navigation-help"
        onKeyDown={event => {
          const offset = { ArrowLeft: [65, 0], ArrowRight: [-65, 0], ArrowUp: [0, 65], ArrowDown: [0, -65] };
          if (active && offset[event.key]) {
            event.preventDefault();
            atlas.panBy(...offset[event.key]);
          }
        }} />
      <p className="sr-only" id="navigation-help">
        Arrow keys pan. Plus and minus zoom. R fits the world. Slash searches all territories.
        Escape closes the territory. G returns to the globe.
      </p>
      <p role="status" className="sr-only">
        {selected && [selected.name, selected.region, selected.capital].join(', ')}
      </p>
      <GatewayOverlay phase={phase} atlas={atlas} regions={regions.size} meridian={meridian}
        onTurn={setMeridian} onOpen={open} onFinish={finish} loadError={loadError}
        onRetry={() => { setLoadError(''); setAttempt(n => n + 1); }} />
      {active && (
        <>
          <TopHud countries={atlas.countries} regions={regions} meridian={meridian}
            inputRef={search} onSelectCountry={choose} coords={coords} onReturnGateway={back} />
          <CountryTooltip hover={hover} />
          <MeridianIndex atlas={atlas} meridian={meridian} onChoose={choose} />
          <SelectedPanel selected={selected} onClose={close} onFocus={() => choose(selected)} />
        </>
      )}
      <ControlDock hidden={!active} zoomRef={zoom} onZoomIn={zoomIn} onZoomOut={zoomOut}
        onReset={fit} onReturnGateway={back} />
    </main>
  );
}
