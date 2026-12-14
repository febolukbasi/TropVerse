/* TropChess — Get better at chess. Data stays in this browser (localStorage "tropchess.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropchess.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const PIECE = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  const FILES = "abcdefgh";
  function board(fen, o = {}) {
    const rows = fen.split(" ")[0].split("/");
    const grid = rows.map((r) => { const out = []; for (const c of r) { if (/\d/.test(c)) for (let i = 0; i < +c; i++) out.push(""); else out.push(c); } return out; });
    const flip = !!o.flip, hl = new Set(o.hl || []), coords = o.coords !== false;
    let h = "";
    for (let ri = 0; ri < 8; ri++) {
      const rank = flip ? ri + 1 : 8 - ri;
      h += `<span class="co">${coords ? rank : ""}</span>`;
      for (let fi = 0; fi < 8; fi++) {
        const file = flip ? 7 - fi : fi;
        const sq = FILES[file] + rank;
        const p = grid[8 - rank] ? grid[8 - rank][file] : "";
        const light = (file + rank) % 2 === 0; // a1 (0 + 1) is dark, h1 (7 + 1) is light
        h += `<span class="sq ${light ? "l" : "d"} ${hl.has(sq) ? "hl" : ""}" data-sq="${sq}">${p ? `<span class="${p === p.toUpperCase() ? "pw" : "pb"}">${PIECE[p.toLowerCase()]}︎</span>` : ""}</span>`;
      }
    }
    h += `<span></span>` + Array.from({ length: 8 }, (_, i) => `<span class="co">${coords ? FILES[flip ? 7 - i : i] : ""}</span>`).join("");
    return h;
  }
  document.querySelectorAll(".board[data-fen]").forEach((b) => { b.innerHTML = board(b.dataset.fen, { hl: (b.dataset.hl || "").split(" ").filter(Boolean) }); b.setAttribute("role", "img"); b.setAttribute("aria-label", "Chess diagram"); });

  let state = TV.load(KEY, null) || {};
  state = { learned: {}, best: { find: 0, color: 0 }, mode: "find", flip: false, coords: true, ...state };
  const save = () => TV.save(KEY, state);

  /* toc + progress */
  const lessons = [...document.querySelectorAll(".lesson")];
  function renderToc() {
    const done = lessons.filter((l) => state.learned[l.id]).length;
    $("toc").innerHTML = `<b style="padding:0 10px">Your progress</b><div class="tv-progress" style="--p:${(done / lessons.length) * 100}%"><i></i></div><span class="tv-small" style="padding:0 10px 6px">${done} of ${lessons.length} lessons</span>` + lessons.map((l) => `<a href="#${l.id}" class="${state.learned[l.id] ? "done" : ""}">${esc(l.dataset.title)}</a>`).join("");
    document.querySelectorAll("[data-learn]").forEach((c) => { c.checked = !!state.learned[c.dataset.learn]; });
  }
  document.addEventListener("change", (e) => {
    const k = e.target.dataset.learn;
    if (!k) return;
    state.learned[k] = e.target.checked; save(); renderToc();
    if (e.target.checked) TV.log("tropchess", "Learned", document.getElementById(k).dataset.title.replace(/^\d+\.\s*/, ""));
  });

  /* mate-in-one puzzles */
  const PUZ = [["8/8/P1P1k3/8/8/p7/6q1/1K6 b - - 0 1","g2b2","Qb2#"],["2k5/8/2K3p1/8/pPQ5/8/8/8 w - - 0 1","c4g8","Qg8#"],["8/4k3/qP6/8/8/1p6/3P4/2K5 b - - 0 1","a6a1","Qa1#"],["6k1/8/6K1/8/8/1p1Q4/1p3P2/8 w - - 0 1","d3d8","Qd8#"],["1R6/8/8/3P1r2/7k/3p4/3P3r/4K3 b - - 0 1","h2h1","Rh1#"],["7k/2K5/3p1R2/4p3/8/6R1/P7/r7 w - - 0 1","f6h6","Rh6#"],["8/1p6/k3r3/8/1RP5/7P/5r2/2K5 b - - 0 1","e6e1","Re1#"],["4R3/2k5/5P1r/2K3R1/8/2p5/5p2/8 w - - 0 1","g5g7","Rg7#"],["8/r7/8/2P5/1P3k2/5p2/1R5K/1r6 b - - 0 1","a7h7","Rh7#"],["8/1PP5/1P6/2N5/4b3/5r2/2p5/5k1K b - - 0 1","f3h3","Rh3#"],["k3n3/5p1P/1K6/7p/3R4/8/3p4/3B4 w - - 0 1","d4d8","Rd8#"],["5k2/q6Q/7p/3R4/P7/3P3K/pp6/8 w - - 0 1","d5d8","Rd8#"],["1k6/8/Q1P5/p1K5/8/2p2p2/4r2P/1N6 w - - 0 1","a6b7","Qb7#"],["4k3/K3p1QR/8/1P2P3/8/2q1p1p1/8/8 w - - 0 1","g7e7","Qxe7#"],["R1B1k1N1/6rp/P7/8/p7/K2P4/8/8 w - - 0 1","c8e6","Be6#"],["8/3n3P/3R1p2/3P4/8/p7/3qP3/K5k1 b - - 0 1","d2b2","Qb2#"],["8/6R1/3PP3/1P5k/8/1pn5/2q4p/4K3 b - - 0 1","c2e2","Qe2#"],["8/5p2/P2P1Q2/8/2r5/1k1p3P/5q2/7K b - - 0 1","c4c1","Rc1#"],["8/4p2k/8/2P5/8/4Prp1/3QK1P1/7q b - - 0 1","h1f1","Qf1#"],["8/7Q/r7/3P1q2/k5p1/2p3P1/7P/7K b - - 0 1","f5f1","Qf1#"],["7k/7p/P7/7r/1Q2pb1p/7P/4K3/8 w - - 0 1","b4f8","Qf8#"],["k7/p7/KP6/1P6/8/2p4p/4Q3/2r3b1 w - - 0 1","e2e8","Qe8#"],["6R1/P5p1/8/4k1P1/7P/6q1/4n2p/7K b - - 0 1","g3g1","Qg1#"],["8/1q2P1R1/3k2P1/5p2/8/1P1p4/8/1n1K4 b - - 0 1","b7h1","Qh1#"],["7k/4r2P/7Q/4p3/5N2/2p4P/3p4/K7 w - - 0 1","f4g6","Ng6#"],["8/8/1qR5/5P2/7P/p4P1p/7n/K4k2 b - - 0 1","b6b2","Qb2#"],["Q3Nk2/P7/5P2/1p6/p7/3r4/5K1p/8 w - - 0 1","e8d6","Nd6#"],["8/1q2k3/6P1/5P1R/P1p5/n7/2p5/K7 b - - 0 1","b7b1","Qb1#"],["8/kp1pP3/5P2/N1p5/r7/5K2/8/1Q6 w - - 0 1","b1b7","Qxb7#"],["k1K5/7P/8/1Rp2N2/5pPr/8/8/1B6 w - - 0 1","b5a5","Ra5#"],["k7/p7/7P/p6p/QR5q/6P1/8/3K4 w - - 0 1","a4c6","Qc6#"],["1k3K2/1q5Q/8/4p3/2P3p1/8/4P1p1/1R6 w - - 0 1","h7b7","Qxb7#"],["3Rq3/p7/4p3/4P3/PPB5/8/5k2/7K b - - 0 1","e8h5","Qh5#"],["3R4/3P2k1/8/1p4P1/3p1q2/K7/Qp6/8 w - - 0 1","a2g8","Qg8#"],["8/4P3/3P1pR1/8/p7/2k5/1N2q2P/2K1b3 b - - 0 1","e2c2","Qc2#"],["n6k/7r/5p1Q/4P3/8/2P3Bp/p6K/8 w - - 0 1","h6f8","Qf8#"],["8/3pPb2/3q4/8/R7/p5N1/P1k2P2/K7 b - - 0 1","d6d1","Qd1#"],["5b2/5P1R/5N2/5P2/2k2p2/8/K1p4P/4q3 b - - 0 1","e1b1","Qb1#"],["k7/3P3p/6r1/Kp6/8/4QP2/4p3/6Bn w - - 0 1","e3a7","Qa7#"],["8/p3bp2/1N4P1/8/6P1/2k3Pq/3R4/3K4 b - - 0 1","h3f1","Qf1#"]];
  state.puz = state.puz || { i: 0, solved: [] };
  let pSel = null, pDone = false, pFen = "", pTries = 0;
  const flipFor = (fen) => fen.split(" ")[1] === "b";
  function fenMove(fen, uci) {
    const [pos, ...rest] = fen.split(" ");
    const g = pos.split("/").map((r) => { const o = []; for (const c of r) { if (/\d/.test(c)) for (let i = 0; i < +c; i++) o.push(""); else o.push(c); } return o; });
    const at = (sq) => [8 - +sq[1], FILES.indexOf(sq[0])];
    const [fr, ff] = at(uci.slice(0, 2)), [tr, tf] = at(uci.slice(2, 4));
    g[tr][tf] = g[fr][ff]; g[fr][ff] = "";
    return g.map((r) => r.map((c) => c || "1").join("").replace(/1+/g, (m) => m.length)).join("/") + " " + rest.join(" ");
  }
  const pieceAt = (fen, sq) => { const g = fen.split(" ")[0].split("/").map((r) => { const o = []; for (const c of r) { if (/\d/.test(c)) for (let i = 0; i < +c; i++) o.push(""); else o.push(c); } return o; }); return g[8 - +sq[1]][FILES.indexOf(sq[0])]; };
  function drawPuz(hl = [], cls = {}) {
    $("pBoard").innerHTML = `<div class="board click" id="pB">${board(pFen, { flip: flipFor(PUZ[state.puz.i][0]), hl })}</div>`;
    Object.entries(cls).forEach(([sq, c]) => $("pB").querySelector(`[data-sq="${sq}"]`)?.classList.add(c));
  }
  function puzStats() {
    const n = state.puz.solved.length;
    $("pStats").innerHTML = `<div><span>Puzzle</span> <b>${state.puz.i + 1} / ${PUZ.length}</b></div><div><span>Solved</span> <b>${n}</b></div>`;
  }
  function loadPuz() {
    const p = PUZ[state.puz.i]; pFen = p[0]; pSel = null; pDone = false; pTries = 0;
    const white = p[0].split(" ")[1] === "w";
    $("pTitle").textContent = `${white ? "White" : "Black"} to move and mate`;
    $("pMsg").innerHTML = state.puz.solved.includes(state.puz.i) ? `<span class="tv-small">You solved this one before.</span>` : "";
    drawPuz(); puzStats();
  }
  $("pBoard").addEventListener("click", (e) => {
    const sqEl = e.target.closest("[data-sq]"); if (!sqEl || pDone) return;
    const sq = sqEl.dataset.sq, p = PUZ[state.puz.i], mine = p[0].split(" ")[1] === "w" ? /[A-Z]/ : /[a-z]/;
    const pc = pieceAt(pFen, sq);
    if (!pSel || (pc && mine.test(pc))) { if (pc && mine.test(pc)) { pSel = sq; drawPuz([], { [sq]: "sel" }); } return; }
    const tryMove = pSel + sq; pSel = null;
    if (tryMove === p[1].slice(0, 4)) {
      pDone = true; pFen = fenMove(pFen, p[1]); drawPuz([], { [p[1].slice(0, 2)]: "good", [p[1].slice(2, 4)]: "good" });
      if (!state.puz.solved.includes(state.puz.i) && pTries === 0) state.puz.solved.push(state.puz.i);
      save(); puzStats();
      $("pMsg").innerHTML = `<b style="color:var(--tv-ok)">✓ ${esc(p[2])} — checkmate!</b>${pTries ? ` <span class="tv-small">(after ${pTries} miss${pTries === 1 ? "" : "es"})</span>` : ""}`;
      TV.log("tropchess", "Solved a puzzle", p[2]);
    } else {
      pTries++;
      drawPuz([], { [tryMove.slice(0, 2)]: "bad", [tryMove.slice(2, 4)]: "bad" });
      $("pMsg").innerHTML = `<span style="color:var(--tv-danger)">Not mate.</span> Look again: which checks are there, and where can the king go after each one?`;
    }
  });
  $("pHint").addEventListener("click", () => { if (pDone) return; pTries++; const f = PUZ[state.puz.i][1].slice(0, 2); pSel = null; drawPuz([f]); $("pMsg").innerHTML = `Hint: move the piece on <b>${f}</b>.`; });
  $("pShow").addEventListener("click", () => { const p = PUZ[state.puz.i]; pDone = true; pFen = fenMove(p[0], p[1]); drawPuz([p[1].slice(0, 2), p[1].slice(2, 4)]); $("pMsg").innerHTML = `The answer: <b>${esc(p[2])}</b>.`; });
  $("pNext").addEventListener("click", () => { const unsolved = PUZ.map((_, i) => i).filter((i) => !state.puz.solved.includes(i) && i > state.puz.i); state.puz.i = unsolved.length ? unsolved[0] : (state.puz.i + 1) % PUZ.length; save(); loadPuz(); });
  loadPuz();

  /* drills */
  let run = null;
  const randSq = () => FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  const isLight = (sq) => (FILES.indexOf(sq[0]) + +sq[1]) % 2 === 0;
  function drawDrillBoard() {
    $("dBoard").innerHTML = `<div class="board click" id="dB">${board("8/8/8/8/8/8/8/8", { flip: state.flip, coords: state.coords })}</div>`;
  }
  function stats() {
    const best = state.best[state.mode] || 0;
    if (!run) { $("dStats").textContent = `best ${best}`; return; }
    const left = Math.max(0, Math.ceil(30 - (performance.now() - run.t0) / 1000));
    $("dStats").textContent = `${left}s · score ${run.score} · best ${best}`;
  }
  function nextTarget() {
    let t; do { t = randSq(); } while (run && t === run.t);
    run.t = t;
    $("dTarget").textContent = t;
    $("dAnswer").innerHTML = state.mode === "color" ? `<div class="colorbtns"><button type="button" class="lt" data-c="l">Light</button><button type="button" class="dk" data-c="d">Dark</button></div>` : `<p class="tv-small" style="margin:0">Click ${t} on the board.</p>`;
  }
  function start() {
    run = { t0: performance.now(), score: 0, miss: 0, t: null };
    $("dGo").textContent = "Restart";
    drawDrillBoard();
    nextTarget(); stats();
    clearInterval(start.iv);
    start.iv = setInterval(() => {
      stats();
      if (performance.now() - run.t0 >= 30000) {
        clearInterval(start.iv);
        const s = run.score, prev = state.best[state.mode] || 0;
        if (s > prev) { state.best[state.mode] = s; save(); }
        TV.log("tropchess", state.mode === "find" ? "Square drill" : "Colour drill", `${s} in 30s`);
        $("dTarget").textContent = `${s}`;
        $("dAnswer").innerHTML = `<p style="margin:0">${s} right, ${run.miss} wrong${s > prev ? " · 🏆 new best!" : ""}. ${state.mode === "find" ? "Strong players get 25+." : "Tip: a1 is dark; if file number + rank is even, the square is dark."}</p>`;
        run = null; stats();
        $("dGo").textContent = "Start 30 seconds";
      }
    }, 200);
  }
  function answer(ok, el) {
    if (ok) run.score++; else run.miss++;
    if (el) { el.classList.add(ok ? "ok" : "bad"); setTimeout(() => el.classList.remove("ok", "bad"), 300); }
    nextTarget(); stats();
  }
  $("dBoard").addEventListener("click", (e) => {
    const s = e.target.closest("[data-sq]");
    if (!s || !run || state.mode !== "find") return;
    const ok = s.dataset.sq === run.t;
    if (!ok) { const right = $("dB").querySelector(`[data-sq="${run.t}"]`); if (right) { right.classList.add("ok"); setTimeout(() => right.classList.remove("ok"), 500); } }
    answer(ok, s);
  });
  $("dAnswer").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b && run) answer((b.dataset.c === "l") === isLight(run.t)); });
  document.addEventListener("keydown", (e) => {
    if (!run || state.mode !== "color" || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === "ArrowLeft" || e.key === "l" || e.key === "L") answer(isLight(run.t));
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") answer(!isLight(run.t));
  });
  $("dGo").addEventListener("click", start);
  $("dMode").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; state.mode = b.dataset.v; save(); $("dMode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); run = null; clearInterval(start.iv); $("dTarget").textContent = "—"; $("dAnswer").innerHTML = ""; $("dGo").textContent = "Start 30 seconds"; stats(); });
  $("dFlip").checked = state.flip; $("dCoords").checked = state.coords;
  $("dFlip").addEventListener("change", (e) => { state.flip = e.target.checked; save(); drawDrillBoard(); });
  $("dCoords").addEventListener("change", (e) => { state.coords = e.target.checked; save(); drawDrillBoard(); });
  $("dMode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === state.mode));

  /* decks for TropCards */
  const DECKS = {
    openings: { name: "Chess openings", icon: "♞", cards: [["Italian Game", "1.e4 e5 2.Nf3 Nc6 3.Bc4"], ["Ruy Lopez (Spanish)", "1.e4 e5 2.Nf3 Nc6 3.Bb5"], ["Scotch Game", "1.e4 e5 2.Nf3 Nc6 3.d4"], ["Petrov's Defence", "1.e4 e5 2.Nf3 Nf6"], ["King's Gambit", "1.e4 e5 2.f4"], ["Sicilian Defence", "1.e4 c5"], ["French Defence", "1.e4 e6"], ["Caro-Kann Defence", "1.e4 c6"], ["Scandinavian Defence", "1.e4 d5"], ["Pirc Defence", "1.e4 d6 2.d4 Nf6"], ["Alekhine's Defence", "1.e4 Nf6"], ["Queen's Gambit", "1.d4 d5 2.c4"], ["Queen's Gambit Declined", "1.d4 d5 2.c4 e6"], ["Slav Defence", "1.d4 d5 2.c4 c6"], ["London System", "1.d4 and 2.Bf4"], ["King's Indian Defence", "1.d4 Nf6 2.c4 g6"], ["Nimzo-Indian Defence", "1.d4 Nf6 2.c4 e6 3.Nc3 Bb4"], ["Dutch Defence", "1.d4 f5"], ["English Opening", "1.c4"], ["Réti Opening", "1.Nf3 d5 2.c4"], ["Fried Liver Attack", "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7"], ["Scholar's mate", "1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6?? 4.Qxf7#"]] },
    terms: { name: "Chess tactics & endgame ideas", icon: "♛", cards: [["Fork", "One piece attacks two or more pieces at once"], ["Pin", "A piece can't move without exposing a more valuable piece behind it"], ["Skewer", "A valuable piece is attacked and must move, exposing a piece behind it"], ["Discovered attack", "Moving one piece uncovers an attack by another"], ["Removing the defender", "Capture or chase away the piece that guards something"], ["Deflection", "Force a defender away from its job"], ["Overloading", "One piece has to defend two things at once"], ["Zwischenzug", "An in-between move, usually a check or bigger threat, before the expected reply"], ["Back-rank mate", "Mate on the last rank, the king blocked by its own pawns"], ["Smothered mate", "A knight mates a king surrounded by its own pieces"], ["Opposition", "Kings face each other with one square between; the side not to move has it"], ["Rule of the square", "If the king can enter the pawn's square, it catches the pawn"], ["Lucena position", "Rook endgame win: build a bridge with the rook to block checks"], ["Philidor position", "Rook endgame draw: rook on the 3rd rank, then check from behind"], ["Tarrasch rule", "Rooks belong behind passed pawns"], ["CCT", "Checks, Captures, Threats: look at these every move"], ["Outpost", "A square no enemy pawn can attack, great for a knight"], ["Stalemate", "No legal moves and not in check: a draw"]] },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-deck]");
    if (!b) return;
    const d = DECKS[b.dataset.deck];
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    const lib = "tropchess-" + b.dataset.deck;
    if (tc.decks.some((x) => x.lib === lib)) return TV.toast("That deck is already in TropCards");
    tc.decks.push({ id: uid(), name: d.name, icon: d.icon, lang: "", dir: "fb", newPerDay: 10, lib, cards: d.cards.map(([f, b2]) => ({ id: uid(), f, r: "", b: b2, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc);
    TV.toast(`Added ${d.cards.length} cards to TropCards`);
  });
  window.TropChess = { PUZ, fenMove, board, isLight };
  renderToc(); drawDrillBoard(); stats();
})();
