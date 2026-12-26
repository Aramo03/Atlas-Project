# ATLAS browser smoke test

Use a running frontend backed by Django. The browser loads the real countries endpoint. For the same-origin production check, run the stack behind Nginx and set `ATLAS_URL` to the local Nginx URL.

From `frontend/`, use Node with the `playwright` package and its Chromium binary already available in your test environment. The script is independent of the application build and package lock. If your runner keeps Playwright outside the checkout, point `NODE_PATH` at its `node_modules` directory.

```sh
node tests/atlas-smoke.cjs
```

The default address is `http://127.0.0.1:3000/`. This PowerShell example checks the Nginx entry point and records optional screenshots outside the checkout.

```powershell
$env:ATLAS_URL = 'http://127.0.0.1:8080/'
$env:SCREENSHOTS_DIR = Join-Path $env:TEMP 'atlas-smoke'
node tests/atlas-smoke.cjs
```

Each run creates isolated headless Chromium contexts for 1440 × 900 and 390 × 844 with reduced motion. The suite checks 241 territories, 35 regions, entry and return, zoom and pan, hover, region browsing, multilingual Armenia and Yerevan searches, saved places, coordinates, editions, projections and layer controls. The smaller viewport uses emulated touch for taps and pinch. Hover and drag use a virtual mouse. The suite reports browser errors and document overflow, returning a nonzero exit code on failure.

Optional screenshots use CSS pixels and replace files with the same names on later runs. For a visual regression check, review a capture and keep it as an independent reference directory. Set `ATLAS_BASELINE_DIR` to that directory and use another directory for `SCREENSHOTS_DIR`. The test rejects a size change, a missing capture, or a change in 1.2% or more of the pixels with a difference above 18 in any RGB channel. Use the same browser, operating system and fonts for both runs. This does not measure motion smoothness or verify physical devices.
