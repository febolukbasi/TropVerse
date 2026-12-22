/* TropGames on your own: 2048, Snake, Minesweeper and Pairs. Sudoku has its own page. */
(() => {
  "use strict";
  const TG = window.TG, { esc, state, save, rnd, shuffle, sound, buzz, mmss } = TG, GROUP = "Puzzles and brain";
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const best = (k, unit) => (state.bests[k] ? state.bests[k] + unit : "");
  const bar = (items) => `<div class="sbar">${items.map(([t, v, id]) => `<div><span>${t}</span><b id="${id}">${v}</b></div>`).join("")}</div>`;

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- 2048, on boards from 4x4 to 8x8. 4x4 keeps the old names for its saved game and best score ---- */
  const SIZES = [4, 5, 6, 7, 8];
  TG.add({
    id: "2048", name: "2048", group: GROUP, n: 1, blurb: "Swipe and merge your way to 2048", icon: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor"/>',
    score: () => best("2048", ""),
    open(host, api) {
      const o = (state.opt.t2048 = state.opt.t2048 || {});
      let N, g, score, cells;
      const key = () => (N === 4 ? "2048" : "2048-" + N), G = () => (N === 4 ? "g2048" : "g2048_" + N), S = () => (N === 4 ? "s2048" : "s2048_" + N);
      const spawn = () => { const free = g.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (!free.length) return -1; const i = free[rnd(free.length)]; g[i] = Math.random() < 0.9 ? 2 : 4; return i; };
      const line = (i, dir) => Array.from({ length: N }, (_, k) => (dir === "left" ? i * N + k : dir === "right" ? i * N + N - 1 - k : dir === "up" ? k * N + i : (N - 1 - k) * N + i));
      const moves = () => g.some((v, i) => !v || (i % N < N - 1 && g[i + 1] === v) || g[i + N] === v);
      const keep = () => { state.saved[G()] = g; state.saved[S()] = score; save(); };
      const fresh = () => { g = Array(N * N).fill(0); score = 0; spawn(); spawn(); keep(); };
      const tile = (v) => { const d = String(v).length, f = (100 / N) * (d < 3 ? 0.44 : d === 3 ? 0.34 : d === 4 ? 0.27 : 0.22); return `<b class="v${Math.min(v, 4096)}" style="--f:${f.toFixed(2)}">${v}</b>`; };
      const paint = () => {
        const over = !moves();
        host.querySelector("#s").textContent = score; host.querySelector("#b").textContent = state.bests[key()] || 0;
        cells.forEach((c, i) => (c.innerHTML = g[i] ? tile(g[i]) : ""));
        host.querySelector("#end").innerHTML = over ? `<span class="turnline">No moves left</span>` : `<span class="tv-small">Swipe, or use the arrow keys.</span>`;
        host.querySelector("[data-new]").classList.toggle("tv-btn--primary", over);
      };
      const load = (n) => {
        N = n; g = state.saved[G()];
        if (!Array.isArray(g) || g.length !== N * N) fresh(); else { g = g.slice(); score = +state.saved[S()] || 0; if (!moves()) fresh(); }
        host.innerHTML = `<div class="tv-row mid">${TG.seg("size", SIZES.map((k) => [k, k + "×" + k]), N)}</div>${bar([["Score", 0, "s"], ["Best", 0, "b"]])}<div class="t2048" style="--n:${N}">${"<i></i>".repeat(N * N)}</div><p id="end" style="text-align:center"></p><div class="tv-row mid"><button class="tv-btn" type="button" data-new>New game</button></div>`;
        cells = [...host.querySelectorAll(".t2048 i")];
        TG.swipe(host.querySelector(".t2048"), move);
        on(host, "[data-v]", (b) => { if (+b.dataset.v === N) return; o.size = +b.dataset.v; load(o.size); });
        on(host, "[data-new]", () => { if (moves() && score > 200 && !confirm("Start again?")) return; fresh(); paint(); });
        paint();
      };
      // tiles slide from where they were; a merged tile pops once the two halves arrive
      const slide = (from, merged, born) => {
        if (calm() || !cells[0].animate) return;
        const T = 120, at = (i) => [cells[i].offsetLeft, cells[i].offsetTop];
        from.forEach((list, to) => {
          if (!list || (list.length === 1 && list[0][0] === to)) return;
          const end = cells[to].firstChild; if (end) end.animate([{ opacity: 0 }, { opacity: 0 }], { duration: T });
          list.forEach(([src, v]) => {
            const [x, y] = at(src), [a, b] = at(to), ghost = document.createElement("span"); ghost.innerHTML = tile(v); const el = ghost.firstChild; el.classList.add("ghost"); cells[to].appendChild(el);
            el.animate([{ transform: `translate(${x - a}px, ${y - b}px)` }, { transform: "none" }], { duration: T, easing: "ease-out", fill: "forwards" }).onfinish = () => el.remove();
          });
        });
        merged.forEach((i) => cells[i].firstChild.animate([{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }], { duration: 130, delay: T }));
        if (born >= 0) cells[born].firstChild.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 120, delay: T, fill: "backwards" });
      };
      const move = (dir) => {
        const next = Array(N * N).fill(0), from = [], merged = []; let changed = false, got = 0;
        for (let i = 0; i < N; i++) {
          const c = line(i, dir), v = c.filter((k) => g[k]);
          for (let k = 0, at = 0; k < v.length; k++, at++) {
            const to = c[at]; next[to] = g[v[k]]; from[to] = [[v[k], g[v[k]]]];
            if (k + 1 < v.length && g[v[k + 1]] === g[v[k]]) { next[to] *= 2; got += next[to]; merged.push(to); from[to].push([v[k + 1], g[v[k + 1]]]); k++; }
          }
        }
        changed = next.some((x, k) => x !== g[k]);
        if (!changed) return;
        g = next; score += got; if (got) sound("tick"); const born = spawn(); keep();
        if (score > (state.bests[key()] || 0)) { state.bests[key()] = score; save(); }
        if (!moves()) { TG.record("2048", "Played 2048", 0, { detail: `${N}×${N}, ${score} points` }); sound("no"); }
        paint(); slide(from, merged, born);
      };
      api.onKey((e) => { const d = TG.ARROW[e.key]; if (d) { e.preventDefault(); move(d); } });
      load(SIZES.includes(o.size) ? o.size : 4);
    }
  });

  /* ---- Snake ---- */
  TG.add({
    id: "snake", name: "Snake", group: GROUP, n: 1, blurb: "Eat, grow, don't bite yourself", icon: '<path d="M4 18h6a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8"/><circle cx="19" cy="6" r="2"/>',
    score: () => best("snake", ""),
    open(host, api) {
      const N = 17; let snake, was, ate, dir, queue, food, score, live = false, raf = 0, last = 0, acc = 0;
      host.innerHTML = `${bar([["Score", 0, "s"], ["Best", state.bests.snake || 0, "b"]])}<div class="paperless"><canvas class="snake" aria-label="Snake"></canvas><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Start</button></div><p class="tv-small" style="text-align:center">Swipe anywhere on the screen, or use the arrow keys.</p>`;
      const cv = host.querySelector("canvas"), ctx = cv.getContext("2d"), go = host.querySelector("[data-go]");
      const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const step = () => Math.max(75, 160 - score * 3);
      // f: how far the snake is on its way from the last square to this one
      const draw = (f = 1) => {
        const w = cv.clientWidth, d = Math.min(3, devicePixelRatio || 1), c = w / N; if (cv.width !== Math.round(w * d)) { cv.width = cv.height = Math.round(w * d); } ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, w);
        const mix = (a, b) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], px = (p) => [(p[0] + 0.5) * c, (p[1] + 0.5) * c];
        const dot = (p, color, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(...px(p), c * r, 0, 7); ctx.fill(); };
        dot(food, css("--tv-accent"), 0.38); if (ate && f < 0.8) dot(ate, css("--tv-accent"), 0.38);
        const n = snake.length, pts = n > 1 ? [mix(was[0], snake[0]), ...snake.slice(1), mix(was[Math.min(n - 1, was.length - 1)], snake[n - 1])] : [mix(was[0], snake[0])];
        ctx.strokeStyle = "#3bb273"; ctx.lineWidth = c - 3; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](...px(p))); ctx.stroke();
        dot(pts[0], "#2a9160", 0.42);
      };
      const place = () => { do food = [rnd(N), rnd(N)]; while (snake.some(([x, y]) => x === food[0] && y === food[1])); };
      const mark = () => { cv.dataset.dir = dir; cv.dataset.head = snake[0].join(); };
      const reset = () => { snake = [[8, 8], [7, 8], [6, 8]]; was = snake; ate = null; dir = "right"; queue = []; score = 0; place(); host.querySelector("#s").textContent = 0; mark(); };
      const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, BACK = { up: "down", down: "up", left: "right", right: "left" };
      const stop = () => { live = false; cancelAnimationFrame(raf); };
      const tick = () => {
        if (queue.length) dir = queue.shift();
        const head = [snake[0][0] + STEP[dir][0], snake[0][1] + STEP[dir][1]], eat = head[0] === food[0] && head[1] === food[1];
        const body = eat ? snake : snake.slice(0, -1);
        if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || body.some(([x, y]) => x === head[0] && y === head[1])) {
          stop(); draw(); sound("no"); buzz(100); const nb = TG.record("snake", "Played Snake", score, { detail: score + " eaten" }); host.querySelector("#b").textContent = state.bests.snake || 0; go.textContent = nb ? "New best! Again" : "Again"; go.hidden = false; return;
        }
        was = snake; snake = [head, ...body]; ate = null;
        if (eat) { ate = food; score++; host.querySelector("#s").textContent = score; sound("tick"); place(); }
        mark();
      };
      const frame = (t) => {
        if (!live) return;
        acc += Math.min(100, Math.max(0, t - last)); last = t; // time away from the page doesn't count
        while (live && acc >= step()) { acc -= step(); tick(); }
        if (!live) return;
        draw(calm() ? 1 : acc / step()); raf = requestAnimationFrame(frame);
      };
      const turn = (d) => { const prev = queue.length ? queue[queue.length - 1] : dir; if (live && d !== prev && d !== BACK[prev] && queue.length < 3) queue.push(d); };

      /* swipes count anywhere on the screen. The turn happens while the finger is still moving, and the next one is
         measured from there, so "down, then sideways" works without lifting. */
      let from = null, finger = null;
      const skip = (e) => e.target.closest && e.target.closest("button, a, input, label, .tv-bar, dialog");
      const drag = (x, y) => { const dx = x - from[0], dy = y - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return; turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"); from = [x, y]; };
      const events = {
        touchstart: (e) => { if (skip(e)) return; const t = e.changedTouches[0]; finger = t.identifier; from = [t.clientX, t.clientY]; },
        touchmove: (e) => { if (live && e.cancelable) e.preventDefault(); const t = [...e.changedTouches].find((x) => x.identifier === finger); if (t && from) drag(t.clientX, t.clientY); },
        mousedown: (e) => { if (!skip(e)) { finger = "mouse"; from = [e.clientX, e.clientY]; } },
        mousemove: (e) => { if (finger === "mouse" && from && e.buttons) drag(e.clientX, e.clientY); }
      };
      Object.entries(events).forEach(([k, f]) => document.addEventListener(k, f, { passive: false }));
      api.onLeave(() => { stop(); Object.entries(events).forEach(([k, f]) => document.removeEventListener(k, f, { passive: false })); });
      api.onKey((e) => { const d = TG.ARROW[e.key]; if (d) { e.preventDefault(); turn(d); } });
      go.addEventListener("click", () => { stop(); reset(); go.hidden = true; live = true; acc = 0; last = performance.now(); draw(0); raf = requestAnimationFrame(frame); });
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
