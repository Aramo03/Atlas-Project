'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { highlightRange, parsePoint, searchRegions, searchResults } from '../lib/searchCountries';
import { capitalOf, longitude } from '../lib/geoUtils';
import { territoryCode } from '../lib/placeNames';
import { Cross, GlobeMark } from './Marks';
import './TopHud.css';

function Match({ label, query }) {
  const range = highlightRange(label, query);
  if (!range) return label;
  const [start, end] = range;
  return <>{label.slice(0, start)}<mark>{label.slice(start, end)}</mark>{label.slice(end)}</>;
}

function PlaceRow({ country, hint, query }) {
  const code = territoryCode(country) || country.id;
  const alias = hint && ![country.name, code, country.id].includes(hint) ? hint : capitalOf(country);
  return (
    <>
      <small><Match label={code} query={query} /></small>
      <strong><Match label={country.name} query={query} /></strong>
      {alias && <span dir="auto"><Match label={alias} query={query} /></span>}
    </>
  );
}

export default function TopHud({
  inputRef, countries, regions, coords, meridian, onSelectCountry, onReturnGateway,
  selected, saved = [], recent = [], onPreview, onPoint, onTools, projection = 'Natural Earth I',
}) {
  const [draft, setDraft] = useState('');
  const [region, setRegion] = useState('');
  const [library, setLibrary] = useState('Regions');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [queries, setQueries] = useState(new Map());
  const list = useRef(null);
  const preview = useRef(onPreview);
  const query = draft.trim();
  const point = useMemo(() => parsePoint(query), [query]);
  const results = useMemo(() => {
    if (!open) return [];
    if (point) return [{ point }];
    if (query) {
      const pool = region ? regions.get(region) : countries;
      const found = searchResults(pool, query);
      const areas = region ? [] : searchRegions(regions, query);
      return [
        ...areas.filter(item => item.exact && !found.some(row => row.score === 5)),
        ...found,
        ...areas.filter(item => !item.exact || found.some(row => row.score === 5)),
      ];
    }
    if (region) return [...regions.get(region)]
      .sort((a, b) => a.name.localeCompare(b.name)).map(country => ({ country }));
    if (library === 'Regions') return [...regions.keys()].map(area => ({ area }));
    return library === 'Saved' ? saved.map(country => ({ country })) :
      recent.map(country => ({ country, hint: queries.get(country.name) }));
  }, [countries, regions, region, query, point, open, saved, recent, library, queries]);
  const active = results[index];

  useEffect(() => { preview.current = onPreview; }, [onPreview]);
  useEffect(() => {
    preview.current?.(active?.country || null);
  }, [active?.country]);
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = list.current;
    if (!open || !viewport) return;
    const fit = () => {
      const space = viewport.height + viewport.offsetTop - element.getBoundingClientRect().top;
      element.style.setProperty('--search-space', Math.max(50, space - 44) + 'px');
    };
    fit();
    viewport.addEventListener('resize', fit);
    return () => viewport.removeEventListener('resize', fit);
  }, [open]);
  useEffect(() => {
    const focusSearch = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current.focus();
        inputRef.current.select();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => {
      preview.current?.(null);
      window.removeEventListener('keydown', focusSearch);
    };
  }, [inputRef]);

  function first() {
    setIndex(0);
    list.current.scrollTop = 0;
  }

  function clear(mode = 'Regions') {
    inputRef.current.focus();
    setLibrary(mode);
    setDraft('');
    setRegion('');
    first();
  }

  function select(item) {
    if (item.area) {
      setRegion(item.area);
      setDraft('');
      first();
      inputRef.current.focus();
      return;
    }
    setOpen(false);
    inputRef.current.blur();
    if (item.point) onPoint(item.point);
    else {
      if (query) setQueries(previous => new Map(previous).set(item.country.name, query));
      onSelectCountry(item.country);
    }
  }

  function handleKey(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (region) clear();
      else inputRef.current.blur();
    } else if (event.key === 'Backspace' && !draft && region) {
      clear();
    } else if (event.key === 'Enter' && active) {
      event.preventDefault();
      select(active);
    } else if (results.length && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      const next = (index + (event.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length;
      setIndex(next);
      list.current.children[next]?.scrollIntoView({ block: 'nearest' });
    }
  }

  const showTabs = !query && !region;
  const value = open ? draft : selected?.name || '';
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
        <input ref={inputRef} type="text" role="combobox" aria-label="Find a country" aria-keyshortcuts="Control+k Meta+k /"
          aria-controls="places" aria-autocomplete="list" aria-expanded={open}
          aria-activedescendant={open && active ? 'place-' + index : undefined}
          placeholder={open && region ? region : 'Find a country or capital'} autoComplete="off" spellCheck={false}
          enterKeyHint="search" value={value} maxLength={100} onKeyDown={handleKey}
          onChange={e => {
            setDraft(e.target.value);
            setOpen(true);
            first();
          }}
          onFocus={e => {
            if (open) return;
            e.target.select();
            setDraft(selected?.name || '');
            setLibrary('Regions');
            setRegion('');
            setOpen(true);
            first();
          }} />
        {value || (open && region) ? (
          <button type="button" className="clear-search" onPointerDown={e => e.preventDefault()}
            onClick={() => clear()} aria-label="Clear search"><Cross /></button>
        ) : <kbd aria-hidden="true">/</kbd>}
        <div className="search-results" hidden={!open}>
          {showTabs ? (
            <div className="search-shelves" role="group" aria-label="Browse">
              {['Regions', 'Saved', 'Recent'].map(mode => (
                <button key={mode} type="button" aria-pressed={library === mode}
                  onMouseDown={e => e.preventDefault()} onClick={() => clear(mode)}>
                  {mode}
                </button>
              ))}
            </div>
          ) : (
            <div className="list-key legend" role="status">
              {point ? 'Latitude · Longitude' : region || 'Search results'}
            </div>
          )}
          <ul ref={list} id="places" role="listbox" aria-label={showTabs ? library : 'Search results'}>
            {results.map((item, i) => (
              <li role="option" aria-selected={i === index} id={'place-' + i}
                key={item.area ? 'area-' + item.area : item.country?.name || 'point'}
                onMouseDown={event => event.preventDefault()} onMouseMove={() => setIndex(i)}
                onClick={() => select(item)}>
                {item.area ? (
                  <><strong><Match label={item.hint || item.area} query={query} /></strong><span>{regions.get(item.area).length} →</span></>
                ) : item.point ? (
                  <><strong>{point[1]}°, {point[0]}°</strong><span>Go to point →</span></>
                ) : <PlaceRow {...item} query={query} />}
              </li>
            ))}
          </ul>
          {!results.length && <p role="status">{showTabs && library === 'Saved'
            ? 'Save a territory from its dossier to find it here.'
            : showTabs && library === 'Recent' ? 'Territories you visit will appear here.'
              : 'No matches. Try a name, capital, region or code.'}</p>}
          {showTabs && (
            <div className="search-help">
              <span>EN · RU · HY</span>
              <span>Lat, lon &nbsp; 40.18, 44.51</span>
            </div>
          )}
        </div>
      </div>
      <div className="hud-actions">
        <div className="position">
          <span className="legend">{projection}</span>
          <span>{coords || 'Meridian  ' + longitude(meridian)}</span>
        </div>
        <button type="button" aria-label="Map tools" title="Map tools" className="map-tools-trigger" onClick={onTools}>
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.65" aria-hidden="true">
            <path d="M1 5h5m5 0h12M1 12h13m5 0h4M1 19h7m5 0h10" />
            <circle cx="8.5" cy="5" r="2.3" /><circle cx="16.5" cy="12" r="2.3" /><circle cx="10.5" cy="19" r="2.3" />
          </svg>
          <span>Tools</span>
        </button>
      </div>
    </header>
  );
}
