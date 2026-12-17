<div align="center">

<img src="logo.png" alt="Aurelia" width="64" height="64" onerror="this.style.display='none'">

# Aurelia

**A personal map workspace.**

[Map](#map-mode) · [Print](#print-mode) · [Markup](#markup-mode) · [Files](#the-three-files) · [Setup](#quick-start) · [Editing](#editing-the-chrome)

</div>

---

## What this is

Aurelia is a personal map tool. It is closer to a *Google Maps Pro* than to Google Maps itself: base-map breadth, layer stacking, working search, and a printing workflow that tiles a region into A4 sheets you can glue back into one large map.

It runs entirely in the browser. No accounts, no telemetry, no backend, no build step, no install. Three files plus an optional logo image. Leaflet comes from a CDN; the rest is vanilla HTML, CSS, and JavaScript.

Three modes, one chrome:

| Mode | Status | Purpose |
|---|---|---|
| **Map** | live | Base maps, overlays, search, coordinates |
| **Print** | stubbed | Select an area, tile into A4 sheets, export |
| **Markup** | stubbed | Lock an area, annotate, export as file |

The two stubbed modes exist in the topbar as buttons. Clicking them raises a toast. Wiring them in is one line, see [Wiring the other modes](#wiring-the-other-modes).

---

## Quick start

1. Create a folder.
2. Drop in `index.html`, `shared.css`, `shared.js`.
3. Optional: drop `logo.png` (any square image, 1200 x 1200 recommended). If absent, an inline SVG mark renders in its place.
4. Open `index.html` in any modern browser.

That is the whole setup. No server, no install, no build step.

To host on GitHub Pages: push the four files to a repository, enable Pages on the main branch, done. The URL becomes `https://<you>.github.io/<repo>/`.

A note on how it works offline the file system: tile layers load as plain `<img>` elements, which do not require CORS, so base maps render when the file is opened with `file://`. Search calls Nominatim over HTTPS; if a browser blocks that from a local file, the search bar simply returns no results and everything else keeps working. Serving the folder from any static host removes that edge case entirely.

---

## The three files

```
index.html      map mode: loading, home, map, layers, search
shared.css      all chrome: tokens, topbar, buttons, loading, home
shared.js       topbar injection, mode switch, toast, geocoding
logo.png        optional, falls back to an inline SVG mark
```

### Why three, not one

Copy-pasting is unavoidable. Copy-paste goes wrong when the same thing lives in three places. So the shared parts are factored once:

- **Chrome lives in `shared.js`.** The topbar is injected by one function. It is not duplicated per page.
- **Design tokens live in `shared.css`.** Change `--orange` once, the whole app shifts.
- **Each mode owns its own HTML file.** `index.html` today, `print.html` and `markup.html` later.

Adding a mode means: link `shared.css`, load `shared.js`, call `Aurelia.mountTopbar()`, and write your page's own markup and logic. The chrome, palette, loading sequence, home flow, and toasts carry over automatically.

---

## Map mode

### Base maps

Switchable in the layers panel (top-left, collapsible).

| Layer | Source | Notes |
|---|---|---|
| OpenStreetMap | tile.openstreetmap.org | default |
| OpenTopoMap | opentopomap.org | contours, terrain |
| Esri Satellite | arcgisonline.com | aerial imagery |
| Carto Light | cartocdn.com | clean, low contrast |
| Carto Dark | cartocdn.com | dark theme |

Each base is an entry in the `BASES` object in `index.html`. To add one, add an entry. The panel builds itself from the object.

### Overlays

Independent of the base: you can stack them on any base.

| Overlay | Source | Default |
|---|---|---|
| Hillshade | Esri World Hillshade | off |
| Railways | OpenRailwayMap | off |

Overlays live in the `OVERLAYS` object in `index.html`, and their default on/off state lives in `overlayState`. Adding one is two edits.

### Search

Both search bars, the topbar one and the large one on the home screen, query [Nominatim](https://nominatim.openstreetmap.org/), OpenStreetMap's free geocoder. No key, no account.

- Debounced at 500 ms.
- Cancel-in-flight via `AbortController`.
- Returns up to 6 results.
- Picking a result flies the map there, drops a pin, and opens a popup with the name and formatted coordinates.

The same `Aurelia.bindSearch()` function is used for both bars, so any future search bar is a single call.

### Coordinates and scale

- Live cursor readout, bottom-left, formatted `47.6331° N · 15.8306° E`.
- Scale bar, bottom-right, metric.
- Both are styled to sit on the panel language rather than show Leaflet defaults.

### Layers panel

Top-left. Collapsible: the chevron shrinks it to a 48 px stub so the map can breathe. Base and overlay state is not persisted yet; every reload starts on OpenStreetMap with no overlays.

---

## Print mode

Planned. The purpose:

1. Pick a region on the map.
2. Choose orientation (A4 portrait or landscape), scale (1:10 000, 1:25 000, 1:50 000, 1:100 000), and overlap percentage.
3. Aurelia tiles the region into as many sheets as needed, numbered, with a sheet index and crop marks on each.
4. Export as a multi-page PDF (one sheet per page) or print directly.

Each sheet carries its number, scale, extent, and a coordinate in the corner, so a grid of them can be reassembled without guesswork. An ink-saving mode and an assemble guide (crop marks, sheet IDs on edges) are the two features that make this more than a browser print dialog.

---

## Markup mode

Planned. The purpose:

1. Select and lock an area.
2. The area becomes its own workspace: markers, lines, polygons, labels.
3. Per-label toggles, so a map can carry named peaks, settlements, front lines, impact points, and nothing else.
4. Export as GeoJSON, KML, or a self-contained HTML file.
5. Optionally, send the marked-up area back through the print pipeline as its own sheet set.

Locking the region first means the annotation workspace stays focused. Nothing about it has to worry about accidentally panning away from the area being marked up.

---

## Editing the chrome

Everything that appears on every page comes from `shared.css` and `shared.js`. A handful of common recipes.

<details>
<summary><strong>Change the accent color</strong></summary>

One line, in `shared.css`:

```css
--orange: #FF6B35;
```

Everything that reads as "Aurelia orange" follows: buttons, focus rings, check marks, home card icons, the loading bar, selected states.
</details>

<details>
<summary><strong>Add a button to the topbar</strong></summary>

In `shared.js`, inside `mountTopbar`, add to `.topbar-right`:

```html
<button class="btn btn-ghost btn-sm" id="myButton">Something</button>
```

Then wire it in the page that mounted the topbar:

```js
document.getElementById('myButton').onclick = () => { /* ... */ };
```
</details>

<details>
<summary><strong>Add a mode</strong></summary>

1. Create `yourmode.html`. Link `shared.css`, load `shared.js`, call `Aurelia.mountTopbar({ search: false })`.
2. In `shared.js`, add a button inside the `.mode-switch` markup:
   ```html
   <button data-mode="yourmode">Yourmode</button>
   ```
3. In `shared.js`, replace the toast line in `switchMode` with:
   ```js
   window.location.href = mode + '.html';
   ```

The new mode inherits the topbar, the loading sequence, the home flow, and every design token.
</details>

<details>
<summary><strong>Wire the existing Print and Markup stubs</strong></summary>

Two lines, once `print.html` and `markup.html` exist.

In `shared.js`, inside `switchMode`:

```js
if (mode !== 'map') {
  window.location.href = mode + '.html';
  return;
}
```

Delete the `toast(...)` line that currently sits under the comment.
</details>

<details>
<summary><strong>Replace the logo</strong></summary>

Drop `logo.png` next to `index.html`. It is picked up automatically in the topbar, the loading screen, and the home brand block. If the file is missing, the inline SVG mark shows instead. To change the fallback, edit `LOGO_MARK` at the top of `shared.js`.
</details>

<details>
<summary><strong>Change the default map view</strong></summary>

In `index.html`, inside the `L.map(...)` call:

```js
const map = L.map('map', {
  center: [47.6, 14.0],   // lat, lng
  zoom: 7,                // zoom level
  // ...
});
```
</details>

<details>
<summary><strong>Add a base map</strong></summary>

In `index.html`, inside `BASES`:

```js
myLayer: {
  name: 'My Layer',
  swatch: 'linear-gradient(135deg,#aaa,#bbb)',
  url: 'https://example.com/{z}/{x}/{y}.png',
  opts: { maxZoom: 18, attribution: 'Me' }
}
```

It appears in the panel, joins the base switch automatically, and needs no other code.
</details>

<details>
<summary><strong>Add an overlay</strong></summary>

In `index.html`, inside `OVERLAYS`:

```js
contours: {
  name: 'Contours',
  url: 'https://example.com/contours/{z}/{x}/{y}.png',
  opts: { maxZoom: 17, opacity: 0.7 }
}
```

Then add `contours: false` to `overlayState` so it starts off. That is both edits.
</details>

---

## Design notes

<details>
<summary><strong>Why orange</strong></summary>

Because it reads as "tool" rather than "product". Blue is the default of every dashboard clone. Orange marks the things you are actively working with: focus rings, check marks, the loading bar, the home cards. The rest of the palette is warm neutral, `#FDFDFB` background and `#1A1A1A` ink, so it is easier on the eyes than pure white or pure black across a long session.
</details>

<details>
<summary><strong>Why system fonts</strong></summary>

Instant load, native rendering on every OS, nothing extra to ship. To change it, set `--font-sans` in `shared.css`; nothing else has to move.
</details>

<details>
<summary><strong>Why no framework</strong></summary>

The app is a map, a panel, and a search box. Leaflet is the only real dependency. Everything else is vanilla HTML, CSS, and JS: small enough to read in one sitting, small enough to still be legible a year from now.
</details>

<details>
<summary><strong>Why the loading screen exists</strong></summary>

Two reasons. It gives the tile server a moment to respond before the home screen's search can be used, and it makes the app feel authored rather than instant. It runs once per page load, fades out after 1.3 seconds, and is skipped on reloads where the tiles are cached.
</details>

---

## Keyboard

| Key | Action |
|---|---|
| `Esc` | Dismiss the home screen |

More shortcuts (focus search, mode switch, layer panel toggle) are planned. Nothing is bound to a letter yet; that is deliberate, it keeps the map free of accidental triggers.

---

## Roadmap

Done:

- Loading, home, map flow
- Shared topbar injection
- Mode switch UI
- Five base maps, two overlays
- Nominatim search in both bars
- Coordinate readout
- Collapsible layers panel

Next:

- Print mode: region picker, scale, overlap, numbered A4 tiling, multi-page PDF export
- Markup mode: locked region, markers, lines, polygons, labels, GeoJSON export
- Layer persistence across reloads
- Measurement tools in Map mode (distance, area, bearing)
- URL hash so a view can be shared (`#7/47.6/14.0`)
- Saved places in localStorage
- Custom layer URLs (paste a WMTS endpoint)
- Keyboard shortcuts
- Offline tile cache

---

## Tech

| Component | Choice |
|---|---|
| Map rendering | [Leaflet 1.9](https://leafletjs.com) |
| Base tiles | OSM, OpenTopoMap, Esri, Carto |
| Overlays | Esri Hillshade, OpenRailwayMap |
| Geocoding | [Nominatim](https://nominatim.openstreetmap.org/) |
| Styling | Plain CSS with custom properties |
| Build | none |
| Host | GitHub Pages, or any static host |

No frameworks, no bundler, no `node_modules`. Attribution for every tile source is carried by Leaflet in the bottom-right corner of the map.

---

## Credits

- [Leaflet](https://leafletjs.com): map rendering
- [OpenStreetMap](https://www.openstreetmap.org): base tiles and geocoding
- [OpenTopoMap](https://opentopomap.org): topographic tiles
- [Esri](https://www.esri.com): satellite imagery and hillshade
- [CARTO](https://carto.com): light and dark tiles
- [OpenRailwayMap](https://www.openrailwaymap.org): rail overlay

Each source carries its own attribution on the map. Nominatim usage follows the [OSM Foundation usage policy](https://operations.osmfoundation.org/policies/nominatim/); the GitHub Pages origin provides the Referer that policy asks for.

---

<div align="center">

*Aurelia is a personal tool. No accounts, no telemetry, no backend.*

</div>
