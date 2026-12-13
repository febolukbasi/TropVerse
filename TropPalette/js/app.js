/* TropPalette UI. Depends on js/color.js (window.TropColor). */
(function () {
  'use strict';

  const C = window.TropColor;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const MIN_SIZE = 2;
  const MAX_SIZE = 10;

  /* ================= Helpers ================= */

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  async function copyText(text, label) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (e) { /* fall through to the fallback below */ }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
    }
    toast(ok ? `Copied ${label || text}` : 'Copy failed. Select the text and copy it by hand.');
    return ok;
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v; // only used with static, trusted markup
      else if (k === 'style') node.style.cssText = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of [].concat(children)) if (c != null) node.append(c);
    return node;
  }

  const ICONS = {
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    unlock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    text: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg>',
    bg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>',
  };

  /* ================= State ================= */

  const state = {
    base: '#0F766E',
    mode: 'analogous',
    size: 5,
    palette: [], // [{hex, locked}]
    exportFormat: 'css',
    fg: '#1F2937',
    bg: '#F8FAFC',
    extracted: [],
  };

  /* ================= Hex text inputs ================= */

  /**
   * Wire a color picker and a hex text field together.
   * onChange(hex) is called with a normalised "#RRGGBB" value.
   */
  function bindColorPair(picker, text, errorEl, onChange) {
    const setInvalid = (bad) => {
      text.setAttribute('aria-invalid', bad ? 'true' : 'false');
      errorEl.textContent = bad ? 'Use a hex color such as #1A2B3C or #ABC.' : '';
    };
    picker.addEventListener('input', () => {
      const hex = C.normalizeHex(picker.value);
      text.value = hex;
      setInvalid(false);
      onChange(hex);
    });
    text.addEventListener('input', () => {
      const raw = text.value.trim();
      // Apply complete 6-digit codes live while typing. Shorthand (#ABC) is applied
      // on Enter or blur, so typing "#ABCDEF" doesn't flash "#AABBCC" halfway through.
      if (raw.replace(/^#/, '').length === 6) {
        const hex = C.normalizeHex(raw);
        if (hex) { setInvalid(false); picker.value = hex.toLowerCase(); onChange(hex); }
      }
    });
    const commit = () => {
      const hex = C.normalizeHex(text.value);
      if (hex) {
        setInvalid(false);
        text.value = hex;
        // Skip re-rendering when nothing changed. Re-rendering on blur would swap out
        // the button the user is clicking, and the click would be lost.
        if (picker.value.toLowerCase() === hex.toLowerCase()) return;
        picker.value = hex.toLowerCase();
        onChange(hex);
      } else {
        setInvalid(true);
      }
    };
    text.addEventListener('change', commit);
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } });
    return {
      set(hex) {
        text.value = hex;
        picker.value = hex.toLowerCase();
        setInvalid(false);
      },
    };
  }

  /* ================= Palette generator ================= */

  const baseCtl = bindColorPair($('#base-color'), $('#base-hex'), $('#base-hex-error'), (hex) => {
    state.base = hex;
  });

  function buildPalette({ keepLocks = true } = {}) {
    const fresh = C.harmony(state.base, state.mode, state.size);
    const next = fresh.map((hex, i) => {
      const old = state.palette[i];
      if (keepLocks && old && old.locked) return old;
      return { hex, locked: false };
    });
    state.palette = next;
    renderPalette();
  }

  function generate() {
    // A new random base, unless the user locked the swatch that holds the base color.
    const lockedBase = state.palette.find((p) => p.locked && p.hex === state.base);
    if (!lockedBase) {
      state.base = C.randomBase();
      baseCtl.set(state.base);
    }
    buildPalette();
  }

  function renderPalette() {
    const strip = $('#palette-strip');
    strip.style.setProperty('--n', state.palette.length);
    strip.replaceChildren();
    state.palette.forEach((item, i) => {
      const textColor = C.bestTextOn(item.hex);
      const onLight = textColor === '#000000';
      const hsl = C.hexToHsl(item.hex);
      const ratioWhite = C.formatRatio(C.contrastRatio(item.hex, '#FFFFFF'));
      const ratioBlack = C.formatRatio(C.contrastRatio(item.hex, '#000000'));

      const picker = el('input', {
        type: 'color', class: 'swatch-picker', value: item.hex.toLowerCase(), tabindex: '-1',
        'aria-hidden': 'true',
        oninput: (e) => {
          item.hex = C.normalizeHex(e.target.value);
          // Update this swatch live without rebuilding (keeps the native picker open).
          sw.style.background = item.hex;
          const tc = C.bestTextOn(item.hex);
          sw.style.color = tc;
          sw.style.setProperty('--swatch-bg', item.hex);
          sw.classList.toggle('on-light', tc === '#000000');
          hexBtn.textContent = item.hex;
          renderExport(); renderMatrix();
        },
        onchange: () => renderPalette(),
      });

      const hexBtn = el('button', {
        type: 'button', class: 'swatch-hex', text: item.hex,
        'aria-label': `Copy ${item.hex}`, title: 'Click to copy',
        onclick: () => copyText(item.hex),
      });

      const lockBtn = el('button', {
        type: 'button', class: 'swatch-btn', 'aria-pressed': item.locked ? 'true' : 'false',
        'aria-label': `${item.locked ? 'Unlock' : 'Lock'} ${item.hex}`,
        title: item.locked ? 'Unlock' : 'Lock (keeps this color when you generate)',
        html: item.locked ? ICONS.lock : ICONS.unlock,
        onclick: () => {
          item.locked = !item.locked;
          renderPalette();
          const again = $$('.swatch-btn[aria-pressed]', strip)[i];
          if (again) again.focus();
        },
      });

      const editBtn = el('button', {
        type: 'button', class: 'swatch-btn', 'aria-label': `Change ${item.hex}`, title: 'Change color',
        html: ICONS.edit,
        onclick: () => {
          if (typeof picker.showPicker === 'function') {
            try { picker.showPicker(); return; } catch (e) { /* fall back */ }
          }
          picker.click();
        },
      });

      const fgBtn = el('button', {
        type: 'button', class: 'swatch-btn', 'aria-label': `Use ${item.hex} as text color in the contrast checker`,
        title: 'Use as text color', html: ICONS.text,
        onclick: () => { setContrast(item.hex, null); goTo('#contrast'); },
      });
      const bgBtn = el('button', {
        type: 'button', class: 'swatch-btn', 'aria-label': `Use ${item.hex} as background in the contrast checker`,
        title: 'Use as background', html: ICONS.bg,
        onclick: () => { setContrast(null, item.hex); goTo('#contrast'); },
      });

      const sw = el('div', {
        class: 'swatch' + (onLight ? ' on-light' : ''),
        style: `background:${item.hex};color:${textColor};--swatch-bg:${item.hex}`,
        role: 'group', 'aria-label': `Color ${i + 1} of ${state.palette.length}: ${item.hex}${item.locked ? ', locked' : ''}`,
      }, [
        item.locked ? el('span', { class: 'swatch-locked-badge', text: 'Locked' }) : null,
        el('div', {}, [
          hexBtn,
          el('div', { class: 'swatch-meta', text: `HSL ${Math.round(hsl.h)} ${Math.round(hsl.s)}% ${Math.round(hsl.l)}%` }),
          el('div', { class: 'swatch-meta', text: `White ${ratioWhite} · Black ${ratioBlack}` }),
        ]),
        el('div', { class: 'swatch-tools' }, [lockBtn, editBtn, fgBtn, bgBtn]),
        picker,
      ]);
      strip.append(sw);
    });
    renderExport();
    renderMatrix();
  }

  function exportText(format) {
    const hexes = state.palette.map((p) => p.hex);
    if (format === 'css') {
      return ':root {\n' + hexes.map((h, i) => `  --color-${i + 1}: ${h};`).join('\n') + '\n}';
    }
    if (format === 'scss') return hexes.map((h, i) => `$color-${i + 1}: ${h};`).join('\n');
    if (format === 'json') return JSON.stringify(hexes, null, 2);
    return hexes.join(', ');
  }

  function renderExport() {
    $('#export-code').textContent = exportText(state.exportFormat);
  }

  function renderMatrix() {
    const table = $('#matrix');
    const hexes = state.palette.map((p) => p.hex);
    const dot = (h) => el('span', { class: 'dot', style: `background:${h}` });
    const head = el('tr', {}, [el('th', { scope: 'col', text: 'Text ↓ / Bg →' }),
      ...hexes.map((h) => el('th', { scope: 'col' }, [dot(h), h]))]);
    const rows = hexes.map((fg, r) => el('tr', {}, [
      el('th', { scope: 'row' }, [dot(fg), fg]),
      ...hexes.map((bg, c) => {
        if (r === c) return el('td', { class: 'same', text: '—', 'aria-label': 'Same color' });
        const ratio = C.contrastRatio(fg, bg);
        const pass = ratio >= 4.5;
        const large = ratio >= 3;
        return el('td', {
          style: `background:${bg};color:${fg}`,
          title: `${fg} on ${bg}`,
          'aria-label': `${fg} on ${bg}: ${C.formatRatio(ratio)} to 1, ${pass ? 'passes AA' : large ? 'large text only' : 'fails'}`,
        }, [C.formatRatio(ratio), el('small', { text: pass ? '✓ AA' : large ? 'Large' : '✕' })]);
      }),
    ]));
    table.replaceChildren(el('thead', {}, head), el('tbody', {}, rows));
  }

  function setupPalette() {
    $('#harmony').addEventListener('change', (e) => { state.mode = e.target.value; buildPalette(); });
    $('#palette-size').addEventListener('change', (e) => { state.size = +e.target.value; buildPalette(); });
    $('#generate-btn').addEventListener('click', generate);
    $('#apply-base-btn').addEventListener('click', () => {
      // Use the base field even if the user hasn't pressed Enter yet.
      const hex = C.normalizeHex($('#base-hex').value);
      if (!hex) { $('#base-hex').dispatchEvent(new Event('change')); $('#base-hex').focus(); return; }
      state.base = hex;
      baseCtl.set(hex);
      buildPalette({ keepLocks: true });
    });
    // Pressing Enter in the base field rebuilds the palette.
    $('#base-hex').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && C.normalizeHex($('#base-hex').value)) buildPalette();
    });
    $('#base-color').addEventListener('change', () => buildPalette());

    // Export tabs with arrow-key support.
    const tabs = $$('.export-tabs .tab');
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      $('#export-code').setAttribute('aria-labelledby', tab.id);
      state.exportFormat = tab.dataset.format;
      renderExport();
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = tabs.length - 1;
        if (j != null) { e.preventDefault(); select(tabs[j], true); }
      });
    });

    $('#copy-export').addEventListener('click', () => copyText(exportText(state.exportFormat), 'code'));
    $('#copy-link').addEventListener('click', () => {
      const url = new URL(window.location.href);
      url.hash = '';
      url.search = '';
      url.searchParams.set('p', state.palette.map((p) => p.hex.slice(1)).join('-'));
      url.searchParams.set('m', state.mode);
      copyText(url.toString(), 'share link');
    });

    // Space generates when focus is not inside a control.
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target;
      if (t.closest && t.closest('input, select, textarea, button, a, summary, [contenteditable], [tabindex], label')) return;
      e.preventDefault();
      generate();
      toast('New palette');
    });

    // Load a shared palette from ?p=...&m=...
    const params = new URLSearchParams(window.location.search);
    const shared = (params.get('p') || '').split('-').map((s) => C.normalizeHex(s)).filter(Boolean);
    const mode = params.get('m');
    if (mode && $(`#harmony option[value="${CSS.escape(mode)}"]`)) {
      state.mode = mode;
      $('#harmony').value = mode;
    }
    if (shared.length >= MIN_SIZE) {
      const list = shared.slice(0, MAX_SIZE);
      state.palette = list.map((hex) => ({ hex, locked: false }));
      state.size = list.length;
      state.base = list[0];
      $('#palette-size').value = String(list.length);
      baseCtl.set(state.base);
      renderPalette();
    } else {
      buildPalette({ keepLocks: false });
    }
  }

  /* ================= Image extraction ================= */

  const img = {
    canvas: null, ctx: null, small: null, ready: false,
  };

  function setupImage() {
    img.canvas = $('#image-canvas');
    img.ctx = img.canvas.getContext('2d', { willReadFrequently: true });
    const input = $('#file-input');
    const dz = $('#dropzone');

    input.addEventListener('change', () => {
      if (input.files && input.files[0]) loadFile(input.files[0]);
      input.value = ''; // allow choosing the same file again
    });

    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.add('dragging');
    }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, () => dz.classList.remove('dragging')));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFile(f);
    });
    // Stop the browser from opening a file dropped outside the drop zone.
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => { if (!dz.contains(e.target)) e.preventDefault(); });

    document.addEventListener('paste', (e) => {
      const items = (e.clipboardData && e.clipboardData.items) || [];
      for (const it of items) {
        if (it.kind === 'file' && it.type.startsWith('image/')) {
          const f = it.getAsFile();
          if (f) { e.preventDefault(); loadFile(f); goTo('#extract'); return; }
        }
      }
    });

    $('#change-image').addEventListener('click', () => input.click());

    const count = $('#extract-count');
    count.addEventListener('input', () => {
      $('#extract-count-out').textContent = count.value;
      if (img.ready) runExtraction();
    });

    // Eyedropper.
    const loupe = $('#loupe');
    const pixelAt = (e) => {
      const rect = img.canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - rect.left) / rect.width) * img.canvas.width);
      const y = Math.floor(((e.clientY - rect.top) / rect.height) * img.canvas.height);
      if (x < 0 || y < 0 || x >= img.canvas.width || y >= img.canvas.height) return null;
      const d = img.ctx.getImageData(x, y, 1, 1).data;
      return { hex: C.rgbToHex({ r: d[0], g: d[1], b: d[2] }), x: e.clientX - rect.left, y: e.clientY - rect.top, a: d[3] };
    };
    img.canvas.addEventListener('pointermove', (e) => {
      if (!img.ready || e.pointerType === 'touch') return;
      const p = pixelAt(e);
      if (!p) { loupe.style.display = 'none'; return; }
      loupe.style.display = 'block';
      loupe.style.left = p.x + 'px';
      loupe.style.top = p.y + 'px';
      loupe.style.background = p.hex;
    });
    img.canvas.addEventListener('pointerleave', () => { loupe.style.display = 'none'; });
    img.canvas.addEventListener('click', (e) => {
      if (!img.ready) return;
      const p = pixelAt(e);
      if (!p) return;
      if (p.a < 128) { toast('That spot is transparent'); return; }
      showPicked(p.hex);
    });
  }

  function showPicked(hex) {
    const info = $('#picked-info');
    info.replaceChildren(
      el('span', { class: 'picked-chip' }, [el('i', { style: `background:${hex}` }), hex]),
      ' ',
      el('button', { type: 'button', class: 'mini-btn', text: 'Copy', onclick: () => copyText(hex) }),
      ' ',
      el('button', { type: 'button', class: 'mini-btn', text: 'Add to palette', onclick: () => addToPalette(hex) }),
      ' ',
      el('button', { type: 'button', class: 'mini-btn', text: 'Text', 'aria-label': `Use ${hex} as text color`, onclick: () => { setContrast(hex, null); toast(`Text color set to ${hex}`); } }),
      ' ',
      el('button', { type: 'button', class: 'mini-btn', text: 'Background', 'aria-label': `Use ${hex} as background`, onclick: () => { setContrast(null, hex); toast(`Background set to ${hex}`); } }),
    );
  }

  function showImageError(msg) {
    $('#image-error').textContent = msg || '';
  }

  function loadFile(file) {
    showImageError('');
    if (!file.type || !file.type.startsWith('image/')) {
      showImageError('That file is not an image. Try a JPG, PNG, WebP, GIF or SVG.');
      return;
    }
    if (file.size > 40 * 1024 * 1024) {
      showImageError('That image is over 40 MB. Please use a smaller one.');
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      let w = image.naturalWidth, h = image.naturalHeight;
      if (!w || !h) { // some SVGs have no intrinsic size
        w = 800; h = 600;
      }
      // Display canvas, capped for memory.
      const maxDisplay = 1400;
      const scale = Math.min(1, maxDisplay / Math.max(w, h));
      img.canvas.width = Math.max(1, Math.round(w * scale));
      img.canvas.height = Math.max(1, Math.round(h * scale));
      img.ctx.clearRect(0, 0, img.canvas.width, img.canvas.height);
      img.ctx.drawImage(image, 0, 0, img.canvas.width, img.canvas.height);

      // Small canvas for fast extraction.
      const maxSmall = 160;
      const s2 = Math.min(1, maxSmall / Math.max(w, h));
      const small = document.createElement('canvas');
      small.width = Math.max(1, Math.round(w * s2));
      small.height = Math.max(1, Math.round(h * s2));
      const sctx = small.getContext('2d', { willReadFrequently: true });
      sctx.drawImage(image, 0, 0, small.width, small.height);
      try {
        img.small = sctx.getImageData(0, 0, small.width, small.height).data;
      } catch (e) {
        showImageError('This image could not be read. Try saving it as a PNG or JPG first.');
        return;
      }

      img.ready = true;
      $('#dropzone').hidden = true;
      $('#image-stage').hidden = false;
      $('#image-actions').hidden = false;
      $('#picked-info').textContent = 'Click the image to pick a color.';
      img.canvas.setAttribute('aria-label', (file.name ? `Uploaded image ${file.name}` : 'Uploaded image') + '. Click to pick a color.');
      runExtraction();
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      showImageError('This image could not be opened. The file may be damaged or in an unsupported format.');
    };
    image.src = url;
  }

  function runExtraction() {
    const k = +$('#extract-count').value;
    const colors = C.extractColors(img.small, k);
    state.extracted = colors;
    const box = $('#extracted');
    if (!colors.length) {
      box.replaceChildren(el('p', { class: 'muted small', text: 'No visible colors found. The image may be fully transparent.' }));
      $('#use-extracted').disabled = true;
      return;
    }
    box.replaceChildren(...colors.map(({ hex, share }) => {
      const pct = share * 100;
      const pctText = pct < 1 ? '<1%' : Math.round(pct) + '%';
      return el('div', { class: 'ex-row' }, [
        el('div', { class: 'ex-color', style: `background:${hex}` }),
        el('div', {}, [
          el('button', { type: 'button', class: 'swatch-hex ex-hex', text: hex, 'aria-label': `Copy ${hex}`, title: 'Click to copy', onclick: () => copyText(hex) }),
          el('div', { class: 'ex-share', text: `${pctText} of the image` }),
          el('div', { class: 'ex-bar' }, el('span', { style: `width:${Math.max(2, pct).toFixed(1)}%` })),
        ]),
        el('div', { class: 'ex-actions' }, [
          el('button', { type: 'button', class: 'mini-btn', text: 'Text', 'aria-label': `Use ${hex} as text color`, onclick: () => { setContrast(hex, null); toast(`Text color set to ${hex}`); } }),
          el('button', { type: 'button', class: 'mini-btn', text: 'Bg', 'aria-label': `Use ${hex} as background`, onclick: () => { setContrast(null, hex); toast(`Background set to ${hex}`); } }),
        ]),
      ]);
    }));
    if (colors.length < k) {
      box.append(el('p', { class: 'muted small', text: `This image only has ${colors.length} distinct color${colors.length === 1 ? '' : 's'}.` }));
    }
    $('#use-extracted').disabled = colors.length < MIN_SIZE;
  }

  function addToPalette(hex) {
    if (state.palette.length >= MAX_SIZE) {
      toast(`The palette is full (${MAX_SIZE} colors)`);
      return;
    }
    state.palette.push({ hex, locked: true });
    state.size = state.palette.length;
    $('#palette-size').value = String(state.size);
    renderPalette();
    toast(`Added ${hex} to the palette and locked it`);
  }

  function setupUseExtracted() {
    $('#use-extracted').addEventListener('click', () => {
      const list = state.extracted.slice(0, MAX_SIZE).map((c) => c.hex);
      if (list.length < MIN_SIZE) return;
      state.palette = list.map((hex) => ({ hex, locked: true }));
      state.size = list.length;
      state.base = list[0];
      baseCtl.set(state.base);
      $('#palette-size').value = String(list.length);
      renderPalette();
      goTo('#palette');
      toast('Image colors added and locked. Unlock any you want to replace.');
    });
  }

  /* ================= Contrast checker ================= */

  let fgCtl, bgCtl;

  function setContrast(fg, bg) {
    if (fg) { state.fg = C.normalizeHex(fg); fgCtl.set(state.fg); }
    if (bg) { state.bg = C.normalizeHex(bg); bgCtl.set(state.bg); }
    renderContrast();
  }

  function verdict(ratio) {
    if (ratio >= 7) return 'Excellent: passes AAA for all text';
    if (ratio >= 4.5) return 'Good: passes AA for all text';
    if (ratio >= 3) return 'Large text and UI parts only';
    return 'Fails: hard to read';
  }

  function renderContrast() {
    const ratio = C.contrastRatio(state.fg, state.bg);
    const res = C.wcagResults(ratio);
    $('#ratio-value').textContent = C.formatRatio(ratio) + ':1';
    $('#ratio-verdict').textContent = verdict(ratio);
    $('#ratio-verdict').style.color = ratio >= 4.5 ? 'var(--pass)' : 'var(--fail)';

    const pv = $('#preview');
    pv.style.background = state.bg;
    pv.style.color = state.fg;

    const items = [
      ['AA · Normal text', '4.5:1', res.aaNormal],
      ['AA · Large text', '3:1', res.aaLarge],
      ['AAA · Normal text', '7:1', res.aaaNormal],
      ['AAA · Large text', '4.5:1', res.aaaLarge],
      ['UI parts & icons', '3:1', res.ui],
    ];
    $('#results').replaceChildren(...items.map(([name, need, pass]) => el('div', { class: 'result' }, [
      el('div', {}, [el('span', { class: 'result-name', text: name }), el('span', { class: 'result-need', text: `Needs ${need}` })]),
      el('span', { class: 'badge ' + (pass ? 'pass' : 'fail'), text: pass ? '✓ Pass' : '✕ Fail' }),
    ])));

    // Suggestions: nearest passing text colors (and a background fix) when below a target.
    const box = $('#suggest');
    box.replaceChildren();
    const chips = [];
    const addChip = (label, hex, apply) => {
      if (!hex) return;
      const r = C.contrastRatio(apply === 'fg' ? hex : state.fg, apply === 'bg' ? hex : state.bg);
      const fg = apply === 'fg' ? hex : state.fg;
      const bg = apply === 'bg' ? hex : state.bg;
      chips.push(el('button', {
        type: 'button', class: 'suggest-chip',
        'aria-label': `${label}: change ${apply === 'fg' ? 'text' : 'background'} to ${hex}, ratio ${C.formatRatio(r)} to 1`,
        onclick: () => setContrast(apply === 'fg' ? hex : null, apply === 'bg' ? hex : null),
      }, [
        el('i', { style: `background:${bg};color:${fg}`, text: 'Aa' }),
        el('span', {}, [el('code', { text: hex }), ` · ${label} · ${C.formatRatio(r)}:1`]),
      ]));
    };
    if (!res.aaNormal) {
      addChip('AA text', C.suggestForeground(state.fg, state.bg, 4.5), 'fg');
      addChip('AA background', C.suggestForeground(state.bg, state.fg, 4.5), 'bg');
    }
    if (!res.aaaNormal) {
      addChip('AAA text', C.suggestForeground(state.fg, state.bg, 7), 'fg');
    }
    if (chips.length) {
      box.append(el('span', { class: 'suggest-title', text: 'Closest colors that pass (same hue, adjusted lightness):' }), ...chips);
    }
  }

  function setupContrast() {
    fgCtl = bindColorPair($('#fg-color'), $('#fg-hex'), $('#fg-hex-error'), (hex) => { state.fg = hex; renderContrast(); });
    bgCtl = bindColorPair($('#bg-color'), $('#bg-hex'), $('#bg-hex-error'), (hex) => { state.bg = hex; renderContrast(); });
    $('#swap-btn').addEventListener('click', () => {
      const { fg, bg } = state;
      setContrast(bg, fg);
    });
    renderContrast();
  }

  /* ================= Navigation ================= */

  function goTo(sel) {
    const target = $(sel);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* ================= Start ================= */
  setupPalette();
  setupImage();
  setupUseExtracted();
  setupContrast();
})();
