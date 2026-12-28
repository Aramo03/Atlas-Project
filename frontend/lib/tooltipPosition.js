import { clamp } from './geoUtils';

export function computeTooltipStyle(item, viewportW, viewportH, width, height) {
  const right = item.x + 20;
  const left = item.x - width - 20;
  const x = clamp(right + width < viewportW - 14 ? right : left, 12, viewportW - width - 12);
  const y = clamp(item.y - 18, 76, viewportH - height - 60);
  return { transform: 'translate3d(' + x + 'px,' + y + 'px,0)' };
}
