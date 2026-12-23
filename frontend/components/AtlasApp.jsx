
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
    </div>
  );
}
