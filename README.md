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

Select a starting location, then use the on-screen controls to drive, pause,
change speed, turn, reverse, and inspect the map or minimap. The Street View
mode depends on Google Maps services and may be subject to Google's API
availability, billing, and usage restrictions.

## Files

- `google_virtual_street_view_driver.html` — the complete application,
  including its styles and client-side code.
