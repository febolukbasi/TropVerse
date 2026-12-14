/* TropMorse — Morse code translator and trainer. Data stays in this browser (localStorage "tropmorse.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropmorse.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const M = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...", ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-", '"': ".-..-.", "@": ".--.-." };
  const REV = Object.fromEntries(Object.entries(M).map(([k, v]) => [v, k]));
  const KOCH = "KMRSUAPTLOWI.NJEF0Y,VG5/Q9ZH38B?427C1D6X".split("");
  let state = TV.load(KEY, null) || {};
  state = { wpm: 18, hz: 600, light: true, level: 2, hist: [], ...state };
  const save = () => TV.save(KEY, state);
  const enc = (t) => t.toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => M[c] || "").filter(Boolean).join(" ")).join(" / ");
  const dec = (m) => m.trim().replace(/[–—_]/g, "-").replace(/[•·]/g, ".").split(/\s*\/\s*|\s{3,}/).map((w) => w.trim().split(/\s+/).map((c) => REV[c] || (c ? "�" : "")).join("")).join(" ");
  let lock = false;
  $("txt").addEventListener("input", () => { if (lock) return; lock = true; $("mor").value = enc($("txt").value); lock = false; });
  $("mor").addEventListener("input", () => { if (lock) return; lock = true; $("txt").value = dec($("mor").value); lock = false; });
  $("mor").value = enc($("txt").value);

  /* sound + light, timed with the audio clock */
  let ctx = null, stopAt = 0, timers = [];
  function play(morse, done) {
    stop();
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const unit = 1.2 / state.wpm;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.frequency.value = state.hz; osc.type = "sine";
    g.gain.value = 0; osc.connect(g).connect(ctx.destination);
    let t = ctx.currentTime + 0.08;
    const t0 = t;
    const on = (dur) => {
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.005); g.gain.setValueAtTime(0.25, t + dur - 0.005); g.gain.linearRampToValueAtTime(0, t + dur);
      if (state.light) { const a = (t - ctx.currentTime) * 1000, b = (t + dur - ctx.currentTime) * 1000; timers.push(setTimeout(() => $("lamp").classList.add("on"), a), setTimeout(() => $("lamp").classList.remove("on"), b)); }
      t += dur;
    };
    morse.trim().split(" ").forEach((tok, i, arr) => {
      if (tok === "/") { t += unit * 4; return; } // 7 total with the letter gaps around it
      [...tok].forEach((s, j) => { on(s === "." ? unit : unit * 3); if (j < tok.length - 1) t += unit; });
      if (i < arr.length - 1) t += unit * 3;
    });
    osc.start(t0); osc.stop(t + 0.05);
    stopAt = t;
    const ms = (t - ctx.currentTime) * 1000 + 60;
    timers.push(setTimeout(() => { if (done) done(); }, ms));
    play.osc = osc;
  }
  function stop() { timers.forEach(clearTimeout); timers = []; $("lamp").classList.remove("on"); try { if (play.osc) play.osc.stop(); } catch (e) {} play.osc = null; }
  $("play").addEventListener("click", () => play($("mor").value));
  $("stop").addEventListener("click", stop);
  [["wpm", 5, 40], ["hz", 300, 1000]].forEach(([id, lo, hi]) => { $(id).value = state[id]; $(id).addEventListener("change", () => { state[id] = Math.max(lo, Math.min(hi, +$(id).value || state[id])); $(id).value = state[id]; save(); }); });
  $("light").checked = state.light; $("light").addEventListener("change", (e) => { state.light = e.target.checked; save(); });
  $("copy").addEventListener("click", () => navigator.clipboard.writeText($("mor").value).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy")));
  $("chart").innerHTML = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].map((k) => [k, M[k]]).map(([k, v]) => `<button type="button" data-m="${v}"><b>${k}</b><span>${v.replace(/\./g, "·").replace(/-/g, "−")}</span></button>`).join("");
  $("chart").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) play(b.dataset.m); });

  /* Koch trainer */
  let cur = null, waiting = false;
  function trainUI() {
    const set = KOCH.slice(0, state.level);
    const last = state.hist.slice(-20);
    const acc = last.length ? Math.round((last.filter(Boolean).length / last.length) * 100) : 0;
    $("letters").textContent = set.join(" ");
    $("level").textContent = `${set.length} letters · ${acc}% of last ${last.length}`;
  }
  function ask() {
    const set = KOCH.slice(0, state.level);
    // newest letter shows up a bit more often
    cur = Math.random() < 0.3 ? set[set.length - 1] : set[Math.floor(Math.random() * set.length)];
    $("tbig").textContent = "?"; $("tans").value = ""; $("tans").focus();
    waiting = true;
    play(M[cur]);
  }
  $("tstart").addEventListener("click", () => { ask(); $("tstart").textContent = "Next"; });
  $("treplay").addEventListener("click", () => { if (cur) play(M[cur]); $("tans").focus(); });
  $("tans").addEventListener("input", () => {
    if (!waiting) return;
    const v = $("tans").value.toUpperCase();
    if (!v) return;
    waiting = false;
    const ok = v === cur;
    state.hist.push(ok); state.hist = state.hist.slice(-40);
    $("tbig").innerHTML = `${cur} <span style="font-size:22px;color:${ok ? "var(--tv-ok)" : "var(--tv-danger)"}">${ok ? "✓" : "✗ " + esc(v)}</span>`;
    const last = state.hist.slice(-20);
    if (last.length >= 20 && last.filter(Boolean).length / 20 >= 0.9 && state.level < KOCH.length) {
      state.level++; state.hist = [];
      TV.toast(`New letter: ${KOCH[state.level - 1]} (${M[KOCH[state.level - 1]]})`);
      TV.log("tropmorse", "Learned a new Morse letter", KOCH[state.level - 1]);
    }
    save(); trainUI();
    setTimeout(ask, ok ? 700 : 1600);
  });
  window.TropMorse = { enc, dec };
  trainUI();
})();
