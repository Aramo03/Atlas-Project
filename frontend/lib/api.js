export async function fetchCountries(signal) {
  const response = await fetch('/api/countries', { signal });
  if (!response.ok) {
    throw new Error('Countries API failed');
  }

  const countries = await response.json();
  return countries.map(country => ({
    ...country,
    feature: {
      type: 'Feature',
      geometry: country.geometry,
      properties: { name: country.name },
    },
  }));
}
