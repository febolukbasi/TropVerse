/* TropMusic — Piano, beat maker, metronome, tuner and ear training. Data stays in this browser (localStorage "tropmusic.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropmusic.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { tab: "piano", root: 0, kind: "Major scale", oct: 4, sound: "piano", labels: true, bpm: 100, sig: 4, sub: 1, snd: "click", vol: 80, acc: [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], inst: "guitar", a4: 440, eMode: "int", eLevel: 1, eHarm: false, eStats: {}, ...state };
  const save = () => TV.save(KEY, state);
  let actx = null;
  const ac = () => { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== "running") actx.resume(); return actx; };
  const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const FLATS = { "C♯": "D♭", "D♯": "E♭", "F♯": "G♭", "G♯": "A♭", "A♯": "B♭" };
  const freq = (midi) => (state.a4 || 440) * Math.pow(2, (midi - 69) / 12);
  /* ---------- shared synth ---------- */
  function voice(midi, sound) {
    const c = ac(), t = c.currentTime, g = c.createGain(); g.connect(c.destination);
    const types = sound === "organ" ? ["sine", "sine"] : sound === "square" ? ["square"] : ["triangle", "sine"];
    const oscs = types.map((tp, k) => { const o = c.createOscillator(); o.type = tp; o.frequency.value = freq(midi) * (k ? 2 : 1); const og = c.createGain(); og.gain.value = k ? 0.25 : 1; o.connect(og).connect(g); o.start(t); return o; });
    const peak = sound === "square" ? 0.08 : 0.22;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
    if (sound === "piano") g.gain.exponentialRampToValueAtTime(peak * 0.3, t + 0.6);
    return { g, oscs, sound };
  }
  function stopVoice(v) { if (!v) return; const t = actx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), t); v.g.gain.exponentialRampToValueAtTime(0.0001, t + (v.sound === "piano" ? 0.8 : 0.15)); v.oscs.forEach((o) => o.stop(t + 1)); }
  function tone(midi, ms, sound = "piano") { const v = voice(midi, sound); setTimeout(() => stopVoice(v), ms); }
  /* ---------- piano ---------- */
  const KINDS = { "Major scale": [0, 2, 4, 5, 7, 9, 11, 12], "Natural minor scale": [0, 2, 3, 5, 7, 8, 10, 12], "Harmonic minor": [0, 2, 3, 5, 7, 8, 11, 12], "Major pentatonic": [0, 2, 4, 7, 9, 12], "Minor pentatonic": [0, 3, 5, 7, 10, 12], "Blues scale": [0, 3, 5, 6, 7, 10, 12], "Dorian mode": [0, 2, 3, 5, 7, 9, 10, 12], "Mixolydian mode": [0, 2, 4, 5, 7, 9, 10, 12], "Chromatic": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "Major chord": [0, 4, 7], "Minor chord": [0, 3, 7], "7th chord": [0, 4, 7, 10], "Major 7th chord": [0, 4, 7, 11], "Minor 7th chord": [0, 3, 7, 10], "Diminished chord": [0, 3, 6], "Augmented chord": [0, 4, 8], "Sus4 chord": [0, 5, 7], "Sus2 chord": [0, 2, 7] };
  const KEYMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ";": 16 };
  const N = 25;
  const midiOf = (i) => 12 * (state.oct + 1) + i;
  const active = {};
  let recording = null, recorded = TV.load(KEY + ".rec", null);
  function note(i, on) {
    const el = $("piano").querySelector(`[data-i="${i}"]`);
    if (on) {
      if (active[i]) stopVoice(active[i]);
      active[i] = voice(midiOf(i), state.sound);
      if (el) el.classList.add("on");
      if (recording) recording.ev.push([performance.now() - recording.t0, midiOf(i), 1]);
    } else {
      stopVoice(active[i]); delete active[i];
      if (el) el.classList.remove("on");
      if (recording) recording.ev.push([performance.now() - recording.t0, midiOf(i), 0]);
    }
  }
  function draw() {
    const whites = [];
    for (let i = 0; i < N; i++) if (![1, 3, 6, 8, 10].includes(i % 12)) whites.push(i);
    const w = 100 / whites.length;
    const keyFor = Object.fromEntries(Object.entries(KEYMAP).map(([k, v]) => [v, k]));
    let h = "";
    whites.forEach((i, k) => { h += `<div class="wk" data-i="${i}" style="left:${k * w}%;width:${w}%">${keyFor[i] ? `<kbd>${keyFor[i].toUpperCase()}</kbd>` : ""}<span>${state.labels ? NAMES[i % 12] + (i % 12 === 0 ? state.oct + Math.floor(i / 12) : "") : ""}</span></div>`; });
    for (let i = 0; i < N; i++) if ([1, 3, 6, 8, 10].includes(i % 12)) { const lw = whites.indexOf(i - 1); h += `<div class="bk" data-i="${i}" style="left:${(lw + 1) * w - w * 0.3}%;width:${w * 0.6}%">${keyFor[i] ? `<kbd>${keyFor[i].toUpperCase()}</kbd>` : ""}<span>${state.labels ? NAMES[i % 12] : ""}</span></div>`; }
    $("piano").innerHTML = h;
    highlight();
  }
  function highlight() {
    const iv = KINDS[state.kind] || KINDS["Major scale"];
    const set = new Set(iv.map((x) => state.root + x));
    $("piano").querySelectorAll("[data-i]").forEach((el) => { const i = +el.dataset.i; el.classList.toggle("hl", set.has(i)); el.classList.toggle("root", i === state.root || i === state.root + 12); });
    // spell it the way it's written in music: a scale uses each letter once (C minor has E♭, not D♯), a chord is stacked in thirds
    const spell = (flat) => iv.map((x) => { const n = NAMES[(state.root + x) % 12]; return flat && FLATS[n] ? FLATS[n] : n; });
    const fit = (names) => { const l = names.map((n) => "CDEFGAB".indexOf(n[0])); return /chord/i.test(state.kind) && !/sus/i.test(state.kind) ? l.filter((x, n) => n && (x - l[n - 1] + 7) % 7 === 2).length : new Set(l).size; };
    const a = fit(spell(false)), b = fit(spell(true)), rule = [5, 10, 3, 8, 1].includes(state.root) || (/minor|blues/i.test(state.kind) && [2, 7, 0, 5].includes(state.root));
    const out = spell(a === b ? rule : b > a), has = (n) => out.includes(n), letter = (l) => out.some((n) => n[0] === l);
    if (iv.length === 8) { if (has("F") && has("F♯") && !letter("E")) out.forEach((n, i) => n === "F" && (out[i] = "E♯")); if (has("C") && has("C♯") && !letter("B")) out.forEach((n, i) => n === "C" && (out[i] = "B♯")); }
    $("notes").textContent = out.join("  ");
  }
  let down = false, last = null;
  const keyAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest("[data-i]") && $("piano").contains(el) ? +el.closest("[data-i]").dataset.i : null; };
  $("piano").addEventListener("pointerdown", (e) => { down = true; $("piano").setPointerCapture(e.pointerId); const i = keyAt(e.clientX, e.clientY); if (i != null) { note(i, true); last = i; } });
  $("piano").addEventListener("pointermove", (e) => { if (!down) return; const i = keyAt(e.clientX, e.clientY); if (i !== last) { if (last != null) note(last, false); if (i != null) note(i, true); last = i; } });
  const up = () => { if (down && last != null) note(last, false); down = false; last = null; };
  $("piano").addEventListener("pointerup", up); $("piano").addEventListener("pointercancel", up);
  $("playIt").addEventListener("click", () => {
    const iv = KINDS[state.kind], chord = /chord/i.test(state.kind);
    iv.forEach((x, k) => { const i = state.root + x; setTimeout(() => note(i, true), chord ? 0 : k * 320); setTimeout(() => note(i, false), chord ? 1400 : k * 320 + 300); });
    if (chord) setTimeout(() => iv.forEach((x, k) => { setTimeout(() => note(state.root + x, true), 300 + k * 260); setTimeout(() => note(state.root + x, false), 300 + k * 260 + 240); }), 1500);
  });
  function recUI() { $("rec").classList.toggle("on", !!recording); $("rec").textContent = recording ? "■ Stop recording" : "● Record"; $("playRec").disabled = !recorded || !recorded.length; $("recInfo").textContent = recording ? "Recording… play something" : recorded && recorded.length ? `${recorded.filter((x) => x[2]).length} notes, ${(recorded[recorded.length - 1][0] / 1000).toFixed(1)} s` : ""; }
  $("rec").addEventListener("click", () => {
    if (recording) { recorded = recording.ev; recording = null; if (recorded.length) { const t0 = recorded[0][0]; recorded = recorded.map(([t, m, o]) => [t - t0, m, o]); } TV.save(KEY + ".rec", recorded); TV.log("tropmusic", "Recorded a melody", `${recorded.filter((x) => x[2]).length} notes`); }
    else recording = { t0: performance.now(), ev: [] };
    recUI();
  });
  $("playRec").addEventListener("click", () => {
    if (!recorded) return;
    const live = {};
    recorded.forEach(([t, m, on]) => setTimeout(() => { const i = m - 12 * (state.oct + 1); const el = $("piano").querySelector(`[data-i="${i}"]`); if (on) { stopVoice(live[m]); live[m] = voice(m, state.sound); el?.classList.add("on"); } else { stopVoice(live[m]); delete live[m]; el?.classList.remove("on"); } }, t));
  });
  /* chord progressions in the chosen key */
  const PROGS = { "Pop (I–V–vi–IV)": [1, 5, 6, 4], "Sad pop (vi–IV–I–V)": [6, 4, 1, 5], "50s (I–vi–IV–V)": [1, 6, 4, 5], "Jazz (ii–V–I)": [2, 5, 1, 1], "Rock (I–IV–V–IV)": [1, 4, 5, 4], "Canon (I–V–vi–iii–IV–I–IV–V)": [1, 5, 6, 3, 4, 1, 4, 5], "12-bar blues": [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5], "Andalusian (vi–V–IV–III)": [6, 5, 4, "3M"] };
  const ROMAN = ["", "I", "ii", "iii", "IV", "V", "vi", "vii°"];
  function chordOf(deg) {
    const major = [0, 2, 4, 5, 7, 9, 11];
    if (deg === "3M") return { name: NAMES[(state.root + 4) % 12], roman: "III", notes: [4, 8, 11].map((x) => state.root + x) };
    const i = deg - 1, rootN = major[i];
    const third = major[(i + 2) % 7] + ((i + 2) >= 7 ? 12 : 0), fifth = major[(i + 4) % 7] + ((i + 4) >= 7 ? 12 : 0);
    const q = third - rootN === 4 ? "" : fifth - rootN === 6 ? "dim" : "m";
    const nm = NAMES[(state.root + rootN) % 12];
    return { name: nm + q, roman: ROMAN[deg], notes: [rootN, third, fifth].map((x) => state.root + x) };
  }
  function drawProg(onIdx = -1) {
    const p = PROGS[state.prog] || PROGS["Pop (I–V–vi–IV)"];
    $("chords").innerHTML = p.map((d, k) => { const c = chordOf(d); return `<span class="${k === onIdx ? "on" : ""}">${esc(c.name)}<small>${c.roman}</small></span>`; }).join("");
  }
  let progTimer = [], progOn = false;
  function stopProg() { progTimer.forEach(clearTimeout); progTimer = []; progOn = false; $("progPlay").textContent = "▶ Play"; drawProg(); highlight(); Object.keys(active).forEach((i) => note(+i, false)); }
  $("progPlay").addEventListener("click", () => {
    if (progOn) return stopProg();
    progOn = true; $("progPlay").textContent = "■ Stop";
    const p = PROGS[state.prog] || PROGS["Pop (I–V–vi–IV)"], bar = (60 / (state.bpm || 100)) * 4 * 1000;
    p.forEach((d, k) => {
      progTimer.push(setTimeout(() => {
        const c = chordOf(d);
        drawProg(k);
        $("piano").querySelectorAll("[data-i]").forEach((el) => { const i = +el.dataset.i; el.classList.toggle("hl", c.notes.some((n) => n % 12 === i % 12 && Math.abs(n - i) < 12)); el.classList.remove("root"); });
        c.notes.forEach((n) => { const v = voice(12 * (state.oct + 1) + n, state.sound); setTimeout(() => stopVoice(v), bar * 0.9); });
        for (let beat = 0; beat < 4; beat++) setTimeout(() => { if (progOn) click(ac().currentTime + 0.01, beat === 0 ? 2 : 1); }, (bar / 4) * beat);
      }, k * bar));
    });
    progTimer.push(setTimeout(stopProg, p.length * bar + 100));
  });
  $("progSel").innerHTML = Object.keys(PROGS).map((k) => `<option>${esc(k)}</option>`).join("");
  $("progSel").value = state.prog || "Pop (I–V–vi–IV)";
  $("progSel").addEventListener("change", () => { state.prog = $("progSel").value; save(); if (progOn) stopProg(); drawProg(); });
  $("root").addEventListener("change", () => setTimeout(drawProg));
  $("root").innerHTML = NAMES.map((n, i) => `<option value="${i}">${n}${FLATS[n] ? " / " + FLATS[n] : ""}</option>`).join("");
  $("kind").innerHTML = Object.keys(KINDS).map((k) => `<option>${k}</option>`).join("");
  $("root").addEventListener("change", () => { state.root = +$("root").value; save(); highlight(); });
  $("kind").addEventListener("change", () => { state.kind = $("kind").value; save(); highlight(); });
  $("oct").addEventListener("change", () => { state.oct = +$("oct").value; save(); draw(); });
  $("sound").addEventListener("change", () => { state.sound = $("sound").value; save(); });
  $("labels").addEventListener("change", (e) => { state.labels = e.target.checked; save(); draw(); });
  /* ---------- metronome ---------- */
  const TNAMES = [[20, "Grave"], [40, "Largo"], [60, "Adagio"], [76, "Andante"], [108, "Moderato"], [120, "Allegro"], [168, "Presto"], [200, "Prestissimo"]];
  function setBpm(v) { state.bpm = Math.max(20, Math.min(300, Math.round(v))); $("bpm").textContent = state.bpm; $("bpmR").value = state.bpm; let nm = "Grave"; for (const [b, n] of TNAMES) if (state.bpm >= b) nm = n; $("tempoName").textContent = nm; save(); }
  function drawBeats() { $("beats").innerHTML = Array.from({ length: state.sig }, (_, i) => `<button type="button" class="beat ${state.acc[i] === 2 ? "acc" : state.acc[i] === 0 ? "mute" : ""}" data-b="${i}" title="Click: normal → accent → mute">${i + 1}</button>`).join(""); }
  $("sig").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `<option value="${n}">${n}</option>`).join("");
  $("beats").addEventListener("click", (e) => { const b = e.target.closest("[data-b]"); if (!b) return; const i = +b.dataset.b; state.acc[i] = state.acc[i] === 1 ? 2 : state.acc[i] === 2 ? 0 : 1; save(); drawBeats(); });
  function click(time, level) {
    const c = ac(); const v = (state.vol / 100) * (level === 2 ? 1 : level === 1 ? 0.6 : 0.3);
    if (v <= 0) return;
    const g = c.createGain(); g.connect(c.destination);
    const o = c.createOscillator();
    o.frequency.value = { click: [1800, 1200, 900], wood: [1000, 800, 650], beep: [1320, 880, 660] }[state.snd][level === 2 ? 0 : level === 1 ? 1 : 2];
    o.type = state.snd === "beep" ? "sine" : state.snd === "wood" ? "triangle" : "square";
    const len = state.snd === "beep" ? 0.08 : 0.03;
    g.gain.setValueAtTime(v * (state.snd === "click" ? 0.35 : 0.8), time); g.gain.exponentialRampToValueAtTime(0.0001, time + len);
    o.connect(g); o.start(time); o.stop(time + len + 0.01);
  }
  let playing = false, nextT = 0, beatIdx = 0, subIdx = 0, timer = null, bars = 0;
  const queue = [];
  function schedule() {
    const c = ac();
    while (nextT < c.currentTime + 0.12) {
      if (subIdx === 0) { if (state.acc[beatIdx] !== 0) click(nextT, state.acc[beatIdx] ?? 1); queue.push({ t: nextT, b: beatIdx }); }
      else click(nextT, -1);
      nextT += 60 / state.bpm / state.sub;
      subIdx++;
      if (subIdx >= state.sub) { subIdx = 0; beatIdx++; if (beatIdx >= state.sig) { beatIdx = 0; bars++; trainer(); } }
    }
  }
  function trainer() {
    if (!$("trOn").checked) return;
    const every = Math.max(1, +$("trBars").value || 4), add = +$("trAdd").value || 5, max = +$("trMax").value || 160;
    if (bars % every === 0 && state.bpm < max) { setBpm(Math.min(max, state.bpm + add)); TV.toast(`${state.bpm} BPM`); }
  }
  function frame() {
    if (!playing) return;
    const c = ac();
    while (queue.length && queue[0].t <= c.currentTime) { const q = queue.shift(); $("beats").querySelectorAll(".beat").forEach((el, i) => el.classList.toggle("on", i === q.b)); }
    requestAnimationFrame(frame);
  }
  function start() { const c = ac(); playing = true; beatIdx = 0; subIdx = 0; bars = 0; queue.length = 0; nextT = c.currentTime + 0.06; timer = setInterval(schedule, 25); schedule(); frame(); $("play").textContent = "■ Stop"; TV.log("tropmusic", "Metronome", `${state.bpm} BPM`); }
  function stop() { playing = false; clearInterval(timer); $("play").textContent = "▶ Start"; $("beats").querySelectorAll(".beat").forEach((el) => el.classList.remove("on")); }
  $("play").addEventListener("click", () => (playing ? stop() : start()));
  $("bpmR").addEventListener("input", () => setBpm(+$("bpmR").value));
  document.querySelectorAll("[data-d]").forEach((b) => b.addEventListener("click", () => setBpm(state.bpm + +b.dataset.d)));
  let taps = [];
  function tap() { const t = performance.now(); taps = taps.filter((x) => t - x < 2500); taps.push(t); if (taps.length >= 2) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))); }
  $("tap").addEventListener("click", tap);
  $("sig").addEventListener("change", () => { state.sig = +$("sig").value; save(); drawBeats(); });
  $("sub").addEventListener("change", () => { state.sub = +$("sub").value; save(); });
  $("snd").addEventListener("change", () => { state.snd = $("snd").value; save(); click(ac().currentTime + 0.02, 2); });
  $("vol").addEventListener("input", () => { state.vol = +$("vol").value; save(); });
  /* ---------- keyboard (depends on the open tab) ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,select,textarea")) return;
    if (state.tab === "beats") return window.TropBeats.key(e);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (state.tab === "piano") {
      if (e.repeat) return;
      if (k === "z" || k === "x") { state.oct = Math.max(2, Math.min(6, state.oct + (k === "x" ? 1 : -1))); $("oct").value = state.oct; save(); draw(); return; }
      if (k in KEYMAP) { e.preventDefault(); note(KEYMAP[k], true); }
    } else if (state.tab === "met") {
      if (e.code === "Space") { e.preventDefault(); playing ? stop() : start(); }
      else if (k === "t") tap();
      else if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); setBpm(state.bpm + (e.shiftKey ? 5 : 1)); }
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); setBpm(state.bpm - (e.shiftKey ? 5 : 1)); }
    } else if (state.tab === "ear") {
      if (e.code === "Space" || e.key === "Enter") { if (e.target.closest("button")) return; e.preventDefault(); answered || !cur ? newQ() : playQ(); }
    }
  });
  document.addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (k in KEYMAP && active[KEYMAP[k]]) note(KEYMAP[k], false); });
  /* ---------- tuner ---------- */
  const INST = { chromatic: ["Chromatic (any note)", []], guitar: ["Guitar (standard)", ["E2", "A2", "D3", "G3", "B3", "E4"]], dropd: ["Guitar (drop D)", ["D2", "A2", "D3", "G3", "B3", "E4"]], bass: ["Bass (4 string)", ["E1", "A1", "D2", "G2"]], uke: ["Ukulele", ["G4", "C4", "E4", "A4"]], violin: ["Violin", ["G3", "D4", "A4", "E5"]], cello: ["Cello", ["C2", "G2", "D3", "A3"]] };
  const midiName = (n) => { const m = n.match(/^([A-G])(♯?)(\d)$/); return 12 * (+m[3] + 1) + NAMES.indexOf(m[1] + m[2]); };
  $("inst").innerHTML = Object.entries(INST).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join("");
  function drawStrings() { $("strings").innerHTML = INST[state.inst][1].map((n) => `<button class="tv-chip" type="button" data-n="${n}">${n.replace(/\d/, "")}<sub>${n.slice(-1)}</sub></button>`).join(""); }
  $("strings").addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) tone(midiName(b.dataset.n), 1800, "organ"); });
  $("inst").addEventListener("change", () => { state.inst = $("inst").value; save(); drawStrings(); });
  $("a4").addEventListener("change", () => { state.a4 = +$("a4").value; save(); });
  // autocorrelation pitch detection (about 40 Hz – 1.5 kHz)
  function detect(buf, rate) {
    const n = buf.length; let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    if (Math.sqrt(rms / n) < 0.01) return -1;
    const minLag = Math.floor(rate / 1500), maxLag = Math.floor(rate / 38);
    const c = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) { let s = 0; for (let i = 0; i < n - lag; i++) s += buf[i] * buf[i + lag]; c[lag] = s; }
    let best = -1;
    const thresh = Math.max(...c.slice(minLag)) * 0.9;
    for (let lag = minLag + 1; lag <= maxLag; lag++) if (c[lag] > c[lag - 1] && c[lag] >= c[lag + 1] && c[lag] >= thresh) { best = lag; break; }
    if (best < 0) return -1;
    const a = c[best - 1], b = c[best], d = c[best + 1];
    return rate / (best + ((a - d) / (2 * (a - 2 * b + d)) || 0));
  }
  let stream = null, raf = 0, smooth = [];
  async function micStart() {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { $("info").textContent = "Microphone blocked. Allow it in your browser's site settings."; return; }
    const c = ac(), src = c.createMediaStreamSource(stream), an = c.createAnalyser();
    an.fftSize = 4096; src.connect(an);
    const buf = new Float32Array(an.fftSize);
    $("mic").textContent = "■ Stop tuner";
    const loop = () => {
      an.getFloatTimeDomainData(buf);
      const f = detect(buf, c.sampleRate);
      if (f > 0) {
        smooth.push(f); if (smooth.length > 5) smooth.shift();
        const fs = [...smooth].sort((x, y) => x - y)[Math.floor(smooth.length / 2)];
        const midi = 69 + 12 * Math.log2(fs / state.a4);
        const strs = INST[state.inst][1];
        const target = strs.length ? strs.map(midiName).reduce((p, q) => (Math.abs(q - midi) < Math.abs(p - midi) ? q : p)) : Math.round(midi);
        const cents = Math.round((midi - target) * 100);
        $("tnote").innerHTML = `${NAMES[((target % 12) + 12) % 12]}<sub>${Math.floor(target / 12) - 1}</sub>`;
        $("needle").style.left = 50 + Math.max(-50, Math.min(50, cents)) + "%";
        $("needle").classList.toggle("ok", Math.abs(cents) <= 5);
        $("info").textContent = `${fs.toFixed(1)} Hz · ${cents > 0 ? "+" : ""}${cents} cents ${Math.abs(cents) <= 5 ? "✓ in tune" : cents < 0 ? "↑ tune up" : "↓ tune down"}`;
        $("strings").querySelectorAll("[data-n]").forEach((b) => b.classList.toggle("hit", midiName(b.dataset.n) === target && Math.abs(cents) <= 5));
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  }
  function micStop() { cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); stream = null; smooth = []; $("mic").textContent = "🎤 Start tuner"; }
  $("mic").addEventListener("click", () => (stream ? micStop() : micStart()));
  /* ---------- ear training ---------- */
  const INTERVALS = [["Minor 2nd", 1, 3], ["Major 2nd", 2, 2], ["Minor 3rd", 3, 2], ["Major 3rd", 4, 1], ["Perfect 4th", 5, 1], ["Tritone", 6, 3], ["Perfect 5th", 7, 1], ["Minor 6th", 8, 3], ["Major 6th", 9, 2], ["Minor 7th", 10, 3], ["Major 7th", 11, 3], ["Octave", 12, 1]];
  const CHORDS = [["Major", [0, 4, 7], 1], ["Minor", [0, 3, 7], 1], ["Diminished", [0, 3, 6], 2], ["Augmented", [0, 4, 8], 2], ["Dominant 7th", [0, 4, 7, 10], 3], ["Major 7th", [0, 4, 7, 11], 3], ["Minor 7th", [0, 3, 7, 10], 3], ["Sus4", [0, 5, 7], 3]];
  let cur = null, answered = false, sess = { r: 0, n: 0 };
  const pool = () => (state.eMode === "int" ? INTERVALS.filter((x) => x[2] <= state.eLevel).map((x) => ({ name: x[0], semis: [0, x[1]] })) : CHORDS.filter((x) => x[2] <= state.eLevel).map((x) => ({ name: x[0], semis: x[1] })));
  function drawEar() {
    $("eMode").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === state.eMode));
    $("eLevel").value = state.eLevel; $("eHarm").checked = state.eHarm;
    $("eDirWrap").hidden = state.eMode !== "int";
    $("eAns").innerHTML = pool().map((p) => `<button class="tv-btn" type="button" data-a="${esc(p.name)}" ${cur ? "" : "disabled"}>${esc(p.name)}</button>`).join("");
    $("eScore").textContent = sess.n ? `${sess.r}/${sess.n} this session` : "";
    const st = state.eStats[state.eMode] || {};
    $("eStats").innerHTML = pool().map((p) => { const s = st[p.name]; return `<div><span>${esc(p.name)}</span><b>${s ? Math.round((s[0] / s[1]) * 100) + "%" : "–"}</b></div>`; }).join("");
  }
  function playQ() {
    if (!cur) return;
    const harm = state.eMode === "chord" || state.eHarm;
    const q = cur;
    q.semis.forEach((s, k) => setTimeout(() => cur === q && tone(q.base + s, harm ? 1500 : 700), harm ? 0 : k * 750));
  }
  function newQ() {
    const p = pool(), pick = p[Math.floor(Math.random() * p.length)];
    cur = { ...pick, base: 55 + Math.floor(Math.random() * 13) };
    answered = false; $("eFb").textContent = ""; $("eAgain").disabled = false;
    drawEar(); playQ();
  }
  $("eNew").addEventListener("click", newQ);
  $("eAgain").addEventListener("click", playQ);
  $("eAns").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b || !cur || answered) return;
    answered = true;
    const ok = b.dataset.a === cur.name;
    const st = (state.eStats[state.eMode] = state.eStats[state.eMode] || {});
    const s = (st[cur.name] = st[cur.name] || [0, 0]); s[1]++; if (ok) s[0]++;
    sess.n++; if (ok) sess.r++;
    save(); drawEar();
    $("eAns").querySelectorAll("[data-a]").forEach((x) => { if (x.dataset.a === cur.name) x.classList.add("right"); else if (x === b || x.dataset.a === b.dataset.a) x.classList.add("wrong"); });
    $("eFb").innerHTML = ok ? `<span style="color:var(--tv-ok)">✓ Right!</span> Press Space for the next one.` : `<span style="color:var(--tv-danger)">✗ It was ${esc(cur.name)}.</span> Listen again with ↻.`;
    if (sess.n % 10 === 0) TV.log("tropmusic", "Ear training", `${sess.r}/${sess.n}`);
  });
  $("eMode").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { state.eMode = b.dataset.m; cur = null; $("eAgain").disabled = true; $("eFb").textContent = ""; save(); drawEar(); } });
  $("eLevel").addEventListener("change", () => { state.eLevel = +$("eLevel").value; cur = null; $("eAgain").disabled = true; save(); drawEar(); });
  $("eHarm").addEventListener("change", () => { state.eHarm = $("eHarm").checked; save(); });
  /* ---------- analyse a song: tempo + key ---------- */
  const CAMELOT = { maj: ["8B", "3B", "10B", "5B", "12B", "7B", "2B", "9B", "4B", "11B", "6B", "1B"], min: ["5A", "12A", "7A", "2A", "9A", "4A", "11A", "6A", "1A", "8A", "3A", "10A"] };
  const KMAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KMIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
  const corr = (a, b) => { const ma = a.reduce((x, y) => x + y) / 12, mb = b.reduce((x, y) => x + y) / 12; let n = 0, da = 0, db = 0; for (let i = 0; i < 12; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; } return n / Math.sqrt(da * db || 1); };
  function analyse(buf) {
    const sr = buf.sampleRate, ch = buf.numberOfChannels; const total = buf.length;
    const start = total > sr * 150 ? Math.floor(total / 2 - sr * 60) : 0, len = Math.min(total - start, sr * 120);
    const ds = Math.max(1, Math.round(buf.sampleRate / 22050)), sr2 = buf.sampleRate / ds, len2 = Math.floor(len / ds);
    const x = new Float32Array(len2); for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len2; i++) { let v = 0; for (let j = 0; j < ds; j++) v += d[start + i * ds + j]; x[i] += v / ds / ch; } }
    const N = 4096, H = 256, frames = Math.floor((len2 - N) / H); if (frames < 20) throw new Error("short");
    const win = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    const chroma = new Float64Array(12), bass = new Float64Array(12), flux = new Float32Array(frames); let prev = null, peak = 0, sumSq = 0;
    const binPc = new Int8Array(N / 2).fill(-1); for (let k = 1; k < N / 2; k++) { const f = k * sr2 / N; if (f >= 50 && f <= 2000) binPc[k] = ((Math.round(12 * Math.log2(f / 440)) % 12) + 12 + 9) % 12; }
    const re = new Float32Array(N), im = new Float32Array(N), mag = new Float32Array(N / 2);
    for (let f = 0; f < frames; f++) {
      const o = f * H; for (let i = 0; i < N; i++) { re[i] = x[o + i] * win[i]; im[i] = 0; } fft(re, im);
      let fl = 0; for (let k = 1; k < N / 2; k++) { const a = Math.hypot(re[k], im[k]), m = Math.log1p(100 * a); if (prev) { const d = m - prev[k]; if (d > 0 && k < 700) fl += d; } mag[k] = m; if (binPc[k] >= 0) { const hz = k * sr2 / N; if (hz >= 100) chroma[binPc[k]] += a; if (hz < 260) bass[binPc[k]] += a; } }
      prev = prev || new Float32Array(N / 2); prev.set(mag); flux[f] = fl;
    }
    for (let i = 0; i < len2; i++) { const v = Math.abs(x[i]); if (v > peak) peak = v; sumSq += x[i] * x[i]; }
    // tempo: autocorrelation of the onset curve (mean removed), weighted toward 120 BPM
    const fps = sr2 / H, m = flux.reduce((a, b) => a + b) / frames; const on = flux.map((v) => Math.max(0, v - m));
    const bpmScore = []; for (let bpm = 60; bpm <= 200; bpm += 0.5) { const lag = fps * 60 / bpm; let s = 0; const l0 = Math.floor(lag), fr = lag - l0; for (let i = 0; i + l0 + 1 < frames; i++) s += on[i] * (on[i + l0] * (1 - fr) + on[i + l0 + 1] * fr); bpmScore.push([bpm, s * Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.9) ** 2)]); }
    bpmScore.sort((a, b) => b[1] - a[1]); let bpm = bpmScore[0][0];
    // refine with neighbouring half-steps
    const keys = []; for (let r = 0; r < 12; r++) { const rot = (p) => p.map((_, i) => p[(i - r + 12) % 12]); keys.push({ r, mode: "maj", s: corr(chroma, rot(KMAJ)) }, { r, mode: "min", s: corr(chroma, rot(KMIN)) }); }
    keys.sort((a, b) => b.s - a.s);
    // relative major/minor share the same notes: let the bass decide when the scores are close
    const top = keys[0], relR = top.mode === "maj" ? (top.r + 9) % 12 : (top.r + 3) % 12, rel = keys.find((k) => k.r === relR && k.mode !== top.mode);
    if (rel && top.s - rel.s < 0.12 && bass[rel.r] > bass[top.r] * 1.08) { keys.splice(keys.indexOf(rel), 1); keys.unshift(rel); }
    return { bpm: Math.round(bpm), alt: [Math.round(bpm / 2), Math.round(bpm * 2)].filter((v) => v >= 50 && v <= 220), keys, dur: total / sr, peakDb: 20 * Math.log10(peak || 1e-9), rmsDb: 10 * Math.log10(sumSq / len2 || 1e-12), conf: keys[0].s - keys[1].s, bpmConf: bpmScore[0][1] / (bpmScore.find((b) => Math.abs(b[0] - bpm) > 8)?.[1] || 1) };
  }
  const KMAJN = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"], KMINN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
  const keyName = (k) => k.mode === "maj" ? `${KMAJN[k.r]} major` : `${KMINN[k.r]} minor`;
  let anaRes = null;
  async function anaFile(file) {
    if (!file) return; $("aOut").innerHTML = `<p class="tv-small" style="margin-top:12px">⏳ Listening to “${esc(file.name)}”…</p>`;
    try {
      const arr = await file.arrayBuffer(); const buf = await ac().decodeAudioData(arr.slice(0));
      await new Promise((r) => setTimeout(r, 30)); anaRes = analyse(buf); const r = anaRes, k = r.keys[0];
      const rel = keyName({ r: k.mode === "maj" ? (k.r + 9) % 12 : (k.r + 3) % 12, mode: k.mode === "maj" ? "min" : "maj" });
      const mm = Math.floor(r.dur / 60), ss = Math.round(r.dur % 60);
      $("aOut").innerHTML = `<div class="ana-res">
        <div><span class="tv-small">Tempo</span><b class="big">${r.bpm} BPM</b><span class="tv-small">${r.alt.length ? `could also be felt as ${r.alt.join(" or ")}` : ""}</span></div>
        <div><span class="tv-small">Key</span><b class="big">${keyName(k)}</b><span class="tv-small">Camelot ${CAMELOT[k.mode][k.r]} · same notes as ${rel}</span></div>
        <div><span class="tv-small">Confidence</span><b class="big">${r.conf > 0.08 ? "High" : r.conf > 0.03 ? "Medium" : "Low"}</b><span class="tv-small">runner-up: ${keyName(r.keys[1])}</span></div>
        <div><span class="tv-small">Length · loudness</span><b class="big">${mm}:${String(ss).padStart(2, "0")}</b><span class="tv-small">peak ${r.peakDb.toFixed(1)} dBFS · RMS ${r.rmsDb.toFixed(1)} dBFS</span></div></div>
        <div class="ctl" style="margin-top:12px"><button class="tv-btn tv-btn--primary" type="button" id="aMet">🥁 Metronome at ${r.bpm} BPM</button><button class="tv-btn" type="button" id="aBeat">🥁 Make a beat that fits</button><button class="tv-btn" type="button" id="aScale">🎹 Show ${keyName(k)} on the piano</button><button class="tv-btn" type="button" id="aDrone">▶ Check with a drone</button></div>
        <audio controls src="${URL.createObjectURL(file)}" style="width:100%;margin-top:10px"></audio>
        <p class="tv-small">Detection is automatic and usually right, but songs that change key or tempo, or have no clear beat, can fool it. Trust your ears: play the drone along with the song.</p>`;
      window.Trop8D.attach($("aOut").querySelector("audio"), buf);
      $("aMet").onclick = () => { setBpm(r.bpm); save(); tab("met"); };
      $("aBeat").onclick = () => { window.TropBeats.setTempo(r.bpm); window.TropBeats.setKey(k.r, k.mode !== "maj"); tab("beats"); TV.toast(`Beats set to ${r.bpm} BPM in ${keyName(k)}`); };
      $("aScale").onclick = () => { state.root = k.r; state.kind = k.mode === "maj" ? "Major scale" : "Natural minor scale"; $("root").value = state.root; $("kind").value = state.kind; save(); tab("piano"); highlight(); };
      $("aDrone").onclick = () => { $("dKey").value = k.r; $("dMode").value = k.mode; drone(true); };
      TV.log("tropmusic", "Analysed a song", `${r.bpm} BPM · ${keyName(k)}`);
    } catch (e) { $("aOut").innerHTML = `<p style="color:var(--tv-danger);margin-top:12px">Couldn't read that file${e.message === "short" ? " – it's too short" : ""}. Try an MP3, WAV or M4A.</p>`; }
  }
  $("aFile").addEventListener("change", (e) => anaFile(e.target.files[0]));
  $("aDrop").addEventListener("dragover", (e) => { e.preventDefault(); $("aDrop").classList.add("over"); });
  $("aDrop").addEventListener("dragleave", () => $("aDrop").classList.remove("over"));
  $("aDrop").addEventListener("drop", (e) => { e.preventDefault(); $("aDrop").classList.remove("over"); anaFile(e.dataTransfer.files[0]); });
  // YouTube + tap tempo + drone
  $("ytGo").addEventListener("click", () => { const u = $("ytUrl").value.trim(); const m = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || u.match(/^([\w-]{11})$/);
    if (!m) { TV.toast("That doesn't look like a YouTube link"); return; } $("ytBox").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; });
  let ytTaps = [];
  function ytTap() { const t = performance.now(); if (ytTaps.length && t - ytTaps[ytTaps.length - 1] > 2500) ytTaps = []; ytTaps.push(t); if (ytTaps.length > 16) ytTaps.shift();
    if (ytTaps.length >= 3) { const d = []; for (let i = 1; i < ytTaps.length; i++) d.push(ytTaps[i] - ytTaps[i - 1]); d.sort((a, b) => a - b); const med = d[Math.floor(d.length / 2)]; const bpm = Math.round(60000 / med); $("tapBpm").textContent = bpm; $("tapUse").disabled = ytTaps.length < 6; $("tapUse").dataset.bpm = bpm; } else $("tapBpm").textContent = "…"; }
  $("tapBtn").addEventListener("click", ytTap); $("tapReset").addEventListener("click", () => { ytTaps = []; $("tapBpm").textContent = "–"; $("tapUse").disabled = true; });
  $("tapUse").addEventListener("click", () => { setBpm(+$("tapUse").dataset.bpm); save(); tab("met"); });
  document.addEventListener("keydown", (e) => { if (state.tab === "ana" && (e.key === "t" || e.key === "T") && !e.target.closest("input,select,textarea")) ytTap(); });
  $("dKey").innerHTML = NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join("");
  let droneV = null;
  function drone(on) {
    if (droneV) { droneV.forEach((o) => { try { o.stop(); } catch (e) {} }); droneV = null; }
    $("dPlay").textContent = on ? "■ Stop drone" : "▶ Play drone"; if (!on) return;
    const c = ac(), r = +$("dKey").value, third = $("dMode").value === "min" ? 3 : 4, g = c.createGain(); g.gain.value = 0.06; g.connect(c.destination);
    droneV = [0, third, 7, 12].map((iv) => { const o = c.createOscillator(); o.type = "triangle"; o.frequency.value = 130.81 * 2 ** ((r + iv) / 12); o.connect(g); o.start(); return o; });
  }
  $("dPlay").addEventListener("click", () => drone(!droneV));
  ["dKey", "dMode"].forEach((id) => $(id).addEventListener("change", () => { if (droneV) drone(true); }));
  /* ---------- tabs ---------- */
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    ["piano", "beats", "met", "tun", "ear", "ana"].forEach((k) => ($(k + "-tab").hidden = k !== t)); if (t !== "ana" && typeof drone === "function" && droneV) drone(false);
    if (t !== "tun" && stream) micStop();
    if (t === "beats" && playing) stop();
    window.TropBeats.leave(t === "beats" ? "piano" : t);
    Object.keys(active).forEach((i) => note(+i, false));
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { if (location.hash) history.replaceState(null, "", location.pathname + location.search); tab(b.dataset.v); } });
  $("root").value = state.root; $("kind").value = state.kind; $("oct").value = state.oct; $("sound").value = state.sound; $("labels").checked = state.labels;
  $("sig").value = state.sig; $("sub").value = state.sub; $("snd").value = state.snd; $("vol").value = state.vol; $("inst").value = state.inst; $("a4").value = state.a4;
  window.TropMusic = { KINDS, chordOf, PROGS, detect, setBpm, pool, cur: () => cur, analyse };
  draw(); recUI(); setBpm(state.bpm); drawProg(); drawBeats(); drawStrings(); drawEar();
  // a link can open a tab directly: TropMusic/#beats
  const TABS = ["piano", "beats", "met", "tun", "ear", "ana"], fromHash = () => TABS.find((t) => location.hash === "#" + t);
  const shared = window.TropBeats.init({ ac, state, save, open: tab });
  tab(shared ? "beats" : fromHash() || (TABS.includes(state.tab) ? state.tab : "piano"));
  window.addEventListener("hashchange", () => { const t = fromHash(); if (t) tab(t); });
})();
