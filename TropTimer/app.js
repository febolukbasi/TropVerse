/* TropTimer — Stopwatch, timers and intervals. Data stays in this browser (localStorage "troptimer.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troptimer.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { tab: "sw", timers: [], iv: [40, 20, 8, 10], voice: false, sw: { start: 0, acc: 0, running: false, laps: [] }, ...state };
  const save = () => TV.save(KEY, state);
  const fmt = (ms, cs) => {
    ms = Math.max(0, ms);
    const h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4), s = Math.floor((ms % 6e4) / 1000), c = Math.floor((ms % 1000) / 10);
    const main = h ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
    return cs ? `${main}<small>.${pad2(c)}</small>` : main;
  };
  const fmtLeft = (ms) => { const t = Math.ceil(Math.max(0, ms) / 1000); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`; };
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === t));
    document.querySelectorAll("[data-p]").forEach((p) => { p.hidden = p.dataset.p !== t; });
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });
  let actx = null;
  function tone(freq, dur, when = 0, vol = 0.2) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = freq; o.type = "sine";
      const t = actx.currentTime + when;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  const alarm = () => { [0, 0.3, 0.6, 1.2, 1.5, 1.8].forEach((w) => tone(988, 0.22, w)); if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]); };
  const speak = (t) => { if (!state.voice || !("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 1.1; speechSynthesis.speak(u); };

  /* ---- stopwatch ---- */
  const sw = state.sw;
  const swNow = () => sw.acc + (sw.running ? Date.now() - sw.start : 0);
  function swRender() {
    $("swTime").innerHTML = fmt(swNow(), true);
    $("swGo").innerHTML = `${sw.running ? "Pause" : swNow() ? "Resume" : "Start"} <span class="tv-kbd">Space</span>`;
    $("swLap").disabled = !sw.running;
    const laps = sw.laps;
    $("laps").hidden = !laps.length;
    if (laps.length) {
      const diffs = laps.map((t, i) => t - (laps[i - 1] || 0));
      const mn = Math.min(...diffs), mx = Math.max(...diffs);
      $("laps").querySelector("tbody").innerHTML = laps.map((t, i) => `<tr class="${laps.length > 2 && diffs[i] === mn ? "best" : laps.length > 2 && diffs[i] === mx ? "worst" : ""}"><td>${i + 1}</td><td>${fmt(diffs[i], true).replace(/<\/?small>/g, "")}</td><td>${fmt(t, true).replace(/<\/?small>/g, "")}</td></tr>`).reverse().join("");
    }
  }
  function swToggle() { if (sw.running) { sw.acc += Date.now() - sw.start; sw.running = false; } else { sw.start = Date.now(); sw.running = true; } save(); swRender(); }
  $("swGo").addEventListener("click", swToggle);
  $("swLap").addEventListener("click", () => { if (sw.running) { sw.laps.push(swNow()); save(); swRender(); } });
  $("swReset").addEventListener("click", () => { Object.assign(sw, { start: 0, acc: 0, running: false, laps: [] }); save(); swRender(); });

  /* ---- countdown timers ---- */
  const PRESETS = [["1 min", 60], ["3 min", 180], ["5 min", 300], ["10 min", 600], ["15 min", 900], ["25 min focus", 1500], ["Egg (soft) 6 min", 360], ["Tea 3 min", 180]];
  $("presets").innerHTML = PRESETS.map(([n, s]) => `<button class="tv-chip" type="button" data-s="${s}" data-n="${n}">${n}</button>`).join("");
  function addTimer(name, secs) {
    if (secs <= 0) return TV.toast("Set a time first");
    state.timers.push({ id: uid(), name: name || fmtLeft(secs * 1000), total: secs * 1000, end: Date.now() + secs * 1000, left: 0, running: true, rang: false });
    save(); renderTimers();
  }
  $("presets").addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) addTimer(b.dataset.n, +b.dataset.s); });
  $("newT").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const secs = (parseInt(f.th.value, 10) || 0) * 3600 + (parseInt(f.tm.value, 10) || 0) * 60 + (parseInt(f.ts.value, 10) || 0);
    addTimer(f.tname.value.trim().slice(0, 30), secs);
    f.tname.value = "";
  });
  const leftOf = (t) => (t.running ? t.end - Date.now() : t.left);
  function renderTimers() {
    $("timers").innerHTML = state.timers.map((t) => {
      const left = leftOf(t);
      const done = left <= 0;
      return `<div class="tm ${done ? "done" : ""} ${done && !t.ack ? "ring" : ""}" data-id="${t.id}"><div class="tv-row"><b style="flex:1">${esc(t.name)}</b><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="del" aria-label="Remove">✕</button></div>
        <div class="t" data-left>${done ? "Done!" : fmtLeft(left)}</div>
        <div class="tv-progress" style="--p:${Math.min(100, (1 - Math.max(0, left) / t.total) * 100)}%"><i></i></div>
        <div class="tv-row">${done ? `<button class="tv-btn tv-btn--sm tv-btn--primary" type="button" data-act="restart">Again</button>${!t.ack ? `<button class="tv-btn tv-btn--sm" type="button" data-act="ack">Stop alarm</button>` : ""}` : `<button class="tv-btn tv-btn--sm" type="button" data-act="toggle">${t.running ? "Pause" : "Resume"}</button><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-act="plus">+1 min</button>`}</div></div>`;
    }).join("");
  }
  $("timers").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const t = state.timers.find((x) => x.id === b.closest("[data-id]").dataset.id);
    const a = b.dataset.act;
    if (a === "del") state.timers = state.timers.filter((x) => x !== t);
    if (a === "toggle") { if (t.running) { t.left = t.end - Date.now(); t.running = false; } else { t.end = Date.now() + t.left; t.running = true; } }
    if (a === "plus") { if (t.running) t.end += 60000; else t.left += 60000; t.total += 60000; }
    if (a === "restart") Object.assign(t, { end: Date.now() + t.total, running: true, rang: false, ack: false });
    if (a === "ack") t.ack = true;
    save(); renderTimers();
  });
  $("notify").addEventListener("click", async () => {
    if (!("Notification" in window)) return TV.toast("Notifications aren't supported here");
    const p = await Notification.requestPermission();
    TV.toast(p === "granted" ? "You'll get a notification when a timer ends" : "Notifications are blocked in your browser settings");
  });

  /* ---- intervals ---- */
  let iv = null;
  const ivCfg = () => ["ivWork", "ivRest", "ivRounds", "ivPrep"].map((id) => Math.max(0, parseInt($(id).value, 10) || 0));
  function ivPlan() {
    const [w, r, n, p] = ivCfg();
    const ph = [];
    if (p) ph.push({ k: "prep", d: p, round: 0 });
    for (let i = 1; i <= Math.max(1, n); i++) { ph.push({ k: "work", d: Math.max(1, w), round: i }); if (r && i < n) ph.push({ k: "rest", d: r, round: i }); }
    return ph;
  }
  function ivRender() {
    const [w, r, n] = ivCfg();
    if (!iv) {
      $("ivPhase").textContent = "Ready"; $("ivPhase").className = "phase";
      $("ivTime").textContent = fmtLeft(w * 1000);
      const total = ivPlan().reduce((a, x) => a + x.d, 0);
      $("ivInfo").textContent = `${n} rounds · ${fmtLeft(total * 1000)} total`;
      $("ivBar").style.setProperty("--p", "0%");
      $("ivGo").textContent = "Start";
      return;
    }
    const el = iv.paused ? iv.pausedAt : Date.now() - iv.t0;
    let acc = 0, idx = 0;
    while (idx < iv.plan.length && acc + iv.plan[idx].d * 1000 <= el) { acc += iv.plan[idx].d * 1000; idx++; }
    if (idx >= iv.plan.length) { iv = null; $("ivPhase").textContent = "Done! 💪"; $("ivPhase").className = "phase rest"; $("ivTime").textContent = "0:00"; $("ivGo").textContent = "Start"; tone(660, 0.3); tone(880, 0.5, 0.3); speak("Done. Great work!"); TV.log("troptimer", "Interval workout", `${n} rounds`); return; }
    const p = iv.plan[idx];
    const left = p.d * 1000 - (el - acc);
    if (idx !== iv.idx) { iv.idx = idx; iv.lastBeep = -1; if (p.k === "work") { tone(880, 0.35); speak(`Go! Round ${p.round}`); } else if (p.k === "rest") { tone(440, 0.35); speak("Rest"); } else speak("Get ready"); }
    const sec = Math.ceil(left / 1000);
    if (sec <= 3 && sec >= 1 && sec !== iv.lastBeep) { iv.lastBeep = sec; tone(600, 0.1); }
    $("ivPhase").textContent = p.k === "work" ? `Work · round ${p.round}/${n}` : p.k === "rest" ? "Rest" : "Get ready";
    $("ivPhase").className = `phase ${p.k}`;
    $("ivTime").textContent = fmtLeft(left);
    const total = iv.plan.reduce((a, x) => a + x.d, 0) * 1000;
    $("ivInfo").textContent = `${fmtLeft(total - el)} left`;
    $("ivBar").style.setProperty("--p", `${(el / total) * 100}%`);
    $("ivGo").textContent = iv.paused ? "Resume" : "Pause";
    void r;
  }
  $("ivGo").addEventListener("click", () => {
    if (!iv) { tone(1, 0.01, 0, 0.0001); iv = { plan: ivPlan(), t0: Date.now(), idx: -1, paused: false }; }
    else if (iv.paused) { iv.t0 = Date.now() - iv.pausedAt; iv.paused = false; }
    else { iv.paused = true; iv.pausedAt = Date.now() - iv.t0; }
    ivRender();
  });
  $("ivReset").addEventListener("click", () => { iv = null; ivRender(); });
  document.querySelectorAll("#ivset input").forEach((el, i) => { el.value = state.iv[i]; el.addEventListener("input", () => { state.iv = ivCfg(); save(); if (!iv) ivRender(); }); });
  document.querySelector('[data-p="iv"] .presets').addEventListener("click", (e) => { const b = e.target.closest("[data-iv]"); if (!b || iv) return; const [w, r, n] = b.dataset.iv.split(",").map(Number); $("ivWork").value = w; $("ivRest").value = r; $("ivRounds").value = n; state.iv = ivCfg(); save(); ivRender(); });
  $("ivVoice").checked = !!state.voice;
  $("ivVoice").addEventListener("change", (e) => { state.voice = e.target.checked; save(); });

  /* ---- one loop for everything ---- */
  const baseTitle = document.title;
  function loop() {
    if (sw.running && state.tab === "sw") $("swTime").innerHTML = fmt(swNow(), true);
    let ringing = false;
    state.timers.forEach((t) => {
      const left = leftOf(t);
      const el = document.querySelector(`.tm[data-id="${t.id}"] [data-left]`);
      if (left <= 0 && !t.rang) {
        t.rang = true; t.running = false; t.left = 0; save(); alarm(); renderTimers();
        TV.log("troptimer", "Timer finished", t.name);
        if ("Notification" in window && Notification.permission === "granted") { try { new Notification(`⏲ ${t.name} is done`, { body: "TropTimer" }); } catch (e) {} }
      } else if (el && left > 0) {
        el.textContent = fmtLeft(left);
        const bar = el.nextElementSibling; if (bar) bar.style.setProperty("--p", `${Math.min(100, (1 - left / t.total) * 100)}%`);
      }
      if (t.rang && !t.ack) ringing = true;
    });
    if (iv && !iv.paused) ivRender();
    const running = state.timers.filter((t) => t.running).sort((a, b) => leftOf(a) - leftOf(b))[0];
    document.title = ringing ? "⏰ Time's up! · TropTimer" : running ? `${fmtLeft(leftOf(running))} · ${running.name}` : iv && !iv.paused ? `${$("ivTime").textContent} · Intervals` : sw.running ? `${fmt(swNow()).replace(/<[^>]+>/g, "")} · Stopwatch` : baseTitle;
    requestAnimationFrame(loop);
  }
  let ringIv = setInterval(() => { if (state.timers.some((t) => t.rang && !t.ack)) alarm(); }, 6000);
  void ringIv;
  // keep ticking in background tabs too (rAF pauses there)
  setInterval(() => { if (document.hidden) { state.timers.forEach((t) => { if (leftOf(t) <= 0 && !t.rang) { t.rang = true; t.running = false; t.left = 0; save(); alarm(); if ("Notification" in window && Notification.permission === "granted") { try { new Notification(`⏲ ${t.name} is done`); } catch (e) {} } } }); if (iv && !iv.paused) ivRender(); } }, 500);
  document.addEventListener("keydown", (e) => {
    if (/input|textarea|select|button/i.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
    if (state.tab === "sw" && e.code === "Space") { e.preventDefault(); swToggle(); }
    if (state.tab === "sw" && (e.key === "l" || e.key === "L")) $("swLap").click();
    if (state.tab === "iv" && e.code === "Space") { e.preventDefault(); $("ivGo").click(); }
  });
  swRender(); renderTimers(); ivRender();
  tab(["sw", "tm", "iv"].includes(state.tab) ? state.tab : "sw");
  requestAnimationFrame(loop);
})();
