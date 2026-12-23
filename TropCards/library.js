/* TropCards — the ready-made deck library: groups, search, preview and "Suggested for you".
   The list of decks is library/index.js; the cards are fetched only when a deck is opened or added. */
window.TropLibrary = (app) => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const SYNC_LIMIT = 880000; // all decks together have to stay under the 900 KB that syncs

  /* the small built-in decks (decks.js) and the big library, in one list */
  const builtIn = (window.TROPCARDS_LIBRARY || []).map((l) => Object.assign({}, l, {
    group: l.key === "mandarin-starter" ? "Mandarin" : l.key === "capitals" ? "Capitals & flags" : l.cat === "Alphabets" ? "Alphabets" : "Science & more",
    n: l.text.trim().split("\n").length,
  }));
  const ALL = builtIn.concat(window.TROPCARDS_INDEX || []);
  const BY_KEY = Object.fromEntries(ALL.map((d) => [d.key, d]));
  const GROUPS = ["Mandarin", "Japanese", "Korean", "Spanish", "French", "German", "Italian", "Portuguese", "Dutch", "Turkish", "Russian", "Travel phrases", "Alphabets", "Capitals & flags", "Science & more"];

  const cardKey = (c) => c.f + "\u0000" + c.b;
  const owned = () => new Set(app.state().decks.flatMap((d) => d.cards).map(cardKey));
  const have = (key) => app.state().decks.find((d) => d.lib === key);

  /* ---------- loading ---------- */
  const files = {};
  let phraseScript = null;
  function loadFile(name) {
    return (files[name] = files[name] || fetch(`library/${name}.txt`).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((text) => {
      const out = {};
      let cur = null;
      text.split("\n").forEach((l) => {
        if (l.startsWith("## ")) cur = out[l.slice(3).trim()] = [];
        else if (cur && l) cur.push(l);
      });
      return out;
    }).catch((e) => { delete files[name]; throw e; }));
  }
  function loadPhrases() {
    return (phraseScript = phraseScript || new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = "../TravelTropia/assets/js/phrases.js";
      s.onload = ok;
      s.onerror = () => { phraseScript = null; s.remove(); no(new Error("phrases")); };
      document.head.appendChild(s);
    }));
  }
  async function cardsOf(deck) {
    if (deck.phrases) { // the same cards TravelTropia's trip mode sends, so nothing doubles up
      await loadPhrases();
      return PHRASES[deck.phrases][3].split("|").map((x, i) => { const [f, r] = x.split("~"); return { f, r: r || "", b: PHRASES_EN.split("|")[i] }; }).filter((c) => c.f !== "-");
    }
    const text = deck.text != null ? deck.text : (await loadFile(deck.file))[deck.key].join("\n");
    return app.parse(text, "|", "frb", false).cards;
  }

  async function add(key) {
    const deck = BY_KEY[key];
    let cards;
    try { cards = await cardsOf(deck); } catch (e) { return TV.toast("Couldn't load that deck. Check your connection."); }
    if (have(key)) return;
    const mine = owned(), fresh = cards.filter((c) => !mine.has(cardKey(c)));
    if (!fresh.length) return TV.toast("You already have all of these cards in your other decks.", 4000);
    if (JSON.stringify(app.state().decks).length + fresh.length * 170 > SYNC_LIMIT) return TV.toast("Your decks are nearly too big to sync. Delete one you're done with first.", 5000);
    const d = app.createDeck(deck.name, deck.icon, deck.lang, deck.key);
    if (deck.dir) d.dir = deck.dir;
    if (deck.perDay) d.newPerDay = deck.perDay;
    app.addCards(d, fresh);
    app.save();
    const skipped = cards.length - fresh.length;
    TV.toast(`Added “${deck.name}” · ${d.cards.length} cards${skipped ? ` (${skipped} you already had)` : ""}`, 4000);
    TV.log("tropcards", "Added a deck", deck.name);
    close();
    app.go("#/"); // redraws the home page
  }

  /* ---------- suggested for you: from your trips, then from the decks you have ---------- */
  const CC = {};
  Object.entries({ es: "ES MX AR CO PE CL EC GT CU BO DO HN PY SV NI CR PA UY VE", fr: "FR BE MC SN CI", de: "DE AT CH LI", it: "IT SM VA", pt: "PT AO MZ CV", "pt-BR": "BR",
    nl: "NL SR", tr: "TR", ru: "RU BY", ja: "JP", zh: "CN SG", "zh-TW": "TW", yue: "HK MO", ko: "KR", el: "GR CY", sv: "SE", no: "NO", da: "DK", fi: "FI", is: "IS", pl: "PL",
    cs: "CZ", hu: "HU", hr: "HR", bs: "BA ME", sr: "RS", ro: "RO MD", bg: "BG", uk: "UA", ar: "AE SA EG MA JO OM QA TN DZ LB KW BH", sw: "TZ KE", th: "TH", vi: "VN",
    id: "ID", ms: "MY", hi: "IN", tl: "PH", si: "LK", ne: "NP", mn: "MN", kk: "KZ" })
    .forEach(([lang, list]) => list.split(" ").forEach((cc) => { CC[cc] = lang; }));
  const GROUP_OF = { es: "Spanish", fr: "French", de: "German", it: "Italian", pt: "Portuguese", "pt-BR": "Portuguese", nl: "Dutch", tr: "Turkish", ru: "Russian", ja: "Japanese", zh: "Mandarin", "zh-TW": "Mandarin", ko: "Korean" };

  function trips() {
    const out = [], today = new Date().toISOString().slice(0, 10);
    try {
      Object.keys(localStorage).filter((k) => /^traveltropia\.(v1$|acct\.|cloud\.)/.test(k)).forEach((k) => {
        const db = JSON.parse(localStorage.getItem(k)) || {};
        (db.trips || []).forEach((t) => {
          const end = t.start ? new Date(Date.parse(t.start) + Math.max(0, (t.days || []).length - 1) * 86400000).toISOString().slice(0, 10) : "";
          if (t.status !== "completed" && (!end || end >= today)) out.push(t);
        });
      });
    } catch (e) { /* no trips to go on */ }
    return out.sort((a, b) => String(a.start || "9").localeCompare(String(b.start || "9")));
  }
  function suggestions() {
    const seen = new Set();
    const free = (d) => d && !have(d.key) && !seen.has(d.key);
    const lists = []; // one list per reason, taken in turns
    const list = (why, decks) => { const l = decks.filter(free).map((d) => { seen.add(d.key); return { d, why }; }); if (l.length) lists.push(l); };
    trips().forEach((t) => (t.countries || []).forEach((cc) => {
      const lang = CC[cc], group = GROUP_OF[lang];
      if (lang) list(`For ${t.title || "your trip"}`, [BY_KEY["phrases-" + lang]].concat(group ? ALL.filter((d) => d.group === group && !have(d.key)).slice(0, 2) : []));
    }));
    const langs = [...new Set(app.state().decks.map((d) => GROUP_OF[String(d.lang).split("-")[0]]).filter(Boolean))];
    langs.forEach((g) => list(`Next in ${g}`, ALL.filter((d) => d.group === g && !have(d.key)).slice(0, 3)));
    if (app.state().decks.some((d) => /^capitals/.test(d.lib))) list("You like geography", ALL.filter((d) => d.group === "Capitals & flags" && !have(d.key)).slice(0, 2));
    const out = [];
    for (let i = 0; out.length < 4 && lists.some((l) => l[i]); i++) lists.forEach((l) => { if (l[i] && out.length < 4) out.push(l[i]); });
    if (!out.length) ["words-es-numbers", "capitals-europe", "hiragana", "mandarin-starter"].forEach((k) => { if (free(BY_KEY[k])) out.push({ d: BY_KEY[k], why: "Good to start with" }); });
    return out;
  }

  /* ---------- the list on the home page ---------- */
  const open = new Set(); // which groups you've opened
  function row(d, why) {
    const mine = have(d.key);
    return `<div class="lib-card"><button type="button" class="lib-peek" data-peek="${d.key}" aria-label="Preview ${esc(d.name)}"><span class="deck-icon">${esc(d.icon)}</span>
      <span class="lib-text"><b>${esc(d.name)}</b><span class="tv-small">${esc(d.desc)} · ${d.n} cards</span>${why ? `<span class="lib-why">${esc(why)}</span>` : ""}</span></button>
      ${mine ? `<button type="button" class="tv-btn tv-btn--sm" data-go="#/deck/${mine.id}">Open</button>` : `<button type="button" class="tv-btn tv-btn--sm tv-btn--primary" data-lib="${d.key}" aria-label="Add ${esc(d.name)}">Add</button>`}</div>`;
  }
  const grid = (items) => `<div class="lib-grid">${items.join("")}</div>`;
  function render() {
    const words = $("libSearch").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length) {
      const hits = ALL.filter((d) => { const t = `${d.name} ${d.desc} ${d.group}`.toLowerCase(); return words.every((w) => t.includes(w)); });
      $("library").innerHTML = hits.length ? grid(hits.map((d) => row(d))) : `<p class="tv-small">No deck matches that. You can make your own with “New deck” and paste a list into it.</p>`;
      return;
    }
    const sug = suggestions();
    $("library").innerHTML = (sug.length ? `<div class="lib-group lib-suggest"><h3>Suggested for you</h3>${grid(sug.map((s) => row(s.d, s.why)))}</div>` : "") + GROUPS.map((g) => {
      const items = ALL.filter((d) => d.group === g);
      return items.length ? `<details class="lib-group" data-group="${esc(g)}" ${open.has(g) ? "open" : ""}><summary>${esc(g)}<span>${items.length} decks</span></summary>${grid(items.map((d) => row(d)))}</details>` : "";
    }).join("");
  }

  /* ---------- preview ---------- */
  const box = $("libDialog");
  let peeking = "";
  async function peek(key) {
    const d = BY_KEY[key], mine = have(key);
    peeking = key;
    box.innerHTML = `<div class="lib-dhead"><span class="deck-icon">${esc(d.icon)}</span><div class="lib-text"><h2 id="libTitle">${esc(d.name)}</h2><span class="tv-small">${esc(d.desc)} · ${d.n} cards</span></div></div>
      <div class="lib-dbody"><p class="tv-small">Loading…</p></div>
      <div class="lib-dfoot"><span class="tv-small"></span>${key.startsWith("talk-") ? `<a class="tv-btn tv-btn--ghost" href="../Tropyglot/#/study?talk=${key.slice(5)}">Practise in Tropyglot</a>` : ""}<button type="button" class="tv-btn tv-btn--ghost" data-close>Close</button>
      ${mine ? `<button type="button" class="tv-btn" data-go="#/deck/${mine.id}">Open my deck</button>` : `<button type="button" class="tv-btn tv-btn--primary" data-lib="${key}">Add deck</button>`}</div>`;
    if (!box.open) box.showModal();
    let cards;
    try { cards = await cardsOf(d); } catch (e) { if (peeking === key) box.querySelector(".lib-dbody p").textContent = "Couldn't load the cards. Check your connection."; return; }
    if (peeking !== key) return;
    const reading = cards.some((c) => c.r);
    box.querySelector(".lib-dbody").innerHTML = `<table class="tv-table" translate="no"><tbody>${cards.map((c) => `<tr><td>${esc(c.f)}</td>${reading ? `<td class="c-read">${esc(c.r)}</td>` : ""}<td>${esc(c.b)}</td></tr>`).join("")}</tbody></table>`;
    const mineCards = owned(), dup = cards.filter((c) => mineCards.has(cardKey(c))).length;
    if (dup && !mine) box.querySelector(".lib-dfoot .tv-small").textContent = `${dup} already in your decks, so they're left out`;
  }
  function close() { peeking = ""; if (box.open) box.close(); }

  function click(e) {
    const a = e.target.closest("[data-lib]");
    if (a) return add(a.dataset.lib);
    const p = e.target.closest("[data-peek]");
    if (p) return peek(p.dataset.peek);
    if (e.target.closest("[data-close]") || e.target === box) close();
  }
  $("library").addEventListener("click", click);
  box.addEventListener("click", click);
  $("library").addEventListener("toggle", (e) => { const g = e.target.dataset.group; if (g) open[e.target.open ? "add" : "delete"](g); }, true);
  $("libSearch").addEventListener("input", render);

  return { render, close };
};
