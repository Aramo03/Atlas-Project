export function searchCountries(countries, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];

  const scored = [];

  for (const country of countries || []) {
    const name = String(country.name || '').toLowerCase();
    const code = String(country.code || '').toLowerCase();
    const capital = String(country.capital || '').toLowerCase();

    let score = 0;
    if (name.startsWith(q) || code === q) score = 3;
    else if (name.includes(q) || capital.startsWith(q)) score = 2;
    else if (capital.includes(q) || code.includes(q)) score = 1;

    if (score) scored.push({ score, country });
  }

  scored.sort((a, b) => b.score - a.score || a.country.name.localeCompare(b.country.name));
  return scored.slice(0, 7).map(item => item.country);
}
