/* TropFit — user interface */
(function () {
  'use strict';
  const TF = window.TF;
  const C = TF.color, E = TF.engine, S = TF.store, D = TF.demo;

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* insecure context */ }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  };
  const svg = (p) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    heart: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    warn: svg('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>'),
    swap: svg('<path d="M7 7h11l-3-3M17 17H6l3 3"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    unlock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    spark: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    upload: svg('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    pin: svg('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>'),
    trash: svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'),
    shirt: svg('<path d="M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z"/>')
  };
  const label = (it) => (it.name && it.name.trim()) || autoName(it);
  const autoName = (it) => {
    const col = C.colorName(it.color), cat = E.CATS[it.category];
    const T = window.TropI18n;
    return T ? `${T.t(cat ? cat.label : 'Piece')} · ${T.t(col)}` : `${col} ${cat ? cat.noun : 'piece'}`;
  };
  const fmtDate = (t) => { try { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };

  /* ---------- state ---------- */
  const PREFS_KEY = 'tropfit:prefs';
  const prefs = (() => { try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; } })();
  const state = {
    items: [], saved: [], view: 'closet', filter: 'all', search: '',
    sort: ['new', 'color', 'type', 'worn'].includes(prefs.sort) ? prefs.sort : 'new',
    gen: {
      occasion: E.OCCASIONS[prefs.occasion] ? prefs.occasion : 'casual',
      weather: E.WEATHER[prefs.weather] ? prefs.weather : 'mild',
      palette: E.PALETTES.some((p) => p.id === prefs.palette) ? prefs.palette : 'any',
      locks: {}
    },
    results: [], genNote: '', wxNote: '', wxAuto: prefs.wxAuto === true, wxAt: 0, generatedOnce: false, lastCat: null
  };
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ occasion: state.gen.occasion, weather: state.gen.weather, palette: state.gen.palette, sort: state.sort, wxAuto: state.wxAuto })); } catch (e) { /* ignore */ }
  }
  const byId = (id) => state.items.find((i) => i.id === id);

  /* ---------- validation (also protects against bad import files) ---------- */
  const HEX = /^#[0-9a-f]{6}$/i;
  const IMG = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/;
  const int = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  function cleanItem(o) {
    if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !o.id) return null;
    if (typeof o.img !== 'string' || !IMG.test(o.img) || !E.CATS[o.category] || !HEX.test(o.color)) return null;
    const d = E.DEFAULTS[o.category];
    return {
      id: o.id.slice(0, 80), img: o.img, category: o.category, color: o.color.toLowerCase(),
      color2: HEX.test(o.color2) ? o.color2.toLowerCase() : o.color.toLowerCase(), pattern: !!o.pattern,
      formality: int(o.formality, 1, 5, d.formality), warmth: int(o.warmth, 1, 3, d.warmth),
      name: typeof o.name === 'string' ? o.name.slice(0, 60) : '', createdAt: num(o.createdAt) || Date.now(),
      wornCount: int(o.wornCount, 0, 1e6, 0), lastWorn: num(o.lastWorn), demo: !!o.demo
    };
  }
  function cleanOutfit(o) {
    if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !o.ids || typeof o.ids !== 'object') return null;
    const ids = {};
    E.ORDER.forEach((s) => { if (typeof o.ids[s] === 'string') ids[s] = o.ids[s]; });
    if (!Object.keys(ids).length) return null;
    const strs = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(0, 5).map((x) => x.slice(0, 140)) : []);
    return {
      id: o.id.slice(0, 80), ids, total: int(o.total, 0, 100, 0), scheme: typeof o.scheme === 'string' ? o.scheme.slice(0, 40) : '',
      good: strs(o.good), warn: strs(o.warn), occasion: E.OCCASIONS[o.occasion] ? o.occasion : 'casual',
      weather: E.WEATHER[o.weather] ? o.weather : 'mild', createdAt: num(o.createdAt) || Date.now()
    };
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, ms = 3200) {
    const t = $('#toast');
    const host = $('#item-dlg').open ? $('#item-dlg') : document.body; // dialogs sit in the top layer
    if (t.parentNode !== host) host.appendChild(t);
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  /* ---------- routing ---------- */
  const VIEWS = ['closet', 'create', 'palettes', 'saved'];
  function route() {
    const v = location.hash.replace('#', '');
    const next = VIEWS.includes(v) ? v : 'closet';
    const changed = next !== state.view;
    state.view = next;
    render();
    if (changed) window.scrollTo(0, 0);
  }
  function go(view) {
    if (location.hash === '#' + view) route();
    else location.hash = view;
  }
  function render() {
    VIEWS.forEach((v) => { $('#view-' + v).hidden = v !== state.view; });
    $$('.tabs a').forEach((a) => {
      const on = a.dataset.view === state.view;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('#saved-count').textContent = state.saved.length ? String(state.saved.length) : '';
    ({ closet: renderCloset, create: renderCreate, palettes: renderPalettes, saved: renderSaved })[state.view]();
  }

  /* ---------- closet ---------- */
  function emptyBlock(title, text) {
    return `<div class="empty card">
      <div class="empty-ic">${I.shirt}</div>
      <h2>${esc(title)}</h2><p class="muted">${esc(text)}</p>
      <div class="row center"><button class="btn primary" data-action="upload">${I.upload} Add clothing photos</button>
      <button class="btn ghost" data-action="demo">Try the demo closet</button></div></div>`;
  }

  function renderCloset() {
    const el = $('#view-closet');
    if (!state.items.length) {
      el.innerHTML = `<div class="hero">
        <div class="hero-text">
          <div class="tv-tool-kicker"><span class="tv-tile" aria-hidden="true"><svg class="tv-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7.5a2.2 2.2 0 1 1 2.2-2.2c0 1-.8 1.5-1.5 1.9-.5.3-.7.6-.7 1.1V9"/><path d="M12 9l-8.6 6.2c-.9.7-.4 2 .7 2h15.8c1.1 0 1.6-1.3.7-2z"/></svg></span><p class="eyebrow" style="margin:0">Your closet, styled</p></div>
          <h1>Turn photos of your clothes into outfits that <span class="tv-accent">actually go together.</span></h1>
          <p class="lead">Upload your pieces. TropFit reads their colours and builds balanced outfits for the occasion and the weather, using real styling rules instead of random picks.</p>
          <div class="row"><button class="btn primary lg" data-action="upload">${I.upload} Add clothing photos</button>
          <button class="btn ghost lg" data-action="demo">Try the demo closet</button></div>
          <ol class="steps">
            <li><b>1</b><span>Photograph each piece flat or on a hanger, on a plain background.</span></li>
            <li><b>2</b><span>Confirm its type. The colour is detected for you.</span></li>
            <li><b>3</b><span>Generate outfits, lock favourites and swap pieces you don't love.</span></li>
          </ol>
        </div>
        <div class="dropzone" data-action="upload" role="button" tabindex="0" aria-label="Add clothing photos">
          <div class="dz-ic">${I.upload}</div>
          <p><b>Drop photos here</b><br><span class="muted">or click to browse. You can also paste an image.</span></p>
          <div class="dz-sw">${['#1f2a44', '#b98b5e', '#efe6d6', '#6d1f2b', '#5c6b3c'].map((c) => `<span style="background:${c}"></span>`).join('')}</div>
        </div>
      </div>`;
      return;
    }
    const counts = {};
    state.items.forEach((i) => (counts[i.category] = (counts[i.category] || 0) + 1));
    const fams = {};
    state.items.forEach((i) => { const f = C.family(i.color); (fams[f] = fams[f] || []).push(i.color); });
    const bar = C.FAMILY_ORDER.filter((f) => fams[f]).map((f) => {
      const n = fams[f].length;
      return `<span style="flex:${n};background:${fams[f][0]}" title="${esc(C.colorName(fams[f][0]))} family: ${n}"></span>`;
    }).join('');
    const hasDemo = state.items.some((i) => i.demo);
    const chip = (v, t, n) => `<button class="chip" data-action="filter" data-value="${v}" aria-pressed="${state.filter === v}">${t}${n != null ? ` <span class="n">${n}</span>` : ''}</button>`;
    el.innerHTML = `
      <div class="page-head">
        <div><h1>Your closet</h1>
        <p class="muted">${state.items.length} piece${state.items.length === 1 ? '' : 's'} · about ${E.combos(state.items).toLocaleString()} outfit combinations</p></div>
        <div class="row">
          ${hasDemo ? `<button class="btn ghost" data-action="remove-demo">Remove demo pieces</button>` : ''}
          <button class="btn ghost" data-action="go-create">${I.spark} Create outfits</button>
          <button class="btn ghost" data-action="ask-missing">✦ What's missing? Ask Claude</button>
          <button class="btn primary" data-action="upload">${I.plus} Add photos</button>
        </div>
      </div>
      <div class="color-bar" role="img" aria-label="Colour mix of your closet">${bar}</div>
      <div class="toolbar">
        <div class="chips scroll" role="group" aria-label="Filter by type">
          ${chip('all', 'All', state.items.length)}${E.CAT_ORDER.map((c) => chip(c, E.CATS[c].plural, counts[c] || 0)).join('')}
        </div>
        <div class="tools">
          <input type="search" id="closet-search" placeholder="Search colour or name" value="${esc(state.search)}" aria-label="Search closet">
          <select id="closet-sort" aria-label="Sort">
            ${[['new', 'Newest'], ['color', 'Colour'], ['type', 'Type'], ['worn', 'Least worn']].map(([v, t]) => `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="closet-grid"></div>`;
    renderClosetGrid();
  }

  function sortedItems() {
    const q = state.search.trim().toLowerCase();
    const list = state.items.filter((it) => (state.filter === 'all' || it.category === state.filter) &&
      (!q || `${label(it)} ${E.CATS[it.category].label} ${C.colorName(it.color)} ${C.family(it.color)}`.toLowerCase().includes(q)));
    const hueKey = (it) => { const f = C.family(it.color); const h = C.hexToHsl(it.color); return C.NEUTRALS.has(f) ? h.l - 2 : h.h; };
    if (state.sort === 'color') list.sort((a, b) => hueKey(a) - hueKey(b));
    else if (state.sort === 'worn') list.sort((a, b) => (a.wornCount || 0) - (b.wornCount || 0));
    else if (state.sort === 'type') list.sort((a, b) => E.CAT_ORDER.indexOf(a.category) - E.CAT_ORDER.indexOf(b.category) || b.createdAt - a.createdAt);
    else list.sort((a, b) => b.createdAt - a.createdAt);
    return list;
  }

  function itemCard(it) {
    return `<button class="card item" data-action="edit" data-id="${esc(it.id)}">
      <div class="ph"><img src="${it.img}" alt="${esc(label(it))}" loading="lazy"></div>
      <div class="meta"><span class="dot" style="background:${it.color}"></span>${it.pattern && it.color2 !== it.color ? `<span class="dot" style="background:${it.color2}"></span>` : ''}<span class="nm" translate="no">${esc(label(it))}</span></div>
      <div class="sub">${E.CATS[it.category].label} · ${E.FORMALITY[it.formality]}${it.wornCount ? ` · worn ${it.wornCount}×` : ''}</div>
    </button>`;
  }

  function renderClosetGrid() {
    const g = $('#closet-grid');
    if (!g) return;
    const list = sortedItems();
    g.innerHTML = list.length ? `<div class="grid">${list.map(itemCard).join('')}</div>`
      : `<p class="empty-line muted">No pieces match. ${state.filter !== 'all' ? `<button class="link" data-action="upload">Add ${esc(E.CATS[state.filter].plural.toLowerCase())}</button>` : ''}</p>`;
  }

  /* ---------- create ---------- */
  function renderCreate() {
    const el = $('#view-create');
    if (!state.items.length) {
      el.innerHTML = `<div class="page-head"><div><h1>Create outfits</h1></div></div>` +
        emptyBlock('Nothing to style yet', 'Add a few photos of your clothes (at least one top and one bottom, or a dress) and TropFit will start building outfits.');
      return;
    }
    el.innerHTML = `
      <div class="page-head"><div><h1>Create outfits</h1>
        <p class="muted">Choose the occasion and weather. Lock pieces you love and swap the ones you don't.</p></div></div>
      <div class="create">
        <aside class="panel card" id="gen-panel" aria-label="Outfit settings"></aside>
        <div><div id="gen-note"></div><div class="outfits" id="results" aria-live="polite"></div></div>
      </div>`;
    renderPanel();
    if (!state.generatedOnce) generate(); else renderResults();
    // once you've used local weather, keep it up to date by itself
    if (state.wxAuto && Date.now() - state.wxAt > 30 * 60000) autoWeather();
  }

  function renderPanel() {
    const p = $('#gen-panel');
    if (!p) return;
    const chip = (group, val, text) => `<button type="button" class="chip" data-action="set-gen" data-group="${group}" data-value="${val}" aria-pressed="${state.gen[group] === val}">${text}</button>`;
    const locks = Object.entries(state.gen.locks).map(([slot, id]) => {
      const it = byId(id);
      return it ? `<span class="lock-chip"><img src="${it.img}" alt=""><span translate="no">${esc(label(it))}</span><button type="button" data-action="unlock" data-slot="${slot}" aria-label="Unlock ${esc(label(it))}">${I.x}</button></span>` : '';
    }).join('');
    p.innerHTML = `
      <div class="field"><span class="label">Occasion</span><div class="chips">${Object.entries(E.OCCASIONS).map(([k, o]) => chip('occasion', k, o.label)).join('')}</div></div>
      <div class="field"><span class="label">Weather</span><div class="chips">${Object.entries(E.WEATHER).map(([k, w]) => chip('weather', k, `${w.icon} ${w.label}`)).join('')}</div>
        <button type="button" class="link" data-action="auto-weather">${I.pin} Use my local weather</button>
        ${state.wxNote ? `<span class="small muted">${esc(state.wxNote)}</span>` : ''}</div>
      <div class="field"><label class="label" for="palette-select">Colour palette</label>
        <select id="palette-select"><option value="any">Any — let TropFit decide</option>
        ${E.PALETTES.map((pl) => `<option value="${pl.id}" ${state.gen.palette === pl.id ? 'selected' : ''}>${esc(pl.name)}</option>`).join('')}</select></div>
      ${locks ? `<div class="field"><span class="label">Locked pieces</span><div class="locks">${locks}</div></div>` : ''}
      <button type="button" class="btn primary block" data-action="generate">${I.spark} ${state.generatedOnce ? 'Shuffle outfits' : 'Generate outfits'}</button>`;
  }

  function genOpts() {
    for (const [s, id] of Object.entries(state.gen.locks)) { const it = byId(id); if (!it || it.category !== s) delete state.gen.locks[s]; }
    return { occasion: state.gen.occasion, weather: state.gen.weather, palette: E.PALETTES.find((p) => p.id === state.gen.palette) || null,
      locks: { ...state.gen.locks }, count: 6 };
  }
  const toView = (o) => ({ ids: Object.fromEntries(Object.entries(o.pieces).map(([s, it]) => [s, it.id])), total: o.total, scheme: o.scheme, good: o.good, warn: o.warn });
  const resolve = (ids) => Object.fromEntries(Object.entries(ids).map(([s, id]) => [s, byId(id)]).filter(([, it]) => it));
  const outfitKey = (ids) => E.ORDER.filter((s) => ids[s]).map((s) => ids[s]).join('|');

  function generate() {
    const res = E.generate(state.items, genOpts());
    state.results = res.outfits.map(toView);
    state.genNote = res.message || res.note || '';
    state.generatedOnce = true;
    renderPanel();
    renderResults();
  }

  function renderResults() {
    const r = $('#results'), n = $('#gen-note');
    if (!r) return;
    n.innerHTML = state.genNote ? `<p class="note">${esc(state.genNote)}${state.results.length ? '' : ` <button class="link" data-action="upload">Add photos</button>`}</p>` : '';
    r.innerHTML = state.results.map((o, i) => outfitCard(o, i, 'result')).join('');
  }

  function outfitCard(o, idx, mode) {
    const slots = E.ORDER.filter((s) => o.ids[s]);
    const bigs = slots.filter((s) => s !== 'shoes' && s !== 'acc');
    const smalls = slots.filter((s) => s === 'shoes' || s === 'acc');
    const savedKeys = new Set(state.saved.map((s) => outfitKey(s.ids)));
    const isSaved = savedKeys.has(outfitKey(o.ids));
    const tile = (slot) => {
      const it = byId(o.ids[slot]);
      const big = bigs.includes(slot);
      const span = big ? 6 / bigs.length : 6 / smalls.length;
      const locked = mode === 'result' && it && state.gen.locks[slot] === it.id;
      const acts = mode === 'result' && it ? `<div class="tile-acts">
          <button type="button" class="mini ${locked ? 'on' : ''}" data-action="lock" data-o="${idx}" data-slot="${slot}" aria-pressed="${!!locked}" aria-label="${locked ? 'Unlock' : 'Lock'} ${esc(label(it))}" title="${locked ? 'Unlock' : 'Keep this piece when shuffling'}">${locked ? I.lock : I.unlock}</button>
          <button type="button" class="mini" data-action="swap" data-o="${idx}" data-slot="${slot}" aria-label="Swap ${esc(label(it))}" title="Swap for the next best match">${I.swap}</button>
        </div>` : '';
      return `<div class="tile ${big ? 'big' : 'small'} ${locked ? 'locked' : ''}" style="grid-column:span ${span}">
        ${it ? `<img src="${it.img}" alt="${esc(label(it))}">` : `<div class="missing">Piece removed</div>`}
        <span class="tag">${it ? `<span translate="no">${esc(label(it))}</span>` : E.CATS[slot].label}</span>${acts}</div>`;
    };
    const sw = slots.map((s) => byId(o.ids[s])).filter(Boolean)
      .map((it) => `<span class="sw" style="background:${it.color}" title="${esc(C.colorName(it.color))}"></span>`).join('');
    const meta = mode === 'saved' ? `<p class="small muted">${esc(E.OCCASIONS[o.occasion].label)} · ${esc(E.WEATHER[o.weather].label)} · saved ${fmtDate(o.createdAt)}</p>` : '';
    const acts = mode === 'result'
      ? `<button type="button" class="btn ghost sm ${isSaved ? 'saved' : ''}" data-action="save" data-o="${idx}" aria-pressed="${isSaved}">${I.heart} ${isSaved ? 'Saved' : 'Save'}</button>
         <button type="button" class="btn ghost sm" data-action="wear" data-o="${idx}">${I.check} Wear today</button>`
      : `<button type="button" class="btn ghost sm" data-action="wear-saved" data-id="${esc(o.id)}">${I.check} Wear today</button>
         <button type="button" class="btn ghost sm" data-action="restyle" data-id="${esc(o.id)}">${I.spark} Restyle</button>
         <button type="button" class="btn ghost sm danger" data-action="unsave" data-id="${esc(o.id)}" aria-label="Remove saved outfit">${I.trash}</button>`;
    return `<article class="card outfit">
      <div class="lay">${slots.map(tile).join('')}</div>
      <div class="o-body">
        <div class="o-top"><div class="palette" aria-label="Outfit colours">${sw}</div><span class="score" title="How well the outfit follows the styling rules">${o.total}% match</span></div>
        <h3 class="scheme">${esc(o.scheme)}</h3>${meta}
        <ul class="reasons">${o.good.map((r) => `<li class="ok">${I.check}<span>${esc(r)}</span></li>`).join('')}${o.warn.map((r) => `<li class="warn">${I.warn}<span>${esc(r)}</span></li>`).join('')}</ul>
        <div class="o-acts">${acts}</div>
      </div></article>`;
  }

  function swap(idx, slot) {
    const o = state.results[idx];
    if (!o) return;
    const pieces = resolve(o.ids);
    const alts = E.alternatives(state.items, pieces, slot, genOpts());
    if (!alts.length) { toast(`You have no other ${E.CATS[slot].noun} to swap in.`); return; }
    const tried = (o._tried = o._tried || {});
    const seen = (tried[slot] = tried[slot] || [o.ids[slot]]);
    let next = alts.find((a) => !seen.includes(a.pieces[slot].id));
    if (!next) { tried[slot] = [o.ids[slot]]; next = alts[0]; }
    tried[slot].push(next.pieces[slot].id);
    state.results[idx] = Object.assign(toView(next), { _tried: tried });
    if (state.gen.locks[slot] === o.ids[slot]) delete state.gen.locks[slot];
    renderPanel();
    renderResults();
  }

  function toggleLock(idx, slot) {
    const o = state.results[idx];
    if (!o) return;
    const id = o.ids[slot];
    if (state.gen.locks[slot] === id) { delete state.gen.locks[slot]; toast('Unlocked'); }
    else {
      state.gen.locks[slot] = id;
      if (slot === 'dress') { delete state.gen.locks.top; delete state.gen.locks.bottom; }
      if (slot === 'top' || slot === 'bottom') delete state.gen.locks.dress;
      toast('Locked. Hit “Shuffle outfits” to rebuild around it.');
    }
    renderPanel();
    renderResults();
  }

  async function saveOutfit(idx) {
    const o = state.results[idx];
    if (!o) return;
    const key = outfitKey(o.ids);
    const existing = state.saved.find((s) => outfitKey(s.ids) === key);
    if (existing) { await removeSaved(existing.id, true); renderResults(); return; }
    const rec = { id: uid(), ids: { ...o.ids }, total: o.total, scheme: o.scheme, good: o.good.slice(), warn: o.warn.slice(),
      occasion: state.gen.occasion, weather: state.gen.weather, createdAt: Date.now() };
    try { await S.put('outfits', rec); } catch (e) { toast('Couldn’t save the outfit. Your browser storage may be full.'); return; }
    window.TropVerse.log('tropfit', 'Saved an outfit', '');
    state.saved.unshift(rec);
    $('#saved-count').textContent = String(state.saved.length);
    renderResults();
    toast('Saved to your outfits ♥');
  }

  async function removeSaved(id, quiet) {
    await S.del('outfits', id);
    state.saved = state.saved.filter((s) => s.id !== id);
    $('#saved-count').textContent = state.saved.length ? String(state.saved.length) : '';
    if (!quiet || state.view === 'saved') { if (state.view === 'saved') renderSaved(); }
    toast('Removed from saved outfits');
  }

  async function wear(ids) {
    const now = Date.now();
    const today = new Date().toDateString();
    const list = ids.map(byId).filter(Boolean);
    if (!list.length) return;
    if (list.every((it) => it.lastWorn && new Date(it.lastWorn).toDateString() === today)) { toast('Already logged for today.'); return; }
    list.forEach((it) => { it.wornCount = (it.wornCount || 0) + 1; it.lastWorn = now; });
    try { await S.putMany('items', list); } catch (e) { toast('Couldn’t update your closet.'); return; }
    toast('Logged as worn today. These pieces will rest for a few days.');
  }

  /* ---------- palettes ---------- */
  const RULES = [
    ['Neutrals are the foundation', 'Black, white, grey, navy, denim, cream, beige, camel and brown go with nearly everything, so they anchor most outfits.'],
    ['One accent beats three', 'A single colour against neutrals reads as intentional. Two bright colours are only paired when they harmonise; three get penalised.'],
    ['Colour-wheel harmony', 'Neighbouring hues (analogous) and shades of one colour blend naturally. Opposites (complementary) work best when one is muted.'],
    ['Light and dark contrast', 'Some contrast between pieces looks sharper than everything at the same depth, unless it is a deliberate tonal look.'],
    ['One print at a time', 'A single pattern makes a statement. Two usually fight, so prints are paired with solids.'],
    ['Matching dressiness', 'Every piece is rated from sporty to formal. Outfits keep pieces close to each other and to the occasion.'],
    ['Dressed for the weather', 'Coats and warm layers when it is cold, light pieces and no outer layer when it is hot.'],
    ['Rotation', 'Pieces you wore in the last few days are gently pushed back, so your whole closet gets worn.']
  ];
  function renderPalettes() {
    const el = $('#view-palettes');
    el.innerHTML = `
      <div class="page-head"><div><h1>Palettes</h1>
        <p class="muted">Colour combinations stylists rely on. See which ones your closet can already pull off.</p></div></div>
      <div class="pal-grid">${E.PALETTES.map((pl) => {
        const match = state.items.filter((it) => E.inPalette(it, pl));
        const ok = E.canBuildFrom(match);
        return `<article class="card pal">
          <div class="pal-sw">${pl.swatches.map((c) => `<span style="background:${c}"></span>`).join('')}</div>
          <div class="pal-body">
            <h3>${esc(pl.name)}</h3><p class="muted">${esc(pl.desc)}</p>
            <div class="pal-foot"><div class="pal-thumbs">${match.slice(0, 6).map((it) => `<img src="${it.img}" alt="${esc(label(it))}" title="${esc(label(it))}">`).join('')}</div>
            <span class="small muted">${match.length} of your piece${match.length === 1 ? '' : 's'}</span></div>
            <button type="button" class="btn ${ok ? 'primary' : 'ghost'} block" data-action="use-palette" data-id="${pl.id}" ${state.items.length ? '' : 'disabled'}>${ok ? 'Style this palette' : 'Try it anyway'}</button>
          </div></article>`;
      }).join('')}</div>
      <h2 class="section-title">How the outfit brain works</h2>
      <div class="rules">${RULES.map(([t, d], i) => `<div class="rule card"><span class="rule-n">${i + 1}</span><h3>${t}</h3><p class="muted">${d}</p></div>`).join('')}</div>`;
  }

  /* ---------- saved ---------- */
  function renderSaved() {
    const el = $('#view-saved');
    if (!state.saved.length) {
      el.innerHTML = `<div class="page-head"><div><h1>Saved outfits</h1></div></div>
        <div class="empty card"><div class="empty-ic">${I.heart}</div><h2>No saved outfits yet</h2>
        <p class="muted">Tap “Save” on any outfit you like and it will be kept here.</p>
        <div class="row center"><button class="btn primary" data-action="go-create">${I.spark} Create outfits</button></div></div>`;
      return;
    }
    el.innerHTML = `<div class="page-head"><div><h1>Saved outfits</h1><p class="muted">${state.saved.length} outfit${state.saved.length === 1 ? '' : 's'} you love.</p></div></div>
      <div class="outfits wide">${state.saved.map((o, i) => outfitCard(o, i, 'saved')).join('')}</div>`;
  }

  /* ---------- uploading ---------- */
  async function handleFiles(fileList) {
    if ($('#item-dlg').open) { toast('Finish the piece you’re editing first.'); return; }
    const files = [...(fileList || [])];
    const imgs = files.filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(f.name));
    if (!imgs.length) { toast('Please choose image files (JPG, PNG or WebP).'); return; }
    if (imgs.length > 1) toast(`Reading ${imgs.length} photos…`, 8000);
    const drafts = [], failed = [];
    for (const f of imgs) {
      try {
        const { canvas, dataUrl } = await C.loadImage(f);
        const ex = C.extract(canvas);
        drafts.push({ id: uid(), img: dataUrl, category: 'top', color: ex.color, color2: ex.color2, pattern: ex.patterned,
          formality: 2, warmth: 2, name: '', createdAt: Date.now(), wornCount: 0, lastWorn: 0 });
      } catch (e) { failed.push(f.name); }
    }
    if (failed.length) toast(`Couldn’t read ${failed.length === 1 ? failed[0] : failed.length + ' files'}. HEIC photos: export them as JPG first.`, 6000);
    else if (imgs.length > 1) $('#toast').classList.remove('show');
    if (!drafts.length) return;
    prepDraft(drafts[0]);
    openItem(drafts[0], { isNew: true, queue: drafts, index: 0 });
  }
  function prepDraft(d) {
    const cat = state.lastCat || (state.filter !== 'all' ? state.filter : 'top');
    d.category = cat;
    d.formality = E.DEFAULTS[cat].formality;
    d.warmth = E.DEFAULTS[cat].warmth;
  }

  /* ---------- item dialog ---------- */
  const dlg = $('#item-dlg');
  let ds = null;

  function openItem(item, opt = {}) {
    ds = { draft: { ...item }, isNew: !!opt.isNew, queue: opt.queue || null, index: opt.index || 0, target: 'color',
      touched: opt.isNew ? {} : { formality: true, warmth: true }, canvas: null, saved: (ds && ds.queue === opt.queue && ds.saved) || 0 };
    fillDialog();
    if (!dlg.open) dlg.showModal();
    $('#dlg-save').focus({ preventScroll: true });
  }

  function fillDialog() {
    const d = ds.draft;
    $('#dlg-title').textContent = ds.isNew ? 'New piece' : 'Edit piece';
    $('#dlg-step').textContent = ds.queue && ds.queue.length > 1 ? `${ds.index + 1} of ${ds.queue.length}` : '';
    const img = $('#dlg-img');
    img.src = d.img; img.alt = label(d);
    const src = d.img;
    const im = new Image();
    im.onload = () => {
      if (!ds || ds.draft.img !== src) return;
      const c = document.createElement('canvas');
      c.width = im.naturalWidth; c.height = im.naturalHeight;
      c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0);
      ds.canvas = c;
    };
    im.src = src;
    $('#f-name').value = d.name || '';
    renderDlgChips();
    updateColorUI();
    $('#dlg-delete').hidden = ds.isNew;
    $('#dlg-outfit').hidden = ds.isNew;
    $('#dlg-skip').hidden = !ds.queue;
    $('#dlg-save').textContent = ds.queue && ds.index < ds.queue.length - 1 ? 'Save & next' : 'Save';
  }

  function renderDlgChips() {
    const d = ds.draft;
    const mk = (group, pairs, cur) => pairs.map(([v, t]) => `<button type="button" class="chip" data-action="dlg-chip" data-group="${group}" data-value="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('');
    $('#f-cat').innerHTML = mk('category', E.CAT_ORDER.map((c) => [c, E.CATS[c].label]), d.category);
    $('#f-pattern').innerHTML = mk('pattern', [['0', 'Solid'], ['1', 'Print / pattern']], d.pattern ? '1' : '0');
    $('#f-form').innerHTML = mk('formality', [1, 2, 3, 4, 5].map((n) => [n, E.FORMALITY[n]]), d.formality);
    $('#f-warm').innerHTML = mk('warmth', [1, 2, 3].map((n) => [n, E.WARMTH[n]]), d.warmth);
    $('#f-name').placeholder = autoName(d);
  }

  function updateColorUI() {
    const d = ds.draft;
    $('#f-color').value = d.color;
    $('#f-color2').value = d.color2 || d.color;
    $('#f-color-name').textContent = C.colorName(d.color);
    $('#f-color2-name').textContent = C.colorName(d.color2 || d.color);
    $$('.cpick').forEach((el) => el.classList.toggle('active', el.dataset.target === ds.target));
    $('#pick-target').textContent = ds.target === 'color' ? 'main' : 'second';
    $('#f-name').placeholder = autoName(d);
  }

  function dlgChip(group, value) {
    const d = ds.draft;
    if (group === 'category') {
      d.category = value;
      state.lastCat = value;
      if (!ds.touched.formality) d.formality = E.DEFAULTS[value].formality;
      if (!ds.touched.warmth) d.warmth = E.DEFAULTS[value].warmth;
    } else if (group === 'pattern') {
      d.pattern = value === '1';
      if (d.pattern) ds.target = 'color2';
      else ds.target = 'color';
      updateColorUI();
    } else {
      d[group] = Number(value);
      ds.touched[group] = true;
    }
    renderDlgChips();
  }

  async function saveDialog() {
    if (!ds) return false;
    const d = ds.draft;
    d.name = $('#f-name').value.trim().slice(0, 60);
    if (!d.color2) d.color2 = d.color;
    if (!d.pattern) d.color2 = d.color2 || d.color;
    const clean = cleanItem(d);
    if (!clean) { toast('Something is wrong with this piece’s photo. Try adding it again.'); return false; }
    try { await S.put('items', clean); } catch (e) { toast('Couldn’t save. Your browser storage may be full.'); return false; }
    const i = state.items.findIndex((x) => x.id === clean.id);
    if (i >= 0) state.items[i] = clean; else state.items.push(clean);
    ds.saved++;
    return clean;
  }

  function advance() {
    if (ds.queue && ds.index < ds.queue.length - 1) {
      const q = ds.queue, n = ds.index + 1;
      prepDraft(q[n]);
      openItem(q[n], { isNew: true, queue: q, index: n });
    } else {
      const added = ds.queue ? ds.saved : 0;
      closeDialog();
      if (added) toast(`Added ${added} piece${added === 1 ? '' : 's'} to your closet.`);
    }
    afterItemsChanged();
  }

  function closeDialog() {
    if (dlg.open) dlg.close();
    ds = null;
  }

  function requestClose() {
    if (!ds) { closeDialog(); return; }
    const left = ds.queue ? ds.queue.length - ds.index : 0;
    const added = ds.queue ? ds.saved : 0;
    closeDialog();
    if (left) toast(`${added ? `Added ${added}. ` : ''}${left} photo${left === 1 ? ' was' : 's were'} not added.`);
    afterItemsChanged();
  }

  function afterItemsChanged() {
    state.results = state.results.filter((o) => Object.values(o.ids).every(byId));
    if (state.view === 'closet') render();
    else if (state.view === 'create' && !$('#results')) render();
    else if (state.view !== 'create') render();
    else { renderPanel(); renderResults(); }
  }

  async function deleteItem() {
    if (!ds) return;
    const d = ds.draft;
    if (!confirm(`Delete “${label(d)}”? This can’t be undone.`)) return;
    await S.del('items', d.id);
    state.items = state.items.filter((i) => i.id !== d.id);
    Object.keys(state.gen.locks).forEach((s) => { if (state.gen.locks[s] === d.id) delete state.gen.locks[s]; });
    closeDialog();
    afterItemsChanged();
    toast('Piece deleted.');
  }

  $('#item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (await saveDialog()) advance();
  });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); requestClose(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg && !(ds && ds.queue)) requestClose(); });
  $('#f-color').addEventListener('input', (e) => { if (ds) { ds.draft.color = e.target.value; ds.target = 'color'; updateColorUI(); } });
  $('#f-color2').addEventListener('input', (e) => { if (ds) { ds.draft.color2 = e.target.value; ds.target = 'color2'; updateColorUI(); } });
  $$('.cpick').forEach((el) => el.addEventListener('pointerdown', () => { if (ds) { ds.target = el.dataset.target; updateColorUI(); } }));
  $('#f-name').addEventListener('input', (e) => { if (ds) $('#dlg-img').alt = e.target.value || autoName(ds.draft); });
  $('#dlg-img').addEventListener('click', (e) => {
    if (!ds || !ds.canvas) return;
    const img = e.currentTarget, r = img.getBoundingClientRect(), c = ds.canvas;
    const sc = Math.min(r.width / c.width, r.height / c.height);
    const ox = (r.width - c.width * sc) / 2, oy = (r.height - c.height * sc) / 2;
    const x = (e.clientX - r.left - ox) / sc, y = (e.clientY - r.top - oy) / sc;
    if (x < 0 || y < 0 || x >= c.width || y >= c.height) return;
    const hex = C.sampleAt(c, x, y, Math.max(2, Math.round(c.width / 120)));
    ds.draft[ds.target] = hex;
    if (ds.target === 'color' && !ds.draft.pattern) ds.draft.color2 = hex;
    updateColorUI();
    toast(`Picked ${C.colorName(hex).toLowerCase()} as the ${ds.target === 'color' ? 'main' : 'second'} colour.`, 1800);
  });

  /* ---------- data: demo, backup, wipe ---------- */
  async function loadDemo() {
    if (state.items.some((i) => i.demo)) { toast('The demo closet is already loaded.'); go('closet'); return; }
    const items = D.build(uid);
    try { await S.putMany('items', items); } catch (e) { toast('Couldn’t load the demo — storage is unavailable.'); return; }
    state.items.push(...items);
    state.generatedOnce = false;
    go('closet');
    toast(`Added ${items.length} demo pieces. Head to Create to see outfits.`);
  }
  async function removeDemo() {
    const ids = state.items.filter((i) => i.demo).map((i) => i.id);
    if (!ids.length) return;
    if (!confirm(`Remove the ${ids.length} demo pieces from your closet?`)) return;
    await S.delMany('items', ids);
    state.items = state.items.filter((i) => !i.demo);
    state.generatedOnce = false;
    afterItemsChanged();
    toast('Demo pieces removed.');
  }
  function exportData() {
    if (!state.items.length && !state.saved.length) { toast('Your closet is empty. Nothing to export yet.'); return; }
    const data = { app: 'tropfit', version: 1, exportedAt: new Date().toISOString(), items: state.items, outfits: state.saved };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tropfit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Backup downloaded.');
  }
  async function importData(file) {
    try {
      if (file.size > 300 * 1024 * 1024) throw new Error('too big');
      const data = JSON.parse(await file.text());
      if (!data || data.app !== 'tropfit' || !Array.isArray(data.items)) throw new Error('not tropfit');
      const items = data.items.map(cleanItem).filter(Boolean);
      const outfits = (Array.isArray(data.outfits) ? data.outfits : []).map(cleanOutfit).filter(Boolean);
      await S.putMany('items', items);
      await S.putMany('outfits', outfits);
      await loadAll();
      state.generatedOnce = false;
      render();
      const skipped = data.items.length - items.length;
      toast(`Imported ${items.length} piece${items.length === 1 ? '' : 's'} and ${outfits.length} outfit${outfits.length === 1 ? '' : 's'}${skipped ? ` (${skipped} invalid skipped)` : ''}.`, 5000);
    } catch (e) {
      toast('That file isn’t a valid TropFit backup.');
    }
  }
  async function wipe() {
    if (!state.items.length && !state.saved.length) { toast('Already empty.'); return; }
    if (!confirm('Delete your whole closet and all saved outfits from this browser? This can’t be undone. Tip: export a backup first.')) return;
    await S.clear('items'); await S.clear('outfits');
    state.items = []; state.saved = []; state.results = []; state.gen.locks = {}; state.generatedOnce = false;
    go('closet');
    toast('Everything deleted.');
  }

  /* ---------- local weather (Open-Meteo, no key needed) ---------- */
  function autoWeather() {
    if (!navigator.geolocation) { toast('Location isn’t available in this browser. Pick the weather manually.'); return; }
    state.wxAt = Date.now();
    state.wxNote = 'Finding your weather…'; renderPanel();
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude.toFixed(2), lon = pos.coords.longitude.toFixed(2);
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature`);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        const t = j.current && (j.current.apparent_temperature != null ? j.current.apparent_temperature : j.current.temperature_2m);
        if (typeof t !== 'number') throw new Error('no temp');
        state.gen.weather = t >= 23 ? 'hot' : t >= 13 ? 'mild' : 'cold';
        state.wxAuto = true;
        state.wxNote = `Feels like ${Math.round(t)}°C / ${Math.round(t * 9 / 5 + 32)}°F near you.`;
        savePrefs();
        if (state.view === 'create') generate();
      } catch (e) {
        state.wxNote = '';
        toast('Couldn’t fetch the weather. Pick it manually.');
        renderPanel();
      }
    }, () => { state.wxNote = ''; state.wxAuto = false; savePrefs(); renderPanel(); toast('Location permission was denied. Pick the weather manually.'); },
    { timeout: 12000, maximumAge: 30 * 60000 });
  }

  // the closet as a short text list (no photos), for your own Claude chat
  function askMissing() {
    const lines = state.items.slice(0, 80).map((it) => `- ${label(it)} (${E.CATS[it.category].label}, ${C.colorName(it.color)}, ${E.FORMALITY[it.formality]})`);
    window.TropVerse.askClaude(`This is my closet:\n${lines.join('\n')}\n\nName the 3 pieces I'm missing that would make the most new outfits with what I have. One line each: the piece, its colour, and what it goes with. Keep it short.`);
  }

  /* ---------- menu ---------- */
  function setMenu(open) {
    $('#menu').hidden = !open;
    $('#menu-btn').setAttribute('aria-expanded', String(open));
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.menu-wrap')) setMenu(false);
    const t = e.target.closest('[data-action]');
    if (!t || t.disabled) return;
    const a = t.dataset.action;
    if (t.closest('#menu')) setMenu(false);
    const idx = t.dataset.o != null ? Number(t.dataset.o) : -1;
    switch (a) {
      case 'menu': setMenu($('#menu').hidden); break;
      case 'upload': $('#file-input').click(); break;
      case 'demo': loadDemo(); break;
      case 'remove-demo': removeDemo(); break;
      case 'export': exportData(); break;
      case 'import': $('#import-input').click(); break;
      case 'wipe': wipe(); break;
      case 'go-create': go('create'); break;
      case 'filter': state.filter = t.dataset.value; render(); break;
      case 'edit': { const it = byId(t.dataset.id); if (it) openItem(it); break; }
      case 'set-gen': state.gen[t.dataset.group] = t.dataset.value; if (t.dataset.group === 'weather') state.wxAuto = false; if (t.dataset.group === 'weather') state.wxNote = ''; savePrefs(); generate(); break;
      case 'auto-weather': autoWeather(); break;
      case 'ask-missing': askMissing(); break;
      case 'generate': generate(); break;
      case 'unlock': delete state.gen.locks[t.dataset.slot]; renderPanel(); renderResults(); break;
      case 'lock': toggleLock(idx, t.dataset.slot); break;
      case 'swap': swap(idx, t.dataset.slot); break;
      case 'save': saveOutfit(idx); break;
      case 'wear': if (state.results[idx]) wear(Object.values(state.results[idx].ids)); break;
      case 'wear-saved': { const o = state.saved.find((s) => s.id === t.dataset.id); if (o) wear(Object.values(o.ids)); break; }
      case 'unsave': removeSaved(t.dataset.id); break;
      case 'restyle': {
        const o = state.saved.find((s) => s.id === t.dataset.id);
        if (!o) break;
        state.gen.locks = {};
        Object.entries(o.ids).forEach(([s, id]) => { if (byId(id) && s !== 'acc' && s !== 'shoes') state.gen.locks[s] = id; });
        state.gen.occasion = o.occasion; state.gen.weather = o.weather;
        state.generatedOnce = false;
        go('create');
        toast('Kept the main pieces locked. Shuffling shoes and accessories.');
        break;
      }
      case 'use-palette': state.gen.palette = t.dataset.id; savePrefs(); state.generatedOnce = false; go('create'); break;
      case 'dlg-close': requestClose(); break;
      case 'dlg-skip': if (ds) advance(); break;
      case 'dlg-delete': deleteItem(); break;
      case 'dlg-chip': if (ds) dlgChip(t.dataset.group, t.dataset.value); break;
      case 'dlg-outfit': (async () => {
        const saved = await saveDialog();
        if (!saved) return;
        closeDialog();
        state.gen.locks = { [saved.category]: saved.id };
        state.generatedOnce = false;
        go('create');
      })(); break;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#menu').hidden) { setMenu(false); $('#menu-btn').focus(); }
    const t = e.target.closest && e.target.closest('[role="button"][data-action]');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'closet-search') { state.search = e.target.value; renderClosetGrid(); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'closet-sort') { state.sort = e.target.value; savePrefs(); renderClosetGrid(); }
    if (e.target.id === 'palette-select') { state.gen.palette = e.target.value; savePrefs(); generate(); }
  });
  $('#file-input').addEventListener('change', (e) => { const f = e.target.files; handleFiles(f).finally(() => { e.target.value = ''; }); });
  $('#import-input').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) importData(f).finally(() => { e.target.value = ''; }); });

  // drag & drop anywhere
  let dragDepth = 0;
  const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  window.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth++; $('#drop-overlay').hidden = false; });
  window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener('dragleave', (e) => { if (!hasFiles(e)) return; dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $('#drop-overlay').hidden = true; });
  window.addEventListener('drop', (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth = 0; $('#drop-overlay').hidden = true; handleFiles(e.dataTransfer.files); });
  // paste an image
  window.addEventListener('paste', (e) => {
    const el = document.activeElement;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
    const files = e.clipboardData && [...e.clipboardData.files].filter((f) => /^image\//.test(f.type));
    if (files && files.length) { e.preventDefault(); handleFiles(files); }
  });
  window.addEventListener('hashchange', route);

  /* ---------- start ---------- */
  async function loadAll() {
    const [items, saved] = await Promise.all([S.getAll('items'), S.getAll('outfits')]);
    state.items = items.map(cleanItem).filter(Boolean);
    state.saved = saved.map(cleanOutfit).filter(Boolean).sort((a, b) => b.createdAt - a.createdAt);
  }
  async function init() {
    try { await loadAll(); } catch (e) { console.error(e); toast('Couldn’t read your saved closet.'); }
    if (S.memory) toast('Browser storage is unavailable (private mode?). Your closet will only last for this visit.', 7000);
    else if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    route();
  }
  init();
})();
