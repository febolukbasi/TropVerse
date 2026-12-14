/* TropMath — Mental maths trainer. Data stays in this browser (localStorage "tropmath.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropmath.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SKILLS = { add: "＋ Add", sub: "− Subtract", mul: "× Times", div: "÷ Divide", pct: "% Percent", sq: "x² Squares" };
  let state = TV.load(KEY, null);
  if (!state || typeof state !== "object") state = {};
  state = { skills: ["add", "sub", "mul", "div"], level: 2, len: "60", best: {}, facts: {}, ...state };
  const save = () => TV.save(KEY, state);
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

  function make(skill, lv) {
    if (skill === "add") { const m = [0, 20, 100, 1000][lv]; const a = R(2, m), b = R(2, m); return { t: `${a} + ${b}`, a: a + b }; }
    if (skill === "sub") { const m = [0, 20, 100, 1000][lv]; const a = R(2, m), b = R(1, a); return { t: `${a} − ${b}`, a: a - b }; }
    if (skill === "mul") { const m = [0, 10, 12, 20][lv]; const a = R(2, m), b = R(2, lv === 3 ? 99 : m); return { t: `${a} × ${b}`, a: a * b, fact: a <= 12 && b <= 12 ? [a, b] : null }; }
    if (skill === "div") { const m = [0, 10, 12, 20][lv]; const b = R(2, m), q = R(2, lv === 3 ? 50 : m); return { t: `${b * q} ÷ ${b}`, a: q, fact: b <= 12 && q <= 12 ? [b, q] : null }; }
    if (skill === "pct") {
      const p = lv === 1 ? pickOne([10, 50, 25, 20]) : lv === 2 ? pickOne([5, 10, 15, 20, 25, 30, 40, 50, 75]) : pickOne([1, 2, 4, 5, 8, 12, 15, 35, 45, 60, 65, 120, 150]);
      let base = R(1, [0, 20, 40, 100][lv]) * (lv === 3 ? 5 : 10);
      while ((p * base) % 100) base += lv === 3 ? 5 : 10;
      return { t: `${p}% of ${base}`, a: (p * base) / 100 };
    }
    if (skill === "sq") { const m = [0, 12, 25, 99][lv]; const a = R(2, m); return { t: `${a}²`, a: a * a }; }
  }
  let run = null;
  function nextQ() {
    if (run.drill) {
      const f = pickOne(run.drill);
      const [a, b] = Math.random() < 0.5 ? f : [f[1], f[0]];
      run.q = Math.random() < 0.7 ? { t: `${a} × ${b}`, a: a * b, fact: [a, b] } : { t: `${a * b} ÷ ${a}`, a: b, fact: [a, b] };
    } else {
      let q;
      do { q = make(pickOne(state.skills), state.level); } while (run.q && q.t === run.q.t);
      run.q = q;
    }
    run.qStart = performance.now();
    run.wrong = false;
    $("q").textContent = run.q.t;
    $("ans").value = "";
  }
  function factKey(f) { const [a, b] = f[0] <= f[1] ? f : [f[1], f[0]]; return `${a}x${b}`; }
  function recordFact(ok) {
    if (!run.q.fact) return;
    const k = factKey(run.q.fact);
    const s = state.facts[k] || { n: 0, bad: 0, ms: 0 };
    const ms = performance.now() - run.qStart;
    s.n++; if (!ok) s.bad++;
    s.ms = s.ms ? s.ms * 0.7 + ms * 0.3 : ms;
    state.facts[k] = s;
  }
  const cfg = () => (run && run.drill ? "drill" : `${[...state.skills].sort().join("+")}|${state.level}|${state.len}`);
  function hud() {
    const left = run.timed ? Math.max(0, Math.ceil(run.timed - (performance.now() - run.t0) / 1000)) + "s" : `${run.done}/${run.total}`;
    $("hud").innerHTML = `<span>${left}</span><span>score <b>${run.score}</b></span>`;
  }
  function start(drill) {
    if (!state.skills.length && !drill) return TV.toast("Pick at least one skill");
    if (run) clearInterval(run.iv);
    run = { score: 0, done: 0, errors: 0, t0: performance.now(), timed: drill ? 0 : state.len.startsWith("q") ? 0 : +state.len, total: drill ? 20 : state.len.startsWith("q") ? +state.len.slice(1) : 0, drill, q: null };
    $("end").hidden = true; $("q").hidden = false; $("ans").hidden = false;
    $("go").textContent = "Restart"; $("skip").hidden = false;
    nextQ(); hud();
    $("ans").focus();
    run.iv = setInterval(() => { if (!run) return; hud(); if (run.timed && performance.now() - run.t0 >= run.timed * 1000) finish(); }, 200);
  }
  $("ans").addEventListener("input", () => {
    if (!run || run.over) return;
    const v = $("ans").value.trim().replace(",", ".");
    if (v === "" || v === "-") return;
    if (Number(v) === run.q.a) {
      recordFact(!run.wrong);
      run.score++; run.done++;
      if (run.total && run.done >= run.total) return finish();
      nextQ(); hud();
    } else if (String(run.q.a).length <= v.length && !String(run.q.a).startsWith(v)) {
      if (!run.wrong) { run.wrong = true; run.errors++; }
      $("ans").classList.remove("shake"); void $("ans").offsetWidth; $("ans").classList.add("shake");
    }
  });
  $("ans").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && run && !run.over) { e.preventDefault(); skip(); }
  });
  function skip() {
    if (!run || run.over) return;
    TV.toast(`${run.q.t} = ${run.q.a}`);
    recordFact(false); run.errors++; run.done++;
    if (run.total && run.done >= run.total) return finish();
    nextQ(); hud();
    $("ans").focus();
  }
  $("skip").addEventListener("click", skip);
  function finish() {
    clearInterval(run.iv);
    run.over = true;
    const secs = (performance.now() - run.t0) / 1000;
    const k = cfg();
    const metric = run.timed ? run.score : Math.round(secs * 10) / 10;
    const prev = state.best[k];
    const better = run.timed ? !prev || metric > prev.v : !prev || metric < prev.v;
    if (!run.drill && run.score && better) state.best[k] = { v: metric, t: Date.now() };
    save();
    $("q").hidden = true; $("ans").hidden = true; $("skip").hidden = true;
    $("go").textContent = "Go again";
    const pace = run.score ? (secs / run.score).toFixed(1) : "—";
    $("end").hidden = false;
    $("end").innerHTML = run.timed
      ? `<b>${run.score}</b>correct in ${run.timed} seconds · ${pace}s each · ${run.errors} mistake${run.errors === 1 ? "" : "s"}${!run.drill && better && run.score ? " · 🏆 new best!" : prev ? ` · best ${prev.v}` : ""}`
      : `<b>${secs.toFixed(1)}s</b>for ${run.total} questions · ${run.errors} mistake${run.errors === 1 ? "" : "s"}${!run.drill && better && run.score ? " · 🏆 new best!" : prev && !run.drill ? ` · best ${prev.v}s` : ""}`;
    TV.log("tropmath", "Maths sprint", run.timed ? `${run.score} in ${run.timed}s` : `${secs.toFixed(1)}s`);
    renderSide();
    $("go").focus();
  }
  $("go").addEventListener("click", () => start(null));
  $("drill").addEventListener("click", () => {
    const list = Object.entries(state.facts).filter(([, s]) => s.n).map(([k, s]) => ({ f: k.split("x").map(Number), w: (s.bad / s.n) * 3 + Math.min(3, s.ms / 2500) })).sort((a, b) => b.w - a.w).slice(0, 12).map((x) => x.f);
    const fallback = [[6, 7], [7, 8], [8, 9], [6, 8], [7, 9], [6, 9], [12, 7], [12, 8], [8, 8], [7, 7], [11, 12], [9, 12]];
    start(list.length >= 4 ? list : fallback);
    if (list.length < 4) TV.toast("Not enough data yet, practising the usual hard ones");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  function renderSide() {
    let h = `<span class="hd">×</span>`;
    for (let c = 1; c <= 12; c++) h += `<span class="hd">${c}</span>`;
    for (let r = 1; r <= 12; r++) {
      h += `<span class="hd">${r}</span>`;
      for (let c = 1; c <= 12; c++) {
        const s = state.facts[factKey([r, c])];
        let bg = "";
        if (s && s.n) {
          const bad = Math.min(1, (s.bad / s.n) * 2 + Math.max(0, (s.ms - 1500) / 6000));
          bg = `background:color-mix(in srgb, var(--tv-danger) ${Math.round(bad * 100)}%, var(--tv-ok));color:#0d1512`;
        }
        h += `<span style="${bg}" title="${r} × ${c} = ${r * c}${s ? ` · ${s.n} tries, ${s.bad} wrong, ~${(s.ms / 1000).toFixed(1)}s` : ""}">${r * c}</span>`;
      }
    }
    $("heat").innerHTML = h;
    const entries = Object.entries(state.best).sort((a, b) => b[1].t - a[1].t);
    $("bests").innerHTML = entries.map(([k, v]) => {
      const [sk, lv, len] = k.split("|");
      return `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title">${sk.split("+").map((x) => SKILLS[x]).join(" ")}</div><div class="tv-item__meta">${["", "Easy", "Medium", "Hard"][+lv]} · ${len.startsWith("q") ? len.slice(1) + " questions" : len + " s"}</div></div><b>${len.startsWith("q") ? v.v + "s" : v.v}</b></li>`;
    }).join("") || `<li class="tv-small">Finish a sprint to set your first record.</li>`;
  }
  function setup() {
    $("skills").innerHTML = Object.entries(SKILLS).map(([k, n]) => `<button type="button" class="tv-chip" data-sk="${k}" aria-pressed="${state.skills.includes(k)}">${n}</button>`).join("");
    $("level").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.v === state.level));
    $("len").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.len));
  }
  $("skills").addEventListener("click", (e) => { const b = e.target.closest("[data-sk]"); if (!b) return; const k = b.dataset.sk; state.skills = state.skills.includes(k) ? state.skills.filter((x) => x !== k) : [...state.skills, k]; save(); setup(); });
  $("level").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.level = +b.dataset.v; save(); setup(); } });
  $("len").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.len = b.dataset.v; save(); setup(); } });
  $("reset").addEventListener("click", () => { if (confirm("Reset best scores and weak-spot data?")) { state.best = {}; state.facts = {}; save(); renderSide(); } });
  $("ans").hidden = true; $("skip").hidden = true;
  $("hud").innerHTML = `<span class="tv-small">Pick your skills, then press Start</span>`;
  window.TropMath = { make };
  setup(); renderSide();
})();
