// kana: merged into Tropyglot from TropVerse's TropKana. Mounted in a shadow root by pages/courses.js.
// Saved progress stays in localStorage under the old key, so nothing is lost.
export const STYLE = "\n    \n    .setup { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 12px; }\n    .rows { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }\n    .arena { display: grid; place-items: center; gap: 14px; padding: 26px 12px 30px; text-align: center; }\n    .kana { font: 500 clamp(90px, 20vw, 150px)/1 \"Hiragino Sans\", \"Yu Gothic\", \"Meiryo\", \"Noto Sans JP\", sans-serif; }\n    .kana.word { font-size: clamp(54px, 11vw, 96px); letter-spacing: .04em; }\n    .ans { width: min(100%, 260px); height: 60px; text-align: center; font: 700 28px var(--tv-mono); }\n    .ans.bad { border-color: var(--tv-danger); }\n    .hint { min-height: 24px; color: var(--tv-text-2); }\n    .score { font: 700 15px var(--tv-mono); color: var(--tv-text-2); }\n    .opts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; width: min(100%, 520px); }\n    .opts button { height: 72px; border-radius: 14px; border: 1px solid var(--tv-line-strong); background: var(--tv-surface); color: var(--tv-text); font: 600 36px \"Hiragino Sans\", \"Yu Gothic\", \"Noto Sans JP\", sans-serif; cursor: pointer; }\n    .opts button.right { background: var(--tv-ok-soft); border-color: var(--tv-ok); } .opts button.wrong { background: var(--tv-danger-soft); border-color: var(--tv-danger); }\n    .chart { display: grid; grid-template-columns: repeat(5, minmax(0, 64px)); gap: 6px; }\n    .chart.y { grid-template-columns: repeat(3, minmax(0, 64px)); }\n    .cell { padding: 6px 2px; border-radius: 10px; border: 1px solid var(--tv-line); background: var(--tv-surface); text-align: center; cursor: pointer; color: var(--tv-text); font: inherit; }\n    .cell b { display: block; font: 500 26px \"Hiragino Sans\", \"Yu Gothic\", \"Noto Sans JP\", sans-serif; }\n    .cell span { font-size: 11.5px; color: var(--tv-text-3); }\n    .charts { display: flex; flex-wrap: wrap; gap: 22px; }\n    .charts h3 { margin: 0 0 8px; font-size: 14px; color: var(--tv-text-2); }\n  ";
export const HTML = "\n    <div class=\"setup\">\n      <div class=\"tv-segmented\" id=\"script\"><button type=\"button\" data-v=\"h\">Hiragana あ</button><button type=\"button\" data-v=\"k\">Katakana ア</button><button type=\"button\" data-v=\"b\">Both</button></div>\n      <div class=\"tv-segmented\" id=\"mode\"><button type=\"button\" data-v=\"type\">Type romaji</button><button type=\"button\" data-v=\"pick\">Pick the kana</button><button type=\"button\" data-v=\"words\">Read words</button></div>\n    </div>\n    <div class=\"rows\" id=\"rows\"></div>\n    <section class=\"tv-card\"><div class=\"arena\" id=\"arena\">\n      <div class=\"score\" id=\"score\"></div>\n      <div class=\"kana\" id=\"kana\" lang=\"ja\"></div>\n      <input class=\"tv-input ans\" id=\"ans\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" aria-label=\"Romaji\">\n      <div class=\"opts\" id=\"opts\" hidden></div>\n      <div class=\"hint\" id=\"hint\"></div>\n      <div class=\"tv-row\" style=\"justify-content:center\"><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"skip\">Show answer (Esc)</button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"say\">🔊 Hear it</button></div>\n    </div></section>\n    <section class=\"tv-card tv-card--pad\" style=\"margin-top:16px\">\n      <div class=\"tv-card__head\"><h2>Chart</h2><span class=\"tv-small\">Red = you often miss it. Tap to hear.</span></div>\n      <div class=\"charts\" id=\"charts\"></div>\n    </section>\n  ";

export function mount(root, opts = {}) {
  const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

  const TV = window.TropVerse;
  const $ = (id) => root.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropkana.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const ROWS = [
    ["a", "Vowels", "a i u e o", "あいうえお", "アイウエオ"], ["k", "K", "ka ki ku ke ko", "かきくけこ", "カキクケコ"], ["s", "S", "sa shi su se so", "さしすせそ", "サシスセソ"],
    ["t", "T", "ta chi tsu te to", "たちつてと", "タチツテト"], ["n", "N", "na ni nu ne no", "なにぬねの", "ナニヌネノ"], ["h", "H", "ha hi fu he ho", "はひふへほ", "ハヒフヘホ"],
    ["m", "M", "ma mi mu me mo", "まみむめも", "マミムメモ"], ["y", "Y", "ya yu yo", "やゆよ", "ヤユヨ"], ["r", "R", "ra ri ru re ro", "らりるれろ", "ラリルレロ"],
    ["w", "W + n", "wa wo n", "わをん", "ワヲン"], ["g", "G", "ga gi gu ge go", "がぎぐげご", "ガギグゲゴ"], ["z", "Z", "za ji zu ze zo", "ざじずぜぞ", "ザジズゼゾ"],
    ["d", "D", "da ji zu de do", "だぢづでど", "ダヂヅデド"], ["b", "B", "ba bi bu be bo", "ばびぶべぼ", "バビブベボ"], ["p", "P", "pa pi pu pe po", "ぱぴぷぺぽ", "パピプペポ"],
    ["yo", "Combos (kya…)", "kya kyu kyo sha shu sho cha chu cho nya nyu nyo hya hyu hyo mya myu myo rya ryu ryo gya gyu gyo ja ju jo bya byu byo pya pyu pyo", "きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ", "キャ キュ キョ シャ シュ ショ チャ チュ チョ ニャ ニュ ニョ ヒャ ヒュ ヒョ ミャ ミュ ミョ リャ リュ リョ ギャ ギュ ギョ ジャ ジュ ジョ ビャ ビュ ビョ ピャ ピュ ピョ"],
  ];
  const ALT = { shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi", "di", "dji"], zu: ["du", "dzu"], wo: ["o"], n: ["nn", "n'"], sha: ["sya"], shu: ["syu"], sho: ["syo"], cha: ["tya", "cya"], chu: ["tyu", "cyu"], cho: ["tyo", "cyo"], ja: ["zya", "jya"], ju: ["zyu", "jyu"], jo: ["zyo", "jyo"] };
  const ALL = [];
  ROWS.forEach(([id, , ro, h, k]) => {
    const r = ro.split(" "), hs = id === "yo" ? h.split(" ") : [...h], ks = id === "yo" ? k.split(" ") : [...k];
    r.forEach((x, i) => { ALL.push({ row: id, r: x, h: hs[i], k: ks[i] }); });
  });
  // real words to read once you know the kana: [kana, meaning]
  const WORDS = [
    ["すし", "sushi"], ["ねこ", "cat"], ["いぬ", "dog"], ["みず", "water"], ["やま", "mountain"], ["かわ", "river"], ["あめ", "rain"], ["ひと", "person"], ["はな", "flower / nose"], ["とり", "bird"],
    ["うみ", "sea"], ["そら", "sky"], ["ほん", "book"], ["くるま", "car"], ["たまご", "egg"], ["さくら", "cherry blossom"], ["おちゃ", "green tea"], ["きっぷ", "ticket"], ["がっこう", "school"], ["せんせい", "teacher"],
    ["にほん", "Japan"], ["ともだち", "friend"], ["でんしゃ", "train"], ["しゃしん", "photo"], ["りょこう", "trip"], ["きょう", "today"], ["あした", "tomorrow"], ["ごはん", "rice / meal"], ["ひらがな", "hiragana"], ["かぞく", "family"],
    ["みせ", "shop"], ["えき", "station"], ["つくえ", "desk"], ["いす", "chair"], ["ふね", "ship"], ["ゆき", "snow"], ["かさ", "umbrella"], ["くつ", "shoes"], ["まど", "window"], ["おかね", "money"],
    ["じかん", "time"], ["べんきょう", "study"], ["びょういん", "hospital"], ["ぎゅうにゅう", "milk"], ["まっちゃ", "matcha"], ["ざっし", "magazine"], ["ちず", "map"], ["つき", "moon"], ["ほし", "star"], ["かお", "face"],
    ["みみ", "ear"], ["くち", "mouth"], ["あし", "foot / leg"], ["なつ", "summer"], ["ふゆ", "winter"], ["あさ", "morning"], ["よる", "night"], ["ぱん", "bread (usually パン)"], ["ありがとう", "thank you"], ["おいしい", "tasty"],
    ["コーヒー", "coffee"], ["テレビ", "TV"], ["パン", "bread"], ["カメラ", "camera"], ["ホテル", "hotel"], ["タクシー", "taxi"], ["バス", "bus"], ["アイス", "ice cream"], ["ケーキ", "cake"], ["ピザ", "pizza"],
    ["ゲーム", "game"], ["メール", "e-mail"], ["ノート", "notebook"], ["ペン", "pen"], ["トイレ", "toilet"], ["レストラン", "restaurant"], ["スマホ", "smartphone"], ["アニメ", "anime"], ["ラーメン", "ramen"], ["チーズ", "cheese"],
    ["ジュース", "juice"], ["サッカー", "football"], ["ベッド", "bed"], ["シャツ", "shirt"], ["ナイフ", "knife"], ["ミルク", "milk"], ["バナナ", "banana"], ["トマト", "tomato"], ["ドア", "door"], ["ギター", "guitar"],
  ];
  const KMAP = {};
  ROWS.forEach(([id, , ro, h, k]) => { const r = ro.split(" "), hs = id === "yo" ? h.split(" ") : [...h], ks = id === "yo" ? k.split(" ") : [...k]; r.forEach((x, i) => { KMAP[hs[i]] = { r: x, row: id }; KMAP[ks[i]] = { r: x, row: id }; }); });
  // kana word -> list of syllables [{r, row}] (handles small っ/ッ and the long-vowel mark ー)
  function parseWord(w) {
    const out = []; let dbl = false;
    for (let i = 0; i < w.length; i++) {
      const two = w.slice(i, i + 2), c = w[i];
      if (c === "っ" || c === "ッ") { dbl = true; continue; }
      if (c === "ー") { const last = out[out.length - 1]; if (last) out.push({ r: last.r.slice(-1), row: null, long: true }); continue; }
      const hit = KMAP[two] && two.length === 2 ? KMAP[two] : KMAP[c];
      if (!hit) return null;
      const syl = { ...hit };
      if (dbl) { syl.dbl = true; dbl = false; }
      out.push(syl);
      if (KMAP[two] && two.length === 2) i++;
    }
    return out;
  }
  const romaji = (syls, alt) => syls.map((x) => { let r = alt && ALT[x.r] && x.r !== "n" && x.r !== "wo" ? ALT[x.r][0] : x.r; if (x.dbl) r = (r.startsWith("ch") ? "t" : r[0]) + r; return r; }).join("");
  const collapse = (v) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s\-'’.]/g, "").replace(/([aiueo])\1+/g, "$1").replace(/ou/g, "o").replace(/nn/g, "n");
  const wordOK = (w) => w.syls.every((x) => !x.row || state.rows.includes(x.row));
  const WLIST = WORDS.map(([kana, mean]) => { const syls = parseWord(kana); return syls && { kana, mean, syls, kata: /[ァ-ン]/.test(kana), hep: romaji(syls), alt: romaji(syls, true) }; }).filter(Boolean);
  let state = TV.load(KEY, null) || {};
  state = { rows: ["a", "k", "s"], script: "h", mode: "type", stats: {}, ...state };
  const save = () => TV.save(KEY, state);
  let cur = null, wrongOnce = false, streak = 0;
  const pool = () => ALL.filter((x) => state.rows.includes(x.row)).flatMap((x) => (state.script === "b" ? [{ ...x, s: "h" }, { ...x, s: "k" }] : [{ ...x, s: state.script }]));
  const ch = (x) => (x.s === "k" ? x.k : x.h);
  const keyOf = (x) => ch(x);
  function weight(x) { const st = state.stats[keyOf(x)]; if (!st) return 3; return 1 + (st.miss * 3) / (st.n + 1) + (st.n < 3 ? 1 : 0); }
  function pick() {
    const p = pool();
    if (!p.length) return null;
    let tot = p.reduce((a, x) => a + weight(x), 0), r = Math.random() * tot, sel = p[0];
    for (const x of p) { r -= weight(x); if (r <= 0) { sel = x; break; } }
    if (cur && p.length > 1 && keyOf(sel) === keyOf(cur)) return pick();
    return sel;
  }
  let wcur = null;
  function nextWord() {
    const pool = WLIST.filter((w) => wordOK(w) && (state.script === "b" || (state.script === "k") === w.kata));
    $("ans").hidden = false; $("opts").hidden = true; $("ans").value = ""; $("ans").classList.remove("bad"); $("hint").textContent = "";
    if (!pool.length) { wcur = null; $("kana").textContent = "…"; $("hint").textContent = `No ${state.script === "k" ? "katakana" : state.script === "h" ? "hiragana" : ""} words use only the rows you picked yet. Add a few more rows above (or press All).`; return; }
    const st = state.wstats || {};
    const w8 = (w) => { const x = st[w.kana]; return !x ? 3 : 1 + (x.miss * 3) / (x.n + 1); };
    let tot = pool.reduce((a, w) => a + w8(w), 0), r = Math.random() * tot; wcur = pool[0];
    for (const w of pool) { r -= w8(w); if (r <= 0) { wcur = w; break; } }
    wrongOnce = false;
    $("kana").textContent = wcur.kana; $("kana").classList.add("word");
    $("ans").focus(); score();
  }
  function wordDone(ok) {
    const st = (state.wstats = state.wstats || {}); const x = (st[wcur.kana] = st[wcur.kana] || { n: 0, miss: 0 }); x.n++; if (!ok) x.miss++;
    streak = ok ? streak + 1 : 0; if (ok && opts.xp) opts.xp(1); save();
    $("hint").innerHTML = `<b>${esc(wcur.hep)}</b> · ${esc(wcur.mean)}`;
    say(wcur.kana);
    setTimeout(nextWord, ok ? 1100 : 1800);
  }
  function next() {
    $("kana").classList.remove("word");
    if (state.mode === "words") return nextWord();
    cur = pick(); wrongOnce = false;
    $("hint").textContent = "";
    if (!cur) { $("kana").textContent = "…"; $("hint").textContent = "Pick at least one row above."; return; }
    if (state.mode === "type") {
      $("kana").textContent = ch(cur); $("ans").hidden = false; $("opts").hidden = true; $("ans").value = ""; $("ans").classList.remove("bad"); $("ans").focus();
    } else {
      $("kana").textContent = cur.r; $("ans").hidden = true; $("opts").hidden = false;
      const others = pool().filter((x) => x.r !== cur.r && x.s === cur.s).sort(() => Math.random() - 0.5).slice(0, 3);
      const opts = [cur, ...others].sort(() => Math.random() - 0.5);
      $("opts").innerHTML = opts.map((o) => `<button type="button" data-k="${ch(o)}">${ch(o)}</button>`).join("");
    }
    score();
  }
  function score() { if (state.mode === "words") { const ws = Object.values(state.wstats || {}), n = ws.reduce((a, x) => a + x.n, 0), m = ws.reduce((a, x) => a + x.miss, 0); $("score").textContent = `streak ${streak} · ${n ? Math.round(((n - m) / n) * 100) : 0}% of words read right · ${ws.length} of ${WLIST.length} words seen`; return; } const n = Object.values(state.stats).reduce((a, s) => a + s.n, 0), m = Object.values(state.stats).reduce((a, s) => a + s.miss, 0); $("score").textContent = `streak ${streak} · ${n ? Math.round(((n - m) / n) * 100) : 0}% right overall`; }
  function record(ok) {
    const k = keyOf(cur);
    const st = state.stats[k] || { n: 0, miss: 0 };
    st.n++; if (!ok) st.miss++;
    state.stats[k] = st; save();
    streak = ok ? streak + 1 : 0; if (ok && opts.xp) opts.xp(1);
  }
  const accepts = (x, v) => v === x.r || (ALT[x.r] || []).includes(v);
  $("ans").addEventListener("input", () => {
    const v = $("ans").value.trim().toLowerCase();
    if (!v) return;
    if (state.mode === "words") {
      if (!wcur) return;
      if (v === wcur.hep || v === wcur.alt) { $("ans").classList.remove("bad"); wordDone(!wrongOnce); }
      else $("ans").classList.toggle("bad", !wcur.hep.startsWith(v) && !wcur.alt.startsWith(v) && collapse(v).length >= collapse(wcur.hep).length);
      return;
    }
    if (accepts(cur, v)) { record(!wrongOnce); renderCharts(); setTimeout(next, wrongOnce ? 300 : 80); return; }
    const all = [cur.r, ...(ALT[cur.r] || [])];
    if (!all.some((a) => a.startsWith(v))) { $("ans").classList.add("bad"); if (!wrongOnce && v.length >= Math.min(...all.map((a) => a.length))) { wrongOnce = true; } }
    else $("ans").classList.remove("bad");
  });
  $("ans").addEventListener("keydown", (e) => {
    if (state.mode === "words" && wcur) {
      if (e.key === "Enter") { e.preventDefault(); const v = $("ans").value; if (v && collapse(v) === collapse(wcur.hep)) wordDone(!wrongOnce); else { wrongOnce = true; $("ans").classList.add("bad"); $("hint").innerHTML = `Not quite. Read it again, or press Esc to see it.`; } }
      else if (e.key === "Escape") { e.preventDefault(); wrongOnce = true; $("hint").innerHTML = `It's <b>${esc(wcur.hep)}</b> (${esc(wcur.mean)}). Type it to go on.`; say(wcur.kana); }
      return;
    }
    if (e.key === "Escape" || (e.key === "Enter" && $("ans").classList.contains("bad"))) { e.preventDefault(); reveal(); }
  });
  function reveal() { wrongOnce = true; $("hint").innerHTML = `It's <b>${cur.r}</b>. Type it to go on.`; say(); }
  $("skip").addEventListener("click", () => { if (state.mode === "words") { if (wcur) { wrongOnce = true; $("hint").innerHTML = `It's <b>${esc(wcur.hep)}</b> (${esc(wcur.mean)}). Type it to go on.`; say(wcur.kana); $("ans").focus(); } } else if (state.mode === "type") reveal(); else { record(false); next(); } });
  $("opts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]");
    if (!b || $("opts").dataset.lock) return;
    const ok = b.dataset.k === ch(cur);
    $("opts").querySelectorAll("button").forEach((x) => { if (x.dataset.k === ch(cur)) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    record(ok); renderCharts(); if (ok && opts.xp) opts.xp(1);
    $("opts").dataset.lock = "1";
    setTimeout(() => { delete $("opts").dataset.lock; next(); }, ok ? 450 : 1200);
  });
  let voice = null;
  const findVoice = () => { const vs = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : []; voice = vs.find((v) => /^ja/i.test(v.lang)) || null; };
  if ("speechSynthesis" in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
  function say(t) { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t || (cur ? cur.h : "")); u.lang = "ja-JP"; if (voice) u.voice = voice; u.rate = 0.8; speechSynthesis.speak(u); }
  $("say").addEventListener("click", () => say(state.mode === "words" && wcur ? wcur.kana : undefined));
  function renderRows() {
    $("rows").innerHTML = ROWS.map(([id, name]) => `<button type="button" class="tv-chip" data-row="${id}" aria-pressed="${state.rows.includes(id)}">${name}</button>`).join("") + `<button type="button" class="tv-chip" data-row="*">All</button>`;
    const seg = (el, v) => $(el).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
    seg("script", state.script); seg("mode", state.mode);
  }
  function renderCharts() {
    const block = (s, title, ids) => `<div><h3>${title}</h3>${ids.map((id) => { const items = ALL.filter((x) => x.row === id); return `<div class="chart ${items.length === 3 ? "y" : ""}" style="margin-bottom:6px">${items.map((x) => { const c = s === "k" ? x.k : x.h; const st = state.stats[c]; const bad = st && st.n ? st.miss / st.n : 0; return `<button type="button" class="cell" data-say="${x.h}" style="${st && st.n ? `background:color-mix(in srgb, ${bad > 0.25 ? "var(--tv-danger)" : "var(--tv-ok)"} ${Math.round(Math.max(bad, 0.15) * 60)}%, var(--tv-surface))` : ""}"><b>${c}</b><span>${x.r}</span></button>`; }).join("")}</div>`; }).join("")}</div>`;
    const ids = ROWS.filter((r) => r[0] !== "yo").map((r) => r[0]);
    $("charts").innerHTML = (state.script !== "k" ? block("h", "Hiragana", ids) : "") + (state.script !== "h" ? block("k", "Katakana", ids) : "");
  }
  $("charts").addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (b) say(b.dataset.say); });
  $("rows").addEventListener("click", (e) => {
    const b = e.target.closest("[data-row]");
    if (!b) return;
    const id = b.dataset.row;
    if (id === "*") state.rows = ROWS.map((r) => r[0]);
    else state.rows = state.rows.includes(id) ? state.rows.filter((x) => x !== id) : [...state.rows, id];
    save(); renderRows(); next();
  });
  $("script").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.script = b.dataset.v; save(); renderRows(); renderCharts(); next(); } });
  $("mode").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.mode = b.dataset.v; save(); renderRows(); next(); } });
  window.TropKana = { WLIST, collapse, parseWord, ALL, accepts };
  renderRows(); renderCharts(); next();

  return () => {
    offs.forEach((f) => f());
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
    
  };
}
