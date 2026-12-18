
'use client';

import './TopHud.css';

export default function TopHud({
  hidden = false,
  query = '',
  onQueryChange,
  searchOpen = false,
  onSearchOpenChange,
  matches = [],
  onSelectCountry,
  coords = '2D Atlas',
}) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && matches.length > 0) {
      event.preventDefault();
      onSelectCountry?.(matches[0]);
      onSearchOpenChange?.(false);
    }

    if (event.key === 'Escape') {
      onSearchOpenChange?.(false);
    }
  };

  const handleSelect = (country) => {
    onSelectCountry?.(country);
    onSearchOpenChange?.(false);
  };

  return (
    <header className={hidden ? 'hud-top hud-hidden' : 'hud-top'}>
      <div className="brand">
        <span className="brand-dot" />

        <div className="brand-copy">
          <span className="brand-name">ATLAS</span>
          <span className="brand-sub">2D World Atlas</span>
        </div>
      </div>

      <div className="search">
        <span className="search-icon" aria-hidden="true">
          ⌕
        </span>

        <input
          type="search"
          value={query}
          aria-label="Find a country"
          placeholder="Find a country"
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => onQueryChange?.(event.target.value)}
          onFocus={() => onSearchOpenChange?.(true)}
          onKeyDown={handleKeyDown}
        />

        <ul
          className="search-results"
          hidden={!searchOpen || !matches.length}
        >
          {matches.map((country) => (
            <li key={`${country.id}-${country.name}`}>
              <button
                type="button"
                className="search-item"
                onMouseDown={() => handleSelect(country)}
              >
                <span className="search-country-name">
                  {country.name}
                </span>

                {country.capital && (
                  <span className="search-country-capital">
                    {country.capital}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="status-pills">
        <div className="status-pill">
          <span className="status-dot" />
          <span>Flat map</span>
        </div>

        <div className="coords-pill">
          {coords}
        </div>
      </div>
    </header>
  );
}
