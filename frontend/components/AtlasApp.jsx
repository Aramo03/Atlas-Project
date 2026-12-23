'use client';

import '../app/responsive.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchCountries } from '../lib/api';
import { FlatAtlas, formatCoords } from '../lib/atlasMap';
import { searchCountries } from '../lib/searchCountries';
import { useAtlasHotkeys } from '../lib/useAtlasHotkeys';
import ControlDock from './ControlDock';
import CountryTooltip from './CountryTooltip';
import GatewayOverlay from './GatewayOverlay';
import SelectedPanel from './SelectedPanel';
import TopHud from './TopHud';

const OPEN_DURATION = 1050;
const CLOSE_DURATION = 40;

'use client';

import { useEffect, useRef, useState } from 'react';

import { fetchCountries } from '../lib/api';
import { FlatAtlas, formatCoords } from '../lib/atlasMap';
import GatewayOverlay from './GatewayOverlay';

export default function AtlasApp() {
  const [phase, setPhase] = useState('gateway');
  const [countries, setCountries] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const [coords, setCoords] = useState('2D Atlas');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const phaseRef = useRef(phase);
  const canvasRef = useRef(null);
  const atlasRef = useRef(null);
  const phaseTimerRef = useRef(null);
  phaseRef.current = phase;

  const matches = useMemo(() => searchCountries(countries, query), [countries, query]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCountries(controller.signal)
      .then(data => {
        setCountries(data);
        setLoadError('');
      })
      .catch(error => {
        if (error.name !== 'AbortError') {
          setLoadError('The country API is not ready.');
        }
      });

    return () => {
      controller.abort();
      window.clearTimeout(phaseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!countries.length || !canvasRef.current) return undefined;

    const atlas = new FlatAtlas(canvasRef.current, countries);
    atlasRef.current = atlas;

    atlas.onHover = (hit, x, y) => {
      if (phaseRef.current !== 'atlas') return;
      if (!hit) {
        setHover(null);
        return;
      }

      setHover({ ...hit, x, y });
      if (Number.isFinite(hit.lat) && Number.isFinite(hit.lon)) {
        setCoords(formatCoords(hit.lat, hit.lon));
      }
    };

    atlas.onSelect = country => {
      if (phaseRef.current === 'atlas') setSelected(country);
    };

    const handleResize = () => atlas.resize();

  const canvasRef = useRef(null);
  const atlasRef = useRef(null);
  const phaseRef = useRef(phase);
  const transitionTimerRef = useRef(null);

  // Keep phaseRef synchronized with the current phase.
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Load countries from the backend API.
  useEffect(() => {
    const controller = new AbortController();

    async function loadCountries() {
      try {
        const data = await fetchCountries(controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        setCountries(Array.isArray(data) ? data : []);
        setLoadError('');
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }

        setLoadError('The country API is not ready.');
      }
    }

    loadCountries();

    return () => {
      controller.abort();
    };
  }, []);

  // Create and manage the interactive atlas.
  useEffect(() => {
    if (!countries.length || !canvasRef.current) {
      return;
    }

    const atlas = new FlatAtlas(canvasRef.current, countries);

    atlasRef.current = atlas;

    atlas.onHover = (hit) => {
      if (phaseRef.current !== 'atlas') {
        return;
      }

      const country = hit?.country ?? null;
      setHover(country);

      if (hit && Number.isFinite(hit.lat) && Number.isFinite(hit.lon)) {
        setCoords(formatCoords(hit.lat, hit.lon));
      } else {
        setCoords('2D Atlas');
      }
    };

    atlas.onSelect = (country) => {
      if (phaseRef.current !== 'atlas') {
        return;
      }

      setSelected(country || null);
    };

    const handleResize = () => {
      atlas.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      atlas.destroy();
      if (atlasRef.current === atlas) atlasRef.current = null;
    };
  }, [countries]);

  const openGateway = useCallback(() => {
    if (!countries.length || phaseRef.current !== 'gateway') return;

    window.clearTimeout(phaseTimerRef.current);
    phaseRef.current = 'opening';
    setPhase('opening');
    phaseTimerRef.current = window.setTimeout(() => {
      phaseRef.current = 'atlas';
      setPhase('atlas');
      if (atlasRef.current) atlasRef.current.interactive = true;
    }, OPEN_DURATION);
  }, [countries.length]);

  const returnToGateway = useCallback(() => {
    if (phaseRef.current !== 'atlas') return;

    window.clearTimeout(phaseTimerRef.current);
    phaseRef.current = 'closing';
    setPhase('closing');
    setHover(null);
    setSelected(null);
    setQuery('');
    setSearchOpen(false);
    setCoords('2D Atlas');
    if (atlasRef.current) atlasRef.current.interactive = false;

    phaseTimerRef.current = window.setTimeout(() => {
      phaseRef.current = 'gateway';
      setPhase('gateway');
      atlasRef.current?.reset();
    }, CLOSE_DURATION);
  }, []);

  const chooseCountry = useCallback(country => {
    setQuery(country.name);
    setSearchOpen(false);
    atlasRef.current?.select(country, true);
  }, []);

  const closeSelection = useCallback(() => {
    atlasRef.current?.select(null);
    setSelected(null);
  }, []);

  const zoomIn = useCallback(() => atlasRef.current?.zoomBy(1.4), []);
  const zoomOut = useCallback(() => atlasRef.current?.zoomBy(1 / 1.4), []);
  const resetAtlas = useCallback(() => atlasRef.current?.reset(), []);
  const blurSearch = useCallback(() => setSearchOpen(false), []);

  useAtlasHotkeys({
    phaseRef,
    onOpenGateway: openGateway,
    onReturnGateway: returnToGateway,
    onClearSelection: closeSelection,
    onBlurSearch: blurSearch,
    onZoomIn: zoomIn,
    onZoomOut: zoomOut,
    onReset: resetAtlas,
  });

  return (
    <div id="app" className={phase === 'gateway' || phase === 'closing' ? 'is-gateway' : 'is-atlas'}>
      <canvas id="scene-canvas" ref={canvasRef} />

      atlas.destroy();
      atlasRef.current = null;
    };
  }, [countries]);

  // Clear timers when the component unmounts.
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Open the atlas from the gateway.
  function openGateway() {
    if (!countries.length || phaseRef.current !== 'gateway') {
      return;
    }

    setPhase('opening');

    transitionTimerRef.current = window.setTimeout(() => {
      setPhase('atlas');

      if (atlasRef.current) {
        atlasRef.current.interactive = true;
      }
    }, 1050);
  }

  // Return to the gateway.
  function returnToGateway() {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setPhase('closing');

    if (atlasRef.current) {
      atlasRef.current.interactive = false;
    }

    setHover(null);
    setSelected(null);
    setCoords('2D Atlas');

    transitionTimerRef.current = window.setTimeout(() => {
      setPhase('gateway');

      if (atlasRef.current) {
        atlasRef.current.reset?.();
      }
    }, 40);
  }

  // Escape returns the user to the gateway.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && phaseRef.current === 'atlas') {
        returnToGateway();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      id="app"
      className={
        phase === 'gateway' || phase === 'closing'
          ? 'is-gateway'
          : 'is-atlas'
      }
    >
      <canvas
        id="scene-canvas"
        ref={canvasRef}
      />

      <GatewayOverlay
        phase={phase}
        ready={countries.length > 0}
        loadError={loadError}
        onOpen={openGateway}
      />
      <TopHud
        hidden={phase !== 'atlas'}
        query={query}
        onQueryChange={setQuery}
        searchOpen={searchOpen}
        onSearchOpenChange={setSearchOpen}
        matches={matches}
        onSelectCountry={chooseCountry}
        coords={coords}
      />
      <CountryTooltip hover={hover} />
      <SelectedPanel selected={selected} onClose={closeSelection} />
      <ControlDock
        hidden={phase !== 'atlas'}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onReset={resetAtlas}
        onReturnGateway={returnToGateway}
      />
    </div>
  );
}
