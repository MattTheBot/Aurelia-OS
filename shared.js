/* ============================================================
   AURELIA — shared state, chrome, catalog (v0.5)
   ============================================================ */

window.Aurelia = (function () {
  /* ---------- storage ---------- */
  const V = 'aurelia.v5.';

  function load(key, fallback) {
    try { const raw = localStorage.getItem(V + key); if (raw) return JSON.parse(raw); } catch (e) {}
    return fallback;
  }
  function save(key, val) {
    try { localStorage.setItem(V + key, JSON.stringify(val)); } catch (e) {}
  }
  function remove(key) { try { localStorage.removeItem(V + key); } catch (e) {} }
  function allKeys() {
    try { return Object.keys(localStorage).filter(k => k.indexOf(V) === 0); } catch (e) { return []; }
  }
  function clearAll() { allKeys().forEach(k => { try { localStorage.removeItem(k); } catch(e){} }); }

  /* wipe legacy (once) */
  function wipeLegacyOnce() {
    try {
      if (localStorage.getItem(V + 'boot') === '1') return;
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf('aurelia.') === 0 && k.indexOf(V) !== 0) localStorage.removeItem(k);
      });
      localStorage.setItem(V + 'boot', '1');
    } catch (e) {}
  }
  wipeLegacyOnce();

  /* ============ SETTINGS ============ */
  const DEFAULT_SETTINGS = {
    theme: 'light',
    units: 'metric',
    coordFormat: 'dd',
    enabledGroups: { standard: true, terrain: true, satellite: true, dark: true, overlays: true }
  };
  let _settings = Object.assign({}, DEFAULT_SETTINGS, load('settings', {}));
  _settings.enabledGroups = Object.assign({}, DEFAULT_SETTINGS.enabledGroups, _settings.enabledGroups || {});

  function getSettings() { return _settings; }
  function saveSettings() { save('settings', _settings); applySettings(); }
  function applySettings() {
    document.documentElement.setAttribute('data-theme', _settings.theme || 'light');
  }

  /* ============ ICONS ============ */
  const ICONS = {
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 017-2.5"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 01-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>',
    rotateHandle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M15 5l4 4-10 10H5v-4z"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M9 7L4 12l5 5"/><path d="M20 12a6 6 0 00-6-6H4"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M15 7l5 5-5 5"/><path d="M4 12a6 6 0 016-6h10"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M6 6l12 12M18 6l-12 12"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="M9 6l6 6-6 6"/></svg>'
  };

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
  Object.entries(CATALOG).forEach(function (pair) {
    var groupKey = pair[0], g = pair[1];
    g.items.forEach(function (i) { ALL_ITEMS.push(Object.assign({}, i, { group: groupKey })); });
  });
  function getCatalogItem(id) { return ALL_ITEMS.find(function (i) { return i.id === id; }) || null; }

  /* ============ MAP STACK ============ */
  const DEFAULT_STACK = [
    { id: 'light-base', visible: true, opacity: 1,    blend: 'normal' },
    { id: 'relief',     visible: true, opacity: 0.55, blend: 'multiply' },
    { id: 'light-ref',  visible: true, opacity: 1,    blend: 'normal' }
  ];
  const stackSubs = [];

  function getStack() {
    var s = load('map.stack', null);
    return Array.isArray(s) ? s : DEFAULT_STACK.slice();
  }
  function setStack(s) {
    save('map.stack', s);
    stackSubs.forEach(function (fn) { try { fn(s); } catch (e) {} });
  }
  function stackSubscribe(fn) {
    stackSubs.push(fn);
    return function () { var i = stackSubs.indexOf(fn); if (i >= 0) stackSubs.splice(i, 1); };
  }
  function stackAdd(id) {
    if (!getCatalogItem(id)) return;
    var s = getStack();
    if (s.some(function (e) { return e.id === id; })) return;
    s.push({ id: id, visible: true, opacity: 1, blend: 'normal' });
    setStack(s);
  }
  function stackRemove(id) { setStack(getStack().filter(function (e) { return e.id !== id; })); }
  function stackUpdate(id, patch, opts) {
    opts = opts || {};
    var s = getStack();
    var idx = s.findIndex(function (e) { return e.id === id; });
    if (idx < 0) return;
    s[idx] = Object.assign({}, s[idx], patch);
    if (!opts.noSave) save('map.stack', s);
    if (!opts.silent) stackSubs.forEach(function (fn) { try { fn(s); } catch (e) {} });
  }
  function stackReorder(order) {
    var s = getStack();
    var map = {};
    s.forEach(function (e) { map[e.id] = e; });
    setStack(order.map(function (id) { return map[id]; }).filter(Boolean));
  }

  /* ============ PRESETS ============ */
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
  function getUserPresets() { return load('presets', []) || []; }
  function saveUserPreset(preset) {
    var list = getUserPresets();
    list.push(preset);
    save('presets', list);
  }
  function deleteUserPreset(id) {
    save('presets', getUserPresets().filter(function (p) { return p.id !== id; }));
  }
  function getPresetById(id) {
    var all = BUILTIN_PRESETS.concat(getUserPresets());
    return all.find(function (p) { return p.id === id; }) || null;
  }

  /* ============ MODE CONFIGS ============ */
  function getModeConfig(mode) {
    var cfgs = load('modeConfigs', {}) || {};
    return cfgs[mode] || null;
  }
  function setModeConfig(mode, presetId) {
    var cfgs = load('modeConfigs', {}) || {};
    cfgs[mode] = presetId || null;
    save('modeConfigs', cfgs);
  }
  function getModeStack(mode) {
    if (mode === 'map') return getStack();
    var pid = getModeConfig(mode);
    if (pid) {
      var p = getPresetById(pid);
      if (p) return p.stack;
    }
    return DEFAULT_STACK.slice();
  }

  /* ============ MARKUP DATA (markup-only) ============ */
  const MARKER_COLORS = ['#1A1A18', '#B91C1C', '#1D4ED8', '#047857', '#7C3AED', '#C2410C'];

  /* markers */
  const markerSubs = [];
  function getMarkers() {
    return (load('markup.markers', []) || []).map(function (m) {
      return Object.assign({ shape: 'square', color: '#1A1A18', note: '', image: null }, m);
    });
  }
  function setMarkers(m) {
    save('markup.markers', m);
    markerSubs.forEach(function (fn) { try { fn(m); } catch (e) {} });
  }
  function markersSubscribe(fn) {
    markerSubs.push(fn);
    return function () { var i = markerSubs.indexOf(fn); if (i >= 0) markerSubs.splice(i, 1); };
  }
  function markersAdd(marker) {
    var m = getMarkers();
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
    var m = getMarkers();
    var idx = m.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return;
    m[idx] = Object.assign({}, m[idx], patch);
    setMarkers(m);
  }
  function markersRemove(id) {
    setMarkers(getMarkers().filter(function (x) { return x.id !== id; }));
  }

  /* lines */
  const lineSubs = [];
  function getLines() {
    return (load('markup.lines', []) || []).map(function (l) {
      return Object.assign({
        color: '#1A1A18', width: 2.5, pattern: 'solid',
        lineType: 'line', snappedTo: {}, joinedTo: {}, closed: false, name: ''
      }, l);
    });
  }
  function setLines(l) {
    save('markup.lines', l);
    lineSubs.forEach(function (fn) { try { fn(l); } catch (e) {} });
  }
  function linesSubscribe(fn) {
    lineSubs.push(fn);
    return function () { var i = lineSubs.indexOf(fn); if (i >= 0) lineSubs.splice(i, 1); };
  }
  function linesAdd(line) {
    var l = getLines();
    if (!line.id) line.id = 'ln-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    line.color = line.color || '#1A1A18';
    line.width = line.width || 2.5;
    line.pattern = line.pattern || 'solid';
    line.lineType = line.lineType || 'line';
    line.snappedTo = line.snappedTo || {};
    line.joinedTo = line.joinedTo || {};
    l.push(line);
    setLines(l);
    return line;
  }
  function linesUpdate(id, patch) {
    var l = getLines();
    var idx = l.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return;
    l[idx] = Object.assign({}, l[idx], patch);
    setLines(l);
  }
  function linesRemove(id) {
    setLines(getLines().filter(function (x) { return x.id !== id; }));
  }

  /* polygons */
  const polygonSubs = [];
  function getPolygons() {
    return (load('markup.polygons', []) || []).map(function (p) {
      return Object.assign({
        strokeColor: '#1A1A18', strokeWidth: 1.8, strokePattern: 'solid',
        fillColor: '#1A1A18', fillOpacity: 0.12, snappedTo: {}, name: ''
      }, p);
    });
  }
  function setPolygons(p) {
    save('markup.polygons', p);
    polygonSubs.forEach(function (fn) { try { fn(p); } catch (e) {} });
  }
  function polygonsSubscribe(fn) {
    polygonSubs.push(fn);
    return function () { var i = polygonSubs.indexOf(fn); if (i >= 0) polygonSubs.splice(i, 1); };
  }
  function polygonsAdd(poly) {
    var p = getPolygons();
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
    var p = getPolygons();
    var idx = p.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return;
    p[idx] = Object.assign({}, p[idx], patch);
    setPolygons(p);
  }
  function polygonsRemove(id) {
    setPolygons(getPolygons().filter(function (x) { return x.id !== id; }));
  }

  /* region */
  const regionSubs = [];
  function getRegion() { return load('markup.region', null); }
  function setRegion(r) {
    if (r === null) remove('markup.region');
    else save('markup.region', r);
    regionSubs.forEach(function (fn) { try { fn(r); } catch (e) {} });
  }
  function regionSubscribe(fn) {
    regionSubs.push(fn);
    return function () { var i = regionSubs.indexOf(fn); if (i >= 0) regionSubs.splice(i, 1); };
  }

  /* ============ LIBRARY ============ */
  function getSavedMarkups() { return load('savedMarkups', []) || []; }
  function saveMarkupArtifact(artifact) {
    var list = getSavedMarkups();
    if (!artifact.id) artifact.id = 'sm-' + Date.now();
    artifact.createdAt = artifact.createdAt || new Date().toISOString();
    if (artifact.folderId === undefined) artifact.folderId = null;
    list.push(artifact);
    save('savedMarkups', list);
    return artifact;
  }
  function updateSavedMarkup(id, patch) {
    var list = getSavedMarkups();
    var idx = list.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return;
    list[idx] = Object.assign({}, list[idx], patch);
    save('savedMarkups', list);
  }
  function deleteSavedMarkup(id) {
    save('savedMarkups', getSavedMarkups().filter(function (x) { return x.id !== id; }));
  }
  function getSavedMarkup(id) {
    return getSavedMarkups().find(function (x) { return x.id === id; }) || null;
  }

  function getSavedSheets() { return load('savedSheets', []) || []; }
  function saveSheetsArtifact(artifact) {
    var list = getSavedSheets();
    if (!artifact.id) artifact.id = 'ss-' + Date.now();
    artifact.createdAt = artifact.createdAt || new Date().toISOString();
    if (artifact.folderId === undefined) artifact.folderId = null;
    list.push(artifact);
    save('savedSheets', list);
    return artifact;
  }
  function updateSavedSheets(id, patch) {
    var list = getSavedSheets();
    var idx = list.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return;
    list[idx] = Object.assign({}, list[idx], patch);
    save('savedSheets', list);
  }
  function deleteSavedSheets(id) {
    save('savedSheets', getSavedSheets().filter(function (x) { return x.id !== id; }));
  }
  function getSavedSheetsById(id) {
    return getSavedSheets().find(function (x) { return x.id === id; }) || null;
  }

  /* folders */
  function getFolders() {
    return load('folders', { markups: [], sheets: [] }) || { markups: [], sheets: [] };
  }
  function saveFolders(f) { save('folders', f); }
  function createFolder(bucket, name) {
    var f = getFolders();
    if (!f[bucket]) f[bucket] = [];
    var folder = { id: 'f-' + Date.now() + '-' + Math.floor(Math.random() * 1000), name: name };
    f[bucket].push(folder);
    saveFolders(f);
    return folder;
  }
  function deleteFolder(bucket, folderId) {
    var f = getFolders();
    if (!f[bucket]) return;
    f[bucket] = f[bucket].filter(function (x) { return x.id !== folderId; });
    saveFolders(f);
    /* unfile items */
    if (bucket === 'markups') {
      getSavedMarkups().forEach(function (m) {
        if (m.folderId === folderId) updateSavedMarkup(m.id, { folderId: null });
      });
    } else if (bucket === 'sheets') {
      getSavedSheets().forEach(function (s) {
        if (s.folderId === folderId) updateSavedSheets(s.id, { folderId: null });
      });
    }
  }

  /* ============ MAP STATE ============ */
  function getMapState() {
    var s = load('mapstate', null);
    if (s && Array.isArray(s.center) && typeof s.zoom === 'number') return s;
    return { center: [47.6, 15.0], zoom: 13 };
  }
  function saveMapState(center, zoom) {
    save('mapstate', { center: [center.lat, center.lng], zoom: zoom });
  }

  /* ============ UI ============ */
  const LOGO_MARK = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="22" height="22" rx="6" fill="#1A1A18"/>
    <path d="M8 17 L12 7 L16 17 M9.5 14 H14.5" stroke="#F4F2EC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  let toastTimer;
  function toast(msg, ms) {
    ms = ms || 2200;
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms);
  }

  function fmtCoord(lat, lng) {
    if (_settings.coordFormat === 'dms') {
      var f = function (v, isLat) {
        var dir = isLat ? (v >= 0 ? 'N' : 'S') : (v >= 0 ? 'E' : 'W');
        var abs = Math.abs(v), d = Math.floor(abs), mf = (abs - d) * 60, m = Math.floor(mf), s = ((mf - m) * 60).toFixed(1);
        return d + '°' + m + "'" + s + '"' + dir;
      };
      return f(lat, true) + ' · ' + f(lng, false);
    }
    var ns = lat >= 0 ? 'N' : 'S', ew = lng >= 0 ? 'E' : 'W';
    return Math.abs(lat).toFixed(4) + '° ' + ns + ' · ' + Math.abs(lng).toFixed(4) + '° ' + ew;
  }

  /* marker icon rendering */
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
  var searchAbort;
  function searchPlaces(q) {
    return new Promise(function (resolve, reject) {
      if (searchAbort) searchAbort.abort();
      searchAbort = new AbortController();
      var url = 'https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(q) + '&limit=6&addressdetails=1';
      fetch(url, { signal: searchAbort.signal, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); }).then(resolve)
        .catch(function (err) { if (err.name !== 'AbortError') reject(err); });
    });
  }
  function bindSearch(inputEl, resultsEl, onSelect) {
    var t;
    inputEl.addEventListener('input', function () {
      clearTimeout(t);
      var q = inputEl.value.trim();
      if (q.length < 2) { resultsEl.innerHTML = ''; resultsEl.classList.remove('open'); return; }
      t = setTimeout(function () {
        searchPlaces(q).then(function (results) {
          if (!results.length) { resultsEl.innerHTML = '<div class="search-empty">No results</div>'; resultsEl.classList.add('open'); return; }
          resultsEl.innerHTML = results.map(function (r) {
            var name = r.display_name.split(',').slice(0, 3).join(', ');
            var safe = r.display_name.replace(/"/g, '&quot;');
            return '<button class="search-result" data-lat="' + r.lat + '" data-lng="' + r.lon + '" data-name="' + safe + '">'
              + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-6.5-7-11a7 7 0 1114 0c0 4.5-7 11-7 11z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.8"/></svg>'
              + '<span>' + name + '</span></button>';
          }).join('');
          resultsEl.classList.add('open');
          resultsEl.querySelectorAll('.search-result').forEach(function (btn) {
            btn.onclick = function () {
              resultsEl.classList.remove('open');
              inputEl.value = btn.dataset.name.split(',')[0];
              onSelect({ lat: +btn.dataset.lat, lng: +btn.dataset.lng, name: btn.dataset.name });
            };
          });
        }).catch(function () {});
      }, 500);
    });
    document.addEventListener('click', function (e) {
      if (!inputEl.contains(e.target) && !resultsEl.contains(e.target)) resultsEl.classList.remove('open');
    });
  }

  /* ============ TOPBAR ============ */
  function mountTopbar(opts) {
    opts = opts || {};
    var el = document.getElementById('topbar');
    if (!el) return null;
    el.innerHTML = ''
      + '<header class="topbar">'
      + '<div class="topbar-left">'
      + '<a class="logo" href="index.html">'
      + '<img class="logo-img" src="logo.png" alt="" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-flex\'">'
      + '<span class="logo-mark" style="display:none">' + LOGO_MARK + '</span>'
      + '<div class="logo-text">'
      + '<span class="logo-name">Aurelia</span>'
      + '<span class="logo-sub">Map Studio</span>'
      + '</div></a></div>'
      + '<div class="topbar-center">'
      + (opts.search ? (
        '<div class="search">'
        + '<svg class="search-icon" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
        + '<input class="search-input" id="topbarSearch" placeholder="Search places or coordinates…" autocomplete="off">'
        + '<div class="search-results" id="topbarSearchResults"></div>'
        + '</div>'
      ) : '')
      + '</div>'
      + '<div class="topbar-right">'
      + '<button class="icon-btn" id="openSettingsBtn" title="Settings">'
      + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" stroke-width="1.7"/></svg>'
      + '</button></div></header>';
    el.querySelector('#openSettingsBtn').onclick = function () { openSettings(function () {
      if (typeof window.__aureliaOnSettingsChange === 'function') window.__aureliaOnSettingsChange();
    }); };
    return el.querySelector('.topbar');
  }

  /* ============ SIDEBAR ============ */
  function mountSidebar(mode, panelHtml) {
    var el = document.getElementById('sidebar');
    if (!el) return null;
    var modes = [
      { id: 'map', label: 'Map', href: 'map.html', icon: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="1.7"/>' },
      { id: 'print', label: 'Print', href: 'print.html', icon: '<path d="M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-4a2 2 0 012-2h16a2 2 0 012 2v4a2 2 0 01-2 2h-2M6 14h12v7H6z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' },
      { id: 'markup', label: 'Markup', href: 'markup.html', icon: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' },
      { id: 'library', label: 'Library', href: 'library.html', icon: '<rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M3 9h18M9 3v18" stroke="currentColor" stroke-width="1.7"/>' }
    ];
    el.innerHTML = ''
      + '<div class="sidebar-top">'
      + '<div class="sidebar-top-row">'
      + '<span class="sidebar-brand">Aurelia</span>'
      + '<button class="sidebar-collapse" id="sidebarCollapse" title="Collapse">'
      + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      + '</button></div>'
      + '<nav class="mode-tabs">'
      + modes.map(function (m) {
        return '<a class="mode-tab' + (m.id === mode ? ' on' : '') + '" href="' + m.href + '">'
          + '<svg viewBox="0 0 24 24" fill="none">' + m.icon + '</svg>'
          + '<span>' + m.label + '</span></a>';
      }).join('')
      + '</nav></div>'
      + '<div class="sidebar-scroll" id="sidebarScroll">' + panelHtml + '</div>';
    el.querySelector('#sidebarCollapse').onclick = function () { el.classList.toggle('collapsed'); };
    return el.querySelector('#sidebarScroll');
  }

  /* ============ STACK BINDING ============ */
  function bindStackToMap(map, attributionBarId, stackOverride) {
    var layers = {};
    function apply(stack) {
      var ids = {};
      stack.forEach(function (e) { ids[e.id] = true; });
      Object.keys(layers).forEach(function (id) {
        if (!ids[id]) { map.removeLayer(layers[id]); delete layers[id]; }
      });
      stack.forEach(function (entry, idx) {
        var layer = layers[entry.id];
        if (!layer) {
          var item = getCatalogItem(entry.id);
          if (!item) return;
          var opts = { maxZoom: item.maxZoom || 22, maxNativeZoom: item.maxNativeZoom || item.maxZoom || 19, attribution: '' };
          if (item.subdomains) opts.subdomains = item.subdomains;
          layer = L.tileLayer(item.url, opts);
          layer.addTo(map);
          layers[entry.id] = layer;
        }
        if (entry.visible) { if (!map.hasLayer(layer)) layer.addTo(map); }
        else { if (map.hasLayer(layer)) map.removeLayer(layer); }
        layer.setOpacity(entry.opacity);
        var container = layer.getContainer && layer.getContainer();
        if (container) {
          container.style.position = 'relative';
          container.style.zIndex = 210 + idx * 10;
          container.style.mixBlendMode = entry.blend === 'normal' ? '' : entry.blend;
        }
      });
      if (attributionBarId) {
        var bar = document.getElementById(attributionBarId);
        if (bar) {
          var seen = {}, parts = [];
          stack.forEach(function (entry) {
            if (!entry.visible) return;
            var item = getCatalogItem(entry.id);
            if (item && item.attribution) {
              var a = item.attribution.trim();
              if (!seen[a]) { seen[a] = true; parts.push(a); }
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
    return { getLayer: function (id) { return layers[id] || null; }, apply: apply };
  }

  /* ============ MARKER BINDING ============ */
  function bindMarkersToMap(map, opts) {
    opts = opts || {};
    var markersMap = {};
    function apply(markers) {
      var ids = {};
      markers.forEach(function (m) { ids[m.id] = true; });
      Object.keys(markersMap).forEach(function (id) {
        if (!ids[id]) { map.removeLayer(markersMap[id].layer); delete markersMap[id]; }
      });
      markers.forEach(function (m) {
        if (markersMap[m.id]) {
          markersMap[m.id].layer.setLatLng([m.lat, m.lng]);
          markersMap[m.id].layer.setIcon(markerIcon(m));
        } else {
          var lm = L.marker([m.lat, m.lng], { icon: markerIcon(m), draggable: opts.draggable !== false });
          if (opts.onClick) lm.on('click', function () { opts.onClick(m); });
          if (opts.onDragEnd) lm.on('dragend', function (e) {
            var ll = e.target.getLatLng();
            opts.onDragEnd(m, { lat: ll.lat, lng: ll.lng });
          });
          lm.addTo(map);
          markersMap[m.id] = { layer: lm, marker: m };
        }
      });
    }
    markersSubscribe(apply);
    apply(getMarkers());
    return { all: function () { return markersMap; } };
  }

  /* ============ LINE BINDING ============ */
  function patternDashArray(pattern) {
    if (pattern === 'dotted') return '2 5';
    if (pattern === 'dashed') return '8 6';
    if (pattern === 'dashdot') return '10 4 2 4';
    return null;
  }
  function catmullRom(pts, samples) {
    if (pts.length < 3) return pts;
    var result = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < samples; j++) {
        var t = j / samples, t2 = t * t, t3 = t2 * t;
        var lat = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        var lng = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        result.push([lat, lng]);
      }
    }
    result.push(pts[pts.length - 1]);
    return result;
  }
  function bindLinesToMap(map, opts) {
    opts = opts || {};
    var linesMap = {};
    function apply(lines) {
      var ids = {};
      lines.forEach(function (l) { ids[l.id] = true; });
      Object.keys(linesMap).forEach(function (id) {
        if (!ids[id]) { map.removeLayer(linesMap[id]); delete linesMap[id]; }
      });
      lines.forEach(function (l) {
        if (linesMap[l.id]) map.removeLayer(linesMap[l.id]);
        var displayPts = l.lineType === 'spline' ? catmullRom(l.coords, 12) : l.coords;
        if (l.closed && displayPts.length > 1) displayPts = displayPts.concat([displayPts[0]]);
        var isConstruction = l.lineType === 'construction';
        var dash = patternDashArray(isConstruction ? 'dotted' : l.pattern);
        var optsLine = {
          color: isConstruction ? '#888' : (l.color || '#1A1A18'),
          weight: isConstruction ? 1 : (l.width || 2.5),
          opacity: isConstruction ? 0.55 : 0.95,
          interactive: opts.interactive !== false && !isConstruction
        };
        if (dash) optsLine.dashArray = dash;
        var layer = (l.closed && displayPts.length > 3) ? L.polygon(displayPts, optsLine) : L.polyline(displayPts, optsLine);
        if (opts.onClick) layer.on('click', function () { opts.onClick(l); });
        layer.addTo(map);
        linesMap[l.id] = layer;
      });
    }
    linesSubscribe(apply);
    apply(getLines());
    return { all: function () { return linesMap; } };
  }

  /* ============ POLYGON BINDING ============ */
  function bindPolygonsToMap(map, opts) {
    opts = opts || {};
    var polyMap = {};
    function apply(polys) {
      var ids = {};
      polys.forEach(function (p) { ids[p.id] = true; });
      Object.keys(polyMap).forEach(function (id) {
        if (!ids[id]) { map.removeLayer(polyMap[id]); delete polyMap[id]; }
      });
      polys.forEach(function (p) {
        if (polyMap[p.id]) map.removeLayer(polyMap[p.id]);
        var dash = patternDashArray(p.strokePattern);
        var optsPoly = {
          color: p.strokeColor || '#1A1A18',
          weight: p.strokeWidth || 1.8,
          opacity: 0.95,
          fillColor: p.fillColor || '#1A1A18',
          fillOpacity: p.fillOpacity != null ? p.fillOpacity : 0.12,
          interactive: opts.interactive !== false
        };
        if (dash) optsPoly.dashArray = dash;
        var layer = L.polygon(p.coords, optsPoly);
        if (opts.onClick) layer.on('click', function () { opts.onClick(p); });
        layer.addTo(map);
        polyMap[p.id] = layer;
      });
    }
    polygonsSubscribe(apply);
    apply(getPolygons());
    return { all: function () { return polyMap; } };
  }

  /* ============ REGION BINDING (cutout model) ============ */
  function bindRegionToMap(map, opts) {
    opts = opts || {};
    var visuals = [];

    function clearVisuals() {
      visuals.forEach(function (l) { map.removeLayer(l); });
      visuals = [];
      map.setMaxBounds(null);
    }

    function apply(region) {
      clearVisuals();
      if (!region || !region.bounds) return;
      var sw = region.bounds[0], ne = region.bounds[1];
      var cLat = (sw[0] + ne[0]) / 2;
      var latM = 111320;
      var lngM = 111320 * Math.cos(cLat * Math.PI / 180);
      var marginM = opts.marginM || 2500;
      var mLat = marginM / latM;
      var mLng = marginM / lngM;
      var outerSW = [sw[0] - mLat, sw[1] - mLng];
      var outerNE = [ne[0] + mLat, ne[1] + mLng];

      map.setMaxBounds(L.latLngBounds(outerSW, outerNE));

      /* void — world minus outer */
      var world = [[90, -180], [90, 180], [-90, 180], [-90, -180]];
      var outerRing = [[outerNE[0], outerSW[1]], [outerNE[0], outerNE[1]], [outerSW[0], outerNE[1]], [outerSW[0], outerSW[1]]];
      var voidColor = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#F4F2EC';
      var voidLayer = L.polygon([world, outerRing], {
        color: 'transparent', weight: 0,
        fillColor: voidColor, fillOpacity: 1,
        interactive: false
      }).addTo(map);
      visuals.push(voidLayer);
      requestAnimationFrame(function () { if (voidLayer._path) voidLayer._path.setAttribute('fill-rule', 'evenodd'); });

      /* margin band — outer minus region */
      var regionRing = [[ne[0], sw[1]], [ne[0], ne[1]], [sw[0], ne[1]], [sw[0], sw[1]]];
      var marginLayer = L.polygon([outerRing, regionRing], {
        color: 'transparent', weight: 0,
        fillColor: '#000000', fillOpacity: 0.18,
        interactive: false
      }).addTo(map);
      visuals.push(marginLayer);
      requestAnimationFrame(function () { if (marginLayer._path) marginLayer._path.setAttribute('fill-rule', 'evenodd'); });

      /* border */
      var borderLayer = L.rectangle(L.latLngBounds(sw, ne), {
        color: '#1A1A18', weight: 1.5, fillOpacity: 0, dashArray: '6 4', interactive: false
      }).addTo(map);
      visuals.push(borderLayer);
    }

    regionSubscribe(apply);
    apply(getRegion());
    return { refresh: function () { apply(getRegion()); } };
  }

  /* ============ MARKER DIALOG ============ */
  function openMarkerDialog(marker, opts) {
    opts = opts || {};
    var m = Object.assign({ shape: 'square', color: '#1A1A18', note: '' }, marker);
    var modal = document.createElement('div');
    modal.className = 'modal open';
    modal.innerHTML = ''
      + '<div class="modal-card"><div class="modal-head"><h2>' + (opts.isNew ? 'New marker' : 'Edit marker') + '</h2>'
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
      + MARKER_COLORS.map(function (c) { return '<button data-c="' + c + '" style="background:' + c + '"' + (m.color === c ? ' class="on"' : '') + '></button>'; }).join('')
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
    var close = function () { modal.remove(); };
    modal.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
    modal.onclick = function (e) { if (e.target === modal) close(); };

    modal.querySelectorAll('#mdColorRow button').forEach(function (b) {
      b.onclick = function () {
        chosenColor = b.dataset.c;
        modal.querySelectorAll('#mdColorRow button').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });

    modal.querySelector('#mdSave').onclick = function () {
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
    if (delBtn) delBtn.onclick = function () {
      if (!confirm('Delete this marker?')) return;
      close();
      if (opts.onDelete) opts.onDelete();
    };
  }

  /* ============ SETTINGS ============ */
  function openSettings(onChange) {
    var s = _settings;
    var m = document.createElement('div');
    m.className = 'modal open';
    m.innerHTML = ''
      + '<div class="modal-card">'
      + '<div class="modal-head"><h2>Settings</h2>'
      + '<button class="icon-btn" data-close><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>'
      + '<div class="modal-body">'
      + '<div class="setting"><div class="setting-row"><div class="setting-info"><div class="setting-label">Theme</div><div class="setting-hint">Interface colors.</div></div>'
      + '<div class="seg" data-setting="theme" style="width:150px"><button data-v="light" class="' + (s.theme === 'light' ? 'on' : '') + '">Light</button><button data-v="dark" class="' + (s.theme === 'dark' ? 'on' : '') + '">Dark</button></div>'
      + '</div></div>'
      + '<div class="setting"><div class="setting-row"><div class="setting-info"><div class="setting-label">Units</div><div class="setting-hint">Distance and scale.</div></div>'
      + '<div class="seg" data-setting="units" style="width:180px"><button data-v="metric" class="' + (s.units === 'metric' ? 'on' : '') + '">Metric</button><button data-v="imperial" class="' + (s.units === 'imperial' ? 'on' : '') + '">Imperial</button></div>'
      + '</div></div>'
      + '<div class="setting"><div class="setting-row"><div class="setting-info"><div class="setting-label">Coordinates</div><div class="setting-hint">Display format.</div></div>'
      + '<div class="seg" data-setting="coordFormat" style="width:180px"><button data-v="dd" class="' + (s.coordFormat === 'dd' ? 'on' : '') + '">Decimal</button><button data-v="dms" class="' + (s.coordFormat === 'dms' ? 'on' : '') + '">DMS</button></div>'
      + '</div></div>'
      + '<div class="setting"><div class="setting-label">Layer groups</div><div class="setting-hint">Which groups appear in the catalog.</div>'
      + Object.entries(CATALOG).map(function (pair) {
        var k = pair[0], g = pair[1];
        return '<label class="catalog-toggle"><input type="checkbox" data-group="' + k + '"' + (s.enabledGroups[k] ? ' checked' : '') + '><span>' + g.name + '</span><span style="color:var(--ink-3);font-size:11px;margin-left:auto">' + g.items.length + '</span></label>';
      }).join('')
      + '</div></div>'
      + '<div class="modal-foot"><button class="btn" id="settingsReset">Reset</button><button class="btn btn-primary" id="settingsDone">Done</button></div></div>';
    document.body.appendChild(m);
    var close = function () { m.remove(); };
    m.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
    m.querySelector('#settingsDone').onclick = close;
    m.onclick = function (e) { if (e.target === m) close(); };
    m.querySelectorAll('.seg[data-setting]').forEach(function (sw) {
      var key = sw.dataset.setting;
      sw.querySelectorAll('button').forEach(function (btn) {
        btn.onclick = function () {
          _settings[key] = btn.dataset.v;
          sw.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === btn); });
          saveSettings(); if (onChange) onChange();
        };
      });
    });
    m.querySelectorAll('input[data-group]').forEach(function (cb) {
      cb.onchange = function () { _settings.enabledGroups[cb.dataset.group] = cb.checked; saveSettings(); if (onChange) onChange(); };
    });
    m.querySelector('#settingsReset').onclick = function () {
      _settings = Object.assign({}, DEFAULT_SETTINGS, { enabledGroups: Object.assign({}, DEFAULT_SETTINGS.enabledGroups) });
      saveSettings(); if (onChange) onChange(); m.remove(); toast('Settings reset');
    };
  }

  /* ============ BOOT ============ */
  applySettings();
  function boot(opts) {
    mountTopbar({ search: opts.search });
    var scrollEl = mountSidebar(opts.mode, opts.panelHtml || '');
    window.__aureliaOnSettingsChange = opts.onSettingsChange || null;
    return scrollEl;
  }

  return {
    boot: boot, mountTopbar: mountTopbar, mountSidebar: mountSidebar,
    openSettings: openSettings, openMarkerDialog: openMarkerDialog,
    toast: toast, bindSearch: bindSearch, searchPlaces: searchPlaces, fmtCoord: fmtCoord,
    LOGO_MARK: LOGO_MARK, ICONS: ICONS, CATALOG: CATALOG, getCatalogItem: getCatalogItem,
    MARKER_COLORS: MARKER_COLORS, markerIcon: markerIcon,
    getSettings: getSettings, saveSettings: saveSettings, applySettings: applySettings,
    getStack: getStack, setStack: setStack, stackSubscribe: stackSubscribe,
    stackAdd: stackAdd, stackRemove: stackRemove, stackUpdate: stackUpdate, stackReorder: stackReorder,
    getMarkers: getMarkers, setMarkers: setMarkers, markersSubscribe: markersSubscribe,
    markersAdd: markersAdd, markersUpdate: markersUpdate, markersRemove: markersRemove,
    getLines: getLines, setLines: setLines, linesSubscribe: linesSubscribe,
    linesAdd: linesAdd, linesUpdate: linesUpdate, linesRemove: linesRemove,
    getPolygons: getPolygons, setPolygons: setPolygons, polygonsSubscribe: polygonsSubscribe,
    polygonsAdd: polygonsAdd, polygonsUpdate: polygonsUpdate, polygonsRemove: polygonsRemove,
    getRegion: getRegion, setRegion: setRegion, regionSubscribe: regionSubscribe,
    BUILTIN_PRESETS: BUILTIN_PRESETS, getUserPresets: getUserPresets, saveUserPreset: saveUserPreset,
    deleteUserPreset: deleteUserPreset, getPresetById: getPresetById,
    getModeConfig: getModeConfig, setModeConfig: setModeConfig, getModeStack: getModeStack,
    getSavedMarkups: getSavedMarkups, saveMarkupArtifact: saveMarkupArtifact,
    updateSavedMarkup: updateSavedMarkup, deleteSavedMarkup: deleteSavedMarkup, getSavedMarkup: getSavedMarkup,
    getSavedSheets: getSavedSheets, saveSheetsArtifact: saveSheetsArtifact,
    updateSavedSheets: updateSavedSheets, deleteSavedSheets: deleteSavedSheets, getSavedSheetsById: getSavedSheetsById,
    getFolders: getFolders, saveFolders: saveFolders, createFolder: createFolder, deleteFolder: deleteFolder,
    getMapState: getMapState, saveMapState: saveMapState,
    bindStackToMap: bindStackToMap, bindMarkersToMap: bindMarkersToMap,
    bindLinesToMap: bindLinesToMap, bindPolygonsToMap: bindPolygonsToMap, bindRegionToMap: bindRegionToMap,
    catmullRom: catmullRom, patternDashArray: patternDashArray,
    load: load, save: save, remove: remove, allKeys: allKeys, clearAll: clearAll
  };
})();
