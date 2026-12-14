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
  window.TropChess = { board, isLight };
  renderToc(); drawDrillBoard(); stats();
})();
