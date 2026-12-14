/* TropGeo — Get better at GeoGuessr. Data stays in this browser (localStorage "tropgeo.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgeo.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SCRIPTS = [["Ελληνικά · οδός", "Greek: Greece, Cyprus"], ["רחוב", "Hebrew: Israel"], ["شارع", "Arabic: Middle East, North Africa"], ["ถนน", "Thai: Thailand (loops on the letters)"], ["ផ្លូវ", "Khmer: Cambodia"], ["ຖະໜົນ", "Lao: Laos (rounder than Thai)"], ["길 · 도로", "Hangul: South Korea (circles and lines)"], ["ひらがな · 道路", "Japanese: kana mixed with kanji"], ["道路 · 街", "Chinese characters only: Taiwan, Hong Kong, Macau"], ["मार्ग", "Devanagari (line on top): India, Nepal"], ["সড়ক", "Bengali: Bangladesh, eastern India"], ["මාර්ගය", "Sinhala (very round): Sri Lanka"], ["சாலை", "Tamil: southern India, Sri Lanka"], ["ქუჩა", "Georgian: Georgia"], ["Улица", "Cyrillic: see below"]];
  const CYR = [["і ї є ґ", "Ukrainian (no ы, э)"], ["ы э ъ", "Russian"], ["ъ used a lot, no ы or э", "Bulgarian"], ["ј љ њ ћ ђ", "Serbian"], ["ѓ ќ ѕ ј", "North Macedonian"], ["ә ғ қ ң ө ұ", "Kazakh"], ["ң ө ү (no ә)", "Kyrgyz"], ["ө ү with long words", "Mongolian"]];
  const LAT = [["ł ą ę ś ź ż", "Polish"], ["ř ů ě", "Czech"], ["ľ ĺ ŕ ô", "Slovak"], ["ő ű", "Hungarian"], ["ș ț ă", "Romanian"], ["ğ ş ı İ", "Turkish"], ["ð þ", "Icelandic (ð also Faroese)"], ["æ ø å", "Danish or Norwegian"], ["å ä ö (no æ ø)", "Swedish or Finnish"], ["õ ä ö ü", "Estonian"], ["ā ē ī ķ ļ ņ ģ", "Latvian"], ["ė į ų ū", "Lithuanian"], ["ß · straße", "German"], ["ñ", "Spanish"], ["ã õ ç", "Portuguese (Portugal, Brazil)"], ["ë ç", "Albanian"], ["ħ ċ ġ ż", "Maltese"], ["đ ư ơ ạ ế", "Vietnamese (stacked accents)"], ["č ć đ š ž", "Croatian, Bosnian, Serbian (Latin)"], ["č š ž (no ć, đ)", "Slovenian"], ["ij · straat", "Dutch"], ["ŵ ŷ · ll · dd", "Welsh"]];
  const STREETS = [["straat · weg", "Netherlands, Belgium (Flanders)"], ["Straße · Str.", "Germany, Austria"], ["rue", "France, Belgium (Wallonia)"], ["via · viale", "Italy"], ["calle · avenida", "Spain, Latin America"], ["rua · avenida", "Portugal, Brazil"], ["ulica · ul.", "Poland (also Croatia, Slovakia…)"], ["ulice", "Czechia"], ["utca", "Hungary"], ["strada", "Romania"], ["sokak · cadde", "Turkey"], ["gatan · vägen", "Sweden"], ["vej · gade", "Denmark"], ["vei · gate", "Norway"], ["tie · katu", "Finland"], ["tänav · maantee", "Estonia"], ["iela", "Latvia"], ["gatvė", "Lithuania"], ["jalan · Jl.", "Indonesia, Malaysia"], ["ถนน thanon", "Thailand"]];
  const LEFT = ["United Kingdom", "Ireland", "Isle of Man", "Jersey", "Malta", "Cyprus", "South Africa", "Lesotho", "Eswatini", "Botswana", "Namibia", "Kenya", "Uganda", "Tanzania", "Mozambique", "Zambia", "Zimbabwe", "Japan", "Thailand", "Malaysia", "Singapore", "Indonesia", "India", "Sri Lanka", "Bangladesh", "Bhutan", "Nepal", "Hong Kong", "Macau", "Australia", "New Zealand", "Christmas Island", "US Virgin Islands"];
  const RIGHT = ["Netherlands", "Germany", "France", "Spain", "Portugal", "Italy", "Poland", "Sweden", "Norway", "Finland", "Turkey", "Greece", "Russia", "USA", "Canada", "Mexico", "Brazil", "Argentina", "Chile", "Colombia", "Peru", "South Korea", "Taiwan", "Philippines", "Vietnam", "Cambodia", "Israel", "Ghana", "Senegal", "Nigeria", "Mongolia", "Kazakhstan", "Ukraine", "Romania", "Hungary", "Czechia"];
  const CODES = [["+31", "Netherlands", ".nl"], ["+32", "Belgium", ".be"], ["+33", "France", ".fr"], ["+34", "Spain", ".es"], ["+39", "Italy", ".it"], ["+44", "United Kingdom", ".uk"], ["+353", "Ireland", ".ie"], ["+49", "Germany", ".de"], ["+43", "Austria", ".at"], ["+41", "Switzerland", ".ch"], ["+45", "Denmark", ".dk"], ["+46", "Sweden", ".se"], ["+47", "Norway", ".no"], ["+358", "Finland", ".fi"], ["+48", "Poland", ".pl"], ["+420", "Czechia", ".cz"], ["+36", "Hungary", ".hu"], ["+40", "Romania", ".ro"], ["+30", "Greece", ".gr"], ["+90", "Turkey", ".tr"], ["+351", "Portugal", ".pt"], ["+7", "Russia, Kazakhstan", ".ru / .kz"], ["+380", "Ukraine", ".ua"], ["+1", "USA, Canada", ".us / .ca"], ["+52", "Mexico", ".mx"], ["+55", "Brazil", ".br"], ["+54", "Argentina", ".ar"], ["+56", "Chile", ".cl"], ["+57", "Colombia", ".co"], ["+51", "Peru", ".pe"], ["+27", "South Africa", ".za"], ["+254", "Kenya", ".ke"], ["+61", "Australia", ".au"], ["+64", "New Zealand", ".nz"], ["+81", "Japan", ".jp"], ["+82", "South Korea", ".kr"], ["+886", "Taiwan", ".tw"], ["+66", "Thailand", ".th"], ["+60", "Malaysia", ".my"], ["+62", "Indonesia", ".id"], ["+63", "Philippines", ".ph"], ["+91", "India", ".in"], ["+972", "Israel", ".il"]];
  let state = TV.load(KEY, null) || {};
  state = { learned: {}, best: {}, drill: "letters", ...state };
  const save = () => TV.save(KEY, state);
  const card = ([s, t]) => `<div class="clue"><div class="sample">${esc(s)}</div><span>${esc(t)}</span></div>`;
  $("scriptGrid").innerHTML = SCRIPTS.map(card).join("");
  $("cyrGrid").innerHTML = CYR.map(card).join("");
  $("latGrid").innerHTML = LAT.map(card).join("");
  $("streetGrid").innerHTML = STREETS.map(card).join("");
  $("leftGrid").innerHTML = [["Europe", "United Kingdom, Ireland, Isle of Man, Jersey, Malta, Cyprus"], ["Africa", "South Africa, Lesotho, Eswatini, Botswana, Namibia, Kenya, Uganda, Tanzania, Mozambique, Zambia, Zimbabwe"], ["Asia", "Japan, Thailand, Malaysia, Singapore, Indonesia, India, Sri Lanka, Bangladesh, Bhutan, Nepal, Hong Kong, Macau"], ["Oceania", "Australia, New Zealand, Christmas Island"], ["Americas", "Almost all drive on the right. Exceptions are small Caribbean islands like the US Virgin Islands."]].map(([r, l]) => `<div class="clue"><div class="sample" style="font-size:18px">⬅ ${r}</div><span>${l}</span></div>`).join("");
  $("codeTable").innerHTML = CODES.map(([c, n, d]) => `<tr><td>${c}</td><td>${n}</td><td>${d}</td></tr>`).join("");

  /* table of contents + progress */
  const lessons = [...document.querySelectorAll(".lesson")];
  function renderToc() {
    const done = lessons.filter((l) => state.learned[l.id]).length;
    $("toc").innerHTML = `<b style="padding:0 10px">Your progress</b><div class="tv-progress" style="--p:${(done / lessons.length) * 100}%"><i></i></div><span class="tv-small" style="padding:0 10px 6px">${done} of ${lessons.length} lessons</span>` + lessons.map((l) => `<a href="#${l.id}" class="${state.learned[l.id] ? "done" : ""}">${esc(l.dataset.title)}</a>`).join("");
    document.querySelectorAll("[data-learn]").forEach((c) => { c.checked = !!state.learned[c.dataset.learn]; });
  }
  document.addEventListener("change", (e) => {
    const k = e.target.dataset.learn;
    if (!k) return;
    state.learned[k] = e.target.checked; save(); renderToc();
    if (e.target.checked) TV.log("tropgeo", "Learned", document.getElementById(k).dataset.title.replace(/^\d+\.\s*/, ""));
  });

  /* drills */
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let q = null, streak = 0, answered = false;
  function makeQ() {
    let d = state.drill;
    if (d === "mixed") d = pick(["letters", "side", "codes", "streets"]);
    if (d === "streets") {
      const it = pick(STREETS);
      const wrong = shuffle(STREETS.filter((x) => x[1] !== it[1])).slice(0, 3).map((x) => x[1]);
      return { prompt: `“${it[0]}” on a street sign`, answer: it[1], opts: shuffle([it[1], ...wrong]) };
    }
    if (d === "letters") {
      const pool = [...LAT, ...CYR, ...SCRIPTS.slice(0, 14)];
      const it = pick(pool);
      const wrong = shuffle(pool.filter((x) => x[1] !== it[1])).slice(0, 3).map((x) => x[1]);
      return { prompt: it[0], answer: it[1], opts: shuffle([it[1], ...wrong]) };
    }
    if (d === "side") {
      const left = Math.random() < 0.5;
      const c = pick(left ? LEFT : RIGHT);
      return { prompt: c, answer: left ? "⬅ Left" : "Right ➡", opts: ["⬅ Left", "Right ➡"] };
    }
    const it = pick(CODES);
    const wrong = shuffle(CODES.filter((x) => x !== it)).slice(0, 3).map((x) => x[1]);
    return { prompt: `${it[0]}  ·  ${it[2]}`, answer: it[1], opts: shuffle([it[1], ...wrong]) };
  }
  function renderQ() {
    q = makeQ(); answered = false;
    const best = state.best[state.drill] || 0;
    const a = (state.acc || {})[state.drill];
    $("quiz").innerHTML = `<div class="score">streak ${streak} · best ${best}${a && a[1] ? ` · ${Math.round((a[0] / a[1]) * 100)}% right of ${a[1]}` : ""}</div><div class="q">${esc(q.prompt)}</div><div class="opts ${q.opts.length === 2 ? "lr" : ""}">${q.opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  }
  $("quiz").addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]");
    if (!b || answered) return;
    answered = true;
    const ok = b.dataset.o === q.answer;
    $("quiz").querySelectorAll("[data-o]").forEach((x) => { if (x.dataset.o === q.answer) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    const acc = (state.acc = state.acc || {}); const a = (acc[state.drill] = acc[state.drill] || [0, 0]); a[1]++; if (ok) a[0]++;
    if (!ok) { state.missed = state.missed || {}; state.missed[q.prompt] = (state.missed[q.prompt] || 0) + 1; }
    save();
    if (ok) { streak++; if (streak > (state.best[state.drill] || 0)) { state.best[state.drill] = streak; save(); } }
    else streak = 0;
    setTimeout(renderQ, ok ? 600 : 1500);
  });
  $("drillPick").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b) return; state.drill = b.dataset.d; save(); streak = 0; $("drillPick").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); renderQ(); });
  $("drillPick").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.d === state.drill));

  /* decks for TropCards */
  const DECKS = {
    letters: { name: "GeoGuessr: letters & scripts", icon: "🔤", cards: [...LAT, ...CYR, ...SCRIPTS.slice(0, 14), ...STREETS].map(([f, b]) => ({ f, r: "", b })) },
    codes: { name: "GeoGuessr: phone codes & domains", icon: "☎️", cards: CODES.flatMap(([c, n, d]) => [{ f: c, r: "", b: n }, { f: d, r: "", b: n }]) },
    side: { name: "GeoGuessr: drive on the left", icon: "⬅", cards: [...LEFT.map((c) => ({ f: c, r: "", b: "Left" })), ...RIGHT.map((c) => ({ f: c, r: "", b: "Right" }))] },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-deck]");
    if (!b) return;
    const d = DECKS[b.dataset.deck];
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    const lib = "tropgeo-" + b.dataset.deck;
    if (tc.decks.some((x) => x.lib === lib)) return TV.toast("That deck is already in TropCards");
    tc.decks.push({ id: uid(), name: d.name, icon: d.icon, lang: "", dir: "fb", newPerDay: 15, lib, cards: d.cards.map((c) => ({ id: uid(), ...c, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc);
    TV.toast(`Added ${d.cards.length} cards to TropCards`);
  });
  window.TropGeo = { CODES, LEFT };
  renderToc(); renderQ();
})();
