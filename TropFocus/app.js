/* TropFocus — focus timer. Data: localStorage "tropfocus.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropfocus.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const LABEL = { focus: "Focus", short: "Short break", long: "Long break" };

  const DEFAULTS = { focus: 25, short: 5, long: 15, every: 4, auto: false, sound: true };
  let state = TV.load(KEY, null) || {};
  state.settings = Object.assign({}, DEFAULTS, state.settings || {});
  state.tasks = Array.isArray(state.tasks) ? state.tasks : [];
  state.days = state.days && typeof state.days === "object" ? state.days : {}; // "YYYY-MM-DD": minutes
  state.current = state.current || null;
  state.round = state.round || 0; // focus blocks done in this cycle
  const save = () => TV.save(KEY, state);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  /* ---- timer (time-stamp based, so it stays right in background tabs) ---- */
  let mode = "focus";
  let endAt = 0;          // when running
  let left = state.settings.focus * 60 * 1000; // when paused
  let running = false;
  let tick = null;
  const total = () => state.settings[mode] * 60 * 1000;
  const remaining = () => (running ? Math.max(0, endAt - Date.now()) : left);

  const C = 2 * Math.PI * 52;
  $("prog").style.strokeDasharray = C;

  function fmt(ms) {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  function paint() {
    const ms = remaining();
    $("time").textContent = fmt(ms);
    $("prog").style.strokeDashoffset = C * (1 - ms / total());
    $("ring").classList.toggle("is-break", mode !== "focus");
    $("label").textContent = running ? (mode === "focus" ? "Focusing" : "Take a breather") : (ms === total() ? `Ready: ${LABEL[mode].toLowerCase()}` : "Paused");
    const task = state.tasks.find((t) => t.id === state.current);
    $("taskLabel").textContent = mode === "focus" && task ? task.name : "";
    $("startBtn").textContent = running ? "Pause" : ms === total() ? "Start" : "Resume";
    document.title = running ? `${fmt(ms)} · ${LABEL[mode]} — TropFocus` : "TropFocus · Focus timer, tasks and streaks";
    document.querySelectorAll("#modes button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    $("dots").innerHTML = Array.from({ length: state.settings.every }, (_, i) => `<i class="${i < state.round ? "on" : ""}"></i>`).join("");
  }
  function start() {
    if (running) return;
    running = true;
    endAt = Date.now() + left;
    clearInterval(tick);
    tick = setInterval(() => { if (remaining() <= 0) finish(); else paint(); }, 250);
    paint();
  }
  function pause() {
    if (!running) return;
    left = remaining();
    running = false;
    clearInterval(tick);
    paint();
  }
  function setMode(m, autostart) {
    running = false;
    clearInterval(tick);
    mode = m;
    left = total();
    paint();
    if (autostart) start();
  }
  function finish() {
    running = false;
    clearInterval(tick);
    left = 0;
    if (mode === "focus") {
      const k = dayKey();
      state.days[k] = (state.days[k] || 0) + state.settings.focus;
      const task = state.tasks.find((t) => t.id === state.current);
      if (task) task.done_pomos = (task.done_pomos || 0) + 1;
      state.round += 1;
      TV.log("tropfocus", "Finished a focus block", task ? task.name : "");
    }
    const next = mode === "focus" ? (state.round >= state.settings.every ? "long" : "short") : "focus";
    if (mode === "long") state.round = 0;
    save();
    alertDone(mode === "focus" ? "Focus block done. Time for a break." : "Break over. Back to it!");
    renderTasks(); renderStats();
    setMode(next, state.settings.auto);
  }

  /* ---- end-of-block signal ---- */
  let audio;
  function beep() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((t, i) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.frequency.value = [660, 880, 990][i];
        g.gain.setValueAtTime(0.0001, audio.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.22);
        o.connect(g).connect(audio.destination);
        o.start(audio.currentTime + t);
        o.stop(audio.currentTime + t + 0.25);
      });
    } catch (e) {}
  }
  function alertDone(msg) {
    if (state.settings.sound) beep();
    TV.toast(msg, 4000);
    try {
      if ("Notification" in window && Notification.permission === "granted" && document.hidden) new Notification("TropFocus", { body: msg });
    } catch (e) {}
  }

  /* ---- controls ---- */
  $("startBtn").addEventListener("click", () => {
    if (audio && audio.state === "suspended") audio.resume();
    running ? pause() : start();
  });
  $("resetBtn").addEventListener("click", () => setMode(mode, false));
  $("skipBtn").addEventListener("click", () => {
    const next = mode === "focus" ? (state.round + 1 >= state.settings.every ? "long" : "short") : "focus";
    if (mode === "long") state.round = 0;
    setMode(next, false);
  });
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setMode(b.dataset.mode, false); });
  document.addEventListener("keydown", (e) => {
    if (e.code !== "Space" || /input|textarea|select|button/i.test(e.target.tagName)) return;
    e.preventDefault();
    running ? pause() : start();
  });
  window.addEventListener("beforeunload", (e) => { if (running && mode === "focus") { e.preventDefault(); e.returnValue = ""; } });

  /* ---- tasks ---- */
  function renderTasks() {
    $("tasks").innerHTML = state.tasks.map((t) => `
      <li class="tv-item task${t.id === state.current ? " is-current" : ""}${t.done ? " is-done" : ""}" data-id="${t.id}">
        <input type="checkbox" ${t.done ? "checked" : ""} aria-label="Done: ${esc(t.name)}">
        <div class="tv-item__main"><div class="tv-item__title">${esc(t.name)}</div></div>
        <span class="pomos" title="Focus blocks done / planned">${t.done_pomos || 0}/${t.est}</span>
        <button class="tv-icon-btn tv-icon-btn--danger" data-act="del" aria-label="Delete ${esc(t.name)}">✕</button>
      </li>`).join("");
    $("noTasks").hidden = state.tasks.length > 2;
    paint();
  }
  $("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const name = f.task.value.trim();
    if (!name) return;
    const t = { id: uid(), name, est: Math.max(1, Math.min(12, parseInt(f.est.value, 10) || 1)), done: false, done_pomos: 0 };
    state.tasks.push(t);
    if (!state.current) state.current = t.id;
    f.task.value = ""; f.est.value = 1;
    save(); renderTasks();
  });
  $("tasks").addEventListener("click", (e) => {
    const li = e.target.closest("[data-id]");
    if (!li) return;
    const t = state.tasks.find((x) => x.id === li.dataset.id);
    if (e.target.closest('[data-act="del"]')) {
      state.tasks = state.tasks.filter((x) => x !== t);
      if (state.current === t.id) state.current = null;
    } else if (e.target.type === "checkbox") {
      t.done = e.target.checked;
      if (t.done && state.current === t.id) { const n = state.tasks.find((x) => !x.done); state.current = n ? n.id : null; }
    } else {
      state.current = t.id;
    }
    save(); renderTasks();
  });
  $("clearDone").addEventListener("click", () => { state.tasks = state.tasks.filter((t) => !t.done); save(); renderTasks(); });

  /* ---- stats ---- */
  function renderStats() {
    const today = state.days[dayKey()] || 0;
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const week = days.reduce((a, d) => a + (state.days[dayKey(d)] || 0), 0);
    // streak: consecutive days with focus, counting back from today (or yesterday)
    let streak = 0;
    const d = new Date();
    if (!state.days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (state.days[dayKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
    const h = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + " m" : ""}` : `${m} m`);
    $("stats").innerHTML = `<div class="tv-kpi"><span>Today</span><b>${h(today)}</b></div><div class="tv-kpi"><span>Last 7 days</span><b>${h(week)}</b></div>`;
    $("streak").textContent = streak ? `🔥 ${streak} day streak` : "Start a streak today";
    const max = Math.max(60, ...days.map((x) => state.days[dayKey(x)] || 0));
    $("week").innerHTML = days.map((x) => {
      const m = state.days[dayKey(x)] || 0;
      return `<div title="${m} minutes"><b class="${m ? "" : "zero"}" style="height:${Math.max(3, (m / max) * 100)}%"></b><span>${x.toLocaleDateString(undefined, { weekday: "narrow" })}</span></div>`;
    }).join("");
  }

  /* ---- settings ---- */
  const S = state.settings;
  const bindNum = (id, key, min, max) => {
    $(id).value = S[key];
    $(id).addEventListener("change", () => {
      S[key] = Math.max(min, Math.min(max, parseInt($(id).value, 10) || DEFAULTS[key]));
      $(id).value = S[key];
      if (state.round >= S.every) state.round = 0;
      save();
      if (!running) setMode(mode, false); else paint();
    });
  };
  bindNum("sFocus", "focus", 1, 120); bindNum("sShort", "short", 1, 60); bindNum("sLong", "long", 1, 90); bindNum("sEvery", "every", 2, 8);
  $("sAuto").checked = S.auto; $("sSound").checked = S.sound;
  $("sAuto").addEventListener("change", (e) => { S.auto = e.target.checked; save(); });
  $("sSound").addEventListener("change", (e) => { S.sound = e.target.checked; save(); if (S.sound) beep(); });
  $("notifyBtn").addEventListener("click", async () => {
    if (!("Notification" in window)) return TV.toast("This browser can't show notifications.");
    const p = await Notification.requestPermission();
    TV.toast(p === "granted" ? "You'll get a notification when a block ends in a background tab." : "Notifications are off for this site.");
  });

  left = total();
  renderTasks();
  renderStats();
})();
