/* TropRead — Speed reading trainer. Data stays in this browser (localStorage "tropread.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropread.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const TESTS = [
    { title: "The lighthouse keeper", text: "For forty years, Marta kept the lighthouse on the small island of Vey. Every evening at sunset she climbed the one hundred and twelve steps to the lamp room, cleaned the glass, and checked the oil. Ships passing in the night never saw her, but they trusted her light. In winter, storms cut the island off for weeks at a time. Marta did not mind. She read books that arrived twice a year by boat, and she kept a notebook of every ship she saw, writing down its name, its colours and the direction it was sailing. When the government finally replaced the lamp with an automatic one, a young engineer came to install it. He expected her to be sad. Instead, Marta handed him her notebooks, thirty-eight of them, and asked him to give them to the museum on the mainland. 'Someone should remember the ships,' she said, 'now that nobody needs to watch them.' Then she packed a single suitcase and took the boat back with him, leaving the island to the birds and the machine.", qs: [["How many steps led to the lamp room?", ["Ninety-eight", "One hundred and twelve", "Two hundred"], 1], ["What did Marta write in her notebooks?", ["The weather each day", "Ships she saw", "Letters to her family"], 1], ["What did she ask the engineer to do?", ["Repair the old lamp", "Take her notebooks to a museum", "Stay on the island"], 1]] },
    { title: "Why we forget", text: "Most of what we learn disappears quickly. In the 1880s, the German researcher Hermann Ebbinghaus tested his own memory by learning lists of nonsense syllables and checking how many he could recall later. He found that forgetting is fastest right after learning: within a day, much of the new material was gone. After that, the loss slowed down. This pattern is now called the forgetting curve. The good news is that every time you review something, the curve becomes flatter, so the memory lasts longer. Reviewing just before you would forget is especially powerful, because the effort of remembering strengthens the memory more than easy repetition does. This idea, called spaced repetition, is behind many modern flashcard apps. Another strong technique is testing yourself instead of rereading. When you close the book and try to explain an idea from memory, you notice what you don't know yet, and the act of recalling makes the knowledge stick. In short: test yourself, space your reviews, and don't panic about forgetting. It is part of how learning works.", qs: [["Who studied the forgetting curve in the 1880s?", ["Hermann Ebbinghaus", "Sigmund Freud", "Marie Curie"], 0], ["When is forgetting fastest?", ["After a week", "Right after learning", "It is always the same"], 1], ["What does the text recommend instead of rereading?", ["Highlighting", "Testing yourself", "Reading faster"], 1]] },
    { title: "A city on bikes", text: "In many Dutch cities there are more bicycles than people. This was not always the plan. In the 1960s, cars were taking over the streets of the Netherlands just as they were everywhere else, and many old neighbourhoods were torn down to make room for roads. But the number of traffic deaths rose sharply, including hundreds of children every year. Parents and activists started protesting under the slogan 'Stop de Kindermoord', which means 'stop the child murder'. At the same time, the oil crisis of 1973 made fuel expensive, and the government introduced car-free Sundays. People rediscovered empty, quiet streets. Slowly, cities began to build separate cycle paths, lower speed limits and traffic-calmed areas. Today, a quarter of all trips in the country are made by bike, and in some cities it is far more. The lesson many planners take from this story is that people's habits follow the streets that are built for them. Build roads, and people drive; build safe paths, and people cycle.", qs: [["What was the slogan of the protests?", ["Cars out", "Stop de Kindermoord", "Bikes for all"], 1], ["What happened in 1973?", ["The first cycle path opened", "An oil crisis made fuel expensive", "Cars were banned"], 1], ["What is the main lesson planners take?", ["People cycle when it's sunny", "Habits follow the streets that are built", "Bikes are cheaper than cars"], 1]] },
  ];
  let state = TV.load(KEY, null) || {};
  state = { tab: "test", wpm: 300, chunk: 1, gwpm: 250, src: "", pos: 0, hist: [], ...state };
  const save = () => TV.save(KEY, state);
  const words = () => state.src.trim().split(/\s+/).filter(Boolean);
  function tab(t) {
    state.tab = t; save(); stopAll();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === t));
    document.querySelectorAll("[data-p]").forEach((p) => { p.hidden = p.dataset.p !== t; });
    $("srcCard").hidden = t === "test";
    if (t === "rsvp") showWord();
    if (t === "guide") buildGuide();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });

  /* ---- speed test ---- */
  $("testPick").innerHTML = TESTS.map((t, i) => `<option value="${i}">${t.title} · ${t.text.split(/\s+/).length} words</option>`).join("");
  let tStart = 0, tWpm = 0, tIdx = 0;
  $("testStart").addEventListener("click", () => {
    tIdx = +$("testPick").value;
    $("testText").textContent = TESTS[tIdx].text;
    $("testIntro").hidden = true; $("testRead").hidden = false; $("testQs").hidden = true; $("testRes").hidden = true;
    tStart = performance.now();
    window.scrollTo({ top: $("testRead").getBoundingClientRect().top + scrollY - 90 });
  });
  $("testDone").addEventListener("click", () => {
    const secs = (performance.now() - tStart) / 1000;
    tWpm = Math.round(TESTS[tIdx].text.split(/\s+/).length / (secs / 60));
    $("testRead").hidden = true; $("testQs").hidden = false;
    $("testQs").innerHTML = `<p class="tv-small" style="margin:0">Without looking back:</p>` + TESTS[tIdx].qs.map((q, i) => `<div class="q"><p>${i + 1}. ${esc(q[0])}</p>${q[1].map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join("")}</div>`).join("") + `<button class="tv-btn tv-btn--primary" type="button" id="testCheck">Check answers</button>`;
  });
  $("testQs").addEventListener("click", (e) => {
    if (!e.target.closest("#testCheck")) return;
    const qs = TESTS[tIdx].qs;
    let right = 0;
    qs.forEach((q, i) => {
      const sel = document.querySelector(`input[name="q${i}"]:checked`);
      document.querySelectorAll(`input[name="q${i}"]`).forEach((r) => { const l = r.closest("label"); if (+r.value === q[2]) l.classList.add("right"); else if (r.checked) l.classList.add("wrong"); r.disabled = true; });
      if (sel && +sel.value === q[2]) right++;
    });
    const comp = Math.round((right / qs.length) * 100);
    const eff = Math.round(tWpm * (right / qs.length));
    state.hist.unshift({ t: Date.now(), wpm: tWpm, comp, title: TESTS[tIdx].title });
    state.hist = state.hist.slice(0, 50); save(); renderHist();
    TV.log("tropread", "Reading test", `${tWpm} wpm · ${comp}%`);
    e.target.remove();
    $("testRes").hidden = false;
    $("testRes").innerHTML = `<p class="resline"><b>${tWpm}</b> words per minute · ${right}/${qs.length} right · effective speed <b style="font-size:22px">${eff}</b></p>
      <p class="tv-muted">${comp < 67 ? "Slow down a little: understanding comes first." : tWpm < 200 ? "Good understanding. Try the guided reader at 250 wpm to build speed." : tWpm < 350 ? "Solid. Practise one word at a time at about " + Math.round(tWpm * 1.3 / 10) * 10 + " wpm." : "Fast and accurate. Nice!"}</p>
      <div class="tv-row"><button class="tv-btn" type="button" id="testAgain">Another text</button><button class="tv-btn tv-btn--ghost" type="button" id="toTrain">Train at ${Math.round(tWpm * 1.3 / 10) * 10} wpm</button></div>`;
  });
  $("testRes").addEventListener("click", (e) => {
    if (e.target.closest("#testAgain")) { $("testRes").hidden = true; $("testQs").hidden = true; $("testIntro").hidden = false; $("testPick").value = String((tIdx + 1) % TESTS.length); }
    if (e.target.closest("#toTrain")) { state.wpm = Math.max(100, Math.round(tWpm * 1.3 / 10) * 10); if (!state.src.trim()) state.src = TESTS.map((t) => t.text).join("\n\n"); $("src").value = state.src; state.pos = 0; save(); tab("rsvp"); }
  });
  function renderHist() {
    $("hist").innerHTML = state.hist.slice(0, 10).map((h) => `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title"><b>${h.wpm} wpm</b> · ${h.comp}% understood</div><div class="tv-item__meta">${esc(h.title)} · ${new Date(h.t).toLocaleDateString()}</div></div></li>`).join("") || `<li class="tv-small">Take a speed test to see your progress here.</li>`;
  }

  /* ---- one word at a time ---- */
  let timer = 0, playing = false;
  const orp = (w) => { const n = w.replace(/[^\p{L}\p{N}]/gu, "").length; return n <= 1 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : n <= 13 ? 3 : 4; };
  function chunkAt(i) { const w = words(); return w.slice(i, i + state.chunk).join(" "); }
  function showWord() {
    const w = words();
    if (!w.length) { $("word").innerHTML = `<span class="l"></span><span class="o" style="color:var(--tv-text-3);font-size:20px">Paste a text below</span><span class="r"></span>`; return; }
    state.pos = Math.max(0, Math.min(state.pos, w.length - 1));
    const c = chunkAt(state.pos);
    let k = orp(c.split(" ")[0]);
    // skip leading punctuation when placing the focus letter
    const lead = (c.match(/^[^\p{L}\p{N}]*/u) || [""])[0].length;
    k += lead;
    $("word").innerHTML = `<span class="l">${esc(c.slice(0, k))}</span><span class="o">${esc(c[k] || "")}</span><span class="r">${esc(c.slice(k + 1))}</span>`;
    $("rProg").style.setProperty("--p", `${(state.pos / Math.max(1, w.length - 1)) * 100}%`);
    $("rPos").textContent = `${state.pos + 1} / ${w.length} words`;
    const left = (w.length - state.pos) / state.wpm;
    $("rLeft").textContent = `${left < 1 ? Math.ceil(left * 60) + " s" : Math.ceil(left) + " min"} left`;
    $("rSpeed").textContent = `${state.wpm} wpm`;
  }
  function delayFor(c) {
    let d = (60000 / state.wpm) * state.chunk;
    if (/[.!?]["')\]]?$/.test(c)) d *= 2.2;
    else if (/[,;:]$/.test(c)) d *= 1.5;
    if (c.length > 10) d *= 1.2;
    return d;
  }
  function step() {
    const w = words();
    if (state.pos >= w.length - 1) { pause(); showWord(); TV.toast("Finished 🎉"); TV.log("tropread", "Speed read a text", `${w.length} words at ${state.wpm} wpm`); return; }
    state.pos = Math.min(w.length - 1, state.pos + state.chunk);
    showWord();
    timer = setTimeout(step, delayFor(chunkAt(state.pos)));
  }
  function play() { if (!words().length) return TV.toast("Paste a text first"); if (state.pos >= words().length - 1) state.pos = 0; playing = true; $("rPlay").innerHTML = `Pause <span class="tv-kbd">Space</span>`; showWord(); timer = setTimeout(step, delayFor(chunkAt(state.pos)) + 300); }
  function pause() { playing = false; clearTimeout(timer); $("rPlay").innerHTML = `Play <span class="tv-kbd">Space</span>`; save(); }
  function sentenceJump(dir) {
    const w = words();
    let i = state.pos;
    const end = (x) => /[.!?]["')\]]?$/.test(w[x] || "");
    if (dir < 0) { i -= 2; while (i > 0 && !end(i - 1)) i--; } else { while (i < w.length - 1 && !end(i)) i++; i++; }
    state.pos = Math.max(0, Math.min(w.length - 1, i));
    showWord(); save();
  }
  $("rPlay").addEventListener("click", () => (playing ? pause() : play()));
  $("rBack").addEventListener("click", () => sentenceJump(-1));
  $("rFwd").addEventListener("click", () => sentenceJump(1));
  const setWpm = (d) => { state.wpm = Math.max(100, Math.min(1000, state.wpm + d)); save(); showWord(); };
  $("rSlower").addEventListener("click", () => setWpm(-25));
  $("rFaster").addEventListener("click", () => setWpm(25));
  $("rChunk").value = String(state.chunk);
  $("rChunk").addEventListener("change", () => { state.chunk = +$("rChunk").value; save(); showWord(); });

  /* ---- guided reading ---- */
  let gTimer = 0, gPlaying = false, gPos = 0;
  function buildGuide() {
    const w = words();
    $("guide").innerHTML = w.length ? w.map((x, i) => `<span data-i="${i}">${esc(x)}</span>`).join(" ") : `<p class="tv-muted">Paste a text below.</p>`;
    $("gSpeed").textContent = `${state.gwpm} wpm`;
    markGuide();
  }
  function markGuide() {
    const spans = $("guide").querySelectorAll("span[data-i]");
    spans.forEach((s, i) => { s.className = i < gPos ? "done" : i === gPos ? "now" : ""; });
    const now = spans[gPos];
    if (now && gPlaying) { const g = $("guide"); const top = now.offsetTop - g.offsetTop; if (top > g.scrollTop + g.clientHeight - 80 || top < g.scrollTop) g.scrollTop = top - 60; }
  }
  function gStep() {
    const w = words();
    if (gPos >= w.length - 1) { gPause(); return; }
    gPos++; markGuide();
    gTimer = setTimeout(gStep, (60000 / state.gwpm) * (/[.!?]$/.test(w[gPos]) ? 1.8 : 1));
  }
  function gPause() { gPlaying = false; clearTimeout(gTimer); $("gPlay").textContent = "Play"; }
  $("gPlay").addEventListener("click", () => { if (gPlaying) return gPause(); if (!words().length) return; if (gPos >= words().length - 1) gPos = 0; gPlaying = true; $("gPlay").textContent = "Pause"; markGuide(); gTimer = setTimeout(gStep, 60000 / state.gwpm); });
  $("guide").addEventListener("click", (e) => { const s = e.target.closest("[data-i]"); if (s) { gPos = +s.dataset.i; markGuide(); } });
  const setG = (d) => { state.gwpm = Math.max(80, Math.min(900, state.gwpm + d)); save(); $("gSpeed").textContent = `${state.gwpm} wpm`; };
  $("gSlower").addEventListener("click", () => setG(-20));
  $("gFaster").addEventListener("click", () => setG(20));

  function stopAll() { pause(); gPause(); }
  function srcInfo() { const n = words().length; $("srcInfo").textContent = n ? `${n} words · about ${Math.max(1, Math.round(n / 250))} min at an average pace` : ""; }
  $("src").value = state.src;
  $("src").addEventListener("input", () => { state.src = $("src").value.slice(0, 200000); state.pos = 0; gPos = 0; save(); srcInfo(); if (state.tab === "rsvp") showWord(); if (state.tab === "guide") buildGuide(); });
  $("sample").addEventListener("click", () => { $("src").value = TESTS.map((t) => t.text).join("\n\n"); $("src").dispatchEvent(new Event("input")); });
  $("clearSrc").addEventListener("click", () => { $("src").value = ""; $("src").dispatchEvent(new Event("input")); });
  document.addEventListener("keydown", (e) => {
    if (/input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey) return;
    if (state.tab === "rsvp") {
      if (e.code === "Space") { e.preventDefault(); playing ? pause() : play(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); sentenceJump(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); sentenceJump(1); }
      if (e.key === "ArrowUp") { e.preventDefault(); setWpm(25); }
      if (e.key === "ArrowDown") { e.preventDefault(); setWpm(-25); }
    }
    if (state.tab === "guide" && e.code === "Space") { e.preventDefault(); $("gPlay").click(); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopAll(); });
  srcInfo(); renderHist();
  tab(["test", "rsvp", "guide"].includes(state.tab) ? state.tab : "test");
})();
