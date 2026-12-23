'use client';

import './GatewayOverlay.css';

export default function GatewayOverlay({ phase, ready, loadError, onOpen }) {
  const opening = ['opening', 'atlas', 'closing'].includes(phase);
  const gatewayClass = [
    'gateway',
    ...(opening ? ['is-opening'] : []),
    ...(phase === 'atlas' ? ['is-gone'] : []),
  ].join(' ');
  const opening = phase === 'opening' || phase === 'atlas' || phase === 'closing';
  const gatewayClass = ['gateway', opening ? 'is-opening' : '', phase === 'atlas' ? 'is-gone' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <section className={gatewayClass} aria-label="Atlas Gateway">
      <div className="gateway-stage" aria-hidden="true">
        <div className="gw-glow" />
        <div className="gw-ring gw-ring-a" />
        <div className="gw-ring gw-ring-b" />
        <div className="gw-ring gw-ring-c" />
        <div className="gw-ring gw-ring-d" />
        <div className="gw-ticks" />
        <div className="gw-core" />
        <div className="gw-meridian" />
      </div>

      <div className="gateway-panel">
        <span className="galaxy-badge">GATEWAY · 2D ATLAS</span>
        <h1 className="galaxy-title">ATLAS</h1>
        <p className="galaxy-subtitle">The gateway opens onto a flat world map.</p>
        <button className="cta-btn" type="button" onClick={onOpen} disabled={!ready}>
          <span>{loadError || (ready ? 'Open the Gateway' : 'Loading map')}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3.5 10h12m-5-5 5 5-5 5" />
        <div className="galaxy-badge">GATEWAY · 2D ATLAS</div>
        <h1 className="galaxy-title">ATLAS</h1>
        <p className="galaxy-subtitle">The gateway opens onto a flat world map.</p>
        <button className="cta-btn" type="button" onClick={onOpen} disabled={!ready}>
          {loadError || (ready ? 'Open the Gateway' : 'Loading map')}
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M5 12h12M13 6l6 6-6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="gateway-meta">
          <span>241 territories</span>
          <span>Pan and zoom</span>
          <span>Natural Earth</span>
        </div>
      </div>
    </section>
  );
}
