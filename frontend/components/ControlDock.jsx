import './ControlDock.css';

function ZoomIcon({ sign }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="15.5" y1="15.5" x2="21" y2="21" />
      <line x1="7.5" y1="10.5" x2="13.5" y2="10.5" />
      {sign === 'plus' && <line x1="10.5" y1="7.5" x2="10.5" y2="13.5" />}
    </svg>
  );
}

function WorldIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <line x1="3" y1="12" x2="21" y2="12" />
    </svg>
  );
}

function GalaxyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="2.2" />
      <path d="M12 9.8c4-1 8 0.5 8 3.7 0 3-3.5 5.5-8 5.5s-8-2.5-8-5.5c0-1.6 1-3 2.6-4" />
      <path d="M20.5 5.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" />
    </svg>
  );
}

export default function ControlDock({ hidden, onZoomIn, onZoomOut, onReset, onReturnGateway }) {
  return (
    <>
      <nav className={hidden ? 'hud-controls hud-hidden' : 'hud-controls'} aria-label="Atlas controls">
        <button type="button" className="ctrl-btn primary" title="Zoom in (+)" aria-label="Zoom in" onClick={onZoomIn}>
          <ZoomIcon sign="plus" />
        </button>
        <button type="button" className="ctrl-btn" title="Zoom out (-)" aria-label="Zoom out" onClick={onZoomOut}>
          <ZoomIcon sign="minus" />
        </button>
        <button type="button" className="ctrl-btn" title="Fit the whole world (R)" aria-label="Fit the whole world" onClick={onReset}>
          <WorldIcon />
        </button>
        <span className="ctrl-divider" aria-hidden="true" />
        <button type="button" className="ctrl-btn galaxy-btn" title="Return to the Atlas gateway (G)" aria-label="Return to the Atlas gateway" onClick={onReturnGateway}>
          <GalaxyIcon />
        </button>
      </nav>

      <div className={hidden ? 'gesture-tip hud-hidden' : 'gesture-tip'}>
        Drag to pan · Scroll to zoom · Click a country · Double-click to frame it
      </div>
    </>
  );
}