import { useEffect } from 'react';

export function useAtlasHotkeys({
  phaseRef,
  onOpenGateway,
  onReturnGateway,
  onClearSelection,
  onBlurSearch,
  onZoomIn,
  onZoomOut,
  onReset,
}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;

      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        if (event.key === 'Escape') {
          target.blur();
          onBlurSearch?.();
        }
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const phase = phaseRef.current;
      const key = event.key;

      if (phase === 'gateway') {
        if (key === 'Enter' || key === 'g' || key === 'G') {
          onOpenGateway?.();
        }
        return;
      }

      if (phase === 'atlas') {
        if (key === 'g' || key === 'G') {
          onReturnGateway?.();
        } else if (key === 'Escape') {
          onClearSelection?.();
        } else if (key === '+' || key === '=') {
          onZoomIn?.();
        } else if (key === '-' || key === '_') {
          onZoomOut?.();
        } else if (key === 'r' || key === 'R') {
          onReset?.();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phaseRef,
    onOpenGateway,
    onReturnGateway,
    onClearSelection,
    onBlurSearch,
    onZoomIn,
    onZoomOut,
    onReset,
  ]);
}