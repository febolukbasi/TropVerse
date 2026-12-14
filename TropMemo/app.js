/* TropMemo — Memory training games. Data stays in this browser (localStorage "tropmemo.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropmemo.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const WORDS = "apple anchor balloon banana bridge candle castle cloud dragon drum eagle engine feather flag forest garden guitar hammer helmet island jacket kettle ladder lemon lion magnet mirror monkey needle ocean orange owl pencil piano pirate planet pumpkin rabbit rainbow rocket saddle scissors shark shoe snake spoon star statue tiger tomato tractor trumpet turtle umbrella violin volcano wallet whale window wizard zebra crown diamond igloo kite lamp map nest parrot queen robot sandwich tent tooth train vase wheel yoyo".split(" ");
  const EMO = ["🍎", "🚀", "🐙", "🎸", "🌵", "🍩", "🦊", "⚽", "🎈", "🐢", "🌈", "🍕", "🦋", "🎲", "🔑", "🌙"];
  let state = TV.load(KEY, null) || {};
  state = { tab: "num", best: { num: 0, seq: 0, words: 0, pairs: 0 }, ...state };
  const save = () => TV.save(KEY, state);
  const R = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const A = $("arena");
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  function record(game, v, lowerBetter) {
    const b = state.best[game];
    const better = !b || (lowerBetter ? v < b : v > b);
    if (better) { state.best[game] = v; save(); renderRecords(); }
    return better && b;
  }
  function renderRecords() {
    const b = state.best;
    $("records").innerHTML = `<div class="tv-kpi"><span>Numbers: longest</span><b>${b.num || "—"} digits</b></div><div class="tv-kpi"><span>Sequence: highest level</span><b>${b.seq || "—"}</b></div><div class="tv-kpi"><span>Word list: most recalled</span><b>${b.words || "—"} / 20</b></div><div class="tv-kpi"><span>Pairs: fewest moves</span><b>${b.pairs || "—"}</b></div>`;
  }
  function tab(t) {
    clearTimers();
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === t));
    ({ num: numIntro, seq: seqIntro, words: wordsIntro, pairs: pairsStart })[t]();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });

  /* ---- number memory ---- */
  let numLen = 3, numVal = "";
  function numIntro() {
    numLen = 3;
    A.innerHTML = `<div class="lvl">Remember the number. It disappears after a few seconds.</div><div class="digits">4 9 1 7</div><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" id="numGo">Start</button>`;
    $("numGo").onclick = numShow;
  }
  function numShow() {
    numVal = Array.from({ length: numLen }, (_, i) => (i === 0 ? 1 + R(9) : R(10))).join("");
    const ms = 1000 + numLen * 600;
    A.innerHTML = `<div class="lvl">Level <b>${numLen}</b> digits</div><div class="digits">${numVal.replace(/(\d{3})(?=\d)/g, "$1 ")}</div><div class="timerbar"><div class="tv-progress" id="nbar" style="--p:100%"><i style="transition:width ${ms}ms linear"></i></div></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => $("nbar").style.setProperty("--p", "0%")));
    later(() => {
      A.innerHTML = `<div class="lvl">What was the number?</div><input class="tv-input ans" id="numIn" inputmode="numeric" autocomplete="off" aria-label="The number"><button class="tv-btn tv-btn--primary" type="button" id="numOk">Check (Enter)</button>`;
      const inp = $("numIn"); inp.focus();
      const go = () => numCheck(inp.value.replace(/\D/g, ""));
      $("numOk").onclick = go;
      inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
    }, ms);
  }
  function numCheck(v) {
    if (v === numVal) {
      record("num", numLen);
      A.innerHTML = `<div class="lvl" style="color:var(--tv-ok)">✓ Correct: ${numLen} digits</div><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" id="numNext">Next: ${numLen + 1} digits (Enter)</button>`;
      numLen++;
      $("numNext").onclick = numShow; $("numNext").focus();
    } else {
      const reached = numLen - 1;
      A.innerHTML = `<div class="lvl" style="color:var(--tv-danger)">✗ It was</div><div class="digits">${numVal}</div><div class="tv-muted">You typed ${esc(v) || "nothing"}. You remembered ${reached} digits${reached >= 7 ? " — above average!" : "."}</div><button class="tv-btn tv-btn--primary" type="button" id="numAgain">Try again</button>`;
      TV.log("tropmemo", "Number memory", `${reached} digits`);
      $("numAgain").onclick = () => { numLen = 3; numShow(); }; $("numAgain").focus();
    }
  }

  /* ---- sequence memory ---- */
  let seq = [], seqPos = 0, seqLocked = true;
  function seqIntro() {
    A.innerHTML = `<div class="lvl">Watch the squares light up, then tap them in the same order.</div><div class="grid3 locked" id="g">${"<button type='button' class='cell'></button>".repeat(9)}</div><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" id="seqGo">Start</button>`;
    $("seqGo").onclick = () => { seq = []; seqNext(); };
  }
  function seqNext() {
    seq.push(R(9)); seqPos = 0; seqLocked = true;
    A.innerHTML = `<div class="lvl">Level <b>${seq.length}</b></div><div class="grid3 locked" id="g">${Array.from({ length: 9 }, (_, i) => `<button type="button" class="cell" data-c="${i}" aria-label="Square ${i + 1}"></button>`).join("")}</div><div class="tv-small" id="seqMsg">Watch…</div>`;
    const cells = A.querySelectorAll(".cell");
    const speed = Math.max(260, 600 - seq.length * 20);
    seq.forEach((c, i) => { later(() => cells[c].classList.add("lit"), 600 + i * speed); later(() => cells[c].classList.remove("lit"), 600 + i * speed + speed * 0.65); });
    later(() => { seqLocked = false; $("g").classList.remove("locked"); $("seqMsg").textContent = "Your turn"; }, 600 + seq.length * speed);
    $("g").onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if (!b || seqLocked) return;
      const c = +b.dataset.c;
      b.classList.add("lit"); setTimeout(() => b.classList.remove("lit"), 180);
      if (c !== seq[seqPos]) {
        seqLocked = true; b.classList.add("bad");
        const lvl = seq.length - 1;
        record("seq", lvl);
        TV.log("tropmemo", "Sequence memory", `level ${lvl}`);
        later(() => { A.innerHTML = `<div class="lvl" style="color:var(--tv-danger)">✗ Wrong square</div><div class="tv-muted">You reached level <b>${lvl}</b>.</div><button class="tv-btn tv-btn--primary" type="button" id="seqAgain">Try again</button>`; $("seqAgain").onclick = () => { seq = []; seqNext(); }; }, 700);
        return;
      }
      seqPos++;
      if (seqPos === seq.length) { seqLocked = true; record("seq", seq.length); $("seqMsg").textContent = "✓"; later(seqNext, 700); }
    };
  }

  /* ---- word list ---- */
  let list = [];
  function wordsIntro() {
    A.innerHTML = `<div class="lvl">You get 60 seconds to study 20 words. Then write down as many as you can, in any order.</div><p class="tv-muted" style="max-width:520px;margin:0">Tip: use a memory palace or a silly story (see below). Average people recall 7–10; with a technique, 15+ is normal.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" id="wGo">Start</button>`;
    $("wGo").onclick = wordsShow;
  }
  function wordsShow() {
    list = shuffle(WORDS).slice(0, 20);
    let left = 60;
    A.innerHTML = `<div class="lvl" id="wLeft">60 s</div><div class="wordlist">${list.map((w) => `<span>${w}</span>`).join("")}</div><button class="tv-btn" type="button" id="wReady">I'm ready</button>`;
    const tickT = setInterval(() => { left--; const el = $("wLeft"); if (el) el.textContent = `${left} s`; if (left <= 0) { clearInterval(tickT); wordsRecall(); } }, 1000);
    timers.push(tickT);
    $("wReady").onclick = () => { clearInterval(tickT); wordsRecall(); };
  }
  function wordsRecall() {
    clearTimers();
    A.innerHTML = `<div class="lvl">Type every word you remember (spaces or new lines between them).</div><textarea class="tv-textarea recall" id="wIn" autocomplete="off" spellcheck="false"></textarea><button class="tv-btn tv-btn--primary" type="button" id="wCheck">Check</button>`;
    $("wIn").focus();
    $("wCheck").onclick = () => {
      const got = new Set($("wIn").value.toLowerCase().split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean));
      const hits = list.filter((w) => got.has(w) || got.has(w + "s"));
      record("words", hits.length);
      TV.log("tropmemo", "Word list", `${hits.length}/20`);
      A.innerHTML = `<div class="lvl">You remembered <b>${hits.length}</b> of 20</div><div class="wordlist">${list.map((w) => `<span class="${hits.includes(w) ? "hit" : "miss"}">${w}</span>`).join("")}</div><button class="tv-btn tv-btn--primary" type="button" id="wAgain">New list</button>`;
      $("wAgain").onclick = wordsShow;
    };
  }

  /* ---- pairs ---- */
  function pairsStart() {
    const deck = shuffle([...EMO.slice(0, 8), ...EMO.slice(0, 8)].map((e, i) => ({ e, i })));
    let open = [], moves = 0, found = 0, lock = false;
    const t0 = Date.now();
    A.innerHTML = `<div class="lvl" id="pInfo">Find all 8 pairs · moves <b>0</b></div><div class="pairs" id="pairs">${deck.map((c, k) => `<button type="button" class="card" data-k="${k}" aria-label="Card ${k + 1}">${c.e}</button>`).join("")}</div><button class="tv-btn tv-btn--ghost" type="button" id="pNew">New game</button>`;
    $("pNew").onclick = pairsStart;
    $("pairs").onclick = (e) => {
      const b = e.target.closest("[data-k]");
      if (!b || lock || b.classList.contains("open") || b.classList.contains("done")) return;
      b.classList.add("open"); open.push(b);
      if (open.length < 2) return;
      moves++;
      $("pInfo").innerHTML = `Find all 8 pairs · moves <b>${moves}</b>`;
      const [x, y] = open;
      if (deck[x.dataset.k].e === deck[y.dataset.k].e) {
        x.classList.replace("open", "done"); y.classList.replace("open", "done"); open = []; found++;
        if (found === 8) {
          const secs = Math.round((Date.now() - t0) / 1000);
          const pb = record("pairs", moves, true);
          TV.log("tropmemo", "Pairs", `${moves} moves`);
          $("pInfo").innerHTML = `🎉 Done in <b>${moves}</b> moves and ${secs}s${pb ? " · new record!" : ""} (perfect is 8)`;
        }
      } else { lock = true; setTimeout(() => { x.classList.remove("open"); y.classList.remove("open"); open = []; lock = false; }, 800); }
    };
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || /input|textarea/i.test(e.target.tagName)) return;
    const b = A.querySelector("#numNext, #numGo, #numAgain");
    if (b && document.activeElement !== b) { e.preventDefault(); b.click(); }
  });
  renderRecords();
  tab(["num", "seq", "words", "pairs"].includes(state.tab) ? state.tab : "num");
})();
