'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchCountries } from '../lib/api';
import { FlatAtlas, formatCoords } from '../lib/atlasMap';
import { useAtlasHotkeys } from '../lib/useAtlasHotkeys';
import { centerOf, EDITIONS, initialLayers, PROJECTIONS } from '../lib/cartography';
import { readLibrary, recordView, sharedView, shareUrl, writeLibrary } from '../lib/viewState';
import { savePoster } from '../lib/poster';
import ControlDock from './ControlDock';
import CountryTooltip from './CountryTooltip';
import GatewayOverlay from './GatewayOverlay';
import MeridianIndex from './MeridianIndex';
import MapTools from './MapTools';
import SelectedPanel from './SelectedPanel';
import TopHud from './TopHud';
import '../app/responsive.css';

function dissolve(map, change) {
  if (map.reduced.matches) return change();
  // Retain only the outgoing frame. It never intercepts map gestures.
  const copy = document.createElement('canvas');
  copy.width = map.canvas.width;
  copy.height = map.canvas.height;
  copy.className = 'outgoing-map';
  copy.setAttribute('aria-hidden', 'true');
  copy.getContext('2d').drawImage(map.canvas, 0, 0);
  map.canvas.after(copy);
  change();
  const anim = copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 440, easing: 'ease-out' });
  anim.onfinish = anim.oncancel = () => copy.remove();
}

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
  const [edition, setEdition] = useState('editorial');
  const [projection, setProjection] = useState('natural');
  const [layers, setLayers] = useState(initialLayers);
  const [panel, setPanel] = useState('');
  const [clean, setClean] = useState(false);
  const [full, setFull] = useState(false);
  const [library, setLibrary] = useState({ saved: [], recent: [], route: [] });
  const [pair, setPair] = useState([]);
  const [pins, setPins] = useState([]);
  const [tour, setTour] = useState(null);
  const [notice, setNotice] = useState('');
  const [link, setLink] = useState('');
  const [history, setHistory] = useState({ back: false, next: false });
  const canvas = useRef(null);
  const dock = useRef(null);
  const search = useRef(null);
  const phaseRef = useRef('gateway');
  const pending = useRef(null);
  const book = useRef(null);
  const journal = useRef({ list: [], index: -1 });
  const saveTimer = useRef(null);
  const flashTimer = useRef(null);
  const changePhase = useCallback(next => {
    phaseRef.current = next;
    setPhase(next);
  }, []);
  const flash = useCallback(message => {
    clearTimeout(flashTimer.current);
    setNotice(message);
    flashTimer.current = setTimeout(() => setNotice(''), 2300);
  }, []);
  const save = useCallback(update => {
    book.current = { ...book.current, ...update };
    setLibrary(book.current);
    if (!writeLibrary(book.current)) flash('Storage unavailable. Changes will last for this session.');
  }, [flash]);
  const regions = useMemo(() => {
    const list = new Map();
    for (const country of atlas?.countries || []) {
      if (!list.has(country.region)) list.set(country.region, []);
      list.get(country.region).push(country);
    }
    return new Map([...list].sort(([a], [b]) => a.localeCompare(b)));
  }, [atlas]);

  const syncHistory = useCallback(() => {
    const { index, list } = journal.current;
    setHistory({ back: index > 0, next: index + 1 < list.length });
  }, []);
  const capture = useCallback(map => {
    if (!map.interactive || map.anim || map.moving) return;
    if (recordView(journal.current, map.snapshot())) syncHistory();
  }, [syncHistory]);

  useEffect(() => {
    let map;
    const controller = new AbortController();
    const resize = () => {
      map.resize();
      if (phaseRef.current === 'returning') changePhase('closing');
    };
    const screen = () => setFull(Boolean(document.fullscreenElement));
    const pause = () => {
      if (document.hidden) setTour(t => t && { ...t, paused: true });
    };
    document.addEventListener('fullscreenchange', screen);
    document.addEventListener('visibilitychange', pause);
    fetchCountries(controller.signal).then(countries => {
      if (controller.signal.aborted) return;
      if (!countries.length) throw new Error('Empty atlas');
      map = new FlatAtlas(canvas.current, countries);
      map.onHover = (hit, x, y) => {
        setHover(hit?.country && !map.measure ? { ...hit, x, y } : null);
        setCoords(hit ? formatCoords(hit.lat, hit.lon) : '');
      };
      map.onZoom = (value, scale, point) => {
        dock.current?.update(value, scale, point);
        const [x, y] = map.projection.translate();
        setOverview(!map.anim && value <= 1.02 &&
          Math.hypot(x - map.baseTranslate[0], y - map.baseTranslate[1]) < 5);
        if (!map.anim && !map.moving && map.interactive) {
          clearTimeout(saveTimer.current);
          saveTimer.current = setTimeout(() => capture(map), 220);
        }
      };
      map.onSelect = country => {
        setSelected(country);
        if (country) {
          setClean(false);
          setPins([]);
          setPanel('');
          save({ recent: [country, ...book.current.recent.filter(c => c !== country)] });
        } else map.sheetHeight = 265;
        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => capture(map), 260);
      };
      map.onPin = point => setPins(old => old.length === 1 ? [...old, point] : [point]);
      map.onManual = () => setTour(null);
      window.addEventListener('resize', resize);
      book.current = readLibrary(countries);
      setLibrary(book.current);
      setPair(['Armenia', 'Japan'].map(name => countries.find(c => c.name === name)));
      setAtlas(map);
      const view = sharedView();
      if (view) {
        map.interactive = true;
        changePhase('atlas');
        setEdition(view.theme);
        setMeridian(Math.round(view.lon));
        setProjection(view.kind);
        setLayers(view.layers);
        map.configure(view.kind, view.lon, view.tilt);
        map.style(view.theme, view.layers);
        const item = countries.find(c => c.name === view.country);
        if (item) map.select(item);
        map.restore(view, true);
        map.clampView();
        map.redraw();
        capture(map);
      }
    }).catch(error => {
      if (error.name !== 'AbortError') setLoadError('Could not load the atlas.');
    });
    return () => {
      controller.abort();
      clearTimeout(saveTimer.current);
      clearTimeout(flashTimer.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('fullscreenchange', screen);
      document.removeEventListener('visibilitychange', pause);
      map?.destroy();
    };
  }, [attempt, capture, changePhase, save]);

  const active = phase === 'atlas';
  const preparing = phase === 'gateway' || phase === 'opening';
  // The globe and the unfolded sheet share geographic coordinates but do
  // not share a draw surface. Cache the sheet without blocking the button.
  useEffect(() => {
    if (!atlas || !preparing) return;
    let cancel;
    const timer = setTimeout(() => {
      cancel = atlas.prepareCover(meridian);
    }, 180);
    return () => {
      clearTimeout(timer);
      cancel?.();
    };
  }, [atlas, preparing, meridian]);

  useEffect(() => {
    if (!atlas || !active) return;
    const hadMarks = atlas.pins.length || atlas.journey.length || atlas.tracing;
    atlas.measure = panel === 'measure';
    atlas.pins = pins;
    atlas.journey = panel === 'route' || tour ? library.route.map(centerOf) : [];
    if (panel !== 'meridian') atlas.tracing = null;
    if (atlas.kind !== projection) return;
    if (hadMarks || atlas.pins.length || atlas.journey.length || atlas.tracing) atlas.redraw();
    else atlas.updateReadout();
  }, [atlas, active, panel, pins, library.route, tour, projection]);

  useEffect(() => {
    if (panel === 'route') atlas.frameRoute(library.route.map(centerOf));
  }, [atlas, panel, library.route]);

  useEffect(() => {
    if (!tour || !active || tour.paused) return;
    const timeout = setTimeout(() => {
      if (tour.index + 1 < library.route.length) {
        const index = tour.index + 1;
        setTour({ index, paused: false });
        atlas.select(library.route[index], true);
      } else {
        setTour(null);
        flash('Journey complete');
      }
    }, 3700);
    return () => clearTimeout(timeout);
  }, [atlas, tour, library.route, active, flash]);

  const finish = useCallback(opening => {
    if (opening) {
      atlas.configure('natural', meridian);
      atlas.style(edition, layers);
    }
    atlas.interactive = opening;
    changePhase(opening ? 'atlas' : 'gateway');
    if (opening) {
      capture(atlas);
      const target = pending.current;
      pending.current = null;
      if (target) atlas.select(target, true);
      requestAnimationFrame(() => canvas.current?.focus({ preventScroll: true }));
    }
  }, [atlas, capture, changePhase, edition, layers, meridian]);

  const open = country => {
    if (!atlas || phaseRef.current !== 'gateway') return;
    pending.current = country?.feature ? country : null;
    journal.current = { list: [], index: -1 };
    changePhase('opening');
  };

  function back() {
    if (!atlas?.interactive) return;
    atlas.interactive = false;
    atlas.cancelAnim();
    atlas.clearHover();
    atlas.select(null);
    atlas.measure = false;
    atlas.tracing = null;
    atlas.pins = atlas.journey = [];
    setClean(false);
    setPanel('');
    setTour(null);
    setPins([]);
    setProjection('natural');
    changePhase('returning');
    if (location.hash) window.history.replaceState(null, '', location.pathname + location.search);
    atlas.reset(false, () => {
      if (atlas.kind !== 'natural' || atlas.meridian !== meridian) atlas.configure('natural', meridian);
      changePhase('closing');
    });
  }

  function goHistory(direction) {
    const state = journal.current;
    if (direction < 0) capture(atlas);
    const target = state.list[state.index + direction];
    if (!target) return;
    clearTimeout(saveTimer.current);
    setTour(null);
    setPanel('');
    setPins([]);
    state.index += direction;
    syncHistory();
    setProjection(target.kind);
    setMeridian(Math.round(target.lon));
    atlas.select(atlas.countries.find(c => c.name === target.country) || null);
    atlas.restore(target);
  }

  function dismiss() {
    setTour(null);
    setPanel('');
    setLink('');
    setPins([]);
    canvas.current.focus({ preventScroll: true });
  }
  function close() {
    if (clean) return setClean(false);
    if (panel || pins.length) return dismiss();
    setTour(null);
    const view = atlas.selected && atlas.beforeSelection;
    atlas.select(null);
    if (view && view.kind === atlas.kind) atlas.restore(view);
    else if (view) atlas.reset();
    canvas.current.focus({ preventScroll: true });
  }
  function choose(country) {
    if (!atlas?.interactive || !country) return;
    capture(atlas);
    dismiss();
    setClean(false);
    atlas.select(country, true);
  }
  function openPanel(next) {
    setTour(null);
    setClean(false);
    setLink('');
    setPins([]);
    if (next === 'compare') {
      const first = selected || pair[0];
      setPair([first, pair.find(c => c !== first) || atlas.countries.find(c => c !== first)]);
    }
    if (next === 'meridian' || next === 'measure' || next === 'route') {
      atlas.select(null);
      if (next === 'meridian') {
        atlas.tracing = { lon: meridian };
        atlas.configure(projection, meridian);
      }
    }
    setPanel(next);
  }
  const fit = () => {
    setTour(null);
    setPins([]);
    if (atlas.tracing) atlas.tracing = { lon: meridian };
    atlas.reset();
  };
  function drawStyle(theme, next) {
    setEdition(theme);
    setLayers(next);
    dissolve(atlas, () => atlas.style(theme, next));
  }
  const toggle = key => drawStyle(edition, { ...layers, [key]: !layers[key] });
  function switchProjection(kind) {
    capture(atlas);
    setProjection(kind);
    dissolve(atlas, () => {
      atlas.configure(kind, meridian);
      if (selected) {
        atlas.beforeSelection = { ...atlas.snapshot(), country: '' };
        atlas.focus(selected, true);
      }
    });
  }
  function fullscreen() {
    const action = document.fullscreenElement ? document.exitFullscreen?.() :
      document.documentElement.requestFullscreen?.();
    if (!action) flash('Full screen is unavailable in this browser.');
    else action.catch(() => flash('Full screen is unavailable in this browser.'));
  }
  function cleanView() {
    dismiss();
    setClean(!clean);
  }
  async function share() {
    const url = shareUrl(atlas);
    try {
      await navigator.clipboard.writeText(url);
      if (panel) flash('View link copied');
      return true;
    } catch {
      setLink(url);
      if (!panel) setPanel('tools');
      return false;
    }
  }
  function changeRoute(route) {
    if (route.length > 24) {
      flash('The journey already has 24 stops.');
      return;
    }
    save({ route });
  }
  const zoomIn = () => atlas.zoomBy(1.4);
  const zoomOut = () => atlas.zoomBy(1 / 1.4);
  const togglePanel = name => panel === name ? dismiss() : openPanel(name);
  useAtlasHotkeys({ phaseRef, open, search, actions: {
    g: back, escape: close, r: fit, '+': zoomIn, '=': zoomIn, '-': zoomOut, _: zoomOut,
    f: fullscreen, h: cleanView, m: () => toggle('grid'), l: () => toggle('labels'),
    b: () => toggle('borders'), '?': () => togglePanel('help'),
    'alt+arrowleft': () => goHistory(-1), 'alt+arrowright': () => goHistory(1),
  } });

  const colors = EDITIONS[active ? edition : 'editorial'];
  const css = Object.fromEntries(Object.entries(colors).filter(([, v]) => typeof v === 'string' && v.startsWith('#'))
    .map(([key, value]) => ['--' + key, value]));
  const projectionLabel = PROJECTIONS[projection].name;
  const visible = active && !clean;
  return (
    <main id="app" data-phase={phase} data-edition={edition} data-projection={projection}
      data-overview={overview && !selected && !panel && !pins.length} data-clean={clean}
      data-measure={panel === 'measure'} style={css}>
      <canvas id="scene-canvas" ref={canvas} tabIndex={active ? 0 : -1}
        role="img" aria-hidden={!active} aria-label="Interactive world map"
        aria-describedby="navigation-help"
        onKeyDown={event => {
          if (event.altKey) return;
          const offset = { ArrowLeft: [65, 0], ArrowRight: [-65, 0], ArrowUp: [0, 65], ArrowDown: [0, -65] };
          if (active && offset[event.key]) {
            event.preventDefault();
            atlas.panBy(...offset[event.key]);
          }
        }} />
      <p className="sr-only" id="navigation-help">
        Arrow keys pan. Plus and minus zoom. R fits the world. Slash searches all territories.
        Escape closes the territory. G returns to the globe. Question mark shows shortcuts.
      </p>
      <p role="status" className="sr-only">
        {selected && [selected.name, selected.region, selected.capital].join(', ')}
      </p>
      <GatewayOverlay phase={phase} atlas={atlas} regions={regions.size} meridian={meridian}
        onTurn={setMeridian} onOpen={open} onPick={open} onFinish={finish} loadError={loadError}
        onRetry={() => { setLoadError(''); setAttempt(n => n + 1); }} />
      {visible && (
        <>
          <TopHud countries={atlas.countries} regions={regions} meridian={meridian}
            inputRef={search} onSelectCountry={choose} coords={coords} onReturnGateway={back}
            onTools={() => togglePanel('tools')} projection={projectionLabel} selected={selected}
            saved={library.saved} recent={library.recent} onPreview={country => {
              atlas.hover = country;
              atlas.hoverTime = performance.now();
              atlas.render();
            }} onPoint={point => {
              dismiss();
              atlas.select(null);
              setPins([point]);
              atlas.goto(point, 7);
            }} />
          <CountryTooltip hover={hover} />
          <MeridianIndex atlas={atlas} meridian={meridian} onChoose={choose} selected={selected}
            active={panel === 'meridian'} projection={projectionLabel} onStart={() => openPanel('meridian')}
            onClose={dismiss} onMeridian={value => {
              setMeridian(value);
              atlas.tracing = { lon: value };
              atlas.configure(projection, value);
            }} onTravel={point => {
              atlas.tracing = { lon: point[0], point };
              atlas.goto(point, 5, true);
            }} />
          {!panel && <SelectedPanel selected={selected} countries={atlas.countries}
            onClose={close} onFocus={() => choose(selected)} onChoose={choose}
            saved={library.saved.includes(selected)} onSave={() => save({ saved: library.saved.includes(selected)
              ? library.saved.filter(c => c !== selected) : [selected, ...library.saved] })}
            onShare={share} onCompare={() => openPanel('compare')}
            inRoute={library.route.includes(selected)} onRoute={() => {
              setTour(null);
              changeRoute(library.route.includes(selected) ? library.route.filter(c => c !== selected) : [...library.route, selected]);
            }} onHeight={px => {
              if (atlas.sheetHeight && Math.abs(px - atlas.sheetHeight) > 30 && atlas.selected && atlas.zoom > 1.1) {
                atlas.sheetHeight = px;
                atlas.focus(atlas.selected);
              } else atlas.sheetHeight = px;
            }} />}
          {panel && panel !== 'meridian' && <MapTools panel={panel} onPanel={openPanel} onClose={dismiss}
            atlas={atlas} edition={edition} onEdition={key => drawStyle(key, layers)}
            projection={projection} onProjection={switchProjection} layers={layers} onToggle={toggle}
            pins={pins} onClear={() => setPins([])} onChoose={choose} pair={pair} onPair={setPair}
            library={library} onRoute={changeRoute} onVisit={index => atlas.goto(centerOf(library.route[index]), 5, true)}
            play={() => {
              choose(library.route[0]);
              setTour({ index: 0, paused: false });
            }} onShare={share} link={link} onClean={cleanView} full={full} onFull={fullscreen}
            onExport={print => { atlas.clearHover(); savePoster(atlas, print); }} />}
          {tour && <div className="tour" role="group" aria-label="Journey playback">
            <span className="legend">{tour.index + 1} / {library.route.length}</span>
            <button onClick={() => setTour({ ...tour, paused: !tour.paused })}>{tour.paused ? 'Resume' : 'Pause'}</button>
            <button onClick={() => setTour(null)}>Stop</button>
          </div>}
          {notice && <div className="map-notice" role="status">{notice}</div>}
        </>
      )}
      {active && clean && <button className="restore-controls" onClick={cleanView}>Show controls</button>}
      <ControlDock atlas={atlas} ref={dock} hidden={!visible} onZoomIn={zoomIn} onZoomOut={zoomOut}
        onReset={fit} onReturnGateway={back} history={history} onHistory={goHistory} onLocate={fit}
        showMini={!panel && !tour} onHelp={() => togglePanel('help')} onMeridian={() => togglePanel('meridian')} />
    </main>
  );
}
