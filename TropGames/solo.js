/* TropGames on your own: 2048, Snake, Minesweeper and Pairs. Sudoku has its own page. */
(() => {
  "use strict";
  const TG = window.TG, { esc, state, save, rnd, shuffle, sound, buzz, mmss } = TG, GROUP = "Puzzles and brain";
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const best = (k, unit) => (state.bests[k] ? state.bests[k] + unit : "");
  const bar = (items) => `<div class="sbar">${items.map(([t, v, id]) => `<div><span>${t}</span><b id="${id}">${v}</b></div>`).join("")}</div>`;

  /* ---- 2048 ---- */
  TG.add({
    id: "2048", name: "2048", group: GROUP, n: 1, blurb: "Swipe and merge your way to 2048", icon: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/>',
    score: () => best("2048", ""),
    open(host, api) {
      let g = state.saved.g2048, score;
      const spawn = () => { const free = g.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (free.length) g[free[rnd(free.length)]] = Math.random() < 0.9 ? 2 : 4; };
      const line = (i, dir) => [0, 1, 2, 3].map((k) => (dir === "left" ? i * 4 + k : dir === "right" ? i * 4 + 3 - k : dir === "up" ? k * 4 + i : (3 - k) * 4 + i));
      const moves = (grid) => ["left", "right", "up", "down"].some((d) => [0, 1, 2, 3].some((i) => { const v = line(i, d).map((c) => grid[c]); return v.some((x, k) => k && x && (!v[k - 1] || v[k - 1] === x)); }));
      const fresh = () => { g = Array(16).fill(0); score = 0; spawn(); spawn(); keep(); };
      const keep = () => { state.saved.g2048 = g; state.saved.s2048 = score; save(); };
      if (!Array.isArray(g) || g.length !== 16 || !moves(g)) fresh(); else score = +state.saved.s2048 || 0;
      const draw = () => {
        const over = !moves(g);
        host.innerHTML = `${bar([["Score", score, "s"], ["Best", state.bests["2048"] || 0, "b"]])}<div class="t2048">${g.map((v) => `<i class="v${Math.min(v, 4096)}">${v || ""}</i>`).join("")}</div>${over ? `<p class="turnline">No moves left</p>` : `<p class="tv-small" style="text-align:center">Swipe, or use the arrow keys.</p>`}<div class="tv-row mid"><button class="tv-btn${over ? " tv-btn--primary" : ""}" type="button" data-new>New game</button></div>`;
        TG.swipe(host.querySelector(".t2048"), move);
        on(host, "[data-new]", () => { if (moves(g) && score > 200 && !confirm("Start again?")) return; fresh(); draw(); });
      };
      const move = (dir) => {
        let changed = false, got = 0;
        for (let i = 0; i < 4; i++) {
          const cells = line(i, dir), v = cells.map((c) => g[c]).filter(Boolean), out = [];
          for (let k = 0; k < v.length; k++) { if (v[k] === v[k + 1]) { out.push(v[k] * 2); got += v[k] * 2; k++; } else out.push(v[k]); }
          cells.forEach((c, k) => { if (g[c] !== (out[k] || 0)) { g[c] = out[k] || 0; changed = true; } });
        }
        if (!changed) return;
        score += got; if (got) sound("tick"); spawn(); keep();
        if (score > (state.bests["2048"] || 0)) { state.bests["2048"] = score; save(); }
        if (!moves(g)) { TG.record("2048", "Played 2048", 0, { detail: score + " points" }); sound("no"); }
        draw();
      };
      api.onKey((e) => { const d = TG.ARROW[e.key]; if (d) { e.preventDefault(); move(d); } });
      draw();
    }
  });

  /* ---- Snake ---- */
  TG.add({
    id: "snake", name: "Snake", group: GROUP, n: 1, blurb: "Eat, grow, don't bite yourself", icon: '<path d="M4 18h6a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8"/><circle cx="19" cy="6" r="2"/>',
    score: () => best("snake", ""),
    open(host, api) {
      const N = 17; let snake, dir, queue, food, timer = 0, score, live = false;
      api.onLeave(() => clearInterval(timer));
      host.innerHTML = `${bar([["Score", 0, "s"], ["Best", state.bests.snake || 0, "b"]])}<div class="paperless"><canvas class="snake" aria-label="Snake"></canvas><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Start</button></div><p class="tv-small" style="text-align:center">Swipe on the board, or use the arrow keys.</p>`;
      const cv = host.querySelector("canvas"), ctx = cv.getContext("2d"), go = host.querySelector("[data-go]");
      const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const draw = () => {
        const w = cv.clientWidth, d = Math.min(3, devicePixelRatio || 1), c = w / N; if (cv.width !== Math.round(w * d)) { cv.width = cv.height = Math.round(w * d); } ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, w);
        ctx.fillStyle = "#3bb273"; snake.forEach(([x, y], i) => { ctx.globalAlpha = i ? Math.max(0.55, 1 - i / 60) : 1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x * c + 1, y * c + 1, c - 2, c - 2, c * 0.3) : ctx.rect(x * c + 1, y * c + 1, c - 2, c - 2); ctx.fill(); }); ctx.globalAlpha = 1;
        ctx.fillStyle = css("--tv-accent"); ctx.beginPath(); ctx.arc((food[0] + 0.5) * c, (food[1] + 0.5) * c, c * 0.38, 0, 7); ctx.fill();
      };
      const place = () => { do food = [rnd(N), rnd(N)]; while (snake.some(([x, y]) => x === food[0] && y === food[1])); };
      const reset = () => { snake = [[8, 8], [7, 8], [6, 8]]; dir = "right"; queue = []; score = 0; place(); host.querySelector("#s").textContent = 0; };
      const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, BACK = { up: "down", down: "up", left: "right", right: "left" };
      const tick = () => {
        if (queue.length) dir = queue.shift();
        const head = [snake[0][0] + STEP[dir][0], snake[0][1] + STEP[dir][1]], eat = head[0] === food[0] && head[1] === food[1];
        const body = eat ? snake : snake.slice(0, -1);
        if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || body.some(([x, y]) => x === head[0] && y === head[1])) {
          clearInterval(timer); live = false; sound("no"); buzz(100); const nb = TG.record("snake", "Played Snake", score, { detail: score + " eaten" }); host.querySelector("#b").textContent = state.bests.snake || 0; go.textContent = nb ? "New best! Again" : "Again"; go.hidden = false; return;
        }
        snake = [head, ...body];
        if (eat) { score++; host.querySelector("#s").textContent = score; sound("tick"); place(); run(); }
        draw();
      };
      const run = () => { clearInterval(timer); timer = setInterval(tick, Math.max(75, 160 - score * 3)); };
      const turn = (d) => { const last = queue.length ? queue[queue.length - 1] : dir; if (live && d !== last && d !== BACK[last] && queue.length < 3) queue.push(d); };
      const wrap = host.querySelector(".paperless"); wrap.dataset.chain = "1"; TG.swipe(wrap, turn);
      api.onKey((e) => { const d = TG.ARROW[e.key]; if (d) { e.preventDefault(); turn(d); } });
      go.addEventListener("click", () => { reset(); go.hidden = true; live = true; draw(); run(); });
      document.addEventListener("visibilitychange", function hide() { if (!cv.isConnected) return document.removeEventListener("visibilitychange", hide); if (!live) return; if (document.hidden) clearInterval(timer); else run(); });
      reset(); draw();
    }
  });

  /* ---- Minesweeper ---- */
  const LEVELS = { easy: ["Easy", 8, 8, 9], mid: ["Medium", 9, 12, 20], hard: ["Hard", 10, 15, 32] };
  TG.add({
    id: "mines", name: "Minesweeper", group: GROUP, n: 1, blurb: "Read the numbers, dodge the mines", icon: '<circle cx="12" cy="13" r="6"/><path d="M12 3v4M12 19v2M3 13h3M18 13h3M6 7l1.500 1.500M18 7l-1.500 1.500"/>',
    open(host, api) {
      const o = (state.opt.mines = state.opt.mines || {}); o.level = Object.hasOwn(LEVELS, o.level) ? o.level : "easy";
      let timer = 0; api.onLeave(() => clearInterval(timer));
      const start = () => {
        clearInterval(timer);
        const [, W, H, M] = LEVELS[o.level], N = W * H, mine = Array(N).fill(false), open = new Set(), flags = new Set(); let t0 = 0, over = "", flagging = false;
        const near = (i) => { const x = i % W, y = Math.floor(i / W), out = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) out.push((y + dy) * W + x + dx); return out; };
        const count = (i) => near(i).filter((k) => mine[k]).length;
        host.innerHTML = `<div class="tv-row mid">${TG.seg("l", Object.entries(LEVELS).map(([k, v]) => [k, v[0]]), o.level)}</div>${bar([["Mines left", M, "m"], ["Time", "0:00", "t"], ["Best", state.bests["mines-" + o.level] ? mmss(state.bests["mines-" + o.level]) : "–", "b"]])}<div class="mines" style="grid-template-columns:repeat(${W},minmax(0,1fr))">${Array.from({ length: N }, (_, i) => `<button type="button" data-i="${i}" aria-label="Square"></button>`).join("")}</div><p class="turnline" id="end"></p><div class="tv-row mid"><button class="tv-btn" type="button" data-flag aria-pressed="false">🚩 Flag mode</button><button class="tv-btn" type="button" data-new>New game</button></div>`;
        const cells = [...host.querySelectorAll("[data-i]")];
        const paint = () => { cells.forEach((b, i) => { const o2 = open.has(i), boom = over === "lost" && mine[i]; b.className = o2 ? "open n" + count(i) : boom ? "boom" : ""; b.textContent = boom ? "✹" : o2 ? count(i) || "" : flags.has(i) ? "🚩" : ""; }); host.querySelector("#m").textContent = M - flags.size; };
        const flag = (i) => { if (over || open.has(i)) return; flags.has(i) ? flags.delete(i) : flags.add(i); buzz(20); paint(); };
        const reveal = (i) => {
          if (over || flags.has(i)) return;
          if (!t0) { const safe = new Set([i, ...near(i)]); shuffle([...Array(N).keys()].filter((k) => !safe.has(k))).slice(0, M).forEach((k) => (mine[k] = true)); t0 = Date.now(); timer = setInterval(() => { host.querySelector("#t").textContent = mmss((Date.now() - t0) / 1000); }, 500); }
          let todo = [i];
          if (open.has(i)) { if (near(i).filter((k) => flags.has(k)).length !== count(i)) return; todo = near(i).filter((k) => !flags.has(k)); } // tap a number with all its flags placed
          while (todo.length) { const k = todo.pop(); if (open.has(k) || flags.has(k)) continue; if (mine[k]) { over = "lost"; break; } open.add(k); if (!count(k)) todo.push(...near(k)); }
          if (!over && open.size === N - M) over = "won";
          if (over) {
            clearInterval(timer); const secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
            if (over === "won") { const nb = TG.record("mines", "Cleared Minesweeper", secs, { key: "mines-" + o.level, low: true, detail: LEVELS[o.level][0] + " in " + mmss(secs) }); sound("win"); host.querySelector("#end").textContent = `Cleared in ${mmss(secs)}${nb ? ", a new best!" : ""}`; }
            else { sound("boom"); buzz(150); host.querySelector("#end").textContent = "Boom! That was a mine."; }
          } else sound("tick");
          paint();
        };
        cells.forEach((b, i) => {
          let hold = 0, held = false;
          b.addEventListener("pointerdown", (e) => { held = false; if (e.button === 0) hold = setTimeout(() => { held = true; flag(i); }, 400); });
          ["pointerup", "pointerleave", "pointercancel"].forEach((t) => b.addEventListener(t, () => clearTimeout(hold)));
          b.addEventListener("contextmenu", (e) => { e.preventDefault(); clearTimeout(hold); if (!held) flag(i); });
          b.addEventListener("click", () => { if (held) { held = false; return; } flagging && !open.has(i) ? flag(i) : reveal(i); });
        });
        on(host, "[data-flag]", (b) => { flagging = !flagging; b.setAttribute("aria-pressed", flagging); b.classList.toggle("tv-btn--primary", flagging); });
        on(host, "[data-new]", start); on(host, "[data-v]", (b) => { o.level = b.dataset.v; save(); start(); });
      };
      start();
    }
  });

  /* ---- Pairs ---- */
  const PICS = "🌴 🚀 🐙 🍕 🎸 🌋 🦊 🍉 ⛵ 🎈 🐝 🌙 🍩 🦜 🏰 ⚽".split(" ");
  TG.add({
    id: "pairs", name: "Pairs", group: GROUP, n: 1, blurb: "Flip cards, find the matching two", icon: '<rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/><path d="M7 10v4M17 10v4"/>',
    score: () => best("pairs", " moves"),
    open(host, api) {
      let wait = 0; api.onLeave(() => clearTimeout(wait));
      const start = () => {
        clearTimeout(wait);
        const pics = shuffle(PICS).slice(0, 10), cards = shuffle([...pics, ...pics]), found = new Set(); let up = [], moves = 0;
        host.innerHTML = `${bar([["Moves", 0, "m"], ["Pairs", "0 of 10", "p"], ["Best", state.bests.pairs || "–", "b"]])}<div class="pairs">${cards.map((_, i) => `<button type="button" data-i="${i}" aria-label="Card ${i + 1}"></button>`).join("")}</div><p class="turnline" id="end"></p><div class="tv-row mid"><button class="tv-btn" type="button" data-new>New game</button></div>`;
        const cells = [...host.querySelectorAll("[data-i]")];
        const paint = () => cells.forEach((b, i) => { const show = found.has(i) || up.includes(i); b.textContent = show ? cards[i] : ""; b.className = found.has(i) ? "done" : show ? "up" : ""; });
        on(host, "[data-i]", (b) => {
          const i = +b.dataset.i; if (found.has(i) || up.includes(i)) return;
          if (up.length === 2) { clearTimeout(wait); up = []; }
          up.push(i); sound("tick");
          if (up.length === 2) {
            moves++; host.querySelector("#m").textContent = moves;
            if (cards[up[0]] === cards[up[1]]) { up.forEach((k) => found.add(k)); up = []; sound("ok"); host.querySelector("#p").textContent = found.size / 2 + " of 10"; }
            else wait = setTimeout(() => { up = []; paint(); }, 900);
            if (found.size === cards.length) { const nb = TG.record("pairs", "Finished Pairs", moves, { low: true, detail: moves + " moves" }); sound("win"); host.querySelector("#end").textContent = `All found in ${moves} moves${nb ? ", a new best!" : ""}`; }
          }
          paint();
        });
        on(host, "[data-new]", start);
      };
      start();
    }
  });
})();
