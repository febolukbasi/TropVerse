/* TropTrivia — General knowledge quiz. Data stays in this browser (localStorage "troptrivia.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troptrivia.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const CATS = { geo: "🌍 Geography", sci: "🔬 Science", his: "🏛️ History", nat: "🐾 Nature", space: "🚀 Space", sport: "⚽ Sport", food: "🍜 Food", lang: "🗣️ Words & language", tech: "💻 Technology", art: "🎨 Art & culture", film: "🎬 Film & TV", music: "🎵 Music", lit: "📚 Books", myth: "🐉 Myths & legends", math: "🔢 Numbers", body: "🫀 Human body" };
  const LEVELS = { 1: "Easy", 2: "Medium", 3: "Hard" };
  // the questions are in bank.js
  const RAW = window.TROP_TRIVIA;
  const BANK = RAW.trim().split("\n").map((l, i) => { const [c, q, a, x, y, z, lv] = l.split("|"); return { id: "b" + i, c, q, a, w: [x, y, z], l: +lv || 1 }; });
  let state = TV.load(KEY, null) || {};
  state = { cats: Object.keys(CATS), levels: [1, 2, 3], online: false, stats: {}, seen: [], best: {}, ...state };
  // categories added later are switched on once, unless you had narrowed your choice down
  const FIRST_CATS = ["geo", "sci", "his", "nat", "space", "sport", "food", "lang", "tech", "art"], known = state.known || FIRST_CATS;
  if (known.every((k) => state.cats.includes(k))) state.cats = [...new Set([...state.cats, ...Object.keys(CATS).filter((k) => !known.includes(k))])];
  state.known = Object.keys(CATS);
  const save = () => TV.save(KEY, state);
  const MODES = { classic: ["🎯", "Classic", "10 questions, no rush."], timed: ["⏱️", "Against the clock", "15 questions, 15 seconds each. Faster = more points."], survival: ["❤️", "Survival", "Keep going until you get 3 wrong."], daily: ["📅", "Daily challenge", "Same 10 questions for everyone today."], battle: ["⚔️", "Friend battle", "Play 10 questions, then send a friend the same ones."] };
  // a question's own short code, made from its text, so battle links keep working when questions are added
  const qid = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 60466176).toString(36).padStart(5, "0"); };
  const byCode = new Map(BANK.map((q) => [qid(q.q), q]));
  const B = window.TropBattle.setup({
    game: "troptrivia", box: $("battle"),
    describe: (t) => (Object.hasOwn(MODES, t) ? { name: t === "battle" ? "the 10-question quiz" : MODES[t][1], of: t === "timed" ? 1500 : t === "survival" ? 0 : 10, unit: t === "survival" ? "right" : "" } : null),
    valid: (t, x) => typeof x === "string" && x.length % 5 === 0 && x.length >= 5 && x.length <= 300 && codes(x).every((c) => byCode.has(c)),
    home: () => { B.drop(); menu(); },
    play: (b) => start(b.t, codes(b.x).map((c) => byCode.get(c))),
    again: (t) => start(t),
  });
  const codes = (x) => x.match(/.{5}/g) || [];
  // only built-in questions can go in a link, and only a quiz you finished
  const canBattle = () => G.log.length && G.log.every((l) => l.code) && (G.mode === "survival" ? G.lives <= 0 : G.log.length === G.qs.length);
  const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  function menu() {
    stopClock();
    $("menu").hidden = false; $("play").hidden = true;
    $("modes").innerHTML = Object.entries(MODES).map(([k, [ic, n, d]]) => `<button class="mode" type="button" data-mode="${k}"><span class="ic">${ic}</span><b>${n}</b><span>${d}</span>${state.best[k] != null ? `<span style="color:var(--tv-accent);font-weight:700">Best: ${state.best[k]}${k === "daily" && state.dailyDone === dayKey(new Date()) ? " · done today ✓" : ""}</span>` : ""}</button>`).join("");
    $("cats").innerHTML = Object.entries(CATS).map(([k, n]) => `<button type="button" class="tv-chip" data-cat="${k}" aria-pressed="${state.cats.includes(k)}">${n}</button>`).join("") + `<button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" id="allCats">All</button>`;
    $("levels").innerHTML = Object.entries(LEVELS).map(([k, n]) => `<button type="button" class="tv-chip" data-level="${k}" aria-pressed="${state.levels.includes(+k)}">${n}</button>`).join("");
    $("online").checked = state.online;
    const rows = Object.entries(CATS).map(([k, n]) => { const s = state.stats[k] || [0, 0]; return `<div class="row"><span>${n}</span><div class="tv-progress" style="--p:${s[1] ? (s[0] / s[1]) * 100 : 0}%"><i></i></div><b style="font-family:var(--tv-mono);text-align:right">${s[1] ? Math.round((s[0] / s[1]) * 100) + "%" : "–"}</b></div>`; });
    $("catstats").innerHTML = rows.join("");
    const t = Object.values(state.stats).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
    $("tot").textContent = t[1] ? `${t[0]} of ${t[1]} right` : "";
  }
  $("cats").addEventListener("click", (e) => {
    if (e.target.closest("#allCats")) { state.cats = Object.keys(CATS); save(); menu(); return; }
    const b = e.target.closest("[data-cat]"); if (!b) return;
    const k = b.dataset.cat; state.cats = state.cats.includes(k) ? state.cats.filter((x) => x !== k) : [...state.cats, k];
    if (!state.cats.length) state.cats = [k];
    save(); menu();
  });
  $("levels").addEventListener("click", (e) => {
    const b = e.target.closest("[data-level]"); if (!b) return;
    const k = +b.dataset.level; state.levels = state.levels.includes(k) ? state.levels.filter((x) => x !== k) : [...state.levels, k];
    if (!state.levels.length) state.levels = [k];
    save(); menu();
  });
  $("online").addEventListener("change", () => { state.online = $("online").checked; save(); });
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) start(b.dataset.mode); });
  // online questions (Open Trivia DB). Their categories mapped to ours.
  const decode = (s) => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
  async function fetchOnline(n) {
    try {
      const res = await fetch(`https://opentdb.com/api.php?amount=${n}&type=multiple`, { signal: AbortSignal.timeout(6000) });
      const j = await res.json();
      if (j.response_code !== 0) return [];
      return j.results.map((r, i) => ({ id: "o" + Date.now() + i, c: guessCat(r.category), q: decode(r.question), a: decode(r.correct_answer), w: r.incorrect_answers.map(decode), online: true }));
    } catch { return []; }
  }
  function guessCat(c) { c = c.toLowerCase(); return /mytholog/.test(c) ? "myth" : /book/.test(c) ? "lit" : /music/.test(c) ? "music" : /film|television/.test(c) ? "film" : /math/.test(c) ? "math" : /geograph/.test(c) ? "geo" : /science: comp|gadget/.test(c) ? "tech" : /nature|science/.test(c) ? "sci" : /histor|politic/.test(c) ? "his" : /animal/.test(c) ? "nat" : /sport/.test(c) ? "sport" : /art|theatre|celebr/.test(c) ? "art" : /vehicle|video game|board game|comic|cartoon|anime/.test(c) ? "tech" : "lang"; }
  let G = null, clockRaf = 0;
  async function start(mode, given) {
    if (!given) B.drop();
    let pool = mode === "battle" ? BANK : BANK.filter((q) => state.cats.includes(q.c) && state.levels.includes(q.l));
    const n = mode === "timed" ? 15 : mode === "survival" ? 200 : 10;
    let qs;
    if (given) {
      const has = new Set(given); // survival goes on with other questions after your friend's
      qs = [...given, ...(mode === "survival" ? shuffle(BANK.filter((q) => !has.has(q))) : [])].map((q) => ({ ...q, opts: shuffle([q.a, ...q.w]) }));
    } else if (mode === "daily") { const rnd = seeded(+dayKey(new Date()).replace(/-/g, "")); qs = shuffle(BANK, rnd).slice(0, 10).map((q) => ({ ...q, opts: shuffle([q.a, ...q.w], rnd) })); }
    else {
      // prefer questions you haven't seen recently
      const seen = new Set(state.seen);
      qs = [...shuffle(pool.filter((q) => !seen.has(q.id))), ...shuffle(pool.filter((q) => seen.has(q.id)))].slice(0, n);
      if (state.online && mode !== "battle") {
        $("menu").hidden = true; $("play").hidden = false; $("qbox").innerHTML = `<p class="tv-muted" style="text-align:center">Fetching questions…</p>`;
        const extra = await fetchOnline(Math.min(50, n));
        if (extra.length) qs = shuffle([...qs.slice(0, Math.ceil(n / 2)), ...extra]).slice(0, n);
        else TV.toast("Couldn't reach the online questions — using built-in ones");
      }
      qs = qs.map((q) => ({ ...q, opts: shuffle([q.a, ...q.w]) }));
    }
    G = { mode, qs, i: 0, score: 0, right: 0, lives: 3, log: [] };
    $("menu").hidden = true; $("play").hidden = false;
    show();
  }
  function stopClock() { cancelAnimationFrame(clockRaf); }
  function show() {
    const q = G.qs[G.i];
    if (!q) return end();
    G.answered = false;
    const total = G.mode === "survival" ? "" : ` / ${G.qs.length}`;
    $("qbox").innerHTML = `<div class="qhead"><span><span>${CATS[q.c] || ""}</span>${q.l > 1 ? ` · <span>${LEVELS[q.l]}</span>` : ""}</span><span>Question ${G.i + 1}${total}</span><span>${G.mode === "survival" ? "❤️".repeat(G.lives) + "🤍".repeat(3 - G.lives) : "Score " + G.score}</span></div>${G.mode === "timed" ? `<div class="clock" id="clock"><i style="width:100%"></i></div>` : ""}
      <div class="q"${q.online ? ' translate="no"' : ""}>${esc(q.q)}</div><div class="opts"${q.online ? ' translate="no"' : ""}>${q.opts.map((o, k) => `<button class="opt" type="button" data-o="${k}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="fb" id="fb"></div><div class="tv-row" style="justify-content:space-between;margin-top:10px"><button class="tv-btn" type="button" id="quit">Quit</button><button class="tv-btn tv-btn--primary" type="button" id="next" hidden>Next →</button></div>`;
    if (G.mode === "timed") {
      const t0 = performance.now(), dur = 15000;
      const step = () => { const left = Math.max(0, 1 - (performance.now() - t0) / dur); const c = $("clock"); if (!c || G.answered) return; c.firstElementChild.style.width = left * 100 + "%"; c.classList.toggle("low", left < 0.3); G.left = left; if (left <= 0) answer(-1); else clockRaf = requestAnimationFrame(step); };
      clockRaf = requestAnimationFrame(step);
    }
  }
  function answer(k) {
    if (G.answered) return;
    G.answered = true; stopClock();
    const q = G.qs[G.i], ok = k >= 0 && q.opts[k] === q.a;
    if (ok) { G.right++; G.score += G.mode === "timed" ? 50 + Math.round(50 * (G.left || 0)) : 1; } else if (G.mode === "survival") G.lives--;
    const s = (state.stats[q.c] = state.stats[q.c] || [0, 0]); s[1]++; if (ok) s[0]++;
    if (!q.online) state.seen = [...state.seen.filter((x) => x !== q.id), q.id].slice(-500);
    G.log.push({ q: q.q, a: q.a, ok, code: q.online ? "" : qid(q.q) });
    save();
    $("qbox").querySelectorAll(".opt").forEach((b) => { b.disabled = true; const o = q.opts[+b.dataset.o]; if (o === q.a) b.classList.add("right"); else if (+b.dataset.o === k) b.classList.add("wrong"); });
    $("fb").innerHTML = ok ? `<span style="color:var(--tv-ok)">✓ Correct!</span>` : `<span style="color:var(--tv-danger)">${k < 0 ? "⏱ Time's up." : "✗ Not quite."}</span> <span>The answer is <b${q.online ? ' translate="no"' : ""}>${esc(q.a)}</b>.</span>`;
    $("next").hidden = false; $("next").focus();
    if (G.mode === "survival" && G.lives <= 0) $("next").textContent = "See result →";
  }
  function end() {
    stopClock();
    const score = G.mode === "survival" ? G.right : G.score;
    const total = G.mode === "survival" ? null : G.mode === "timed" ? G.qs.length * 100 : G.qs.length;
    const prev = state.best[G.mode];
    if (prev == null || score > prev) state.best[G.mode] = score;
    if (G.mode === "daily") state.dailyDone = dayKey(new Date());
    save();
    if (G.right) TV.award("troptrivia", G.right, "Right answers");
    const vs = B.finish(G.mode, score), codeList = G.log.slice(0, 60).map((l) => l.code).join("");
    TV.log("troptrivia", MODES[G.mode][1], total ? `${score}/${total}` : `${score} in a row`);
    const pct = total ? score / total : null;
    $("qbox").innerHTML = `<div class="end"><p class="tv-muted">${MODES[G.mode][1]}</p><h2>${score}${total ? ` / ${total}` : ""}</h2><p>${G.mode === "survival" ? `${score} right before 3 mistakes` : `${G.right} of ${G.log.length} right`}${prev == null || score > prev ? " · 🏆 new best!" : ""}</p><p class="tv-muted">${pct == null ? "" : pct === 1 ? "Perfect score!" : pct >= 0.8 ? "Excellent!" : pct >= 0.5 ? "Nice work." : "Keep going — you'll remember these next time."}</p>${vs}
      <div class="tv-row" style="justify-content:center;margin-top:12px"><button class="tv-btn tv-btn--primary" type="button" id="again">Play again</button>${!vs && canBattle() ? B.offer({ t: G.mode === "daily" ? "battle" : G.mode, s: score, x: codeList }) : ""}<button class="tv-btn" type="button" id="toMenu">Menu</button></div>
      <div class="review">${G.log.map((l) => `<div${l.code ? "" : ' translate="no"'}>${l.ok ? "✅" : "❌"} ${esc(l.q)} <b>${esc(l.a)}</b></div>`).join("")}</div></div>`;
    $("again").focus();
  }
  $("qbox").addEventListener("click", (e) => {
    const o = e.target.closest("[data-o]"); if (o) return answer(+o.dataset.o);
    if (e.target.closest("#next")) { if (G.mode === "survival" && G.lives <= 0) return end(); G.i++; return show(); }
    if (e.target.closest("#quit")) { if (G.log.length && confirm(B.playing() ? "Stop? Your score so far counts in the battle." : "Stop this quiz?")) end(); else if (!G.log.length) { B.drop(); menu(); } return; }
    if (e.target.closest("#again")) return start(G.mode);
    if (e.target.closest("#toMenu")) return menu();
  });
  document.addEventListener("keydown", (e) => {
    if ($("play").hidden || !G || e.target.closest("input,textarea,select")) return;
    if (/^[1-4]$/.test(e.key) && !G.answered && $("qbox").querySelector(".opt")) { answer(+e.key - 1); }
    else if (e.key === "Escape") { B.drop(); menu(); }
  });
  window.TropTrivia = { BANK, CATS, start, answer, game: () => G };
  menu();
  if (location.hash === "#daily" && state.dailyDone !== dayKey(new Date())) start("daily"); // from TropDaily
  B.incoming();
})();
