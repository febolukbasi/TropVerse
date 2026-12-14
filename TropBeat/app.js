/* TropBeat — Metronome and tuner. Data stays in this browser (localStorage "tropbeat.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropbeat.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { tab: "met", bpm: 100, sig: 4, sub: 1, snd: "click", vol: 80, acc: [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], inst: "guitar", a4: 440, ...state };
  const save = () => TV.save(KEY, state);
  let ctx = null;
  const ac = () => { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
  const NAMES = [[20, "Grave"], [40, "Largo"], [60, "Adagio"], [76, "Andante"], [108, "Moderato"], [120, "Allegro"], [168, "Presto"], [200, "Prestissimo"]];
  function setBpm(v) { state.bpm = Math.max(20, Math.min(300, Math.round(v))); $("bpm").textContent = state.bpm; $("bpmR").value = state.bpm; let nm = "Grave"; for (const [b, n] of NAMES) if (state.bpm >= b) nm = n; $("tempoName").textContent = nm; save(); }
  function drawBeats() { $("beats").innerHTML = Array.from({ length: state.sig }, (_, i) => `<div class="beat ${state.acc[i] === 2 ? "acc" : state.acc[i] === 0 ? "mute" : ""}" data-i="${i}" title="Click: normal → accent → mute">${i + 1}</div>`).join(""); }
  $("sig").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => `<option value="${n}">${n}</option>`).join("");
  $("beats").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i; state.acc[i] = state.acc[i] === 1 ? 2 : state.acc[i] === 2 ? 0 : 1; save(); drawBeats(); });
  function click(time, level) {
    const c = ac(); const v = (state.vol / 100) * (level === 2 ? 1 : level === 1 ? 0.6 : 0.3);
    if (v <= 0) return;
    const g = c.createGain(); g.connect(c.destination);
    const o = c.createOscillator();
    const f = { click: [1800, 1200, 900], wood: [1000, 800, 650], beep: [1320, 880, 660] }[state.snd][level === 2 ? 0 : level === 1 ? 1 : 2];
    o.frequency.value = f; o.type = state.snd === "beep" ? "sine" : state.snd === "wood" ? "triangle" : "square";
    const len = state.snd === "beep" ? 0.08 : 0.03;
    g.gain.setValueAtTime(v * (state.snd === "click" ? 0.35 : 0.8), time); g.gain.exponentialRampToValueAtTime(0.0001, time + len);
    o.connect(g); o.start(time); o.stop(time + len + 0.01);
  }
  let playing = false, nextT = 0, beatIdx = 0, subIdx = 0, timer = null, bars = 0;
  const queue = [];
  function schedule() {
    const c = ac();
    while (nextT < c.currentTime + 0.12) {
      const lvl = subIdx === 0 ? state.acc[beatIdx] ?? 1 : 0.5;
      if (subIdx === 0) { if (state.acc[beatIdx] !== 0) click(nextT, state.acc[beatIdx] ?? 1); queue.push({ t: nextT, b: beatIdx }); }
      else click(nextT, -1);
      void lvl;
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
    while (queue.length && queue[0].t <= c.currentTime) {
      const q = queue.shift();
      $("beats").querySelectorAll(".beat").forEach((el, i) => el.classList.toggle("on", i === q.b));
    }
    requestAnimationFrame(frame);
  }
  function start() { const c = ac(); playing = true; beatIdx = 0; subIdx = 0; bars = 0; queue.length = 0; nextT = c.currentTime + 0.06; timer = setInterval(schedule, 25); schedule(); frame(); $("play").textContent = "■ Stop"; TV.log("tropbeat", "Metronome", `${state.bpm} BPM`); }
  function stop() { playing = false; clearInterval(timer); $("play").textContent = "▶ Start"; $("beats").querySelectorAll(".beat").forEach((el) => el.classList.remove("on")); }
  $("play").addEventListener("click", () => (playing ? stop() : start()));
  $("bpmR").addEventListener("input", () => setBpm(+$("bpmR").value));
  document.querySelectorAll("[data-d]").forEach((b) => b.addEventListener("click", () => setBpm(state.bpm + +b.dataset.d)));
  let taps = [];
  function tap() { const t = performance.now(); taps = taps.filter((x) => t - x < 2500); taps.push(t); if (taps.length >= 2) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); setBpm(60000 / d); } $("tap").classList.add("tv-btn--primary"); setTimeout(() => $("tap").classList.remove("tv-btn--primary"), 90); }
  $("tap").addEventListener("click", tap);
  $("sig").addEventListener("change", () => { state.sig = +$("sig").value; save(); drawBeats(); });
  $("sub").addEventListener("change", () => { state.sub = +$("sub").value; save(); });
  $("snd").addEventListener("change", () => { state.snd = $("snd").value; save(); click(ac().currentTime + 0.02, 2); });
  $("vol").addEventListener("input", () => { state.vol = +$("vol").value; save(); });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,select,textarea") || state.tab !== "met") return;
    if (e.code === "Space") { e.preventDefault(); playing ? stop() : start(); }
    else if (e.key === "t" || e.key === "T") tap();
    else if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); setBpm(state.bpm + (e.shiftKey ? 5 : 1)); }
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); setBpm(state.bpm - (e.shiftKey ? 5 : 1)); }
  });
  /* ---------- tuner ---------- */
  const NOTE = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const INST = { chromatic: ["Chromatic (any note)", []], guitar: ["Guitar (standard)", ["E2", "A2", "D3", "G3", "B3", "E4"]], dropd: ["Guitar (drop D)", ["D2", "A2", "D3", "G3", "B3", "E4"]], bass: ["Bass (4 string)", ["E1", "A1", "D2", "G2"]], uke: ["Ukulele", ["G4", "C4", "E4", "A4"]], violin: ["Violin", ["G3", "D4", "A4", "E5"]], cello: ["Cello", ["C2", "G2", "D3", "A3"]] };
  const midiOf = (n) => { const m = n.match(/^([A-G])(♯?)(\d)$/); return 12 * (+m[3] + 1) + NOTE.indexOf(m[1] + m[2]); };
  const freqOf = (midi) => state.a4 * Math.pow(2, (midi - 69) / 12);
  $("inst").innerHTML = Object.entries(INST).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join("");
  function drawStrings() { $("strings").innerHTML = INST[state.inst][1].map((n) => `<button class="tv-chip" type="button" data-n="${n}">${n.replace(/\d/, "")}<sub>${n.slice(-1)}</sub></button>`).join(""); }
  $("strings").addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (!b) return; const c = ac(), o = c.createOscillator(), g = c.createGain(); o.type = "triangle"; o.frequency.value = freqOf(midiOf(b.dataset.n)); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.4, c.currentTime + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 2); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 2.05); });
  $("inst").addEventListener("change", () => { state.inst = $("inst").value; save(); drawStrings(); });
  $("a4").addEventListener("change", () => { state.a4 = +$("a4").value; save(); });
  // autocorrelation pitch detection (works well for 40 Hz – 1.5 kHz)
  function detect(buf, rate) {
    const N = buf.length; let rms = 0;
    for (let i = 0; i < N; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / N);
    if (rms < 0.01) return -1;
    const minLag = Math.floor(rate / 1500), maxLag = Math.floor(rate / 38);
    const c = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) { let s = 0; for (let i = 0; i < N - lag; i++) s += buf[i] * buf[i + lag]; c[lag] = s; }
    let best = -1, bestV = 0;
    const thresh = Math.max(...c.slice(minLag)) * 0.9;
    for (let lag = minLag + 1; lag <= maxLag; lag++) { if (c[lag] > c[lag - 1] && c[lag] >= c[lag + 1] && c[lag] >= thresh) { best = lag; bestV = c[lag]; break; } }
    if (best < 0) return -1;
    void bestV;
    const a = c[best - 1], b = c[best], d = c[best + 1];
    const shift = (a - d) / (2 * (a - 2 * b + d)) || 0;
    return rate / (best + shift);
  }
  let stream = null, raf = 0, smooth = [];
  async function micStart() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { $("info").textContent = "Microphone blocked. Allow it in your browser's site settings."; return; }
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
        let midi = 69 + 12 * Math.log2(fs / state.a4);
        const strs = INST[state.inst][1];
        let target = Math.round(midi);
        if (strs.length) { target = strs.map(midiOf).reduce((p, q) => (Math.abs(q - midi) < Math.abs(p - midi) ? q : p)); }
        const cents = Math.round((midi - target) * 100);
        const name = NOTE[((target % 12) + 12) % 12], oct = Math.floor(target / 12) - 1;
        $("note").innerHTML = `${name}<sub>${oct}</sub>`;
        const cl = Math.max(-50, Math.min(50, cents));
        $("needle").style.left = 50 + cl + "%";
        $("needle").classList.toggle("ok", Math.abs(cents) <= 5);
        $("info").textContent = `${fs.toFixed(1)} Hz · ${cents > 0 ? "+" : ""}${cents} cents ${Math.abs(cents) <= 5 ? "✓ in tune" : cents < 0 ? "↑ tune up" : "↓ tune down"}`;
        $("strings").querySelectorAll("[data-n]").forEach((b) => b.classList.toggle("hit", midiOf(b.dataset.n) === target && Math.abs(cents) <= 5));
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  }
  function micStop() { cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); stream = null; smooth = []; $("mic").textContent = "🎤 Start tuner"; }
  $("mic").addEventListener("click", () => (stream ? micStop() : micStart()));
  function tab(t) { state.tab = t; save(); $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t)); $("met").hidden = t !== "met"; $("tun").hidden = t !== "tun"; if (t !== "tun" && stream) micStop(); }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) tab(b.dataset.v); });
  $("sig").value = state.sig; $("sub").value = state.sub; $("snd").value = state.snd; $("vol").value = state.vol; $("inst").value = state.inst; $("a4").value = state.a4;
  window.TropBeat = { detect, setBpm };
  setBpm(state.bpm); drawBeats(); drawStrings(); tab(state.tab === "tun" ? "tun" : "met");
})();
