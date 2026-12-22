/* TropVerse home page: every site from TropVerse.sites, search, recent and activity */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const sites = TV.sites.filter((s) => s.id !== "trophub");

  /* ---- greeting ---- */
  const h = new Date().getHours();
  $("greet").textContent = h < 6 ? "Up late?" : h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";

  /* ---- stats ---- */
  const act = TV.getActivity();
  const weekAgo = Date.now() - 7 * 864e5;
  const visitsWeek = act.filter((a) => a.t > weekAgo).length;
  const counts = {};
  act.forEach((a) => { counts[a.site] = (counts[a.site] || 0) + 1; });
  const fav = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const favSite = fav && TV.find(fav[0]);
  $("stats").innerHTML = `
    <div><b>${sites.length}</b><span>tools</span></div>
    <div><b>${TV.categories.length}</b><span>categories</span></div>
    <div><b>${visitsWeek}</b><span>things done this week</span></div>
    ${favSite ? `<div><b>${esc(favSite.name)}</b><span>your favourite</span></div>` : ""}`;

  /* ---- recent ---- */
  const seen = [];
  act.forEach((a) => { if (!seen.includes(a.site) && TV.find(a.site) && a.site !== "trophub") seen.push(a.site); });
  if (seen.length) {
    $("recentWrap").hidden = false;
    $("recent").innerHTML = seen.slice(0, 4).map((id) => {
      const s = TV.find(id);
      const last = act.find((a) => a.site === id);
      return `<a href="${TV.url(id)}" style="--c:${s.color}"><span class="tv-tile" aria-hidden="true">${TV.glyph(s)}</span><span>${esc(s.name)}<small>${ago(last.t)}</small></span></a>`;
    }).join("");
  }

  /* ---- sites by category, with search ---- */
  function mark(text, q) {
    const safe = esc(text);
    if (!q) return safe;
    const i = text.toLowerCase().indexOf(q);
    if (i < 0) return safe;
    return esc(text.slice(0, i)) + `<mark class="hub-hit">${esc(text.slice(i, i + q.length))}</mark>` + esc(text.slice(i + q.length));
  }
  // extra words people might search for
  const TAGS = {
    tropyglot: "language youtube words vocabulary spanish french courses mandarin chinese tones pinyin japanese hiragana katakana kana korean hangul alphabet", tropcode: "programming python javascript java games learn",
    tropcards: "flashcards study memorise memorize spaced repetition anki quiz mandarin chinese japanese kana hiragana korean greek cyrillic russian vocabulary exam",
    trally: "list prices shopping wishlist pdf export spend", tropsplit: "bills group friends trip debt owe currency",  tropsave: "savings goal budget piggy money plan",
    traveltropia: "trip holiday itinerary budget visa map", troppack: "packing list luggage suitcase holiday checklist",
    tropzone: "time zones clock meeting world utc", troppalette: "colours colors palette contrast wcag design",
    tralue: "css px rem em vw units design", tropfiles: "image photo resize crop compress jpg webp favicon instagram convert audio video mp3 mp4 wav png gif pdf merge combine split pages rotate files",
    tropqr: "qr code wifi link vcard",
    troptext: "words count case clean compare diff replace base64",
    tropfit: "clothes outfits wardrobe closet fashion", 
    tropchef: "recipe cooking kitchen grams cups oven shopping",  tropnotes: "notes markdown notebook write ideas checklist",  tropbudget: "budget expenses spending money income monthly categories", 
    troptype: "typing speed test wpm keyboard practice",  tropgeo: "geoguessr geography countries maps flags languages travel guide",
    tropmusic: "music piano keyboard metronome tuner guitar ear training intervals chords scales bpm", tropbench: "human benchmark reaction time aim memory chimp brain test sequence verbal visual", tropcss: "css gradient box shadow border radius blob glassmorphism clamp generator web design", tropsudoku: "sudoku puzzle numbers logic game", troptrivia: "trivia quiz general knowledge questions pub quiz daily", tropdraw: "draw drawing paint sketch canvas doodle whiteboard",
    tropchess: "chess schaak tactics openings endgame puzzles guide",  
    tropgym: "gym workout program schema plan split diet food meal plan calories macros protein bulk cut lose weight muscle log lifting fitness strength sets reps personal record",  tropshop: "shopping grocery boodschappen list supermarket aisle",  tropdev: "json regex base64 uuid hash timestamp jwt developer code",
    tropunits: "convert units metric imperial length weight temperature", troppass: "password generator passphrase strong security pin",
    troppick: "random wheel spin coin flip dice teams picker shuffle",
  };
  /* ---- favourites and collections ---- */
  const card = (s, q) => `
        <div class="hub-cell">
          <a class="hub-card" href="${TV.url(s.id)}" style="--c:${s.color}">
            <div class="hub-card__top"><span class="tv-tile" aria-hidden="true">${TV.glyph(s)}</span><span class="hub-card__name">${mark(s.name, q)}</span>${s.isNew ? '<span class="hub-new">New</span>' : ""}</div>
            <p class="hub-card__desc">${mark(s.desc, q)}</p>
            <span class="hub-card__go">Open ${esc(s.name)} →</span>
          </a>
          <div class="hub-card__tools">
            <button type="button" class="hub-icon hub-star" data-fav="${s.id}" aria-pressed="${TV.getFavs().includes(s.id)}" aria-label="${TV.getFavs().includes(s.id) ? "Remove " + esc(s.name) + " from favourites" : "Add " + esc(s.name) + " to favourites"}" title="Favourite">${TV.getFavs().includes(s.id) ? "★" : "☆"}</button>
            <button type="button" class="hub-icon" data-col="${s.id}" aria-label="Add ${esc(s.name)} to a collection" title="Add to a collection" aria-haspopup="true">＋</button>
          </div>
        </div>`;
  const grid = (list, q) => `<div class="hub-grid">${list.map((s) => card(s, q)).join("")}</div>`;

  function renderPinned() {
    const favs = TV.getFavs().map(TV.find).filter(Boolean);
    const cols = TV.getCollections();
    let html = "";
    html += favs.length
      ? `<section class="hub-cat hub-pin"><h2 class="hub-h2"><span class="hub-h2__star">★</span> Favourites <small>${favs.length}</small></h2>${grid(favs, "")}</section>`
      : `<p class="hub-tip">Tip: press ☆ on any tool to keep it at the top, or ＋ to put it in a collection of your own.</p>`;
    cols.forEach((c) => {
      const list = c.sites.map(TV.find).filter(Boolean);
      html += `<section class="hub-cat hub-pin" data-colid="${c.id}"><h2 class="hub-h2"><span>${esc(c.emoji)}</span> ${esc(c.name)} <small>${list.length}</small>
        <span class="hub-col-act"><button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" data-rename="${c.id}">Rename</button><button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" data-delcol="${c.id}">Delete</button></span></h2>
        ${list.length ? grid(list, "") : `<p class="hub-tip">Empty for now. Press ＋ on a tool below to add it here.</p>`}</section>`;
    });
    html += `<div class="hub-newcol"><button type="button" class="tv-btn tv-btn--sm" id="newCol">＋ New collection</button></div>`;
    $("pinned").innerHTML = html;
  }

  function render(q) {
    q = (q || "").trim().toLowerCase();
    $("pinned").hidden = !!q;
    if (!q) renderPinned();
    let shown = 0;
    $("cats").innerHTML = TV.categories.map((cat) => {
      const list = sites.filter((s) => s.cat === cat && (!q || `${s.name} ${s.desc} ${s.cat} ${TAGS[s.id] || ""}`.toLowerCase().includes(q)));
      shown += list.length;
      if (!list.length) return "";
      return `<section class="hub-cat"><h2 class="hub-h2">${esc(cat)} <small>${list.length}</small></h2>${grid(list, q)}</section>`;
    }).join("");
    $("none").hidden = shown > 0;
  }

  function newCollection(firstSite) {
    const name = (prompt("Name your collection, e.g. Study or Money:", "") || "").trim();
    if (!name) return null;
    const cols = TV.getCollections();
    const emoji = (name.match(/^\p{Extended_Pictographic}/u) || [""])[0];
    const c = { id: Date.now().toString(36), name: name.replace(/^\p{Extended_Pictographic}\s*/u, "").slice(0, 40) || name.slice(0, 40), emoji: emoji || "📁", sites: firstSite ? [firstSite] : [] };
    cols.push(c);
    TV.saveCollections(cols);
    return c;
  }

  const menu = document.createElement("div");
  menu.className = "hub-menu";
  menu.hidden = true;
  menu.setAttribute("role", "dialog");
  document.body.appendChild(menu);
  let menuSite = null;
  function openMenu(btn) {
    menuSite = btn.dataset.col;
    const s = TV.find(menuSite);
    const cols = TV.getCollections();
    menu.innerHTML = `<p class="hub-menu__title">Add ${esc(s.name)} to…</p>` +
      cols.map((c) => `<label class="tv-check hub-menu__item"><input type="checkbox" data-cid="${c.id}" ${c.sites.includes(menuSite) ? "checked" : ""}> ${esc(c.emoji)} ${esc(c.name)}</label>`).join("") +
      `<button type="button" class="tv-btn tv-btn--sm hub-menu__new" data-menunew>＋ New collection</button>`;
    menu.hidden = false;
    const r = btn.getBoundingClientRect();
    const w = 240;
    menu.style.left = Math.max(8, Math.min(window.scrollX + r.right - w, window.scrollX + document.documentElement.clientWidth - w - 8)) + "px";
    menu.style.top = window.scrollY + r.bottom + 6 + "px";
    const first = menu.querySelector("input, button");
    if (first) first.focus();
  }
  const closeMenu = () => { menu.hidden = true; menuSite = null; };
  menu.addEventListener("change", (e) => {
    const cid = e.target.dataset.cid;
    if (!cid) return;
    const cols = TV.getCollections();
    const c = cols.find((x) => x.id === cid);
    if (e.target.checked) { if (!c.sites.includes(menuSite)) c.sites.push(menuSite); }
    else c.sites = c.sites.filter((id) => id !== menuSite);
    TV.saveCollections(cols);
    renderPinned();
  });
  menu.addEventListener("click", (e) => {
    if (!e.target.closest("[data-menunew]")) return;
    const site = menuSite;
    closeMenu();
    const c = newCollection(site);
    if (c) { renderPinned(); TV.toast(`Added to ${c.name}`); }
  });
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !e.target.closest("[data-col]")) closeMenu();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) closeMenu(); });

  document.addEventListener("click", (e) => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const on = TV.toggleFav(fav.dataset.fav);
      TV.toast(on ? `★ ${TV.find(fav.dataset.fav).name} is a favourite` : "Removed from favourites");
      render($("q").value);
      return;
    }
    const col = e.target.closest("[data-col]");
    if (col) { if (!menu.hidden && menuSite === col.dataset.col) closeMenu(); else openMenu(col); return; }
    if (e.target.closest("#newCol")) { if (newCollection()) renderPinned(); return; }
    const rn = e.target.closest("[data-rename]");
    if (rn) {
      const cols = TV.getCollections();
      const c = cols.find((x) => x.id === rn.dataset.rename);
      const name = (prompt("New name:", c.name) || "").trim();
      if (name) { c.name = name.slice(0, 40); TV.saveCollections(cols); renderPinned(); }
      return;
    }
    const dc = e.target.closest("[data-delcol]");
    if (dc) {
      const cols = TV.getCollections();
      const c = cols.find((x) => x.id === dc.dataset.delcol);
      if (confirm(`Delete the collection “${c.name}”? The tools themselves stay.`)) { TV.saveCollections(cols.filter((x) => x !== c)); renderPinned(); }
    }
  });

  const q = $("q");
  q.addEventListener("input", () => render(q.value));
  // type anything: "2 eggs" goes to TropGym, "€12 lunch" to TropBudget… (assets/connect.js)
  const known = (v) => { v = v.trim().toLowerCase(); return sites.some((s) => `${s.name} ${s.desc} ${s.cat} ${TAGS[s.id] || ""}`.toLowerCase().includes(v)); };
  const quick = window.TropConnect.attach(q, $("do"), { matches: known, after: () => { renderToday(); renderFeed(); showUsed(); } });
  $("askClaude").href = window.TropConnect.chat;
  $("pasteAns").addEventListener("click", async () => {
    let t = ""; try { t = await navigator.clipboard.readText(); } catch (e) { TV.toast("Paste it in the box above"); q.focus(); return; }
    if (!quick.deliverCode(t)) TV.toast("No answer from the chat on your clipboard. Press Copy there first.", 4000);
  });
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && quick.run()) return;
    if (e.key === "Enter") { const first = document.querySelector("#cats .hub-card"); if (first) location.href = first.href; }
    if (e.key === "Escape") { q.value = ""; render(""); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  });
  render("");

  /* ---- activity ---- */
  function ago(t) {
    const s = Math.round((Date.now() - t) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    const d = Math.round(s / 86400);
    return d === 1 ? "yesterday" : `${d} days ago`;
  }
  function renderFeed() {
    const items = TV.getActivity().filter((a) => TV.find(a.site)).slice(0, 25);
    $("feed").innerHTML = items.map((a) => {
      const s = TV.find(a.site);
      return `<li class="tv-item" style="--c:${s.color}"><span class="tv-tile" aria-hidden="true">${TV.glyph(s)}</span>
        <div class="tv-item__main"><div class="tv-item__title" style="font-weight:600">${esc(a.action === "Visited" ? "Opened " + s.name : a.action)}${a.detail ? ` <span class="tv-muted">· ${esc(a.detail)}</span>` : ""}</div><div class="tv-item__meta">${esc(s.name)} · ${ago(a.t)}</div></div>
        <a class="tv-btn tv-btn--sm tv-btn--ghost" href="${TV.url(s.id)}">Open</a></li>`;
    }).join("");
    $("feedEmpty").hidden = items.length > 0;
    $("clearAct").hidden = !items.length;
  }
  $("clearAct").addEventListener("click", () => { if (confirm("Clear your recent activity?")) { TV.clearActivity(); renderFeed(); $("recentWrap").hidden = true; } });
  renderFeed();
  /* ---- Today: one glance across your tools ---- */
  function renderToday() {
    const J = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
    const dk = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const now = new Date(), todayKey = dk(now), wd = (now.getDay() + 6) % 7, ym = todayKey.slice(0, 7);
    const eod = new Date(now); eod.setHours(23, 59, 59, 999);
    const tiles = [];
    const tile = (id, big, small, extra) => { const s = TV.find(id); if (s) tiles.push(`<a class="hub-tile" href="${TV.url(id)}${extra || ""}" style="--c:${s.color}"><span class="hub-tile__name"><span class="hub-tile__dot">${TV.glyph(s)}</span>${esc(s.name)}</span><b>${big}</b><small>${small}</small></a>`); };
    const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    // flashcards due
    const cards = J("tropcards.v1");
    if (cards && cards.decks && cards.decks.some((d) => d.cards && d.cards.length)) {
      const due = cards.decks.reduce((a, d) => a + (d.cards || []).filter((c) => c.s === "learn" || (c.s === "review" && c.due <= eod.getTime())).length, 0);
      const fresh = cards.decks.reduce((a, d) => a + Math.min((d.cards || []).filter((c) => c.s === "new").length, d.newPerDay || 15), 0);
      tile("tropcards", due ? `${due} to review` : fresh ? `${fresh} new cards` : "All done ✓", due ? `plus up to ${fresh} new` : fresh ? "nothing to review today" : "come back tomorrow");
    }
    // Mandarin course
    const zh = J("tropmandarin.v1");
    if (zh && zh.sum && (Object.keys(zh.log || {}).length || Object.keys(zh.cards || {}).length)) {
      const did = zh.log && zh.log[todayKey];
      tile("tropyglot", did ? `Mandarin day ${zh.sum.day} ✓` : `Mandarin day ${zh.sum.day}`, `${esc2(zh.sum.title)}${zh.sum.due ? " · " + zh.sum.due + " cards due" : ""}`, "#/mandarin");
    }
    // today's workout
    const gym = J("tropgym.v1");
    if (gym && gym.plan && gym.plan.days) {
      const d = gym.plan.days.find((x) => x.wd === wd);
      const doneToday = (gym.workouts || []).some((w) => w.date === todayKey && w.items.some((i) => i.sets.some((x) => x.done)));
      tile("tropgym", doneToday ? "Trained ✓" : d ? esc2(d.title) : "Rest day", d ? `${d.exs.length} exercises · ~${d.est} min` : "walk, stretch or do some cardio");
    }
    // shopping
    const shop = J("tropshop.v1");
    if (shop && shop.lists) {
      const l = shop.lists.find((x) => x.id === shop.cur) || shop.lists[0];
      const open = l ? l.items.filter((i) => !i.done) : [];
      if (open.length) tile("tropshop", `${open.length} to buy`, esc2(open.slice(0, 3).map((i) => i.name).join(", ") + (open.length > 3 ? "…" : "")));
    }
    // budget this month
    const bud = J("tropbudget.v1");
    if (bud && bud.tx && bud.tx.some((t) => (t.date || "").startsWith(ym))) {
      const m = bud.tx.filter((t) => (t.date || "").startsWith(ym));
      const out = m.filter((t) => t.kind !== "in").reduce((a, t) => a + t.amount, 0), inc = m.filter((t) => t.kind === "in").reduce((a, t) => a + t.amount, 0);
      const fmt = (v) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: bud.currency || "EUR", maximumFractionDigits: 0 }).format(v); } catch (e) { return Math.round(v); } };
      tile("tropbudget", `${fmt(out)} spent`, inc ? `${fmt(inc - out)} left of ${fmt(inc)} this month` : "this month");
    }
    // savings goal
    const sv = J("tropsave.v1");
    if (sv && sv.goals && sv.goals.length) {
      const g = sv.goals.map((x) => ({ x, s: (x.log || []).reduce((a, l) => a + l.amount, 0) })).filter((o) => o.s < o.x.target)[0];
      if (g) tile("tropsave", `${Math.round((g.s / g.x.target) * 100)}%`, `${esc2(g.x.emoji || "")} ${esc2(g.x.name)}`);
    }
    // daily sudoku
    const sd = J("tropsudoku.v1");
    if (sd) tile("tropsudoku", sd.dailyLog && sd.dailyLog[todayKey] ? "Daily done ✓" : "Daily puzzle", sd.dailyLog && sd.dailyLog[todayKey] ? "see you tomorrow" : "same puzzle for everyone today");
    // open checklist items in notes
    const notes = J("tropnotes.v1");
    if (notes && notes.notes && notes.notes.length) {
      const open = notes.notes.reduce((a, n) => a + (String(n.text).match(/^\s*[-*] \[ \]\s*\S/gm) || []).length, 0);
      const last = notes.notes.slice().sort((a, b) => b.updated - a.updated)[0];
      const title = (String(last.text).split("\n").find((l) => l.trim()) || "Untitled").replace(/^#+\s*/, "").slice(0, 40);
      tile("tropnotes", open ? `${open} open to-dos` : esc2(title), open ? "in your notes" : "last edited note", `#note=${last.id}`);
    }
    $("todayWrap").hidden = !tiles.length;
    $("today").innerHTML = tiles.join("");
    $("todayTitle").textContent = `Today · ${now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}`;
  }
  renderToday();
  window.addEventListener("pageshow", renderToday);
  /* ---- backup, restore, install ---- */
  const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const showUsed = () => { $("used").textContent = `${kb(TV.storageUsed())} used in this browser`; };
  showUsed();
  $("bkDown").addEventListener("click", () => {
    const b = TV.exportAll();
    TV.download(`tropverse-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(b), "application/json");
    TV.toast(`Backup downloaded (${b.count} items)`);
  });
  $("bkUp").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      if (!obj || obj.app !== "TropVerse") throw 0;
      const when = obj.date ? new Date(obj.date).toLocaleString() : "an unknown date";
      const replace = confirm(`Restore the backup from ${when} (${obj.count || Object.keys(obj.data || {}).length} items)?\n\nOK = replace what's in this browser with the backup\nCancel = choose to merge instead`);
      if (!replace && !confirm("Merge the backup with what's here? Items in the backup overwrite the same items here; everything else stays.")) return;
      const n = TV.importAll(obj, replace ? "replace" : "merge");
      TV.toast(`Restored ${n} items`);
      setTimeout(() => location.reload(), 700);
    } catch (err) { TV.toast("That file isn't a TropVerse backup"); }
  });
  const showInstall = () => { $("install").hidden = !TV.canInstall(); };
  document.addEventListener("tropverse:installable", showInstall);
  showInstall();
  $("install").addEventListener("click", async () => { const ok = await TV.install(); showInstall(); if (ok) TV.toast("Installed. Find TropVerse with your other apps."); });
  /* ---- sync account (assets/cloud.js) ---- */
  let newAcc = false;
  const syMsg = (t, ok) => { $("syMsg").hidden = !t; $("syMsg").textContent = t || ""; $("syMsg").classList.toggle("is-ok", !!ok); };
  function showSync() {
    const C = window.TropCloud; if (!C) return;
    const u = C.user(), st = C.status();
    $("syncForm").hidden = !!u; $("syncOn").hidden = !u;
    $("syncWhen").textContent = !u ? "" : st.busy ? "Syncing…" : st.error ? "" : st.at ? "Synced " + ago(st.at) : "";
    $("syWho").textContent = u ? u.email : "";
    const err = st.error || (st.big.length ? `Too big to sync: ${st.big.map((k) => (TV.sites.find((s) => k.startsWith(s.id)) || { name: k }).name).join(", ")}.` : "");
    $("syErr").hidden = !u || !err; $("syErr").textContent = err;
    if (!u && st.error) syMsg(st.error);
  }
  document.addEventListener("tropverse:sync", showSync);
  document.addEventListener("tropverse:synced", () => { renderPinned(); renderToday(); showUsed(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { renderToday(); showSync(); } });
  $("syMode").addEventListener("click", () => {
    newAcc = !newAcc; syMsg("");
    $("syGo").textContent = newAcc ? "Create account" : "Sign in";
    $("syMode").textContent = newAcc ? "I have an account already" : "New here? Create an account";
    $("syPass").autocomplete = newAcc ? "new-password" : "current-password"; $("syForgot").hidden = newAcc;
    $("syEmail").focus();
  });
  $("syncForm").addEventListener("submit", async (e) => {
    e.preventDefault(); const go = $("syGo"), was = go.textContent;
    go.disabled = true; go.textContent = "One moment…"; syMsg("");
    try {
      const ok = await window.TropCloud[newAcc ? "signUp" : "signIn"]($("syEmail").value, $("syPass").value);
      $("syPass").value = ""; TV.toast(ok ? "Signed in and synced" : "Signed in");
      let next = ""; try { next = sessionStorage.getItem("tropverse.next") || ""; sessionStorage.removeItem("tropverse.next"); } catch (e2) {}
      if (next.startsWith(TV.base)) { location.href = next; return; } // back to the tool that asked
    } catch (err) { syMsg(err.message); }
    go.disabled = false; go.textContent = was; showSync();
  });
  $("syForgot").addEventListener("click", async () => {
    const m = $("syEmail").value.trim(); if (!m) { syMsg("Type your email first, then press Forgot password."); $("syEmail").focus(); return; }
    try { await window.TropCloud.reset(m); syMsg("If there's an account for that email, a link to pick a new password is on its way. Check your spam folder too.", true); } catch (err) { syMsg(err.message); }
  });
  $("syNow").addEventListener("click", () => window.TropCloud.sync());
  $("syOut").addEventListener("click", async () => { if (!confirm("Sign out? Your data stays on this device and in your account, but stops syncing here.")) return; await window.TropCloud.signOut(); showSync(); TV.toast("Signed out"); });
  showSync();
  if (location.hash === "#syncCard") setTimeout(() => { $("syncCard").scrollIntoView({ behavior: "smooth", block: "center" }); if (!$("syncForm").hidden) $("syEmail").focus({ preventScroll: true }); }, 250);
  if (location.hash === "#backup") setTimeout(() => $("backup").scrollIntoView({ behavior: "smooth" }), 200);
})();
