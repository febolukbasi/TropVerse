/* TropPalette color math. Pure functions, no DOM. Works in the browser and in Node. */
(function (root) {
  'use strict';

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const mod = (n, m) => ((n % m) + m) % m;

  /** Parse "#abc", "abc", "#aabbcc" or "aabbcc". Returns {r,g,b} or null. */
  function parseHex(input) {
    if (typeof input !== 'string') return null;
    let s = input.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(s)) return null;
    const n = parseInt(s, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex({ r, g, b }) {
    const h = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return ('#' + h(r) + h(g) + h(b)).toUpperCase();
  }

  /** Normalise any hex string to "#RRGGBB" or return null. */
  function normalizeHex(input) {
    const rgb = parseHex(input);
    return rgb ? rgbToHex(rgb) : null;
  }

  /** RGB (0-255) to HSL (h 0-360, s/l 0-100). */
  function rgbToHsl({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d !== 0) {
      if (max === r) h = 60 * mod((g - b) / d, 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    return { h, s: s * 100, l: l * 100 };
  }

  /** HSL (h any number, s/l 0-100) to RGB (0-255). */
  function hslToRgb({ h, s, l }) {
    h = mod(h, 360);
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(mod(h / 60, 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
  }

  const hslToHex = (hsl) => rgbToHex(hslToRgb(hsl));
  const hexToHsl = (hex) => rgbToHsl(parseHex(hex));

  /** WCAG relative luminance (0 = black, 1 = white). */
  function luminance({ r, g, b }) {
    const lin = (c) => {
      c /= 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  /** WCAG contrast ratio between two hex colors (1 to 21). */
  function contrastRatio(hexA, hexB) {
    const a = parseHex(hexA), b = parseHex(hexB);
    if (!a || !b) return NaN;
    const la = luminance(a), lb = luminance(b);
    const hi = Math.max(la, lb), lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  /** Format a ratio without ever rounding up (4.4999 shows as 4.49, never 4.50). */
  function formatRatio(ratio) {
    if (!isFinite(ratio)) return '—';
    return (Math.floor(ratio * 100) / 100).toFixed(2);
  }

  const THRESHOLDS = {
    aaNormal: 4.5, aaLarge: 3, aaaNormal: 7, aaaLarge: 4.5, ui: 3,
  };

  function wcagResults(ratio) {
    const r = {};
    for (const k in THRESHOLDS) r[k] = ratio >= THRESHOLDS[k];
    return r;
  }

  /** Black or white, whichever reads better on the given background. */
  function bestTextOn(hex) {
    return contrastRatio(hex, '#000000') >= contrastRatio(hex, '#FFFFFF') ? '#000000' : '#FFFFFF';
  }

  /**
   * Find the color closest to `fgHex` (same hue and saturation, changed lightness)
   * that reaches `target` contrast against `bgHex`. Returns hex or null.
   */
  function suggestForeground(fgHex, bgHex, target) {
    if (contrastRatio(fgHex, bgHex) >= target) return normalizeHex(fgHex);
    const hsl = hexToHsl(fgHex);
    let best = null, bestDist = Infinity;
    for (const dir of [-1, 1]) {
      // Step lightness in 0.25% increments in each direction; keep the nearest pass.
      for (let dl = 0.25; dl <= 100; dl += 0.25) {
        const l = hsl.l + dir * dl;
        if (l < 0 || l > 100) break;
        const hex = hslToHex({ h: hsl.h, s: hsl.s, l });
        if (contrastRatio(hex, bgHex) >= target) {
          if (dl < bestDist) { best = hex; bestDist = dl; }
          break;
        }
      }
    }
    if (!best) {
      // Even pure black or white may not be enough; check them directly.
      for (const c of ['#000000', '#FFFFFF']) {
        if (contrastRatio(c, bgHex) >= target) return c;
      }
    }
    return best;
  }

  /* ---------- Seeded random, so results can be reproduced ---------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Palette harmonies ---------- */

  /**
   * Build a palette of `count` hex colors from a base color.
   * The base color is always included unchanged.
   */
  function harmony(baseHex, mode, count, rand) {
    rand = rand || Math.random;
    count = clamp(Math.round(count) || 5, 2, 12);
    const base = hexToHsl(baseHex);
    const { h, s, l } = base;
    const baseNorm = normalizeHex(baseHex);
    const out = [];

    if (mode === 'monochromatic') {
      // Evenly spaced lightness from dark to light; the step nearest the base becomes the base.
      const lo = 14, hi = 92;
      const steps = [];
      for (let i = 0; i < count; i++) steps.push(lo + ((hi - lo) * i) / (count - 1));
      let idx = 0, d = Infinity;
      steps.forEach((li, i) => { const dd = Math.abs(li - l); if (dd < d) { d = dd; idx = i; } });
      return steps.map((li, i) => (i === idx ? baseNorm
        : hslToHex({ h, s: clamp(s * (0.7 + 0.3 * (1 - Math.abs(li - 50) / 50)), 0, 100), l: li })));
    }

    if (mode === 'analogous') {
      const step = count <= 3 ? 30 : count <= 5 ? 22 : 16;
      const mid = Math.floor(count / 2);
      for (let i = 0; i < count; i++) {
        if (i === mid) { out.push(baseNorm); continue; }
        const off = (i - mid) * step;
        out.push(hslToHex({ h: h + off, s: clamp(s + (i % 2 ? -6 : 4), 10, 95), l: clamp(l + (i - mid) * 5, 15, 88) }));
      }
      return out;
    }

    let hues;
    if (mode === 'complementary') hues = [0, 180];
    else if (mode === 'split') hues = [0, 150, 210];
    else if (mode === 'triadic') hues = [0, 120, 240];
    else if (mode === 'tetradic') hues = [0, 90, 180, 270];

    if (hues) {
      out.push(baseNorm);
      // First fill each harmony hue once, then add tints/shades cycling through hues.
      for (let i = 1; out.length < count; i++) {
        const hueIdx = i % hues.length;
        const round = Math.floor(i / hues.length); // 0 = pure hue, 1+ = tint/shade
        let li = l, si = s;
        if (round > 0) {
          const delta = 20 + 10 * Math.floor((round - 1) / 2);
          let dir = round % 2 ? 1 : -1;
          // Flip direction when the base is already very light or very dark.
          if (l + dir * delta > 94 || l + dir * delta < 8) dir = -dir;
          li = clamp(l + dir * delta, 8, 94);
          si = clamp(s * 0.85, 8, 95);
        }
        out.push(hslToHex({ h: h + hues[hueIdx], s: si, l: li }));
      }
      return out;
    }

    // random: pleasant colors with varied hue and moderate saturation.
    out.push(baseNorm);
    while (out.length < count) {
      out.push(hslToHex({
        h: rand() * 360,
        s: 35 + rand() * 50,
        l: 28 + rand() * 52,
      }));
    }
    return out;
  }

  /** A random, pleasant base color. */
  function randomBase(rand) {
    rand = rand || Math.random;
    return hslToHex({ h: rand() * 360, s: 45 + rand() * 40, l: 35 + rand() * 30 });
  }

  /* ---------- Image color extraction (k-means++ in RGB) ---------- */

  /**
   * Extract dominant colors from RGBA pixel data.
   * @param {Uint8ClampedArray} data  RGBA bytes
   * @param {number} k                number of colors
   * @returns {{hex:string, share:number}[]} sorted by share, largest first
   */
  function extractColors(data, k, seed) {
    const rand = mulberry32(seed == null ? 42 : seed);
    const pts = [];
    const total = data.length / 4;
    // Sample at most ~12k opaque pixels.
    const stride = Math.max(1, Math.floor(total / 12000));
    for (let i = 0; i < total; i += stride) {
      const o = i * 4;
      if (data[o + 3] < 128) continue; // skip transparent pixels
      pts.push([data[o], data[o + 1], data[o + 2]]);
    }
    if (pts.length === 0) return [];

    // Count unique colors; if there are fewer than k, return them directly.
    const uniq = new Map();
    for (const p of pts) {
      const key = (p[0] << 16) | (p[1] << 8) | p[2];
      uniq.set(key, (uniq.get(key) || 0) + 1);
    }
    if (uniq.size <= k) {
      return [...uniq.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([key, n]) => ({
          hex: rgbToHex({ r: (key >> 16) & 255, g: (key >> 8) & 255, b: key & 255 }),
          share: n / pts.length,
        }));
    }

    const dist2 = (a, b) => {
      const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
      // Weighted for human perception ("redmean"-style weights, cheap).
      return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
    };

    // k-means++ seeding
    const centers = [pts[Math.floor(rand() * pts.length)].slice()];
    const d = new Float64Array(pts.length);
    while (centers.length < k) {
      let sum = 0;
      for (let i = 0; i < pts.length; i++) {
        let m = Infinity;
        for (const c of centers) { const v = dist2(pts[i], c); if (v < m) m = v; }
        d[i] = m; sum += m;
      }
      if (sum === 0) break;
      let r = rand() * sum, idx = 0;
      for (; idx < pts.length - 1; idx++) { r -= d[idx]; if (r <= 0) break; }
      centers.push(pts[idx].slice());
    }

    const assign = new Int32Array(pts.length);
    for (let iter = 0; iter < 20; iter++) {
      let moved = 0;
      for (let i = 0; i < pts.length; i++) {
        let best = 0, bd = Infinity;
        for (let c = 0; c < centers.length; c++) {
          const v = dist2(pts[i], centers[c]);
          if (v < bd) { bd = v; best = c; }
        }
        if (assign[i] !== best) { assign[i] = best; moved++; }
      }
      const sums = centers.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < pts.length; i++) {
        const s = sums[assign[i]];
        s[0] += pts[i][0]; s[1] += pts[i][1]; s[2] += pts[i][2]; s[3]++;
      }
      sums.forEach((s, c) => { if (s[3]) centers[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
      if (iter > 0 && moved === 0) break;
    }

    const counts = new Array(centers.length).fill(0);
    for (let i = 0; i < pts.length; i++) counts[assign[i]]++;

    // Merge clusters that round to the same hex.
    const merged = new Map();
    centers.forEach((c, i) => {
      if (!counts[i]) return;
      const hex = rgbToHex({ r: c[0], g: c[1], b: c[2] });
      merged.set(hex, (merged.get(hex) || 0) + counts[i]);
    });
    return [...merged.entries()]
      .map(([hex, n]) => ({ hex, share: n / pts.length }))
      .sort((a, b) => b.share - a.share);
  }

  const api = {
    parseHex, rgbToHex, normalizeHex, rgbToHsl, hslToRgb, hslToHex, hexToHsl,
    luminance, contrastRatio, formatRatio, wcagResults, THRESHOLDS, bestTextOn,
    suggestForeground, harmony, randomBase, extractColors, mulberry32,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TropColor = api;
})(typeof self !== 'undefined' ? self : this);
