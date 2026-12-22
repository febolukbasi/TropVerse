/* TropMusic: the beat maker (Beats tab). Every sound is made here with the Web Audio API, there are no samples.
   app.js calls TropBeats.init({ ac, state, save, open }) and TropBeats.leave(tab) when another tab opens.
   A beat has four parts (A-D) of 16 steps, a song order, a kit, a key and a volume per track.
   Each part is stored as one short string, see pack(). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const STEPS = 16, PARTS = ["A", "B", "C", "D"], MAX_SONG = 16;
  const DRUMS = [["kick", "Kick"], ["snare", "Snare"], ["clap", "Clap"], ["hat", "Hi-hat"], ["open", "Open hat"], ["tom", "Tom"], ["cow", "Cowbell"], ["shake", "Shaker"]];
  const TRACKS = [...DRUMS, ["bass", "Bass"], ["lead", "Melody"]];
  const KITS = {
    "808": { name: "Deep 808", kick: [150, 46, 0.6], snare: [185, 0.17], hat: 0.045, open: 0.32, tom: 130, wave: "sine", cut: 18000 },
    punch: { name: "Punchy", kick: [190, 54, 0.28], snare: [220, 0.22], hat: 0.06, open: 0.38, tom: 160, wave: "sine", cut: 18000 },
    lofi: { name: "Dusty lo-fi", kick: [120, 50, 0.32], snare: [170, 0.16], hat: 0.035, open: 0.22, tom: 115, wave: "sine", cut: 3600 },
    chip: { name: "Retro game", kick: [260, 48, 0.16], snare: [320, 0.1], hat: 0.025, open: 0.12, tom: 240, wave: "square", cut: 9000 }
  };
  const SCALES = { minpent: ["Minor pentatonic", [0, 3, 5, 7, 10]], majpent: ["Major pentatonic", [0, 2, 4, 7, 9]], minor: ["Minor", [0, 2, 3, 5, 7, 8, 10]], major: ["Major", [0, 2, 4, 5, 7, 9, 11]], blues: ["Blues", [0, 3, 5, 6, 7, 10]] };
  const LEADS = { pluck: "Pluck", bell: "Bell", soft: "Soft keys", chip: "Game" };
  const SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

  /* ---------- the beat ---------- */
  const emptyPart = () => ({ d: DRUMS.map(() => new Array(STEPS).fill(0)), b: new Array(STEPS).fill(0), m: new Array(STEPS).fill(0) });
  const blankBeat = () => ({ id: "", name: "", bpm: 100, swing: 0, kit: "808", root: 0, scale: "minpent", lead: "pluck", song: "A", vol: {}, mute: {}, parts: { A: emptyPart(), B: emptyPart(), C: emptyPart(), D: emptyPart() } });
  const isEmpty = (p) => !p.b.some(Boolean) && !p.m.some(Boolean) && !p.d.some((r) => r.some(Boolean));
  // part -> 8 x 16 drum digits (0 off, 1 hit, 2 soft) + 16 bass digits (row 1-8) + 16 x 2 hex digits (melody rows as bits); long runs of 0 become z + count
  const pack = (p) => (isEmpty(p) ? "" : (p.d.map((r) => r.join("")).join("") + p.b.join("") + p.m.map((x) => x.toString(16).padStart(2, "0")).join("")).replace(/0{3,35}/g, (z) => "z" + z.length.toString(36)));
  function unpack(s) {
    const p = emptyPart(), t = String(s || "").replace(/z([0-9a-z])/g, (_, n) => "0".repeat(parseInt(n, 36)));
    if (!/^[0-2]{128}[0-8]{16}[0-9a-f]{32}$/.test(t)) return p;
    p.d = DRUMS.map((_, r) => [...t.slice(r * STEPS, (r + 1) * STEPS)].map(Number));
    p.b = [...t.slice(128, 144)].map(Number);
    p.m = Array.from({ length: STEPS }, (_, i) => parseInt(t.substr(144 + i * 2, 2), 16));
    return p;
  }
  const freeze = (b) => ({ id: b.id, name: b.name, bpm: b.bpm, swing: b.swing, kit: b.kit, root: b.root, scale: b.scale, lead: b.lead, song: b.song, vol: { ...b.vol }, mute: { ...b.mute }, parts: Object.fromEntries(PARTS.map((k) => [k, pack(b.parts[k])])) });
  const num = (v, lo, hi, d) => (Number.isFinite(+v) && v !== null && v !== "" ? Math.max(lo, Math.min(hi, Math.round(+v))) : d);
  function thaw(o) { // reads a saved or shared beat; anything odd falls back to the default
    const b = blankBeat(); if (!o || typeof o !== "object") return b;
    b.id = String(o.id || ""); b.name = String(o.name || "").slice(0, 60);
    b.bpm = num(o.bpm, 40, 220, 100); b.swing = num(o.swing, 0, 100, 0); b.root = num(o.root, 0, 11, 0);
    if (Object.hasOwn(KITS, o.kit)) b.kit = o.kit; if (Object.hasOwn(SCALES, o.scale)) b.scale = o.scale; if (Object.hasOwn(LEADS, o.lead)) b.lead = o.lead;
    if (/^[A-D]{1,16}$/.test(o.song)) b.song = o.song;
    TRACKS.forEach(([k]) => { if (o.vol && o.vol[k] !== undefined) b.vol[k] = num(o.vol[k], 0, 100, 80); if (o.mute && o.mute[k]) b.mute[k] = 1; });
    PARTS.forEach((k) => (b.parts[k] = unpack(o.parts && o.parts[k])));
    return b;
  }
  const degree = (row) => { const s = SCALES[beat.scale][1]; return s[row % s.length] + 12 * Math.floor(row / s.length); };
  function spelling() { // sharps or flats, whichever uses each letter once
    const pc = SCALES[beat.scale][1].map((x) => (x + beat.root) % 12), letters = (N) => new Set(pc.map((x) => N[x][0])).size, a = letters(SHARP), f = letters(FLAT);
    const flatKey = [5, 10, 3, 8, 1].includes(beat.root) || (/min|blues/.test(beat.scale) && [2, 7, 0].includes(beat.root));
    return f > a || (f === a && flatKey) ? FLAT : SHARP;
  }

  /* ---------- ready-made beats: x = hit, o = soft hit, digits = scale row ---------- */
  const STYLES = {
    boombap: { name: "Boom bap", bpm: 90, swing: 45, kit: "punch", scale: "minpent", lead: "soft", kick: "x..x....x.x.....", snare: "....x.......x..o", hat: "x.x.x.x.x.x.x.x.", bass: "1..1....3.4.....", lead1: "....5...4.3.....", lead2: "5..4..3.....1..." },
    lofi: { name: "Lo-fi", bpm: 76, swing: 55, kit: "lofi", scale: "majpent", lead: "soft", kick: "x......x..x.....", snare: "....x.......x...", hat: "o.x.o.x.o.x.o.xo", shake: "..o...o...o...o.", bass: "1.......5.......", lead1: "3.5...6...5.3...", lead2: "2.3...5...3.2..." },
    house: { name: "House", bpm: 124, swing: 0, kit: "808", scale: "minor", lead: "pluck", kick: "x...x...x...x...", clap: "....x.......x...", hat: "o..oo..oo..oo..o", open: "..x...x...x...x.", bass: "..1..1....1..3..", lead1: "5..5..5...4..4..", lead2: "3..3..3...4..4.." },
    techno: { name: "Techno", bpm: 132, swing: 0, kit: "808", scale: "minor", lead: "pluck", kick: "x...x...x...x...", clap: "....o.......o...", hat: "ooxoooxoooxoooxo", cow: "...o......o.....", bass: ".111.111.111.111", lead1: "8.....5.....3...", lead2: "8.....6.....5..." },
    trap: { name: "Trap", bpm: 140, swing: 0, kit: "808", scale: "minor", lead: "bell", kick: "x......x..x.....", snare: "........x.......", hat: "x.x.x.xxx.x.xxxx", open: "..............x.", bass: "1......1..3.....", lead1: "5...4...3.......", lead2: "6...5...3...2..." },
    dnb: { name: "Drum & bass", bpm: 174, swing: 0, kit: "punch", scale: "minor", lead: "pluck", kick: "x.........x.....", snare: "....x..o....x...", hat: "x.x.x.x.x.x.x.x.", shake: ".o.o.o.o.o.o.o.o", bass: "1.....1...3...2.", lead1: "5.......8.......", lead2: "4.......6......." },
    reggaeton: { name: "Reggaeton", bpm: 94, swing: 0, kit: "808", scale: "minor", lead: "pluck", kick: "x...x...x...x...", snare: "...x..x....x..x.", hat: "o.o.o.o.o.o.o.o.", bass: "1..1..1.6..6..6.", lead1: "5..5..5.3..3..3.", lead2: "4..4..4.2..2..2." },
    rock: { name: "Rock", bpm: 118, swing: 0, kit: "punch", scale: "blues", lead: "chip", kick: "x.......x.x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", tom: "..............oo", bass: "1.1.1.1.3.3.4.4.", lead1: "1...2.3...2.1...", lead2: "5...4.3...2.1..." },
    bossa: { name: "Bossa nova", bpm: 132, swing: 0, kit: "lofi", scale: "major", lead: "soft", kick: "x..xx..xx..xx..x", cow: "x..x..x...x..x..", shake: "oooooooooooooooo", bass: "1..55..11..55..1", lead1: "3..5..7...6..5..", lead2: "2..4..6...5..4.." },
    game: { name: "Video game", bpm: 150, swing: 0, kit: "chip", scale: "major", lead: "chip", kick: "x...x...x...x...", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", bass: "1.1.5.5.6.6.4.4.", lead1: "1.3.5.8.6.8.6.5.", lead2: "5.3.1.3.4.6.4.3." }
  };
  const hits = (s) => [...(s || "").padEnd(STEPS, ".")].map((c) => (c === "x" ? 1 : c === "o" ? 2 : 0));
  const rows = (s) => [...(s || "").padEnd(STEPS, ".")].map((c) => +c || 0);
  function fromStyle(st, root) {
    const b = blankBeat(); Object.assign(b, { bpm: st.bpm, swing: st.swing, kit: st.kit, scale: st.scale, lead: st.lead, song: "AABA", root });
    const mk = (lead, drums) => ({ d: DRUMS.map(([k]) => (drums ? hits(st[k]) : k === "hat" || k === "shake" ? hits(st[k]) : hits(""))), b: rows(st.bass), m: rows(lead).map((r) => (r ? 1 << (r - 1) : 0)) });
    b.parts.A = mk(st.lead1, true); b.parts.B = mk(st.lead2, true);
    b.parts.B.d[1][14] = b.parts.B.d[1][14] || 2; b.parts.B.d[1][15] = 1; // a small fill at the end of B
    b.parts.C = mk(st.lead1, false); // C is a quiet break
    return b;
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function surprise() {
    const st = pick(Object.values(STYLES)), b = fromStyle(st, Math.floor(Math.random() * 12));
    b.scale = pick(["minpent", "majpent", "minpent", "majpent", "blues"]); b.lead = pick(Object.keys(LEADS)); b.bpm = num(st.bpm + (Math.random() * 16 - 8), 60, 180, 100);
    const mel = (seed) => { let r = 2 + Math.floor(Math.random() * 4); return Array.from({ length: STEPS }, (_, i) => { if (seed && i < 8 && Math.random() < 0.8) return seed[i]; if (Math.random() > (i % 4 === 0 ? 0.75 : i % 2 === 0 ? 0.45 : 0.12)) return 0; r = Math.max(0, Math.min(7, r + pick([-2, -1, -1, 0, 1, 1, 2]))); return 1 << r; }); };
    b.parts.A.m = mel(); b.parts.B.m = mel(b.parts.A.m);
    ["A", "B"].forEach((k) => { let r = 1; b.parts[k].b = b.parts[k].b.map((x, i) => (x ? (i === 0 ? 1 : (r = pick([1, 1, r, 3, 4]))) : 0)); });
    b.parts.C.m = b.parts.A.m.slice(); b.parts.C.b = b.parts.A.b.slice();
    return b;
  }

  /* ---------- sound (works on the live context and on an offline one for the WAV file) ---------- */
  const noises = new WeakMap(), opens = new WeakMap();
  function noise(c) { let n = noises.get(c); if (!n) { n = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noises.set(c, n); } return n; }
  function chain(c) {
    const input = c.createGain(), low = c.createBiquadFilter(), comp = c.createDynamicsCompressor(), out = c.createGain(), send = c.createGain(), delay = c.createDelay(1.5), back = c.createGain();
    low.type = "lowpass"; low.Q.value = 0.4; comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.16; out.gain.value = 0.8; send.gain.value = 0.28; back.gain.value = 0.32;
    input.connect(low).connect(comp).connect(out).connect(c.destination);
    send.connect(delay); delay.connect(back).connect(delay); delay.connect(low);
    return { input, low, send, delay, out };
  }
  function tuneChain(ch, t) { ch.low.frequency.setValueAtTime(KITS[beat.kit].cut, t); ch.delay.delayTime.setValueAtTime(Math.min(1.4, (60 / beat.bpm / 4) * 3), t); }
  function env(c, to, t, peak, len, attack = 0.002) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + len); g.connect(to); return g; }
  function hiss(c, to, t, type, f, q, peak, len, attack) { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = env(c, to, t, peak, len, attack); s.buffer = noise(c); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl).connect(g); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.1); return g; }
  function osc(c, to, t, type, f, len, slide) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide[0], t + slide[1]); o.connect(to); o.start(t); o.stop(t + len + 0.1); return o; }
  function drum(c, to, k, t, v) {
    const K = KITS[beat.kit], sq = K.wave === "square";
    if (k === "kick") { osc(c, env(c, to, t, v * (sq ? 0.55 : 1), K.kick[2]), t, sq ? "square" : "sine", K.kick[0], K.kick[2], [K.kick[1], 0.09]); hiss(c, to, t, "highpass", 3000, 0.5, v * 0.12, 0.012); }
    if (k === "snare") { osc(c, env(c, to, t, v * 0.42, 0.11), t, sq ? "square" : "triangle", K.snare[0], 0.12, [K.snare[0] * 0.7, 0.1]); hiss(c, to, t, "highpass", 1700, 0.6, v * 0.5, K.snare[1]); }
    if (k === "clap") [0, 0.011, 0.023].forEach((d, i) => hiss(c, to, t + d, "bandpass", 1500, 1.1, v * 0.75, i === 2 ? 0.16 : 0.012));
    if (k === "hat" || k === "open") {
      const last = opens.get(c); if (last && t < last.end) { last.g.gain.cancelScheduledValues(t); last.g.gain.setTargetAtTime(0.0001, t, 0.008); opens.delete(c); } // a hi-hat closes the open one
      const len = k === "hat" ? K.hat : K.open, g = hiss(c, to, t, "highpass", 7200, 0.7, v * 0.34, len); if (k === "open") opens.set(c, { g, end: t + len });
    }
    if (k === "tom") osc(c, env(c, to, t, v * 0.7, 0.28), t, sq ? "square" : "sine", K.tom, 0.3, [K.tom * 0.55, 0.22]);
    if (k === "cow") { const g = env(c, to, t, v * 0.26, 0.2), f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 1.2; f.connect(g); osc(c, f, t, "square", 540, 0.2); osc(c, f, t, "square", 800, 0.2); }
    if (k === "shake") hiss(c, to, t, "bandpass", 5600, 0.9, v * 0.36, 0.06, 0.022);
  }
  const hz = (m) => ((state && state.a4) || 440) * Math.pow(2, (m - 69) / 12);
  function bass(c, to, row, t, v, step) {
    const f = hz(36 + beat.root + degree(row - 1)), len = Math.max(0.16, step * 1.7), chip = beat.kit === "chip";
    const g = env(c, to, t, v * 0.55, len, 0.006), low = c.createBiquadFilter(); low.type = "lowpass"; low.Q.value = 3; low.frequency.setValueAtTime(900, t); low.frequency.exponentialRampToValueAtTime(260, t + len); low.connect(g);
    osc(c, low, t, chip ? "square" : "sawtooth", f, len); osc(c, g, t, "triangle", f, len); // the overtones keep it audible on a phone speaker
  }
  function lead(c, ch, row, t, v) {
    const f = hz(60 + beat.root + degree(row)), L = beat.lead, len = { pluck: 0.32, bell: 0.9, soft: 0.6, chip: 0.16 }[L];
    const g = env(c, ch.input, t, v * { pluck: 0.26, bell: 0.2, soft: 0.28, chip: 0.11 }[L], len, L === "soft" ? 0.012 : 0.003); g.connect(ch.send);
    if (L === "pluck") { const l = c.createBiquadFilter(); l.type = "lowpass"; l.frequency.setValueAtTime(4200, t); l.frequency.exponentialRampToValueAtTime(700, t + 0.2); l.connect(g); osc(c, l, t, "sawtooth", f, len); }
    else if (L === "bell") { osc(c, g, t, "sine", f, len); const g2 = env(c, g, t, 0.35, 0.25); osc(c, g2, t, "sine", f * 2.76, 0.3); const g3 = env(c, g, t, 0.4, 0.6); osc(c, g3, t, "sine", f * 2, 0.6); }
    else if (L === "soft") { osc(c, g, t, "triangle", f, len); const g2 = env(c, g, t, 0.3, 0.3); osc(c, g2, t, "sine", f * 2, 0.3); }
    else osc(c, g, t, "square", f, len);
  }
  const level = (k) => (beat.mute[k] ? 0 : (beat.vol[k] ?? 80) / 80);
  function playStep(c, ch, part, i, t, step) {
    const p = beat.parts[part];
    DRUMS.forEach(([k], r) => { const h = p.d[r][i], v = level(k); if (h && v) drum(c, ch.input, k, t, v * (h === 2 ? 0.38 : 0.9)); });
    if (p.b[i] && level("bass")) bass(c, ch.input, p.b[i], t, level("bass"), step);
    if (p.m[i] && level("lead")) for (let r = 0; r < 8; r++) if (p.m[i] >> r & 1) lead(c, ch, r, t, level("lead"));
  }

  /* ---------- playing ---------- */
  let host = null, state = null, beat = blankBeat(), part = "A", half = 0, view = "drums", soft = false, songMode = false, rec = false;
  let live = null, playing = false, timer = 0, next = 0, idx = 0, pos = 0, curPart = "A", now = null;
  let queue = [];
  const stepLen = () => 60 / beat.bpm / 4;
  const swingOf = (i) => (i % 2 ? (beat.swing / 100) * 0.5 * stepLen() : 0);
  function out() { const c = host.ac(); if (!live) live = chain(c); live.out.gain.cancelScheduledValues(c.currentTime); live.out.gain.setValueAtTime(0.8, c.currentTime); tuneChain(live, c.currentTime); return c; }
  function schedule() {
    const c = host.ac(), ahead = document.hidden ? 1.4 : 0.12;
    if (next < c.currentTime - 0.25) next = c.currentTime + 0.05; // the phone slept: carry on from now
    while (next < c.currentTime + ahead) {
      if (idx === 0) curPart = songMode ? beat.song[pos % beat.song.length] : part;
      playStep(c, live, curPart, idx, next + swingOf(idx), stepLen());
      queue.push({ t: next, i: idx, part: curPart, pos: pos % beat.song.length });
      next += stepLen(); idx++;
      if (idx >= STEPS) { idx = 0; pos++; }
    }
  }
  function frame() {
    if (!playing) return;
    const c = host.ac(); let q = null;
    while (queue.length && queue[0].t <= c.currentTime) q = queue.shift();
    if (q) { now = q; light(q); }
    requestAnimationFrame(frame);
  }
  function light(q) {
    const g = $("bGrid"); g.querySelectorAll(".now").forEach((x) => x.classList.remove("now"));
    if (q && q.part === part) g.querySelectorAll(`[data-s="${q.i}"]`).forEach((x) => x.classList.add("now"));
    $("bHalf").querySelectorAll("button").forEach((b, k) => b.classList.toggle("live", !!q && q.part === part && (q.i >> 3) === k));
    $("bParts").querySelectorAll("button").forEach((b) => b.classList.toggle("live", !!q && b.dataset.p === q.part));
    $("bSong").querySelectorAll("[data-n]").forEach((b) => b.classList.toggle("live", !!q && songMode && +b.dataset.n === q.pos));
  }
  function session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} } // iPhone: play even when the silent switch is on
  function start(quiet) { // quiet: recording on an empty part, nothing to warn about
    if (playing) return;
    if (!quiet && PARTS.every((k) => isEmpty(beat.parts[k]))) { TV.toast("Tap a few squares first, or pick a style"); return; }
    if (!quiet && (songMode ? [...beat.song].every((k) => isEmpty(beat.parts[k])) : isEmpty(beat.parts[part]))) TV.toast(songMode ? "The parts in your song are still empty" : `Part ${part} is still empty`);
    session("playback");
    const c = out(); playing = true; idx = 0; pos = 0; queue = []; next = c.currentTime + 0.08;
    timer = setInterval(schedule, 25); schedule(); requestAnimationFrame(frame); buttons();
    TV.log("tropmusic", "Played a beat", `${beat.name || "New beat"} · ${beat.bpm} BPM`);
  }
  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer); queue = []; now = null; light(null);
    const c = host.ac(); live.out.gain.setTargetAtTime(0.0001, c.currentTime, 0.02); const old = live; live = null; setTimeout(() => old.out.disconnect(), 400);
    if (rec) rec = false; session("auto"); buttons();
  }
  const toggle = () => (playing ? stop() : start());
  function buttons() {
    $("bPlay").textContent = playing ? "■ Stop" : "▶ Play"; $("bRec").classList.toggle("on", rec); $("bRec").setAttribute("aria-pressed", rec);
    $("pBeat").textContent = playing ? "■ Stop beat" : "🥁 Play my beat"; $("pBeat").hidden = !playing && PARTS.every((k) => isEmpty(beat.parts[k]));
  }
  function tapDrum(r) { // tap a name to hear it; while recording it lands on the nearest step
    const c = out(); drum(c, live.input, DRUMS[r][0], c.currentTime + 0.005, 0.9 * (level(DRUMS[r][0]) || 1));
    if (!rec || !playing) return;
    const c0 = c.currentTime - (c.outputLatency || c.baseLatency || 0), nextQ = queue.find((q) => q.t > c0);
    let i = nextQ ? nextQ.i - (nextQ.t - c0) / stepLen() : idx; i = ((Math.round(i) % STEPS) + STEPS) % STEPS;
    const p = beat.parts[now ? now.part : part]; if (!p.d[r][i]) { remember(); p.d[r][i] = 1; changed(); grid(); if (now) light(now); }
  }

  /* ---------- undo and saving ---------- */
  let undos = [], redos = [], saved = "";
  const print = () => { const { id, ...x } = freeze(beat); return JSON.stringify(x); };
  function remember() { undos.push(JSON.stringify(freeze(beat))); if (undos.length > 60) undos.shift(); redos = []; }
  function travel(from, to) { if (!from.length) return; to.push(JSON.stringify(freeze(beat))); beat = thaw(JSON.parse(from.pop())); changed(); all(); }
  let saveT = 0;
  function changed() { clearTimeout(saveT); saveT = setTimeout(flush, 400); status(); }
  function flush() { clearTimeout(saveT); saveT = 0; if (!state) return; state.beat = freeze(beat); host.save(); }
  function status() { const s = print() === saved; $("bStatus").textContent = beat.id && s ? "Saved" : beat.id ? "Changed since you saved" : ""; $("bUndo").disabled = !undos.length; $("bRedo").disabled = !redos.length; }
  function load(b, keepUndo) { if (keepUndo !== false) remember(); beat = b; part = "A"; if (b.id) saved = print(); changed(); all(); }
  const list = () => (Array.isArray(state.beats) ? state.beats : (state.beats = []));
  function store() {
    const name = $("bName").value.trim() || `Beat ${list().length + 1}`; beat.name = name; if (!beat.id) beat.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const o = { ...freeze(beat), t: Date.now() }, i = list().findIndex((x) => x.id === beat.id); if (i >= 0) state.beats[i] = o; else state.beats.unshift(o);
    saved = print(); flush(); TV.toast(`Saved “${name}”`); TV.log("tropmusic", "Saved a beat", `${name} · ${beat.bpm} BPM`); $("bName").value = name; mine(); status();
  }

  /* ---------- files and links ---------- */
  function wav(buf) {
    const d = buf.getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), w = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return new Blob([v], { type: "audio/wav" });
  }
  async function render() {
    const order = songMode ? [...beat.song] : new Array(4).fill(part), rate = 44100, dur = order.length * STEPS * stepLen() + 1.5;
    const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(dur * rate), rate), ch = chain(c); tuneChain(ch, 0);
    order.forEach((p, n) => { for (let i = 0; i < STEPS; i++) playStep(c, ch, p, i, 0.01 + (n * STEPS + i) * stepLen() + swingOf(i), stepLen()); });
    return c.startRendering();
  }
  async function download() {
    if ((songMode ? [...beat.song] : [part]).every((k) => isEmpty(beat.parts[k]))) { TV.toast("There's nothing to export yet"); return; }
    const b = $("bWav"); b.disabled = true; b.textContent = "Making the file…";
    try { const file = wav(await render()), name = ($("bName").value.trim() || "beat").replace(/[^\p{L}\p{N}\- ]+/gu, "").trim() || "beat"; TV.download(`${name}.wav`, file); TV.log("tropmusic", "Exported a beat", name); }
    catch (e) { console.error(e); TV.toast("Couldn't make the file in this browser"); }
    b.disabled = false; b.textContent = "⬇ Audio file (WAV)";
  }
  function link() {
    const { id, ...o } = freeze(beat); o.name = $("bName").value.trim();
    const bytes = new TextEncoder().encode(JSON.stringify(o)); let s = ""; bytes.forEach((x) => (s += String.fromCharCode(x)));
    return location.origin + location.pathname + "#beat=" + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  async function share() {
    const url = link(), title = $("bName").value.trim() || "My beat";
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); TV.toast("Link copied. Anyone who opens it can play and change the beat"); } catch (e) { prompt("Copy this link:", url); }
  }
  function fromLink() {
    const m = location.hash.match(/^#beat=([\w-]+)$/); if (!m) return false;
    history.replaceState(null, "", location.pathname + location.search);
    try {
      const s = atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), o = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, (ch) => ch.charCodeAt(0))));
      if (!o || !o.parts) throw 0; delete o.id; const had = !PARTS.every((k) => isEmpty(beat.parts[k])); load(thaw(o), had); TV.toast(had ? "Shared beat opened. Undo brings back your own" : "Shared beat opened. Press Play", 4000);
    } catch (e) { TV.toast("That beat link is damaged"); }
    return true;
  }

  /* ---------- the grid ---------- */
  function rowList() {
    if (view === "drums") return DRUMS.map(([k, n], r) => ({ r, k, label: n, get: (i) => beat.parts[part].d[r][i], set: (i, v) => (beat.parts[part].d[r][i] = v) }));
    const N = spelling(), all = [7, 6, 5, 4, 3, 2, 1, 0];
    const nm = (r) => N[(beat.root + degree(r)) % 12];
    if (view === "bass") return all.map((r) => ({ r, k: "bass", label: nm(r), root: r % SCALES[beat.scale][1].length === 0, get: (i) => (beat.parts[part].b[i] === r + 1 ? 1 : 0), set: (i, v) => { const b = beat.parts[part].b; if (v) b[i] = r + 1; else if (b[i] === r + 1) b[i] = 0; } }));
    return all.map((r) => ({ r, k: "lead", label: nm(r), root: r % SCALES[beat.scale][1].length === 0, get: (i) => beat.parts[part].m[i] >> r & 1, set: (i, v) => { const m = beat.parts[part].m; m[i] = v ? m[i] | (1 << r) : m[i] & ~(1 << r); } }));
  }
  let R = [];
  function grid() {
    R = rowList(); const g = $("bGrid"); g.dataset.half = half; g.dataset.view = view;
    const focus = g.contains(document.activeElement) && document.activeElement.dataset.s !== undefined ? [document.activeElement.dataset.r, document.activeElement.dataset.s] : null;
    g.innerHTML = R.map((row, y) => `<div class="brow${beat.mute[row.k] ? " off" : ""}"><button type="button" class="blab${row.root ? " root" : ""}" data-lab="${y}" title="Tap to hear it">${esc(row.label)}</button>${Array.from({ length: STEPS }, (_, i) => { const v = row.get(i); return `<button type="button" class="bc${v ? " on" : ""}${v === 2 ? " soft" : ""}${i % 8 > 3 ? " alt" : ""}" data-r="${y}" data-s="${i}" tabindex="${y || i !== half * 8 ? -1 : 0}" aria-pressed="${!!v}" aria-label="${esc(row.label)}, step ${i + 1}"></button>`; }).join("")}</div>`).join("");
    if (focus) g.querySelector(`[data-r="${focus[0]}"][data-s="${focus[1]}"]`)?.focus();
    if (now) light(now);
  }
  function paintCell(y, i, v) {
    const row = R[y]; if (!row || row.get(i) === v) return;
    row.set(i, v); changed();
    if (view === "bass") for (let k = 0; k < R.length; k++) dress(k, i); else dress(y, i);
    if (v && !playing) { const c = out(), t = c.currentTime + 0.005; if (view === "drums") drum(c, live.input, row.k, t, v === 2 ? 0.38 : 0.9); else if (view === "bass") bass(c, live.input, row.r + 1, t, 1, stepLen()); else lead(c, live, row.r, t, 1); }
  }
  function dress(y, i) { const el = $("bGrid").querySelector(`[data-r="${y}"][data-s="${i}"]`), v = R[y].get(i); el.classList.toggle("on", !!v); el.classList.toggle("soft", v === 2); el.setAttribute("aria-pressed", !!v); }
  // the value a tap gives a square: the soft brush turns a loud hit soft before it clears it
  const flip = (v) => (view === "drums" && soft ? (v === 2 ? 0 : 2) : v === 1 ? 0 : 1);
  let stroke = null;
  function gridEvents() {
    const g = $("bGrid"), cell = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest && el.closest(".bc"); return c && g.contains(c) ? c : null; };
    const begin = () => { if (stroke.on) return; stroke.on = true; remember(); stroke.v = flip(R[stroke.y].get(stroke.i)); paintCell(stroke.y, stroke.i, stroke.v); };
    g.addEventListener("pointerdown", (e) => {
      if (e.button > 0 || !e.isPrimary) return; const c = e.target.closest(".bc"); if (!c) return;
      stroke = { id: e.pointerId, y: +c.dataset.r, i: +c.dataset.s, on: false, px: e.clientX, py: e.clientY }; try { g.setPointerCapture(e.pointerId); } catch (x) {}
      if (e.pointerType !== "touch") begin(); // a finger may be scrolling: wait for the tap or a sideways drag
    });
    g.addEventListener("pointermove", (e) => { if (!stroke || e.pointerId !== stroke.id) return;
      if (!stroke.on) { const dx = Math.abs(e.clientX - stroke.px), dy = Math.abs(e.clientY - stroke.py); if (dy > 10 && dy >= dx) { stroke = null; return; } } // going up or down is scrolling
      const c = cell(e); if (!c) return; const y = +c.dataset.r, i = +c.dataset.s; if (y === stroke.y && i === stroke.i) return; begin(); if (view === "drums" ? y === stroke.y : true) paintCell(view === "drums" ? stroke.y : y, i, stroke.v); });
    g.addEventListener("pointerup", (e) => { if (!stroke || e.pointerId !== stroke.id) return; begin(); stroke = null; parts(); if (now) light(now); });
    g.addEventListener("pointercancel", () => (stroke = null));
    g.addEventListener("click", (e) => { const l = e.target.closest("[data-lab]"), c = e.target.closest(".bc"); if (l) { if (view !== "drums") { const row = R[+l.dataset.lab], a = out(); view === "bass" ? bass(a, live.input, row.r + 1, a.currentTime + 0.005, 1, 0.2) : lead(a, live, row.r, a.currentTime + 0.005, 1); } else if (e.detail === 0) tapDrum(+l.dataset.lab); } else if (c && e.detail === 0) { remember(); paintCell(+c.dataset.r, +c.dataset.s, flip(R[+c.dataset.r].get(+c.dataset.s))); } });
    g.addEventListener("pointerdown", (e) => { const l = e.target.closest("[data-lab]"); if (l && view === "drums") tapDrum(+l.dataset.lab); });
    g.addEventListener("keydown", (e) => {
      const c = e.target.closest(".bc"); if (!c || !/^Arrow/.test(e.key)) return; e.preventDefault(); e.stopPropagation();
      const y = Math.max(0, Math.min(R.length - 1, +c.dataset.r + (e.key === "ArrowDown") - (e.key === "ArrowUp"))), i = Math.max(0, Math.min(STEPS - 1, +c.dataset.s + (e.key === "ArrowRight") - (e.key === "ArrowLeft")));
      if (getComputedStyle($("bHalf")).display !== "none" && (i >> 3) !== half) { half = i >> 3; halves(); grid(); }
      g.querySelector(`[data-r="${y}"][data-s="${i}"]`).focus();
    });
  }

  /* ---------- the rest of the screen ---------- */
  function halves() { $("bHalf").querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", k === half)); }
  function parts() { $("bParts").innerHTML = PARTS.map((k) => `<button type="button" data-p="${k}" aria-pressed="${k === part}" aria-label="Part ${k}${isEmpty(beat.parts[k]) ? ", empty" : ""}">${k}${isEmpty(beat.parts[k]) ? "" : "<i></i>"}</button>`).join(""); }
  function song() {
    $("bMode").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.m === "song") === songMode)); $("bSongBox").hidden = !songMode;
    $("bSong").innerHTML = [...beat.song].map((k, n) => `<button type="button" class="bs" data-n="${n}" title="Remove" aria-label="Remove part ${k}, number ${n + 1} in the song">${k}</button>`).join("");
  }
  function mixer() { $("bMix").innerHTML = TRACKS.map(([k, n]) => `<div class="bm"><button type="button" class="tv-btn" data-mute="${k}" aria-pressed="${!beat.mute[k]}" aria-label="${n} ${beat.mute[k] ? "off" : "on"}">${beat.mute[k] ? "Off" : "On"}</button><label><span>${n}</span><input type="range" min="0" max="100" value="${beat.vol[k] ?? 80}" data-vol="${k}" aria-label="${n} volume"></label></div>`).join(""); }
  function knobs() {
    $("bBpm").value = beat.bpm; $("bBpmV").textContent = beat.bpm; $("bSwing").value = beat.swing; $("bSwingV").textContent = beat.swing ? beat.swing + "%" : "off";
    $("bKit").value = beat.kit; $("bRoot").value = beat.root; $("bScale").value = beat.scale; $("bLead").value = beat.lead; if (document.activeElement !== $("bName")) $("bName").value = beat.name;
  }
  function views() { $("bView").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.w === view)); $("bBrush").hidden = view !== "drums"; $("bKeys").hidden = view === "drums"; $("bBrush").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.b === "soft") === soft)); }
  function mine() {
    const l = list(); $("bMineBox").hidden = !l.length;
    $("bMine").innerHTML = l.map((b) => `<div class="bl"><button type="button" class="blo" data-open="${esc(b.id)}"><b>${esc(b.name || "Beat")}</b><span class="tv-small">${+b.bpm || 100} BPM · ${esc((Object.hasOwn(KITS, b.kit) ? KITS[b.kit] : KITS["808"]).name)}</span></button><button type="button" class="tv-icon-btn tv-icon-btn--danger" data-del="${esc(b.id)}" aria-label="Delete ${esc(b.name || "Beat")}">✕</button></div>`).join("");
  }
  function all() { views(); halves(); parts(); song(); mixer(); knobs(); grid(); mine(); status(); buttons(); if (live) tuneChain(live, host.ac().currentTime); }

  function init(h) {
    host = h; state = h.state; if (state.beat) beat = thaw(state.beat);
    const own = beat.id && list().find((x) => x.id === beat.id); if (own) { const { id, ...x } = freeze(thaw(own)); saved = JSON.stringify(x); } else beat.id = "";
    const opts = (o, f) => Object.entries(o).map(([k, v]) => `<option value="${k}">${f(v)}</option>`).join("");
    $("bKit").innerHTML = opts(KITS, (v) => v.name); $("bScale").innerHTML = opts(SCALES, (v) => v[0]); $("bLead").innerHTML = opts(LEADS, (v) => v);
    $("bRoot").innerHTML = SHARP.map((n, i) => `<option value="${i}">${n}${FLAT[i] !== n ? " / " + FLAT[i] : ""}</option>`).join("");
    $("bStyle").innerHTML = `<option value="">Pick a style…</option>` + opts(STYLES, (v) => v.name);
    gridEvents();
    $("bPlay").addEventListener("click", toggle); $("pBeat").addEventListener("click", toggle);
    $("bRec").addEventListener("click", () => { rec = !rec; if (rec) { if (view !== "drums") { view = "drums"; views(); grid(); } if (!playing) { if (isEmpty(beat.parts[part])) { songMode = false; song(); start(true); } else start(); } TV.toast("Tap the drum names in time (or keys 1–8)"); } buttons(); });
    $("bStyle").addEventListener("change", () => { const st = STYLES[$("bStyle").value]; $("bStyle").value = ""; if (st) { load(fromStyle(st, beat.root)); if (!playing) start(); } });
    $("bLucky").addEventListener("click", () => { load(surprise()); if (!playing) start(); });
    $("bUndo").addEventListener("click", () => travel(undos, redos)); $("bRedo").addEventListener("click", () => travel(redos, undos));
    $("bView").addEventListener("click", (e) => { const b = e.target.closest("[data-w]"); if (b) { view = b.dataset.w; views(); grid(); } });
    $("bBrush").addEventListener("click", (e) => { const b = e.target.closest("[data-b]"); if (b) { soft = b.dataset.b === "soft"; views(); } });
    $("bHalf").addEventListener("click", (e) => { const b = e.target.closest("[data-h]"); if (b) { half = +b.dataset.h; halves(); grid(); } });
    $("bParts").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { part = b.dataset.p; parts(); grid(); } });
    $("bCopy").addEventListener("change", () => { const to = $("bCopy").value; $("bCopy").value = ""; if (!to || to === part) return; remember(); beat.parts[to] = unpack(pack(beat.parts[part])); const from = part; part = to; changed(); parts(); grid(); TV.toast(`Copied part ${from} to ${to}`); });
    $("bClear").addEventListener("click", () => { if (isEmpty(beat.parts[part])) return; remember(); const p = beat.parts[part]; if (view === "drums") p.d = emptyPart().d; else if (view === "bass") p.b = emptyPart().b; else p.m = emptyPart().m; changed(); parts(); grid(); TV.toast(`Cleared the ${view === "lead" ? "melody" : view} in part ${part}. Undo brings it back`); });
    $("bMode").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { songMode = b.dataset.m === "song"; if (playing) { pos = 0; } song(); } });
    $("bSong").addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (!b) return; if (beat.song.length < 2) { TV.toast("A song needs at least one part"); return; } remember(); const n = +b.dataset.n; beat.song = beat.song.slice(0, n) + beat.song.slice(n + 1); changed(); song(); });
    $("bAdd").addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b) return; if (beat.song.length >= MAX_SONG) { TV.toast(`A song can have ${MAX_SONG} parts`); return; } remember(); beat.song += b.dataset.a; changed(); song(); });
    $("bBpm").addEventListener("input", () => { beat.bpm = +$("bBpm").value; $("bBpmV").textContent = beat.bpm; changed(); if (live) tuneChain(live, host.ac().currentTime); });
    $("bSwing").addEventListener("input", () => { beat.swing = +$("bSwing").value; $("bSwingV").textContent = beat.swing ? beat.swing + "%" : "off"; changed(); });
    $("bKit").addEventListener("change", () => { remember(); beat.kit = $("bKit").value; changed(); if (live) tuneChain(live, host.ac().currentTime); });
    ["bRoot", "bScale", "bLead"].forEach((id) => $(id).addEventListener("change", () => { remember(); beat[{ bRoot: "root", bScale: "scale", bLead: "lead" }[id]] = id === "bRoot" ? +$(id).value : $(id).value; changed(); grid(); }));
    $("bMix").addEventListener("input", (e) => { const k = e.target.dataset.vol; if (k) { beat.vol[k] = +e.target.value; changed(); } });
    $("bMix").addEventListener("click", (e) => { const b = e.target.closest("[data-mute]"); if (!b) return; const k = b.dataset.mute; if (beat.mute[k]) delete beat.mute[k]; else beat.mute[k] = 1; changed(); mixer(); grid(); $("bMix").querySelector(`[data-mute="${k}"]`).focus(); });
    $("bName").addEventListener("input", () => { beat.name = $("bName").value.trim(); changed(); });
    $("bSave").addEventListener("click", store); $("bWav").addEventListener("click", download); $("bShare").addEventListener("click", share);
    $("bNew").addEventListener("click", () => { stop(); load(blankBeat()); $("bName").value = ""; TV.toast("New beat. Undo brings the last one back"); });
    $("bMine").addEventListener("click", (e) => {
      const o = e.target.closest("[data-open]"), d = e.target.closest("[data-del]");
      if (o) { const b = list().find((x) => x.id === o.dataset.open); if (b) { load(thaw(b)); $("bGrid").scrollIntoView({ behavior: "smooth", block: "center" }); } }
      if (d) { const b = list().find((x) => x.id === d.dataset.del); if (b && confirm(`Delete “${b.name}”?`)) { state.beats = list().filter((x) => x !== b); if (beat.id === b.id) beat.id = ""; flush(); mine(); status(); } }
    });
    document.addEventListener("visibilitychange", () => { if (document.hidden && saveT) flush(); if (playing) schedule(); });
    window.addEventListener("pagehide", () => { if (saveT) flush(); });
    window.addEventListener("hashchange", () => { if (fromLink()) host.open("beats"); });
    all();
    return fromLink();
  }
  function key(e) {
    if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); e.shiftKey || e.key.toLowerCase() === "y" ? travel(redos, undos) : travel(undos, redos); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Space") { if (e.target.closest("button:not(.bc):not(.blab)")) return; e.preventDefault(); if (!e.repeat) toggle(); }
    else if (/^[1-8]$/.test(e.key) && !e.repeat) tapDrum(+e.key - 1);
  }
  // the beat keeps going on the Piano tab, so you can play along; the other tabs make their own sound
  const leave = (tab) => { if (tab !== "piano") stop(); buttons(); };
  const setTempo = (bpm) => { while (bpm > 220) bpm /= 2; while (bpm < 40) bpm *= 2; remember(); beat.bpm = Math.round(bpm); changed(); knobs(); };
  window.TropBeats = { init, key, leave, stop, setTempo, setKey: (root, minor) => { beat.root = root; beat.scale = minor ? "minor" : "major"; changed(); knobs(); grid(); }, beat: () => beat, pack, unpack, thaw, freeze, STYLES, fromStyle, surprise, render, link, playing: () => playing };
})();
