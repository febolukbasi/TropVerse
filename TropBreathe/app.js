/* TropBreathe — Guided breathing to calm down. Data stays in this browser (localStorage "tropbreathe.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropbreathe.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const PATTERNS = [
    { id: "calm", name: "Calm down", p: [4, 0, 6, 0], d: "Longer out than in. The simplest way to relax, any time." },
    { id: "box", name: "Box breathing", p: [4, 4, 4, 4], d: "Even and steady. Good for focus and stress, used by pilots and athletes." },
    { id: "478", name: "4-7-8 for sleep", p: [4, 7, 8, 0], d: "A long hold and slow exhale. Try it in bed. Start with 4 rounds." },
    { id: "coherent", name: "Coherent", p: [5.5, 0, 5.5, 0], d: "About 5.5 breaths a minute. Smooth and balancing, good for longer sessions." },
    { id: "sigh", name: "Quick reset", p: [3, 1, 7, 0], d: "Two quick sips of air in, one long sigh out. Fast relief when you're tense." },
    { id: "energy", name: "Wake up", p: [4, 0, 2, 0], d: "Quicker and lighter, to feel more alert. Stop if you feel dizzy." },
  ];
  let state = TV.load(KEY, null);
  if (!state || typeof state !== "object") state = {};
  state = { pattern: "calm", custom: [4, 2, 6, 0], mins: 3, sound: false, vibe: false, days: {}, ...state };
  const save = () => TV.save(KEY, state);
  const NAMES = ["Breathe in", "Hold", "Breathe out", "Hold"];
  const pattern = () => (state.pattern === "custom" ? { name: "My own", p: state.custom } : PATTERNS.find((x) => x.id === state.pattern) || PATTERNS[0]);

  function drawPatterns() {
    $("patterns").innerHTML = PATTERNS.map((x) => `<button type="button" class="pat" data-p="${x.id}" aria-pressed="${state.pattern === x.id}"><b>${x.name}</b><code>${x.p.filter((v, i) => v || i % 2 === 0).join(" · ")}</code><span>${x.d}</span></button>`).join("");
    state.custom.forEach((v, i) => { $("c" + i).value = v; });
  }
  $("patterns").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) { state.pattern = b.dataset.p; save(); drawPatterns(); if (running) restart(); } });
  $("useCustom").addEventListener("click", () => {
    const v = [0, 1, 2, 3].map((i) => Math.max(i % 2 ? 0 : 1, Math.min(20, parseFloat($("c" + i).value) || 0)));
    state.custom = v; state.pattern = "custom"; save(); drawPatterns();
    TV.toast(`Using ${v.join("-")}`);
    if (running) restart();
  });

  let audio = null;
  function tone(up) {
    if (!state.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(up ? 330 : 262, audio.currentTime);
      o.frequency.linearRampToValueAtTime(up ? 392 : 220, audio.currentTime + 0.6);
      g.gain.setValueAtTime(0.0001, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.9);
      o.connect(g).connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 1);
    } catch (e) { /* no audio */ }
  }

  let running = false, t0 = 0, raf = 0, lastPhase = -1, logged = 0;
  const ball = $("ball");
  const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
  function frame() {
    const P = pattern().p;
    const cycle = P.reduce((a, b) => a + b, 0);
    const el = (performance.now() - t0) / 1000;
    const total = state.mins * 60;
    if (total && el >= total) return finish(true);
    let t = el % cycle, ph = 0;
    while (t >= P[ph] && ph < 3) { t -= P[ph]; ph++; }
    while (P[ph] === 0) ph = (ph + 1) % 4;
    const frac = P[ph] ? Math.min(1, t / P[ph]) : 1;
    const s = ph === 0 ? 0.5 + 0.5 * ease(frac) : ph === 1 ? 1 : ph === 2 ? 1 - 0.5 * ease(frac) : 0.5;
    ball.style.transform = `scale(${s})`;
    if (ph !== lastPhase) {
      lastPhase = ph;
      $("phase").textContent = NAMES[ph];
      if (ph === 0 || ph === 2) tone(ph === 0);
      if (state.vibe && navigator.vibrate) navigator.vibrate(ph === 0 ? 60 : ph === 2 ? [30, 60, 30] : 20);
    }
    $("count").textContent = Math.ceil(P[ph] - t);
    if (total) {
      $("prog").style.setProperty("--p", `${(el / total) * 100}%`);
      const left = Math.ceil(total - el);
      $("left").textContent = `${Math.floor(left / 60)}:${pad2(left % 60)} left`;
    } else $("left").textContent = `${Math.floor(el / 60)}:${pad2(Math.floor(el % 60))}`;
    raf = requestAnimationFrame(frame);
  }
  function start() {
    running = true; t0 = performance.now(); lastPhase = -1;
    $("stage").classList.remove("idle");
    $("startBtn").innerHTML = `Stop <span class="tv-kbd">Space</span>`;
    raf = requestAnimationFrame(frame);
  }
  function restart() { cancelAnimationFrame(raf); start(); }
  function finish(done) {
    cancelAnimationFrame(raf);
    const el = running ? (performance.now() - t0) / 1000 : 0;
    running = false;
    $("stage").classList.add("idle");
    $("startBtn").innerHTML = `Start <span class="tv-kbd">Space</span>`;
    ball.style.transform = "scale(0.5)";
    $("phase").textContent = done ? "Well done 🌿" : "Ready?";
    $("count").textContent = "";
    $("prog").style.setProperty("--p", done ? "100%" : "0%");
    $("left").textContent = "";
    if (el >= 30) {
      const k = dayKey();
      state.days[k] = (state.days[k] || 0) + Math.round(el / 60 * 10) / 10;
      save(); renderStats();
      TV.log("tropbreathe", "Breathed", `${Math.max(1, Math.round(el / 60))} min · ${pattern().name}`);
    }
  }
  $("startBtn").addEventListener("click", () => (running ? finish(false) : start()));
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !/input|select|textarea|button/i.test(e.target.tagName)) { e.preventDefault(); running ? finish(false) : start(); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && running) finish(false); });
  $("mins").value = String(state.mins);
  $("mins").addEventListener("change", () => { state.mins = +$("mins").value; save(); if (running) restart(); });
  $("sound").checked = !!state.sound; $("vibe").checked = !!state.vibe;
  $("sound").addEventListener("change", (e) => { state.sound = e.target.checked; save(); if (state.sound) tone(true); });
  $("vibe").addEventListener("change", (e) => { state.vibe = e.target.checked; save(); });
  function renderStats() {
    const days = state.days;
    const total = Object.values(days).reduce((a, b) => a + b, 0);
    let streak = 0;
    const d = new Date();
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (days[dayKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Today</span><b>${(days[dayKey()] || 0).toFixed(1).replace(".0", "")} min</b></div>
      <div class="tv-kpi"><span>Streak</span><b>${streak} day${streak === 1 ? "" : "s"}</b></div>
      <div class="tv-kpi"><span>Total</span><b>${Math.round(total)} min</b></div>
      <div class="tv-kpi"><span>Days practised</span><b>${Object.keys(days).length}</b></div>`;
  }
  drawPatterns();
  renderStats();
})();
