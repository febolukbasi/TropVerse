/* TropKeys — Piano, scales and chords. Data stays in this browser (localStorage "tropkeys.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropkeys.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const FLATS = { "C♯": "D♭", "D♯": "E♭", "F♯": "G♭", "G♯": "A♭", "A♯": "B♭" };
  const KINDS = { "Major scale": [0, 2, 4, 5, 7, 9, 11, 12], "Natural minor scale": [0, 2, 3, 5, 7, 8, 10, 12], "Harmonic minor": [0, 2, 3, 5, 7, 8, 11, 12], "Major pentatonic": [0, 2, 4, 7, 9, 12], "Minor pentatonic": [0, 3, 5, 7, 10, 12], "Blues scale": [0, 3, 5, 6, 7, 10, 12], "Chromatic": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "Major chord": [0, 4, 7], "Minor chord": [0, 3, 7], "7th chord": [0, 4, 7, 10], "Major 7th chord": [0, 4, 7, 11], "Minor 7th chord": [0, 3, 7, 10], "Diminished chord": [0, 3, 6], "Augmented chord": [0, 4, 8], "Sus4 chord": [0, 5, 7], "Sus2 chord": [0, 2, 7] };
  const KEYMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ";": 16 };
  let state = TV.load(KEY, null) || {};
  state = { root: 0, kind: "Major scale", oct: 4, sound: "piano", labels: true, ...state };
  const save = () => TV.save(KEY, state);
  const START = 0; // C
  const N = 25; // two octaves + 1
  let actx = null;
  const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const midiOf = (i) => 12 * (state.oct + 1) + i;
  const active = {};
  function note(i, on) {
    const el = $("piano").querySelector(`[data-i="${i}"]`);
    if (on) {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const t = actx.currentTime;
      const g = actx.createGain(); g.connect(actx.destination);
      const types = state.sound === "organ" ? ["sine", "sine"] : state.sound === "square" ? ["square"] : ["triangle", "sine"];
      const oscs = types.map((tp, k) => { const o = actx.createOscillator(); o.type = tp; o.frequency.value = freq(midiOf(i)) * (k ? 2 : 1); const og = actx.createGain(); og.gain.value = k ? 0.25 : 1; o.connect(og).connect(g); o.start(t); return o; });
      const peak = state.sound === "square" ? 0.08 : 0.22;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
      if (state.sound === "piano") g.gain.exponentialRampToValueAtTime(peak * 0.3, t + 0.6);
      if (active[i]) release(i);
      active[i] = { g, oscs };
      if (el) el.classList.add("on");
    } else { release(i); if (el) el.classList.remove("on"); }
  }
  function release(i) {
    const a = active[i]; if (!a) return;
    const t = actx.currentTime;
    a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(Math.max(0.0001, a.g.gain.value), t); a.g.gain.exponentialRampToValueAtTime(0.0001, t + (state.sound === "piano" ? 0.8 : 0.15));
    a.oscs.forEach((o) => o.stop(t + 1));
    delete active[i];
  }
  function draw() {
    const whites = [];
    for (let i = 0; i < N; i++) if (![1, 3, 6, 8, 10].includes((START + i) % 12)) whites.push(i);
    const w = 100 / whites.length;
    const keyFor = Object.fromEntries(Object.entries(KEYMAP).map(([k, v]) => [v, k]));
    let h = "";
    whites.forEach((i, k) => { h += `<div class="wk" data-i="${i}" style="left:${k * w}%;width:${w}%">${keyFor[i] ? `<kbd>${keyFor[i].toUpperCase()}</kbd>` : ""}<span class="nm">${state.labels ? NAMES[(START + i) % 12] + (i % 12 === 0 ? state.oct + Math.floor(i / 12) : "") : ""}</span></div>`; });
    for (let i = 0; i < N; i++) if ([1, 3, 6, 8, 10].includes((START + i) % 12)) {
      const leftWhite = whites.indexOf(i - 1);
      h += `<div class="bk" data-i="${i}" style="left:${(leftWhite + 1) * w - w * 0.3}%;width:${w * 0.6}%">${keyFor[i] ? `<kbd>${keyFor[i].toUpperCase()}</kbd>` : ""}<span class="nm">${state.labels ? NAMES[i % 12] : ""}</span></div>`;
    }
    $("piano").innerHTML = h;
    highlight();
  }
  function highlight() {
    const iv = KINDS[state.kind];
    const set = new Set(iv.map((x) => state.root + x));
    $("piano").querySelectorAll("[data-i]").forEach((el) => { const i = +el.dataset.i; el.classList.toggle("hl", set.has(i)); el.classList.toggle("root", i === state.root || i === state.root + 12); });
    const useFlats = [5, 10, 3, 8, 1].includes(state.root) || /minor/i.test(state.kind) && [2, 7, 0, 5].includes(state.root);
    $("notes").textContent = iv.map((x) => { const n = NAMES[(state.root + x) % 12]; return useFlats && FLATS[n] ? FLATS[n] : n; }).join("  ");
  }
  // pointer input (mouse + touch, slide across keys)
  let down = false, last = null;
  const keyAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest("[data-i]") && $("piano").contains(el) ? +el.closest("[data-i]").dataset.i : null; };
  $("piano").addEventListener("pointerdown", (e) => { down = true; $("piano").setPointerCapture(e.pointerId); const i = keyAt(e.clientX, e.clientY); if (i != null) { note(i, true); last = i; } });
  $("piano").addEventListener("pointermove", (e) => { if (!down) return; const i = keyAt(e.clientX, e.clientY); if (i !== last) { if (last != null) note(last, false); if (i != null) note(i, true); last = i; } });
  const up = () => { if (down && last != null) note(last, false); down = false; last = null; };
  $("piano").addEventListener("pointerup", up); $("piano").addEventListener("pointercancel", up);
  document.addEventListener("keydown", (e) => {
    if (e.repeat || /input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "z") { state.oct = Math.max(2, state.oct - 1); $("oct").value = Math.min(5, Math.max(3, state.oct)); draw(); return; }
    if (k === "x") { state.oct = Math.min(6, state.oct + 1); $("oct").value = Math.min(5, Math.max(3, state.oct)); draw(); return; }
    if (k in KEYMAP) { e.preventDefault(); note(KEYMAP[k], true); }
  });
  document.addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (k in KEYMAP) note(KEYMAP[k], false); });
  $("playIt").addEventListener("click", () => {
    const iv = KINDS[state.kind];
    const chord = /chord/i.test(state.kind);
    iv.forEach((x, k) => {
      const i = state.root + x;
      setTimeout(() => note(i, true), chord ? 0 : k * 320);
      setTimeout(() => note(i, false), chord ? 1400 : k * 320 + 300);
    });
    if (chord) setTimeout(() => iv.forEach((x, k) => { setTimeout(() => note(state.root + x, true), 300 + k * 260); setTimeout(() => note(state.root + x, false), 300 + k * 260 + 240); }), 1500);
  });
  $("root").innerHTML = NAMES.map((n, i) => `<option value="${i}">${n}${FLATS[n] ? " / " + FLATS[n] : ""}</option>`).join("");
  $("kind").innerHTML = Object.keys(KINDS).map((k) => `<option>${k}</option>`).join("");
  $("root").value = state.root; $("kind").value = state.kind; $("oct").value = state.oct; $("sound").value = state.sound; $("labels").checked = state.labels;
  $("root").addEventListener("change", () => { state.root = +$("root").value; save(); highlight(); });
  $("kind").addEventListener("change", () => { state.kind = $("kind").value; save(); highlight(); });
  $("oct").addEventListener("change", () => { state.oct = +$("oct").value; save(); draw(); });
  $("sound").addEventListener("change", () => { state.sound = $("sound").value; save(); });
  $("labels").addEventListener("change", (e) => { state.labels = e.target.checked; save(); draw(); });
  window.TropKeys = { KINDS, NAMES };
  draw();
})();
