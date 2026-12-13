/* TropFit — the outfit brain: rules for structure, dressiness, weather, prints and colour */
(function () {
  'use strict';
  const TF = (window.TF = window.TF || {});
  const C = TF.color;

  const ORDER = ['outer', 'top', 'dress', 'bottom', 'shoes', 'acc'];
  const CAT_ORDER = ['top', 'bottom', 'dress', 'outer', 'shoes', 'acc'];
  const CATS = {
    top: { label: 'Top', plural: 'Tops', noun: 'top' },
    bottom: { label: 'Bottom', plural: 'Bottoms', noun: 'bottoms' },
    dress: { label: 'Dress', plural: 'Dresses', noun: 'dress' },
    outer: { label: 'Outerwear', plural: 'Outerwear', noun: 'jacket' },
    shoes: { label: 'Shoes', plural: 'Shoes', noun: 'shoes' },
    acc: { label: 'Accessory', plural: 'Accessories', noun: 'accessory' }
  };
  const DEFAULTS = {
    top: { formality: 2, warmth: 2 }, bottom: { formality: 2, warmth: 2 }, dress: { formality: 3, warmth: 1 },
    outer: { formality: 3, warmth: 3 }, shoes: { formality: 2, warmth: 2 }, acc: { formality: 3, warmth: 2 }
  };
  const FORMALITY = ['', 'Sporty', 'Casual', 'Smart', 'Business', 'Formal'];
  const WARMTH = ['', 'Light', 'Medium', 'Warm'];
  const OCCASIONS = {
    casual: { label: 'Casual', f: 2 },
    active: { label: 'Active', f: 1 },
    smart: { label: 'Smart casual', f: 3 },
    work: { label: 'Work', f: 4 },
    date: { label: 'Date night', f: 3.5 },
    formal: { label: 'Formal', f: 5 }
  };
  const WEATHER = {
    hot: { label: 'Hot', icon: '☀️', ideal: [1, 1.6] },
    mild: { label: 'Mild', icon: '⛅', ideal: [1.5, 2.3] },
    cold: { label: 'Cold', icon: '❄️', ideal: [2.2, 3] }
  };
  const PALETTES = [
    { id: 'navy-camel', name: 'Navy & Camel', desc: 'The classic smart pairing: cool navy grounded by warm camel and cream.',
      families: ['navy', 'camel', 'beige', 'cream', 'white', 'brown', 'denim'], swatches: ['#1f2a44', '#b98b5e', '#e9dcc3', '#f7f5f0'] },
    { id: 'mono', name: 'Monochrome', desc: 'Black, charcoal, grey and white. Sharp, minimal and effortless.',
      families: ['black', 'grey', 'white'], swatches: ['#141414', '#4a4a4a', '#a3a3a3', '#f4f4f2'] },
    { id: 'earth', name: 'Earth Tones', desc: 'Olive, rust, brown and cream: warm, grounded and autumnal.',
      families: ['olive', 'brown', 'camel', 'beige', 'cream', 'orange', 'green'], swatches: ['#5c6b3c', '#a4522e', '#6b4a2f', '#e9dcc3'] },
    { id: 'denim-white', name: 'Denim & White', desc: 'Fresh, easy blue-and-white for relaxed days.',
      families: ['denim', 'blue', 'white', 'cream', 'navy', 'grey'], swatches: ['#3f5f8a', '#a9c4e0', '#f4f4f2', '#1f2a44'] },
    { id: 'soft-neutral', name: 'Soft Neutrals', desc: 'Tonal cream, stone, beige and camel. Quiet luxury.',
      families: ['cream', 'beige', 'white', 'grey', 'camel'], swatches: ['#f2ece0', '#d6c3a0', '#b98b5e', '#bdbab3'] },
    { id: 'burgundy-grey', name: 'Burgundy & Grey', desc: 'A rich jewel tone layered over cool greys and black.',
      families: ['burgundy', 'red', 'grey', 'black', 'white'], swatches: ['#6d1f2b', '#a8323a', '#7d7d7d', '#1c1c1c'] },
    { id: 'coastal', name: 'Coastal Pop', desc: 'Navy and white with a hit of coral: complementary contrast done right.',
      families: ['navy', 'white', 'orange', 'pink', 'denim', 'cream'], swatches: ['#1f2a44', '#f4f4f2', '#ef7b5a', '#e9dcc3'] },
    { id: 'forest', name: 'Forest & Cream', desc: 'Deep greens with cream and brown leather. Calm and natural.',
      families: ['green', 'teal', 'olive', 'cream', 'brown', 'beige', 'white'], swatches: ['#2f4f3e', '#7f9c7a', '#efe6d6', '#6b4a2f'] },
    { id: 'pastel', name: 'Soft Pastels', desc: 'Light pinks, blues and lilacs with white. Bright but gentle.',
      families: ['pink', 'purple', 'blue', 'teal', 'yellow', 'green', 'white', 'cream', 'grey', 'beige'], minL: 0.68,
      swatches: ['#f4c7cf', '#c9d8ef', '#dccdf0', '#fbfaf6'] }
  ];

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const keyOf = (pieces) => ORDER.filter((s) => pieces[s]).map((s) => pieces[s].id).join('|');

  function inPalette(it, pal) {
    if (!pal) return true;
    const fam = C.family(it.color);
    if (!pal.families.includes(fam)) return false;
    if (pal.minL && !C.NEUTRALS.has(fam) && C.hexToHsl(it.color).l < pal.minL) return false;
    return true;
  }

  function fits(it, opts, tol, ignoreWeather) {
    const t = OCCASIONS[opts.occasion].f;
    const extra = it.category === 'shoes' || it.category === 'acc' ? 0.5 : 0;
    if (Math.abs(it.formality - t) > tol + extra) return false;
    if (ignoreWeather) return true;
    if (opts.weather === 'hot') {
      if (it.category === 'outer') return false;
      if (it.warmth >= 3 && it.category !== 'acc') return false;
    }
    if (opts.weather === 'cold' && (it.category === 'bottom' || it.category === 'shoes') && it.warmth <= 1) return false;
    return true;
  }

  function buildPools(items, opts, tol, ignoreWeather) {
    const p = {}; ORDER.forEach((s) => (p[s] = []));
    for (const it of items) if (p[it.category] && fits(it, opts, tol, ignoreWeather)) p[it.category].push(it);
    const fallback = [];
    if (opts.palette) {
      for (const s of ORDER) {
        if (!p[s].length) continue;
        const inP = p[s].filter((it) => inPalette(it, opts.palette));
        const optional = s === 'acc' || (s === 'outer' && opts.weather !== 'cold');
        if (inP.length) p[s] = inP;
        else if (optional) p[s] = [];
        else fallback.push(s);
      }
    }
    const byId = new Map(items.map((i) => [i.id, i]));
    for (const [s, id] of Object.entries(opts.locks || {})) {
      const it = byId.get(id);
      if (it && it.category === s && p[s]) p[s] = [it];
    }
    return { p, fallback };
  }

  function canBuild(p, locks) {
    if (locks.dress) return p.dress.length > 0;
    if (locks.top || locks.bottom) return p.top.length > 0 && p.bottom.length > 0;
    return (p.top.length > 0 && p.bottom.length > 0) || p.dress.length > 0;
  }
  const canBuildFrom = (items) => {
    const has = (c) => items.some((i) => i.category === c);
    return (has('top') && has('bottom')) || has('dress');
  };

  function missingMessage(items, locks) {
    const has = (c) => items.some((i) => i.category === c);
    if (!items.length) return 'Add some clothing photos to start creating outfits.';
    if (locks.dress === undefined && (locks.top || locks.bottom) && !(has('top') && has('bottom')))
      return `Your locked piece needs a ${locks.top ? 'bottom' : 'top'} to go with it. Add one, or unlock the piece.`;
    if (!has('dress') && !(has('top') && has('bottom')))
      return `To build an outfit TropFit needs at least one top and one bottom, or a dress. Add ${!has('top') ? 'a top' : 'a bottom'} to get going.`;
    return 'No combination fits these settings. Try another occasion or weather, or unlock a piece.';
  }

  function score(pieces, opts) {
    const ent = ORDER.filter((s) => pieces[s]).map((s) => [s, pieces[s]]);
    const hexes = [];
    ent.forEach(([, it]) => { hexes.push(it.color); if (it.pattern && it.color2 && it.color2 !== it.color) hexes.push(it.color2); });
    const h = C.harmony(hexes);
    const good = [...h.notes], warn = [...h.warns];

    // dressiness
    const occ = OCCASIONS[opts.occasion];
    const fs = ent.map(([, it]) => it.formality);
    const dev = mean(fs.map((f) => Math.abs(f - occ.f)));
    const spread = Math.max(...fs) - Math.min(...fs);
    const fScore = clamp(1 - dev / 2.5 - (spread >= 3 ? 0.25 : 0));
    if (spread >= 3) warn.push('Mixes very casual with very dressy pieces');
    else if (dev <= 0.75) good.push(`Dressiness suits ${occ.label.toLowerCase()}`);

    // weather
    const core = ent.filter(([s]) => s !== 'acc');
    const warm = mean(core.map(([, it]) => it.warmth));
    const [lo, hi] = WEATHER[opts.weather].ideal;
    let wScore = warm < lo ? 1 - (lo - warm) * 0.7 : warm > hi ? 1 - (warm - hi) * 0.7 : 1;
    if (opts.weather === 'cold') {
      if (pieces.outer) good.push('Layered up for the cold');
      else { wScore -= 0.3; warn.push('No outer layer — add a coat if it’s chilly'); }
      if (warm < lo - 0.5) warn.push('Pieces are on the light side for cold weather');
    } else if (opts.weather === 'hot') {
      if (pieces.outer) { wScore -= 0.4; warn.push('An outer layer may be too warm today'); }
      else if (warm <= hi) good.push('Light pieces for warm weather');
    }
    if (warm > hi + 0.5 && opts.weather !== 'cold') warn.push('A little warm for the weather');
    wScore = clamp(wScore);

    // prints
    const pats = core.filter(([, it]) => it.pattern).length;
    const pScore = pats === 0 ? 0.9 : pats === 1 ? 1 : 0.35;
    if (pats === 1) good.push('One print, balanced by solids');
    if (pats >= 2) warn.push('Two prints compete — swap one for a solid');

    // leather tones: shoes & accessory
    let bonus = 0;
    if (pieces.shoes && pieces.acc) {
      const tone = (hex) => { const f = C.family(hex); return f === 'black' ? 'black' : f === 'brown' || f === 'camel' ? 'brown' : null; };
      const a = tone(pieces.shoes.color), b = tone(pieces.acc.color);
      if (a && b && a === b) { bonus += 0.03; good.push('Shoes and accessory tones match'); }
    }

    // rotation
    const now = Date.now();
    const fresh = mean(ent.map(([, it]) => (it.lastWorn ? clamp((now - it.lastWorn) / (6 * 864e5), 0.15, 1) : 1)));
    if (fresh < 0.6) warn.push('Includes pieces you wore very recently');

    let total = 0.42 * h.score + 0.2 * fScore + 0.15 * wScore + 0.13 * pScore + 0.1 * fresh + bonus;
    if (opts.palette) {
      const share = mean(ent.map(([, it]) => (inPalette(it, opts.palette) ? 1 : 0)));
      total = total * 0.88 + 0.12 * share;
      if (share === 1) good.push(`Fully on-palette: ${opts.palette.name}`);
    }
    return { pieces, total: Math.round(clamp(total) * 100), scheme: h.scheme, good: good.slice(0, 4), warn: warn.slice(0, 3) };
  }

  function generate(items, opts) {
    const count = opts.count || 6;
    const locks = opts.locks || {};
    const tries = [[1.5, false], [2.5, false], [1.5, true], [2.5, true], [9, true]];
    let built = null, level = -1;
    for (let i = 0; i < tries.length; i++) {
      const b = buildPools(items, opts, tries[i][0], tries[i][1]);
      if (canBuild(b.p, locks)) { built = b; level = i; break; }
    }
    if (!built) return { outfits: [], message: missingMessage(items, locks) };

    const notes = [];
    if (level === 1) notes.push(`Only a few pieces are an exact match for ${OCCASIONS[opts.occasion].label.toLowerCase()}, so dressiness was relaxed slightly.`);
    if (level >= 2) notes.push('There weren’t enough pieces for this weather and occasion, so some rules were relaxed.');
    if (built.fallback.length) notes.push(`You have no ${built.fallback.map((s) => CATS[s].plural.toLowerCase()).join(' or ')} in this palette, so the closest options were used.`);

    const p = built.p;
    const sepOK = p.top.length && p.bottom.length;
    const dressOK = p.dress.length;
    const forceSep = !!(locks.top || locks.bottom);
    const dressShare = locks.dress ? 1 : forceSep || !dressOK ? 0 : !sepOK ? 1
      : clamp(p.dress.length / (p.dress.length + Math.sqrt(p.top.length * p.bottom.length)), 0.15, 0.6);
    const wantOuter = locks.outer ? 1 : opts.weather === 'cold' ? 1 : opts.weather === 'mild' ? 0.4 : 0;
    const wantAcc = locks.acc ? 1 : 0.55;

    const seen = new Set(), cands = [];
    for (let n = 0; n < 900 && cands.length < 300; n++) {
      const pc = {};
      if (Math.random() < dressShare) pc.dress = pick(p.dress);
      else { pc.top = pick(p.top); pc.bottom = pick(p.bottom); }
      if (p.shoes.length) pc.shoes = pick(p.shoes);
      if (p.outer.length && Math.random() < wantOuter) pc.outer = pick(p.outer);
      if (p.acc.length && Math.random() < wantAcc) pc.acc = pick(p.acc);
      const k = keyOf(pc);
      if (seen.has(k)) continue;
      seen.add(k);
      cands.push(score(pc, opts));
    }
    // add a little randomness so "shuffle" gives fresh, still-good results
    cands.forEach((c) => (c._rank = c.total + Math.random() * 4));
    cands.sort((a, b) => b._rank - a._rank);

    const lockedIds = new Set(Object.values(locks));
    const chosen = [];
    const uses = new Map();
    const cap = Math.ceil(count / 2); // no single piece in more than half the suggestions
    for (const c of cands) {
      if (chosen.length >= count) break;
      const ids = Object.values(c.pieces).map((i) => i.id).filter((id) => !lockedIds.has(id));
      if (ids.some((id) => (uses.get(id) || 0) >= cap)) continue;
      const tooSimilar = chosen.some((o) => {
        const oids = new Set(Object.values(o.pieces).map((i) => i.id));
        const shared = ids.filter((id) => oids.has(id)).length;
        return ids.length > 0 && shared >= Math.max(1, ids.length - 1);
      });
      if (!tooSimilar) { chosen.push(c); ids.forEach((id) => uses.set(id, (uses.get(id) || 0) + 1)); }
    }
    for (const c of cands) { if (chosen.length >= count) break; if (!chosen.includes(c)) chosen.push(c); }
    chosen.sort((a, b) => b.total - a.total);
    chosen.forEach((c) => delete c._rank);
    return { outfits: chosen, note: notes.join(' ') };
  }

  function alternatives(items, pieces, slot, opts) {
    const cur = pieces[slot];
    if (!cur) return [];
    let pool = items.filter((it) => it.category === slot && it.id !== cur.id && fits(it, opts, 2, false));
    if (!pool.length) pool = items.filter((it) => it.category === slot && it.id !== cur.id);
    return pool.map((it) => score({ ...pieces, [slot]: it }, opts)).sort((a, b) => b.total - a.total);
  }

  function combos(items) {
    const n = (c) => items.filter((i) => i.category === c).length;
    return (n('top') * n('bottom') + n('dress')) * Math.max(1, n('shoes'));
  }

  TF.engine = { ORDER, CAT_ORDER, CATS, DEFAULTS, FORMALITY, WARMTH, OCCASIONS, WEATHER, PALETTES,
    fits, inPalette, canBuildFrom, generate, score, alternatives, combos };
})();
