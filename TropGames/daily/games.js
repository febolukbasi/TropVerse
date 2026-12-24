/* TropDaily: the games. Each one has
     make(day)            the puzzle, the same for everyone that day
     play(el, q, p, api)  draws itself from q (the puzzle) and p (your progress, saved as you go)
   api.save() keeps p, api.finish(score 0-100, "🟩🟥…") ends the game, api.done says it has ended,
   api.onLeave(fn) runs when the page is left. A finished game is drawn again with its answers. */
window.TD_GAMES = (() => {
  "use strict";
  const { esc, rng, int, shuffle, deal, match, num, year, C, BY, km, way, unpack, countryBox, worldMap, norm } = window.TD;
  const D = window.TD_DATA, GEO = window.TD_GEO, W = window.TD_WORDS;
  const toast = (t) => { document.querySelectorAll(".tv-toast").forEach((x) => x.remove()); window.TropVerse.toast(t); }; // one at a time, so they never pile up over the game
  const cut = (s, n) => s.match(new RegExp(`.{${n}}`, "g"));
  const plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
  const kms = (d) => `${num(Math.round(d / 10) * 10)} km`;
  const box = (s) => (s >= 90 ? "🟩" : s >= 60 ? "🟨" : s >= 30 ? "🟧" : "🟥");
  const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  const G = [];

  /* ==== World ==== */
  const heat = (d) => { const t = Math.max(0, 1 - d / 12000); return `hsl(${Math.round(52 - 50 * t)} ${Math.round(70 + 18 * t)}% ${Math.round(74 - 24 * t)}%)`; };
  const targets = (day) => deal(C.filter((c) => c.s > 2000), 1, day, "warmer")[0].c;
  G.push({
    id: "warmer", name: "Warmer", group: "World", blurb: "Find the hidden country", more: ["tropgeo", "Learn countries in TropMeta"],
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3.8 6 3.8 9s-.8 6-3.8 9c-3-3-3.8-6-3.8-9S9 6 12 3z"/>',
    how: "Guess any country. You see how far away the hidden one is and in which direction, measured from middle to middle. The redder it gets, the closer you are. Six guesses.",
    make: (day) => ({ t: targets(day) }),
    play(el, q, p, api) {
      p.g = p.g || []; const T = BY[q.t];
      el.innerHTML = `<div id="map"></div><div id="in"></div><ul class="g-list" id="out"></ul>`;
      const map = worldMap(el.querySelector("#map"), { label: "World map with your guesses coloured by distance", fill: (c) => (api.done && c === q.t ? "#3fae74" : p.g.includes(c) ? heat(km(BY[c].ll, T.ll)) : "") });
      api.onLeave(map.stop);
      const list = () => {
        el.querySelector("#out").innerHTML = p.g.map((c) => {
          const g = BY[c], d = km(g.ll, T.ll), w = way(g.ll, T.ll), hit = c === q.t;
          return `<li class="${hit ? "hit" : ""}"><span><b>${esc(g.n)}</b>${!hit && T.b.includes(c) ? " · right next door" : ""}</span><span class="r">${hit ? "✓" : `${kms(d)} <span role="img" aria-label="${w.name}">${w.arrow}</span>`}</span></li>`;
        }).reverse().join("");
      };
      list(); if (p.g.length) map.fit(api.done ? [T.ll] : p.g.map((c) => BY[c].ll), api.done ? 50 : 120); if (api.done) return;
      const left = () => { inp.placeholder = `Guess ${p.g.length + 1} of 6…`; };
      const inp = countryBox(el.querySelector("#in"), () => p.g, (c) => {
        p.g.push(c); const n = p.g.length, hit = c === q.t; api.save();
        if (hit || n >= 6) return api.finish(hit ? 110 - n * 10 : 0, p.g.map((x) => (x === q.t ? "🟩" : km(BY[x].ll, T.ll) < 2000 ? "🟧" : km(BY[x].ll, T.ll) < 6000 ? "🟨" : "⬜")).join(""));
        list(); left(); map.fit(p.g.map((x) => BY[x].ll), 120);
      }); left();
    },
    answer: (q) => `It was <b>${esc(BY[q.t].n)}</b>.`
  });

  G.push({
    id: "road", name: "Roadside", group: "World", blurb: "Which country is this road in?", more: ["tropgeo", "More road clues in TropMeta"],
    icon: '<path d="M8 3L4 21"/><path d="M16 3l4 18"/><path d="M12 4v3"/><path d="M12 10.5v3"/><path d="M12 17v3"/>',
    how: "You're standing by a road somewhere. Name the country from as few clues as you can. A wrong guess gives you the next clue.",
    make(day) {
      const [c, side, cl] = deal(GEO.road, 1, day, "road")[0], k = BY[c], hide = (s) => s.replace(new RegExp([k.n, k.n.replace(/(ia|a|y|o)$/, "")].filter((x) => x.length > 3).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\w*").join("|"), "gi"), "▒▒▒");
      const s = `Cars drive on the ${side === "L" ? "left" : "right"}`, r = `You're in ${k.r}`, last = `The capital starts with “${k.k[0]}” and the country with “${k.n[0]}”`;
      return { t: c, cl: (cl.length > 2 ? [cl[2], s, cl[1], r, cl[0]] : [cl[1], s, r, cl[0], last]).map(hide) };
    },
    play(el, q, p, api) {
      p.g = p.g || []; const shown = api.done ? 5 : p.g.length + 1;
      el.innerHTML = `<ol class="clues">${q.cl.map((c, i) => (i < shown ? `<li class="${i === shown - 1 && !api.done ? "new" : ""}">${esc(c)}</li>` : `<li class="off">Clue ${i + 1}</li>`)).join("")}</ol><div id="in"></div>
        ${api.done ? "" : `<div class="tv-row" style="margin-top:10px"><button class="tv-btn" type="button" id="skip">${p.g.length < 4 ? "Show the next clue" : "Give up"}</button></div>`}
        ${p.g.some(Boolean) ? `<p class="tv-small" style="margin-top:12px">Tried: ${p.g.filter(Boolean).map((c) => esc(BY[c].n)).join(", ")}</p>` : ""}`;
      if (api.done) return;
      const go = (c) => {
        p.g.push(c); api.save(); const n = p.g.length, hit = c === q.t;
        if (hit || n >= 5) return api.finish(hit ? 120 - n * 20 : 0, "🟥".repeat(n - 1) + (hit ? "🟩" : "🟥"));
        if (c) toast(`Not ${BY[c].n}. Here's another clue.`); G[1].play(el, q, p, api);
      };
      countryBox(el.querySelector("#in"), () => p.g, go); el.querySelector("#skip").addEventListener("click", () => go(""));
    },
    answer: (q) => `It was <b>${esc(BY[q.t].n)}</b>.`
  });

  // one country's outline, squeezed so it looks the way it does on a globe; far-off islands are left out
  function outline(code) {
    let rings = GEO.shapes[code].map(unpack);
    const span = (r) => { const x = r.map((p) => p[0]), y = r.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
    if (["RUS", "USA", "FJI", "NZL"].includes(code)) rings = rings.map((r) => (code === "USA" ? r.map(([x, y]) => [x > 100 ? x - 360 : x, y]) : r.map(([x, y]) => [x < 0 ? x + 360 : x, y])));
    const m = span(rings[0]), mw = Math.max(m[2] - m[0], m[3] - m[1]), near = rings.filter((r) => { const s = span(r); return s[0] < m[2] + mw * 0.7 && s[2] > m[0] - mw * 0.7 && s[1] < m[3] + mw * 0.7 && s[3] > m[1] - mw * 0.7; });
    const mid = ((m[1] + m[3]) / 2) * (Math.PI / 180), k = Math.cos(mid), pts = near.map((r) => r.map(([x, y]) => [x * k, -y])), b = pts.map(span), x0 = Math.min(...b.map((s) => s[0])), y0 = Math.min(...b.map((s) => s[1])), w = Math.max(...b.map((s) => s[2])) - x0, h = Math.max(...b.map((s) => s[3])) - y0, f = 100 / Math.max(w, h);
    return `<svg viewBox="-1 -1 ${(w * f + 2).toFixed(1)} ${(h * f + 2).toFixed(1)}" role="img" aria-label="Outline of a country"><path d="${pts.map((r) => "M" + r.map(([x, y]) => ((x - x0) * f).toFixed(1) + " " + ((y - y0) * f).toFixed(1)).join("L") + "Z").join("")}"/></svg>`;
  }
  const shaped = C.filter((c) => c.s > 9000 && (GEO.shapes[c.c] || []).length && GEO.shapes[c.c][0].length > 50);
  G.push({
    id: "outline", name: "Outline", group: "World", blurb: "Name the country by its shape", more: ["tropgeo", "Learn countries in TropMeta"],
    icon: '<path d="M6 4l5 1.5L15 3l4 4-1.5 5L20 16l-5 4.5-4-2-5 1.5L4 14l2-4z"/>',
    how: "One country, cut out of the map with north at the top. Four tries, and a hint after each wrong one.",
    make: (day) => ({ t: deal(shaped, 1, day, "outline").map((c) => (c.c === targets(day) ? shaped[(shaped.indexOf(c) + 7) % shaped.length] : c))[0].c }),
    play(el, q, p, api) {
      p.g = p.g || []; const T = BY[q.t], hints = [`It's in ${T.r}, with about ${T.p > 1e6 ? num(+(T.p / 1e6).toPrecision(2)) + " million" : num(+T.p.toPrecision(2))} people`, T.b.length ? `It borders ${plural(T.b.length, "country").replace("countrys", "countries")}, one of them ${BY[T.b[0]].n}` : "It has no land borders", `The capital is ${T.k}`];
      el.innerHTML = `<div class="shape">${outline(q.t)}</div>${p.g.length && !api.done ? `<ol class="clues">${hints.slice(0, p.g.length).map((h, i) => `<li class="${i === p.g.length - 1 ? "new" : ""}">${esc(h)}</li>`).join("")}</ol>` : ""}<div id="in"></div>
        ${api.done ? "" : `<div class="tv-row" style="margin-top:10px"><button class="tv-btn" type="button" id="skip">${p.g.length < 3 ? "Skip this try for a hint" : "Give up"}</button></div>`}
        ${p.g.some(Boolean) ? `<p class="tv-small" style="margin-top:12px">Tried: ${p.g.filter(Boolean).map((c) => esc(BY[c].n)).join(", ")}</p>` : ""}`;
      if (api.done) return;
      const go = (c) => {
        p.g.push(c); api.save(); const n = p.g.length, hit = c === q.t;
        if (hit || n >= 4) return api.finish(hit ? 125 - n * 25 : 0, "🟥".repeat(n - 1) + (hit ? "🟩" : "🟥"));
        if (c) toast(`Not ${BY[c].n}`); G[2].play(el, q, p, api);
      };
      countryBox(el.querySelector("#in"), () => p.g, go); el.querySelector("#skip").addEventListener("click", () => go(""));
    },
    answer: (q) => `It was <b>${esc(BY[q.t].n)}</b>.`
  });

  const pinPts = (d, r) => (d <= r ? 100 : Math.round(100 * Math.exp(-(d - r) / 1500)));
  G.push({
    id: "pin", name: "Pinpoint", group: "World", blurb: "Five facts, five pins on the map", more: ["traveltropia", "Plan a trip there"],
    icon: '<path d="M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.2"/>',
    how: "Where did it happen, or where is it? Tap the map to drop a pin. You can move it and zoom in before you lock it.",
    make: (day) => ({ q: deal(D.pins, 5, day, "pin") }),
    play(el, q, p, api) {
      p.a = p.a || []; const dist = (i) => km(p.a[i], [q.q[i].la, q.q[i].lo]), RED = "#e2574c", GREEN = "#3fae74";
      if (api.done) {
        el.innerHTML = `<div id="map"></div><ul class="g-list">${q.q.map((x, i) => `<li><span>${esc(x.q)}</span><span class="r">${pinPts(dist(i), x.r)}</span><small>${esc(x.a[0].toUpperCase() + x.a.slice(1))} · you were ${dist(i) <= x.r ? "spot on" : kms(dist(i)) + " away"}</small></li>`).join("")}</ul>`;
        const m = worldMap(el.querySelector("#map"), { label: "Your five pins and the right places", marks: () => q.q.flatMap((x, i) => [{ la: p.a[i][0], lo: p.a[i][1], color: RED, r: 5, to: [x.la, x.lo] }, { la: x.la, lo: x.lo, color: GREEN, r: 6 }]) }); api.onLeave(m.stop); return;
      }
      const i = p.a.length, x = q.q[i]; let pin = null, locked = false;
      el.innerHTML = `<div class="g-count"><span>${i + 1} of 5</span><span>${plural(p.a.reduce((a, _, k) => a + pinPts(dist(k), q.q[k].r), 0), "point")}</span></div><p class="g-q">${esc(x.q)}</p><div id="map"></div><button class="tv-btn tv-btn--primary" type="button" id="lock" disabled>Lock my pin</button><p class="g-msg" id="msg" role="status"></p>`;
      const b = el.querySelector("#lock"), put = (la, lo) => { if (locked) return; pin = [+la.toFixed(2), +lo.toFixed(2)]; b.disabled = false; map.redraw(); };
      const map = worldMap(el.querySelector("#map"), { label: "World map. Tap to drop a pin, or use the arrow keys", tap: put, nudge: (la, lo) => { const s = pin || map.center(); put(Math.max(-58, Math.min(84, s[0] + la)), Math.max(-180, Math.min(180, s[1] + lo))); }, marks: () => (pin ? (locked ? [{ la: pin[0], lo: pin[1], color: RED, to: [x.la, x.lo] }, { la: x.la, lo: x.lo, color: GREEN, r: 8 }] : [{ la: pin[0], lo: pin[1], color: RED }]) : []) });
      api.onLeave(map.stop);
      b.addEventListener("click", () => {
        if (locked) { map.stop(); return p.a.length >= 5 ? api.finish(mean(q.q.map((y, k) => pinPts(dist(k), y.r))), q.q.map((y, k) => box(pinPts(dist(k), y.r))).join("")) : G[3].play(el, q, p, api); }
        locked = true; p.a.push(pin); api.save(); const d = dist(i);
        el.querySelector("#msg").innerHTML = `${d <= x.r ? `<span class="ok">Spot on!</span>` : `${kms(d)} away, ${plural(pinPts(d, x.r), "point")}.`} It's ${esc(x.a)}.`;
        b.textContent = i === 4 ? "See my score" : "Next one"; map.fit([pin, [x.la, x.lo]]);
      });
    }
  });

  const METRIC = {
    p: ["Which country has more people?", (c) => c.p, (v) => (v >= 1e6 ? num(+(v / 1e6).toPrecision(3)) + " million" : num(+v.toPrecision(3))), 1.25, 5],
    s: ["Which country is bigger on the map?", (c) => c.s, (v) => num(v) + " km²", 1.25, 5],
    d: ["Which country is more crowded?", (c) => c.p / c.s, (v) => num(v < 10 ? +v.toFixed(1) : Math.round(v)) + " people per km²", 1.6, 8],
    b: ["Which country has more neighbours by land?", (c) => c.b.length, (v) => plural(v, "neighbour"), 1.3, 9]
  };
  G.push({
    id: "versus", name: "Versus", group: "World", blurb: "Bigger, fuller, more crowded?", more: ["traveltropia", "Look up countries in TravelTropia"],
    icon: '<path d="M6 20v-7"/><path d="M12 20V4"/><path d="M18 20v-11"/>',
    how: "Two countries, one question, ten times. Tap the one you think wins.",
    make(day) {
      const r = rng("versus" + day), pool = C.filter((c) => D.fame.indexOf(c.c) >= 0 && D.fame.indexOf(c.c) < 100 && c.s > 500), out = [], seen = new Set();
      for (const m of shuffle(["p", "p", "p", "p", "s", "s", "s", "d", "d", "b"], r)) {
        for (let k = 0; k < 4000; k++) {
          const a = pool[int(r, 0, pool.length - 1)], b = pool[int(r, 0, pool.length - 1)], x = METRIC[m][1](a), y = METRIC[m][1](b), f = Math.max(x, y) / Math.min(x, y);
          if (a === b || seen.has(a.c) || seen.has(b.c) || !(f >= METRIC[m][3] && f <= METRIC[m][4])) continue;
          seen.add(a.c); seen.add(b.c); out.push([m, a.c, b.c]); break;
        }
      }
      return { q: out };
    },
    play(el, q, p, api) {
      p.a = p.a || []; const win = ([m, a, b]) => (METRIC[m][1](BY[a]) > METRIC[m][1](BY[b]) ? 0 : 1), val = (m, c) => METRIC[m][2](METRIC[m][1](BY[c]));
      if (api.done) { el.innerHTML = `<ul class="g-list">${q.q.map((x, i) => `<li><span>${p.a[i] === win(x) ? "✅" : "❌"} ${esc(METRIC[x[0]][0])}</span><span></span><small>${[1, 2].map((k) => `${win(x) === k - 1 ? "<b>" : ""}${esc(BY[x[k]].n)}: ${val(x[0], x[k])}${win(x) === k - 1 ? "</b>" : ""}`).join(" · ")}</small></li>`).join("")}</ul>`; return; }
      const i = p.a.length, x = q.q[i], right = p.a.filter((a, k) => a === win(q.q[k])).length;
      el.innerHTML = `<div class="g-count"><span>${i + 1} of ${q.q.length}</span><span>${right} right</span></div><p class="g-q">${METRIC[x[0]][0]}</p><div class="vs">${[1, 2].map((k) => `<button type="button" data-k="${k - 1}">${esc(BY[x[k]].n)}<small></small></button>`).join("")}</div><p class="g-msg" id="msg" role="status"></p><button class="tv-btn tv-btn--primary" type="button" id="next" hidden>${i + 1 === q.q.length ? "See my score" : "Next"}</button>`;
      el.querySelectorAll(".vs button").forEach((b) => b.addEventListener("click", () => {
        const k = +b.dataset.k, w = win(x); p.a.push(k); api.save();
        el.querySelectorAll(".vs button").forEach((c, j) => { c.disabled = true; c.querySelector("small").textContent = val(x[0], x[j + 1]); if (j === w) c.classList.add("right"); else if (j === k) c.classList.add("wrong"); });
        el.querySelector("#msg").innerHTML = k === w ? `<span class="ok">Right!</span>` : `<span class="no">Not this time.</span>`;
        const n = el.querySelector("#next"); n.hidden = false; n.focus({ preventScroll: true });
        n.addEventListener("click", () => (p.a.length < q.q.length ? G[4].play(el, q, p, api) : api.finish(Math.round((100 * p.a.filter((a, j) => a === win(q.q[j])).length) / q.q.length), p.a.map((a, j) => (a === win(q.q[j]) ? "🟩" : "🟥")).join(""))));
      }));
    }
  });

  /* ==== Words ==== */
  const A5 = cut(W.a5, 5), V5 = new Set(cut(W.v5, 5)), E4 = cut(W.e4, 4), C4 = cut(W.c4, 4), V4 = new Set(cut(W.v4, 4));
  function colours(guess, word) { const out = Array(5).fill("x"), left = {}; for (let i = 0; i < 5; i++) if (guess[i] === word[i]) out[i] = "g"; else left[word[i]] = (left[word[i]] || 0) + 1; for (let i = 0; i < 5; i++) if (out[i] === "x" && left[guess[i]]) { out[i] = "y"; left[guess[i]]--; } return out; }
  G.push({
    id: "five", name: "Fiver", group: "Words", blurb: "Five letters, six tries", more: ["troptype", "Practise typing in TropType"],
    icon: '<rect x="3" y="8" width="8" height="8" rx="2"/><rect x="13" y="8" width="8" height="8" rx="2"/><path d="M5.5 13.5L7 10.5l1.5 3"/><path d="M15.7 12h2.6"/>',
    how: "Find the English word. Green is the right letter in the right place, yellow is in the word but somewhere else.",
    make: (day) => ({ w: deal(A5, 1, day, "five")[0] }),
    play(el, q, p, api) {
      p.g = p.g || []; let cur = "";
      el.innerHTML = `<div class="five" id="rows" translate="no"></div>${api.done ? "" : `<div class="keys" id="keys">${["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((r, i) => `<div>${i === 2 ? '<button type="button" class="w" data-k="Enter">Enter</button>' : ""}${[...r].map((c) => `<button type="button" data-k="${c}">${c}</button>`).join("")}${i === 2 ? '<button type="button" class="w" data-k="Backspace" aria-label="Delete the last letter">⌫</button>' : ""}</div>`).join("")}</div>`}`;
      const NAME = { g: "right place", y: "somewhere else", x: "not in the word" };
      const draw = () => {
        const rows = p.g.map((g) => { const c = colours(g, q.w); return `<div>${[...g].map((l, i) => `<i class="${c[i]}" aria-label="${l}, ${NAME[c[i]]}">${l}</i>`).join("")}</div>`; });
        if (!api.done) while (rows.length < 6) rows.push(`<div>${[0, 1, 2, 3, 4].map((i) => (rows.length === p.g.length && cur[i] ? `<i class="f">${cur[i]}</i>` : "<i></i>")).join("")}</div>`);
        el.querySelector("#rows").innerHTML = rows.join("");
        const best = {}; p.g.forEach((g) => colours(g, q.w).forEach((c, i) => { if (!best[g[i]] || c === "g" || (c === "y" && best[g[i]] === "x")) best[g[i]] = c; }));
        el.querySelectorAll("#keys [data-k]").forEach((b) => { if (best[b.dataset.k]) b.className = best[b.dataset.k]; });
      };
      draw(); if (api.done) return;
      const key = (k) => {
        if (k === "Backspace") cur = cur.slice(0, -1);
        else if (k === "Enter") {
          if (cur.length < 5) return toast("Five letters, please"); if (!V5.has(cur)) return toast(`“${cur}” isn't in the word list`); if (p.g.includes(cur)) return toast("You already tried that one");
          p.g.push(cur); const hit = cur === q.w, n = p.g.length; cur = ""; api.save();
          if (hit || n >= 6) return api.finish(hit ? [100, 100, 90, 80, 65, 50][n - 1] : 0, p.g.map((g) => colours(g, q.w).map((c) => ({ g: "🟩", y: "🟨", x: "⬛" })[c]).join("")).join("\n"));
        } else if (/^[a-z]$/.test(k) && cur.length < 5) cur += k; else return;
        draw();
      };
      el.querySelector("#keys").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) { b.blur(); key(b.dataset.k); } });
      api.onKey((e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === "Enter" || k === "Backspace" || /^[a-z]$/.test(k)) { e.preventDefault(); key(k); } });
    },
    answer: (q) => `The word was <b translate="no">${q.w}</b>.`
  });

  G.push({
    id: "four", name: "Quartets", group: "Words", blurb: "Sort 16 words into four groups", more: ["troptrivia", "More questions in Trivia"],
    icon: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    how: "Every group of four has something in common. Some words seem to fit in two places. Four mistakes and it's over.",
    make(day) { const g = deal(D.groups, 1, day, "four")[0]; return { g, w: shuffle(g.flatMap((x, i) => x.w.map((w) => [w, i])), rng("four" + day)) }; },
    play(el, q, p, api) {
      p.s = p.s || []; p.h = p.h || []; p.m = p.m || 0; let sel = [], order = q.w.map((_, i) => i);
      const draw = () => {
        const solved = api.done ? p.s.concat([0, 1, 2, 3].filter((i) => !p.s.includes(i))) : p.s;
        el.innerHTML = `<div class="four" translate="no">${solved.map((i) => `<div class="set c${i}"><b>${esc(q.g[i].n)}</b>${q.g[i].w.map(esc).join(", ")}</div>`).join("")}${api.done ? "" : order.filter((i) => !p.s.includes(q.w[i][1])).map((i) => `<button type="button" data-i="${i}" aria-pressed="${sel.includes(i)}">${esc(q.w[i][0])}</button>`).join("")}</div>
          ${api.done ? "" : `<div class="tv-row" style="margin-top:14px;align-items:center"><button class="tv-btn tv-btn--primary" type="button" id="go" ${sel.length === 4 ? "" : "disabled"}>Submit</button><button class="tv-btn" type="button" id="mix">Shuffle</button><span class="lives" role="img" aria-label="${plural(4 - p.m, "mistake")} left">${[0, 1, 2, 3].map((i) => `<i class="${i < 4 - p.m ? "" : "off"}"></i>`).join("")}</span></div>`}`;
      };
      draw(); if (api.done) return;
      el.onclick = (e) => {
        const b = e.target.closest("[data-i]");
        if (b) { const i = +b.dataset.i; if (sel.includes(i)) sel = sel.filter((x) => x !== i); else if (sel.length < 4) sel.push(i); draw(); const again = el.querySelector(`[data-i="${i}"]`); if (again) again.focus({ preventScroll: true }); return; }
        if (e.target.closest("#mix")) { order = shuffle(order, Math.random); return draw(); }
        if (!e.target.closest("#go") || sel.length !== 4) return;
        const kinds = sel.map((i) => q.w[i][1]), key = sel.slice().sort((a, b2) => a - b2).join();
        if (p.h.some((h) => h.k === key)) return toast("You already tried those four");
        p.h.push({ k: key, c: kinds }); const most = Math.max(...[0, 1, 2, 3].map((k) => kinds.filter((x) => x === k).length));
        if (most === 4) { p.s.push(kinds[0]); sel = []; } else { p.m++; toast(most === 3 ? "So close: one is wrong" : "Not a group"); }
        api.save();
        if (p.s.length === 4 || p.m >= 4) { el.onclick = null; return api.finish(p.s.length === 4 ? 100 - 15 * p.m : p.s.length * 10, p.h.map((h) => h.c.map((c) => ["🟨", "🟩", "🟦", "🟪"][c]).join("")).join("\n")); }
        draw();
      };
      api.onLeave(() => { el.onclick = null; });
    }
  });

  const step = (w, has) => { const out = []; for (let i = 0; i < 4; i++) for (let c = 97; c < 123; c++) { const x = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1); if (x !== w && has.has(x)) out.push(x); } return out; };
  const COMMON = new Set(C4);
  function route(from, to, has) { // shortest way, as a list of words
    const prev = { [from]: "" }; let edge = [from];
    while (edge.length) { const next = []; for (const w of edge) { if (w === to) { const r = []; for (let x = to; x; x = prev[x]) r.unshift(x); return r; } for (const x of step(w, has)) if (!(x in prev)) { prev[x] = w; next.push(x); } } edge = next; }
    return null;
  }
  G.push({
    id: "ladder", name: "Ladder", group: "Words", blurb: "One letter at a time", more: ["tropyglot", "Learn words in Tropyglot"],
    icon: '<path d="M8 3v18"/><path d="M16 3v18"/><path d="M8 7.5h8"/><path d="M8 12h8"/><path d="M8 16.5h8"/>',
    how: "Turn the first word into the last one. Change one letter each step, and every step has to be a real word.",
    make(day) { const r = rng("ladder" + day); for (;;) { const a = E4[int(r, 0, E4.length - 1)], b = E4[int(r, 0, E4.length - 1)]; if ([...a].some((c, i) => c === b[i])) continue; const w = route(a, b, COMMON); if (w && w.length >= 5 && w.length <= 7) return { a, b, r: w }; } },
    play(el, q, p, api) {
      p.w = p.w || [q.a]; p.h = p.h || 0; const par = q.r.length - 1, cur = p.w[p.w.length - 1];
      const row = (w, before, cls) => `<div class="${cls || ""}">${[...w].map((c, i) => `<i class="${before && before[i] !== c ? "ch" : ""}">${c}</i>`).join("")}</div>`;
      el.innerHTML = `<div class="g-count"><span>${plural(p.w.length - 1, "step")}</span><span>best route: ${par}</span></div><div class="lad" translate="no">${p.w.map((w, i) => row(w, p.w[i - 1], api.done && w === q.b ? "won" : "")).join("")}${cur === q.b ? "" : row(q.b, null, "goal")}</div>
        ${api.done ? `<p class="tv-small" style="text-align:center">A shortest route: <span translate="no">${q.r.join(" → ")}</span></p>` : `<form class="g-form"><input class="tv-input" id="w" maxlength="4" aria-label="Next word" placeholder="Next word" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"><button class="tv-btn tv-btn--primary">Add</button></form><div class="tv-row" style="margin-top:10px"><button class="tv-btn" type="button" id="undo" ${p.w.length < 2 ? "disabled" : ""}>Step back</button><button class="tv-btn" type="button" id="hint">Hint (−15)</button><button class="tv-btn tv-btn--ghost" type="button" id="stop">Give up</button></div>`}`;
      if (api.done) return;
      const inp = el.querySelector("#w"), again = (focus) => { api.save(); G[7].play(el, q, p, api); if (focus) el.querySelector("#w").focus({ preventScroll: true }); };
      const add = (w, focus) => { p.w.push(w); if (w !== q.b) return again(focus); const over = Math.max(0, p.w.length - 1 - par); api.save(); api.finish(Math.max(20, 100 - 10 * over - 15 * p.h), "🪜".repeat(Math.min(12, p.w.length - 1)) + (p.h ? "💡".repeat(Math.min(5, p.h)) : "")); };
      el.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault(); const w = inp.value.trim().toLowerCase(); if (!/^[a-z]{4}$/.test(w)) return toast("Four letters, please");
        if ([...w].filter((c, i) => c !== cur[i]).length !== 1) return toast(`Change exactly one letter of “${cur}”`); if (!V4.has(w)) return toast(`“${w}” isn't in the word list`); if (p.w.includes(w)) return toast("You've been there already"); add(w, true);
      });
      el.querySelector("#undo").addEventListener("click", () => { p.w.pop(); again(); });
      el.querySelector("#hint").addEventListener("click", () => { const r = route(cur, q.b, COMMON) || route(cur, q.b, V4); if (!r) return toast("No way on from here. Take a step back."); p.h++; add(r[1]); });
      el.querySelector("#stop").addEventListener("click", () => api.finish(0, "🏳️"));
    }
  });

  /* ==== Knowledge ==== */
  const RANK = {}; D.fame.forEach((c, i) => (RANK[c] = i)); C.filter((c) => !(c.c in RANK)).sort((a, b) => b.p - a.p).forEach((c, i) => (RANK[c.c] = 200 + i));
  const asked = (() => {
    const of = (list) => list.slice().sort((a, b) => RANK[a.c] - RANK[b.c]).map((c) => window.TD.spell(c)), L = (n) => norm(n).replace(/[^a-z]/g, ""), out = D.rare.map((x) => ({ ...x }));
    const add = (q, f) => { const l = C.filter(f); if (l.length >= 7 && l.length <= 90) out.push({ q, a: of(l) }); };
    ["Africa", "Asia", "Europe", "South America", "North America", "Oceania"].forEach((r) => { add(`Name a country in ${r}${r === "North America" ? " (with Central America and the Caribbean)" : ""}.`, (c) => c.r === r); add(`Name a landlocked country in ${r}.`, (c) => c.r === r && c.l); });
    [..."abcegijklmnpstu"].forEach((x) => add(`Name a country that starts with ${x.toUpperCase()}.`, (c) => L(c.n)[0] === x));
    [["ia", "-ia"], ["land", "-land"], ["o", "the letter O"], ["n", "the letter N"], ["e", "the letter E"], ["y", "the letter Y"], ["i", "the letter I"]].forEach(([x, n]) => add(`Name a country that ends in ${n}.`, (c) => L(c.n).endsWith(x)));
    [4, 5, 6].forEach((n) => add(`Name a country with exactly ${["", "", "", "", "four", "five", "six"][n]} letters.`, (c) => L(c.n).length === n && !c.n.includes(" ")));
    add("Name a country with two or more words in its name.", (c) => /[ -]/.test(c.n)); add("Name a country with more than 80 million people.", (c) => c.p > 8e7); add("Name a country with fewer than 500,000 people.", (c) => c.p < 5e5); add("Name a country with no land borders.", (c) => !c.b.length);
    [["DEU", "Germany"], ["CHN", "China"], ["RUS", "Russia"], ["BRA", "Brazil"], ["FRA", "France"], ["COD", "DR Congo"], ["TUR", "Turkey"], ["AUT", "Austria"], ["SRB", "Serbia"], ["ZMB", "Zambia"]].forEach(([k, n]) => add(`Name a country that borders ${n}.`, (c) => c.b.includes(k) || (k === "BRA" && c.c === "FRA"))); // French Guiana
    [["Name a country with a king, queen, prince, emperor or other monarch as head of state.", "monarchies"], ["Name a country in the European Union.", "eu"], ["Name a European Union country that pays with the euro.", "euro"], ["Name a country on the equator, on land or at sea.", "equator"], ["Name a country where Spanish is an official or national language.", "spanish"], ["Name a country where Portuguese is an official language.", "portuguese"]].forEach(([t, k]) => add(t, (c) => D[k].includes(c.c)));
    const caps = (x) => { const l = C.filter((c) => c.k && L(c.k)[0] === x).sort((a, b) => RANK[a.c] - RANK[b.c]); if (l.length >= 7) out.push({ q: `Name a capital city that starts with ${x.toUpperCase()}.`, a: l.map((c) => [c.k, ...({ USA: ["Washington"], LKA: ["Kotte"], KIR: ["Tarawa"] }[c.c] || [])]) }); };
    [..."abcdklmnprst"].forEach(caps); return out;
  })();
  const SECS = 45, rarePts = (n, i) => Math.round(10 + (90 * i) / (n - 1)), depth = (s) => (s >= 85 ? "a real rarity" : s >= 60 ? "a good catch" : s >= 35 ? "fairly common" : "most people say that");
  G.push({
    id: "rare", name: "Rare Catch", group: "Knowledge", blurb: "Give an answer nobody thinks of", more: ["troptrivia", "More questions in Trivia"],
    icon: '<path d="M3 12c3-5 9-6 14-1l4-3v8l-4-3c-5 5-11 4-14-1z"/><circle cx="7.5" cy="11.3" r="1.1" fill="currentColor" stroke="none"/>',
    how: `Five questions with lots of right answers, ${SECS} seconds each. The less obvious yours is, the more it's worth. How rare an answer is, is our own estimate.`,
    make: (day) => ({ q: deal(asked, 5, day, "rare") }),
    play(el, q, p, api) {
      p.a = p.a || []; const pts = (a) => (a.i < 0 ? 0 : rarePts(a.n, a.i));
      if (api.done) { el.innerHTML = `<ul class="g-list">${q.q.map((x, k) => { const a = p.a[k]; return `<li><span>${esc(x.q)}</span><span class="r">${pts(a)}</span><small>${a.i < 0 ? "No answer" : `<b>${esc(a.t)}</b>, ${depth(pts(a))}`} · rarest: ${x.a.slice(-3).reverse().map((y) => esc(y[0])).join(", ")}</small></li>`; }).join("")}</ul>`; return; }
      const k = p.a.length, x = q.q[k];
      if (!p.t0) {
        el.innerHTML = `<div class="g-count"><span>${k + 1} of 5</span><span>${plural(p.a.reduce((s, a) => s + pts(a), 0), "point")}</span></div>${k ? `<p class="g-msg" role="status" style="margin:0 0 14px">${p.a[k - 1].i < 0 ? `<span class="no">No answer that time.</span>` : `<span class="ok">${esc(p.a[k - 1].t)}: ${pts(p.a[k - 1])} points</span>, ${depth(pts(p.a[k - 1]))}.`} The rarest was ${esc(q.q[k - 1].a[q.q[k - 1].a.length - 1][0])}.</p>` : ""}<button class="tv-btn tv-btn--primary tv-btn--lg" type="button" id="go">${k ? "Next question" : "Start the clock"}</button>`;
        el.querySelector("#go").addEventListener("click", () => { p.t0 = Date.now(); api.save(); G[8].play(el, q, p, api); el.querySelector("input").focus({ preventScroll: true }); }); return;
      }
      el.innerHTML = `<div class="g-count"><span>${k + 1} of 5</span><span id="s"></span></div><div class="clock"><i></i></div><p class="g-q">${esc(x.q)}</p><form class="g-form"><input class="tv-input" aria-label="Your answer" placeholder="Your answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="tv-btn tv-btn--primary">Lock in</button></form><p class="g-msg" id="msg" role="status"></p><button class="tv-btn tv-btn--ghost" type="button" id="skip">Skip</button>`;
      let timer = 0; const end = (a) => { clearInterval(timer); p.a.push(a); delete p.t0; api.save(); if (p.a.length < 5) G[8].play(el, q, p, api); else api.finish(mean(p.a.map(pts)), p.a.map((b) => (b.i < 0 ? "🟥" : pts(b) >= 85 ? "💎" : box(pts(b)))).join("")); };
      const tick = () => { const left = Math.max(0, SECS - (Date.now() - p.t0) / 1000); el.querySelector(".clock i").style.width = (left / SECS) * 100 + "%"; el.querySelector("#s").textContent = Math.ceil(left) + " s"; if (left <= 0) end({ i: -1 }); };
      timer = setInterval(tick, 200); api.onLeave(() => clearInterval(timer)); const inp = el.querySelector("input");
      el.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); if (!inp.value.trim()) return; const i = match(inp.value, x.a); if (i < 0) { el.querySelector("#msg").innerHTML = `<span class="no">“${esc(inp.value.trim().slice(0, 40))}” isn't on the list. Try another.</span>`; inp.select(); return; } end({ i, n: x.a.length, t: x.a[i][0] }); });
      el.querySelector("#skip").addEventListener("click", () => end({ i: -1 })); tick();
    }
  });

  G.push({
    id: "time", name: "Timeline", group: "Knowledge", blurb: "Put history in order", more: ["troptrivia", "More questions in Trivia"],
    icon: '<path d="M3 12h18"/><circle cx="7" cy="12" r="2.2" fill="currentColor"/><circle cx="16" cy="12" r="2.2" fill="currentColor"/><path d="M7 9V5"/><path d="M16 15v4"/>',
    how: "Place each event before, between or after the ones that are already there.",
    make: (day) => ({ e: deal(D.events, 8, day, "time") }),
    play(el, q, p, api) {
      p.o = p.o || []; const k = p.o.length + 1, line = q.e.slice(0, api.done ? 8 : k).map((e, i) => ({ ...e, i })).sort((a, b) => a.y - b.y), next = q.e[k];
      const slot = (i) => (api.done || !next ? `<div class="gap"></div>` : `<button type="button" class="slot" data-s="${i}">${i === 0 ? "Before this" : i === line.length ? "After this" : "In between"}</button>`);
      el.innerHTML = `<div class="g-count"><span>${p.o.length} of 7 placed</span><span>${p.o.filter(Boolean).length} right</span></div>${api.done || !next ? "" : `${p.o.length ? `<p class="g-msg" style="margin:0 0 10px" role="status">${p.o[k - 2] ? `<span class="ok">Right,</span>` : `<span class="no">No,</span>`} that was ${year(q.e[k - 1].y)}.</p>` : ""}<div class="now">${esc(next.t)}</div>`}<div class="tl">${line.map((e, i) => `${slot(i)}<div class="ev ${e.i ? (p.o[e.i - 1] ? "ok2" : "no2") : ""}"><b>${year(e.y)}</b><span>${esc(e.t)}</span></div>`).join("")}${slot(line.length)}</div>`;
      if (api.done) return;
      el.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => {
        const s = +b.dataset.s, ok = (s === 0 || line[s - 1].y <= next.y) && (s === line.length || line[s].y >= next.y); p.o.push(ok ? 1 : 0); api.save();
        if (p.o.length >= 7) return api.finish(Math.round((100 * p.o.filter(Boolean).length) / 7), p.o.map((x) => (x ? "🟩" : "🟥")).join("")); G[9].play(el, q, p, api);
      }));
    }
  });

  const guessPts = (g, v) => { const e = Math.abs(Math.log(g / v)); return e < 0.035 ? 100 : Math.round(100 * Math.exp(-1.5 * e)); };
  const tidy = (v) => { const k = 10 ** (Math.floor(Math.log10(v)) - 1); return +(Math.round(v / k) * k).toPrecision(2); };
  G.push({
    id: "size", name: "Ballpark", group: "Knowledge", blurb: "How tall, how far, how many?", more: ["tropunits", "Convert units in TropUnits"],
    icon: '<rect x="2.5" y="8" width="19" height="8" rx="1.8"/><path d="M7 8v3"/><path d="M12 8v4.5"/><path d="M17 8v3"/>',
    how: "Slide to your best guess. You don't need to be exact: close already scores well.",
    make(day) { const r = rng("size" + day); return { q: deal(D.sizes, 6, day, "size").map((x) => ({ ...x, at: 0.18 + 0.64 * r() })) }; },
    play(el, q, p, api) {
      p.a = p.a || [];
      if (api.done) { el.innerHTML = `<ul class="g-list">${q.q.map((x, i) => `<li><span>${esc(x.q)}</span><span class="r">${guessPts(p.a[i], x.v)}</span><small><b>${num(x.v)} ${esc(x.u)}</b> · you said ${num(p.a[i])}</small></li>`).join("")}</ul>`; return; }
      const i = p.a.length, x = q.q[i], span = Math.log(200), lo = Math.log(x.v) - x.at * span, val = (t) => tidy(Math.exp(lo + (t / 1000) * span)); let locked = false;
      el.innerHTML = `<div class="g-count"><span>${i + 1} of 6</span><span>${plural(p.a.reduce((s, a, k) => s + guessPts(a, q.q[k].v), 0), "point")}</span></div><p class="g-q">${esc(x.q)}</p><p class="big"><span id="v"></span> <span style="font-size:.5em;font-weight:600">${esc(x.u)}</span></p><input class="sl" type="range" min="0" max="1000" value="500" aria-label="Your guess"><button class="tv-btn tv-btn--primary" type="button" id="go">Lock it in</button><p class="g-msg" id="msg" role="status"></p>`;
      const s = el.querySelector(".sl"), b = el.querySelector("#go"), show = () => { const t = num(val(+s.value)); el.querySelector("#v").textContent = t; s.setAttribute("aria-valuetext", `${t} ${x.u}`); }; show(); s.addEventListener("input", show);
      b.addEventListener("click", () => {
        if (locked) return p.a.length < 6 ? G[10].play(el, q, p, api) : api.finish(mean(p.a.map((a, k) => guessPts(a, q.q[k].v))), p.a.map((a, k) => box(guessPts(a, q.q[k].v))).join(""));
        locked = true; s.disabled = true; const g = val(+s.value), n = guessPts(g, x.v); p.a.push(g); api.save();
        el.querySelector("#msg").innerHTML = `It's <b>${num(x.v)} ${esc(x.u)}</b>. <span class="${n >= 60 ? "ok" : ""}">${plural(n, "point")}.</span>`; b.textContent = i === 5 ? "See my score" : "Next one";
      });
    }
  });

  /* ==== Logic ==== */
  const N = 7, ring = (i) => { const r = Math.floor(i / N), c = i % N, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && r + a >= 0 && r + a < N && c + b >= 0 && c + b < N) o.push((r + a) * N + c + b); return o; };
  const side = (i) => ring(i).filter((j) => Math.floor(i / N) === Math.floor(j / N) || i % N === j % N);
  function lanterns(reg, max) { // every way to place them, up to max
    const found = [], put = []; const go = (r, cols, regs) => { if (found.length >= max) return; if (r === N) return found.push(put.slice()); for (let c = 0; c < N; c++) { const i = r * N + c; if (cols & (1 << c) || regs & (1 << reg[i]) || (r && Math.abs(put[r - 1] - c) < 2)) continue; put[r] = c; go(r + 1, cols | (1 << c), regs | (1 << reg[i])); } }; go(0, 0, 0); return found;
  }
  G.push({
    id: "lamp", name: "Lanterns", group: "Logic and senses", blurb: "One in every row, column and colour", more: ["tropsudoku", "More logic in Sudoku"],
    icon: '<path d="M9 3h6"/><path d="M12 3v3"/><path d="M8 6h8l1.5 5L16 18H8l-1.5-7z"/><path d="M9 21h6"/><path d="M12 10v4"/>',
    how: "Place seven lanterns: one in every row, every column and every colour. They may not touch, not even at the corners. Tap once for a dot, twice for a lantern. There's always exactly one solution.",
    make(day) {
      const r = rng("lamp" + day);
      for (;;) {
        const cols = shuffle([0, 1, 2, 3, 4, 5, 6], r); if (cols.some((c, i) => i && Math.abs(c - cols[i - 1]) < 2)) continue;
        const reg = Array(49).fill(-1); cols.forEach((c, i) => (reg[i * N + c] = i)); let free = 42;
        while (free) { const i = int(r, 0, 48); if (reg[i] >= 0) continue; const near = side(i).map((j) => reg[j]).filter((x) => x >= 0); if (near.length) { reg[i] = near[int(r, 0, near.length - 1)]; free--; } }
        for (let k = 0; k < 60; k++) { // take away the other solutions, one square at a time
          const all = lanterns(reg, 2); if (all.length === 1) return { reg, s: cols };
          const other = all.find((x) => x.some((c, i) => c !== cols[i])), cells = shuffle(other.map((c, i) => i * N + c).filter((i) => cols[Math.floor(i / N)] !== i % N), r); let moved = false;
          for (const i of cells) { const opts = side(i).map((j) => reg[j]).filter((x) => x !== reg[i]); for (const x of shuffle(opts, r)) { const was = reg[i]; reg[i] = x; if (whole(reg, was)) { moved = true; break; } reg[i] = was; } if (moved) break; }
          if (!moved) break;
        }
      }
    },
    play(el, q, p, api) {
      p.c = p.c || Array(49).fill(0); p.t = p.t || 0; p.h = p.h || 0; const HUES = [4, 40, 95, 165, 205, 265, 325];
      const LAMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 5.5a3.5 3.5 0 0 1 7 0"/><path d="M7 7h10l1.5 11h-13z" fill="#fff3b0"/><path d="M6 21h12"/><path d="M12 10.5v4"/></svg>', cells = api.done ? p.c.map((_, i) => (q.s[Math.floor(i / N)] === i % N ? 2 : 0)) : p.c;
      const on = () => cells.map((v, i) => (v === 2 ? i : -1)).filter((i) => i >= 0), clash = () => { const o = on(); return new Set(o.filter((i) => o.some((j) => i !== j && (Math.floor(i / N) === Math.floor(j / N) || i % N === j % N || q.reg[i] === q.reg[j] || ring(i).includes(j))))); };
      const clock = () => `${Math.floor(p.t / 60)}:${String(p.t % 60).padStart(2, "0")}`;
      el.innerHTML = `<div class="g-count"><span id="t">${clock()}</span><span id="n"></span></div><div class="lan">${cells.map((_, i) => `<button type="button" data-i="${i}" style="--h:${HUES[q.reg[i]]}" class="${i % N < N - 1 && q.reg[i] !== q.reg[i + 1] ? "r" : ""} ${i < 42 && q.reg[i] !== q.reg[i + N] ? "b" : ""}" ${api.done ? "disabled" : ""}></button>`).join("")}</div>${api.done ? "" : `<div class="tv-row" style="justify-content:center"><button class="tv-btn" type="button" id="hint">Hint (−10)</button><button class="tv-btn" type="button" id="clear">Clear</button><button class="tv-btn tv-btn--ghost" type="button" id="stop">Give up</button></div>`}`;
      const btn = [...el.querySelectorAll("[data-i]")];
      const draw = () => { const bad = clash(); btn.forEach((b, i) => { const v = cells[i], h = v === 2 ? LAMP : v === 1 ? "•" : ""; if (b.dataset.v !== String(v)) { b.innerHTML = h; b.dataset.v = v; } b.classList.toggle("bad", bad.has(i)); b.setAttribute("aria-label", `Row ${Math.floor(i / N) + 1}, column ${(i % N) + 1}, colour ${q.reg[i] + 1}${v === 2 ? ", lantern" : v === 1 ? ", dot" : ""}${bad.has(i) ? ", clashes" : ""}`); }); el.querySelector("#n").textContent = `${on().length} of 7`; return bad; };
      draw(); if (api.done) return;
      const timer = setInterval(() => { if (document.hidden) return; p.t++; el.querySelector("#t").textContent = clock(); if (p.t % 10 === 0) api.save(); }, 1000); api.onLeave(() => { clearInterval(timer); api.save(); });
      const check = () => { const bad = draw(); api.save(); if (on().length === 7 && !bad.size) { clearInterval(timer); const s = Math.max(40, 100 - Math.max(0, Math.ceil((p.t - 120) / 8)) - 10 * p.h); api.finish(s, `🏮 ${clock()}${p.h ? " " + "💡".repeat(p.h) : ""}`); } };
      el.querySelector(".lan").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const i = +b.dataset.i; p.c[i] = (p.c[i] + 1) % 3; check(); });
      el.querySelector(".lan").addEventListener("keydown", (e) => { const i = +e.target.dataset.i, d = { ArrowUp: -N, ArrowDown: N, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); if (btn[i + d]) btn[i + d].focus(); });
      el.querySelector("#clear").addEventListener("click", () => { p.c.fill(0); check(); });
      el.querySelector("#hint").addEventListener("click", () => { const wrong = on().filter((i) => q.s[Math.floor(i / N)] !== i % N); p.h++; if (wrong.length) { p.c[wrong[0]] = 1; toast("That lantern was in the wrong place"); } else { const r = q.s.findIndex((c, i) => p.c[i * N + c] !== 2); p.c[r * N + q.s[r]] = 2; } check(); });
      el.querySelector("#stop").addEventListener("click", () => { clearInterval(timer); api.finish(0, "🏳️"); });
    }
  });
  function whole(reg, k) { const all = reg.map((x, i) => (x === k ? i : -1)).filter((i) => i >= 0); if (!all.length) return false; const seen = new Set([all[0]]), todo = [all[0]]; while (todo.length) side(todo.pop()).forEach((j) => { if (reg[j] === k && !seen.has(j)) { seen.add(j); todo.push(j); } }); return seen.size === all.length; }

  const OPS = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
  G.push({
    id: "make", name: "Make It", group: "Logic and senses", blurb: "Six numbers, one target", more: ["tropunits", "More maths in TropUnits"],
    icon: '<path d="M4 8h7"/><path d="M7.5 4.500v7"/><path d="M14 8h6"/><path d="M5 15l5 5"/><path d="M10 15l-5 5"/><path d="M14 17.500h6"/><circle cx="17" cy="14.8" r=".9" fill="currentColor" stroke="none"/><circle cx="17" cy="20.2" r=".9" fill="currentColor" stroke="none"/>',
    how: "Tap a number, then + − × ÷, then another number. Reach the target, or get as close as you can. You don't have to use all six. No fractions and nothing below zero.",
    make(day) {
      const r = rng("make" + day);
      for (;;) {
        const nums = shuffle([25, 50, 75, 100], r).slice(0, 2).concat(shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 4)), have = shuffle(nums, r), how = [];
        for (let k = 0; k < 4; k++) { // a real solution, played backwards for the answer
          const a = have.splice(int(r, 0, have.length - 1), 1)[0], b = have.splice(int(r, 0, have.length - 1), 1)[0], hi = Math.max(a, b), lo = Math.min(a, b), can = Object.keys(OPS).filter((o) => { const v = OPS[o](hi, lo); return Number.isInteger(v) && v > 0 && v < 2000 && v !== hi && v !== lo && !((o === "×" || o === "÷") && lo === 1); });
          if (!can.length) break; const o = can[int(r, 0, can.length - 1)], v = OPS[o](hi, lo); how.push([hi, o, lo, v]); have.push(v);
        }
        const t = how.length === 4 && how[3][3]; if (!t || t < 101 || t > 999 || nums.includes(t)) continue;
        const need = new Set([3]), use = []; for (let k = 3; k >= 0; k--) if (need.has(k)) { use.unshift(how[k]); [how[k][0], how[k][2]].forEach((v) => { for (let j = k - 1; j >= 0; j--) if (how[j][3] === v && !need.has(j)) { need.add(j); break; } }); }
        if (use.length >= 3) return { n: nums.sort((a, b) => b - a), t, how: use };
      }
    },
    play(el, q, p, api) {
      p.s = p.s || []; let a = -1, op = "";
      const tiles = () => { const t = q.n.slice(); p.s.forEach(([i, o, j]) => { t[j] = OPS[o](t[i], t[j]); t[i] = null; }); return t; };
      const text = () => { const t = q.n.slice(); return p.s.map(([i, o, j]) => { const v = OPS[o](t[i], t[j]), s = `${t[i]} ${o} ${t[j]} = ${v}`; t[j] = v; t[i] = null; return s; }); };
      const best = () => { const seen = q.n.concat(text().map((s) => +s.split("= ")[1])); return seen.reduce((x, y) => (Math.abs(y - q.t) < Math.abs(x - q.t) ? y : x)); };
      const score = (v) => { const d = Math.abs(v - q.t); return d ? Math.max(0, 80 - 6 * d) : 100; };
      const end = () => { const b = best(); api.finish(score(b), b === q.t ? "🎯" : `±${Math.abs(b - q.t)}`); };
      const draw = () => {
        const t = tiles();
        el.innerHTML = `<p class="tv-small" style="text-align:center;margin:0">Make</p><p class="big" style="margin-top:0">${q.t}</p>${api.done ? `<p class="steps"><b>Yours:</b><br>${text().join("<br>") || "nothing yet"}</p><p class="steps"><b>One way:</b><br>${q.how.map(([x, o, y, v]) => `${x} ${o} ${y} = ${v}`).join("<br>")}</p>` : `<div class="nums">${t.map((v, i) => `<button type="button" data-n="${i}" aria-pressed="${i === a}" ${v === null ? "disabled aria-hidden=true" : ""}>${v === null ? "" : v}</button>`).join("")}</div><div class="ops">${Object.keys(OPS).map((o) => `<button type="button" data-o="${o}" aria-pressed="${o === op}" aria-label="${{ "+": "plus", "−": "minus", "×": "times", "÷": "divided by" }[o]}">${o}</button>`).join("")}</div><div class="tv-row"><button class="tv-btn" type="button" id="undo" ${p.s.length ? "" : "disabled"}>Undo</button><button class="tv-btn" type="button" id="reset" ${p.s.length ? "" : "disabled"}>Start over</button><button class="tv-btn tv-btn--ghost" type="button" id="end">Stop with ${best()}</button></div><p class="steps">${text().join("<br>")}</p>`}`;
      };
      draw(); if (api.done) return;
      el.onclick = (e) => {
        const n = e.target.closest("[data-n]"), o = e.target.closest("[data-o]");
        if (o) { op = op === o.dataset.o ? "" : o.dataset.o; return draw(); }
        if (n) {
          const i = +n.dataset.n; if (a === i) { a = -1; op = ""; return draw(); } if (a < 0 || !op) { a = i; return draw(); }
          const t = tiles(), v = OPS[op](t[a], t[i]); if (!Number.isInteger(v)) return toast(`${t[a]} ÷ ${t[i]} isn't a whole number`); if (v <= 0) return toast("That goes to zero or below");
          p.s.push([a, op, i]); a = i; op = ""; api.save(); if (v === q.t) { el.onclick = null; return end(); } return draw();
        }
        if (e.target.closest("#undo")) p.s.pop(); else if (e.target.closest("#reset")) p.s = []; else if (e.target.closest("#end")) { el.onclick = null; return end(); } else return;
        a = -1; op = ""; api.save(); draw();
      };
      api.onLeave(() => { el.onclick = null; });
    }
  });

  /* ==== Senses ==== */
  const bell = (e, tol) => Math.round(100 * Math.exp(-0.5 * (e / tol) ** 2)), TAU = Math.PI * 2;
  const hsl = (h, l) => `hsl(${h} 68% ${l}%)`;
  // each test: set(r) the task, run(el, task, done(guess, points, text), api)
  const EYE = {
    count: {
      name: "Count", set: (r) => { const n = int(r, 24, 90), d = []; while (d.length < n) { const x = 6 + 88 * r(), y = 5 + 50 * r(); if (d.every(([a, b]) => Math.hypot(a - x, b - y) > 3.4)) d.push([+x.toFixed(1), +y.toFixed(1)]); } return { n, d }; },
      run(el, t, done) {
        el.innerHTML = `<p class="g-q">How many dots? You get two seconds.</p><div class="eye"><svg viewBox="0 0 100 60" aria-label="Dots"></svg><div class="cover"><button class="tv-btn tv-btn--primary" type="button" id="go">Show the dots</button></div></div><div id="ans" hidden><p class="big" id="v">50</p><input class="sl" type="range" min="10" max="120" value="50" aria-label="Number of dots"><button class="tv-btn tv-btn--primary" type="button" id="ok">That many</button></div>`;
        const svg = el.querySelector("svg"), s = el.querySelector(".sl");
        el.querySelector("#go").addEventListener("click", () => { el.querySelector(".cover").hidden = true; svg.innerHTML = t.d.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="var(--tv-accent)"/>`).join(""); setTimeout(() => { svg.innerHTML = ""; el.querySelector("#ans").hidden = false; }, 2000); });
        s.addEventListener("input", () => { el.querySelector("#v").textContent = s.value; }); el.querySelector("#ok").addEventListener("click", () => done(bell(Math.abs(s.value - t.n) / t.n, 0.18), `${t.n} dots, you said ${s.value}`));
      }
    },
    angle: {
      name: "Angle", set: (r) => { let a; do a = int(r, 20, 340); while (a % 45 < 6 || a % 45 > 39); return { a }; },
      run(el, t, done) {
        el.innerHTML = `<p class="g-q">Open the angle to ${t.a}°</p><div class="eye"><svg viewBox="0 0 100 64" style="cursor:grab" role="img" aria-label="Drag the line"></svg></div><input class="sl" type="range" min="1" max="359" value="60" aria-label="Turn the line"><button class="tv-btn tv-btn--primary" type="button" id="ok">That's it</button>`;
        const svg = el.querySelector("svg"), s = el.querySelector(".sl"), draw = () => { const v = +s.value, w = (v * TAU) / 360, x = (l) => 50 + l * Math.cos(w), y = (l) => 32 - l * Math.sin(w); svg.innerHTML = `<path d="M50 32L58 32A8 8 0 ${v > 180 ? 1 : 0} 0 ${x(8)} ${y(8)}Z" fill="var(--tv-accent-soft)"/><path d="M50 32H78" stroke="var(--tv-text-2)" stroke-width="1.4" stroke-linecap="round"/><path d="M50 32L${x(27)} ${y(27)}" stroke="var(--tv-accent)" stroke-width="1.8" stroke-linecap="round"/><circle cx="${x(27)}" cy="${y(27)}" r="3" fill="var(--tv-accent)"/>`; s.setAttribute("aria-valuetext", "turned"); };
        draw(); s.addEventListener("input", draw); drag(svg, (x, y) => { let a = (Math.atan2(32 - y * 64, x * 100 - 50) * 360) / TAU; if (a < 0) a += 360; s.value = Math.max(1, Math.min(359, Math.round(a))); draw(); });
        el.querySelector("#ok").addEventListener("click", () => done(bell(Math.abs(s.value - t.a), 9), `${t.a}°, yours was ${s.value}°`));
      }
    },
    split: {
      name: "Split", set: (r) => { let p; do p = int(r, 7, 93); while (p % 25 < 3 || p % 25 > 22); return { p }; },
      run(el, t, done) {
        el.innerHTML = `<p class="g-q">Put the mark at ${t.p}% of the line</p><div class="eye"><svg viewBox="0 0 100 30" style="cursor:ew-resize" role="img" aria-label="Drag the mark"></svg></div><input class="sl" type="range" min="0" max="1000" value="500" aria-label="Move the mark"><button class="tv-btn tv-btn--primary" type="button" id="ok">There</button>`;
        const svg = el.querySelector("svg"), s = el.querySelector(".sl"), draw = () => { const x = 6 + (88 * s.value) / 1000; svg.innerHTML = `<path d="M6 15H94" stroke="var(--tv-text-2)" stroke-width="1.4"/><path d="M6 11v8M94 11v8" stroke="var(--tv-text-2)" stroke-width="1.4"/><path d="M${x} 6v18" stroke="var(--tv-accent)" stroke-width="2" stroke-linecap="round"/>`; s.setAttribute("aria-valuetext", "moved"); };
        draw(); s.addEventListener("input", draw); drag(svg, (x) => { s.value = Math.max(0, Math.min(1000, ((x * 100 - 6) / 88) * 1000)); draw(); });
        el.querySelector("#ok").addEventListener("click", () => done(bell(Math.abs(s.value / 10 - t.p), 4), `${t.p}%, yours was ${Math.round(s.value / 10)}%`));
      }
    },
    shade: {
      name: "Shade", set: (r) => ({ h: int(r, 0, 359), l: int(r, 38, 74) }),
      run(el, t, done) {
        el.innerHTML = `<p class="g-q">Remember this colour, then mix it again</p><div class="sw2" style="grid-template-columns:1fr"><div id="c" style="background:var(--tv-raised)"><button class="tv-btn tv-btn--primary" type="button" id="go">Show it for 3 seconds</button></div></div><div id="ans" hidden><label class="tv-small">Colour<input class="sl" id="h" type="range" min="0" max="359" value="180"></label><label class="tv-small">Light or dark<input class="sl" id="l" type="range" min="25" max="85" value="55"></label><button class="tv-btn tv-btn--primary" type="button" id="ok">That's the one</button></div>`;
        const c = el.querySelector("#c"), h = el.querySelector("#h"), l = el.querySelector("#l"), mix = () => { c.style.background = hsl(h.value, l.value); };
        el.querySelector("#go").addEventListener("click", () => { c.innerHTML = ""; c.style.background = hsl(t.h, t.l); setTimeout(() => { el.querySelector("#ans").hidden = false; mix(); }, 3000); }); [h, l].forEach((x) => x.addEventListener("input", mix));
        el.querySelector("#ok").addEventListener("click", () => { const d = Math.abs(h.value - t.h), e = Math.hypot(Math.min(d, 360 - d) / 22, Math.abs(l.value - t.l) / 9); done(bell(e, 1), "left is the original, right is yours", `<div class="sw2"><div style="background:${hsl(t.h, t.l)}">Original</div><div style="background:${hsl(h.value, l.value)}">Yours</div></div>`); });
      }
    },
    land: {
      name: "Land", set: (r) => { const v = 34 + 12 * r(), a = (48 + 20 * r()) * (Math.PI / 180), g = 22; return { vx: v * Math.cos(a), vy: v * Math.sin(a), g }; },
      run(el, t, done, api) {
        const T = (2 * t.vy) / t.g, X = 6 + t.vx * T, k = Math.min(1, 92 / X), H = 52; // scaled so it always lands on the board
        const at = (s) => [6 + (X * k - 6) * (s / T), H - (t.vy * s - (t.g * s * s) / 2) * k * 0.9];
        el.innerHTML = `<p class="g-q">Where will the ball land? Tap the ground.</p><div class="eye"><svg viewBox="0 0 100 60" role="img" aria-label="A ball in the air"></svg><div class="cover"><button class="tv-btn tv-btn--primary" type="button" id="go">Throw it</button></div></div><input class="sl" type="range" min="0" max="1000" value="500" aria-label="Landing place" hidden><button class="tv-btn tv-btn--primary" type="button" id="ok" hidden>It lands here</button>`;
        const svg = el.querySelector("svg"), s = el.querySelector(".sl"), ok = el.querySelector("#ok"), floor = `<path d="M0 ${H + 2}H100" stroke="var(--tv-text-2)" stroke-width="1"/>`, ball = (x, y, c) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${c || "var(--tv-accent)"}"/>`; svg.innerHTML = floor + ball(...at(0)); let ready = false, raf = 0; api.onLeave(() => cancelAnimationFrame(raf));
        const mark = () => { const x = s.value / 10; svg.innerHTML = floor + `<path d="M${x} ${H - 5}v7M${x - 2} ${H - 1}l2 3 2-3" stroke="var(--tv-accent)" stroke-width="1.4" fill="none"/>`; };
        el.querySelector("#go").addEventListener("click", () => { el.querySelector(".cover").hidden = true; const t0 = performance.now(), f = (now) => { const u = Math.max(0, (now - t0) / 1000) * 1.7; if (u > T * 0.45) { ready = true; s.hidden = ok.hidden = false; return mark(); } svg.innerHTML = floor + ball(...at(u)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); });
        s.addEventListener("input", mark); drag(svg, (x) => { if (ready) { s.value = Math.max(0, Math.min(1000, x * 1000)); mark(); } });
        ok.addEventListener("click", () => { const x = X * k, g = s.value / 10; done(bell(Math.abs(g - x), 6), Math.abs(g - x) < 1 ? "right on the spot" : `${Math.round(Math.abs(g - x))}% of the field too ${g > x ? "far" : "short"}`, `<div class="eye"><svg viewBox="0 0 100 60">${floor}<path d="${Array.from({ length: 41 }, (_, i) => (i ? "L" : "M") + at((T * i) / 40).join(" ")).join("")}" fill="none" stroke="var(--tv-text-3)" stroke-width=".800" stroke-dasharray="2 2"/>${ball(x, H, "var(--tv-ok)")}${ball(g, H)}</svg></div>`); });
      }
    },
    beat: {
      name: "Beat", set: (r) => ({ ms: int(r, 420, 900) }),
      run(el, t, done, api) {
        el.innerHTML = `<p class="g-q">Four beats, then keep the same rhythm for eight taps</p><button class="pad" type="button">Start the beat</button>`;
        const pad = el.querySelector(".pad"); let st = 0, taps = [], ac = null; const waits = []; api.onLeave(() => { waits.forEach(clearTimeout); if (ac) ac.close().catch(() => {}); });
        const blip = (f) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.1); };
        const flash = () => { pad.classList.add("hit"); waits.push(setTimeout(() => pad.classList.remove("hit"), 110)); };
        const press = () => {
          if (st === 0) { st = 1; try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} pad.textContent = "Listen…"; for (let i = 0; i < 4; i++) waits.push(setTimeout(() => { flash(); blip(660); if (i === 3) { st = 2; pad.textContent = "Now you, 8 taps"; } }, 600 + i * t.ms)); return; }
          if (st !== 2) return; taps.push(performance.now()); flash(); blip(440); pad.textContent = String(8 - taps.length);
          if (taps.length === 8) { st = 3; const gaps = taps.slice(1).map((x, i) => x - taps[i]), avg = gaps.reduce((a, b) => a + b, 0) / 7, off = gaps.reduce((a, b) => a + Math.abs(b - t.ms), 0) / 7; if (ac) ac.close().catch(() => {}); ac = null; done(bell(off / t.ms, 0.09), `${Math.round(60000 / t.ms)} beats a minute, you kept ${Math.round(60000 / avg)}`); }
        };
        pad.addEventListener("pointerdown", (e) => { e.preventDefault(); if (st) press(); }); pad.addEventListener("click", (e) => { if (!st || (e.detail === 0 && st === 2)) press(); });
      }
    }
  };
  function drag(svg, fn) { let on = false; const go = (e) => { const r = svg.getBoundingClientRect(); fn((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }; svg.addEventListener("pointerdown", (e) => { on = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} go(e); }); svg.addEventListener("pointermove", (e) => on && go(e)); ["pointerup", "pointercancel"].forEach((k) => svg.addEventListener(k, () => (on = false))); }
  G.push({
    id: "eye", name: "Eyeball", group: "Logic and senses", blurb: "Count, aim and feel without a ruler", more: ["tropbench", "More tests in TropBench"],
    icon: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    how: "Five quick tests of your eye and your timing: things like counting dots, judging an angle or keeping a beat.",
    make(day) { const r = rng("eye" + day); return { q: shuffle(Object.keys(EYE), r).slice(0, 5).map((k) => ({ k, t: EYE[k].set(r) })) }; },
    play(el, q, p, api) {
      p.a = p.a || [];
      if (api.done) { el.innerHTML = `<ul class="g-list">${q.q.map((x, i) => `<li><span>${EYE[x.k].name}</span><span class="r">${p.a[i].s}</span><small>${esc(p.a[i].t)}</small></li>`).join("")}</ul>`; return; }
      const i = p.a.length, x = q.q[i];
      el.innerHTML = `<div class="g-count"><span>${EYE[x.k].name}, ${i + 1} of 5</span><span>${plural(p.a.reduce((s, a) => s + a.s, 0), "point")}</span></div><div id="t"></div>`;
      EYE[x.k].run(el.querySelector("#t"), x.t, (s, text, extra) => {
        p.a.push({ s, t: text }); api.save();
        el.innerHTML = `<div class="g-count"><span>${EYE[x.k].name}, ${i + 1} of 5</span><span>${plural(p.a.reduce((n, a) => n + a.s, 0), "point")}</span></div>${extra || ""}<p class="big">${s}</p><p style="text-align:center;margin:0 0 16px" role="status">${esc(text[0].toUpperCase() + text.slice(1))}</p><button class="tv-btn tv-btn--primary" type="button" id="next">${i === 4 ? "See my score" : "Next test"}</button>`;
        el.querySelector("#next").addEventListener("click", () => (i < 4 ? G[13].play(el, q, p, api) : api.finish(mean(p.a.map((a) => a.s)), p.a.map((a) => box(a.s)).join(""))));
      }, api);
    }
  });
  G.asked = asked;
  return G;
})();
