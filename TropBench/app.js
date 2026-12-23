/* TropBench — Test your reaction time and memory. Data stays in this browser (localStorage "tropbench.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropbench.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const TESTS = {
    react: { name: "Reaction time", ic: "⚡", d: "Click as soon as the screen turns green. Average of 5.", unit: "ms", low: true, note: (v) => (v < 200 ? "Lightning fast — top tier." : v < 250 ? "Faster than most people (a typical average is about 250–275 ms)." : v < 300 ? "About average." : v < 400 ? "A bit slow — use a mouse, sit up and focus." : "Slow — tired, or a laggy screen?") },
    aim: { name: "Aim trainer", ic: "🎯", d: "Hit 30 targets as fast as you can.", unit: "ms per target", low: true },
    num: { name: "Number memory", ic: "🔢", d: "Remember the longest number you can.", unit: "digits", note: (v) => (v >= 11 ? "Exceptional." : v >= 8 ? "Above average — most people manage about 7." : "Most people manage about 7 digits.") },
    seq: { name: "Sequence memory", ic: "🟦", d: "Repeat a growing pattern of flashing squares.", unit: "level" },
    verbal: { name: "Verbal memory", ic: "📖", d: "Seen this word before, or is it new? 3 lives.", unit: "points" },
    visual: { name: "Visual memory", ic: "🔳", d: "Remember which squares lit up. The grid keeps growing.", unit: "level" },
    chimp: { name: "Chimp test", ic: "🐒", d: "Click the numbers in order — they hide after the first click.", unit: "numbers", note: (v) => (v >= 9 ? "Chimp level! Trained chimpanzees famously do this well." : "") },
    stroop: { name: "Colour clash", ic: "🎨", d: "Click the INK colour, not the word. As many as you can in 30 seconds.", unit: "correct", note: (v) => (v >= 35 ? "Lightning focus." : v >= 25 ? "Sharp – well above average." : v >= 15 ? "Solid. Keep practising." : "The brain loves reading – it's hard to ignore!") },
  };
  const B = window.TropBattle.setup({
    game: "tropbench", box: $("battle"),
    describe: (t) => (Object.hasOwn(TESTS, t) ? { name: TESTS[t].name, unit: TESTS[t].unit, low: TESTS[t].low } : null),
    valid: () => true,
    home: () => home(), play: (b) => open(b.t, true), again: (t) => open(t),
  });
  let state = TV.load(KEY, null) || {};
  state = { scores: {}, ...state };
  Object.keys(TESTS).forEach((k) => (state.scores[k] = state.scores[k] || []));
  const save = () => TV.save(KEY, state);
  const now = () => performance.now();
  const best = (k) => { const v = state.scores[k].map((x) => x.v); return v.length ? (TESTS[k].low ? Math.min(...v) : Math.max(...v)) : null; };
  let curTest = null, cleanup = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); cleanup.push(() => clearTimeout(id)); return id; };
  const stopAll = () => { cleanup.forEach((f) => f()); cleanup = []; };
  const A = () => $("arena");
  const setA = (cls, html) => { A().className = "arena " + (cls || ""); A().innerHTML = html; };
  function record(k, v, extra) {
    state.scores[k].push({ v, d: Date.now(), ...extra }); save();
    TV.log("tropbench", TESTS[k].name, `${v} ${TESTS[k].unit}`);
    stats();
  }
  function result(k, v, sub) {
    const t = TESTS[k], b = best(k);
    const isBest = b === v && state.scores[k].length > 1;
    const vs = B.finish(k, v);
    setA("", `<div><p>${t.name}</p><h2>${v} ${t.unit}</h2>${sub ? `<p>${sub}</p>` : ""}${isBest ? `<p style="color:var(--tv-ok);font-weight:700">🏆 New personal best!</p>` : ""}${t.note && t.note(v) ? `<p class="rank">${t.note(v)}</p>` : ""}${vs}<div class="tv-row" style="justify-content:center"><button class="tv-btn${vs ? "" : " tv-btn--primary"}" type="button" data-again>Try again</button>${!vs && v > 0 ? B.offer({ t: k, s: v }) : ""}</div></div>`);
    A().querySelector("[data-again]").focus();
  }
  function home() {
    stopAll(); curTest = null; B.drop();
    $("home").hidden = false; $("run").hidden = true;
    $("tests").innerHTML = Object.entries(TESTS).map(([k, t]) => { const b = best(k); return `<button class="test" type="button" data-t="${k}"><span class="ic">${t.ic}</span><h3>${t.name}</h3><p>${t.d}</p><div class="best">${b === null ? `<span>Not played yet</span>` : `${b} <span>${t.unit} · best</span>`}</div></button>`; }).join("");
  }
  function open(k, vs) { if (!vs) B.drop(); curTest = k; $("home").hidden = true; $("run").hidden = false; $("tName").textContent = TESTS[k].ic + " " + TESTS[k].name; stats(); RUN[k].intro(); window.scrollTo({ top: 0 }); }
  function stats() {
    const k = curTest; if (!k) return;
    const t = TESTS[k], list = state.scores[k], vals = list.map((x) => x.v), b = best(k);
    const last5 = vals.slice(-5), avg5 = last5.length ? Math.round((last5.reduce((p, q) => p + q, 0) / last5.length) * 10) / 10 : null;
    $("kpis").innerHTML = `<div class="tv-kpi"><span>Best</span><b>${b ?? "—"}</b></div><div class="tv-kpi"><span>Last 5 average</span><b>${avg5 ?? "—"}</b></div><div class="tv-kpi"><span>Tries</span><b>${vals.length}</b></div>${k === "aim" && list.length ? `<div class="tv-kpi"><span>Last accuracy</span><b>${list[list.length - 1].acc}%</b></div>` : ""}`;
    $("dare").hidden = !b;
    const h = vals.slice(-30), mx = Math.max(1, ...h);
    $("hist").innerHTML = h.map((v) => `<i style="height:${(v / mx) * 100}%" title="${v} ${t.unit}"></i>`).join("");
    $("histLabel").textContent = h.length ? `Last ${h.length} tries in ${t.unit} (${t.low ? "lower" : "higher"} is better)` : "No scores yet";
  }
  const intro = (k, btn = "Start") => setA("ready", `<div><div style="font-size:54px">${TESTS[k].ic}</div><h2>${TESTS[k].name}</h2><p>${TESTS[k].d}</p><button class="tv-btn tv-btn--primary" type="button" data-start>${btn}</button></div>`);
  const RUN = {};
  /* ---------- reaction ---------- */
  RUN.react = (() => {
    let phase = "idle", t0 = 0, times = [];
    const next = () => { phase = "wait"; setA("wait", `<div><h2>Wait for green…</h2><p>Round ${times.length + 1} of 5</p></div>`); later(() => { phase = "go"; t0 = now(); setA("go", `<div><h2>CLICK!</h2></div>`); }, 1200 + Math.random() * 2800); };
    return {
      intro() { phase = "idle"; times = []; setA("ready", `<div><div style="font-size:54px">⚡</div><h2>Reaction time</h2><p>When the red screen turns green, click as fast as you can.</p><p class="tv-small">Click anywhere to start</p></div>`); },
      hit() {
        if (phase === "idle" || phase === "done") { times = []; next(); }
        else if (phase === "wait") { stopAll(); phase = "early"; setA("ready", `<div><h2>Too soon!</h2><p>Wait for green. Click to retry this round.</p></div>`); }
        else if (phase === "early" || phase === "between") next();
        else if (phase === "go") {
          const ms = Math.round(now() - t0); times.push(ms);
          if (times.length >= 5) { phase = "done"; const avg = Math.round(times.reduce((a, b) => a + b, 0) / 5); record("react", avg); result("react", avg, times.join(" · ") + " ms"); }
          else { phase = "between"; setA("ready", `<div><h2>${ms} ms</h2><p>Click to keep going</p></div>`); }
        }
      },
    };
  })();
  /* ---------- aim ---------- */
  RUN.aim = (() => {
    let on = false, left = 0, hits = 0, miss = 0, t0 = 0, raf = 0;
    const place = () => { A().querySelectorAll(".target").forEach((t) => t.remove()); const r = A().getBoundingClientRect(); const t = document.createElement("div"); t.className = "target"; t.style.left = 40 + Math.random() * Math.max(10, r.width - 80) + "px"; t.style.top = 70 + Math.random() * Math.max(10, r.height - 110) + "px"; A().appendChild(t); };
    const hud = () => { A().querySelector("#aLeft").textContent = `${left} left`; };
    return {
      intro() { on = false; intro("aim"); },
      start() { on = true; left = 30; hits = 0; miss = 0; t0 = now(); setA("", `<div class="hud"><span id="aLeft"></span><span id="aTime"></span></div>`); A().style.cursor = "crosshair"; hud(); place(); const tick = () => { if (!on) return; const el = A().querySelector("#aTime"); if (el) el.textContent = ((now() - t0) / 1000).toFixed(2) + " s"; raf = requestAnimationFrame(tick); }; tick(); cleanup.push(() => { on = false; cancelAnimationFrame(raf); A().style.cursor = ""; }); },
      hit(e) {
        if (!on) return;
        if (e.target.classList.contains("target")) { hits++; left--; if (left <= 0) { on = false; cancelAnimationFrame(raf); A().style.cursor = ""; const total = now() - t0, per = Math.round(total / 30), acc = Math.round((hits / (hits + miss)) * 100); record("aim", per, { acc }); result("aim", per, `${(total / 1000).toFixed(2)} s total · ${acc}% accuracy`); } else { hud(); place(); } }
        else miss++;
      },
    };
  })();
  /* ---------- number memory ---------- */
  RUN.num = (() => {
    let lvl = 1, n = "";
    function show() {
      n = Array.from({ length: lvl }, (_, i) => (i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10))).join("");
      const ms = 1000 + lvl * 600;
      setA("", `<div style="width:100%"><p>Level ${lvl}</p><div class="digits">${n}</div><div class="tv-progress" style="--p:100%;margin:16px auto 0;max-width:320px" id="nBar"><i></i></div></div>`);
      const bar = $("nBar"), t0 = now();
      const step = () => { if (!bar.isConnected) return; const p = Math.max(0, 1 - (now() - t0) / ms); bar.style.setProperty("--p", p * 100 + "%"); if (p > 0) requestAnimationFrame(step); else ask(); };
      requestAnimationFrame(step);
    }
    function ask() { setA("", `<form id="nForm" style="width:min(100%,360px)" class="tv-stack"><p>What was the number?</p><input class="tv-input" id="nIn" inputmode="numeric" autocomplete="off" style="font:700 24px var(--tv-mono);text-align:center;height:56px" aria-label="Number"><button class="tv-btn tv-btn--primary" type="submit">Submit</button></form>`); $("nIn").focus(); $("nForm").addEventListener("submit", (e) => { e.preventDefault(); check($("nIn").value); }); }
    function check(v) {
      if (v.replace(/\D/g, "") === n) { setA("", `<div><p>Level ${lvl}</p><h2 style="color:var(--tv-ok)">Correct!</h2><div class="digits" style="font-size:26px">${n}</div><button class="tv-btn tv-btn--primary" type="button" id="nNext">Next level</button></div>`); lvl++; $("nNext").focus(); $("nNext").onclick = show; }
      else { const got = lvl - 1; record("num", got); result("num", got, `The number was <b style="font-family:var(--tv-mono)">${n}</b>, you typed <b style="font-family:var(--tv-mono)">${esc(v) || "nothing"}</b>`); }
    }
    return { intro() { intro("num"); }, start() { lvl = 1; show(); }, check };
  })();
  /* ---------- sequence memory ---------- */
  RUN.seq = (() => {
    let seq = [], pos = 0, lvl = 0, input = false;
    const cells = () => [...A().querySelectorAll(".sgrid button")];
    function board() { setA("", `<div><p id="sLvl">Level ${lvl}</p><div class="sgrid">${Array.from({ length: 9 }, (_, i) => `<button type="button" data-c="${i}" aria-label="Square ${i + 1}"></button>`).join("")}</div></div>`); }
    function play() {
      input = false; pos = 0; lvl = seq.length;
      board();
      seq.forEach((c, k) => { later(() => { const el = cells()[c]; el.classList.add("lit"); later(() => el.classList.remove("lit"), 380); }, 600 + k * 560); });
      later(() => { input = true; }, 600 + seq.length * 560);
    }
    function next() { seq.push(Math.floor(Math.random() * 9)); play(); }
    return {
      intro() { intro("seq"); },
      start() { seq = []; next(); },
      peek: () => ({ seq: seq.slice(), input }),
      hit(e) {
        const b = e.target.closest("[data-c]"); if (!b || !input) return;
        const c = +b.dataset.c;
        if (c === seq[pos]) { b.classList.add("hit"); later(() => b.classList.remove("hit"), 160); pos++; if (pos === seq.length) { input = false; later(next, 600); } }
        else { input = false; b.classList.add("bad"); const got = seq.length - 1; later(() => { record("seq", got); result("seq", got); }, 500); }
      },
    };
  })();
  /* ---------- verbal memory ---------- */
  const WORDS = "apple river window garden silver forest bottle candle market planet engine island pocket shadow ticket wonder button camera coffee dinner doctor family finger flower guitar hammer jacket kitten ladder lemon magnet mirror monkey needle orange parrot pencil pepper pillow pirate rabbit rocket saddle school spider spring stable summer sunset table thunder tiger tomato tunnel turtle valley violin wallet winter wizard yellow anchor arrow badge banner basket beacon blanket border bridge bucket cabin canyon carpet castle cattle cereal chain chalk cherry circle cliff cloud coast collar copper cotton cradle crystal curtain desert diamond dragon drawer eagle echo elbow empire fabric falcon fence festival fiddle flame fossil fountain galaxy gate giant glacier glove goblin harbor harvest helmet hermit honey horizon iceberg insect jungle kettle kingdom knight lantern leather legend lizard lobster lumber marble meadow melody meteor mitten moss mountain muffin museum napkin nectar noodle oasis ocean olive onion orbit oyster paddle palace panther parade pebble pickle pigeon pillar plaza pony prairie puzzle quarry quill radar raven reef ribbon riddle saddle salmon satchel scarf scroll season shelter shovel signal skate sleeve slipper socket sofa sparrow sphinx statue stencil storm sugar swamp sword tablet temple thistle throne timber toast torch tower trophy tulip umbrella velvet village vinegar volcano wagon walnut warrior whistle willow yogurt zebra acorn alley attic avenue bakery balcony bamboo barrel beetle biscuit blossom bonnet boulder bracelet breeze brook buffalo cactus canoe caramel cellar chimney cinema clover cobweb comet compass cookie coral cricket crown cushion daisy dolphin donkey dune emerald feather ferry flute fog furnace gadget garlic geyser ginger goose gravel hammock hedge hornet igloo ivory jasmine jewel kayak koala lagoon lighthouse lilac llama locket mango maple mermaid mint moth mustard nest nugget oatmeal orchid otter pancake pastry peacock pearl penguin pinecone plum poppy pumpkin quartz raisin rainbow robin ruby sapphire scooter seashell shrimp snail snowflake squirrel starfish strawberry sundae swan tadpole teapot tiara toad toucan treasure trumpet tuxedo unicorn vase waffle walrus waterfall whale windmill".split(" ");
  RUN.verbal = (() => {
    let seen = new Set(), lives = 3, score = 0, word = "", shown = [];
    function next() {
      const reuse = shown.length > 3 && Math.random() < Math.min(0.55, 0.25 + shown.length / 120);
      if (reuse) word = shown[Math.floor(Math.random() * shown.length)];
      else { const fresh = WORDS.filter((w) => !seen.has(w)); word = fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : shown[Math.floor(Math.random() * shown.length)]; }
      setA("", `<div><p>Lives <span class="lives">${"❤️".repeat(lives)}${"🤍".repeat(3 - lives)}</span> · Score ${score}</p><div class="word" translate="no">${word}</div><div class="tv-row" style="justify-content:center"><button class="tv-btn tv-btn--primary" type="button" data-v="seen">Seen <span class="tv-kbd">S</span></button><button class="tv-btn tv-btn--primary" type="button" data-v="new">New <span class="tv-kbd">N</span></button></div></div>`);
    }
    function answer(v) {
      const wasSeen = seen.has(word);
      if ((v === "seen") === wasSeen) score++; else lives--;
      if (!wasSeen) { seen.add(word); shown.push(word); }
      if (lives <= 0) { record("verbal", score); result("verbal", score); return; }
      next();
    }
    return {
      intro() { intro("verbal"); },
      start() { seen = new Set(); shown = []; lives = 3; score = 0; next(); },
      hit(e) { const b = e.target.closest("[data-v]"); if (b) answer(b.dataset.v); },
      key(k) { if (A().querySelector("[data-v]")) { if (k === "s") answer("seen"); else if (k === "n") answer("new"); } },
    };
  })();
  /* ---------- visual memory ---------- */
  RUN.visual = (() => {
    let lvl = 1, lives = 3, strikes = 0, targets = new Set(), found = 0, input = false;
    function round() {
      const size = Math.min(7, 3 + Math.floor((lvl - 1) / 2)), count = lvl + 2;
      targets = new Set(); while (targets.size < Math.min(count, size * size - 1)) targets.add(Math.floor(Math.random() * size * size));
      found = 0; strikes = 0; input = false;
      setA("", `<div><p>Level ${lvl} · Lives <span class="lives">${"❤️".repeat(lives)}${"🤍".repeat(3 - lives)}</span></p><div class="vgrid" style="grid-template-columns:repeat(${size},1fr)">${Array.from({ length: size * size }, (_, i) => `<button type="button" data-c="${i}" aria-label="Square"></button>`).join("")}</div></div>`);
      const cells = [...A().querySelectorAll(".vgrid button")];
      later(() => targets.forEach((i) => cells[i].classList.add("show")), 400);
      later(() => { targets.forEach((i) => cells[i].classList.remove("show")); input = true; }, 1600);
    }
    return {
      intro() { intro("visual"); },
      start() { lvl = 1; lives = 3; round(); },
      hit(e) {
        const b = e.target.closest("[data-c]"); if (!b || !input || b.classList.contains("ok") || b.classList.contains("bad")) return;
        const c = +b.dataset.c;
        if (targets.has(c)) { b.classList.add("ok"); found++; if (found === targets.size) { input = false; lvl++; later(round, 700); } }
        else { b.classList.add("bad"); strikes++; if (strikes >= 3) { input = false; lives--; if (lives <= 0) { const got = lvl - 1; later(() => { record("visual", got); result("visual", got); }, 600); } else later(round, 900); } }
      },
    };
  })();
  /* ---------- chimp test ---------- */
  RUN.chimp = (() => {
    let n = 4, strikes = 0, nextNum = 1, hidden = false;
    function round() {
      nextNum = 1; hidden = false;
      const spots = []; const cols = 8, rows = 5;
      const all = Array.from({ length: cols * rows }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, n);
      all.forEach((p, k) => spots.push({ num: k + 1, x: (p % cols) * 12.5 + 0.75, y: Math.floor(p / cols) * 20 + 1 }));
      setA("", `<div><p>Numbers ${n} · Strikes ${strikes} of 3</p><div class="chimp" id="chimp">${spots.map((s) => `<button type="button" data-n="${s.num}" style="left:${s.x}%;top:${s.y}%">${s.num}</button>`).join("")}</div></div>`);
    }
    return {
      intro() { intro("chimp"); },
      start() { n = 4; strikes = 0; round(); },
      hit(e) {
        const b = e.target.closest("[data-n]"); if (!b) return;
        if (+b.dataset.n === nextNum) {
          b.remove(); nextNum++;
          if (!hidden) { hidden = true; $("chimp").classList.add("hide"); }
          if (nextNum > n) { n++; setA("", `<div><h2 style="color:var(--tv-ok)">✓ ${n - 1} numbers</h2><p>Strikes ${strikes} of 3</p><button class="tv-btn tv-btn--primary" type="button" data-cont>Continue</button></div>`); }
        } else {
          strikes++;
          if (strikes >= 3) { const got = n - 1; record("chimp", got); result("chimp", got); }
          else setA("", `<div><h2 style="color:var(--tv-danger)">✗ Wrong order</h2><p>Strikes ${strikes} of 3 · still ${n} numbers</p><button class="tv-btn tv-btn--primary" type="button" data-cont>Continue</button></div>`);
        }
      },
      cont: round,
    };
  })();
  /* ---------- colour clash (Stroop) ---------- */
  RUN.stroop = (() => {
    const COLS = [["RED", "#e5484d"], ["BLUE", "#3e8ef7"], ["GREEN", "#30a46c"], ["YELLOW", "#f5c400"], ["PURPLE", "#8e4ec6"]];
    let ok = 0, bad = 0, ink = 0, end = 0;
    function next() {
      const w = Math.floor(Math.random() * COLS.length); do { ink = Math.floor(Math.random() * COLS.length); } while (ink === w && Math.random() < 0.8);
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setA("", `<div><p>${left}s · ✓ ${ok} · ✗ ${bad}</p><div style="font-size:64px;font-weight:900;letter-spacing:2px;color:${COLS[ink][1]};margin:10px 0 18px">${COLS[w][0]}</div><div class="tv-row" style="justify-content:center;flex-wrap:wrap;gap:8px">${COLS.map(([n, c], i) => `<button class="tv-btn" type="button" data-ink="${i}" style="min-width:92px;border-color:${c}"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c};margin-right:6px"></span>${n.toLowerCase()}</button>`).join("")}</div></div>`);
    }
    return {
      intro() { intro("stroop"); },
      start() { ok = 0; bad = 0; end = Date.now() + 30000; next(); const t = setInterval(() => { if (Date.now() >= end) { stopAll(); record("stroop", ok, { bad }); result("stroop", ok, `${bad} mistake${bad === 1 ? "" : "s"}`); } }, 200); cleanup.push(() => clearInterval(t)); },
      hit(e) { const b = e.target.closest("[data-ink]"); if (!b || Date.now() >= end) return; if (+b.dataset.ink === ink) ok++; else bad++; next(); },
    };
  })();
  /* ---------- events ---------- */
  A().addEventListener("pointerdown", (e) => {
    const k = curTest; if (!k) return;
    if (e.target.closest(".tv-battle-end, [data-battle]")) return;
    if (e.target.closest("[data-again]")) { e.preventDefault(); stopAll(); k === "react" ? (RUN.react.intro(), RUN.react.hit()) : RUN[k].start(); return; }
    if (e.target.closest("[data-start]")) { e.preventDefault(); RUN[k].start(); return; }
    if (e.target.closest("[data-cont]")) { e.preventDefault(); RUN[k].cont(); return; }
    if (k === "react") { e.preventDefault(); RUN.react.hit(); return; }
    if (e.target.closest("input,form button")) return;
    if (RUN[k].hit) { if (e.target.closest("button") || k === "aim") e.preventDefault(); RUN[k].hit(e); }
  });
  A().addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-again],[data-start],[data-cont],#nNext")) { e.preventDefault(); e.target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); if (e.target.id === "nNext") e.target.click(); } });
  document.addEventListener("keydown", (e) => {
    if (!curTest || e.target.closest("input,textarea,select")) return;
    if (curTest === "react" && (e.code === "Space" || e.key === "Enter") && !e.target.closest("button")) { e.preventDefault(); RUN.react.hit(); }
    if (curTest === "verbal") RUN.verbal.key(e.key.toLowerCase());
    if (e.key === "Escape") home();
  });
  $("tests").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) open(b.dataset.t); });
  $("back").addEventListener("click", home);
  $("dare").addEventListener("click", () => B.send({ t: curTest, s: best(curTest) }));
  $("reset").addEventListener("click", () => { if (!curTest || !confirm(`Delete all ${TESTS[curTest].name} scores?`)) return; state.scores[curTest] = []; save(); stats(); });
  // let the old TropReact scores carry over
  try { const old = JSON.parse(localStorage.getItem("tropreact.v1") || "null"); if (old && !state.migrated) { ["react", "aim"].forEach((k) => (state.scores[k] = [...(old[k] || []), ...state.scores[k]])); state.scores.num = [...(old.mem || []), ...state.scores.num]; state.migrated = true; save(); } } catch (e) {}
  window.TropBench = { TESTS, RUN, open, home, state: () => state };
  home();
  B.incoming();
})();
