export function computeTooltipStyle(item, viewportW, viewportH) {
  if (!item) return undefined;

  const w = 260;
  const h = 140;
  let x = item.x + 20;
  let y = item.y - 14;

  if (x + w > viewportW) x = item.x - w - 20;
  if (y + h > viewportH) y = viewportH - h - 16;

  y = Math.max(16, y);
  x = Math.max(16, x);

  return { transform: `translate3d(${x}px, ${y}px, 0) scale(1)` };
}
