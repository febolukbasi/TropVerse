/* TropGames: what the games share. Each game file calls TG.add({ id, name, group, blurb, icon, how, open(host, api) }).
   api: onLeave(fn) runs when you leave the game, onKey(fn) gets key presses, battle is a friend's challenge being played. */
window.TG = (() => {
  "use strict";
  const TV = window.TropVerse, esc = TV.esc, KEY = "tropgames.v1", games = [];
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const load = () => { const s = obj(TV.load(KEY, null)); return { ...s, bests: obj(s.bests), plays: obj(s.plays), players: Array.isArray(s.players) ? s.players.filter((p) => typeof p === "string") : [], ghosts: obj(s.ghosts), saved: obj(s.saved), opt: obj(s.opt) }; };
  const state = load(), save = () => TV.save(KEY, state);
  const rnd = (n, r = Math.random) => Math.floor(r() * n), pick = (a, r) => a[rnd(a.length, r)];
  const shuffle = (list, r = Math.random) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // the same luck from the same text, for friend battles
  function rng(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const code = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 60466176).toString(36).padStart(5, "0"); };

  /* a finished game: counts it, keeps the best score, gives XP. Returns true for a new best. */
  function record(id, what, v, o = {}) {
    state.plays[id] = (state.plays[id] || 0) + 1;
    const k = o.key || id, was = state.bests[k], best = typeof v === "number" && v > 0 && (was === undefined || (o.low ? v < was : v > was));
    if (best) state.bests[k] = v;
    save(); TV.log("tropgames", what, o.detail || "");
    return best && was !== undefined;
  }

  /* ---- little sounds, made in the browser ---- */
  let ac = null;
  function sound(kind) {
    if (state.opt.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime, tone = (f, at, len, type = "sine", vol = 0.16, to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t + at + len); g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + 0.02); };
      if (kind === "tick") tone(900, 0, 0.05, "square", 0.05);
      else if (kind === "ok") { tone(660, 0, 0.12); tone(880, 0.09, 0.16); }
      else if (kind === "no") tone(220, 0, 0.25, "triangle", 0.18, 150);
      else if (kind === "go") tone(990, 0, 0.3);
      else if (kind === "win") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25));
      else if (kind === "boom") {
        const n = ac.sampleRate * 0.9, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
        const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900; g.gain.value = 0.7; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start(); tone(120, 0, 0.7, "sine", 0.4, 40);
      }
    } catch (e) {}
  }
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  /* ---- scripts that are only needed by some games ---- */
  const got = {};
  const need = (src) => got[src] || (got[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { delete got[src]; s.remove(); no(new Error(src)); }; document.head.appendChild(s); }));

  /* ---- drawing: strokes are kept as parts of the width, so turning the phone keeps the picture ---- */
  function pad(host, o = {}) {
    host.innerHTML = `<div class="paper"><canvas aria-label="Drawing paper"></canvas></div>`;
    const cv = host.querySelector("canvas"), ctx = cv.getContext("2d"), box = host.firstChild; let strokes = [], now = null, id = null, W = 0, H = 0, on = true;
    const api = { color: "#14201c", size: 0.012 };
    const line = (s) => { ctx.strokeStyle = ctx.fillStyle = s.c; ctx.lineWidth = Math.max(2, s.w * W); ctx.lineCap = ctx.lineJoin = "round"; const p = s.p; if (p.length < 2) { ctx.beginPath(); ctx.arc(p[0][0] * W, p[0][1] * W, ctx.lineWidth / 2, 0, 7); ctx.fill(); return; } ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x * W, y * W)); ctx.stroke(); };
    const draw = () => { ctx.fillStyle = "#fffdf8"; ctx.fillRect(0, 0, W, H); strokes.forEach(line); if (now) line(now); };
    const size = () => { const w = box.clientWidth; if (!w) return; const d = Math.min(3, devicePixelRatio || 1); W = w; H = Math.round(w * 0.86); cv.style.height = H + "px"; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); };
    const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / W, (e.clientY - r.top) / W]; };
    cv.addEventListener("pointerdown", (e) => { if (!on || id !== null) return; e.preventDefault(); id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {} now = { c: api.color, w: api.size, p: [at(e)] }; draw(); });
    cv.addEventListener("pointermove", (e) => { if (e.pointerId !== id || !now) return; const p = at(e), q = now.p[now.p.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.003) return; now.p.push(p); draw(); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; if (!now) return; strokes.push(now); now = null; draw(); if (o.stroke) o.stroke(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    cv.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    const ro = new ResizeObserver(size); ro.observe(box); size();
    return Object.assign(api, { undo() { strokes.pop(); draw(); }, clear() { strokes = []; draw(); }, lock(v) { on = !v; }, count: () => strokes.length, stop: () => ro.disconnect() });
  }

  /* ---- swipes and arrow keys ---- */
  function swipe(el, fn) {
    let a = null;
    el.addEventListener("pointerdown", (e) => { a = [e.clientX, e.clientY]; });
    el.addEventListener("pointermove", (e) => { if (!a) return; const x = e.clientX - a[0], y = e.clientY - a[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; a = null; fn(Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up"); if (el.dataset.chain) a = [e.clientX, e.clientY]; });
    ["pointerup", "pointercancel"].forEach((t) => el.addEventListener(t, () => (a = null)));
  }
  const ARROW = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };

  /* ---- typed answers: capitals, accents and one typo don't matter ---- */
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "").replace(/^(the|an|a)(?=[a-z]{4})/, "");
  function same(a, b) {
    a = norm(a); b = norm(b); if (!a) return false; if (a === b || a + "s" === b || b + "s" === a) return true;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    return a.length === b.length ? a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) : a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const seg = (key, items, on) => `<div class="tv-segmented" data-seg="${key}">${items.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(on)}">${t}</button>`).join("")}</div>`;
  return { TV, esc, games, add: (g) => games.push(g), state, save, record, rnd, pick, shuffle, rng, code, sound, buzz, need, pad, swipe, ARROW, same, mmss, seg };
})();
