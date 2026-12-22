/* TropGames: type race and the map quizzes. Both send friend battles through assets/battle.js:
   the link carries your score and what you played, so your friend gets exactly the same. */
(() => {
  "use strict";
  const TG = window.TG, { TV, esc, state, save, rnd, shuffle, rng, sound, mmss } = TG, W = window.TG_WORDS;
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const after = (t, s, x) => { const vs = TG.B.finish(t, s); return vs || (s > 0 ? TG.B.offer({ t, s, x }) : ""); };

  /* ---- type race: you against a ghost car ---- */
  const tidy = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ");
  TG.add({
    id: "race", name: "Type Race", group: "Race and explore", n: 1, duo: true, wide: true, blurb: "Race your own ghost, or a friend's",
    icon: '<path d="M5 21V4"/><path d="M5 5h13l-2.5 4L18 13H5"/>',
    score: () => (state.bests.race ? state.bests.race + " wpm" : ""),
    battle: { describe: (t) => (t === "race" ? { name: "Type race", unit: "wpm" } : null), valid: (t, x) => Number.isInteger(x) && x >= 0 && x < W.race.length },
    open(host, api) {
      const b = api.battle && !api.battle.again ? api.battle : null;
      let id = b ? b.x : rnd(W.race.length), stop = () => {};
      api.onLeave(() => stop());
      const ready = () => {
        stop();
        const text = W.race[id], mine = state.bests.race, ghost = b ? { name: b.n, wpm: Math.max(5, b.s) } : { name: mine ? "Your best" : "The ghost", wpm: mine || 30 };
        const car = (n, k) => `<div class="lane"><span>${esc(n)}</span><div class="road"><i class="${k}"></i></div></div>`;
        host.innerHTML = `<p class="g-how">Type the text exactly. ${esc(ghost.name)} drives at ${ghost.wpm} words a minute.</p><div class="lanes">${car("You", "me")}${car(ghost.name, "gh")}</div><p class="rtext" aria-live="off"></p><textarea class="tv-input rin" rows="3" aria-label="Type the text here" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Tap Start, then type here" readonly></textarea><div id="rres"></div><div class="tv-row mid"><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Start</button>${b ? "" : '<button class="tv-btn" type="button" data-new>Another text</button>'}</div>`;
        const p = host.querySelector(".rtext"), inp = host.querySelector(".rin"), go = host.querySelector("[data-go]"), me = host.querySelector(".me"), gh = host.querySelector(".gh");
        let t0 = 0, over = false, live = false;
        const good = () => { const v = tidy(inp.value); let i = 0; while (i < v.length && v[i] === text[i]) i++; return [i, v.length]; };
        const paint = () => { const [i, n] = good(); p.innerHTML = `<span class="ok">${esc(text.slice(0, i))}</span><span class="bad">${esc(text.slice(i, n))}</span><span class="cur">${esc(text.slice(Math.max(i, n), Math.max(i, n) + 1))}</span>${esc(text.slice(Math.max(i, n) + 1))}`; me.style.left = `calc(${i / text.length} * (100% - 22px))`; };
        paint();
        ["paste", "drop"].forEach((e) => inp.addEventListener(e, (x) => x.preventDefault()));
        inp.addEventListener("input", () => {
          if (!live || over) { inp.value = ""; return; } sound("tick"); paint();
          const [i] = good(); if (i < text.length) return;
          over = true; stop(); inp.readOnly = true; inp.blur();
          const secs = (performance.now() - t0) / 1000, wpm = Math.max(1, Math.round(text.length / 5 / (secs / 60))), won = wpm >= ghost.wpm;
          const best = TG.record("race", "Finished a type race", wpm, { detail: wpm + " wpm" }); sound(won ? "win" : "ok");
          host.querySelector("#rres").innerHTML = `<div class="stage"><h2>${won ? `You beat ${esc(ghost.name)}!` : `${esc(ghost.name)} got there first`}</h2><div class="word">${wpm} wpm</div><p>${mmss(secs)}${best ? ". A new best!" : ""}</p><div class="tv-row mid">${after("race", wpm, id)}</div></div>`;
          host.querySelector("#rres").scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
        go.addEventListener("click", () => {
          go.hidden = true; const n = host.querySelector("[data-new]"); if (n) n.hidden = true;
          inp.readOnly = false; inp.focus(); let k = 3; inp.placeholder = "Ready… 3";
          const count = setInterval(() => {
            if (--k) { inp.placeholder = "Ready… " + k; sound("tick"); return; }
            clearInterval(count); inp.value = ""; inp.placeholder = "Go!"; sound("go"); live = true; t0 = performance.now();
            const move = setInterval(() => { gh.style.left = `calc(${Math.min(1, (((performance.now() - t0) / 60000) * ghost.wpm * 5) / text.length)} * (100% - 22px))`; }, 100);
            stop = () => clearInterval(move);
          }, 800);
          stop = () => clearInterval(count);
        });
        on(host, "[data-new]", () => { id = (id + 1 + rnd(W.race.length - 1)) % W.race.length; ready(); });
      };
      ready();
    }
  });

  /* ---- map quizzes ---- */
  const AREAS = { world: ["World", null, null], eu: ["Europe", ["Europe"], [[36, -12], [68, 42]]], af: ["Africa", ["Africa"], [[37, -18], [-35, 50]]], as: ["Asia", ["Asia"], [[55, 30], [-9, 140]]], am: ["Americas", ["North America", "South America"], [[65, -125], [-55, -36]]], oc: ["Oceania", ["Oceania"], [[2, 112], [-46, 178]]] };
  const KINDS = { map: ["Find the country", "Tap it on the map"], flag: ["Find the flag", "Pick its flag out of four"], capital: ["Name the capital", "Pick it out of four"] };
  const ROUNDS = 10, LIMIT = 15, X = /^([a-z]+):([a-z0-9]{4,8})$/;
  const okX = (x) => typeof x === "string" && X.test(x) && Object.hasOwn(AREAS, x.split(":")[0]);
  let TD = null;
  const load = async () => { await TG.need("../TropDaily/geo.js"); await TG.need("../TropDaily/kit.js"); await TG.need("flags.js"); TD = window.TD; };
  const questions = (kind, area, seed) => {
    const r = rng(kind + area + seed), regions = AREAS[area][1];
    const pool = TD.C.filter((c) => !regions || regions.includes(c.r)), askable = kind === "map" ? pool.filter((c) => c.s > (area === "oc" ? 400 : 5000)) : pool;
    return shuffle(askable, r).slice(0, ROUNDS).map((c) => ({ c, opts: kind === "map" ? [] : shuffle([c, ...shuffle(pool.filter((o) => o.c !== c.c && o.k !== c.k), r).slice(0, 3)], r) }));
  };
  const inside = (ring, x, y) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit; } return hit; };
  const countryAt = (la, lo) => window.TD_GEO.countries.find((c) => (window.TD_GEO.shapes[c.c] || []).some((packed) => { const ring = TD.unpack(packed); return inside(ring, lo, la) || inside(ring, lo + 360, la) || inside(ring, lo - 360, la); }));
  const flag = (c) => `<img alt="" src="data:image/svg+xml,${encodeURIComponent(window.TG_FLAGS[c.c])}">`;

  TG.add({
    id: "maps", name: "Map Quiz", group: "Race and explore", n: 1, duo: true, wide: true, blurb: "Countries, flags and capitals against the clock",
    icon: '<path d="M9 4L3 6.5v13.500L9 17.500l6 2.500 6-2.500V4L15 6.500 9 4z"/><path d="M9 4v13.500"/><path d="M15 6.500V20"/>',
    score: () => { const v = Math.max(0, ...Object.keys(KINDS).map((k) => state.bests["maps-" + k] || 0)); return v ? v + " pts" : ""; },
    battle: { describe: (t) => (Object.hasOwn(KINDS, t) ? { name: KINDS[t][0], unit: "points" } : null), valid: (t, x) => okX(x) },
    async open(host, api) {
      host.innerHTML = `<p class="tv-small">Loading the map…</p>`;
      try { await load(); } catch (e) { host.innerHTML = `<p class="g-how">The map couldn't load. Check your connection, then open this game again.</p>`; return; }
      if (!host.isConnected) return;
      let stop = () => {}, map = null; const end = () => { stop(); if (map) map.stop(); stop = () => {}; map = null; }; api.onLeave(end);
      const o = (state.opt.maps = state.opt.maps || {}); o.kind = Object.hasOwn(KINDS, o.kind) ? o.kind : "map"; o.area = Object.hasOwn(AREAS, o.area) ? o.area : "world";
      const menu = () => {
        end();
        host.innerHTML = `<p class="g-how">Ten questions, ${LIMIT} seconds each. Faster answers score more.</p><section class="tv-card tv-card--pad"><div class="opts one">${Object.entries(KINDS).map(([k, [n, d]]) => `<button type="button" class="opt ${o.kind === k ? "sel" : ""}" data-kind="${k}" aria-pressed="${o.kind === k}">${n}<small>${d}${state.bests["maps-" + k] ? " · best " + state.bests["maps-" + k] : ""}</small></button>`).join("")}</div><div class="mix" style="margin-top:14px">${Object.entries(AREAS).map(([k, [n]]) => `<button type="button" class="tv-chip" data-area="${k}" aria-pressed="${o.area === k}">${n}</button>`).join("")}</div></section><button class="tv-btn tv-btn--primary tv-btn--lg wide" type="button" data-go>Start</button>`;
        on(host, "[data-kind]", (x) => { o.kind = x.dataset.kind; save(); menu(); }); on(host, "[data-area]", (x) => { o.area = x.dataset.area; save(); menu(); });
        on(host, "[data-go]", () => quiz(o.kind, o.area, Math.random().toString(36).slice(2, 8).padEnd(6, "0")));
      };
      const quiz = (kind, area, seed) => {
        end(); const qs = questions(kind, area, seed); let i = 0, score = 0, right = 0;
        host.innerHTML = `<div class="qhead"><span id="qn"></span><b id="qs"></b></div><div id="qq"></div><div class="tv-progress" style="--p:100%"><i></i></div><div id="qm"></div><div id="qa"></div>`;
        const $ = (s) => host.querySelector(s), good = () => getComputedStyle(document.documentElement).getPropertyValue("--tv-ok").trim(), bad = () => getComputedStyle(document.documentElement).getPropertyValue("--tv-danger").trim();
        let paint = {}, answer = () => {};
        if (kind === "map") map = TD.worldMap($("#qm"), { label: "World map", fill: (c) => paint[c] || "", tap: (la, lo) => answer(la, lo) });
        const home = () => (area === "world" ? map.zoom(0.001) : map.fit(AREAS[area][2]));
        const next = () => {
          if (i >= qs.length) return done();
          const { c, opts } = qs[i]; paint = {}; if (map) home();
          $("#qn").textContent = `${i + 1} of ${qs.length}`; $("#qs").textContent = score + " points";
          $("#qq").innerHTML = kind === "capital" ? `<h2 class="qq">${flag(c)} Capital of ${esc(c.n)}?</h2>` : `<h2 class="qq">${kind === "map" ? "Where is" : "Which flag is"} ${esc(c.n)}?</h2>`;
          $("#qa").innerHTML = kind === "map" ? "" : `<div class="opts ${kind === "flag" ? "flags" : ""}">${opts.map((x, k) => `<button type="button" class="opt" data-o="${k}" ${kind === "flag" ? `aria-label="Flag ${k + 1}"` : ""}>${kind === "flag" ? flag(x) : esc(x.k)}</button>`).join("")}</div>`;
          const t0 = Date.now(); let over = false;
          const settle = (ok, note) => {
            over = true; stop(); const secs = (Date.now() - t0) / 1000; if (ok) { right++; score += 100 + Math.round(100 * Math.max(0, 1 - secs / LIMIT)); } sound(ok ? "ok" : "no"); $("#qs").textContent = score + " points";
            if (map) { paint[c.c] = good(); map.redraw(); if (!ok) map.fit([c.ll], 50); }
            else host.querySelectorAll("[data-o]").forEach((x) => { x.disabled = true; if (opts[+x.dataset.o] === c) x.classList.add("yes"); });
            const n = document.createElement("div"); n.className = "after"; n.innerHTML = `<p><b>${note}</b></p><button class="tv-btn tv-btn--primary" type="button">${i + 1 < qs.length ? "Next" : "See your score"}</button>`; $("#qa").appendChild(n); n.querySelector("button").addEventListener("click", () => { i++; next(); });
          };
          answer = (la, lo) => {
            if (over) return; const [x, y] = map.at(la, lo), [cx, cy] = map.at(...c.ll), hit = countryAt(la, lo);
            if ((hit && hit.c === c.c) || Math.hypot(x - cx, y - cy) < 14) return settle(true, "Yes, that's " + esc(c.n));
            if (!hit) return; // the sea is not an answer
            paint[hit.c] = bad(); settle(false, `That's ${esc(hit.n)}`);
          };
          on($("#qa"), "[data-o]", (x) => { if (over) return; const picked = opts[+x.dataset.o], ok = picked === c; if (!ok) x.classList.add("no"); settle(ok, ok ? "Right" : kind === "flag" ? `That's the flag of ${esc(picked.n)}` : `It's ${esc(c.k)}`); });
          const tick = setInterval(() => { const s = LIMIT - (Date.now() - t0) / 1000; const bar = $(".tv-progress"); if (bar) bar.style.setProperty("--p", Math.max(0, (s / LIMIT) * 100) + "%"); if (s <= 0 && !over) settle(false, "Time's up" + (kind === "capital" ? `. It's ${esc(c.k)}` : "")); }, 200);
          stop = () => clearInterval(tick);
        };
        const done = () => {
          end(); const best = TG.record("maps", KINDS[kind][0], score, { key: "maps-" + kind, detail: `${right}/${qs.length} · ${AREAS[area][0]}` }); sound("win");
          host.innerHTML = `<div class="stage"><p class="k">${KINDS[kind][0]} · ${AREAS[area][0]}</p><div class="word">${score} points</div><p>${right} of ${qs.length} right${best ? ". A new best!" : ""}</p><div class="tv-row mid">${after(kind, score, area + ":" + seed)}<button class="tv-btn" type="button" data-menu>Play again</button></div></div>`;
          on(host, "[data-menu]", menu);
        };
        next();
      };
      const b = api.battle;
      if (b && !b.again) { const [area, seed] = b.x.split(":"); quiz(b.t, area, seed); }
      else { if (b) o.kind = b.t; menu(); }
    }
  });
})();
