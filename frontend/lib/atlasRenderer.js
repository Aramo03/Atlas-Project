export function paintBase({ ctx, width, height, dpr, path, graticule, countries, colors }) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = '#03050c';
  ctx.fillRect(0, 0, width, height);

  path.context(ctx);
  ctx.beginPath();
  path({ type: 'Sphere' });
  ctx.fillStyle = '#0b1c2c';
  ctx.fill();

  const ocean = ctx.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, 'rgba(28, 74, 112, 0.35)');
  ocean.addColorStop(0.55, 'rgba(8, 28, 48, 0)');
  ocean.addColorStop(1, 'rgba(6, 18, 32, 0.25)');
  ctx.beginPath();
  path({ type: 'Sphere' });
  ctx.fillStyle = ocean;
  ctx.fill();

  ctx.beginPath();
  path(graticule);
  ctx.strokeStyle = 'rgba(186, 214, 230, 0.16)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  for (const country of countries) {
    ctx.beginPath();
    path(country.feature);
    ctx.fillStyle = colors.get(country.id) ?? '#3d7a68';
    ctx.fill();
  }

  ctx.lineWidth = 0.8;
  ctx.strokeStyle = 'rgba(236, 246, 242, 0.38)';
  ctx.lineJoin = 'round';
  for (const country of countries) {
    ctx.beginPath();
    path(country.feature);
    ctx.stroke();
  }

  ctx.beginPath();
  path({ type: 'Sphere' });
  ctx.strokeStyle = 'rgba(232, 200, 114, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function paintHighlight({ ctx, path, country, fill, stroke, width }) {
  if (!country?.feature) return;

  path.context(ctx);
  ctx.beginPath();
  path(country.feature);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

export function paintLabel({ ctx, projection, width, height, country }) {
  const point = projection([country.centroidLon, country.centroidLat]);
  if (!point) return;

  const [x, y] = point;
  if (x < 12 || x > width - 12 || y < 12 || y > height - 12) return;

  ctx.font = '600 13px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(4, 10, 18, 0.82)';
  ctx.strokeText(country.name, x, y);
  ctx.fillStyle = '#f7fbff';
  ctx.fillText(country.name, x, y);
}
