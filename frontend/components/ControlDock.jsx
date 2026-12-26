import { GlobeMark } from './Marks';
import './ControlDock.css';

export default function ControlDock({ hidden, onZoomIn, onZoomOut, onReset, onReturnGateway, zoomRef }) {
  return (
    <footer className="instruments" hidden={hidden}>
      <button className="return" onClick={onReturnGateway} aria-label="Globe G · Return to the Atlas gateway" aria-keyshortcuts="G" title="Return to the globe (G)">
        <GlobeMark size={24} /> Globe <kbd aria-hidden="true">G</kbd>
      </button>
      <p className="gesture-tip">Drag to pan <b>·</b> Scroll to zoom <b>·</b> Click to select <b>·</b> Double-click to frame</p>
      <nav aria-label="Atlas controls" className="hud-controls">
        <button aria-label="Zoom out" title="Zoom out (−)" onClick={onZoomOut}>−</button>
        <span ref={zoomRef} className="zoom-readout">1.0×</span>
        <button aria-label="Zoom in" title="Zoom in (+)" onClick={onZoomIn}>+</button>
        <button aria-label="Fit the whole world" title="Fit the whole world (R)" onClick={onReset}>
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
            <path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5" />
            <ellipse cx="12" cy="12" rx="6.5" ry="3.8" />
          </svg>
        </button>
      </nav>
    </footer>
  );
}
