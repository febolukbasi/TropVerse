/* TropSudoku — Sudoku with hints. Data stays in this browser (localStorage "tropsudoku.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropsudoku.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const CLUES = { easy: 40, medium: 33, hard: 28, expert: 24 };
  const DNAME = { easy: "Easy", medium: "Medium", hard: "Hard", expert: "Expert" };
  const PEERS = Array.from({ length: 81 }, (_, i) => { const r = Math.floor(i / 9), c = i % 9, s = new Set(); for (let k = 0; k < 9; k++) { s.add(r * 9 + k); s.add(k * 9 + c); } const br = r - (r % 3), bc = c - (c % 3); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s.add((br + a) * 9 + bc + b); s.delete(i); return [...s]; });
  const ok = (g, i, v) => PEERS[i].every((p) => g[p] !== v);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // count solutions up to `limit` (picks the most constrained empty cell first, so it's fast)
  function solve(g, limit = 2) {
    let count = 0;
    const rec = () => {
      let best = -1, bestOpts = null;
      for (let i = 0; i < 81; i++) if (!g[i]) { const opts = []; for (let v = 1; v <= 9; v++) if (ok(g, i, v)) opts.push(v); if (!opts.length) return; if (!bestOpts || opts.length < bestOpts.length) { best = i; bestOpts = opts; if (opts.length === 1) break; } }
      if (best < 0) { count++; if (count === 1) solve.first = g.slice(); return; }
      for (const v of bestOpts) { g[best] = v; rec(); g[best] = 0; if (count >= limit) return; }
    };
    rec();
    return count;
  }
  function fullGrid() { const g = Array(81).fill(0); const fill = (i) => { if (i === 81) return true; for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (ok(g, i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = 0; } return false; }; fill(0); return g; }
  function generate(diff) {
    const sol = fullGrid(), puz = sol.slice(), target = CLUES[diff];
    let filled = 81;
    for (const i of shuffle([...Array(81).keys()])) {
      if (filled <= target) break;
      const keep = puz[i]; puz[i] = 0;
      if (solve(puz.slice(), 2) !== 1) puz[i] = keep; else filled--;
    }
    return { puz, sol };
  }
  let state = TV.load(KEY, null) || {};
  state = { diff: "easy", live: false, hl: true, bests: {}, game: null, ...state };
  const save = () => TV.save(KEY, state);
  let sel = -1, notesMode = false, tick = 0;
  const G = () => state.game;
  // the same puzzle for everyone on a given day: run the generator on a random-number sequence seeded by the date
  function seeded(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dailyKey() { return dayKey(new Date()); }
  function newGame(diff = state.diff, daily = false) {
    state.diff = diff;
    let gen;
    if (daily) { const keep = Math.random; Math.random = seeded(+dailyKey().replace(/-/g, "")); try { gen = generate(diff); } finally { Math.random = keep; } }
    else gen = generate(diff);
    const { puz, sol } = gen;
    state.game = { puz, sol, cur: puz.slice(), notes: Array.from({ length: 81 }, () => []), hist: [], t: 0, hints: 0, done: false, diff, daily: daily ? dailyKey() : null };
    sel = puz.indexOf(0); save(); render(); startTimer();
  }
  function startTimer() { clearInterval(tick); tick = setInterval(() => { const g = G(); if (!g || g.done || document.hidden) return; g.t++; $("timer").textContent = fmt(g.t); if (g.t % 5 === 0) save(); }, 1000); }
  const fmt = (s) => `${Math.floor(s / 60)}:${pad2(s % 60)}`;
  function conflicts() { const g = G(), bad = new Set(); for (let i = 0; i < 81; i++) if (g.cur[i]) for (const p of PEERS[i]) if (g.cur[p] === g.cur[i]) bad.add(i); return bad; }
  function render() {
    const g = G(); if (!g) return;
    $("diff").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === g.diff));
    const sv = sel >= 0 ? g.cur[sel] : 0, peers = sel >= 0 ? new Set(PEERS[sel]) : new Set();
    const bad = conflicts();
    const wrong = state.live ? new Set([...Array(81).keys()].filter((i) => g.cur[i] && !g.puz[i] && g.cur[i] !== g.sol[i])) : new Set();
    $("grid").innerHTML = g.cur.map((v, i) => {
      const cls = ["c", g.puz[i] ? "given" : "", i === sel ? "sel" : peers.has(i) ? "peer" : "", state.hl && sv && v === sv && i !== sel ? "same" : "", (bad.has(i) && !g.puz[i]) || wrong.has(i) ? "err" : ""].filter(Boolean).join(" ");
      const inner = v ? v : g.notes[i].length ? `<div class="notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<span class="${state.hl && n === sv ? "m" : ""}">${g.notes[i].includes(n) ? n : ""}</span>`).join("")}</div>` : "";
      return `<div class="${cls}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / 9) + 1} column ${(i % 9) + 1}${v ? ", " + v : ""}">${inner}</div>`;
    }).join("");
    const counts = Array(10).fill(0); g.cur.forEach((v) => counts[v]++);
    $("pad").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-n="${n}" ${counts[n] >= 9 ? "disabled" : ""}>${n}<small>${9 - counts[n]}</small></button>`).join("");
    $("notesBtn").setAttribute("aria-pressed", notesMode);
    $("timer").textContent = fmt(g.t);
    $("info").textContent = `${g.daily ? "Today's puzzle" : DNAME[g.diff]} · ${g.cur.filter(Boolean).length}/81 filled${g.hints ? ` · ${g.hints} hint${g.hints === 1 ? "" : "s"}` : ""}`;
    const dl = state.dailyLog || {}; let streak = 0; const c = new Date(); if (!dl[dayKey(c)]) c.setDate(c.getDate() - 1); while (dl[dayKey(c)]) { streak++; c.setDate(c.getDate() - 1); }
    $("dailyBtn").textContent = dl[dailyKey()] ? `📅 Today's puzzle ✓ (${fmt(dl[dailyKey()])})${streak > 1 ? ` · 🔥 ${streak} days` : ""}` : `📅 Today's puzzle${streak ? ` · 🔥 ${streak} day${streak === 1 ? "" : "s"}` : ""}`;
    $("winBox").innerHTML = g.done ? `<div class="win"><div><h2>🎉 Solved!</h2><p>${DNAME[g.diff]} in <b>${fmt(g.t)}</b>${g.hints ? ` with ${g.hints} hint${g.hints === 1 ? "" : "s"}` : ""}</p><button class="tv-btn tv-btn--primary" type="button" data-new>New ${DNAME[g.diff]} game</button></div></div>` : "";
    $("bests").innerHTML = Object.keys(CLUES).map((d) => { const b = state.bests[d]; return `<div><span>${DNAME[d]}</span><b>${b && b.t != null ? fmt(b.t) : "—"}</b><span class="tv-muted">${b ? b.n + " solved" : ""}</span></div>`; }).join("");
  }
  function push() { const g = G(); g.hist.push({ cur: g.cur.slice(), notes: g.notes.map((n) => n.slice()) }); if (g.hist.length > 300) g.hist.shift(); }
  function input(n) {
    const g = G(); if (!g || g.done || sel < 0 || g.puz[sel]) return;
    push();
    if (notesMode && n) { const nt = g.notes[sel]; if (g.cur[sel]) return; g.notes[sel] = nt.includes(n) ? nt.filter((x) => x !== n) : [...nt, n].sort(); }
    else {
      g.cur[sel] = g.cur[sel] === n ? 0 : n; g.notes[sel] = [];
      if (n && g.cur[sel]) PEERS[sel].forEach((p) => (g.notes[p] = g.notes[p].filter((x) => x !== n)));
    }
    checkWin(); save(); render();
  }
  function checkWin() {
    const g = G();
    if (g.cur.every((v, i) => v === g.sol[i])) {
      g.done = true; clearInterval(tick);
      const b = state.bests[g.diff] || { n: 0 }; b.n++; if (!g.hints && (b.t == null || g.t < b.t)) b.t = g.t; state.bests[g.diff] = b;
      TV.log("tropsudoku", g.daily ? "Solved the daily puzzle" : `Solved ${DNAME[g.diff]}`, fmt(g.t));
      if (g.daily) { const d = (state.dailyLog = state.dailyLog || {}); if (!d[g.daily]) d[g.daily] = g.t; }
    }
  }
  function hint() {
    const g = G(); if (!g || g.done) return;
    // first fix a wrong number if there is one, otherwise fill the selected cell or the easiest empty one
    let i = [...Array(81).keys()].find((k) => g.cur[k] && g.cur[k] !== g.sol[k]);
    if (i === undefined) i = sel >= 0 && !g.cur[sel] ? sel : [...Array(81).keys()].filter((k) => !g.cur[k]).sort((a, b) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => ok(g.cur, a, v)).length - [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => ok(g.cur, b, v)).length)[0];
    if (i === undefined) return;
    push(); g.cur[i] = g.sol[i]; g.notes[i] = []; PEERS[i].forEach((p) => (g.notes[p] = g.notes[p].filter((x) => x !== g.sol[i]))); g.hints++; sel = i;
    checkWin(); save(); render();
    $("grid").querySelector(`[data-i="${i}"]`)?.classList.add("hint");
  }
  $("grid").addEventListener("pointerdown", (e) => { const c = e.target.closest("[data-i]"); if (c) { sel = +c.dataset.i; render(); } });
  $("pad").addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (b) input(+b.dataset.n); });
  $("winBox").addEventListener("click", (e) => { if (e.target.closest("[data-new]")) newGame(G().diff); });
  $("erase").addEventListener("click", () => { const g = G(); if (sel < 0 || g.puz[sel]) return; push(); g.cur[sel] = 0; g.notes[sel] = []; save(); render(); });
  $("undo").addEventListener("click", undo);
  function undo() { const g = G(); const h = g.hist.pop(); if (!h || g.done) return; g.cur = h.cur; g.notes = h.notes; save(); render(); }
  $("notesBtn").addEventListener("click", () => { notesMode = !notesMode; render(); });
  $("hint").addEventListener("click", hint);
  $("check").addEventListener("click", () => { const g = G(); const wrong = [...Array(81).keys()].filter((i) => g.cur[i] && g.cur[i] !== g.sol[i]); TV.toast(wrong.length ? `${wrong.length} mistake${wrong.length === 1 ? "" : "s"} — shown in red` : "No mistakes so far 👍"); if (wrong.length) { $("grid").querySelectorAll("[data-i]").forEach((c) => wrong.includes(+c.dataset.i) && c.classList.add("err")); } });
  $("autoNotes").addEventListener("click", () => { const g = G(); push(); for (let i = 0; i < 81; i++) if (!g.cur[i]) g.notes[i] = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => ok(g.cur, i, v)); save(); render(); });
  $("dailyBtn").addEventListener("click", () => { const g = G(); if (g && g.daily === dailyKey() && !g.done) return; if (g && !g.done && !g.daily && g.cur.some((v, i) => v && !g.puz[i]) && !confirm("Start today's puzzle? This game will be lost.")) return; newGame("medium", true); });
  $("newGame").addEventListener("click", () => { const g = G(); if (g && !g.done && g.cur.some((v, i) => v && !g.puz[i]) && !confirm("Start a new game? This one will be lost.")) return; newGame(state.diff); });
  $("diff").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b) return; const g = G(); if (g && !g.done && g.cur.some((v, i) => v && !g.puz[i]) && !confirm(`Start a new ${DNAME[b.dataset.d]} game? This one will be lost.`)) return; newGame(b.dataset.d); });
  $("live").checked = state.live; $("hl").checked = state.hl;
  $("live").addEventListener("change", () => { state.live = $("live").checked; save(); render(); });
  $("hl").addEventListener("change", () => { state.hl = $("hl").checked; save(); render(); });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select") || !G()) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (mv) { e.preventDefault(); if (sel < 0) sel = 0; else { const r = Math.floor(sel / 9), c = sel % 9; sel = mv === -9 ? ((r + 8) % 9) * 9 + c : mv === 9 ? ((r + 1) % 9) * 9 + c : mv === -1 ? r * 9 + ((c + 8) % 9) : r * 9 + ((c + 1) % 9); } render(); return; }
    if (/^[1-9]$/.test(e.key)) { input(+e.key); return; }
    if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") { $("erase").click(); return; }
    if (e.key.toLowerCase() === "n") { notesMode = !notesMode; render(); }
    if (e.key.toLowerCase() === "h") hint();
  });
  window.TropSudoku = { seeded, newGame, generate, solve, state: () => state, input, select: (i) => { sel = i; render(); } };
  if (!state.game || !Array.isArray(state.game.puz)) newGame(state.diff); else { render(); startTimer(); }
  if (location.hash === "#daily" && !(state.dailyLog || {})[dailyKey()]) $("dailyBtn").click(); // from TropDaily
})();
