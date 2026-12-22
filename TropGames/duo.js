/* TropGames for two on one phone: four in a row, battleship and dots and boxes. */
(() => {
  "use strict";
  const TG = window.TG, { esc, state, save, rnd, sound, buzz } = TG;
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const names = () => [state.players[0] || "Player 1", state.players[1] || "Player 2"];
  const GROUP = "For two";
  // wins between the two of you, for as long as the game stays open
  const tally = (N, won) => `<p class="tally"><span class="p0">${esc(N[0])} ${won[0]}</span> · <span class="p1">${won[1]} ${esc(N[1])}</span></p>`;
  const finish = (id, name, text) => { TG.record(id, "Played " + name, 0, { detail: text }); sound("win"); };

  /* ---- four in a row ---- */
  TG.add({
    id: "four", name: "Four in a Row", group: GROUP, n: 2, blurb: "Drop discs, line up four", icon: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="16" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="16" cy="8" r="2" fill="currentColor"/><circle cx="16" cy="16" r="2"/>',
    open(host) {
      const N = names(), won = [0, 0]; let first = 0;
      const start = () => {
        const g = Array.from({ length: 7 }, () => []); let turn = first, over = false, line = [];
        const find = (c, r) => { const me = g[c][r]; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const run = [[c, r]]; for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const x = c + dx * k * s, y = r + dy * k * s; if (g[x] && g[x][y] === me) run.push([x, y]); else break; } if (run.length >= 4) return run.map(String); } return []; };
        const draw = (text) => {
          host.innerHTML = `${tally(N, won)}<p class="turnline p${turn}" role="status">${text}</p><div class="four">${g.map((col, c) => `<button type="button" data-c="${c}" aria-label="Column ${c + 1}" ${over || col.length >= 6 ? "disabled" : ""}>${[5, 4, 3, 2, 1, 0].map((r) => `<i class="${col[r] === undefined ? "" : "d" + col[r]} ${line.includes(c + "," + r) ? "win" : ""}"></i>`).join("")}</button>`).join("")}</div>${over ? '<div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-again>Play again</button></div>' : ""}`;
          on(host, "[data-c]", (b) => drop(+b.dataset.c)); on(host, "[data-again]", () => { first = 1 - first; start(); });
        };
        const drop = (c) => {
          if (over || g[c].length >= 6) return; g[c].push(turn); sound("tick"); line = find(c, g[c].length - 1);
          if (line.length) { over = true; won[turn]++; finish("four", "Four in a Row", N[turn] + " won"); return draw(`${esc(N[turn])} wins!`); }
          if (g.every((col) => col.length >= 6)) { over = true; finish("four", "Four in a Row", "Draw"); return draw("Full board, it's a draw"); }
          turn = 1 - turn; draw(`${esc(N[turn])}'s turn`);
        };
        draw(`${esc(N[turn])} starts`);
      };
      start();
    }
  });

  /* ---- dots and boxes ---- */
  TG.add({
    id: "dots", name: "Dots and Boxes", group: GROUP, n: 2, blurb: "Draw lines, claim the most boxes", icon: '<circle cx="5" cy="5" r="1.500" fill="currentColor"/><circle cx="19" cy="5" r="1.500" fill="currentColor"/><circle cx="5" cy="19" r="1.500" fill="currentColor"/><circle cx="19" cy="19" r="1.500" fill="currentColor"/><path d="M5 5h14v14"/>',
    open(host) {
      const N = names(), won = [0, 0]; let first = 0;
      const mark = N[0][0].toUpperCase() === N[1][0].toUpperCase() ? ["1", "2"] : N.map((x) => x[0].toUpperCase());
      const o = (state.opt.dots = state.opt.dots || {}); o.n = [3, 4, 5].includes(o.n) ? o.n : 4;
      const start = () => {
        const n = o.n, S = 100, lines = new Map(), boxes = Array(n * n).fill(-1), sc = [0, 0]; let turn = first;
        const edges = (x, y) => [`h${x},${y}`, `h${x},${y + 1}`, `v${x},${y}`, `v${x + 1},${y}`];
        const all = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { if (x < n) all.push(`h${x},${y}`); if (y < n) all.push(`v${x},${y}`); }
        const draw = () => {
          const over = lines.size === all.length, V = n * S + 60;
          const text = over ? (sc[0] === sc[1] ? "It's a draw" : `${esc(N[sc[0] > sc[1] ? 0 : 1])} wins!`) : `${esc(N[turn])}'s turn`;
          const seg = (id) => { const [x, y] = id.slice(1).split(",").map(Number), a = 30 + x * S, b = 30 + y * S; return id[0] === "h" ? [a, b, a + S, b] : [a, b, a, b + S]; };
          let svg = boxes.map((p, i) => (p < 0 ? "" : `<rect class="b${p}" x="${36 + (i % n) * S}" y="${36 + Math.floor(i / n) * S}" width="${S - 12}" height="${S - 12}" rx="10"/><text x="${30 + (i % n) * S + S / 2}" y="${30 + Math.floor(i / n) * S + S / 2}">${esc(mark[p])}</text>`)).join("");
          svg += all.map((id) => { const [a, b, c, d] = seg(id), l = lines.get(id); return `<line class="${l === undefined ? "free" : "l" + l}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; }).join("");
          for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) svg += `<circle cx="${30 + x * S}" cy="${30 + y * S}" r="9"/>`;
          // generous tap areas: a diamond around each free line
          svg += all.filter((id) => !lines.has(id)).map((id) => { const [a, b, c, d] = seg(id), mx = (a + c) / 2, my = (b + d) / 2, h = S / 2; return `<polygon class="hit" data-l="${id}" role="button" aria-label="Line" points="${mx - h},${my} ${mx},${my - h} ${mx + h},${my} ${mx},${my + h}"/>`; }).join("");
          host.innerHTML = `${tally(N, won)}<p class="turnline p${turn}" role="status">${text}</p><p class="boxes"><span class="p0">${sc[0]} boxes</span><span class="p1">${sc[1]} boxes</span></p><svg class="dots" viewBox="0 0 ${V} ${V}">${svg}</svg>${over ? '<div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-again>Play again</button></div>' : ""}<div class="tv-row mid" style="margin-top:10px">${TG.seg("n", [[3, "Small"], [4, "Medium"], [5, "Large"]], n)}</div>`;
          on(host, "[data-l]", (el) => take(el.dataset.l)); on(host, "[data-again]", () => { first = 1 - first; start(); });
          on(host, "[data-v]", (b) => { if (+b.dataset.v === n) return; if (lines.size && !over && !confirm("Start again with another size?")) return; o.n = +b.dataset.v; save(); start(); });
        };
        const take = (id) => {
          if (lines.has(id)) return; lines.set(id, turn); let got = 0;
          boxes.forEach((p, i) => { if (p < 0 && edges(i % n, Math.floor(i / n)).every((e) => lines.has(e))) { boxes[i] = turn; sc[turn]++; got++; } });
          if (got) sound("ok"); else { sound("tick"); turn = 1 - turn; }
          if (lines.size === all.length) { if (sc[0] !== sc[1]) won[sc[0] > sc[1] ? 0 : 1]++; finish("dots", "Dots and Boxes", `${sc[0]} - ${sc[1]}`); }
          draw();
        };
        draw();
      };
      start();
    }
  });

  /* ---- battleship ---- */
  const SIZE = 8, FLEET = [4, 3, 3, 2];
  function place() {
    for (;;) {
      const used = new Set(), ships = [];
      for (const len of FLEET) {
        let ok = null;
        for (let t = 0; t < 200 && !ok; t++) {
          const h = Math.random() < 0.5, x = rnd(h ? SIZE - len + 1 : SIZE), y = rnd(h ? SIZE : SIZE - len + 1), cells = Array.from({ length: len }, (_, k) => (y + (h ? 0 : k)) * SIZE + x + (h ? k : 0));
          // ships don't touch, so you can tell them apart
          if (cells.every((c) => { const cx = c % SIZE, cy = Math.floor(c / SIZE); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const nx = cx + dx, ny = cy + dy; if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE && used.has(ny * SIZE + nx)) return false; } return true; })) ok = cells;
        }
        if (!ok) break;
        ok.forEach((c) => used.add(c)); ships.push(ok);
      }
      if (ships.length === FLEET.length) return ships;
    }
  }
  TG.add({
    id: "ships", name: "Battleship", group: GROUP, n: 2, blurb: "Hide your fleet, hunt theirs", icon: '<path d="M3 15h18l-2.500 5h-13z"/><path d="M7 15v-4h8l2 4"/><path d="M11 11V5l4 2-4 2"/>',
    open(host) {
      const N = names(), won = [0, 0]; let first = 0;
      const pass = (p, note, go) => { host.innerHTML = `<div class="stage">${note}<h2>Pass the phone to ${esc(N[p])}</h2><p>${esc(N[1 - p])}, no peeking.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>I'm ${esc(N[p])}</button></div>`; on(host, "[data-go]", go); window.scrollTo(0, 0); };
      const grid = (cls, cell) => `<div class="sea ${cls}">${Array.from({ length: SIZE * SIZE }, (_, i) => cell(i)).join("")}</div>`;
      const start = () => {
        const fleet = [place(), place()], shots = [new Set(), new Set()]; // shots[p]: where p has fired
        const has = (p, i) => fleet[p].some((s) => s.includes(i)), sunk = (p, s) => s.every((i) => shots[1 - p].has(i));
        const mine = (p) => grid("small", (i) => `<i class="${has(p, i) ? "ship" : ""} ${shots[1 - p].has(i) ? (has(p, i) ? "hit" : "miss") : ""}"></i>`);
        const setup = (p) => pass(p, `<p class="k">Set up your fleet</p>`, () => {
          const show = () => { host.innerHTML = `<p class="turnline p${p}">${esc(N[p])}, here's your fleet</p>${mine(p).replace("sea small", "sea")}<div class="tv-row mid"><button class="tv-btn" type="button" data-mix>Shuffle</button><button class="tv-btn tv-btn--primary" type="button" data-ok>Ready</button></div>`; on(host, "[data-mix]", () => { fleet[p] = place(); show(); }); on(host, "[data-ok]", () => (p === first ? setup(1 - first) : pass(first, "<p>Both fleets are hidden.</p>", () => fire(first, "You fire first.")))); };
          show();
        });
        const fire = (p, text, done) => {
          const e = 1 - p, left = fleet[e].filter((s) => !sunk(e, s)).map((s) => s.length);
          host.innerHTML = `${tally(N, won)}<p class="turnline p${p}" role="status">${text}</p>${grid("", (i) => { const s = shots[p].has(i), h = s && has(e, i), dead = h && sunk(e, fleet[e].find((x) => x.includes(i))); return `<button type="button" data-i="${i}" class="${s ? (h ? "hit" : "miss") : ""} ${dead ? "dead" : ""}" ${s || done ? "disabled" : ""} aria-label="Row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}"></button>`; })}<p class="tv-small" style="text-align:center">Their ships still afloat: ${left.length ? left.join(", ") + " long" : "none"}</p>${done ? done : `<p class="tv-small" style="text-align:center;margin-bottom:4px">Your own fleet</p>${mine(p)}`}`;
          on(host, "[data-i]", (b) => shoot(p, +b.dataset.i));
        };
        const shoot = (p, i) => {
          const e = 1 - p; if (shots[p].has(i)) return; shots[p].add(i);
          const ship = fleet[e].find((s) => s.includes(i));
          if (ship) {
            buzz(40); const gone = sunk(e, ship);
            if (fleet[e].every((s) => sunk(e, s))) { won[p]++; finish("ships", "Battleship", N[p] + " won"); fire(p, `${esc(N[p])} sank the whole fleet!`, '<div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-again>Play again</button></div>'); return on(host, "[data-again]", () => { first = 1 - first; start(); }); }
            sound(gone ? "boom" : "ok"); return fire(p, gone ? "Sunk! Fire again." : "Hit! Fire again.");
          }
          sound("no"); fire(p, "Splash. A miss.", '<div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-pass>Done, pass the phone</button></div>');
          on(host, "[data-pass]", () => pass(e, "", () => fire(e, `${esc(N[p])} missed. Your shot.`)));
        };
        setup(first);
      };
      start();
    }
  });
})();
