import { useEffect } from 'react';

export function useAtlasHotkeys({ phaseRef, open, back, close, zoomIn, zoomOut, fit, search }) {
  useEffect(() => {
    function handle(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      const target = event.target;
      const key = event.key.toLowerCase();
      if (phaseRef.current === 'gateway') {
        if (key === 'g' || (key === 'enter' && !(target instanceof HTMLButtonElement))) open();
        return;
      }
      if (phaseRef.current !== 'atlas' || target.matches?.('input, textarea, [contenteditable]')) return;
      const actions = {
        g: back, escape: close, r: fit, '+': zoomIn, '=': zoomIn, '-': zoomOut, _: zoomOut,
        '/': () => search.current?.focus(),
      };
      if (Object.hasOwn(actions, key)) {
        event.preventDefault();
        actions[key]();
      }
    }
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [phaseRef, open, back, close, zoomIn, zoomOut, fit, search]);
}
