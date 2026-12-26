'use client';

import { useMemo, useState } from 'react';
import { searchCountries } from '../lib/searchCountries';
import { capitalOf, longitude } from '../lib/geoUtils';
import { Cross, GlobeMark } from './Marks';
import './TopHud.css';

export default function TopHud({ inputRef, countries, regions, coords, meridian, onSelectCountry, onReturnGateway }) {
  const [value, setValue] = useState('');
  const [region, setRegion] = useState('');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const showingRegions = !region && !value.trim();
  const matches = useMemo(() => {
    if (showingRegions) return [...regions.keys()];
    const pool = region ? regions.get(region) : countries;
    return value.trim() ? searchCountries(pool, value) :
      [...pool].sort((a, b) => a.name.localeCompare(b.name));
  }, [countries, regions, region, value, showingRegions]);

  function clear() {
    setValue('');
    setRegion('');
    setIndex(0);
    inputRef.current.focus();
  }

  function select(item) {
    if (typeof item === 'string') {
      setRegion(item);
      setIndex(0);
      document.getElementById('places').scrollTop = 0;
      return;
    }
    setValue(item.name);
    setRegion('');
    setOpen(false);
    onSelectCountry(item);
  }

  function handleKey(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (region) clear();
      else inputRef.current.blur();
    } else if (event.key === 'Backspace' && !value && region) {
      clear();
    } else if (event.key === 'Enter' && matches[index]) {
      event.preventDefault();
      select(matches[index]);
    } else if (matches.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const next = (index + (event.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length;
      setIndex(next);
      document.getElementById('place-' + next)?.scrollIntoView({ block: 'nearest' });
    }
  }

  return (
    <header className="hud-top">
      <button className="brand" type="button" onClick={onReturnGateway} title="Return to globe (G)" aria-label="Atlas home">
        <GlobeMark /><span>ATLAS</span>
      </button>
      <div className="search" onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}>
        <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7.25" /><path d="m16 16 6 6" />
        </svg>
        <input ref={inputRef} type="text" role="combobox" aria-label="Find a country"
          aria-controls="places" aria-autocomplete="list" aria-expanded={open}
          aria-activedescendant={open && matches.length ? 'place-' + index : undefined}
          placeholder={region || 'Find a country or capital'} autoComplete="off" spellCheck={false}
          value={value} maxLength={100} onKeyDown={handleKey}
          onChange={e => {
            setValue(e.target.value);
            setOpen(true);
            setIndex(0);
            document.getElementById('places').scrollTop = 0;
          }}
          onFocus={e => {
            e.target.select();
            setOpen(true);
            setIndex(0);
            document.getElementById('places').scrollTop = 0;
          }} />
        {value || region ? (
          <button type="button" className="clear-search" onPointerDown={e => e.preventDefault()}
            onClick={clear} aria-label="Clear search"><Cross /></button>
        ) : <kbd aria-hidden="true">/</kbd>}
        <div className="search-results" hidden={!open}>
          <div className="list-key legend" role="status">
            {showingRegions ? 'Browse ' + regions.size + ' regions' : region || 'Search results'}
          </div>
          <ul id="places" role="listbox" aria-label={showingRegions ? 'Regions' : 'Territories'}>
            {matches.map((item, i) => (
              <li role="option" aria-selected={i === index} id={'place-' + i}
                key={showingRegions ? item : item.id + item.name}
                onMouseDown={event => event.preventDefault()} onMouseMove={() => setIndex(i)}
                onClick={() => select(item)}>
                {showingRegions ? (
                  <><strong>{item}</strong><span>{regions.get(item).length} →</span></>
                ) : (
                  <><small>{item.code}</small><strong>{item.name}</strong><span>{capitalOf(item)}</span></>
                )}
              </li>
            ))}
          </ul>
          {!matches.length && <p role="status">No matches. Try a name, capital or code.</p>}
        </div>
      </div>
      <div className="position">
        <span className="legend">Natural Earth I</span>
        <span>{coords || 'Meridian  ' + longitude(meridian)}</span>
      </div>
    </header>
  );
}
