/* TropDaily: four puzzles that are made fresh each day. Same shape as the games in games.js.
   Every puzzle is built backwards from a solution (or checked by a solver), so it can always be done.
   node dev/tropgames/check-daily.cjs proves it for the coming years. */
(() => {
  "use strict";
  const { rng, int, shuffle } = window.TD, G = window.TD_GAMES;
  const toast = (t) => { document.querySelectorAll(".tv-toast").forEach((x) => x.remove()); window.TropVerse.toast(t); };
  const clock = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const timeScore = (t, free, per, hints) => Math.max(40, 100 - Math.ceil(Math.max(0, t - free) / per) - 10 * hints);
  const hints = (n) => (n ? " " + "💡".repeat(n) : "");
  const row = (inner) => `<div class="tv-row" style="justify-content:center">${inner}</div>`;
  const tools = (hint) => row(`${hint ? '<button class="tv-btn" type="button" id="hint">Hint (−10)</button>' : ""}<button class="tv-btn" type="button" id="clear">Start over</button><button class="tv-btn tv-btn--ghost" type="button" id="stop">Give up</button>`);
  function ticking(el, p, api) { // the clock runs while the page is in front of you
    const id = setInterval(() => { if (document.hidden) return; p.t++; const t = el.querySelector("#t"); if (t) t.textContent = clock(p.t); if (p.t % 10 === 0) api.save(); }, 1000);
    const stop = () => clearInterval(id); api.onLeave(() => { stop(); api.save(); }); return stop;
  }
  const arrows = (e, cells, i, w) => { const d = { ArrowUp: -w, ArrowDown: w, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); if (cells[i + d]) cells[i + d].focus(); };

  /* ==== Pipeworks: turn the pipes until water reaches every square ==== */
  const P = 6, DIRS = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]]; // bit, step right, step down
  const opp = (b) => (b > 2 ? b >> 2 : b << 2), turn = (m, n) => { for (let i = 0; i < n % 4; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
  const nextTo = (i, x, y) => { const c = (i % P) + x, r = Math.floor(i / P) + y; return c < 0 || c >= P || r < 0 || r >= P ? -1 : r * P + c; };
  function flow(masks) { // the squares the water reaches from the middle
    const start = 14, seen = new Set([start]), todo = [start];
    while (todo.length) { const i = todo.pop(); DIRS.forEach(([b, x, y]) => { const j = nextTo(i, x, y); if (j >= 0 && masks[i] & b && masks[j] & opp(b) && !seen.has(j)) { seen.add(j); todo.push(j); } }); }
    return seen;
  }
  const tight = (masks) => masks.every((m, i) => DIRS.every(([b, x, y]) => { if (!(m & b)) return true; const j = nextTo(i, x, y); return j >= 0 && !!(masks[j] & opp(b)); }));
  const watered = (masks) => tight(masks) && flow(masks).size === P * P;
  function pipesMake(day) {
    const r = rng("pipes" + day), sol = Array(P * P).fill(0), seen = new Set([int(r, 0, P * P - 1)]);
    while (seen.size < P * P) { // grow a tree one pipe at a time, never more than three ways out of a square
      const open = []; seen.forEach((i) => DIRS.forEach(([b, x, y]) => { const j = nextTo(i, x, y); if (j >= 0 && !seen.has(j) && [1, 2, 4, 8].filter((k) => sol[i] & k).length < 3) open.push([i, j, b]); }));
      const [i, j, b] = open[int(r, 0, open.length - 1)]; sol[i] |= b; sol[j] |= opp(b); seen.add(j);
    }
    let start; do start = sol.map((m) => turn(m, int(r, 0, 3))); while (watered(start));
    return { sol, start };
  }
  G.push({
    id: "pipes", name: "Pipeworks", group: "Puzzles", blurb: "Turn the pipes, water every square", more: ["tropsudoku", "More logic in Sudoku"],
    icon: '<path d="M3 8h6a3 3 0 0 1 3 3v2a3 3 0 0 0 3 3h6"/><path d="M5 5v6"/><path d="M19 13v6"/>',
    how: "Tap a square to turn its pipe. Join them all so the water from the middle reaches every square, with no open ends.",
    make: pipesMake,
    play(el, q, p, api) {
      p.r = p.r || Array(P * P).fill(0); p.t = p.t || 0; p.h = p.h || 0;
      const masks = () => (api.done ? q.sol : q.start.map((m, i) => turn(m, p.r[i])));
      const pipe = (m) => { const arm = { 1: "M20 20V0", 2: "M20 20H40", 4: "M20 20V40", 8: "M20 20H0" }, ends = [1, 2, 4, 8].filter((b) => m & b); return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${ends.map((b) => arm[b]).join("")}"/>${ends.length === 1 ? '<circle cx="20" cy="20" r="8"/>' : ""}</svg>`; };
      el.innerHTML = `<div class="g-count"><span id="t">${clock(p.t)}</span><span id="n"></span></div><div class="pipes">${q.start.map((_, i) => `<button type="button" data-i="${i}" ${i === 14 ? 'class="src"' : ""} ${api.done ? "disabled" : ""}></button>`).join("")}</div>${api.done ? "" : tools(true)}`;
      const btn = [...el.querySelectorAll("[data-i]")];
      const draw = () => { const m = masks(), wet = flow(m); btn.forEach((b, i) => { if (b.dataset.m !== String(m[i])) { b.innerHTML = pipe(m[i]); b.dataset.m = m[i]; } b.classList.toggle("wet", wet.has(i)); b.setAttribute("aria-label", `Row ${Math.floor(i / P) + 1}, column ${(i % P) + 1}, ${wet.has(i) ? "has water" : "dry"}`); }); el.querySelector("#n").textContent = `${wet.size} of ${P * P}`; };
      draw(); if (api.done) return;
      const stop = ticking(el, p, api);
      const check = () => { draw(); api.save(); if (watered(masks())) { stop(); api.finish(timeScore(p.t, 90, 6, p.h), `🚰 ${clock(p.t)}${hints(p.h)}`); } };
      const grid = el.querySelector(".pipes");
      grid.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i; p.r[i] = (p.r[i] + 1) % 4; check(); });
      grid.addEventListener("keydown", (e) => arrows(e, btn, +e.target.dataset.i, P));
      el.querySelector("#hint").addEventListener("click", () => { const i = masks().findIndex((m, k) => m !== q.sol[k]); if (i < 0) return; while (turn(q.start[i], p.r[i]) !== q.sol[i]) p.r[i] = (p.r[i] + 1) % 4; p.h++; btn[i].classList.add("told"); toast("One pipe set right"); check(); });
      el.querySelector("#clear").addEventListener("click", () => { p.r.fill(0); check(); });
      el.querySelector("#stop").addEventListener("click", () => { stop(); api.finish(0, "🏳️"); });
    }
  });

  /* ==== Pixel Clues: fill the squares the numbers ask for ==== */
  const S = 7;
  const runs = (line) => line.join("").split(/0+/).filter(Boolean).map((x) => x.length);
  const PATTERNS = Array.from({ length: 1 << S }, (_, n) => Array.from({ length: S }, (__, i) => (n >> i) & 1)), BY_CLUE = {};
  PATTERNS.forEach((l) => (BY_CLUE[runs(l)] = BY_CLUE[runs(l)] || []).push(l));
  const clues = (g) => ({ rows: Array.from({ length: S }, (_, r) => runs(g.slice(r * S, r * S + S))), cols: Array.from({ length: S }, (_, c) => runs(Array.from({ length: S }, (__, r) => g[r * S + c]))) });
  function deduce(rows, cols) { // what logic alone gives, one line at a time; -1 is still unknown
    const g = Array(S * S).fill(-1); let moved = true;
    const line = (at, clue) => { const fits = BY_CLUE[clue].filter((l) => at.every((i, k) => g[i] < 0 || g[i] === l[k])); at.forEach((i, k) => { if (g[i] < 0 && fits.every((l) => l[k] === fits[0][k])) { g[i] = fits[0][k]; moved = true; } }); };
    while (moved) { moved = false; for (let n = 0; n < S; n++) { line(Array.from({ length: S }, (_, k) => n * S + k), rows[n]); line(Array.from({ length: S }, (_, k) => k * S + n), cols[n]); } }
    return g;
  }
  function pixelMake(day) {
    const r = rng("pixel" + day);
    for (;;) {
      const half = Array.from({ length: S }, () => Array.from({ length: 4 }, () => (r() < 0.55 ? 1 : 0))), mirror = r() < 0.5; // half the days are left-right pictures
      const g = half.flatMap((h) => (mirror ? [...h, h[2], h[1], h[0]] : [...h, ...Array.from({ length: 3 }, () => (r() < 0.55 ? 1 : 0))])), c = clues(g);
      if (c.rows.some((x) => !x.length) || c.cols.some((x) => !x.length)) continue;
      if (deduce(c.rows, c.cols).every((v, i) => v === g[i])) return { g, rows: c.rows, cols: c.cols };
    }
  }
  G.push({
    id: "pixel", name: "Pixel Clues", group: "Puzzles", blurb: "Paint the picture from its numbers", more: ["tropsudoku", "More logic in Sudoku"],
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M7 7h4v4H7zM13 13h4v4h-4zM13 7h4v4h-4z" fill="currentColor" stroke="none"/>',
    how: "The numbers tell you the blocks of filled squares in each row and column, in order, with at least one gap between blocks. Tap once to fill, twice to cross out. No guessing is needed.",
    make: pixelMake,
    play(el, q, p, api) {
      p.c = p.c || Array(S * S).fill(0); p.t = p.t || 0; p.h = p.h || 0;
      const cells = () => (api.done ? q.g.map((v) => (v ? 1 : 0)) : p.c);
      el.innerHTML = `<div class="g-count"><span id="t">${clock(p.t)}</span><span></span></div><div class="pix"><span></span>${q.cols.map((c) => `<span class="top">${c.join("<br>")}</span>`).join("")}${q.rows.map((c, r) => `<span class="side">${c.join(" ")}</span>${Array.from({ length: S }, (_, k) => `<button type="button" data-i="${r * S + k}" ${api.done ? "disabled" : ""}></button>`).join("")}`).join("")}</div>${api.done ? "" : tools(true)}`;
      const btn = [...el.querySelectorAll("[data-i]")], tops = el.querySelectorAll(".top"), sides = el.querySelectorAll(".side");
      const draw = () => {
        const c = cells(), now = clues(c.map((v) => (v === 1 ? 1 : 0)));
        btn.forEach((b, i) => { b.className = c[i] === 1 ? "on" : c[i] === 2 ? "x" : ""; b.setAttribute("aria-label", `Row ${Math.floor(i / S) + 1}, column ${(i % S) + 1}, ${c[i] === 1 ? "filled" : c[i] === 2 ? "crossed out" : "empty"}`); });
        sides.forEach((x, i) => x.classList.toggle("ok", String(now.rows[i]) === String(q.rows[i]))); tops.forEach((x, i) => x.classList.toggle("ok", String(now.cols[i]) === String(q.cols[i])));
        return now.rows.every((x, i) => String(x) === String(q.rows[i])) && now.cols.every((x, i) => String(x) === String(q.cols[i]));
      };
      draw(); if (api.done) return;
      const stop = ticking(el, p, api);
      const check = () => { const done = draw(); api.save(); if (done) { stop(); api.finish(timeScore(p.t, 120, 8, p.h), `🖼️ ${clock(p.t)}${hints(p.h)}`); } };
      const grid = el.querySelector(".pix");
      grid.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i; p.c[i] = (p.c[i] + 1) % 3; check(); });
      grid.addEventListener("keydown", (e) => { if (e.target.dataset.i !== undefined) arrows(e, btn, +e.target.dataset.i, S); });
      el.querySelector("#hint").addEventListener("click", () => { let i = q.g.findIndex((v, k) => !v && p.c[k] === 1); if (i >= 0) { p.c[i] = 2; toast("That square should be empty"); } else { i = q.g.findIndex((v, k) => v && p.c[k] !== 1); if (i < 0) return; p.c[i] = 1; toast("One square filled in"); } p.h++; check(); });
      el.querySelector("#clear").addEventListener("click", () => { p.c.fill(0); check(); });
      el.querySelector("#stop").addEventListener("click", () => { stop(); api.finish(0, "🏳️"); });
    }
  });

  /* ==== Trail: one line through every square, meeting the numbers in order ==== */
  const T = 6, NUMS = 8;
  const around = (i) => [i % T ? i - 1 : -1, i % T < T - 1 ? i + 1 : -1, i - T, i + T < T * T ? i + T : -1].filter((j) => j >= 0);
  function trailMake(day) {
    const r = rng("trail" + day), path = [];
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) path.push(y * T + (y % 2 ? T - 1 - x : x));
    for (let k = 0; k < 3000; k++) { // "backbite": bend an end of the line onto a neighbour, over and over
      if (r() < 0.5) path.reverse();
      const n = around(path[0]), j = path.indexOf(n[int(r, 0, n.length - 1)]);
      if (j > 1) path.splice(0, j, ...path.slice(0, j).reverse());
    }
    const at = {}; for (let k = 0; k < NUMS; k++) at[path[Math.round((k * (T * T - 1)) / (NUMS - 1))]] = k + 1;
    return { path, at };
  }
  // how far a drawn line is correct: neighbours, no square twice, numbers in order
  function trailOk(q, line) { let next = 1; const seen = new Set(); return line.every((i, k) => { if (seen.has(i) || (k && !around(line[k - 1]).includes(i))) return false; seen.add(i); const n = q.at[i]; if (n) { if (n !== next) return false; next++; } return true; }); }
  G.push({
    id: "trail", name: "Trail", group: "Puzzles", blurb: "One line through every square", more: ["tropsudoku", "More logic in Sudoku"],
    icon: '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h9"/>',
    how: "Start at 1 and draw one line that visits every square once, meeting the numbers in order and ending on the last one. Tap the next square or drag. Tap an earlier square to go back.",
    make: trailMake,
    play(el, q, p, api) {
      const first = +Object.keys(q.at).find((i) => q.at[i] === 1);
      p.l = p.l && p.l.length ? p.l : [first]; p.t = p.t || 0; p.h = p.h || 0;
      const line = () => (api.done ? (p.l.length === T * T ? p.l : q.path) : p.l);
      el.innerHTML = `<div class="g-count"><span id="t">${clock(p.t)}</span><span id="n"></span></div><div class="trail"><svg viewBox="0 0 ${T} ${T}" aria-hidden="true"><path/></svg>${Array.from({ length: T * T }, (_, i) => `<button type="button" data-i="${i}" ${api.done ? "disabled" : ""}>${q.at[i] ? `<b>${q.at[i]}</b>` : ""}</button>`).join("")}</div>${api.done ? "" : tools(true)}`;
      const btn = [...el.querySelectorAll("[data-i]")], path = el.querySelector(".trail path");
      const draw = () => {
        const l = line(), on = new Set(l);
        path.setAttribute("d", l.map((i, k) => `${k ? "L" : "M"}${(i % T) + 0.5} ${Math.floor(i / T) + 0.5}`).join("") + (l.length === 1 ? "h0" : ""));
        btn.forEach((b, i) => { b.classList.toggle("on", on.has(i)); b.classList.toggle("head", i === l[l.length - 1]); b.setAttribute("aria-label", `Row ${Math.floor(i / T) + 1}, column ${(i % T) + 1}${q.at[i] ? ", number " + q.at[i] : ""}${on.has(i) ? ", on the line" : ""}`); });
        el.querySelector("#n").textContent = `${l.length} of ${T * T}`;
      };
      draw(); if (api.done) return;
      const stop = ticking(el, p, api);
      const check = () => { draw(); api.save(); if (p.l.length === T * T && trailOk(q, p.l)) { stop(); api.finish(timeScore(p.t, 90, 6, p.h), `〰️ ${clock(p.t)}${hints(p.h)}`); } };
      const go = (i, back) => {
        const k = p.l.indexOf(i);
        if (k >= 0) { if (k === p.l.length - 1 || (!back && k !== p.l.length - 2)) return false; p.l.length = k + 1; }
        else if (trailOk(q, [...p.l, i])) p.l.push(i);
        else return false;
        check(); return true;
      };
      const grid = el.querySelector(".trail"); let drawing = false;
      const under = (e) => { const r = grid.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * T, y = ((e.clientY - r.top) / r.height) * T; return x >= 0 && x < T && y >= 0 && y < T && Math.hypot((x % 1) - 0.5, (y % 1) - 0.5) < 0.46 ? Math.floor(y) * T + Math.floor(x) : -1; };
      grid.addEventListener("pointerdown", (e) => { e.preventDefault(); drawing = true; try { grid.setPointerCapture(e.pointerId); } catch (x) {} const i = under(e); if (i >= 0 && !go(i, true) && i !== p.l[p.l.length - 1]) { const n = q.at[i]; toast(n ? `${n} comes later` : "Carry on from the end of your line"); } });
      grid.addEventListener("pointermove", (e) => { if (!drawing) return; const i = under(e); if (i >= 0) go(i, false); });
      ["pointerup", "pointercancel"].forEach((k) => grid.addEventListener(k, () => (drawing = false)));
      grid.addEventListener("click", (e) => { if (e.detail) return; const b = e.target.closest("[data-i]"); if (b) go(+b.dataset.i, true); }); // keyboard
      grid.addEventListener("keydown", (e) => arrows(e, btn, +e.target.dataset.i, T));
      el.querySelector("#hint").addEventListener("click", () => { let k = 0; while (k < p.l.length && p.l[k] === q.path[k]) k++; p.l = q.path.slice(0, Math.min(T * T - 1, k + 4)); p.h++; toast("A few steps in the right direction"); check(); });
      el.querySelector("#clear").addEventListener("click", () => { p.l = [first]; check(); });
      el.querySelector("#stop").addEventListener("click", () => { stop(); p.l = [first]; api.finish(0, "🏳️"); });
    }
  });

  /* ==== Codebreaker: find the four hidden colours ==== */
  const PEGS = ["🔴", "🟠", "🟡", "🟢", "🔵", "🟣"], PEG_NAMES = ["red", "orange", "yellow", "green", "blue", "purple"], TRIES = 8;
  function mark(code, guess) { // [right colour in the right place, right colour in the wrong place]
    const here = code.filter((c, i) => c === guess[i]).length; let both = 0;
    for (let c = 0; c < PEGS.length; c++) both += Math.min(code.filter((x) => x === c).length, guess.filter((x) => x === c).length);
    return [here, both - here];
  }
  const codeMake = (day) => { const r = rng("code" + day); return { c: Array.from({ length: 4 }, () => int(r, 0, 5)) }; };
  G.push({
    id: "code", name: "Codebreaker", group: "Puzzles", blurb: "Crack four hidden colours", more: ["tropsecret", "Real codes in TropSecret"],
    icon: '<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="7.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="16.500" cy="12" r="1.3"/>',
    how: "Find the four colours and their order in eight tries. Colours can repeat. After each try, a green dot means a right colour in the right place and a yellow dot means a right colour in the wrong place.",
    make: codeMake,
    play(el, q, p, api) {
      p.g = p.g || []; let now = [];
      const draw = () => {
        const rows = p.g.map((g) => { const [a, b] = mark(q.c, g); return `<li><span class="pegs">${g.map((c) => `<i class="peg" style="--p:${c}" role="img" aria-label="${PEG_NAMES[c]}"></i>`).join("")}</span><span class="keys" role="img" aria-label="${a} in the right place, ${b} in the wrong place">${"<i class='k a'></i>".repeat(a)}${"<i class='k b'></i>".repeat(b)}${"<i class='k'></i>".repeat(4 - a - b)}</span></li>`; }).join("");
        el.innerHTML = `<ol class="code">${rows}</ol>${api.done ? `<p class="g-q" style="text-align:center">The code</p><div class="pegs mid">${q.c.map((c) => `<i class="peg" style="--p:${c}" role="img" aria-label="${PEG_NAMES[c]}"></i>`).join("")}</div>` : `<p class="g-count"><span>Try ${p.g.length + 1} of ${TRIES}</span><span></span></p><div class="pegs mid">${[0, 1, 2, 3].map((i) => `<button type="button" class="peg ${now[i] === undefined ? "none" : ""}" data-s="${i}" style="--p:${now[i]}" aria-label="Place ${i + 1}: ${now[i] === undefined ? "empty" : PEG_NAMES[now[i]] + ", tap to remove"}"></button>`).join("")}</div><div class="pegs mid pick">${PEGS.map((_, c) => `<button type="button" class="peg" data-c="${c}" style="--p:${c}" aria-label="${PEG_NAMES[c]}"></button>`).join("")}</div>${row(`<button class="tv-btn tv-btn--primary" type="button" id="ok" ${now.filter((x) => x !== undefined).length === 4 ? "" : "disabled"}>Try this code</button><button class="tv-btn tv-btn--ghost" type="button" id="stop">Give up</button>`)}`}`;
      };
      const result = () => p.g.map((g) => { const [a, b] = mark(q.c, g); return "🟢".repeat(a) + "🟡".repeat(b) || "➖"; }).join("\n");
      draw(); if (api.done) return;
      el.onclick = (e) => {
        const c = e.target.closest("[data-c]"), s = e.target.closest("[data-s]");
        if (c) { const i = [0, 1, 2, 3].find((k) => now[k] === undefined); if (i !== undefined) now[i] = +c.dataset.c; return draw(); }
        if (s) { delete now[+s.dataset.s]; return draw(); }
        if (e.target.closest("#stop")) { el.onclick = null; return api.finish(0, "🏳️"); }
        if (!e.target.closest("#ok")) return;
        p.g.push([0, 1, 2, 3].map((k) => now[k])); now = []; api.save();
        const hit = mark(q.c, p.g[p.g.length - 1])[0] === 4, n = p.g.length;
        if (hit || n >= TRIES) { el.onclick = null; return api.finish(hit ? [100, 100, 95, 90, 80, 70, 60, 50][n - 1] : 0, result()); }
        draw();
      };
      api.onLeave(() => { el.onclick = null; });
    }
  });

  window.TD_PUZZLES = { pipesMake, watered, turn, pixelMake, deduce, trailMake, trailOk, codeMake, mark };
})();
