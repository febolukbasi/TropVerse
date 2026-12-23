/* TropCards — flashcards with spaced repetition. Data: localStorage "tropcards.v1"
   A card: { id, f: front, r: reading (optional), b: back, s: "new"|"learn"|"review", due, ivl (days), ease, reps, lapses } */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropcards.v1";
  const MIN = 60000, DAY = 86400000;
  const LANGS = [["", "Don't read aloud"], ["zh-CN", "Mandarin Chinese"], ["zh-TW", "Chinese (Taiwan)"], ["zh-HK", "Cantonese"], ["ja-JP", "Japanese"], ["ko-KR", "Korean"],
    ["ru-RU", "Russian"], ["uk-UA", "Ukrainian"], ["el-GR", "Greek"], ["ar-SA", "Arabic"], ["hi-IN", "Hindi"], ["th-TH", "Thai"], ["vi-VN", "Vietnamese"],
    ["en-US", "English"], ["nl-NL", "Dutch"], ["de-DE", "German"], ["fr-FR", "French"], ["es-ES", "Spanish"], ["it-IT", "Italian"], ["pt-PT", "Portuguese"],
    ["tr-TR", "Turkish"], ["pl-PL", "Polish"], ["sv-SE", "Swedish"]];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  /* ================= state ================= */
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.decks)) state = { decks: [], today: null, history: {}, mode: "flip", auto: false };
  state.history = state.history && typeof state.history === "object" ? state.history : {};
  state.decks = state.decks.filter((d) => d && d.id && Array.isArray(d.cards)).map(cleanDeck);
  const save = () => TV.save(KEY, state);

  function cleanDeck(d) {
    return {
      id: d.id, name: String(d.name || "Deck").slice(0, 60), icon: String(d.icon || "★").slice(0, 4), lang: d.lang || "",
      dir: ["fb", "bf", "mix"].includes(d.dir) ? d.dir : "fb", newPerDay: Math.max(1, Math.min(200, +d.newPerDay || 15)), lib: d.lib || "",
      cards: d.cards.filter((c) => c && c.f && c.b).map((c) => ({
        id: c.id || uid(), f: String(c.f), r: String(c.r || ""), b: String(c.b),
        s: ["new", "learn", "review"].includes(c.s) ? c.s : "new", due: +c.due || 0, ivl: +c.ivl || 0, ease: +c.ease || 2.5, reps: +c.reps || 0, lapses: +c.lapses || 0,
      })),
    };
  }

  /* ================= dates ================= */
  const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const endOfDay = () => startOfDay() + DAY - 1;
  function today() {
    if (!state.today || state.today.date !== dayKey()) state.today = { date: dayKey(), newSeen: {}, extra: {}, reviews: 0 };
    return state.today;
  }

  /* ================= scheduling (SM-2 style) ================= */
  // grade: 1 again, 2 hard, 3 good, 4 easy
  function next(c, g) {
    const now = Date.now();
    let { s, ivl, ease, lapses } = c;
    const inDays = (n) => startOfDay() + Math.round(n) * DAY + 4 * 3600000; // due early that day
    if (s === "new" || s === "learn") {
      if (g === 1) return { s: "learn", due: now + MIN, ivl, ease, lapses };
      if (g === 2) return { s: "learn", due: now + 6 * MIN, ivl, ease, lapses };
      const base = ivl > 0 ? ivl : g === 4 ? 4 : 1; // relearned cards keep their shortened interval
      const n = g === 4 ? Math.max(base, ivl > 0 ? ivl * 1.5 : 4) : base;
      return { s: "review", ivl: n, due: inDays(n), ease, lapses };
    }
    // review
    if (g === 1) return { s: "learn", due: now + 10 * MIN, ivl: Math.max(1, Math.round(ivl * 0.3)), ease: Math.max(1.3, ease - 0.2), lapses: lapses + 1 };
    let n;
    if (g === 2) { n = Math.max(ivl + 1, ivl * 1.2); ease = Math.max(1.3, ease - 0.15); }
    else if (g === 3) n = Math.max(ivl + 1, ivl * ease);
    else { n = Math.max(ivl + 2, ivl * ease * 1.3); ease += 0.15; }
    n = Math.min(3650, n);
    return { s: "review", ivl: n, due: inDays(n), ease, lapses };
  }
  function label(c, g) {
    const n = next(c, g);
    if (n.s === "learn") return `${Math.round((n.due - Date.now()) / MIN)} min`;
    const d = Math.round(n.ivl);
    return d < 30 ? `${d} d` : d < 365 ? `${Math.round(d / 30)} mo` : `${(d / 365).toFixed(1).replace(".0", "")} y`;
  }
  const isDue = (c) => (c.s === "learn") || (c.s === "review" && c.due <= endOfDay());
  const mastered = (c) => c.s === "review" && c.ivl >= 21;
  function newLeft(d) {
    const t = today();
    return Math.max(0, d.newPerDay + (t.extra[d.id] || 0) - (t.newSeen[d.id] || 0));
  }
  function counts(d) {
    const nNew = d.cards.filter((c) => c.s === "new").length;
    return {
      total: d.cards.length, due: d.cards.filter(isDue).length, newToday: Math.min(nNew, newLeft(d)), newAll: nNew,
      mastered: d.cards.filter(mastered).length,
    };
  }

  /* ================= import parser ================= */
  const SEPS = ["\t", " | ", "|", " = ", "=", " — ", " – ", " - ", ";", ":", ","];
  function splitCsv(line, sep) {
    const out = [];
    let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"' && !cur.trim()) q = true;
      else if (ch === sep) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out;
  }
  function splitLine(line, sep) {
    if (sep === "|" || sep === " | ") return line.replace(/^\s*\||\|\s*$/g, "").split(/\s*\|\s*/);
    if (sep === "\t") return line.split("\t");
    if (sep === "," || sep === ";") return splitCsv(line, sep);
    if (sep === ":" || sep === "=" || sep === " = ") { const i = line.indexOf(sep.trim()); return i < 0 ? [line] : [line.slice(0, i), line.slice(i + 1)]; }
    if (sep === " - " || sep === " – " || sep === " — ") return line.split(/\s+[-–—]\s+/);
    return line.split(sep);
  }
  function parse(text, sepChoice, cols, swap) {
    text = String(text || "").replace(/\r\n?/g, "\n").trim();
    if (!text) return { cards: [], skipped: 0, how: "" };
    let rows = [], skipped = 0, how = "";

    // a TropCards / JSON list
    if (/^[[{]/.test(text)) {
      try {
        const j = JSON.parse(text);
        const arr = Array.isArray(j) ? j : Array.isArray(j.cards) ? j.cards : [];
        rows = arr.map((o) => [o.f ?? o.front ?? o.term ?? o.word ?? o.question, o.r ?? o.reading ?? o.pinyin ?? "", o.b ?? o.back ?? o.definition ?? o.meaning ?? o.answer]).filter((r) => r[0] && r[2]).map((r) => r.map(String));
        return finish(rows.map((r) => ({ f: r[0], r: r[1], b: r[2] })), 0, "JSON");
      } catch (e) { /* not JSON after all */ }
    }

    // Q: … / A: … blocks
    if (/^\s*(q|question|vraag)\s*[:.]/im.test(text) && /^\s*(a|answer|antwoord)\s*[:.]/im.test(text)) {
      const cards = [];
      let cur = null, field = null;
      text.split("\n").forEach((l) => {
        const q = l.match(/^\s*(?:q|question|vraag)\s*[:.]\s*(.*)$/i), a = l.match(/^\s*(?:a|answer|antwoord)\s*[:.]\s*(.*)$/i);
        if (q) { if (cur && cur.f && cur.b) cards.push(cur); cur = { f: q[1], r: "", b: "" }; field = "f"; }
        else if (a && cur) { cur.b = a[1]; field = "b"; }
        else if (cur && field && l.trim()) cur[field] += (cur[field] ? "\n" : "") + l.trim();
      });
      if (cur && cur.f && cur.b) cards.push(cur);
      return finish(cards, 0, "Q: / A: blocks");
    }

    let lines = text.split("\n").map((l) => l.trim()).filter((l) => l && !/^\|?\s*:?-{3,}/.test(l)); // drop markdown table rules
    // strip numbering and bullets that an AI or a list often adds
    const numbered = lines.filter((l) => /^\d+[.)]\s+/.test(l)).length > lines.length * 0.6;
    lines = lines.map((l) => (numbered ? l.replace(/^\d+[.)]\s+/, "") : l).replace(/^[•*·]\s+/, ""));

    let sep = sepChoice;
    if (sep === "auto") {
      sep = SEPS.find((s) => lines.filter((l) => splitLine(l, s).filter((p) => p.trim()).length >= 2).length >= Math.max(1, lines.length * 0.6)) || "lines";
    }
    if (sep === "lines") {
      how = "front and back on separate lines";
      const blocks = text.split(/\n\s*\n/).map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean)).filter((b) => b.length);
      const cards = [];
      if (blocks.length > 1 && blocks.every((b) => b.length >= 2)) blocks.forEach((b) => cards.push({ f: b[0], r: "", b: b.slice(1).join("\n") }));
      else for (let i = 0; i + 1 < lines.length; i += 2) cards.push({ f: lines[i], r: "", b: lines[i + 1] });
      if (lines.length % 2 && !(blocks.length > 1)) skipped++;
      return finish(cards, skipped, how);
    }
    how = { "\t": "tabs", " | ": "|", "|": "|", " = ": "=", "=": "=", " — ": "—", " – ": "–", " - ": "-", ";": ";", ":": ":", ",": "commas" }[sep] || sep;
    const cards = [];
    lines.forEach((l) => {
      const p = splitLine(l, sep).map((x) => x.trim());
      while (p.length && !p[p.length - 1]) p.pop();
      if (p.length < 2 || !p[0]) { skipped++; return; }
      if (p.length === 2) cards.push({ f: p[0], r: "", b: p[1] });
      else if (cols === "fbr") cards.push({ f: p[0], b: p[1], r: p.slice(2).join("; ") });
      else cards.push({ f: p[0], r: p[1], b: p.slice(2).join("; ") || p[1] });
    });
    return finish(cards, skipped, how);

    function finish(cs, sk, h) {
      cs = cs.map((c) => ({ f: String(c.f).trim(), r: String(c.r || "").trim(), b: String(c.b).trim() })).filter((c) => c.f && c.b);
      // header row
      if (cs.length > 1 && /^(front|term|word|question|hanzi|character|kanji|vraag|woord)$/i.test(cs[0].f) && /^(back|definition|meaning|answer|translation|antwoord|betekenis)$/i.test(cs[0].b)) cs.shift();
      if (swap) cs = cs.map((c) => ({ f: c.b, r: c.r, b: c.f }));
      return { cards: cs, skipped: sk, how: h };
    }
  }

  /* ================= decks ================= */
  const findDeck = (id) => state.decks.find((d) => d.id === id);
  function newCard(f, r, b) { return { id: uid(), f, r: r || "", b, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 }; }
  function addCards(deck, cards) {
    const seen = new Set(deck.cards.map((c) => c.f + "\u0000" + c.b));
    let added = 0;
    cards.forEach((c) => {
      const k = c.f + "\u0000" + c.b;
      if (seen.has(k)) return;
      seen.add(k);
      deck.cards.push(newCard(c.f, c.r, c.b));
      added++;
    });
    return added;
  }
  function createDeck(name, icon, lang, lib) {
    if (lang && !lang.includes("-")) lang = (LANGS.find(([v]) => v.startsWith(lang + "-")) || [lang])[0]; // "ja" → "ja-JP"
    const d = { id: uid(), name, icon: icon || [...name][0] || "★", lang: lang || "", dir: "fb", newPerDay: 15, lib: lib || "", cards: [] };
    state.decks.push(d);
    return d;
  }

  const library = window.TropLibrary({ state: () => state, save, createDeck, addCards, parse, go });

  /* ================= views ================= */
  let route = { view: "home" };
  function go(hash) { if (location.hash !== hash) location.hash = hash; else render(); }
  function readRoute() {
    const p = location.hash.replace(/^#\/?/, "").split("/");
    if (p[0] === "deck" && findDeck(p[1])) route = { view: "deck", id: p[1], tab: ["cards", "import", "settings"].includes(p[2]) ? p[2] : "cards" };
    else if (p[0] === "study" && (p[1] === "all" || findDeck(p[1]))) route = { view: "study", id: p[1], cram: p[2] === "practice" };
    else route = { view: "home" };
  }
  function render() {
    readRoute();
    library.close();
    if (route.view !== "study") stopStudy();
    $("viewHome").hidden = route.view !== "home";
    $("viewDeck").hidden = route.view !== "deck";
    $("viewStudy").hidden = route.view !== "study";
    $("head").hidden = route.view !== "home";
    if (route.view === "home") renderHome();
    if (route.view === "deck") renderDeck();
    if (route.view === "study") startStudy();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  // notes, lists and text sent from other tools become a new deck
  TV.receive("tropcards", (m) => {
    if (m.kind === "cards" && m.data) { // ready-made cards; the same title adds to that deck
      const name = String(m.data.title || "New cards").slice(0, 60), x = m.data, have = state.decks.find((d) => (x.lib && d.lib === x.lib) || d.name.toLowerCase() === name.toLowerCase());
      const deck = have || createDeck(name, x.icon || "📥", x.lang, x.lib), n = addCards(deck, x.cards);
      if (!have) { if (x.dir) deck.dir = x.dir; if (x.perDay) deck.newPerDay = x.perDay; } // travel phrases bring their own language and pace
      if (have && x.lib && !have.lib) have.lib = x.lib;
      save();
      if (have && !n && x.lib) return `“${deck.name}” is already complete`;
      if (window.top === window.self) setTimeout(() => go("#/deck/" + deck.id), 0);
      return n ? `${n} card${n === 1 ? "" : "s"} in “${name}”` : { ok: false, info: `“${name}” already has ${m.data.cards.length === 1 ? "that card" : "those cards"}.` };
    }
    const text = m.text || (m.items || []).join("\n");
    if (!text) return false;
    const res = parse(text.replace(/^#.*$/gm, "").replace(/^\s*[-*+]\s*(\[[ x]\]\s*)?/gm, ""), "auto", "frb", false);
    if (!res.cards.length) { TV.toast("No cards found: write one card per line, like “hola - hello”", 5000); return false; }
    const from = TV.find(m.from);
    const d = createDeck((m.title || "From " + (from ? from.name : "TropVerse")).slice(0, 60), "📥");
    addCards(d, res.cards); save();
    setTimeout(() => go("#/deck/" + d.id), 0);
  });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go === "home" ? "#/" : b.dataset.go); });

  /* ---------- home ---------- */
  function streak() {
    let n = 0;
    const d = new Date();
    if (!state.history[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
    while (state.history[dayKey(d.getTime())]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  /* review heatmap (last 12 weeks) and the coming week's workload */
  function renderProgress() {
    let box = document.getElementById("progressBox");
    if (!box) { box = document.createElement("div"); box.id = "progressBox"; box.className = "cards-progress"; $("kpis").after(box); }
    const weeks = 12, cells = [], start = new Date(); start.setHours(12, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - (weeks - 1) * 7);
    const mx = Math.max(1, ...Object.values(state.history));
    for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) {
      const day = new Date(start); day.setDate(start.getDate() + w * 7 + d);
      const k = dayKey(day.getTime()), n = state.history[k] || 0, future = day > new Date();
      const lvl = !n ? 0 : n / mx > 0.66 ? 4 : n / mx > 0.33 ? 3 : n / mx > 0.1 ? 2 : 1;
      cells.push(`<i style="grid-column:${w + 1};grid-row:${d + 1}" class="l${future ? "x" : lvl}" title="${day.toLocaleDateString(undefined, { day: "numeric", month: "short" })}: ${n} review${n === 1 ? "" : "s"}"></i>`);
    }
    const all = state.decks.flatMap((d) => d.cards);
    const fc = Array.from({ length: 7 }, (_, i) => { const s0 = new Date(); s0.setHours(0, 0, 0, 0); s0.setDate(s0.getDate() + i); const e0 = s0.getTime() + DAY; return { label: i === 0 ? "Today" : i === 1 ? "Tmrw" : s0.toLocaleDateString(undefined, { weekday: "short" }), n: all.filter((c) => (c.s === "review" && (i === 0 ? c.due < e0 : c.due >= s0.getTime() && c.due < e0)) || (i === 0 && c.s === "learn")).length }; });
    const fm = Math.max(1, ...fc.map((x) => x.n));
    const total30 = Object.entries(state.history).filter(([k]) => (Date.now() - new Date(k).getTime()) / DAY < 30).reduce((a, [, v]) => a + v, 0);
    box.innerHTML = `<div class="cp-heat"><div class="cp-h"><b>Last 12 weeks</b><span class="tv-small">${total30} reviews in the last 30 days</span></div><div class="cp-grid">${cells.join("")}</div></div>
      <div class="cp-fore"><div class="cp-h"><b>Coming week</b><span class="tv-small">reviews due</span></div><div class="cp-bars">${fc.map((x) => `<div><span class="cp-n">${x.n}</span><i style="height:${Math.max(2, (x.n / fm) * 64)}px"></i><span class="tv-small">${x.label}</span></div>`).join("")}</div></div>`;
  }
  function renderHome() {
    const all = state.decks.map(counts);
    const due = all.reduce((a, c) => a + c.due + c.newToday, 0);
    const total = all.reduce((a, c) => a + c.total, 0), mast = all.reduce((a, c) => a + c.mastered, 0);
    const st = streak();
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>To study now</span><b>${due}</b></div>
      <div class="tv-kpi"><span>Reviewed today</span><b>${today().reviews}</b></div>
      <div class="tv-kpi"><span>Streak</span><b>${st ? "🔥 " + st : 0} day${st === 1 ? "" : "s"}</b></div>
      <div class="tv-kpi"><span>Cards known well</span><b>${mast}<span class="tv-small"> / ${total}</span></b></div>`;
    renderProgress();
    $("studyAll").disabled = !due;
    $("studyAll").textContent = due ? `Study everything due (${due})` : "All done for now ✓";
    $("decks").innerHTML = state.decks.map((d) => {
      const c = counts(d);
      const pct = c.total ? Math.round((c.mastered / c.total) * 100) : 0;
      return `<article class="deck-card">
        <button class="deck-open" data-go="#/deck/${d.id}" aria-label="Open ${esc(d.name)}"><span class="deck-icon">${esc(d.icon)}</span>
          <span class="deck-text"><b translate="no">${esc(d.name)}</b><span class="tv-small">${c.total} card${c.total === 1 ? "" : "s"} · ${pct}% known well</span></span></button>
        <div class="tv-progress"><i style="width:${pct}%"></i></div>
        <div class="deck-foot">
          <span class="pill ${c.due ? "pill--due" : ""}">${c.due} to review</span><span class="pill">${c.newToday} new</span>
          <button class="tv-btn tv-btn--sm ${c.due + c.newToday ? "tv-btn--primary" : ""}" data-go="#/study/${d.id}${c.due + c.newToday ? "" : "/practice"}">${c.due + c.newToday ? "Study" : "Practice"}</button>
        </div></article>`;
    }).join("");
    $("noDecks").hidden = state.decks.length > 0;
    library.render();
  }
  $("studyAll").addEventListener("click", () => go("#/study/all"));
  $("newDeckBtn").addEventListener("click", () => {
    const name = (prompt("Name of the new deck:", "My deck") || "").trim();
    if (!name) return;
    const d = createDeck(name.slice(0, 60));
    save();
    go(`#/deck/${d.id}/import`);
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropcards-backup-${dayKey()}.json`, JSON.stringify({ app: "tropcards", version: 1, decks: state.decks, history: state.history }, null, 1), "application/json"));
  $("restoreFile").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== "tropcards" || !Array.isArray(j.decks)) throw new Error();
      if (state.decks.length && !confirm("Replace all your decks and progress with this backup?")) return;
      state.decks = j.decks.filter((d) => d && d.id && Array.isArray(d.cards)).map(cleanDeck);
      state.history = j.history || {};
      save(); renderHome();
      TV.toast(`Restored ${state.decks.length} decks`);
    } catch (err) { TV.toast("That isn't a TropCards backup."); }
  });

  /* ---------- deck ---------- */
  let editing = null;
  ScriptPad.mount(document.querySelector('[data-panel="cards"] .pad-host'));
  ScriptPad.mount(document.querySelector('[data-panel="import"] .pad-host'));
  ScriptPad.mount($("studyPad"));
  $("sLang").innerHTML = LANGS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");

  function dueText(c) {
    if (c.s === "new") return `<span class="tv-small">new</span>`;
    if (c.s === "learn") return `<span class="pill pill--due">learning</span>`;
    const days = Math.round((startOfDay(c.due) - startOfDay()) / DAY);
    return days <= 0 ? `<span class="pill pill--due">today</span>` : `<span class="tv-small">in ${days < 30 ? days + " d" : days < 365 ? Math.round(days / 30) + " mo" : (days / 365).toFixed(1) + " y"}</span>`;
  }
  function renderDeck() {
    const d = findDeck(route.id);
    const c = counts(d);
    $("dIcon").textContent = d.icon;
    $("dName").textContent = d.name;
    $("dMeta").textContent = `${c.total} cards · ${c.due} to review · ${c.newToday} new today · ${c.mastered} known well`;
    $("dStudy").textContent = c.due + c.newToday ? `Study (${c.due + c.newToday})` : "Practice anyway";
    document.querySelectorAll("#dTabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === route.tab));
    document.querySelectorAll(".dpanel").forEach((p) => { p.hidden = p.dataset.panel !== route.tab; });
    if (route.tab === "cards") renderCards();
    if (route.tab === "import") renderImport();
    if (route.tab === "settings") {
      $("sName").value = d.name; $("sIcon").value = d.icon; $("sLang").value = d.lang; $("sDir").value = d.dir; $("sNew").value = d.newPerDay;
    }
  }
  $("dTabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) go(`#/deck/${route.id}/${b.dataset.tab}`); });
  $("dStudy").addEventListener("click", () => { const c = counts(findDeck(route.id)); if (!c.total) return TV.toast("Add some cards first"); go(`#/study/${route.id}${c.due + c.newToday ? "" : "/practice"}`); });

  function renderCards() {
    const d = findDeck(route.id);
    const q = $("search").value.trim().toLowerCase();
    const list = d.cards.filter((c) => !q || (c.f + " " + c.r + " " + c.b).toLowerCase().includes(q));
    $("cardCount").textContent = q ? `${list.length} of ${d.cards.length} cards` : `${d.cards.length} card${d.cards.length === 1 ? "" : "s"}`;
    $("cardRows").innerHTML = list.slice(0, 500).map((c) => `<tr data-id="${c.id}"><td class="c-front" translate="no">${esc(c.f)}</td><td class="c-read" translate="no">${esc(c.r)}</td><td translate="no">${esc(c.b)}</td><td>${dueText(c)}</td>
      <td class="c-act"><button class="tv-icon-btn" data-act="edit" aria-label="Edit card">✎</button><button class="tv-icon-btn tv-icon-btn--danger" data-act="del" aria-label="Delete card">✕</button></td></tr>`).join("") +
      (list.length > 500 ? `<tr><td colspan="5" class="tv-small">…and ${list.length - 500} more. Search to find them.</td></tr>` : "");
    $("noCards").hidden = d.cards.length > 0;
  }
  $("search").addEventListener("input", renderCards);
  const addForm = $("addCard");
  function resetAdd() {
    editing = null; addForm.reset();
    $("addTitle").textContent = "Add a card"; $("addBtn").textContent = "Add card"; $("cancelEdit").hidden = true;
  }
  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = findDeck(route.id);
    const f = addForm.elements.f.value.trim(), r = addForm.elements.r.value.trim(), b = addForm.elements.b.value.trim();
    if (!f || !b) return;
    if (editing) { Object.assign(d.cards.find((c) => c.id === editing), { f, r, b }); TV.toast("Card saved"); resetAdd(); }
    else { if (!addCards(d, [{ f, r, b }])) return TV.toast("That card is already in this deck"); addForm.reset(); addForm.elements.f.focus(); }
    save(); renderDeck();
  });
  $("cancelEdit").addEventListener("click", resetAdd);
  $("cardRows").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const d = findDeck(route.id);
    const c = d.cards.find((x) => x.id === b.closest("[data-id]").dataset.id);
    if (b.dataset.act === "del") { d.cards = d.cards.filter((x) => x !== c); if (editing === c.id) resetAdd(); save(); renderDeck(); return; }
    editing = c.id;
    addForm.elements.f.value = c.f; addForm.elements.r.value = c.r; addForm.elements.b.value = c.b;
    $("addTitle").textContent = "Edit card"; $("addBtn").textContent = "Save card"; $("cancelEdit").hidden = false;
    addForm.scrollIntoView({ behavior: "smooth", block: "center" });
    addForm.elements.f.focus();
  });

  /* ---------- import ---------- */
  let parsed = { cards: [] };
  function renderImport() {
    parsed = parse($("impText").value, $("impSep").value, $("impCols").value, $("impSwap").checked);
    const d = findDeck(route.id);
    const have = new Set(d.cards.map((c) => c.f + "\u0000" + c.b));
    const fresh = parsed.cards.filter((c) => !have.has(c.f + "\u0000" + c.b)).length;
    $("impPreview").innerHTML = parsed.cards.length
      ? parsed.cards.slice(0, 12).map((c) => `<tr><td class="c-front" translate="no">${esc(c.f)}</td><td class="c-read" translate="no">${esc(c.r)}</td><td translate="no">${esc(c.b)}</td></tr>`).join("") + (parsed.cards.length > 12 ? `<tr><td colspan="3" class="tv-small">…and ${parsed.cards.length - 12} more</td></tr>` : "")
      : `<tr><td colspan="3" class="tv-small">${$("impText").value.trim() ? "No cards found yet. Try another “Split by”." : "Paste something to see the cards here."}</td></tr>`;
    $("impCount").textContent = parsed.cards.length ? `${parsed.cards.length} cards · split by ${parsed.how}` : "";
    $("impInfo").textContent = [parsed.cards.length && fresh < parsed.cards.length ? `${parsed.cards.length - fresh} already in the deck` : "", parsed.skipped ? `${parsed.skipped} line${parsed.skipped === 1 ? "" : "s"} skipped` : ""].filter(Boolean).join(" · ");
    $("impBtn").disabled = !fresh;
    $("impBtn").textContent = fresh ? `Add ${fresh} card${fresh === 1 ? "" : "s"}` : "Add cards";
    renderPrompt();
  }
  ["impText", "impSep", "impCols", "impSwap"].forEach((id) => $(id).addEventListener("input", renderImport));
  $("impExample").addEventListener("click", () => {
    $("impText").value = "苹果 | píngguǒ | apple\n香蕉 | xiāngjiāo | banana\n面包 | miànbāo | bread\n鸡蛋 | jīdàn | egg\n牛奶 | niúnǎi | milk";
    renderImport();
  });
  $("impBtn").addEventListener("click", () => {
    const d = findDeck(route.id);
    const n = addCards(d, parsed.cards);
    save();
    TV.toast(`Added ${n} card${n === 1 ? "" : "s"} to ${d.name}`);
    TV.log("tropcards", "Added cards", `${n} to ${d.name}`);
    $("impText").value = "";
    go(`#/deck/${d.id}/cards`);
  });
  function renderPrompt() {
    const topic = $("aiTopic").value.trim() || "[your topic]";
    const d = route.view === "deck" ? findDeck(route.id) : null;
    const reading = d && /^(zh|ja|ko)/.test(d.lang) ? "the pronunciation (pinyin with tone marks, or romaji)" : "the pronunciation or a short hint, or leave it empty";
    $("aiPrompt").textContent = `Make 30 flashcards about: ${topic}.\nOne card per line, in exactly this format:\nfront | reading | back\nFront is the word or question, reading is ${reading}, back is the answer or meaning.\nNo numbering, no headings, no extra text.`;
  }
  $("aiTopic").addEventListener("input", renderPrompt);
  $("aiAsk").addEventListener("click", () => {
    const bad = () => TV.toast("Couldn't copy here. Select the prompt and copy it.", 5000);
    if (navigator.clipboard) navigator.clipboard.writeText($("aiPrompt").textContent).then(() => TV.toast("Copied. Pick Haiku, then paste it in the chat.", 5000), bad); else bad();
    window.open("https://claude.ai/new", "_blank", "noopener");
  });
  $("aiCopy").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("aiPrompt").textContent); TV.toast("Prompt copied"); } catch (e) { TV.toast("Couldn't copy here"); } });

  /* ---------- settings ---------- */
  function setDeck(k, v) { const d = findDeck(route.id); d[k] = v; save(); renderDeck(); }
  $("sName").addEventListener("change", (e) => { if (e.target.value.trim()) setDeck("name", e.target.value.trim().slice(0, 60)); });
  $("sIcon").addEventListener("change", (e) => { if (e.target.value.trim()) setDeck("icon", [...e.target.value.trim()].slice(0, 2).join("")); });
  $("sLang").addEventListener("change", (e) => setDeck("lang", e.target.value));
  $("sDir").addEventListener("change", (e) => setDeck("dir", e.target.value));
  $("sNew").addEventListener("change", (e) => setDeck("newPerDay", Math.max(1, Math.min(200, parseInt(e.target.value, 10) || 15))));
  $("exportCsv").addEventListener("click", () => {
    const d = findDeck(route.id);
    const cell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    TV.download(`${d.name.replace(/[^\p{L}\p{N}]+/gu, "-")}.csv`, "﻿front,reading,back\r\n" + d.cards.map((c) => [c.f, c.r, c.b].map(cell).join(",")).join("\r\n"), "text/csv");
  });
  $("resetDeck").addEventListener("click", () => {
    const d = findDeck(route.id);
    if (!confirm(`Start “${d.name}” from zero? Your cards stay, your progress is reset.`)) return;
    d.cards.forEach((c) => Object.assign(c, { s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 }));
    save(); renderDeck();
  });
  $("deleteDeck").addEventListener("click", () => {
    const d = findDeck(route.id);
    if (!confirm(`Delete “${d.name}” and its ${d.cards.length} cards? This can't be undone.`)) return;
    state.decks = state.decks.filter((x) => x !== d);
    save(); go("#/");
  });

  /* ================= study ================= */
  let S = null; // session
  const MODES = ["flip", "type", "choice"];
  if (!MODES.includes(state.mode)) state.mode = "flip";

  function startStudy() {
    const decks = route.id === "all" ? state.decks : [findDeck(route.id)];
    const queue = [];
    decks.forEach((d) => {
      if (route.cram) { d.cards.forEach((c) => queue.push({ d, c })); return; }
      const learn = d.cards.filter((c) => c.s === "learn").sort((a, b) => a.due - b.due);
      const review = d.cards.filter((c) => c.s === "review" && c.due <= endOfDay());
      const fresh = d.cards.filter((c) => c.s === "new").slice(0, newLeft(d));
      learn.forEach((c) => queue.push({ d, c }));
      // mix new cards in between reviews
      const mixed = [];
      let r = 0, n = 0;
      while (r < review.length || n < fresh.length) {
        for (let k = 0; k < 3 && r < review.length; k++) mixed.push(review[r++]);
        if (n < fresh.length) mixed.push(fresh[n++]);
      }
      mixed.forEach((c) => queue.push({ d, c }));
    });
    if (route.cram) shuffle(queue);
    if (route.id === "all") shuffleKeepLearn(queue);
    S = { queue, total: queue.length, done: 0, cur: null, revealed: false, results: { 1: 0, 2: 0, 3: 0, 4: 0 }, cram: route.cram, deckId: route.id };
    $("done").hidden = true;
    $("stage").hidden = false;
    $("modes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === state.mode));
    showNext();
  }
  function stopStudy() { S = null; try { speechSynthesis.cancel(); } catch (e) {} }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function shuffleKeepLearn(q) { const l = q.filter((x) => x.c.s === "learn"), rest = shuffle(q.filter((x) => x.c.s !== "learn")); q.length = 0; q.push(...l, ...rest); }

  function showNext() {
    if (!S) return;
    if (!S.queue.length) return finish();
    S.cur = S.queue.shift();
    const dir = S.cur.d.dir === "mix" ? (Math.random() < 0.5 ? "fb" : "bf") : S.cur.d.dir;
    S.cur.dir = dir;
    S.revealed = false;
    S.typed = null;
    S.choice = null;
    const c = S.cur.c;
    const prompt = dir === "fb" ? c.f : c.b;
    $("cfDeck").textContent = route.id === "all" || S.cram ? `${S.cur.d.icon} ${S.cur.d.name}${S.cram ? " · practice, doesn't change your schedule" : ""}` : c.s === "new" ? "New card" : "";
    $("cfPrompt").textContent = prompt;
    $("cfPrompt").className = "cf-prompt " + sizeClass(prompt);
    $("cfAnswer").hidden = true;
    $("cardFace").classList.remove("is-right", "is-wrong");
    $("speakBtn").hidden = !S.cur.d.lang || !("speechSynthesis" in window);
    const left = S.queue.length + 1;
    $("sBar").style.setProperty("--p", `${(S.done / (S.done + left)) * 100}%`);
    $("sLeft").textContent = `${left} left`;
    renderAnswerArea();
    if (state.auto && dir === "fb") speak();
  }
  function sizeClass(t) {
    const len = [...t].length;
    const cjk = /[぀-ヿ㐀-鿿가-힯]/.test(t);
    if (cjk && len <= 6) return "sz-xl";
    if (len <= 3) return "sz-xl";
    if (len <= 14) return "sz-l";
    if (len <= 60) return "sz-m";
    return "sz-s";
  }
  function answerHTML() {
    const c = S.cur.c;
    if (S.cur.dir === "fb") return `${c.r ? `<div class="cf-reading" translate="no">${esc(c.r)}</div>` : ""}<div class="cf-back" translate="no">${esc(c.b)}</div>`;
    return `<div translate="no" class="cf-front-big ${sizeClass(c.f)}">${esc(c.f)}</div>${c.r ? `<div class="cf-reading" translate="no">${esc(c.r)}</div>` : ""}`;
  }
  function reveal() {
    if (!S || !S.cur || S.revealed) return;
    S.revealed = true;
    $("cfAnswer").innerHTML = answerHTML();
    $("cfAnswer").hidden = false;
    renderAnswerArea();
    if (state.auto && S.cur.dir === "bf") speak();
  }
  function gradeButtons(allowed) {
    const c = S.cur.c;
    const names = { 1: "Again", 2: "Hard", 3: "Good", 4: "Easy" };
    return `<div class="grades">${[1, 2, 3, 4].filter((g) => !allowed || allowed.includes(g)).map((g) => `<button class="tv-btn grade g${g}" type="button" data-grade="${g}"><b>${names[g]}</b>${S.cram ? "" : `<span>${label(c, g)}</span>`}<kbd>${g}</kbd></button>`).join("")}</div>`;
  }
  function renderAnswerArea() {
    const A = $("answerArea");
    const mode = state.mode;
    if (S.revealed) {
      let extra = "";
      if (mode === "type" && S.typed) extra = S.typed.ok ? `<p class="verdict ok">✓ ${S.typed.near ? "Almost exactly right" : "Correct"}</p>` : `<p class="verdict bad">✗ You wrote “${esc(S.typed.value)}”</p>`;
      if (mode === "choice" && S.choice) extra = `<p class="verdict ${S.choice.ok ? "ok" : "bad"}">${S.choice.ok ? "✓ Correct" : "✗ Not this time"}</p>`;
      const auto = (mode === "type" && S.typed) || (mode === "choice" && S.choice);
      const ok = auto && (S.typed || S.choice).ok;
      A.innerHTML = extra + (auto ? (ok ? gradeButtons([2, 3, 4]) : gradeButtons([1]) + `<button class="tv-btn tv-btn--ghost tv-btn--sm override" type="button" data-grade="3">I was right, count it</button>`) : gradeButtons()) +
        `<button class="tv-btn tv-btn--ghost tv-btn--sm" type="button" id="trickBtn">✦ Hard one? Ask Claude for a memory trick</button>`;
      $("trickBtn").onclick = () => { const c = S.cur.c; TV.askClaude(`I keep forgetting this flashcard${S.cur.d.lang ? ` (language code ${S.cur.d.lang})` : ""}: front "${c.f}"${c.r ? `, reading "${c.r}"` : ""}, meaning "${c.b}". Give me one vivid memory trick and two very short example sentences with their meaning. Under 80 words.`); };
      return;
    }
    if (mode === "flip") A.innerHTML = `<button class="tv-btn tv-btn--primary tv-btn--lg show-btn" type="button" id="showBtn">Show answer <kbd>Space</kbd></button>`;
    if (mode === "type") {
      A.innerHTML = `<form class="type-form" id="typeForm" autocomplete="off"><input class="tv-input type-in" id="typeIn" data-pad placeholder="Type the answer…" autocapitalize="off" spellcheck="false" aria-label="Your answer"><button class="tv-btn tv-btn--primary" type="submit">Check</button><button class="tv-btn tv-btn--ghost" type="button" id="dontKnow">I don't know</button></form><p class="tv-small hint-line">Accents, tone marks and capitals don't matter. The reading counts too.</p>`;
      setTimeout(() => $("typeIn") && $("typeIn").focus(), 30);
    }
    if (mode === "choice") {
      const opts = options();
      S.opts = opts;
      A.innerHTML = `<div class="choices">${opts.map((o, i) => `<button class="tv-btn choice" type="button" data-choice="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>`;
    }
  }
  function target(c, dir) { return dir === "fb" ? c.b : c.f; }
  function options() {
    const c = S.cur.c, dir = S.cur.dir;
    const right = target(c, dir);
    let pool = S.cur.d.cards.filter((x) => x !== c).map((x) => target(x, dir));
    if (pool.length < 3) pool = pool.concat(state.decks.flatMap((d) => d.cards).map((x) => target(x, dir)));
    pool = [...new Set(pool.filter((t) => t !== right))];
    return shuffle([right, ...shuffle(pool).slice(0, 3)]);
  }

  /* typing check: forgiving about accents, tone marks, case, spaces and tone numbers */
  const norm = (s) => String(s).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "").replace(/[0-9]/g, (d) => (/^[0-9]+$/.test(s) ? d : ""));
  const alts = (s) => String(s).split(/\s*(?:[,;/]|\bor\b)\s*/i).concat([s]).map((x) => x.replace(/\(.*?\)/g, "").trim()).filter(Boolean);
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  }
  function check(value) {
    const c = S.cur.c;
    const want = alts(target(c, S.cur.dir)).concat(c.r ? alts(c.r) : []).map(norm).filter(Boolean);
    const got = norm(value);
    if (!got) return { ok: false, value };
    if (want.includes(got)) return { ok: true, value };
    if (got.length >= 5 && want.some((w) => w.length >= 5 && lev(got, w) <= 1)) return { ok: true, near: true, value };
    return { ok: false, value };
  }

  function grade(g) {
    if (!S || !S.revealed) return;
    const { d, c } = S.cur;
    S.results[g]++;
    S.done++;
    if (!S.cram) {
      const t = today();
      if (c.s === "new") t.newSeen[d.id] = (t.newSeen[d.id] || 0) + 1;
      Object.assign(c, next(c, g));
      c.reps++;
      t.reviews++;
      state.history[t.date] = (state.history[t.date] || 0) + 1;
      if (c.s === "learn") S.queue.splice(Math.min(S.queue.length, 3 + Math.floor(Math.random() * 3)), 0, S.cur);
      save();
    } else if (g === 1) S.queue.splice(Math.min(S.queue.length, 4), 0, S.cur);
    showNext();
  }
  function finish() {
    $("stage").hidden = true;
    const r = S.results;
    const sum = r[1] + r[2] + r[3] + r[4];
    const decks = S.deckId === "all" ? state.decks : [findDeck(S.deckId)];
    const moreNew = decks.reduce((a, d) => a + d.cards.filter((c) => c.s === "new").length, 0);
    $("sBar").style.setProperty("--p", "100%");
    $("sLeft").textContent = "done";
    $("done").hidden = false;
    $("done").innerHTML = `<div class="done-emoji">${sum ? "🎉" : "✓"}</div><h2>${sum ? `${sum} card${sum === 1 ? "" : "s"} done` : "Nothing to study right now"}</h2>
      ${sum ? `<p class="tv-muted">${r[3] + r[4]} easy or good · ${r[2]} hard · ${r[1]} again${S.cram ? "" : ` · come back ${nextWhen(decks)}`}</p>` : `<p class="tv-muted">Come back ${nextWhen(decks)}, or practise without changing your schedule.</p>`}
      <div class="tv-row" style="justify-content:center">
        <button class="tv-btn tv-btn--primary" type="button" data-go="${S.deckId === "all" ? "#/" : `#/deck/${S.deckId}`}">Done</button>
        ${!S.cram && moreNew && S.deckId !== "all" ? `<button class="tv-btn" type="button" id="moreNew">Learn 10 more new cards</button>` : ""}
        ${S.deckId !== "all" ? `<button class="tv-btn tv-btn--ghost" type="button" data-go="#/study/${S.deckId}/practice">Practise all cards</button>` : ""}
      </div>`;
    if (sum && !S.cram) TV.log("tropcards", "Studied", `${sum} cards`);
    const m = $("moreNew");
    if (m) m.addEventListener("click", () => { const t = today(); t.extra[S.deckId] = (t.extra[S.deckId] || 0) + 10; save(); startStudy(); });
  }
  function nextWhen(decks) {
    const ds = decks.flatMap((d) => d.cards).filter((c) => c.s !== "new" && c.due > Date.now()).map((c) => c.due);
    if (!ds.length) return "tomorrow";
    const t = Math.min(...ds);
    const mins = Math.round((t - Date.now()) / MIN);
    if (mins < 60) return `in ${Math.max(1, mins)} min`;
    const days = Math.round((startOfDay(t) - startOfDay()) / DAY);
    return days <= 0 ? "later today" : days === 1 ? "tomorrow" : `in ${days} days`;
  }

  /* answering */
  $("answerArea").addEventListener("click", (e) => {
    if (e.target.closest("#showBtn")) return reveal();
    if (e.target.closest("#dontKnow")) { S.typed = { ok: false, value: "—" }; return reveal(); }
    const g = e.target.closest("[data-grade]");
    if (g) return grade(+g.dataset.grade);
    const ch = e.target.closest("[data-choice]");
    if (ch && !S.revealed) pick(+ch.dataset.choice);
  });
  $("answerArea").addEventListener("submit", (e) => {
    if (e.target.id !== "typeForm") return;
    e.preventDefault();
    const v = $("typeIn").value;
    if (!v.trim()) return;
    S.typed = check(v);
    $("cardFace").classList.add(S.typed.ok ? "is-right" : "is-wrong");
    reveal();
  });
  function pick(i) {
    const right = target(S.cur.c, S.cur.dir);
    S.choice = { ok: S.opts[i] === right };
    document.querySelectorAll("[data-choice]").forEach((b, k) => { b.classList.toggle("is-right", S.opts[k] === right); b.classList.toggle("is-wrong", k === i && S.opts[k] !== right); b.disabled = true; });
    $("cardFace").classList.add(S.choice.ok ? "is-right" : "is-wrong");
    const card = S.cur; setTimeout(() => { if (S && S.cur === card) reveal(); }, S.choice.ok ? 250 : 650); // not if you've moved on already
  }
  $("cardFace").addEventListener("click", (e) => { if (!e.target.closest("#speakBtn") && state.mode === "flip") reveal(); });
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (!b || !S) return;
    state.mode = b.dataset.mode;
    save();
    $("modes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (S.cur && !S.revealed) renderAnswerArea();
  });
  $("quitStudy").addEventListener("click", () => go(S && S.deckId !== "all" ? `#/deck/${S.deckId}` : "#/"));

  /* read aloud */
  let voices = [];
  const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} };
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak() {
    if (!S || !S.cur || !S.cur.d.lang || !("speechSynthesis" in window)) return;
    const lang = S.cur.d.lang;
    const u = new SpeechSynthesisUtterance(S.cur.c.f.replace(/[|/]/g, " "));
    u.lang = lang;
    const v = voices.find((x) => x.lang === lang) || voices.find((x) => x.lang.startsWith(lang.split("-")[0]));
    if (v) u.voice = v;
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  $("speakBtn").addEventListener("click", speak);
  $("keys").innerHTML = `Keys: <kbd>Space</kbd> show answer · <kbd>1</kbd>–<kbd>4</kbd> grade or choose · <kbd>S</kbd> read aloud · <label class="tv-check" style="display:inline-flex;margin-left:8px"><input type="checkbox" id="autoSpeak"> read aloud automatically</label>`;
  $("autoSpeak").checked = !!state.auto;
  $("autoSpeak").addEventListener("change", (e) => { state.auto = e.target.checked; save(); });

  document.addEventListener("keydown", (e) => {
    if (route.view !== "study" || !S || $("stage").hidden) return;
    const typing = /input|textarea|select/i.test(e.target.tagName) && e.target.type !== "checkbox";
    if (typing) return;
    if (e.key === " " || e.key === "Enter") { if (!S.revealed && state.mode === "flip") { e.preventDefault(); reveal(); } return; }
    if (e.key === "s" || e.key === "S") { speak(); return; }
    const n = +e.key;
    if (n >= 1 && n <= 4) {
      if (S.revealed) { const b = document.querySelector(`.grade[data-grade="${n}"], .override[data-grade="${n}"]`); if (b) grade(n); }
      else if (state.mode === "choice" && S.opts && S.opts[n - 1] != null) pick(n - 1);
    }
  });

  // keep the home page in step if another tab changed things
  window.addEventListener("storage", (e) => { if (e.key === KEY && route.view === "home") { state = TV.load(KEY, state); state.decks = state.decks.map(cleanDeck); renderHome(); } });

  window.TropCards = { parse, next, check: (v) => check(v) }; // handy for testing
  render();
})();
