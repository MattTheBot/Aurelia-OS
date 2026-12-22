/* ============================================================
   AURELIA — shared state, chrome, catalog (v0.4)
   ============================================================ */

window.Aurelia = (function () {
  /* ---------- storage adapter (localStorage now, Firestore-ready) ---------- */
  const Storage = {
    get(key, fallback) {
      try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw); } catch (e) {}
      return fallback;
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    },
    remove(key) { try { localStorage.removeItem(key); } catch (e) {} },
    keys() {
      try { return Object.keys(localStorage).filter(k => k.indexOf('aurelia.') === 0); } catch (e) { return []; }
    },
    clear() {
      this.keys().forEach(k => this.remove(k));
    }
  };

  function load(key, fallback) { return Storage.get(key, fallback); }
  function save(key, val) { Storage.set(key, val); }

  /* ============ SETTINGS ============ */
  const SETTINGS_KEY = 'aurelia.settings.v3';
  const DEFAULT_SETTINGS = {
    theme: 'light',
    units: 'metric',
    coordFormat: 'dd',
    enabledGroups: { standard: true, terrain: true, satellite: true, dark: true, overlays: true }
  };
  let _settings = Object.assign({}, DEFAULT_SETTINGS, load(SETTINGS_KEY, {}));
  _settings.enabledGroups = Object.assign({}, DEFAULT_SETTINGS.enabledGroups, _settings.enabledGroups || {});

  function getSettings() { return _settings; }
  function saveSettings() { save(SETTINGS_KEY, _settings); applySettings(); }
  function applySettings() {
    document.documentElement.setAttribute('data-theme', _settings.theme || 'light');
  }

  /* ============ CATALOG ============ */
  const CATALOG = {
    standard: { name: 'Standard', items: [
      { id: 'light-base', name: 'Light — No Labels', maxNativeZoom: 16, maxZoom: 22, swatch: 'linear-gradient(135deg,#f4f4f2,#dcdcdc)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'light-ref', name: 'Light — Labels', maxNativeZoom: 16, maxZoom: 22, swatch: 'linear-gradient(135deg,#ffffff,#e6e6e6)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'street', name: 'Street', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#f0ece4,#d8d0c0)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'classic', name: 'Classic', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#e8e4dc,#c8d8e8)',
        url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors' },
      { id: 'classic-de', name: 'Classic — German', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#e8e4dc,#c8d8e8)',
        url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors' },
      { id: 'humanitarian', name: 'Humanitarian', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#f5ece0,#e0d0c0)',
        url: 'https://tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', subdomains: 'abc',
        attribution: '&copy; OpenStreetMap contributors, HOT' }
    ]},
    terrain: { name: 'Terrain', items: [
      { id: 'topo', name: 'Topographic', maxNativeZoom: 17, maxZoom: 22, swatch: 'linear-gradient(135deg,#f0e8d8,#d8e0c0)',
        url: 'https://tile.opentopomap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenTopoMap (CC-BY-SA)' },
      { id: 'topo-eu', name: 'Topographic — Europe', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#f0e8d8,#d8e0c0)',
        url: 'https://sgx.geodatenzentrum.de/wmts_topplus_open/tile/1.0.0/web/default/WEBMERCATOR/{z}/{y}/{x}.png',
        attribution: '&copy; BKG TopPlusOpen' },
      { id: 'cyclosm', name: 'Cycling', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#e0f0e0,#c0e0d0)',
        url: 'https://tile.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png', subdomains: 'abc',
        attribution: '&copy; CyclOSM, OpenStreetMap contributors' },
      { id: 'relief', name: 'Relief — Shaded', maxNativeZoom: 16, maxZoom: 22, swatch: 'linear-gradient(135deg,#a8a8a8,#6a6a6a)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'relief-dark', name: 'Relief — Shaded Dark', maxNativeZoom: 16, maxZoom: 22, swatch: 'linear-gradient(135deg,#3a3a3a,#1a1a1a)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade_Dark/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' }
    ]},
    satellite: { name: 'Satellite', items: [
      { id: 'satellite', name: 'Satellite', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#3a4a34,#7a8a6c)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' }
    ]},
    dark: { name: 'Dark', items: [
      { id: 'dark-base', name: 'Dark — No Labels', maxNativeZoom: 16, maxZoom: 22, swatch: 'linear-gradient(135deg,#2a2a2e,#3a3a40)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'dark-ref', name: 'Dark — Labels', maxNativeZoom: 16, maxZoom: 22, swatch: 'linear-gradient(135deg,#3a3a40,#2a2a2e)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' }
    ]},
    overlays: { name: 'Overlays', items: [
      { id: 'roads', name: 'Roads & Transport', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#f0c090,#c08050)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'places', name: 'Boundaries & Places', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#c0c0d0,#9090a0)',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        attribution: 'Tiles &copy; Esri' },
      { id: 'railways', name: 'Railways', maxNativeZoom: 19, maxZoom: 22, swatch: 'linear-gradient(135deg,#d4a888,#a87850)',
        url: 'https://tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',
        attribution: '&copy; OpenRailwayMap' },
      { id: 'hiking', name: 'Hiking trails', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#a0c080,#608040)',
        url: 'https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png',
        attribution: '&copy; waymarkedtrails.org, OpenStreetMap contributors' },
      { id: 'cycling', name: 'Cycling routes', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#80a0c0,#406080)',
        url: 'https://tile.waymarkedtrails.org/cycling/{z}/{x}/{y}.png',
        attribution: '&copy; waymarkedtrails.org, OpenStreetMap contributors' },
      { id: 'mtb', name: 'Mountain biking', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#c0a060,#806020)',
        url: 'https://tile.waymarkedtrails.org/mtb/{z}/{x}/{y}.png',
        attribution: '&copy; waymarkedtrails.org, OpenStreetMap contributors' },
      { id: 'riding', name: 'Horse riding', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#a08060,#604020)',
        url: 'https://tile.waymarkedtrails.org/riding/{z}/{x}/{y}.png',
        attribution: '&copy; waymarkedtrails.org, OpenStreetMap contributors' },
      { id: 'skating', name: 'Skating', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#c0c0e0,#8080b0)',
        url: 'https://tile.waymarkedtrails.org/skating/{z}/{x}/{y}.png',
        attribution: '&copy; waymarkedtrails.org, OpenStreetMap contributors' },
      { id: 'seamark', name: 'Sea marks', maxNativeZoom: 18, maxZoom: 22, swatch: 'linear-gradient(135deg,#80b0c0,#408090)',
        url: 'https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png',
        attribution: '&copy; OpenSeaMap' }
    ]}
  };

  const ALL_ITEMS = [];
  Object.entries(CATALOG).forEach(([groupKey, g]) => {
    g.items.forEach(i => ALL_ITEMS.push(Object.assign({}, i, { group: groupKey })));
  });
  function getCatalogItem(id) { return ALL_ITEMS.find(i => i.id === id) || null; }

  /* ============ STACK STATE (Map mode live) ============ */
  const STACK_KEY = 'aurelia.stack.v3';
  const DEFAULT_STACK = [
    { id: 'light-base', visible: true, opacity: 1,    blend: 'normal' },
    { id: 'relief',     visible: true, opacity: 0.55, blend: 'multiply' },
    { id: 'light-ref',  visible: true, opacity: 1,    blend: 'normal' }
  ];
  const stackSubs = [];

  function getStack() {
    const s = load(STACK_KEY, null);
    return Array.isArray(s) ? s : DEFAULT_STACK.slice();
  }
  function setStack(s) {
    save(STACK_KEY, s);
    stackSubs.forEach(fn => { try { fn(s); } catch (e) {} });
  }
  function stackSubscribe(fn) {
    stackSubs.push(fn);
    return () => { const i = stackSubs.indexOf(fn); if (i >= 0) stackSubs.splice(i, 1); };
  }
  function stackAdd(id) {
    if (!getCatalogItem(id)) return;
    const s = getStack();
    if (s.some(e => e.id === id)) return;
    s.push({ id, visible: true, opacity: 1, blend: 'normal' });
    setStack(s);
  }
  function stackRemove(id) { setStack(getStack().filter(e => e.id !== id)); }
  function stackUpdate(id, patch, opts) {
    opts = opts || {};
    const s = getStack();
    const idx = s.findIndex(e => e.id === id);
    if (idx < 0) return;
    s[idx] = Object.assign({}, s[idx], patch);
    if (!opts.noSave) save(STACK_KEY, s);
    if (!opts.silent) stackSubs.forEach(fn => { try { fn(s); } catch (e) {} });
  }
  function stackReorder(order) {
    const s = getStack();
    const map = Object.fromEntries(s.map(e => [e.id, e]));
    setStack(order.map(id => map[id]).filter(Boolean));
  }

  /* ============ PRESETS ============ */
  const PRESETS_KEY = 'aurelia.presets.v3';
  const BUILTIN_PRESETS = [
    { id: 'default', name: 'Default', stack: [
      { id: 'light-base', visible: true, opacity: 1,    blend: 'normal' },
      { id: 'relief',     visible: true, opacity: 0.55, blend: 'multiply' },
      { id: 'light-ref',  visible: true, opacity: 1,    blend: 'normal' }
    ]},
    { id: 'dark', name: 'Dark', stack: [
      { id: 'dark-base',   visible: true, opacity: 1,    blend: 'normal' },
      { id: 'relief-dark', visible: true, opacity: 0.55, blend: 'multiply' },
      { id: 'dark-ref',    visible: true, opacity: 1,    blend: 'normal' }
    ]},
    { id: 'terrain', name: 'Terrain', stack: [
      { id: 'topo',   visible: true, opacity: 1,   blend: 'normal' },
      { id: 'relief', visible: true, opacity: 0.4, blend: 'multiply' }
    ]},
    { id: 'satellite', name: 'Satellite', stack: [
      { id: 'satellite', visible: true, opacity: 1, blend: 'normal' },
      { id: 'light-ref', visible: true, opacity: 1, blend: 'normal' }
    ]}
  ];
  function getUserPresets() { return load(PRESETS_KEY, []) || []; }
  function saveUserPreset(preset) {
    const list = getUserPresets();
    list.push(preset);
    save(PRESETS_KEY, list);
  }
  function deleteUserPreset(id) {
    save(PRESETS_KEY, getUserPresets().filter(p => p.id !== id));
  }

  /* ============ MODE CONFIGS (decoupled) ============ */
  const MODECFG_KEY = 'aurelia.modeConfigs.v1';
  function getModeConfig(mode) {
    const cfgs = load(MODECFG_KEY, {}) || {};
    return cfgs[mode] || null;
  }
  function setModeConfig(mode, presetId) {
    const cfgs = load(MODECFG_KEY, {}) || {};
    cfgs[mode] = presetId || null;
    save(MODECFG_KEY, cfgs);
  }
  function getModeStack(mode) {
    if (mode === 'map') return getStack();
    const pid = getModeConfig(mode);
    if (pid) {
      const all = BUILTIN_PRESETS.concat(getUserPresets());
      const p = all.find(x => x.id === pid);
      if (p) return p.stack;
    }
    return DEFAULT_STACK.slice();
  }
  function getPresetById(id) {
    const all = BUILTIN_PRESETS.concat(getUserPresets());
    return all.find(p => p.id === id) || null;
  }

  /* ============ MARKERS ============ */
  const MARKERS_KEY = 'aurelia.markers.v3';
  const markerSubs = [];
  const MARKER_COLORS = ['#1A1A18', '#B91C1C', '#1D4ED8', '#047857', '#7C3AED', '#C2410C'];
  function getMarkers() {
    return (load(MARKERS_KEY, []) || []).map(m => Object.assign({
      shape: 'square', color: '#1A1A18', note: '', image: null
    }, m));
  }
  function setMarkers(m) {
    save(MARKERS_KEY, m);
    markerSubs.forEach(fn => { try { fn(m); } catch (e) {} });
  }
  function markersSubscribe(fn) {
    markerSubs.push(fn);
    return () => { const i = markerSubs.indexOf(fn); if (i >= 0) markerSubs.splice(i, 1); };
  }
  function markersAdd(marker) {
    const m = getMarkers();
    if (!marker.id) marker.id = 'mk-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    marker.shape = marker.shape || 'square';
    marker.color = marker.color || '#1A1A18';
    marker.note = marker.note || '';
    marker.image = marker.image || null;
    m.push(marker);
    setMarkers(m);
    return marker;
  }
  function markersUpdate(id, patch) {
    const m = getMarkers();
    const idx = m.findIndex(x => x.id === id);
    if (idx < 0) return;
    m[idx] = Object.assign({}, m[idx], patch);
    setMarkers(m);
  }
  function markersRemove(id) { setMarkers(getMarkers().filter(x => x.id !== id)); }

  /* ============ LINES ============ */
  const LINES_KEY = 'aurelia.lines.v1';
  const lineSubs = [];
  function getLines() {
    return (load(LINES_KEY, []) || []).map(l => Object.assign({
      color: '#1A1A18', width: 2.5, pattern: 'solid',
      lineType: 'straight', snappedTo: {}, closed: false, name: ''
    }, l));
  }
  function setLines(l) {
    save(LINES_KEY, l);
    lineSubs.forEach(fn => { try { fn(l); } catch (e) {} });
  }
  function linesSubscribe(fn) {
    lineSubs.push(fn);
    return () => { const i = lineSubs.indexOf(fn); if (i >= 0) lineSubs.splice(i, 1); };
  }
  function linesAdd(line) {
    const l = getLines();
    if (!line.id) line.id = 'ln-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    line.color = line.color || '#1A1A18';
    line.width = line.width || 2.5;
    line.pattern = line.pattern || 'solid';
    line.lineType = line.lineType || 'straight';
    line.snappedTo = line.snappedTo || {};
    l.push(line);
    setLines(l);
    return line;
  }
  function linesUpdate(id, patch) {
    const l = getLines();
    const idx = l.findIndex(x => x.id === id);
    if (idx < 0) return;
    l[idx] = Object.assign({}, l[idx], patch);
    setLines(l);
  }
  function linesRemove(id) { setLines(getLines().filter(x => x.id !== id)); }

  /* ============ POLYGONS ============ */
  const POLYGONS_KEY = 'aurelia.polygons.v1';
  const polygonSubs = [];
  function getPolygons() {
    return (load(POLYGONS_KEY, []) || []).map(p => Object.assign({
      strokeColor: '#1A1A18', strokeWidth: 1.8, strokePattern: 'solid',
      fillColor: '#1A1A18', fillOpacity: 0.12,
      fusion: false, fusionA: '#1D4ED8', fusionB: '#C2410C',
      snappedTo: {}, name: ''
    }, p));
  }
  function setPolygons(p) {
    save(POLYGONS_KEY, p);
    polygonSubs.forEach(fn => { try { fn(p); } catch (e) {} });
  }
  function polygonsSubscribe(fn) {
    polygonSubs.push(fn);
    return () => { const i = polygonSubs.indexOf(fn); if (i >= 0) polygonSubs.splice(i, 1); };
  }
  function polygonsAdd(poly) {
    const p = getPolygons();
    if (!poly.id) poly.id = 'pg-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    poly.strokeColor = poly.strokeColor || '#1A1A18';
    poly.strokeWidth = poly.strokeWidth || 1.8;
    poly.strokePattern = poly.strokePattern || 'solid';
    poly.fillColor = poly.fillColor || '#1A1A18';
    poly.fillOpacity = poly.fillOpacity != null ? poly.fillOpacity : 0.12;
    poly.snappedTo = poly.snappedTo || {};
    p.push(poly);
    setPolygons(p);
    return poly;
  }
  function polygonsUpdate(id, patch) {
    const p = getPolygons();
    const idx = p.findIndex(x => x.id === id);
    if (idx < 0) return;
    p[idx] = Object.assign({}, p[idx], patch);
    setPolygons(p);
  }
  function polygonsRemove(id) { setPolygons(getPolygons().filter(x => x.id !== id)); }

  /* ============ REGION ============ */
  const REGION_KEY = 'aurelia.region.v1';
  const regionSubs = [];
  function getRegion() { return load(REGION_KEY, null); }
  function setRegion(r) {
    if (r === null) Storage.remove(REGION_KEY);
    else save(REGION_KEY, r);
    regionSubs.forEach(fn => { try { fn(r); } catch (e) {} });
  }
  function regionSubscribe(fn) {
    regionSubs.push(fn);
    return () => { const i = regionSubs.indexOf(fn); if (i >= 0) regionSubs.splice(i, 1); };
  }

  /* ============ SAVED MARKUPS ============ */
  const SAVED_MARKUPS_KEY = 'aurelia.savedMarkups.v1';
  function getSavedMarkups() { return load(SAVED_MARKUPS_KEY, []) || []; }
  function saveMarkupArtifact(artifact) {
    const list = getSavedMarkups();
    if (!artifact.id) artifact.id = 'sm-' + Date.now();
    artifact.createdAt = artifact.createdAt || new Date().toISOString();
    list.push(artifact);
    save(SAVED_MARKUPS_KEY, list);
    return artifact;
  }
  function deleteSavedMarkup(id) {
    save(SAVED_MARKUPS_KEY, getSavedMarkups().filter(x => x.id !== id));
  }
  function getSavedMarkup(id) { return getSavedMarkups().find(x => x.id === id) || null; }

  /* ============ SAVED SHEETS ============ */
  const SAVED_SHEETS_KEY = 'aurelia.savedSheets.v1';
  function getSavedSheets() { return load(SAVED_SHEETS_KEY, []) || []; }
  function saveSheetsArtifact(artifact) {
    const list = getSavedSheets();
    if (!artifact.id) artifact.id = 'ss-' + Date.now();
    artifact.createdAt = artifact.createdAt || new Date().toISOString();
    list.push(artifact);
    save(SAVED_SHEETS_KEY, list);
    return artifact;
  }
  function deleteSavedSheets(id) {
    save(SAVED_SHEETS_KEY, getSavedSheets().filter(x => x.id !== id));
  }
  function getSavedSheetsById(id) { return getSavedSheets().find(x => x.id === id) || null; }

  /* ============ MAP STATE ============ */
  const MAP_KEY = 'aurelia.mapstate.v3';
  function getMapState() {
    const s = load(MAP_KEY, null);
    if (s && Array.isArray(s.center) && typeof s.zoom === 'number') return s;
    return { center: [47.6, 15.0], zoom: 13 };
  }
  function saveMapState(center, zoom) {
    save(MAP_KEY, { center: [center.lat, center.lng], zoom });
  }

  /* ============ UI HELPERS ============ */
  const LOGO_MARK = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="22" height="22" rx="6" fill="#1A1A18"/>
    <path d="M8 17 L12 7 L16 17 M9.5 14 H14.5" stroke="#F4F2EC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  let toastTimer;
  function toast(msg, ms) {
    ms = ms || 2200;
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  function fmtCoord(lat, lng) {
    if (_settings.coordFormat === 'dms') {
      const f = (v, isLat) => {
        const dir = isLat ? (v >= 0 ? 'N' : 'S') : (v >= 0 ? 'E' : 'W');
        const abs = Math.abs(v), d = Math.floor(abs), mf = (abs - d) * 60, m = Math.floor(mf), s = ((mf - m) * 60).toFixed(1);
        return d + '°' + m + "'" + s + '"' + dir;
      };
      return f(lat, true) + ' · ' + f(lng, false);
    }
    const ns = lat >= 0 ? 'N' : 'S', ew = lng >= 0 ? 'E' : 'W';
    return Math.abs(lat).toFixed(4) + '° ' + ns + ' · ' + Math.abs(lng).toFixed(4) + '° ' + ew;
  }

  /* ============ MARKER ICON RENDERING ============ */
  function markerIcon(marker) {
    var shape = marker.shape || 'square';
    var color = marker.color || '#1A1A18';
    if (shape === 'pin') {
      var svg = '<svg width="24" height="32" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg">'
        + '<path d="M12 1 C5.4 1 0 6.4 0 13 C0 22 12 31 12 31 S24 22 24 13 C24 6.4 18.6 1 12 1 Z M12 17 A5 5 0 1 1 12 7 A5 5 0 0 1 12 17 Z" fill="' + color + '" stroke="#fff" stroke-width="1.5" fill-rule="evenodd"/>'
        + '</svg>';
      return L.divIcon({ className: '', html: '<div style="width:24px;height:32px">' + svg + '</div>', iconSize: [24, 32], iconAnchor: [12, 31] });
    }
    if (shape === 'dot') {
      return L.divIcon({ className: '', html: '<div class="mk-pin dot" style="background:' + color + ';box-shadow:0 0 0 1.5px ' + color + ',0 2px 6px rgba(0,0,0,.3)"></div>', iconSize: [0, 0], iconAnchor: [0, 0] });
    }
    if (shape === 'triangle') {
      return L.divIcon({ className: '', html: '<div class="mk-pin triangle" style="border-bottom-color:' + color + '"></div>', iconSize: [0, 0], iconAnchor: [0, 0] });
    }
    if (shape === 'photo') {
      return L.divIcon({ className: '', html: '<div class="mk-pin photo" style="background:' + color + ';box-shadow:0 0 0 1.5px ' + color + ',0 2px 6px rgba(0,0,0,.3)">▣</div>', iconSize: [0, 0], iconAnchor: [0, 0] });
    }
    return L.divIcon({ className: '', html: '<div class="mk-pin square" style="background:' + color + ';box-shadow:0 0 0 1.5px ' + color + ',0 2px 6px rgba(0,0,0,.3)"></div>', iconSize: [0, 0], iconAnchor: [0, 0] });
  }

  /* ============ SEARCH ============ */
  let searchAbort;
  function searchPlaces(q) {
    return new Promise((resolve, reject) => {
      if (searchAbort) searchAbort.abort();
      searchAbort = new AbortController();
      const url = 'https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(q) + '&limit=6&addressdetails=1';
      fetch(url, { signal: searchAbort.signal, headers: { Accept: 'application/json' } })
        .then(r => r.json()).then(resolve)
        .catch(err => { if (err.name !== 'AbortError') reject(err); });
    });
  }
  function bindSearch(inputEl, resultsEl, onSelect) {
    let t;
    inputEl.addEventListener('input', () => {
      clearTimeout(t);
      const q = inputEl.value.trim();
      if (q.length < 2) { resultsEl.innerHTML = ''; resultsEl.classList.remove('open'); return; }
      t = setTimeout(() => {
        searchPlaces(q).then(results => {
          if (!results.length) { resultsEl.innerHTML = '<div class="search-empty">No results</div>'; resultsEl.classList.add('open'); return; }
          resultsEl.innerHTML = results.map(r => {
            const name = r.display_name.split(',').slice(0, 3).join(', ');
            const safe = r.display_name.replace(/"/g, '&quot;');
            return `<button class="search-result" data-lat="${r.lat}" data-lng="${r.lon}" data-name="${safe}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 21s-7-6.5-7-11a7 7 0 1114 0c0 4.5-7 11-7 11z" stroke="currentColor" stroke-width="1.8"/>
                <circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.8"/>
              </svg><span>${name}</span></button>`;
          }).join('');
          resultsEl.classList.add('open');
          resultsEl.querySelectorAll('.search-result').forEach(btn => {
            btn.onclick = () => {
              resultsEl.classList.remove('open');
              inputEl.value = btn.dataset.name.split(',')[0];
              onSelect({ lat: +btn.dataset.lat, lng: +btn.dataset.lng, name: btn.dataset.name });
            };
          });
        }).catch(() => {});
      }, 500);
    });
    document.addEventListener('click', e => {
      if (!inputEl.contains(e.target) && !resultsEl.contains(e.target)) resultsEl.classList.remove('open');
    });
  }

  /* ============ TOPBAR ============ */
  function mountTopbar(opts) {
    opts = opts || {};
    const el = document.getElementById('topbar');
    if (!el) return null;
    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-left">
          <a class="logo" href="index.html">
            <img class="logo-img" src="logo.png" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex'">
            <span class="logo-mark" style="display:none">${LOGO_MARK}</span>
            <div class="logo-text">
              <span class="logo-name">Aurelia</span>
              <span class="logo-sub">Map Studio</span>
            </div>
          </a>
        </div>
        <div class="topbar-center">
          ${opts.search ? `
          <div class="search">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <input class="search-input" id="topbarSearch" placeholder="Search places or coordinates…" autocomplete="off">
            <div class="search-results" id="topbarSearchResults"></div>
          </div>` : ''}
        </div>
        <div class="topbar-right">
          <button class="icon-btn" id="openSettingsBtn" title="Settings">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" stroke-width="1.7"/></svg>
          </button>
        </div>
      </header>`;
    el.querySelector('#openSettingsBtn').onclick = () => openSettings(() => {
      if (typeof window.__aureliaOnSettingsChange === 'function') window.__aureliaOnSettingsChange();
    });
    return el.querySelector('.topbar');
  }

  /* ============ SIDEBAR (with Library tab) ============ */
  function mountSidebar(mode, panelHtml) {
    const el = document.getElementById('sidebar');
    if (!el) return null;
    const modes = [
      { id: 'map', label: 'Map', href: 'map.html', icon: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="1.7"/>' },
      { id: 'print', label: 'Print', href: 'print.html', icon: '<path d="M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-4a2 2 0 012-2h16a2 2 0 012 2v4a2 2 0 01-2 2h-2M6 14h12v7H6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' },
      { id: 'markup', label: 'Markup', href: 'markup.html', icon: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' },
      { id: 'library', label: 'Library', href: 'library.html', icon: '<rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M3 9h18M9 3v18" stroke="currentColor" stroke-width="1.7"/>' }
    ];
    el.innerHTML = `
      <div class="sidebar-top">
        <div class="sidebar-top-row">
          <span class="sidebar-brand">Aurelia</span>
          <button class="sidebar-collapse" id="sidebarCollapse" title="Collapse">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <nav class="mode-tabs">
          ${modes.map(m => '<a class="mode-tab' + (m.id === mode ? ' on' : '') + '" href="' + m.href + '">'
            + '<svg viewBox="0 0 24 24" fill="none">' + m.icon + '</svg>'
            + '<span>' + m.label + '</span></a>').join('')}
        </nav>
      </div>
      <div class="sidebar-scroll" id="sidebarScroll">${panelHtml}</div>`;
    el.querySelector('#sidebarCollapse').onclick = () => el.classList.toggle('collapsed');
    return el.querySelector('#sidebarScroll');
  }

  /* ============ BIND STACK TO MAP (with optional stack override) ============ */
  function bindStackToMap(map, attributionBarId, stackOverride) {
    const layers = new Map();
    function apply(stack) {
      const ids = new Set(stack.map(e => e.id));
      for (const [id, layer] of Array.from(layers.entries())) {
        if (!ids.has(id)) { map.removeLayer(layer); layers.delete(id); }
      }
      stack.forEach((entry, idx) => {
        let layer = layers.get(entry.id);
        if (!layer) {
          const item = getCatalogItem(entry.id);
          if (!item) return;
          const opts = {
            maxZoom: item.maxZoom || 22,
            maxNativeZoom: item.maxNativeZoom || item.maxZoom || 19,
            attribution: ''
          };
          if (item.subdomains) opts.subdomains = item.subdomains;
          layer = L.tileLayer(item.url, opts);
          layer.addTo(map);
          layers.set(entry.id, layer);
        }
        if (entry.visible) { if (!map.hasLayer(layer)) layer.addTo(map); }
        else { if (map.hasLayer(layer)) map.removeLayer(layer); }
        layer.setOpacity(entry.opacity);
        const container = layer.getContainer && layer.getContainer();
        if (container) {
          container.style.position = 'relative';
          container.style.zIndex = 210 + idx * 10;
          container.style.mixBlendMode = entry.blend === 'normal' ? '' : entry.blend;
        }
      });
      if (attributionBarId) {
        const bar = document.getElementById(attributionBarId);
        if (bar) {
          const seen = new Set(), parts = [];
          stack.forEach(entry => {
            if (!entry.visible) return;
            const item = getCatalogItem(entry.id);
            if (item && item.attribution) {
              const a = item.attribution.trim();
              if (!seen.has(a)) { seen.add(a); parts.push(a); }
            }
          });
          bar.innerHTML = parts.join(' &middot; ');
          bar.style.display = parts.length ? 'block' : 'none';
        }
      }
    }
    if (!stackOverride) {
      stackSubscribe(apply);
      apply(getStack());
    } else {
      apply(stackOverride);
    }
    return { getLayer: (id) => layers.get(id) || null, apply: apply };
  }

  /* ============ BIND MARKERS (with drag support) ============ */
  function bindMarkersToMap(map, opts) {
    opts = opts || {};
    const markersMap = new Map();
    function apply(markers) {
      const ids = new Set(markers.map(m => m.id));
      for (const [id, rec] of Array.from(markersMap.entries())) {
        if (!ids.has(id)) { map.removeLayer(rec.layer); markersMap.delete(id); }
      }
      markers.forEach(m => {
        if (markersMap.has(m.id)) {
          const rec = markersMap.get(m.id);
          rec.layer.setLatLng([m.lat, m.lng]);
          rec.layer.setIcon(markerIcon(m));
        } else {
          const lm = L.marker([m.lat, m.lng], {
            icon: markerIcon(m),
            draggable: opts.draggable !== false
          });
          if (opts.onClick) lm.on('click', () => opts.onClick(m));
          if (opts.onDragEnd) {
            lm.on('dragend', (e) => {
              const ll = e.target.getLatLng();
              opts.onDragEnd(m, { lat: ll.lat, lng: ll.lng });
            });
          }
          lm.addTo(map);
          markersMap.set(m.id, { layer: lm, marker: m });
        }
      });
    }
    markersSubscribe(apply);
    apply(getMarkers());
    return { all: () => markersMap };
  }

  /* ============ BIND LINES (styles, spline, construction) ============ */
  function patternDashArray(pattern) {
    switch (pattern) {
      case 'dotted': return '2 5';
      case 'dashed': return '8 6';
      case 'dashdot': return '10 4 2 4';
      default: return null;
    }
  }
  function catmullRom(pts, samples) {
    if (pts.length < 3) return pts;
    var result = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < samples; j++) {
        var t = j / samples, t2 = t * t, t3 = t2 * t;
        var lat = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2*p0[0] - 5*p1[0] + 4*p2[0] - p3[0]) * t2 + (-p0[0] + 3*p1[0] - 3*p2[0] + p3[0]) * t3);
        var lng = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2*p0[1] - 5*p1[1] + 4*p2[1] - p3[1]) * t2 + (-p0[1] + 3*p1[1] - 3*p2[1] + p3[1]) * t3);
        result.push([lat, lng]);
      }
    }
    result.push(pts[pts.length - 1]);
    return result;
  }
  function bindLinesToMap(map, opts) {
    opts = opts || {};
    const linesMap = new Map();
    function apply(lines) {
      const ids = new Set(lines.map(l => l.id));
      for (const [id, layer] of Array.from(linesMap.entries())) {
        if (!ids.has(id)) { map.removeLayer(layer); linesMap.delete(id); }
      }
      lines.forEach(l => {
        if (linesMap.has(l.id)) map.removeLayer(linesMap.get(l.id));
        var displayPts;
        if (l.lineType === 'spline') displayPts = catmullRom(l.coords, 12);
        else displayPts = l.coords;
        if (l.closed && displayPts.length > 1) displayPts = displayPts.concat([displayPts[0]]);

        var isConstruction = l.lineType === 'construction';
        var dash = patternDashArray(isConstruction ? 'dotted' : l.pattern);
        var opts_line = {
          color: isConstruction ? '#888' : (l.color || '#1A1A18'),
          weight: isConstruction ? 1 : (l.width || 2.5),
          opacity: isConstruction ? 0.55 : 0.95,
          interactive: opts.interactive !== false && !isConstruction
        };
        if (dash) opts_line.dashArray = dash;

        var layer;
        if (l.closed && displayPts.length > 3) {
          layer = L.polygon(displayPts, opts_line);
        } else {
          layer = L.polyline(displayPts, opts_line);
        }
        if (opts.onClick) layer.on('click', () => opts.onClick(l));
        layer.addTo(map);
        linesMap.set(l.id, layer);
      });
    }
    linesSubscribe(apply);
    apply(getLines());
    return { all: () => linesMap };
  }

  /* ============ BIND POLYGONS (with fusion gradient) ============ */
  function applyFusionGradient(layer, colorA, colorB) {
    var path = layer._path;
    if (!path) return false;
    var svg = path.ownerSVGElement;
    if (!svg) return false;
    var id = 'fusion-' + layer._leaflet_id;
    var defs = svg.querySelector('defs');
    if (!defs) {
      defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      svg.insertBefore(defs, svg.firstChild);
    }
    var old = svg.querySelector('#' + id);
    if (old) old.parentNode.removeChild(old);
    var grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    grad.setAttribute('id', id);
    grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%'); grad.setAttribute('y2', '100%');
    var s1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', colorA);
    var s2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', colorB);
    grad.appendChild(s1); grad.appendChild(s2);
    defs.appendChild(grad);
    path.setAttribute('fill', 'url(#' + id + ')');
    path.setAttribute('fill-opacity', '0.85');
    return true;
  }
  function bindPolygonsToMap(map, opts) {
    opts = opts || {};
    const polyMap = new Map();
    function apply(polys) {
      const ids = new Set(polys.map(p => p.id));
      for (const [id, layer] of Array.from(polyMap.entries())) {
        if (!ids.has(id)) { map.removeLayer(layer); polyMap.delete(id); }
      }
      polys.forEach(p => {
        if (polyMap.has(p.id)) map.removeLayer(polyMap.get(p.id));
        var dash = patternDashArray(p.strokePattern);
        var opts_poly = {
          color: p.strokeColor || '#1A1A18',
          weight: p.strokeWidth || 1.8,
          opacity: 0.95,
          fillColor: p.fillColor || '#1A1A18',
          fillOpacity: p.fusion ? 0.85 : (p.fillOpacity != null ? p.fillOpacity : 0.12),
          interactive: opts.interactive !== false
        };
        if (dash) opts_poly.dashArray = dash;
        var layer = L.polygon(p.coords, opts_poly);
        if (opts.onClick) layer.on('click', () => opts.onClick(p));
        layer.addTo(map);
        polyMap.set(p.id, layer);

        if (p.fusion) {
          requestAnimationFrame(function () {
            applyFusionGradient(layer, p.fusionA || '#1D4ED8', p.fusionB || '#C2410C');
          });
        }
      });
    }
    polygonsSubscribe(apply);
    apply(getPolygons());
    return { all: () => polyMap };
  }

  /* ============ BIND REGION (with maxBounds + shaded outside) ============ */
  function bindRegionToMap(map, opts) {
    opts = opts || {};
    let rect = null, shade = null;
    function apply(region) {
      if (rect) { map.removeLayer(rect); rect = null; }
      if (shade) { map.removeLayer(shade); shade = null; }
      if (opts.lockMap) map.setMaxBounds(null);
      if (region && region.bounds) {
        var b = L.latLngBounds(
          [region.bounds[0][0], region.bounds[0][1]],
          [region.bounds[1][0], region.bounds[1][1]]
        );
        rect = L.rectangle(b, {
          color: opts.color || '#1A1A18',
          weight: 1.5, fillColor: opts.color || '#1A1A18',
          fillOpacity: 0.02, dashArray: '6 4', interactive: false
        }).addTo(map);
        if (opts.shadeOutside) {
          /* inverse polygon — outer world, inner hole */
          var sw = b.getSouthWest(), ne = b.getNorthEast();
          var outer = [[85, -180], [85, 180], [-85, 180], [-85, -180]];
          var inner = [[ne.lat, sw.lng], [ne.lat, ne.lng], [sw.lat, ne.lng], [sw.lat, sw.lng]];
          shade = L.polygon([outer, inner], {
            color: 'transparent', weight: 0,
            fillColor: opts.shadeColor || '#000000',
            fillOpacity: 0.32,
            interactive: false
          }).addTo(map);
        }
        if (opts.lockMap) {
          var pad = 0.02;
          var padded = L.latLngBounds(
            [b.getSouth() - pad, b.getWest() - pad],
            [b.getNorth() + pad, b.getEast() + pad]
          );
          map.setMaxBounds(padded);
        }
      }
    }
    regionSubscribe(apply);
    apply(getRegion());
    return { refresh: () => apply(getRegion()) };
  }

  /* ============ MARKER DIALOG ============ */
  function openMarkerDialog(marker, opts) {
    opts = opts || {};
    var m = Object.assign({ shape: 'square', color: '#1A1A18', note: '' }, marker);
    var modal = document.createElement('div');
    modal.className = 'modal open';
    modal.innerHTML = '<div class="modal-card"><div class="modal-head"><h2>' + (opts.isNew ? 'New marker' : 'Edit marker') + '</h2>'
      + '<button class="icon-btn" data-close><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>'
      + '<div class="modal-body">'
      + '<div class="form-field"><label>Name</label><input id="mdName" value="' + (m.name || '').replace(/"/g, '&quot;') + '"></div>'
      + '<div class="form-row">'
      + '<div class="form-field"><label>Shape</label><select id="mdShape">'
      + '<option value="square"' + (m.shape === 'square' ? ' selected' : '') + '>Square</option>'
      + '<option value="dot"' + (m.shape === 'dot' ? ' selected' : '') + '>Dot</option>'
      + '<option value="pin"' + (m.shape === 'pin' ? ' selected' : '') + '>Pin</option>'
      + '<option value="triangle"' + (m.shape === 'triangle' ? ' selected' : '') + '>Triangle</option>'
      + '<option value="photo"' + (m.shape === 'photo' ? ' selected' : '') + '>Photo</option>'
      + '</select></div>'
      + '<div class="form-field"><label>Latitude</label><input id="mdLat" type="number" step="0.0001" value="' + (m.lat || 0).toFixed(5) + '"></div>'
      + '<div class="form-field"><label>Longitude</label><input id="mdLng" type="number" step="0.0001" value="' + (m.lng || 0).toFixed(5) + '"></div>'
      + '</div>'
      + '<div class="form-field"><label>Color</label><div class="mk-color-row" id="mdColorRow">'
      + MARKER_COLORS.map(c => '<button data-c="' + c + '" style="background:' + c + '"' + (m.color === c ? ' class="on"' : '') + '></button>').join('')
      + '</div></div>'
      + '<div class="form-field"><label>Note</label><textarea id="mdNote">' + (m.note || '') + '</textarea></div>'
      + '</div>'
      + '<div class="modal-foot">'
      + (opts.onDelete ? '<button class="btn" id="mdDel" style="color:var(--ink-3)">Delete</button>' : '')
      + '<button class="btn" data-close>Cancel</button>'
      + '<button class="btn btn-primary" id="mdSave">Save</button>'
      + '</div></div>';
    document.body.appendChild(modal);

    var chosenColor = m.color;
    var close = () => modal.remove();
    modal.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
    modal.onclick = e => { if (e.target === modal) close(); };

    modal.querySelectorAll('#mdColorRow button').forEach(b => {
      b.onclick = () => {
        chosenColor = b.dataset.c;
        modal.querySelectorAll('#mdColorRow button').forEach(x => x.classList.toggle('on', x === b));
      };
    });

    modal.querySelector('#mdSave').onclick = () => {
      var updated = {
        name: modal.querySelector('#mdName').value,
        shape: modal.querySelector('#mdShape').value,
        color: chosenColor,
        note: modal.querySelector('#mdNote').value,
        lat: parseFloat(modal.querySelector('#mdLat').value),
        lng: parseFloat(modal.querySelector('#mdLng').value)
      };
      if (isNaN(updated.lat) || isNaN(updated.lng)) { toast('Invalid coordinates'); return; }
      close();
      if (opts.onSave) opts.onSave(updated);
    };
    var delBtn = modal.querySelector('#mdDel');
    if (delBtn) delBtn.onclick = () => {
      if (!confirm('Delete this marker?')) return;
      close();
      if (opts.onDelete) opts.onDelete();
    };
  }

  /* ============ SETTINGS MODAL ============ */
  function openSettings(onChange) {
    const s = _settings;
    const m = document.createElement('div');
    m.className = 'modal open';
    m.innerHTML = `
      <div class="modal-card">
        <div class="modal-head"><h2>Settings</h2>
          <button class="icon-btn" data-close><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        </div>
        <div class="modal-body">
          <div class="setting"><div class="setting-row"><div class="setting-info">
            <div class="setting-label">Theme</div>
            <div class="setting-hint">Interface colors.</div>
          </div>
            <div class="seg" data-setting="theme" style="width:150px"><button data-v="light" class="${s.theme === 'light' ? 'on' : ''}">Light</button><button data-v="dark" class="${s.theme === 'dark' ? 'on' : ''}">Dark</button></div>
          </div></div>
          <div class="setting"><div class="setting-row"><div class="setting-info">
            <div class="setting-label">Units</div>
            <div class="setting-hint">Distance and scale.</div>
          </div>
            <div class="seg" data-setting="units" style="width:180px"><button data-v="metric" class="${s.units === 'metric' ? 'on' : ''}">Metric</button><button data-v="imperial" class="${s.units === 'imperial' ? 'on' : ''}">Imperial</button></div>
          </div></div>
          <div class="setting"><div class="setting-row"><div class="setting-info">
            <div class="setting-label">Coordinates</div>
            <div class="setting-hint">Display format.</div>
          </div>
            <div class="seg" data-setting="coordFormat" style="width:180px"><button data-v="dd" class="${s.coordFormat === 'dd' ? 'on' : ''}">Decimal</button><button data-v="dms" class="${s.coordFormat === 'dms' ? 'on' : ''}">DMS</button></div>
          </div></div>
          <div class="setting"><div class="setting-label">Layer groups</div><div class="setting-hint">Which groups appear in the catalog.</div>
            ${Object.entries(CATALOG).map(([k, g]) => `<label class="catalog-toggle"><input type="checkbox" data-group="${k}" ${s.enabledGroups[k] ? 'checked' : ''}><span>${g.name}</span><span style="color:var(--ink-3);font-size:11px;margin-left:auto">${g.items.length}</span></label>`).join('')}
          </div>
        </div>
        <div class="modal-foot"><button class="btn" id="settingsReset">Reset</button><button class="btn btn-primary" id="settingsDone">Done</button></div>
      </div>`;
    document.body.appendChild(m);
    const close = () => m.remove();
    m.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
    m.querySelector('#settingsDone').onclick = close;
    m.onclick = e => { if (e.target === m) close(); };
    m.querySelectorAll('.seg[data-setting]').forEach(sw => {
      const key = sw.dataset.setting;
      sw.querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          _settings[key] = btn.dataset.v;
          sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === btn));
          saveSettings(); if (onChange) onChange();
        };
      });
    });
    m.querySelectorAll('input[data-group]').forEach(cb => {
      cb.onchange = () => { _settings.enabledGroups[cb.dataset.group] = cb.checked; saveSettings(); if (onChange) onChange(); };
    });
    m.querySelector('#settingsReset').onclick = () => {
      _settings = Object.assign({}, DEFAULT_SETTINGS, { enabledGroups: Object.assign({}, DEFAULT_SETTINGS.enabledGroups) });
      saveSettings(); if (onChange) onChange(); m.remove(); toast('Settings reset');
    };
  }

  /* ============ BOOT ============ */
  applySettings();
  function boot(opts) {
    mountTopbar({ search: opts.search });
    const scrollEl = mountSidebar(opts.mode, opts.panelHtml || '');
    window.__aureliaOnSettingsChange = opts.onSettingsChange || null;
    return scrollEl;
  }

  return {
    Storage, boot, mountTopbar, mountSidebar, openSettings, openMarkerDialog, toast, bindSearch, searchPlaces, fmtCoord,
    LOGO_MARK, CATALOG, getCatalogItem, MARKER_COLORS, markerIcon,
    getSettings, saveSettings, applySettings,
    getStack, setStack, stackSubscribe, stackAdd, stackRemove, stackUpdate, stackReorder,
    getMarkers, setMarkers, markersSubscribe, markersAdd, markersUpdate, markersRemove,
    getLines, setLines, linesSubscribe, linesAdd, linesUpdate, linesRemove,
    getPolygons, setPolygons, polygonsSubscribe, polygonsAdd, polygonsUpdate, polygonsRemove,
    getRegion, setRegion, regionSubscribe,
    BUILTIN_PRESETS, getUserPresets, saveUserPreset, deleteUserPreset, getPresetById,
    getModeConfig, setModeConfig, getModeStack,
    getSavedMarkups, saveMarkupArtifact, deleteSavedMarkup, getSavedMarkup,
    getSavedSheets, saveSheetsArtifact, deleteSavedSheets, getSavedSheetsById,
    getMapState, saveMapState,
    bindStackToMap, bindMarkersToMap, bindLinesToMap, bindPolygonsToMap, bindRegionToMap,
    catmullRom, patternDashArray,
    load, save
  };
})();
