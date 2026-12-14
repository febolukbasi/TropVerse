/* TropSpell — Dictation and spelling practice. Data stays in this browser (localStorage "tropspell.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropspell.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const LANGS = [["en-GB", "English (UK)"], ["en-US", "English (US)"], ["nl-NL", "Nederlands"], ["de-DE", "Deutsch"], ["fr-FR", "Français"], ["es-ES", "Español"], ["it-IT", "Italiano"], ["tr-TR", "Türkçe"]];
  const SAMPLES = {
    en: ["en-GB", "necessary, separate, definitely, accommodate, rhythm, embarrass, occurrence, conscience, recommend, receive, believe, weird, government, environment, Wednesday, February, library, pronunciation, beginning, independent"],
    nl: ["nl-NL", "eigenlijk, misschien, natuurlijk, tegenwoordig, enthousiast, interessant, onmiddellijk, recht, sowieso, financiën, bureau, chauffeur, cadeau, accommodatie, garage, horloge, idee, ingewikkeld, vrijwilliger, gezellig"],
    es: ["es-ES", "hola, gracias, mañana, árbol, canción, corazón, niño, también, ciudad, jamón, avión, lápiz, fácil, rápido, español"],
    fr: ["fr-FR", "bonjour, merci, beaucoup, aujourd'hui, château, élève, forêt, hôpital, fenêtre, garçon, français, être, voilà, cœur, noël"],
    de: ["de-DE", "Straße, Mädchen, Brötchen, schön, Frühstück, Entschuldigung, Kühlschrank, Fahrrad, Schmetterling, Geschwindigkeit, Größe, übermorgen, Weihnachten, Zug, Bäckerei"],
  };
  let state = TV.load(KEY, null) || {};
  state = { lang: "en-GB", words: SAMPLES.en[1], strict: false, ...state };
  const save = () => TV.save(KEY, state);
  let queue = [], cur = null, total = 0, right = 0, tries = 0, voices = [];
  const lv = () => { voices = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : []; };
  if ("speechSynthesis" in window) { lv(); speechSynthesis.onvoiceschanged = lv; }
  function say(rate) {
    if (!cur || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(cur);
    u.lang = state.lang;
    const v = voices.find((x) => x.lang.replace("_", "-") === state.lang) || voices.find((x) => x.lang.startsWith(state.lang.slice(0, 2)));
    if (v) u.voice = v;
    u.rate = rate || 0.85;
    speechSynthesis.speak(u);
  }
  const list = () => state.words.split(/[\n,;]+/).map((w) => w.trim()).filter(Boolean).slice(0, 300);
  function start() {
    queue = list().sort(() => Math.random() - 0.5);
    total = queue.length; right = 0;
    if (!total) { $("fb").textContent = "Add some words first."; return; }
    next();
  }
  function next() {
    cur = queue.shift() || null; tries = 0;
    $("ans").value = ""; $("hint").textContent = ""; $("fb").textContent = "";
    if (!cur) { $("fb").innerHTML = `🎉 Done! ${right} of ${total} right the first time.`; $("score").textContent = ""; TV.log("tropspell", "Dictation", `${right}/${total}`); return; }
    score(); $("ans").focus(); setTimeout(() => say(), 200);
  }
  const fold = (s) => (state.strict ? s.trim() : s.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss"));
  function diff(a, b) { // show the right spelling with wrong letters marked
    const out = [];
    const n = Math.max(a.length, b.length);
    for (let i = 0; i < n; i++) { if (a[i] === b[i]) out.push(`<span>${esc(b[i] || "")}</span>`); else { if (a[i]) out.push(`<span class="x">${esc(a[i])}</span>`); if (b[i]) out.push(`<span class="m">${esc(b[i])}</span>`); } }
    return out.join("");
  }
  function check() {
    if (!cur) return;
    const v = $("ans").value;
    if (!v.trim()) return;
    tries++;
    if (fold(v) === fold(cur)) {
      if (tries === 1) right++;
      $("fb").innerHTML = `✓ <b>${esc(cur)}</b>`;
      score();
      setTimeout(next, 700);
    } else {
      $("fb").innerHTML = `<div class="diff">${diff(v.trim(), cur)}</div><div class="hint">Correct spelling: <b>${esc(cur)}</b>. It will come back later.</div>`;
      if (tries === 1) queue.splice(Math.min(queue.length, 3), 0, cur);
      $("ans").select();
      setTimeout(() => { if ($("fb").innerHTML.includes("come back")) next(); }, 2200);
    }
  }
  function score() { $("score").textContent = `${total - queue.length - (cur ? 1 : 0)} / ${total} · ${right} right first time`; }
  $("ans").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
  $("play").addEventListener("click", () => { say(); $("ans").focus(); });
  $("slow").addEventListener("click", () => { say(0.5); $("ans").focus(); });
  $("hintBtn").addEventListener("click", () => { if (cur) $("hint").textContent = `${cur.length} letters, starts with “${cur[0]}”`; $("ans").focus(); });
  $("skip").addEventListener("click", () => { if (cur) { $("fb").innerHTML = `It was <b>${esc(cur)}</b>`; queue.push(cur); setTimeout(next, 1200); } });
  $("lang").innerHTML = LANGS.map(([c, n]) => `<option value="${c}">${n}</option>`).join("");
  $("lang").value = state.lang;
  $("lang").addEventListener("change", () => { state.lang = $("lang").value; save(); });
  $("words").value = state.words;
  $("words").addEventListener("input", () => { state.words = $("words").value.slice(0, 20000); save(); });
  $("strict").checked = state.strict;
  $("strict").addEventListener("change", (e) => { state.strict = e.target.checked; save(); });
  $("sample").addEventListener("change", () => { const s = SAMPLES[$("sample").value]; if (!s) return; state.lang = s[0]; state.words = s[1].split(", ").join("\n"); $("lang").value = state.lang; $("words").value = state.words; save(); $("sample").value = ""; start(); });
  $("start").addEventListener("click", start);
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === " ") { e.preventDefault(); say(); } });
  $("hint").textContent = "Press Start, listen, and type the word. Ctrl+Space plays it again.";
  queue = []; total = 0;
})();
