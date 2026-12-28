import { PROJECTIONS } from './cartography';
import { formatCoords } from './geoUtils';

export function poster(atlas) {
  const { canvas, inks, selected, kind, width, height } = atlas;
  const image = document.createElement('canvas');
  const factor = Math.min(3, 3600 / Math.max(width, height));
  const margin = Math.max(14, Math.round(width * .03));
  const head = Math.max(70, Math.round(width * .083));
  image.width = Math.round((width + 2 * margin) * factor);
  image.height = Math.round((height + 2 * head) * factor);
  const ctx = image.getContext('2d');
  ctx.scale(factor, factor);
  ctx.fillStyle = inks.paper;
  ctx.fillRect(0, 0, image.width, image.height);
  ctx.translate(margin, 0);
  ctx.fillStyle = inks.ink;
  ctx.font = '550 ' + Math.round(head * .5) + 'px "Bodoni Moda", Georgia, serif';
  ctx.fillText(selected?.name || 'ATLAS', 0, head * .68, width * .67);
  ctx.textAlign = 'right';
  ctx.font = 'bold ' + Math.round(head * .15) + 'px Consolas, monospace';
  ctx.fillStyle = inks.red;
  ctx.fillText(PROJECTIONS[kind].name.toUpperCase(), width, head * .64, width * .31);
  ctx.drawImage(canvas, 0, head, width, height);
  ctx.strokeStyle = inks.ink;
  ctx.strokeRect(0, head, width, height);
  ctx.fillStyle = inks.ink;
  ctx.font = Math.max(11, Math.round(head * .145)) + 'px Consolas, monospace';
  ctx.fillText('Natural Earth', width, height + head * 1.55);
  ctx.textAlign = 'left';
  const [lon, lat] = atlas.center;
  ctx.fillText('ATLAS   /   ' + formatCoords(lat, lon), 0, height + head * 1.55, width * .66);
  return image;
}

export function savePoster(atlas, print) {
  const image = poster(atlas);
  if (print) {
    image.className = 'print-plate';
    document.body.append(image);
    const cleanup = () => image.remove();
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    return;
  }
  image.toBlob(blob => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'ATLAS-' + (atlas.selected?.name || atlas.kind) + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 20000);
  });
}
