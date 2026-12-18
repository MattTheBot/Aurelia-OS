/* ============================================================
   AURELIA — shared chrome & utilities
   Topbar, settings, catalog, toast, search, coords formatting.
   ============================================================ */

window.Aurelia = (function () {
  const state = { mode: 'map' };

  /* ============ SETTINGS ============ */
  const SETTINGS_KEY = 'aurelia.settings.v1';
  const DEFAULT_SETTINGS = {
    theme: 'light',
    uiScale: 'normal',
    units: 'metric',
    coordFormat: 'dd',
    enabledGroups: {
      standard: true,
      terrain: true,
      satellite: true,
      dark: true,
      overlays: true,
      austria: false
    }
  };

  let _settings = (function () {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS, enabledGroups: { ...DEFAULT_SETTINGS.enabledGroups } };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        enabledGroups: { ...DEFAULT_SETTINGS.enabledGroups, ...(parsed.enabledGroups || {}) }
      };
    } catch (e) {
      return { ...DEFAULT_SETTINGS, enabledGroups: { ...DEFAULT_SETTINGS.enabledGroups } };
    }
  })();

  function getSettings() { return _settings; }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(_settings)); } catch (e) {}
    applySettings();
  }

  function applySettings() {
    document.documentElement.setAttribute('data-theme', _settings.theme || 'light');
    const scale = _settings.uiScale === 'compact' ? 0.9 :
                  _settings.uiScale === 'large'   ? 1.15 : 1;
    document.documentElement.style.setProperty('--ui-scale', scale);
  }

  /* ============ CATALOG ============ */
  /* Display names use unified descriptions, not provider names.
     Coverage note: basemap.at is Austria-only. */
  const CATALOG = {
    standard: {
      name: 'Standard',
      hint: 'Light grey base maps',
      items: [
        { id: 'basic-nolabels', name: 'Basic — No Labels',
          url: 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png',
          subdomains: 'abcd', maxZoom: 20,
          swatch: 'linear-gradient(135deg,#f2f2f0,#dedede)',
          attribution: '&copy; CARTO &copy; OpenStreetMap' },
        { id: 'basic-labels', name: 'Basic — Labels',
          url: 'https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png',
          subdomains: 'abcd', maxZoom: 20,
          swatch: 'linear-gradient(135deg,#ffffff,#e8e8e8)',
          attribution: '&copy; CARTO &copy; OpenStreetMap' },
        { id: 'basic-full', name: 'Basic — Full',
          url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
          subdomains: 'abcd', maxZoom: 20,
          swatch: 'linear-gradient(135deg,#e8e4dc,#d4dfc8 50%,#c8d8e8)',
          attribution: '&copy; CARTO &copy; OpenStreetMap' },
        { id: 'classic', name: 'Classic',
          url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          maxZoom: 19,
          swatch: 'linear-gradient(135deg,#e8e4dc,#d4dfc8 50%,#c8d8e8)',
          attribution: '&copy; OpenStreetMap contributors' }
      ]
    },
    terrain: {
      name: 'Terrain',
      hint: 'Topographic and shaded relief',
      items: [
        { id: 'topo', name: 'Topographic',
          url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
          subdomains: 'abc', maxZoom: 17,
          swatch: 'linear-gradient(135deg,#f0e8d8,#d8e0c0 50%,#e0c8a8)',
          attribution: '&copy; OpenTopoMap (CC-BY-SA)' },
        { id: 'relief-shaded', name: 'Relief — Shaded',
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}',
          maxZoom: 16,
          swatch: 'linear-gradient(135deg,#a8a8a8,#6a6a6a)',
          attribution: 'Esri' },
        { id: 'relief-dark', name: 'Relief — Dark',
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade_Dark/MapServer/tile/{z}/{y}/{x}',
          maxZoom: 16,
          swatch: 'linear-gradient(135deg,#3a3a3a,#1a1a1a)',
          attribution: 'Esri' }
      ]
    },
    satellite: {
      name: 'Satellite',
      hint: 'Aerial imagery',
      items: [
        { id: 'satellite', name: 'Satellite',
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          maxZoom: 19,
          swatch: 'linear-gradient(135deg,#3a4a34,#5a6a4c 50%,#7a8a6c)',
          attribution: 'Esri' }
      ]
    },
    dark: {
      name: 'Dark',
      hint: 'Dark theme base maps',
      items: [
        { id: 'dark-nolabels', name: 'Dark — No Labels',
          url: 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png',
          subdomains: 'abcd', maxZoom: 20,
          swatch: 'linear-gradient(135deg,#2a2a2e,#3a3a40)',
          attribution: '&copy; CARTO &copy; OpenStreetMap' },
        { id: 'dark-labels', name: 'Dark — Labels',
          url: 'https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png',
          subdomains: 'abcd', maxZoom: 20,
          swatch: 'linear-gradient(135deg,#3a3a40,#2a2a2e)',
          attribution: '&copy; CARTO &copy; OpenStreetMap' },
        { id: 'dark-full', name: 'Dark — Full',
          url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
          subdomains: 'abcd', maxZoom: 20,
          swatch: 'linear-gradient(135deg,#20202a,#2a2a3a)',
          attribution: '&copy; CARTO &copy; OpenStreetMap' }
      ]
    },
    overlays: {
      name: 'Overlays',
      hint: 'Transparent line work',
      items: [
        { id: 'railways', name: 'Railways',
          url: 'https://{s}.tiles.openrailwaymap.org/standard/{z}/{x}/{y}.png',
          subdomains: 'abc', maxZoom: 19,
          swatch: 'linear-gradient(135deg,#d4a888,#a87850)',
          attribution: '&copy; OpenRailwayMap' }
      ]
    },
    austria: {
      name: 'Austria',
      hint: 'Regional coverage only',
      items: [
        { id: 'at-standard', name: 'Austria — Standard',
          url: 'https://mapsneu.wien.gv.at/basemap/geolandbasemap/normal/google3857/{z}/{y}/{x}.png',
          maxZoom: 19,
          swatch: 'linear-gradient(135deg,#e8e4dc,#d4dfc8)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' },
        { id: 'at-grey', name: 'Austria — Grey',
          url: 'https://mapsneu.wien.gv.at/basemap/bmapgrau/normal/google3857/{z}/{y}/{x}.png',
          maxZoom: 19,
          swatch: 'linear-gradient(135deg,#d8d8d8,#a8a8a8)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' },
        { id: 'at-labels', name: 'Austria — Labels',
          url: 'https://mapsneu.wien.gv.at/basemap/bmapoverlay/normal/google3857/{z}/{y}/{x}.png',
          maxZoom: 19,
          swatch: 'linear-gradient(135deg,#ffffff,#e0e0e0)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' },
        { id: 'at-hidpi', name: 'Austria — High DPI',
          url: 'https://mapsneu.wien.gv.at/basemap/bmaphidpi/normal/google3857/{z}/{y}/{x}.jpeg',
          maxZoom: 19, tileSize: 512, zoomOffset: -1,
          swatch: 'linear-gradient(135deg,#e8e4dc,#d4dfc8)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' },
        { id: 'at-ortho', name: 'Austria — Orthophoto',
          url: 'https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg',
          maxZoom: 19,
          swatch: 'linear-gradient(135deg,#3a4a34,#5a6a4c)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' },
        { id: 'at-relief-surface', name: 'Austria — Relief Surface',
          url: 'https://mapsneu.wien.gv.at/basemap/bmapoberflaeche/normal/google3857/{z}/{y}/{x}.jpeg',
          maxZoom: 17,
          swatch: 'linear-gradient(135deg,#c8c8c8,#888888)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' },
        { id: 'at-relief-terrain', name: 'Austria — Relief Terrain',
          url: 'https://mapsneu.wien.gv.at/basemap/bmapgelaende/normal/google3857/{z}/{y}/{x}.jpeg',
          maxZoom: 17,
          swatch: 'linear-gradient(135deg,#b8b8b8,#787878)',
          attribution: 'Datenquelle: <a href="https://basemap.at" target="_blank" rel="noopener">basemap.at</a>' }
      ]
    }
  };

  function getCatalogItem(id) {
    for (const group of Object.values(CATALOG)) {
      const item = group.items.find(i => i.id === id);
      if (item) return item;
    }
    return null;
  }

  /* ============ LOGO MARK ============ */
  const LOGO_MARK = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="22" height="22" rx="6" fill="#FF6B35"/>
      <path d="M8 17 L12 7 L16 17 M9.5 14 H14.5"
            stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  /* ============ TOPBAR ============ */
  function mountTopbar(opts = {}) {
    const el = document.getElementById('topbar');
    if (!el) return null;

    el.innerHTML = `
      <header class="topbar">
        <div class="topbar-left">
          <a class="logo" href="index.html">
            <img class="logo-img" src="logo.png" alt="Aurelia"
                 onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex'">
            <span class="logo-mark" style="display:none">${LOGO_MARK}</span>
            <span class="logo-text">Aurelia</span>
          </a>
        </div>
        <div class="topbar-center">
          ${opts.search ? `
          <div class="search" id="topbarSearchWrap">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/>
              <path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <input class="search-input" id="topbarSearch"
                   placeholder="Search places or coordinates..." autocomplete="off">
            <div class="search-results" id="topbarSearchResults"></div>
          </div>` : ''}
        </div>
        <div class="topbar-right">
          <nav class="mode-switch">
            <button data-mode="map"    class="${state.mode === 'map'    ? 'on' : ''}">Map</button>
            <button data-mode="print"  class="${state.mode === 'print'  ? 'on' : ''}">Print</button>
            <button data-mode="markup" class="${state.mode === 'markup' ? 'on' : ''}">Markup</button>
          </nav>
          <button class="icon-btn" id="openSettingsBtn" title="Settings">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.8"/>
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"
                    stroke="currentColor" stroke-width="1.8"/>
            </svg>
          </button>
        </div>
      </header>`;

    el.querySelectorAll('.mode-switch button').forEach(b => {
      b.onclick = () => switchMode(b.dataset.mode);
    });

    const btn = el.querySelector('#openSettingsBtn');
    if (btn) btn.onclick = () => openSettings(() => {
      if (typeof window.__aureliaOnSettingsChange === 'function') {
        window.__aureliaOnSettingsChange();
      }
    });

    return el.querySelector('.topbar');
  }

  /* ============ MODE SWITCH ============ */
  function switchMode(mode) {
    if (mode === state.mode) return;
    if (mode !== 'map') {
      toast(`${mode[0].toUpperCase() + mode.slice(1)} mode — coming soon`);
      return;
    }
    window.location.href = 'index.html';
  }

  /* ============ TOAST ============ */
  let toastTimer;
  function toast(msg, ms) {
    ms = ms || 2400;
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  /* ============ SEARCH ============ */
  let searchAbort;
  function searchPlaces(q) {
    return new Promise((resolve, reject) => {
      if (searchAbort) searchAbort.abort();
      searchAbort = new AbortController();
      const url = 'https://nominatim.openstreetmap.org/search?format=json&q='
                + encodeURIComponent(q) + '&limit=6&addressdetails=1';
      fetch(url, { signal: searchAbort.signal, headers: { Accept: 'application/json' } })
        .then(r => r.json())
        .then(resolve)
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
          if (!results.length) {
            resultsEl.innerHTML = '<div class="search-empty">No results</div>';
            resultsEl.classList.add('open');
            return;
          }
          resultsEl.innerHTML = results.map(r => {
            const name = r.display_name.split(',').slice(0, 3).join(', ');
            const safe = r.display_name.replace(/"/g, '&quot;');
            return `<button class="search-result" data-lat="${r.lat}" data-lng="${r.lon}" data-name="${safe}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 21s-7-6.5-7-11a7 7 0 1114 0c0 4.5-7 11-7 11z"
                      stroke="currentColor" stroke-width="1.8"/>
                <circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.8"/>
              </svg>
              <span>${name}</span>
            </button>`;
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
      if (!inputEl.contains(e.target) && !resultsEl.contains(e.target)) {
        resultsEl.classList.remove('open');
      }
    });
  }

  /* ============ COORD FORMAT ============ */
  function fmtCoord(lat, lng) {
    if (_settings.coordFormat === 'dms') {
      const fmt = (v, isLat) => {
        const dir = isLat ? (v >= 0 ? 'N' : 'S') : (v >= 0 ? 'E' : 'W');
        const abs = Math.abs(v);
        const d = Math.floor(abs);
        const mFull = (abs - d) * 60;
        const m = Math.floor(mFull);
        const s = ((mFull - m) * 60).toFixed(1);
        return `${d}°${m}'${s}"${dir}`;
      };
      return `${fmt(lat, true)} · ${fmt(lng, false)}`;
    }
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}° ${ns} · ${Math.abs(lng).toFixed(4)}° ${ew}`;
  }

  /* ============ SETTINGS MODAL ============ */
  function openSettings(onChange) {
    const s = _settings;
    const modal = document.createElement('div');
    modal.className = 'modal open';
    modal.id = 'settingsModal';

    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-head">
          <h2>Settings</h2>
          <button class="icon-btn" id="settingsCloseBtn" title="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="setting">
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">Theme</div>
                <div class="setting-hint">Interface colors. Map layers are separate.</div>
              </div>
              <div class="mode-switch" data-setting="theme">
                <button data-v="light" class="${s.theme === 'light' ? 'on' : ''}">Light</button>
                <button data-v="dark" class="${s.theme === 'dark' ? 'on' : ''}">Dark</button>
              </div>
            </div>
          </div>

          <div class="setting">
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">UI scale</div>
                <div class="setting-hint">Overall size of interface elements.</div>
              </div>
              <div class="mode-switch" data-setting="uiScale">
                <button data-v="compact" class="${s.uiScale === 'compact' ? 'on' : ''}">Compact</button>
                <button data-v="normal" class="${s.uiScale === 'normal' ? 'on' : ''}">Normal</button>
                <button data-v="large" class="${s.uiScale === 'large' ? 'on' : ''}">Large</button>
              </div>
            </div>
          </div>

          <div class="setting">
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">Units</div>
                <div class="setting-hint">Distance and elevation.</div>
              </div>
              <div class="mode-switch" data-setting="units">
                <button data-v="metric" class="${s.units === 'metric' ? 'on' : ''}">Metric</button>
                <button data-v="imperial" class="${s.units === 'imperial' ? 'on' : ''}">Imperial</button>
              </div>
            </div>
          </div>

          <div class="setting">
            <div class="setting-row">
              <div class="setting-info">
                <div class="setting-label">Coordinates</div>
                <div class="setting-hint">Display format in the readout.</div>
              </div>
              <div class="mode-switch" data-setting="coordFormat">
                <button data-v="dd" class="${s.coordFormat === 'dd' ? 'on' : ''}">Decimal</button>
                <button data-v="dms" class="${s.coordFormat === 'dms' ? 'on' : ''}">DMS</button>
              </div>
            </div>
          </div>

          <div class="setting">
            <div class="setting-label">Basemap groups</div>
            <div class="setting-hint">Which groups appear in the layer picker.</div>
            ${Object.entries(CATALOG).map(([key, group]) => `
              <label class="catalog-toggle">
                <input type="checkbox" data-group="${key}" ${s.enabledGroups[key] ? 'checked' : ''}>
                <span class="swatch" style="background:${group.items[0].swatch}"></span>
                <span class="name">${group.name}</span>
                <span class="meta">${group.items.length}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn" id="settingsResetBtn">Reset</button>
          <button class="btn btn-primary" id="settingsDoneBtn">Done</button>
        </div>
      </div>`;

    document.body.appendChild(modal);

    const close = () => modal.remove();
    modal.querySelector('#settingsCloseBtn').onclick = close;
    modal.querySelector('#settingsDoneBtn').onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };

    modal.querySelectorAll('.mode-switch[data-setting]').forEach(sw => {
      const setting = sw.dataset.setting;
      sw.querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
          _settings[setting] = btn.dataset.v;
          sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === btn));
          saveSettings();
          if (typeof onChange === 'function') onChange();
        };
      });
    });

    modal.querySelectorAll('input[data-group]').forEach(cb => {
      cb.onchange = () => {
        _settings.enabledGroups[cb.dataset.group] = cb.checked;
        saveSettings();
        if (typeof onChange === 'function') onChange();
      };
    });

    modal.querySelector('#settingsResetBtn').onclick = () => {
      _settings = { ...DEFAULT_SETTINGS, enabledGroups: { ...DEFAULT_SETTINGS.enabledGroups } };
      saveSettings();
      if (typeof onChange === 'function') onChange();
      modal.remove();
      toast('Settings reset');
    };
  }

  /* ============ INIT ============ */
  applySettings();

  return {
    mountTopbar, switchMode, toast, searchPlaces, bindSearch, fmtCoord,
    LOGO_MARK, CATALOG, getCatalogItem,
    getSettings, saveSettings, applySettings, openSettings
  };
})();
