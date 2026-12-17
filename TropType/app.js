/* TropType — Typing speed test and practice. Data stays in this browser (localStorage "troptype.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troptype.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const EN = "the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is was are been has had did said very much where through long should those while home before here still life great every under last never same another few old small since might house again place world thing find tell ask feel try leave call keep let begin seem help talk turn start show hear play run move live believe hold bring happen write provide sit stand lose pay meet include continue set learn change lead understand watch follow stop create speak read allow add spend grow open walk win offer remember love consider appear buy wait serve die send expect build stay fall cut reach kill remain".split(" ");
  const QUOTES = ["A journey of a thousand miles begins with a single step.", "Well begun is half done.", "Actions speak louder than words.", "The early bird catches the worm, but the second mouse gets the cheese.", "Practice makes perfect, so keep your fingers moving and your eyes on the screen.", "Fortune favours the bold.", "Knowledge is power.", "Where there is a will, there is a way.", "Rome was not built in a day, and neither is a fast typing speed.", "Do not count your chickens before they hatch.", "The pen is mightier than the sword.", "When in Rome, do as the Romans do.", "All that glitters is not gold.", "Slow and steady wins the race.", "An apple a day keeps the doctor away.", "Better late than never, but never late is better.", "Two heads are better than one.", "Every cloud has a silver lining.", "Necessity is the mother of invention.", "Look before you leap, and check your spelling before you send.", "Time and tide wait for no man.", "Curiosity killed the cat, but satisfaction brought it back.", "Beauty is in the eye of the beholder.", "Many hands make light work.", "Do not judge a book by its cover.", "The quick brown fox jumps over the lazy dog while the five boxing wizards jump quickly."];
  const CODE = ["const sum = (a, b) => a + b;", "for (let i = 0; i < items.length; i++) { total += items[i].price; }", "if (user && user.isAdmin) { return showDashboard(); }", "def greet(name): return f\"Hello, {name}!\"", "import json; data = json.loads(text)", "SELECT name, email FROM users WHERE active = 1 ORDER BY name;", "<a href=\"/about\" class=\"nav-link\">About us</a>", "git commit -m \"Fix the login bug\" && git push origin main", "fetch(url).then((res) => res.json()).then(console.log);", "const [count, setCount] = useState(0);", "while (queue.length > 0) { const node = queue.shift(); visit(node); }", "public static void main(String[] args) { System.out.println(\"Hi\"); }", "body { margin: 0; font-family: system-ui, sans-serif; }", "numbers = [x * x for x in range(10) if x % 2 == 0]", "export default function App() { return <h1>Hello</h1>; }", "try { await save(doc); } catch (err) { console.error(err); }", "npm install --save-dev vite && npm run dev", "let map = new Map(); map.set(\"key\", 42);"];
  const NL = "de het een en van ik te dat die in is je niet op met voor zijn er maar om hij ook als dan aan bij nog wat of uit door naar zo kan al wel moet heb worden dit was over hier nu hebben we zij hoe waar wie werd geen meer veel kunnen zou alles iets mij hem haar ons jullie hun mijn jouw onze toen tot omdat want dus nooit altijd vaak soms misschien echt goed groot klein nieuw oud lang kort mooi snel langzaam vandaag morgen gisteren tijd dag week jaar uur huis werk school stad land water brood koffie thee fiets auto trein boek vriend familie kind mensen man vrouw hand hoofd oog weer zon regen wind kijken lopen gaan komen zien zeggen doen maken weten denken geven nemen willen zitten staan liggen eten drinken lezen schrijven spreken horen werken spelen leren wonen kopen betalen helpen vragen antwoorden beginnen stoppen blijven houden voelen lachen slapen fietsen koken wachten".split(" ");
  const PUNCT = [",", ".", "?", "!", ";", ":"];
  let state = TV.load(KEY, null);
  if (!state || typeof state !== "object") state = {};
  state = { lang: "en", mode: "time", amount: 30, punct: false, nums: false, custom: "The quick brown fox jumps over the lazy dog.", hist: [], ...state };
  const save = () => TV.save(KEY, state);
  const AMOUNTS = { time: [15, 30, 60, 120], words: [10, 25, 50, 100] };
  const rnd = (n) => Math.floor(Math.random() * n);

  function makeWords(n) {
    if (state.focus && state.focus.length && !["custom", "quote", "code"].includes(state.lang)) {
      const src0 = state.lang === "nl" ? NL : EN;
      const fw = src0.filter((w) => state.focus.some((k) => w.includes(k)));
      if (fw.length >= 15) {
        const out = [];
        for (let i = 0; i < n; i++) { let w = Math.random() < 0.8 ? fw[rnd(fw.length)] : src0[rnd(src0.length)]; if (out.length && w === out[out.length - 1]) w = fw[rnd(fw.length)]; out.push(w); }
        return out;
      }
    }
    if (state.lang === "quote" || state.lang === "code") {
      const bank = state.lang === "code" ? CODE : QUOTES; const out = []; let last = -1;
      while (out.length < (state.mode === "words" ? n : Math.max(n, 40))) { let k = rnd(bank.length); if (k === last) k = (k + 1) % bank.length; last = k; out.push(...bank[k].split(" ")); if (state.mode === "words" && out.length >= n) break; }
      return state.mode === "words" ? out.slice(0, Math.max(n, out.length)) : out;
    }
    if (state.lang === "custom") {
      const w = state.custom.trim().split(/\s+/).filter(Boolean);
      if (!w.length) return ["type", "something", "in", "the", "box", "above"];
      const out = [];
      while (out.length < n) out.push(...w);
      return out.slice(0, state.mode === "words" ? Math.min(n, out.length) : n);
    }
    const src = state.lang === "nl" ? NL : EN;
    const out = [];
    let cap = true;
    for (let i = 0; i < n; i++) {
      let w = src[rnd(src.length)];
      if (out.length && w === out[out.length - 1]) w = src[rnd(src.length)];
      if (state.nums && Math.random() < 0.12) w = String(rnd(Math.random() < 0.5 ? 100 : 10000));
      if (state.punct) {
        if (cap) w = w[0].toUpperCase() + w.slice(1);
        cap = false;
        if (Math.random() < 0.18 && i < n - 1) { const p = PUNCT[rnd(PUNCT.length)]; w += p; cap = ".?!".includes(p); }
      }
      out.push(w);
    }
    if (state.punct && !/[.?!]$/.test(out[out.length - 1])) out[out.length - 1] += ".";
    return out;
  }

  let words = [], typed = [], cur = 0, started = 0, ended = false, timer = 0, samples = [], keys = { ok: 0, bad: 0 }, lastSecond = 0;
  const inp = $("hidden");

  function setupOpts() {
    const seg = (id, v) => $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === String(v)));
    if (!AMOUNTS[state.mode].includes(+state.amount)) state.amount = AMOUNTS[state.mode][1];
    $("amount").innerHTML = AMOUNTS[state.mode].map((a) => `<button type="button" data-v="${a}">${a}</button>`).join("");
    seg("lang", state.lang); seg("mode", state.mode); seg("amount", state.amount);
    $("punct").checked = state.punct; $("nums").checked = state.nums;
    $("customBox").hidden = state.lang !== "custom";
    $("customText").value = state.custom;
    $("punct").disabled = $("nums").disabled = ["custom", "quote", "code"].includes(state.lang);
  }
  function reset() {
    keyRun = {};
    clearInterval(timer);
    words = makeWords(state.mode === "time" ? 220 : +state.amount);
    typed = words.map(() => "");
    cur = 0; started = 0; ended = false; samples = []; keys = { ok: 0, bad: 0 }; lastSecond = 0;
    inp.value = "";
    $("result").classList.remove("show");
    $("box").classList.remove("typing");
    $("words").scrollTop = 0;
    drawAll();
    live();
    focus();
  }
  function wordHTML(i) {
    const w = words[i], t = typed[i];
    let h = "";
    for (let j = 0; j < Math.max(w.length, t.length); j++) {
      if (j >= w.length) h += `<span class="c extra">${esc(t[j])}</span>`;
      else if (j >= t.length) h += `<span class="c">${esc(w[j])}</span>`;
      else h += `<span class="c ${t[j] === w[j] ? "ok" : "no"}">${esc(w[j])}</span>`;
    }
    return h;
  }
  function drawAll() {
    $("words").innerHTML = words.map((w, i) => `<span class="w" data-i="${i}">${wordHTML(i)}</span>`).join("") + `<span class="caret" id="caret"></span>`;
    placeCaret();
  }
  function drawWord(i) {
    const el = $("words").querySelector(`[data-i="${i}"]`);
    if (!el) return;
    el.innerHTML = wordHTML(i);
    el.classList.toggle("bad", i < cur && typed[i] !== words[i]);
  }
  function placeCaret() {
    const box = $("words"), el = box.querySelector(`[data-i="${cur}"]`), caret = $("caret");
    if (!el || !caret) return;
    const chars = el.querySelectorAll(".c");
    const n = typed[cur].length;
    let left, top;
    if (n === 0) { left = el.offsetLeft; top = el.offsetTop; }
    else { const c = chars[Math.min(n, chars.length) - 1]; left = el.offsetLeft + c.offsetLeft + c.offsetWidth; top = el.offsetTop; }
    // keep the current line as the 2nd visible line
    const lh = parseFloat(getComputedStyle(box).lineHeight);
    const line = Math.round(el.offsetTop / lh);
    box.scrollTop = Math.max(0, (line - 1) * lh);
    caret.style.left = left + "px";
    caret.style.top = top + (lh - caret.offsetHeight) / 2 + "px";
  }
  function stats(now) {
    const mins = Math.max(1 / 60, ((now || performance.now()) - started) / 60000);
    let correct = 0, all = 0;
    for (let i = 0; i <= cur && i < words.length; i++) {
      all += typed[i].length + (i < cur ? 1 : 0);
      if (i < cur && typed[i] === words[i]) correct += words[i].length + 1;
      else if (i === cur && typed[i] === words[i]) correct += words[i].length;
    }
    const acc = keys.ok + keys.bad ? (keys.ok / (keys.ok + keys.bad)) * 100 : 100;
    return { wpm: correct / 5 / mins, raw: all / 5 / mins, acc, mins };
  }
  function live() {
    if (!started) { $("live").innerHTML = state.mode === "time" ? `<span>${state.amount}<small>s</small></span>` : `<span>0/${words.length}<small>words</small></span>`; return; }
    const s = stats();
    const left = state.mode === "time" ? `<span>${Math.max(0, Math.ceil(state.amount - (performance.now() - started) / 1000))}<small>s</small></span>` : `<span>${cur}/${words.length}<small>words</small></span>`;
    $("live").innerHTML = `${left}<span>${Math.round(s.wpm)}<small>wpm</small></span><span>${Math.round(s.acc)}<small>%</small></span>`;
  }
  function tick() {
    const el = (performance.now() - started) / 1000;
    const sec = Math.floor(el);
    if (sec > lastSecond) { lastSecond = sec; samples.push(Math.round(stats().wpm)); }
    if (state.mode === "time" && el >= state.amount) finish();
    else live();
  }
  function begin() { started = performance.now(); $("box").classList.add("typing"); timer = setInterval(tick, 100); }

  inp.addEventListener("input", () => {
    if (ended) { inp.value = ""; return; }
    if (!started) begin();
    let v = inp.value;
    const before = typed[cur];
    if (/\s/.test(v)) {
      const word = v.split(/\s/)[0];
      if (!word && !before) { inp.value = ""; return; } // no empty words
      typed[cur] = word;
      countKeys(before, word);
      if (words[cur]) keys[typed[cur] === words[cur] ? "ok" : "bad"]++; // the space
      const done = cur;
      cur++;
      drawWord(done);
      inp.value = "";
      if (cur >= words.length) { if (state.mode === "words") return finish(); words.push(...makeWords(100)); typed.push(...Array(100).fill("")); drawAll(); }
    } else {
      countKeys(before, v);
      typed[cur] = v.slice(0, words[cur].length + 12);
      drawWord(cur);
      if (state.mode === "words" && cur === words.length - 1 && typed[cur] === words[cur]) { cur++; return finish(); }
    }
    placeCaret();
    live();
  });
  let keyRun = {};
  function countKeys(before, after) {
    if (after.length <= before.length) return;
    for (let j = before.length; j < after.length; j++) {
      const want = words[cur] ? words[cur][j] : undefined, ok = want !== undefined && after[j] === want;
      keys[ok ? "ok" : "bad"]++;
      if (want && /[a-z0-9.,;:'?!-]/i.test(want)) { const k = want.toLowerCase(); const r = (keyRun[k] = keyRun[k] || [0, 0]); r[0]++; if (!ok) r[1]++; }
    }
  }
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Tab" || e.key === "Escape") { e.preventDefault(); reset(); return; }
    if (ended) return;
    if (e.key === "Backspace" && (e.ctrlKey || e.altKey || e.metaKey)) { e.preventDefault(); typed[cur] = ""; inp.value = ""; drawWord(cur); placeCaret(); return; }
    if (e.key === "Backspace" && inp.value === "" && cur > 0 && typed[cur - 1] !== words[cur - 1]) {
      e.preventDefault();
      cur--;
      inp.value = typed[cur];
      drawWord(cur); drawWord(cur + 1);
      placeCaret();
    }
  });
  function finish() {
    if (ended) return;
    ended = true;
    clearInterval(timer);
    const now = state.mode === "time" ? started + state.amount * 1000 : performance.now();
    const s = stats(now);
    if (!samples.length || samples.length < Math.floor((now - started) / 1000)) samples.push(Math.round(s.wpm));
    $("box").classList.remove("typing");
    live();
    const test = `${state.lang === "custom" ? "own text" : state.lang === "quote" ? "quotes" : state.lang === "code" ? "code" : state.lang === "nl" ? "Dutch" : "English"} · ${state.amount} ${state.mode === "time" ? "s" : "words"}${state.punct && state.lang !== "custom" ? " · punct" : ""}${state.nums && state.lang !== "custom" ? " · nums" : ""}`;
    const prevBest = Math.max(0, ...state.hist.filter((h) => h.test === test).map((h) => h.wpm));
    const rec = { t: Date.now(), test, wpm: Math.round(s.wpm), raw: Math.round(s.raw), acc: Math.round(s.acc * 10) / 10, secs: Math.round((now - started) / 1000) };
    if (s.mins * 60 < 3 || rec.wpm === 0) { reset(); return; }
    state.hist.unshift(rec);
    // keep a running tally of which keys you miss (only from finished tests)
    const km = (state.keymiss = state.keymiss || {});
    Object.entries(keyRun).forEach(([k, [n, m]]) => { const x = (km[k] = km[k] || [0, 0]); x[0] += n; x[1] += m; if (x[0] > 4000) { x[0] = Math.round(x[0] / 2); x[1] = Math.round(x[1] / 2); } });
    state.hist = state.hist.slice(0, 100);
    save();
    TV.log("troptype", "Typing test", `${rec.wpm} wpm · ${rec.acc}%`);
    const isPb = rec.wpm > prevBest && prevBest > 0;
    $("bigs").innerHTML = `<div><span>wpm${isPb ? ' · <span class="pb">new best!</span>' : ""}</span><b>${rec.wpm}</b></div><div><span>accuracy</span><b>${rec.acc}%</b></div>
      <div class="small"><span>raw</span><b>${rec.raw}</b></div><div class="small"><span>keys right / wrong</span><b>${keys.ok} / ${keys.bad}</b></div><div class="small"><span>time</span><b>${rec.secs}s</b></div><div class="small"><span>test</span><b style="font-size:16px">${esc(test)}</b></div>`;
    const max = Math.max(...samples, 10);
    const pts = samples.map((v, i) => `${(i / Math.max(1, samples.length - 1)) * 600},${150 - (v / max) * 135}`).join(" ");
    $("chart").innerHTML = `<polyline fill="none" stroke="var(--tv-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="${pts}"/><text x="4" y="14" font-size="12" fill="var(--tv-text-3)">${max} wpm</text>`;
    $("tip").textContent = rec.acc < 92 ? "Tip: slow down a little. Accuracy first, speed follows." : rec.wpm < 35 ? "Tip: keep your eyes on the screen, not the keyboard." : "Nice. Try punctuation or numbers for a challenge.";
    $("result").classList.add("show");
    renderHist();
    $("again").focus();
  }
  function weakKeys() {
    return Object.entries(state.keymiss || {}).filter(([, [n]]) => n >= 15).map(([k, [n, m]]) => ({ k, n, rate: m / n })).filter((x) => x.rate > 0.02).sort((a, b) => b.rate - a.rate).slice(0, 8);
  }
  function renderFocus() {
    const on = state.focus && state.focus.length && !["custom", "quote", "code"].includes(state.lang);
    $("focusbar").hidden = !on;
    if (on) $("focusbar").innerHTML = `Practising your weak keys: <b style="font-family:var(--tv-mono)">${state.focus.map(esc).join(" ")}</b> <button class="tv-btn tv-btn--sm" type="button" id="focusOff">Back to normal words</button>`;
  }
  function renderHist() {
    const h = state.hist;
    const pts = h.slice(0, 30).reverse();
    if (pts.length >= 2) {
      const mx = Math.max(...pts.map((x) => x.wpm)) * 1.1, mn = Math.min(...pts.map((x) => x.wpm)) * 0.85;
      const X = (i) => (i / (pts.length - 1)) * 590 + 5, Y = (v) => 130 - ((v - mn) / Math.max(1, mx - mn)) * 115;
      const avg = pts.map((_, i) => { const w = pts.slice(Math.max(0, i - 4), i + 1); return w.reduce((a, x) => a + x.wpm, 0) / w.length; });
      $("progress").innerHTML = `<polyline fill="none" stroke="var(--tv-line-2)" stroke-width="1.5" vector-effect="non-scaling-stroke" points="${pts.map((x, i) => `${X(i)},${Y(x.wpm)}`).join(" ")}"/><polyline fill="none" stroke="var(--tv-accent)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="${avg.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}"/>${pts.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.wpm)}" r="3" fill="var(--tv-text-3)"><title>${x.wpm} wpm · ${x.acc}%</title></circle>`).join("")}<text x="6" y="14" font-size="12" fill="var(--tv-text-3)">Your speed over the last ${pts.length} tests (line = average of 5)</text>`;
    } else $("progress").innerHTML = `<text x="300" y="75" text-anchor="middle" font-size="13" fill="var(--tv-text-3)">Do two tests to see your progress here</text>`;
    const wk = weakKeys();
    $("weak").innerHTML = wk.length ? `<span class="tv-small">Keys you miss most:</span>${wk.map((x) => `<span class="k">${esc(x.k)}<small>${Math.round(x.rate * 100)}%</small></span>`).join("")}<button class="tv-btn tv-btn--sm tv-btn--primary" type="button" id="practise">Practise these</button>` : `<span class="tv-small">After a few tests, the keys you miss most show up here with a practice button.</span>`;
    const best = Math.max(0, ...h.map((x) => x.wpm));
    const last10 = h.slice(0, 10);
    $("kpis").innerHTML = `<div class="tv-kpi"><span>Best</span><b>${best || "—"} wpm</b></div><div class="tv-kpi"><span>Average, last 10</span><b>${last10.length ? Math.round(last10.reduce((a, x) => a + x.wpm, 0) / last10.length) : "—"} wpm</b></div><div class="tv-kpi"><span>Accuracy, last 10</span><b>${last10.length ? (last10.reduce((a, x) => a + x.acc, 0) / last10.length).toFixed(1) : "—"}%</b></div><div class="tv-kpi"><span>Tests</span><b>${h.length}</b></div>`;
    $("hist").innerHTML = h.slice(0, 20).map((x) => `<tr><td>${new Date(x.t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td><td>${esc(x.test)}</td><td><b>${x.wpm}</b></td><td>${x.acc}%</td><td>${x.raw}</td></tr>`).join("") || `<tr><td colspan="5" class="tv-small">No tests yet.</td></tr>`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("#practise")) { state.focus = weakKeys().slice(0, 4).map((x) => x.k); if (["custom", "quote", "code"].includes(state.lang)) state.lang = "en"; save(); setupOpts(); renderFocus(); reset(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (e.target.closest("#focusOff")) { state.focus = []; save(); renderFocus(); reset(); }
  });
  const focus = () => { inp.focus({ preventScroll: true }); $("box").classList.remove("blur"); };
  $("box").addEventListener("click", focus);
  inp.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== inp && !ended) $("box").classList.add("blur"); }, 50));
  document.addEventListener("keydown", (e) => {
    if (document.activeElement === inp || /input|textarea|select/i.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Tab" || e.key === "Escape") { e.preventDefault(); reset(); return; }
    if (e.key.length === 1 && !ended) focus();
  });
  $("again").addEventListener("click", reset);
  const pick = (id, key, conv) => $(id).addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state[key] = conv ? conv(b.dataset.v) : b.dataset.v; save(); setupOpts(); reset(); } });
  pick("lang", "lang"); pick("mode", "mode"); pick("amount", "amount", Number);
  $("punct").addEventListener("change", (e) => { state.punct = e.target.checked; save(); reset(); });
  $("nums").addEventListener("change", (e) => { state.nums = e.target.checked; save(); reset(); });
  let ct = null;
  $("customText").addEventListener("input", () => { clearTimeout(ct); ct = setTimeout(() => { state.custom = $("customText").value.slice(0, 5000); save(); reset(); $("customText").focus(); }, 600); });
  $("clearHist").addEventListener("click", () => { if (state.hist.length && confirm("Clear all test results?")) { state.hist = []; save(); renderHist(); } });
  window.addEventListener("resize", placeCaret);
  setupOpts(); renderFocus();
  renderHist();
  reset();
})();
