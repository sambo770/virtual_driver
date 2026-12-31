# Virtual Street View Driver

A single-page driving cockpit for exploring Google Street View or a simulated
road. The app is implemented in
[`google_virtual_street_view_driver.html`](google_virtual_street_view_driver.html);
there is no build step or package installation.

## Run

Open the HTML file in a modern browser, or serve this directory locally:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000/google_virtual_street_view_driver.html>.

## Choose a driving mode

- **Simulated demo:** Runs locally on a generated road and does not require an
  API key.
- **Google Street View:** Requires a Google Maps JavaScript API key with the
  Maps JavaScript API enabled. Enter the key in the app's API Key / Mode
  settings. The app stores it in this browser's `localStorage` under
  `streetdrive_gmaps_api_key`; it is not stored in this repository.

Search for a starting location by name, country or region code, then choose it
from the list. The coordinates and map marker update without starting a drive;
click **Start Driving** when ready. The list shows up to 200 matches at a time;
refine the search or use Previous and Next to browse all matches. You can also
enter coordinates or click the map. Use the on-screen controls to drive, pause,
change speed, turn, reverse, and inspect the map or minimap. The Street View
mode depends on Google Maps services and may be subject to Google's API
availability, billing, and usage restrictions.

## Keyboard controls

- **← / ↑ / →:** Queue left, straight, or right for successive intersections.
- **↓:** Reverse direction. **Space:** Pause or resume.
- **x:** Remove the last queued direction. **X:** Remove the first.
- **d:** Clear the queue.

The queue is shown next to the intersection information, with the next direction
first. An unavailable direction is removed at the intersection and the driver
takes another available road. Dead ends retain the queue while reversing.

## Location data

The bundled location list is derived from [GeoNames](https://www.geonames.org/)
`cities500`, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
It includes places with more than 15,000 inhabitants and national and
administrative capitals through level 4, including city districts in the source.
Large urban areas are represented by their populated places, not by separate
urban-area boundaries. Coverage, names, population and coordinates reflect the
source snapshot and may be incomplete or out of date; coordinates do not
guarantee Street View coverage.

The data was filtered, reordered and reduced to names, country and region codes,
and coordinates. The snapshot comes from the
[GeoNamesCities15000 mirror](https://github.com/tiqtiq/GeoNamesCities15000),
commit `ba1a8636f2d3191999f73e5ea0b55f414f429df7` (2022-09-26).
To regenerate it from that mirror's `geonamescities500.db`:

```sh
python3 scripts/generate_locations.py /path/to/geonamescities500.db
```

## Files

- `google_virtual_street_view_driver.html` — the application, including its
  styles and client-side code.
- `locations.js` — the bundled location data, also available when opening the
  HTML file directly.
