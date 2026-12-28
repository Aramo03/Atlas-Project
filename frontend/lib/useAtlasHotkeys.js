import { useEffect } from 'react';

export function useAtlasHotkeys({ phaseRef, open, actions, search }) {
  useEffect(() => {
    function handle(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.isComposing) return;
      const target = event.target;
      const key = event.key.toLowerCase();
      if (phaseRef.current === 'gateway') {
        if (!event.altKey && (key === 'g' || (key === 'enter' && !(target instanceof HTMLButtonElement)))) open();
        return;
      }
      if (phaseRef.current !== 'atlas') return;
      if (target.matches?.('input, textarea, select, [contenteditable]') && key !== 'escape') return;
      const name = event.altKey ? 'alt+' + key : key;
      if (name === '/' && search.current) {
        event.preventDefault();
        search.current.focus();
      } else if (Object.hasOwn(actions, name)) {
        event.preventDefault();
        actions[name]();
      }
    }
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [phaseRef, open, actions, search]);
}
