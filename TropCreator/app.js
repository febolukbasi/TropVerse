/* TropCreator: six video ideas at a time.
   Four sets: normal videos (the default), Shorts and TikTok, live streams, series.
   localStorage: "tropcreator.v1" = saved ideas (synced with the account),
                 "tropcreator.deck" = what has been shown here (stays on this device). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const KEY = "tropcreator.v1", DECK = "tropcreator.deck";
  const BUILTIN = window.TROP_IDEAS;
  const N = 6;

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

  /* ---- the deck: no idea repeats until all of them have been shown, and each shuffle mixes categories ---- */
  // Only the titles already shown are kept; this also drops the old settings an earlier version stored.
  const stored = TV.load(DECK, {}) || {};
  const SETS = ["videos", "shorts", "live", "series"];
  let deck = { seen: list(stored.seen), set: SETS.includes(stored.set) ? stored.set : "videos" };
  const keep = () => TV.save(DECK, deck);
  function rand(n) {
    const max = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
    do { crypto.getRandomValues(b); } while (b[0] >= max);
    return b[0] % n;
  }
  // Takes from the categories with the most ideas left (ties at random), so they run out together.
  function take(pool, n, used) {
    const out = [];
    while (out.length < n && pool.length) {
      const left = {};
      pool.forEach((x) => { left[x.cat] = (left[x.cat] || 0) + 1; });
      let cats = Object.keys(left);
      if (cats.some((c) => !used.has(c))) cats = cats.filter((c) => !used.has(c));
      const most = Math.max(...cats.map((c) => left[c]));
      cats = cats.filter((c) => left[c] === most);
      const cat = cats[rand(cats.length)], same = pool.filter((x) => x.cat === cat);
      const x = same[rand(same.length)];
      pool.splice(pool.indexOf(x), 1);
      used.add(cat); out.push(x);
    }
    return out;
  }
  function draw() {
    const seen = new Set(deck.seen), used = new Set();
    const pool = BUILTIN.filter((x) => x.set === deck.set);
    const picked = take(pool.filter((x) => !seen.has(x.title)), N, used);
    if (picked.length < N) { // every idea has been shown: finish the round, then start a new one
      const now = new Set(picked.map((x) => x.title));
      const mine = new Set(pool.map((x) => x.title)); // only this set starts again
      deck.seen = deck.seen.filter((t) => !mine.has(t));
      picked.push(...take(pool.filter((x) => !now.has(x.title)), N - picked.length, used));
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
      const text = [el("h2", "", x.title), el("p", "", x.hook), el("p", "twist", x.twist)];
      text.forEach((e) => e.setAttribute("translate", "no")); // ideas stay in English
      li.append(...text, row);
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
      txt.setAttribute("translate", "no");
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
    const set = (BUILTIN.find((i) => i.title === x.title) || {}).set;
    const platform = set === "shorts" ? "Shorts" : set === "live" ? "Twitch" : "YouTube";
    items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), title: x.title, platform, date: "", time: "", status: "Idea", notes: (x.hook + " " + x.twist).slice(0, 500), t: Date.now() });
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

  $("shuffle").addEventListener("click", () => show(draw(), true));

  // Switching sets brings back the six you were looking at, so nothing is used up by peeking.
  const shown = {};
  const paintSets = () => $("sets").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.set === deck.set));
  $("sets").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.dataset.set === deck.set) return;
    shown[deck.set] = current;
    deck.set = b.dataset.set;
    paintSets();
    show(shown[deck.set] || draw(), true);
  });

  /* ---- start ---- */
  const resync = () => { renderSaved(); paintSaveButtons(); };
  document.addEventListener("tropverse:synced", resync);
  window.addEventListener("storage", (e) => { if (e.key === KEY) resync(); });
  renderSaved();
  paintSets();
  show(draw(), true);
})();
