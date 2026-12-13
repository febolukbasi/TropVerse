/* TropFit — colour science: detection, naming, families and harmony rules */
(function () {
  'use strict';
  const TF = (window.TF = window.TF || {});
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h, s, l };
  }
  function hexToRgb(hex) {
    let m = String(hex || '').replace('#', '');
    if (m.length === 3) m = m.split('').map((c) => c + c).join('');
    const n = parseInt(m, 16) || 0;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  }
  function hexToHsl(hex) { const { r, g, b } = hexToRgb(hex); return rgbToHsl(r, g, b); }
  const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const rgbDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  /* ---------- Colour families ---------- */
  const NEUTRALS = new Set(['black', 'white', 'grey', 'cream', 'beige', 'camel', 'brown', 'navy', 'denim']);
  const FAMILY_ORDER = ['black', 'grey', 'white', 'cream', 'beige', 'camel', 'brown', 'navy', 'denim', 'olive',
    'burgundy', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'];

  function familyHsl({ h, s, l }) {
    if (l < 0.14) return 'black';
    if (l > 0.93) return 'white';
    if (s < 0.13 || (s < 0.2 && (l < 0.22 || l > 0.85))) return l > 0.82 ? 'white' : l < 0.2 ? 'black' : 'grey';
    if (h >= 20 && h <= 60 && l >= 0.6 && s < 0.65) return l > 0.85 ? 'cream' : 'beige';
    if (h >= 10 && h <= 45 && l < 0.4 && s < 0.75) return 'brown';
    if (h >= 15 && h <= 45 && l <= 0.62 && s < 0.5) return 'camel';
    if (h >= 200 && h <= 250 && l < 0.3) return 'navy';
    if (h >= 195 && h <= 232 && s < 0.6 && l <= 0.62) return 'denim';
    if (h >= 45 && h <= 100 && s < 0.6 && l < 0.45) return 'olive';
    if ((h >= 330 || h < 15) && l < 0.33) return 'burgundy';
    if (h < 15 || h >= 345) return l > 0.7 ? 'pink' : 'red';
    if (h < 40) return 'orange';
    if (h < 65) return 'yellow';
    if (h < 165) return 'green';
    if (h < 195) return 'teal';
    if (h < 255) return 'blue';
    if (h < 290) return 'purple';
    return 'pink';
  }
  const family = (hex) => familyHsl(hexToHsl(hex));

  const BASE = { black: 'Black', white: 'White', grey: 'Grey', cream: 'Cream', beige: 'Beige', camel: 'Camel',
    brown: 'Brown', navy: 'Navy', denim: 'Denim', olive: 'Olive', burgundy: 'Burgundy', red: 'Red', orange: 'Orange',
    yellow: 'Yellow', green: 'Green', teal: 'Teal', blue: 'Blue', purple: 'Purple', pink: 'Pink' };

  function colorName(hex) {
    const c = hexToHsl(hex);
    const f = familyHsl(c);
    if (f === 'grey') return c.l < 0.32 ? 'Charcoal' : c.l > 0.7 ? 'Light grey' : 'Grey';
    if (NEUTRALS.has(f) || f === 'olive' || f === 'burgundy') return BASE[f];
    if (f === 'orange' && c.l < 0.5 && c.s > 0.35) return 'Rust';
    if (f === 'yellow' && c.l < 0.52) return 'Mustard';
    if (f === 'green' && c.s < 0.3 && c.l > 0.45) return 'Sage';
    if (f === 'red' && c.l < 0.45) return 'Deep red';
    let pre = '';
    if (f === 'pink' && c.l > 0.75) pre = 'Soft ';
    else if (c.l > 0.75) pre = 'Light ';
    else if (c.l < 0.3) pre = 'Dark ';
    else if (c.s < 0.3) pre = 'Muted ';
    return pre ? pre + BASE[f].toLowerCase() : BASE[f];
  }

  /* ---------- Harmony: the "colour brain" ---------- */
  function harmony(hexes) {
    const cs = hexes.map((hex) => { const c = hexToHsl(hex); return { hex, ...c, fam: familyHsl(c) }; });
    const accents = cs.filter((c) => !NEUTRALS.has(c.fam));
    const loud = (c) => c.s > 0.5 && c.l > 0.28 && c.l < 0.75;
    const loudCount = accents.filter(loud).length;
    const notes = [], warns = [];
    let score, scheme;

    // group accents by hue
    const groups = [];
    for (const c of accents) {
      const g = groups.find((g) => hueDist(g.h, c.h) <= 28);
      if (g) g.items.push(c); else groups.push({ h: c.h, items: [c] });
    }

    if (!accents.length) {
      const fams = new Set(cs.map((c) => c.fam));
      scheme = 'Neutral'; score = 0.84;
      const warmNeutral = fams.has('camel') || fams.has('beige') || fams.has('brown') || fams.has('cream');
      if (fams.size === 1) { scheme = 'Tonal'; score = 0.86; notes.push('Head-to-toe tonal look — sleek and deliberate'); }
      else if (fams.has('navy') && warmNeutral) { score = 0.93; notes.push('Navy with warm neutrals — a classic, polished pairing'); }
      else if ((fams.has('denim') || fams.has('navy')) && fams.has('white')) { score = 0.9; notes.push('Blue and white — crisp and fresh'); }
      else if (fams.has('black') && fams.has('white')) { score = 0.89; notes.push('Black and white — sharp, high-contrast basics'); }
      else notes.push('All-neutral palette — timeless and easy to wear');
    } else if (groups.length === 1) {
      if (accents.length === 1) {
        scheme = 'Neutrals + one accent'; score = 0.95;
        notes.push(`A single ${colorName(accents[0].hex).toLowerCase()} accent against neutrals — balanced and intentional`);
      } else {
        const ls = accents.map((c) => c.l);
        const lr = Math.max(...ls) - Math.min(...ls);
        scheme = 'Monochrome';
        score = lr > 0.15 ? 0.92 : 0.8;
        if (lr > 0.15) notes.push('Different shades of one colour — cohesive and polished');
        else warns.push('Same colour twice — vary the shade for more depth');
      }
    } else if (groups.length === 2) {
      const d = hueDist(groups[0].h, groups[1].h);
      const bothLoud = groups.every((g) => g.items.some(loud));
      if (d <= 60) { scheme = 'Analogous'; score = 0.88; notes.push('Neighbouring colours on the wheel — naturally harmonious'); }
      else if (d >= 150) {
        scheme = 'Complementary';
        score = bothLoud ? 0.66 : 0.86;
        if (bothLoud) warns.push('Two bold opposites — striking, but loud. Mute one for balance');
        else notes.push('Opposite colours, one kept muted — contrast that still feels balanced');
      } else if (d >= 110) {
        scheme = 'Split contrast'; score = bothLoud ? 0.6 : 0.76;
        if (bothLoud) warns.push('Two strong colours — confident, but anchor with neutrals');
        else notes.push('Contrasting colours softened by a muted tone');
      } else {
        scheme = 'Mixed colours'; score = bothLoud ? 0.42 : 0.62;
        warns.push('These colours can clash — let one of them be a neutral');
      }
    } else {
      scheme = 'Colourful'; score = loudCount <= 1 ? 0.62 : 0.45;
      warns.push('Many colours at once — try anchoring with more neutrals');
    }

    if (loudCount >= 3) { score -= 0.15; warns.push('Three bright colours compete for attention'); }

    const ls = cs.map((c) => c.l);
    const range = Math.max(...ls) - Math.min(...ls);
    if (cs.length >= 2 && range < 0.12 && scheme !== 'Tonal' && scheme !== 'Monochrome') {
      score -= 0.06; warns.push('Little light/dark contrast — a lighter or darker piece would add definition');
    } else if (range > 0.35) score += 0.03;

    return { score: clamp(score), scheme, notes, warns };
  }

  /* ---------- Image loading & colour detection ---------- */
  function loadImage(file, max = 900) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        try {
          const sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
          const w = Math.max(1, Math.round(im.naturalWidth * sc));
          const h = Math.max(1, Math.round(im.naturalHeight * sc));
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const x = c.getContext('2d');
          x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); // flatten transparent PNGs
          x.drawImage(im, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve({ canvas: c, dataUrl: c.toDataURL('image/jpeg', 0.85) });
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not decode image')); };
      im.src = url;
    });
  }

  function extract(source) {
    const N = 72;
    const c = document.createElement('canvas');
    c.width = N; c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(source, 0, 0, N, N);
    const d = x.getImageData(0, 0, N, N).data;

    // estimate the background from the border
    const border = [];
    for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) {
      if (xx < 3 || y < 3 || xx >= N - 3 || y >= N - 3) { const i = (y * N + xx) * 4; border.push([d[i], d[i + 1], d[i + 2]]); }
    }
    const bg = [0, 1, 2].map((k) => border.reduce((s, p) => s + p[k], 0) / border.length);
    const spread = Math.sqrt(border.reduce((s, p) => s + rgbDist(p, bg) ** 2, 0) / border.length);
    const uniformBg = spread < 40;

    const collect = (skipBg) => {
      const bins = new Map(); let total = 0;
      for (let y = 3; y < N - 3; y++) for (let xx = 3; xx < N - 3; xx++) {
        const i = (y * N + xx) * 4;
        if (d[i + 3] < 100) continue;
        const px = [d[i], d[i + 1], d[i + 2]];
        if (skipBg && rgbDist(px, bg) < 42) continue;
        const dx = (xx - N / 2) / (N / 2), dy = (y - N / 2) / (N / 2);
        const w = 1.15 - Math.min(1, Math.hypot(dx, dy)) * 0.75; // favour the centre
        const key = ((px[0] >> 4) << 8) | ((px[1] >> 4) << 4) | (px[2] >> 4);
        let b = bins.get(key);
        if (!b) { b = { w: 0, r: 0, g: 0, b: 0 }; bins.set(key, b); }
        b.w += w; b.r += px[0] * w; b.g += px[1] * w; b.b += px[2] * w; total += w;
      }
      return { bins, total };
    };
    let { bins, total } = collect(uniformBg);
    if (total < (N * N) * 0.03) ({ bins, total } = collect(false)); // garment ≈ background colour

    const clusters = [];
    [...bins.values()].sort((a, b) => b.w - a.w).forEach((b) => {
      const col = [b.r / b.w, b.g / b.w, b.b / b.w];
      const cl = clusters.find((k) => rgbDist(k.c, col) < 48);
      if (cl) {
        const nw = cl.w + b.w;
        cl.c = cl.c.map((v, k) => (v * cl.w + col[k] * b.w) / nw);
        cl.w = nw;
      } else if (clusters.length < 10) clusters.push({ c: col, w: b.w });
    });
    clusters.sort((a, b) => b.w - a.w);
    if (!clusters.length) return { color: '#888888', color2: '#888888', patterned: false };
    const p = clusters[0];
    const s = clusters.find((k) => rgbDist(k.c, p.c) > 60) || p;
    const patterned = s !== p && s.w / total > 0.25 && p.w / total < 0.62;
    return { color: rgbToHex(...p.c), color2: rgbToHex(...s.c), patterned };
  }

  function sampleAt(canvas, x, y, rad = 3) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const x0 = Math.max(0, Math.floor(x - rad)), y0 = Math.max(0, Math.floor(y - rad));
    const w = Math.max(1, Math.min(canvas.width - x0, rad * 2 + 1));
    const h = Math.max(1, Math.min(canvas.height - y0, rad * 2 + 1));
    const d = ctx.getImageData(x0, y0, w, h).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    return rgbToHex(r / n, g / n, b / n);
  }

  TF.color = { rgbToHsl, hexToRgb, rgbToHex, hexToHsl, hueDist, family, colorName, harmony, NEUTRALS,
    FAMILY_ORDER, loadImage, extract, sampleAt };
})();
