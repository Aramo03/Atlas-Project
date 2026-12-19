'use client';

import './SelectedPanel.css';

export default function SelectedPanel({ selected, onClose }) {
  return (
    <div className={selected ? 'selected-panel' : 'selected-panel hidden'}>
      {selected ? (
        <>
          <p className="selected-eyebrow">SELECTED TERRITORY</p>
          <div className="selected-row">
            <span className="tooltip-code">{selected.code}</span>
            <span className="selected-name">{selected.name}</span>
            <button className="icon-close" type="button" title="Close" onClick={onClose}>
              ×
            </button>
          </div>
          <p className="selected-details">{`${selected.region} · Capital: ${selected.capital}`}</p>
        </>
      ) : null}
    </div>
  );
}
