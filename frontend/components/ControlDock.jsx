import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { GlobeMark, Arrow } from './Marks';
import './ControlDock.css';

const locator = geoNaturalEarth1().fitExtent([[3, 3], [139, 75]], { type: 'Sphere' });
const ControlDock = forwardRef(function ControlDock({
  hidden, atlas, onZoomIn, onZoomOut, onReset, onReturnGateway, onHistory, history,
  onHelp, onMeridian, showMini, onLocate,
}, ref) {
  const zoom = useRef(null);
  const bar = useRef(null);
  const compass = useRef(null);
  const marker = useRef(null);
  const mini = useRef(null);
  const miniature = useMemo(() => {
    if (!atlas) return '';
    const trace = geoPath(locator).digits(1);
    return atlas.preview.map(feature => trace(feature)).join('');
  }, [atlas]);

  useImperativeHandle(ref, () => ({
    update(value, scale, point) {
      if (!atlas) return;
      zoom.current.textContent = value.toFixed(1) + '×';
      if (scale) {
        bar.current.style.width = scale.width + 'px';
        bar.current.textContent = scale.km.toLocaleString('en-US') + ' km';
      }
      if (!point?.every(Number.isFinite)) return;
      const [x, y] = locator(point);
      mini.current.hidden = value < 3;
      marker.current.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      const [a, b] = atlas.projection(point);
      const [c, d] = atlas.projection([point[0], Math.min(point[1] + .01, 89.9999)]);
      compass.current.style.transform = 'rotate(' + Math.atan2(c - a, b - d) + 'rad)';
    },
  }), [atlas]);

  return (
    <>
      <div ref={mini} hidden className="overview-inset" data-show={showMini && !hidden}>
        <button onClick={onLocate} aria-label="Fit the world from overview">
          <svg viewBox="0 0 142 78" aria-hidden="true">
            <path d={miniature} fill="currentColor" opacity=".64" />
            <g ref={marker} stroke="var(--red)" strokeWidth="1.4" fill="none">
              <circle r="5" /><path d="M-10 0h20M0-10v20" />
            </g>
          </svg>
        </button>
      </div>
      <footer className="instruments" hidden={hidden}>
        <button className="return" onClick={onReturnGateway} aria-label="Globe · Return to the Atlas gateway" aria-keyshortcuts="G" title="Return to the globe (G)">
          <GlobeMark size={24} /> <span>Globe</span><kbd aria-hidden="true" className="globe-key" />
        </button>
        <nav aria-label="View history" className="history">
          <button aria-label="Previous view" title="Previous view (Alt Left)" disabled={!history.back} onClick={() => onHistory(-1)}><Arrow size={19} /></button>
          <button aria-label="Next view" title="Next view (Alt Right)" disabled={!history.next} onClick={() => onHistory(1)}><Arrow size={19} /></button>
        </nav>
        <button className="meridian-key" onClick={onMeridian}>
          <svg width="25" height="24" viewBox="0 0 25 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M3 12h19M12 0v24M7 3q-8 9 0 18M17 3q8 9 0 18" />
            <circle cx="12" cy="12" r="3" fill="var(--red)" stroke="var(--paper)" />
          </svg>
          Follow a meridian
        </button>
        <div className="calibration" title="Approximate horizontal scale at the map centre">
          <svg className="compass" ref={compass} width="20" height="40" viewBox="0 0 20 40" aria-label="North" role="img">
            <path d="M10 12l6 22-6-5-6 5z" fill="var(--red)" />
            <text x="10" y="10" fill="currentColor" fontSize="11" textAnchor="middle">N</text>
          </svg>
          <span className="scale-bar" ref={bar} />
        </div>
        <nav aria-label="Atlas controls" className="hud-controls">
          <button aria-label="Zoom out" title="Zoom out (−)" onClick={onZoomOut}>−</button>
          <span ref={zoom} className="zoom-readout">1.0×</span>
          <button aria-label="Zoom in" title="Zoom in (+)" onClick={onZoomIn}>+</button>
          <button aria-label="Fit the whole world" title="Fit the whole world (R)" onClick={onReset}>
            <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
              <path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5" /><ellipse cx="12" cy="12" rx="6.5" ry="3.8" />
            </svg>
          </button>
        </nav>
        <button className="help-key" onClick={onHelp} aria-label="Keyboard shortcuts">?</button>
      </footer>
    </>
  );
});
export default ControlDock;
