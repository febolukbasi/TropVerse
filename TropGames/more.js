/* TropGames: Reversi, Hangman and the Slide Puzzle. */
(() => {
  "use strict";
  const TG = window.TG, { esc, state, save, pick, shuffle, sound, buzz } = TG;
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const again = (label) => `<div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-again>${label}</button></div>`;

  /* ---- Reversi ---- */
  const R = 8, AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const takes = (g, i, me) => { // the discs that turn over if `me` plays square i
    if (g[i] >= 0) return [];
    const out = [];
    for (const [dx, dy] of AROUND) { const run = []; let x = (i % R) + dx, y = Math.floor(i / R) + dy; while (x >= 0 && x < R && y >= 0 && y < R && g[y * R + x] === 1 - me) { run.push(y * R + x); x += dx; y += dy; } if (run.length && x >= 0 && x < R && y >= 0 && y < R && g[y * R + x] === me) out.push(...run); }
    return out;
  };
  const moves = (g, me) => g.map((_, i) => i).filter((i) => takes(g, i, me).length);
  const CORNER = [90, -20, 10, 5, -20, -40, -2, -2, 10, -2, 3, 2, 5, -2, 2, 1]; // how good each square of one quarter is
  const worth = (i) => { const x = i % R, y = Math.floor(i / R); return CORNER[Math.min(y, 7 - y) * 4 + Math.min(x, 7 - x)]; };
  const think = (g, me) => { // the computer weighs the square, what it turns over and what it leaves you
    const rate = (i) => { const after = g.slice(), t = takes(g, i, me); [i, ...t].forEach((k) => (after[k] = me)); const theirs = moves(after, 1 - me); return worth(i) + t.length - 4 * theirs.length - (theirs.some((k) => worth(k) === 90) ? 50 : 0) + Math.random(); };
    return moves(g, me).map((i) => [rate(i), i]).sort((a, b) => b[0] - a[0])[0][1];
  };
  TG.add({
    id: "reversi", name: "Reversi", group: "For two", n: 2, solo: true, blurb: "Trap their discs and flip them", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
    open(host, api) {
      const o = (state.opt.reversi = state.opt.reversi || {}); o.vs = o.vs === "2" ? "2" : "cpu";
      let wait = 0; api.onLeave(() => clearTimeout(wait));
      const start = () => {
        clearTimeout(wait);
        const N = o.vs === "cpu" ? [state.players[0] || "You", "Computer"] : [state.players[0] || "Player 1", state.players[1] || "Player 2"];
        const g = Array(R * R).fill(-1); g[27] = g[36] = 1; g[28] = g[35] = 0; let turn = 0, over = false, last = -1, note = "";
        const count = (p) => g.filter((x) => x === p).length;
        const draw = () => {
          const ok = over || (o.vs === "cpu" && turn === 1) ? [] : moves(g, turn), a = count(0), b = count(1);
          const text = over ? (a === b ? "It's a draw" : `<span translate="no">${esc(N[a > b ? 0 : 1])}</span> <span>wins!</span>`) : `<span translate="no">${esc(N[turn])}</span> <span>to move</span>`;
          host.innerHTML = `<div class="tv-row mid">${TG.seg("vs", [["cpu", "Vs computer"], ["2", "Two players"]], o.vs)}</div><p class="tally" translate="no"><span class="p0">${esc(N[0])} ${a}</span> · <span class="p1">${b} ${esc(N[1])}</span></p><p class="turnline p${turn}" role="status">${text}</p>${note ? `<p class="tv-small" style="text-align:center">${note}</p>` : ""}<div class="rev">${g.map((v, i) => `<button type="button" data-i="${i}" class="${ok.includes(i) ? "can" : ""} ${i === last ? "last" : ""}" aria-label="Row ${Math.floor(i / R) + 1}, column ${(i % R) + 1}${v < 0 ? "" : v ? ", second player" : ", first player"}">${v < 0 ? "" : `<i class="d${v}"></i>`}</button>`).join("")}</div>${over ? again("Play again") : ""}`;
          on(host, "[data-i]", (el) => { const i = +el.dataset.i; if (ok.includes(i)) play(i); });
          on(host, "[data-again]", start);
          on(host, "[data-v]", (el) => { if (el.dataset.v === o.vs) return; if (last >= 0 && !over && !confirm("Start a new game?")) return; o.vs = el.dataset.v; save(); start(); });
        };
        const play = (i) => {
          const t = takes(g, i, turn); if (!t.length) return; [i, ...t].forEach((k) => (g[k] = turn)); last = i; note = ""; sound("tick");
          if (moves(g, 1 - turn).length) turn = 1 - turn;
          else if (moves(g, turn).length) note = "No move for the other side, so it's the same turn again.";
          else { over = true; const a = count(0), b = count(1); TG.record("reversi", "Played Reversi", 0, { detail: `${a} - ${b}` }); sound(a > b || o.vs === "2" ? "win" : "no"); }
          draw(); queue();
        };
        const queue = () => { clearTimeout(wait); if (!over && o.vs === "cpu" && turn === 1) wait = setTimeout(() => play(think(g, 1)), 650); };
        draw();
      };
      start();
    }
  });

  /* ---- Hangman ---- */
  const WORDS = {
    Animals: "ELEPHANT GIRAFFE PENGUIN DOLPHIN CROCODILE KANGAROO BUTTERFLY SQUIRREL OCTOPUS LEOPARD HEDGEHOG FLAMINGO CHEETAH GORILLA HAMSTER PANTHER PEACOCK RACCOON SCORPION TORTOISE WALRUS BUFFALO JELLYFISH LOBSTER OSTRICH PLATYPUS",
    Food: "AVOCADO PANCAKE SPAGHETTI BROCCOLI CHOCOLATE PINEAPPLE SANDWICH MUSHROOM CINNAMON BLUEBERRY CUCUMBER DUMPLING LASAGNE PRETZEL WAFFLE YOGHURT APRICOT CABBAGE COCONUT MUSTARD NOODLES PAPRIKA PUMPKIN RADISH SAUSAGE",
    Countries: "PORTUGAL MOROCCO THAILAND ARGENTINA CAMBODIA DENMARK ETHIOPIA ICELAND JAMAICA MONGOLIA NORWAY PAKISTAN ROMANIA TANZANIA URUGUAY VIETNAM BELGIUM COLOMBIA ECUADOR FINLAND HUNGARY LEBANON MALAYSIA PARAGUAY SLOVENIA",
    "At home": "BLANKET CUPBOARD CURTAIN KETTLE MIRROR PILLOW SHOWER TOASTER WARDROBE BOOKSHELF CANDLE CHIMNEY DOORBELL FREEZER LADDER MATTRESS SAUCEPAN SCISSORS STAIRCASE TEAPOT UMBRELLA VACUUM WINDOW ARMCHAIR BATHTUB",
    "Sport and hobbies": "ARCHERY BADMINTON CYCLING FENCING GARDENING GYMNASTICS KNITTING PAINTING SKIING SURFING SWIMMING CAMPING CLIMBING BOWLING DANCING FISHING HOCKEY KARATE POTTERY ROWING SAILING SKATING VOLLEYBALL BASEBALL JUGGLING"
  };
  const ART = ["M10 95h60", "M25 95V10", "M25 10h40", "M65 10v15", "M65 25a9 9 0 1 0 .1 0", "M65 43v25", "M65 50l-12 12", "M65 50l12 12", "M65 68l-10 16", "M65 68l10 16"], LIVES = 6; // the frame is free, the figure is the six lives
  TG.add({
    id: "hang", name: "Hangman", group: "For two", n: 2, solo: true, blurb: "Guess the word letter by letter", icon: '<path d="M4 21h9M7 21V3h9v3"/><circle cx="16" cy="8.500" r="2.200"/><path d="M16 11v5M13.500 13h5M16 16l-2 3M16 16l2 3"/>',
    open(host, api) {
      let word = "", hint = "", used = new Set(), mine = false, streak = 0;
      const miss = () => [...used].filter((c) => !word.includes(c)).length;
      const lost = () => miss() >= LIVES, won = () => [...word].every((c) => used.has(c));
      const fresh = () => { mine = false; hint = pick(Object.keys(WORDS)); const list = WORDS[hint].split(" "), seen = state.opt.hang || []; word = pick(list.filter((w) => !seen.includes(w))) || pick(list); state.opt.hang = [...seen, word].slice(-60); save(); used = new Set(); draw(); };
      const own = () => {
        word = ""; host.innerHTML = `<p class="g-how">Type a word for your friend to guess, then pass the phone.</p><form id="f"><input class="tv-input" type="password" id="w" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Secret word"><div class="tv-row mid" style="margin-top:10px"><button class="tv-btn tv-btn--primary" type="submit">Hide it and pass the phone</button><button class="tv-btn tv-btn--ghost" type="button" data-random>Use a random word</button></div></form>`;
        on(host, "[data-random]", fresh);
        host.querySelector("#f").addEventListener("submit", (e) => { e.preventDefault(); const w = host.querySelector("#w").value.trim().toUpperCase(); if (!/^[A-Z]{3,16}$/.test(w)) return window.TropVerse.toast("Use 3 to 16 letters, A to Z"); word = w; hint = ""; mine = true; used = new Set(); draw(); });
      };
      const guess = (c) => {
        if (!word || used.has(c) || won() || lost()) return; used.add(c);
        if (word.includes(c)) sound("tick"); else { sound("no"); buzz(60); }
        if (won() || lost()) { if (!mine) streak = won() ? streak + 1 : 0; TG.record("hang", "Played Hangman", mine ? 0 : streak, { key: "hang", detail: won() ? "Word found" : "Word missed" }); if (won()) sound("win"); }
        draw();
      };
      const draw = () => {
        const end = won() || lost();
        host.innerHTML = `<p class="g-count"><span>${mine ? "Your friend's word" : hint}</span><span>${LIVES - miss()} lives left</span></p><svg class="hang" viewBox="0 0 90 100" aria-hidden="true">${ART.slice(0, 4 + miss()).map((d) => `<path d="${d}"/>`).join("")}</svg><p class="hword" translate="no" role="status">${[...word].map((c) => `<span class="${lost() && !used.has(c) ? "miss" : ""}">${used.has(c) || lost() ? c : ""}</span>`).join("")}</p>${end ? `<p class="g-q" style="text-align:center">${won() ? "You got it!" : "Out of lives."}</p>${again("Next word")}` : `<div class="keys26" translate="no">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((c) => `<button type="button" data-k="${c}" ${used.has(c) ? `disabled class="${word.includes(c) ? "in" : "out"}"` : ""}>${c}</button>`).join("")}</div>`}<div class="tv-row mid" style="margin-top:12px"><button class="tv-btn tv-btn--ghost tv-btn--sm" type="button" data-own>Let a friend pick the word</button></div>`;
        on(host, "[data-k]", (b) => guess(b.dataset.k)); on(host, "[data-again]", fresh); on(host, "[data-own]", own);
      };
      api.onKey((e) => { const c = e.key.toUpperCase(); if (/^[A-Z]$/.test(c)) guess(c); });
      fresh();
    }
  });

  /* ---- Slide Puzzle ---- */
  TG.add({
    id: "slide", name: "Slide Puzzle", group: "Puzzles and brain", n: 1, blurb: "Slide the tiles back into order", icon: '<rect x="3" y="3" width="8" height="8" rx="1.500"/><rect x="13" y="3" width="8" height="8" rx="1.500"/><rect x="3" y="13" width="8" height="8" rx="1.500"/><path d="M21 17h-7M17 14l-3 3 3 3"/>',
    open(host, api) {
      const o = (state.opt.slide = state.opt.slide || {}); o.n = [3, 4, 5].includes(o.n) ? o.n : 4;
      const start = () => {
        const n = o.n, N = n * n, t = [...Array(N).keys()].map((i) => (i + 1) % N); let gap = N - 1, was = -1, count = 0, done = false;
        const beside = (i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < N ? i + n : -1].filter((k) => k >= 0);
        const solved = () => t.every((v, i) => v === (i + 1) % N);
        // shuffled by real moves, so it can always be put back
        do { for (let k = 0; k < N * N * 2; k++) { const i = pick(beside(gap).filter((x) => x !== was)); t[gap] = t[i]; t[i] = 0; was = gap; gap = i; } } while (solved());
        const draw = () => {
          const best = state.bests["slide-" + n];
          host.innerHTML = `<div class="tv-row mid">${TG.seg("n", [[3, "3 × 3"], [4, "4 × 4"], [5, "5 × 5"]], n)}</div><p class="g-count"><span>${count} moves</span><span>${best ? `Best ${best}` : ""}</span></p><div class="slide" style="grid-template-columns:repeat(${n},1fr)">${t.map((v, i) => `<button type="button" data-i="${i}" class="${v ? (v === (i + 1) % N ? "home" : "") : "gap"}" ${v ? "" : 'aria-label="Empty space"'}>${v || ""}</button>`).join("")}</div>${done ? `<p class="g-q" style="text-align:center">Solved in ${count} moves!</p>` : ""}${again("Shuffle again")}`;
          on(host, "[data-i]", (b) => tap(+b.dataset.i)); on(host, "[data-again]", start);
          on(host, "[data-v]", (b) => { if (+b.dataset.v === n) return; o.n = +b.dataset.v; save(); start(); });
        };
        const tap = (i) => { // a tap anywhere in the gap's row or column pushes the whole line
          if (done || i === gap) return; const row = Math.floor(i / n) === Math.floor(gap / n); if (!row && i % n !== gap % n) return;
          const step = (row ? 1 : n) * Math.sign(i - gap);
          while (gap !== i) { t[gap] = t[gap + step]; t[gap + step] = 0; gap += step; count++; }
          sound("tick");
          if (solved()) { done = true; TG.record("slide", "Solved the Slide Puzzle", count, { key: "slide-" + n, low: true, detail: `${n} × ${n} in ${count} moves` }); sound("win"); }
          draw();
        };
        api.onKey((e) => { const d = { ArrowLeft: 1, ArrowRight: -1, ArrowUp: n, ArrowDown: -n }[e.key]; if (!d) return; const i = gap + d; if (i >= 0 && i < N && beside(gap).includes(i)) { e.preventDefault(); tap(i); } });
        draw();
      };
      start();
    }
  });

  window.TG_MORE = { takes, moves, think, WORDS };
})();
