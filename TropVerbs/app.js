/* TropVerbs — English irregular verbs. Data stays in this browser (localStorage "tropverbs.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropverbs.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const V = "be was/were been|become became become|begin began begun|bend bent bent|bet bet bet|bite bit bitten|bleed bled bled|blow blew blown|break broke broken|bring brought brought|build built built|burn burned/burnt burned/burnt|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|deal dealt dealt|dig dug dug|do did done|draw drew drawn|dream dreamed/dreamt dreamed/dreamt|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|fly flew flown|forbid forbade forbidden|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got got/gotten|give gave given|go went gone|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|know knew known|lay laid laid|lead led led|learn learned/learnt learned/learnt|leave left left|lend lent lent|let let let|lie lay lain|light lit/lighted lit/lighted|lose lost lost|make made made|mean meant meant|meet met met|pay paid paid|put put put|quit quit quit|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|shake shook shaken|shine shone shone|shoot shot shot|show showed shown/showed|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|speak spoke spoken|spell spelled/spelt spelled/spelt|spend spent spent|spill spilled/spilt spilled/spilt|split split split|spread spread spread|stand stood stood|steal stole stolen|stick stuck stuck|sting stung stung|strike struck struck|swear swore sworn|swim swam swum|swing swung swung|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|understand understood understood|wake woke woken|wear wore worn|win won won|write wrote written".split("|").map((l) => { const [b, p, pp] = l.split(" "); return { b, p: p.split("/"), pp: pp.split("/") }; });
  const COMMON = "be have do say go get make know think take see come give find tell feel become leave put mean keep let begin show hear run hold bring write sit stand lose pay meet lead understand speak read spend grow buy send build fall cut sell eat drink sleep teach".split(" ");
  let state = TV.load(KEY, null) || {};
  state = { set: "common", st: {}, ...state };
  const save = () => TV.save(KEY, state);
  let cur = null, checked = false, streak = 0;
  const pool = () => state.set === "all" ? V : state.set === "weak" ? V.filter((v) => { const s = state.st[v.b]; return s && s.miss > 0 && s.miss / s.n > 0.2; }) : V.filter((v) => COMMON.includes(v.b));
  function next() {
    let p = pool();
    if (!p.length) { if (state.set === "weak") TV.toast("No weak verbs yet, showing all"); p = V; }
    const w = (v) => { const s = state.st[v.b]; return s ? 1 + (s.miss * 4) / s.n : 2; };
    let r = Math.random() * p.reduce((a, v) => a + w(v), 0);
    cur = p.find((v) => (r -= w(v)) <= 0) || p[0];
    checked = false;
    $("base").textContent = cur.b;
    ["p1", "p2"].forEach((id) => { $(id).value = ""; $(id).className = "tv-input"; $(id).disabled = false; });
    $("fb").textContent = "";
    $("p1").focus();
    score();
  }
  const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
  function check() {
    if (checked) return next();
    const a = norm($("p1").value), b = norm($("p2").value);
    if (!a && !b) { $("p1").focus(); return; }
    const ok1 = cur.p.includes(a) || (cur.b === "be" && ["was", "were", "was/were", "was or were"].includes(a)), ok2 = cur.pp.includes(b);
    $("p1").className = "tv-input " + (ok1 ? "ok" : "no"); $("p2").className = "tv-input " + (ok2 ? "ok" : "no");
    const ok = ok1 && ok2;
    const s = state.st[cur.b] || { n: 0, miss: 0 };
    s.n++; if (!ok) s.miss++; state.st[cur.b] = s; save();
    streak = ok ? streak + 1 : 0;
    $("fb").innerHTML = ok ? "✓ Right!" : `${cur.b} · <b>${cur.p.join(" / ")}</b> · <b>${cur.pp.join(" / ")}</b>`;
    checked = true; score(); table();
    if (ok) setTimeout(() => { if (checked) next(); }, 700);
  }
  function score() { const all = Object.values(state.st); const n = all.reduce((a, s) => a + s.n, 0), m = all.reduce((a, s) => a + s.miss, 0); $("score").textContent = `streak ${streak} · ${n} done · ${n ? Math.round(((n - m) / n) * 100) : 0}% right`; }
  $("form").addEventListener("submit", (e) => { e.preventDefault(); check(); });
  $("p1").addEventListener("keydown", (e) => { if (e.key === "Enter" && !checked && !$("p2").value) { e.preventDefault(); $("p2").focus(); } });
  $("check").addEventListener("click", check);
  $("next").addEventListener("click", next);
  $("say").addEventListener("click", () => { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${cur.b}, ${cur.p[0]}, ${cur.pp[0]}`); u.lang = "en-GB"; u.rate = 0.85; speechSynthesis.speak(u); });
  function table() {
    const q = $("q").value.trim().toLowerCase();
    $("tbody").innerHTML = V.filter((v) => !q || `${v.b} ${v.p.join(" ")} ${v.pp.join(" ")}`.includes(q)).map((v) => { const s = state.st[v.b]; const weak = s && s.miss / s.n > 0.2; return `<tr class="${weak ? "weak" : ""}"><td>${v.b}</td><td>${v.p.join(" / ")}</td><td>${v.pp.join(" / ")}</td><td class="tv-small">${s ? `${s.n - s.miss}/${s.n}` : ""}</td></tr>`; }).join("");
  }
  $("q").addEventListener("input", table);
  $("set").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; state.set = b.dataset.v; save(); $("set").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); next(); });
  $("set").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === state.set));
  $("reset").addEventListener("click", () => { if (confirm("Reset your scores?")) { state.st = {}; save(); table(); score(); } });
  $("toCards").addEventListener("click", () => {
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    if (tc.decks.some((d) => d.lib === "tropverbs")) return TV.toast("Already in TropCards");
    tc.decks.push({ id: uid(), name: "English irregular verbs", icon: "Vb", lang: "en-GB", dir: "fb", newPerDay: 15, lib: "tropverbs", cards: V.map((v) => ({ id: uid(), f: v.b, r: "", b: `${v.p.join("/")} · ${v.pp.join("/")}`, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc); TV.toast(`Added ${V.length} verbs to TropCards`);
  });
  window.TropVerbs = { V };
  table(); next();
})();
