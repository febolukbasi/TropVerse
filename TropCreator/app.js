/* TropCreator: five video ideas at a time.
   localStorage: "tropcreator.v1" = saved ideas (synced with the account),
                 "tropcreator.deck" = what has been shown here and the AI switch (stays on this device). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const KEY = "tropcreator.v1", DECK = "tropcreator.deck";
  // The Cloudflare Worker that holds the API key. Set up: dev/tropcreator/README.md
  const WORKER = "https://tropcreator.troperianofficial.workers.dev/";
  const BUILTIN = window.TROP_IDEAS;
  const N = 5;

  const list = (v) => (Array.isArray(v) ? v : []);
  const str = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
  const idea = (x) => {
    if (!x || typeof x !== "object") return null;
    const o = { title: str(x.title, 100), hook: str(x.hook, 300), twist: str(x.twist, 300) };
    return o.title && o.hook && o.twist ? o : null;
  };
  const idOf = (x) => x.title.toLowerCase();

  /* ---- saved ideas (always re-read, so a sync or another tab is never overwritten) ---- */
  const getSaved = () => {
    const seen = new Set();
    return list((TV.load(KEY, {}) || {}).saved).filter((x) => idea(x) && !seen.has(idOf(x)) && seen.add(idOf(x)));
  };
  function putSaved(saved) {
    TV.save(KEY, { saved });
    const ok = JSON.stringify(TV.load(KEY, null)) === JSON.stringify({ saved });
    if (!ok) TV.toast("Couldn't save: this browser's storage is full or blocked", 4000);
    return ok;
  }

  /* ---- the deck: no built-in idea repeats until all of them have been shown ---- */
  let deck = TV.load(DECK, {}) || {};
  deck = { seen: list(deck.seen), recent: list(deck.recent), ai: deck.ai === true };
  const keep = () => TV.save(DECK, deck);
  function rand(n) {
    const max = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
    do { crypto.getRandomValues(b); } while (b[0] >= max);
    return b[0] % n;
  }
  function take(pool, n) {
    const out = [];
    while (out.length < n && pool.length) out.push(pool.splice(rand(pool.length), 1)[0]);
    return out;
  }
  function draw() {
    const seen = new Set(deck.seen);
    const picked = take(BUILTIN.filter((x) => !seen.has(x.title)), N);
    if (picked.length < N) { // every idea has been shown: finish the round, then start a new one
      const now = new Set(picked.map((x) => x.title));
      deck.seen = [];
      picked.push(...take(BUILTIN.filter((x) => !now.has(x.title)), N - picked.length));
    }
    deck.seen.push(...picked.map((x) => x.title));
    return picked;
  }

  /* ---- showing them ---- */
  let current = [];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  function button(label, act, cls) {
    const b = el("button", "tv-btn tv-btn--sm" + (cls ? " " + cls : ""), label);
    b.type = "button"; b.dataset.act = act;
    return b;
  }
  function paintSaveButtons() {
    const have = new Set(getSaved().map(idOf));
    $("ideas").querySelectorAll('[data-act="save"]').forEach((b) => {
      const on = have.has(idOf(current[b.dataset.i]));
      b.setAttribute("aria-pressed", on); b.textContent = on ? "★ Saved" : "☆ Save";
      b.setAttribute("aria-label", (on ? "Saved, press to remove: " : "Save: ") + current[b.dataset.i].title);
    });
  }
  function show(ideas, animate) {
    current = ideas;
    deck.recent = deck.recent.concat(ideas.map((x) => x.title)).slice(-20);
    keep();
    const ul = $("ideas");
    ul.classList.remove("in");
    ul.replaceChildren(...ideas.map((x, i) => {
      const li = el("li", "idea tv-card tv-card--pad");
      li.style.setProperty("--i", i);
      const row = el("div", "tv-row");
      const save = button("☆ Save", "save"), copy = button("⧉ Copy", "copy", "tv-btn--ghost");
      save.dataset.i = copy.dataset.i = i;
      copy.setAttribute("aria-label", "Copy: " + x.title);
      row.append(save, copy);
      li.append(el("h2", "", x.title), el("p", "", x.hook), el("p", "twist", x.twist), row);
      return li;
    }));
    paintSaveButtons();
    if (animate) { void ul.offsetWidth; ul.classList.add("in"); }
  }
  function renderSaved() {
    const saved = getSaved();
    $("saved").replaceChildren(...saved.slice().reverse().map((x) => {
      const li = el("li");
      const txt = el("div", "txt");
      txt.append(el("b", "", x.title), el("span", "", x.hook + " " + x.twist));
      const row = el("div", "tv-row");
      const plan = button("Plan", "plan"), copy = button("Copy", "copy", "tv-btn--ghost"), del = button("Delete", "delete", "tv-btn--danger");
      plan.dataset.id = copy.dataset.id = del.dataset.id = idOf(x);
      plan.setAttribute("aria-label", "Add to the calendar: " + x.title);
      copy.setAttribute("aria-label", "Copy: " + x.title); del.setAttribute("aria-label", "Delete: " + x.title);
      row.append(plan, copy, del);
      li.append(txt, row);
      return li;
    }));
    $("empty").hidden = saved.length > 0;
    $("count").textContent = saved.length ? saved.length + (saved.length === 1 ? " idea" : " ideas") : "";
  }

  /* ---- copy and save ---- */
  function copyText(text) {
    const old = () => {
      const t = el("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.append(t); const back = document.activeElement; t.select(); t.setSelectionRange(0, text.length);
      let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove(); if (back) back.focus();
      return ok ? Promise.resolve() : Promise.reject(new Error("copy"));
    };
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).catch(old) : old();
  }
  const asText = (x) => `${x.title}\n${x.hook}\nTwist: ${x.twist}`;
  const copy = (x) => copyText(asText(x)).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy. Select the text instead."));
  function toggleSave(x) {
    const saved = getSaved(), at = saved.findIndex((s) => idOf(s) === idOf(x));
    if (at >= 0) saved.splice(at, 1);
    else saved.push({ id: idOf(x), title: x.title, hook: x.hook, twist: x.twist, t: Date.now() });
    if (putSaved(saved)) {
      TV.toast(at >= 0 ? "Removed from saved" : "Saved");
      if (at < 0) TV.log("tropcreator", "Saved a video idea", x.title);
    }
    renderSaved(); paintSaveButtons();
  }
  function addToPlan(x) {
    const items = list((TV.load("tropcreatorplan.v1", {}) || {}).items);
    if (items.some((i) => i && i.title === x.title)) return TV.toast("Already in your calendar");
    items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), title: x.title, platform: "YouTube", date: "", time: "", status: "Idea", notes: (x.hook + " " + x.twist).slice(0, 500), t: Date.now() });
    TV.save("tropcreatorplan.v1", { items });
    TV.toast("Added to the calendar");
  }
  $("ideas").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const x = current[b.dataset.i];
    if (b.dataset.act === "save") toggleSave(x); else copy(x);
  });
  $("saved").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const saved = getSaved(), x = saved.find((s) => idOf(s) === b.dataset.id);
    if (!x) return renderSaved();
    if (b.dataset.act === "copy") return copy(x);
    if (b.dataset.act === "plan") return addToPlan(x);
    const row = [...$("saved").children].indexOf(b.closest("li"));
    if (!putSaved(saved.filter((s) => s !== x))) return;
    renderSaved(); paintSaveButtons(); TV.toast("Deleted");
    const next = $("saved").querySelectorAll('[data-act="delete"]');
    (next[Math.min(row, next.length - 1)] || $("savedh")).focus();
  });

  /* ---- AI ideas ---- */
  async function fromClaude() {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
    try {
      const res = await fetch(WORKER, {
        method: "POST", signal: stop.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seen: deck.recent.slice(-20).map((t) => String(t).slice(0, 80)) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw Object.assign(new Error("worker"), { code: data && data.error });
      const ideas = list(data && data.ideas).map(idea).filter(Boolean);
      if (ideas.length !== N) throw new Error("format");
      return ideas;
    } finally { clearTimeout(timer); }
  }
  const WHY = { visitor_limit: "You've reached the AI limit for now", daily_limit: "Today's AI ideas are used up", not_setup: "AI ideas aren't set up yet" };
  let busy = false;
  async function shuffle() {
    if (busy) return;
    if (!deck.ai) { $("note").textContent = ""; show(draw(), true); return; }
    busy = true;
    const b = $("shuffle"), ul = $("ideas");
    b.setAttribute("aria-disabled", "true"); b.textContent = "✦ Thinking…"; ul.classList.add("busy");
    $("note").textContent = "Asking Claude for five new ideas…";
    let ideas = null, why = "";
    try { ideas = await fromClaude(); } catch (e) { why = WHY[e.code] || "AI ideas are unavailable right now"; }
    busy = false;
    b.removeAttribute("aria-disabled"); b.textContent = "🔀 Shuffle"; ul.classList.remove("busy");
    if (!deck.ai) { $("note").textContent = ""; return; } // switched off while waiting
    $("note").textContent = ideas ? "✦ Five new ideas from Claude." : why + ". Here are five built-in ideas instead.";
    show(ideas || draw(), true);
  }
  $("shuffle").addEventListener("click", shuffle);
  $("ai").checked = deck.ai;
  $("ai").addEventListener("change", () => {
    deck.ai = $("ai").checked; keep();
    $("note").textContent = deck.ai ? "AI ideas are on. Press Shuffle." : "";
  });

  /* ---- the same way as the TropVerse search box: ask in the Claude chat, paste the answer back ---- */
  $("askClaude").addEventListener("click", () => {
    const prompt = "Give me 5 YouTube video ideas: specific, surprising, safe and legal to film, a mix of mysteries, internet rabbit holes, tech experiments, gaming, travel, challenges, art and comedy. " +
      "Don't repeat these titles: " + JSON.stringify(deck.recent.slice(-20)) + ". " +
      'Reply with only JSON in a code block, like {"ideas":[{"title":"","hook":"one sentence","twist":"one short sentence"}]}';
    copyText(prompt).then(() => TV.toast("Copied. Paste it in the chat, then copy the answer.", 5000), () => TV.toast("Couldn't copy the request"));
    window.open("https://claude.ai/new", "_blank", "noopener");
  });
  function readAnswer(text) {
    const a = text.indexOf("{"), z = text.lastIndexOf("}");
    if (a < 0 || z < a || text.length > 20000) return null;
    try {
      const ideas = list(JSON.parse(text.slice(a, z + 1)).ideas).map(idea).filter(Boolean).slice(0, N);
      return ideas.length ? ideas : null;
    } catch (e) { return null; }
  }
  $("pasteAns").addEventListener("click", async () => {
    let text = "";
    try { text = await navigator.clipboard.readText(); } catch (e) { text = prompt("Paste Claude's answer here:") || ""; }
    const ideas = readAnswer(text);
    if (!ideas) { TV.toast("No ideas found. Copy Claude's whole answer first.", 4000); return; }
    $("note").textContent = "✦ Ideas from your Claude chat.";
    show(ideas, true);
  });

  /* ---- start ---- */
  const resync = () => { renderSaved(); paintSaveButtons(); };
  document.addEventListener("tropverse:synced", resync);
  window.addEventListener("storage", (e) => { if (e.key === KEY) resync(); });
  renderSaved();
  show(draw(), true);
})();
