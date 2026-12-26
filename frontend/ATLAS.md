# ATLAS · Field guide

Run the Django application on 127.0.0.1:8000. From this directory, install the locked dependencies with `npm ci`, then use `npm run build` and `npm start`. The browser sends read-only requests through the same-origin `/api` proxy. The existing Docker Compose entry point is port 8080.

## Turning the globe

Drag the globe horizontally and vertically or choose a central meridian with the scale. Hold Shift with the arrow keys on the scale to adjust the tilt or move in 15° intervals. Select a visible territory or one of the sample names to fly there. Enter or G opens the map.

## Reading the map

Drag to pan, use the wheel or pinch to zoom, and double-click or double-tap to frame a territory. The round projections rotate at world scale. When magnified, they pan within the projected surface. The Mercator view crops latitudes beyond approximately 85.05°.

| Shortcut | Action |
| --- | --- |
| / or Ctrl/Cmd + K | Search |
| Arrow keys | Pan with focus on the map, or navigate open search results |
| + / − | Zoom |
| R | Fit the world |
| Alt + Left / Right | Previous or next camera view |
| M / L / B | Grid, labels or borders |
| H / F | Clean view or full screen when supported |
| ? | Keyboard guide |
| Escape | Dismiss the current tool or selection |
| G | Return to the globe |

Use the search field to browse regions, saved places or recently visited territories. It accepts English, Armenian and Russian territory names, capital names from the API, codes and coordinates such as `40.18, 44.51`. Coordinates are latitude first unless explicitly qualified with compass directions. Capital translations cover a subset of places.

## Tools

- **Follow a meridian** orders territories from north to south. Scroll or step between them. A stop is the midpoint of the longest continuous crossing of a territory. Islands between whole degrees can still be found through search.
- **Compare areas** draws both geometries in azimuthal equal-area projections with identical scale. Area estimates follow the supplied polygons.
- **Measure distance** uses the shortest great-circle arc between two points. The scale bar estimates horizontal distance at the centre of the view. If the centre is outside the globe, it uses the projection centre.
- **Journey** stores up to 24 distinct stops. Add a territory in its dossier or from the journey selector. Reorder the list or start playback. The lines link geographic centroids, which may lie outside the land area.
- **Fieldbook** keeps visits, bookmarks and a journey in this browser's local storage. Clearing this site's storage removes them. A copied view link contains projection, position, layers, edition and selection. It does not expose the fieldbook. Localhost links require the same service on the receiving computer.
- **Save PNG** exports the visible map as a poster. **Print / PDF** uses the browser print dialog. The resulting resolution and page size depend on the browser and print settings.

## Data and tests

The application uses the existing 241 Natural Earth geometries in 35 API regions. Neighbours are inferred from matching boundary segments. Lines around coasts are decorative. Paths are simplified only for motion, with full source polygons for stationary rendering and hit testing. Distance and area calculations use a spherical Earth with radius 6,371.0088 km.

For the projection definitions and spherical calculations see [D3 projections](https://d3js.org/d3-geo/projection) and [D3 spherical math](https://d3js.org/d3-geo/math). The [local attribution file](public/credits/territories.txt) documents translated names, codes and flag licences. Flag and endonym coverage is incomplete. The API's original identifier and geometry remain unchanged. Both bundled font families include their OFL licences.

See [browser checks](tests/README.md) for headless interaction tests and optional screenshot comparisons.
