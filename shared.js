/* ============================================================
   AURELIA — shared chrome & utilities
   Injects the topbar, handles mode switching, toasts, search.
   ============================================================ */

window.Aurelia = (function () {
  const state = { mode: 'map' };

  /* inline SVG mark — used when logo.png is missing */
  const LOGO_MARK = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="22" height="22" rx="6" fill="#FF6B35"/>
      <path d="M8 17 L12 7 L16 17 M9.5 14 H14.5"
            stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  /* ---------- topbar ---------- */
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
                   placeholder="Search places or coordinates…" autocomplete="off">
            <div class="search-results" id="topbarSearchResults"></div>
          </div>` : ''}
        </div>
        <div class="topbar-right">
          <nav class="mode-switch">
            <button data-mode="map"    class="${state.mode === 'map'    ? 'on' : ''}">Map</button>
            <button data-mode="print"  class="${state.mode === 'print'  ? 'on' : ''}">Print</button>
            <button data-mode="markup" class="${state.mode === 'markup' ? 'on' : ''}">Markup</button>
          </nav>
        </div>
      </header>`;

    el.querySelectorAll('.mode-switch button').forEach(b => {
      b.onclick = () => switchMode(b.dataset.mode);
    });

    return el.querySelector('.topbar');
  }

  /* ---------- mode switching ---------- */
  function switchMode(mode) {
    if (mode === state.mode) return;
    if (mode !== 'map') {
      // Wire these up when print.html / markup.html exist:
      //   window.location.href = mode + '.html';
      toast(`${mode[0].toUpperCase() + mode.slice(1)} mode — coming soon`);
      return;
    }
    window.location.href = 'index.html';
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, ms = 2400) {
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

  /* ---------- geocoding (Nominatim, free) ---------- */
  let searchAbort;
  function searchPlaces(q) {
    return new Promise((resolve, reject) => {
      if (searchAbort) searchAbort.abort();
      searchAbort = new AbortController();
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=6&addressdetails=1`;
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
            return `<button class="search-result" data-lat="${r.lat}" data-lng="${r.lon}" data-name="${r.display_name.replace(/"/g,'&quot;')}">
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

  /* ---------- misc ---------- */
  function fmtCoord(lat, lng) {
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}° ${ns} · ${Math.abs(lng).toFixed(4)}° ${ew}`;
  }

  return { mountTopbar, switchMode, toast, searchPlaces, bindSearch, fmtCoord, LOGO_MARK };
})();
