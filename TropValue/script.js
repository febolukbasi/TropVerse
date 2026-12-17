(function () {
  'use strict';

  // ---------- Settings ----------
  const DEFAULTS = { root: 16, parent: 16, vpw: 1440, vph: 900, decimals: 4 };
  const STORAGE_KEY = 'px-em-rem-settings';

  const $ = (id) => document.getElementById(id);
  const settingInputs = {
    root: $('root'),
    parent: $('parent'),
    vpw: $('vpw'),
    vph: $('vph'),
    decimals: $('decimals')
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      Object.keys(DEFAULTS).forEach((k) => {
        if (saved[k] === undefined) return;
        const v = Number(saved[k]);
        const ok = k === 'decimals' ? Number.isInteger(v) && v >= 0 && v <= 8 : Number.isFinite(v) && v > 0;
        if (ok) settingInputs[k].value = v;
      });
    } catch (e) { /* storage unavailable — use defaults */ }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(getSettings()));
    } catch (e) { /* ignore */ }
  }

  function positive(input, fallback) {
    const v = parseFloat(input.value);
    const ok = Number.isFinite(v) && v > 0;
    input.parentElement.classList.toggle('invalid', !ok && input.value !== '');
    return ok ? v : fallback;
  }

  function getSettings() {
    let d = parseInt(settingInputs.decimals.value, 10);
    if (!Number.isFinite(d) || d < 0) d = DEFAULTS.decimals;
    if (d > 8) d = 8;
    return {
      root: positive(settingInputs.root, DEFAULTS.root),
      parent: positive(settingInputs.parent, DEFAULTS.parent),
      vpw: positive(settingInputs.vpw, DEFAULTS.vpw),
      vph: positive(settingInputs.vph, DEFAULTS.vph),
      decimals: d
    };
  }

  // ---------- Units ----------
  // Each unit: how many px is "1 unit", given settings.
  const UNITS = [
    { id: 'px',   label: 'Pixels',            perPx: () => 1 },
    { id: 'em',   label: 'EM',                perPx: (s) => s.parent },
    { id: 'rem',  label: 'REM',               perPx: (s) => s.root },
    { id: '%',    label: 'Percent (font)',    perPx: (s) => s.parent / 100 },
    { id: 'pt',   label: 'Points',            perPx: () => 96 / 72 },
    { id: 'pc',   label: 'Picas',             perPx: () => 16 },
    { id: 'in',   label: 'Inches',            perPx: () => 96 },
    { id: 'cm',   label: 'Centimeters',       perPx: () => 96 / 2.54 },
    { id: 'mm',   label: 'Millimeters',       perPx: () => 96 / 25.4 },
    { id: 'Q',    label: 'Quarter-mm',        perPx: () => 96 / 101.6 },
    { id: 'vw',   label: 'Viewport width',    perPx: (s) => s.vpw / 100 },
    { id: 'vh',   label: 'Viewport height',   perPx: (s) => s.vph / 100 },
    { id: 'vmin', label: 'Viewport min',      perPx: (s) => Math.min(s.vpw, s.vph) / 100 },
    { id: 'vmax', label: 'Viewport max',      perPx: (s) => Math.max(s.vpw, s.vph) / 100 }
  ];
  const BIG = ['px', 'em', 'rem'];

  // Build "other units" inputs
  const otherGrid = $('otherUnits');
  UNITS.filter((u) => !BIG.includes(u.id)).forEach((u) => {
    const safeId = 'u-' + (u.id === '%' ? 'pct' : u.id);
    const wrap = document.createElement('div');
    wrap.className = 'field';
    wrap.innerHTML =
      '<label for="' + safeId + '">' + u.label + '</label>' +
      '<div class="unit-input"><input id="' + safeId + '" data-unit="' + u.id +
      '" type="number" step="any" inputmode="decimal"><span>' + u.id + '</span></div>';
    otherGrid.appendChild(wrap);
  });

  const unitInputs = Array.from(document.querySelectorAll('input[data-unit]'));

  // ---------- Formatting ----------
  function fmt(n, decimals) {
    if (!Number.isFinite(n)) return '';
    const fixed = n.toFixed(decimals);
    // Trim trailing zeros, and avoid "-0"
    let out = fixed.indexOf('.') >= 0 ? fixed.replace(/\.?0+$/, '') : fixed;
    if (out === '-0') out = '0';
    return out;
  }

  // ---------- State ----------
  let currentPx = 16; // source of truth

  function render(exceptInput) {
    const s = getSettings();
    unitInputs.forEach((input) => {
      if (input === exceptInput) return;
      const u = UNITS.find((x) => x.id === input.dataset.unit);
      input.value = currentPx === null ? '' : fmt(currentPx / u.perPx(s), s.decimals);
    });
    renderSnippet(s);
  }

  function renderSnippet(s) {
    const el = $('snippet');
    if (currentPx === null) { el.textContent = 'font-size: …;'; return; }
    const rem = fmt(currentPx / s.root, s.decimals);
    el.textContent = 'font-size: ' + rem + 'rem; /* ' + fmt(currentPx, 2) + 'px */';
  }

  unitInputs.forEach((input) => {
    input.addEventListener('input', () => {
      const s = getSettings();
      const raw = input.value.trim();
      if (raw === '') {
        currentPx = null;
        render(input);
        return;
      }
      const v = parseFloat(raw);
      if (!Number.isFinite(v)) return;
      const u = UNITS.find((x) => x.id === input.dataset.unit);
      currentPx = v * u.perPx(s);
      render(input);
    });
    // Select all on focus for quick overwrite
    input.addEventListener('focus', () => input.select());
    // Normalise display on blur
    input.addEventListener('blur', () => render());
  });

  // ---------- Settings events ----------
  Object.values(settingInputs).forEach((input) => {
    input.addEventListener('input', () => {
      render();
      renderTable();
      renderClamp();
      saveSettings();
    });
  });

  $('useViewport').addEventListener('click', () => {
    settingInputs.vpw.value = window.innerWidth;
    settingInputs.vph.value = window.innerHeight;
    render(); renderClamp(); saveSettings();
    toast('Viewport set to ' + window.innerWidth + ' × ' + window.innerHeight);
  });

  $('reset').addEventListener('click', () => {
    Object.keys(DEFAULTS).forEach((k) => {
      settingInputs[k].value = DEFAULTS[k];
      settingInputs[k].parentElement.classList.remove('invalid');
    });
    currentPx = 16;
    render(); renderTable(); renderClamp(); saveSettings();
    toast('Settings reset');
  });

  // ---------- Clamp generator ----------
  const clampInputs = ['c-min', 'c-max', 'c-vmin', 'c-vmax'].map($);
  clampInputs.forEach((i) => i.addEventListener('input', renderClamp));

  function renderClamp() {
    const s = getSettings();
    const [minPx, maxPx, minVw, maxVw] = clampInputs.map((i) => parseFloat(i.value));
    const out = $('clampOut');
    const err = $('clampErr');

    const showErr = (msg) => { err.textContent = msg; err.hidden = false; out.textContent = '—'; };
    if (![minPx, maxPx, minVw, maxVw].every(Number.isFinite)) return showErr('Fill in all four values.');
    if (maxVw <= minVw) return showErr('Max viewport must be larger than min viewport.');
    err.hidden = true;

    const d = Math.max(s.decimals, 2);
    const slope = (maxPx - minPx) / (maxVw - minVw);
    const interceptPx = minPx - slope * minVw;
    const interceptRem = interceptPx / s.root;
    const vw = slope * 100;

    const lo = Math.min(minPx, maxPx) / s.root;
    const hi = Math.max(minPx, maxPx) / s.root;

    let preferred;
    if (Math.abs(vw) < 1e-9) {
      preferred = fmt(interceptRem, d) + 'rem';
    } else {
      const sign = vw < 0 ? ' - ' : ' + ';
      preferred = fmt(interceptRem, d) + 'rem' + sign + fmt(Math.abs(vw), d) + 'vw';
    }
    out.textContent = 'clamp(' + fmt(lo, d) + 'rem, ' + preferred + ', ' + fmt(hi, d) + 'rem)';
  }

  // ---------- Reference table ----------
  const TABLE_PX = [];
  for (let i = 1; i <= 32; i++) TABLE_PX.push(i);
  [36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 88, 96, 112, 128, 144, 160, 192, 256, 320, 384, 512, 640, 768, 1024, 1280, 1440, 1920]
    .forEach((n) => TABLE_PX.push(n));

  function renderTable() {
    const s = getSettings();
    const q = $('filter').value.trim();
    const rows = TABLE_PX
      .filter((px) => q === '' || String(px).indexOf(q) === 0)
      .map((px) => {
        const base = px === s.root ? ' class="base"' : '';
        return '<tr' + base + '>' +
          '<td>' + px + 'px</td>' +
          '<td>' + fmt(px / s.root, s.decimals) + 'rem</td>' +
          '<td>' + fmt(px / s.parent, s.decimals) + 'em</td>' +
          '<td>' + fmt(px / s.parent * 100, 2) + '%</td>' +
          '<td>' + fmt(px * 0.75, 2) + 'pt</td>' +
          '</tr>';
      });
    $('tableBody').innerHTML = rows.length
      ? rows.join('')
      : '<tr><td colspan="5" style="cursor:default">No matches</td></tr>';
  }

  $('filter').addEventListener('input', renderTable);

  $('tableBody').addEventListener('click', (e) => {
    const td = e.target.closest('td');
    if (!td || td.colSpan > 1) return;
    copy(td.textContent);
  });

  // ---------- Copy ----------
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => copy($(btn.dataset.copyTarget).textContent));
  });

  // Double-click a converter field to copy value + unit
  unitInputs.forEach((input) => {
    input.addEventListener('dblclick', () => {
      if (input.value !== '') copy(input.value + input.dataset.unit);
    });
  });

  function copy(text) {
    const done = () => toast('Copied: ' + text);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed — select and copy manually'); }
    document.body.removeChild(ta);
  }

  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
  }

  // ---------- Init ----------
  loadSettings();
  render();
  renderTable();
  renderClamp();
})();
