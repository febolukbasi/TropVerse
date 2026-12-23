/* TropVerse home page: every site from TropVerse.sites, search, recent and activity */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const sites = TV.sites.filter((s) => s.id !== "trophub");

  /* ---- greeting ---- */
  const h = new Date().getHours();
  function greet() {
    const n = TV.signedIn() ? TV.profile().name : "", hi = h < 6 ? "Up late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    $("greet").textContent = hi + (n ? ", " + n : "") + (h < 6 ? "?" : ".");
  }
  greet();
  ["tropverse:profile", "tropverse:sync", "tropverse:synced"].forEach((t) => document.addEventListener(t, greet));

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

  /* ---- all tools in one grid, with a filter bar and search ---- */
  function mark(text, q) {
    if (q) text = TV.t(text);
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
    tropmoney: "list prices shopping wishlist pdf export spend bills group friends trip debt owe currency savings goal budget piggy money plan budget expenses spending money income monthly categories tally split save margin calculator", 
    traveltropia: "trip holiday itinerary budget visa map", troppack: "packing list luggage suitcase holiday checklist",
    tropzone: "time zones clock meeting world utc", troppalette: "colours colors palette contrast wcag design",
    tralue: "css px rem em vw units design", tropfiles: "image photo resize crop compress jpg webp favicon instagram convert audio video mp3 mp4 wav png gif pdf merge combine split pages rotate files",
    tropqr: "qr code wifi link vcard",
    troptext: "words count case clean compare diff replace base64",
    tropfit: "clothes outfits wardrobe closet fashion", 
    tropchef: "recipe cooking kitchen grams cups oven shopping",  tropnotes: "notes markdown notebook write ideas checklist",  
    troptype: "typing speed test wpm keyboard practice",
    tropmusic: "music piano keyboard metronome tuner guitar ear training intervals chords scales bpm", tropbench: "human benchmark reaction time aim memory chimp brain test sequence verbal visual", tropcss: "css gradient box shadow border radius blob glassmorphism clamp generator web design", tropdraw: "draw drawing paint sketch canvas doodle whiteboard",
    tropmeta: "geoguessr geography countries maps flags chess schaak tactics openings endgame puzzles guide strategy meta tips",  
    tropgym: "gym workout program schema plan split diet food meal plan calories macros protein bulk cut lose weight muscle log lifting fitness strength sets reps personal record",  tropshop: "shopping grocery boodschappen list supermarket aisle",  tropdev: "json regex base64 uuid hash timestamp jwt developer code",
    tropunits: "convert units metric imperial length weight temperature", troppass: "password generator passphrase strong security pin",
    tropgames: "sudoku trivia quiz daily challenge boss of the week wordle connections streak puzzle games party mr white undercover imposter drawing guessing reaction duel hot potato categories two player friends type race map quiz flags capitals four in a row battleship dots and boxes",
    tropcreator: "youtube video idea ideas generator content creator vlog channel shuffle inspiration twitch streamer stream tiktok shorts reels social media thumbnail title hook script calendar sponsor monetization monetisation guide",
    tropsecret: "spy spies secret agent detective code codes cipher morse binary nato phonetic alphabet greek alpha beta gamma braille semaphore flags roman numerals caesar atbash vigenere rail fence enigma encrypt decode secret message hide picture survival lost sos rescue signals compass north map weather lightning hypothermia case cases mystery suspect solve",
    troppick: "random wheel spin coin flip dice teams picker shuffle",
  };
  /* ---- the orrery: every category is a planet, bigger when it holds more tools ---- */
  const HUES = { Learn: "#b8a4ff", Skills: "#f77fd0", Organise: "#9be36b", Money: "#5fd3a5", Health: "#ff8a5c", Travel: "#6ad1dc", Design: "#6fa3f2", "Files & text": "#a6bbc9", Everyday: "#f2879b", Play: "#ffd45c" };
  const hue = (c) => HUES[c] || "#c9d3cf";
  function orrery() {
    const W = 520, H = 450, cx = 260, cy = 218, tilt = -10 * Math.PI / 180, rings = [[98, 70], [166, 122], [228, 180]];
    // which ring each category travels on, and where on it (degrees)
    const places = { Organise: [0, 205], Money: [0, 20], Learn: [1, 252], Travel: [1, 142], Health: [1, 36], Skills: [2, 200], Design: [2, 318], "Files & text": [2, 4], Everyday: [2, 66], Play: [2, 112] };
    const lines = rings.map(([rx, ry], i) => {
      const e = `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(-10 ${cx} ${cy})"`;
      return `<ellipse class="hub-orbit" ${e}/><ellipse class="hub-comet hub-comet--${i}" pathLength="100" ${e}/>`;
    }).join("");
    const planets = TV.categories.map((c, i) => {
      const [r, deg] = places[c] || [2, i * 36], [rx, ry] = rings[r], a = deg * Math.PI / 180;
      const x = rx * Math.cos(a), y = ry * Math.sin(a);
      const n = sites.filter((s) => s.cat === c).length;
      return `<button type="button" class="hub-planet" data-pick="cat:${esc(c)}" style="--c:${hue(c)};--s:${24 + n * 4}px;--d:${-i * 0.7}s;left:${((cx + x * Math.cos(tilt) - y * Math.sin(tilt)) / W) * 100}%;top:${((cy + x * Math.sin(tilt) + y * Math.cos(tilt)) / H) * 100}%"><i aria-hidden="true"></i><span>${esc(c)}</span></button>`;
    }).join("");
    $("orrery").innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines}</svg><button type="button" class="hub-sun" data-pick="all" style="top:${(cy / H) * 100}%"><b>${sites.length}</b><span>tools</span></button>${planets}`;
  }
  orrery();

  /* ---- favourites and collections ---- */
  const card = (s, q) => `
        <div class="hub-cell">
          <a class="hub-card" href="${TV.url(s.id)}" style="--c:${s.color}">
            <span class="tv-tile" aria-hidden="true">${TV.glyph(s)}</span>
            <span class="hub-card__text"><span class="hub-card__name">${mark(s.name, q)}</span><span class="hub-card__desc">${mark(s.desc, q)}</span></span>
          </a>
          <div class="hub-card__tools">
            <button type="button" class="hub-icon hub-star" data-fav="${s.id}" aria-pressed="${TV.getFavs().includes(s.id)}" aria-label="${TV.getFavs().includes(s.id) ? "Remove " + esc(s.name) + " from favourites" : "Add " + esc(s.name) + " to favourites"}" title="Favourite">${TV.getFavs().includes(s.id) ? "★" : "☆"}</button>
            <button type="button" class="hub-icon" data-col="${s.id}" aria-label="Add ${esc(s.name)} to a collection" title="Add to a collection" aria-haspopup="true">＋</button>
          </div>
        </div>`;
  /* what the filter bar is set to: "all", "favs", "cat:Money" or "col:<id>" */
  let pick = "all"; try { pick = sessionStorage.getItem("tropverse.pick") || "all"; } catch (e) {}
  function choose(id) { pick = id; try { sessionStorage.setItem("tropverse.pick", id); } catch (e) {} }
  const inOrder = TV.categories.flatMap((c) => sites.filter((s) => s.cat === c));
  function listFor(id) {
    const favs = TV.getFavs().map(TV.find).filter(Boolean);
    if (id === "favs") return favs;
    if (id.startsWith("cat:")) return sites.filter((s) => s.cat === id.slice(4));
    if (id.startsWith("col:")) { const c = TV.getCollections().find((x) => x.id === id.slice(4)); return c ? c.sites.map(TV.find).filter(Boolean) : []; }
    return [...favs, ...inOrder.filter((s) => !favs.includes(s))]; // favourites come first
  }
  // what the search looks in: the English words and, in another language, the translated ones
  const hay = (s) => `${s.name} ${s.desc} ${s.cat} ${TV.t(s.desc)} ${TV.t(s.cat)} ${TAGS[s.id] || ""}`.toLowerCase();
  /* icons (a whole screen of tools on a phone) or a list with descriptions; your choice is remembered */
  const narrow = matchMedia("(max-width: 640px)");
  const view = () => { let v = null; try { v = localStorage.getItem("tropverse.view"); } catch (e) {} return v === "icons" || v === "list" ? v : narrow.matches ? "icons" : "list"; };
  $("viewBtn").addEventListener("click", () => {
    try { localStorage.setItem("tropverse.view", view() === "icons" ? "list" : "icons"); } catch (e) {}
    render($("q").value);
  });
  narrow.addEventListener("change", () => render($("q").value));
  const group = (title, c, list, q) => `<section class="hub-group"${c ? ` style="--c:${c}"` : ""}>${title ? `<h2 class="hub-group__h">${title}</h2>` : ""}<div class="hub-grid">${list.map((s) => card(s, q)).join("")}</div></section>`;
  function render(q) {
    q = (q || "").trim().toLowerCase();
    const cols = TV.getCollections(), favs = TV.getFavs();
    const chips = [["all", "All"], ...(favs.length ? [["favs", "★ Favourites"]] : []), ...cols.map((c) => ["col:" + c.id, `${c.emoji} ${c.name}`]), ...TV.categories.map((c) => ["cat:" + c, c])];
    if (!chips.some(([id]) => id === pick)) choose("all");
    const row = $("chips"), x = row.scrollLeft, had = document.activeElement && document.activeElement.closest("#chips [data-pick]"), hadId = had && had.dataset.pick;
    row.innerHTML = chips.map(([id, name]) => `<button type="button" class="hub-chip" data-pick="${esc(id)}" aria-pressed="${!q && id === pick}"${id.startsWith("col:") ? ' translate="no"' : ""}${id.startsWith("cat:") ? ` style="--c:${hue(id.slice(4))}"` : ""}>${esc(name)}</button>`).join("") + '<button type="button" class="hub-chip hub-chip--new" id="newCol" title="Make a collection of your own">＋ Collection</button>';
    row.scrollLeft = x;
    if (hadId) { const again = [...row.children].find((b) => b.dataset.pick === hadId); if (again) again.focus({ preventScroll: true }); }
    const list = q ? inOrder.filter((s) => hay(s).includes(q)) : listFor(pick);
    // searching always shows descriptions; "All" in the list is sorted into its categories
    const v = q ? "list" : view(), grid = $("grid");
    grid.className = "hub-tools is-" + v;
    if (v === "list" && !q && pick === "all") {
      const mine = favs.map(TV.find).filter(Boolean);
      grid.innerHTML = (mine.length ? group("★ Favourites", "var(--tv-warn)", mine) : "") +
        TV.categories.map((c) => { const l = sites.filter((s) => s.cat === c && !mine.includes(s)); return l.length ? group(esc(c), hue(c), l) : ""; }).join("");
    } else grid.innerHTML = group("", "", list, q);
    $("viewBtn").hidden = !!q;
    $("viewBtn").textContent = view() === "icons" ? "☰ Show as list" : "⊞ Show as icons";
    document.querySelectorAll("#orrery [data-pick]").forEach((b) => b.setAttribute("aria-pressed", !q && b.dataset.pick === pick && pick !== "all"));
    const col = !q && pick.startsWith("col:") && cols.find((c) => c.id === pick.slice(4));
    $("colBar").hidden = !col;
    $("colBar").innerHTML = col ? `<p>${list.length ? "Your own collection." : "Empty for now. Choose All and press ＋ on a tool to add it here."}</p><button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" data-rename="${col.id}">Rename</button><button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" data-delcol="${col.id}">Delete</button>` : "";
    $("none").hidden = !q || list.length > 0;
  }
  const again = () => render($("q").value);
  /* clicking a filter: clear the search, show the tools, and keep the top of the grid in view */
  function filterTo(id) {
    $("q").value = ""; $("q").dispatchEvent(new Event("input"));
    choose(id); render("");
    const on = document.querySelector('#chips [aria-pressed="true"]'), row = $("chips"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: calm });
    const top = $("sites").getBoundingClientRect().top;
    if (top < 54) window.scrollTo({ top: window.scrollY + top - 54, behavior: calm });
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
      cols.map((c) => `<label class="tv-check hub-menu__item"><input type="checkbox" data-cid="${c.id}" ${c.sites.includes(menuSite) ? "checked" : ""}> <span translate="no">${esc(c.emoji)} ${esc(c.name)}</span></label>`).join("") +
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
    again();
  });
  menu.addEventListener("click", (e) => {
    if (!e.target.closest("[data-menunew]")) return;
    const site = menuSite;
    closeMenu();
    const c = newCollection(site);
    if (c) { again(); TV.toast(`Added to ${c.name}`); }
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
    const chip = e.target.closest("[data-pick]");
    if (chip) { filterTo(chip.dataset.pick); return; }
    if (e.target.closest("#newCol")) { const c = newCollection(); if (c) filterTo("col:" + c.id); return; }
    const rn = e.target.closest("[data-rename]");
    if (rn) {
      const cols = TV.getCollections();
      const c = cols.find((x) => x.id === rn.dataset.rename);
      const name = (prompt("New name:", c.name) || "").trim();
      if (name) { c.name = name.slice(0, 40); TV.saveCollections(cols); again(); }
      return;
    }
    const dc = e.target.closest("[data-delcol]");
    if (dc) {
      const cols = TV.getCollections();
      const c = cols.find((x) => x.id === dc.dataset.delcol);
      if (confirm(`Delete the collection “${c.name}”? The tools themselves stay.`)) { TV.saveCollections(cols.filter((x) => x !== c)); again(); }
    }
  });

  const q = $("q");
  q.addEventListener("input", () => render(q.value));
  // type anything: "2 eggs" goes to TropGym, "€12 lunch" to TropBudget… (assets/connect.js)
  const known = (v) => { v = v.trim().toLowerCase(); return sites.some((s) => hay(s).includes(v)); };
  const quick = window.TropConnect.attach(q, $("do"), { matches: known, after: () => { renderToday(); renderFeed(); showUsed(); } });
  $("askClaude").href = window.TropConnect.chat;
  $("pasteAns").addEventListener("click", async () => {
    let t = ""; try { t = await navigator.clipboard.readText(); } catch (e) { TV.toast("Paste it in the box above"); q.focus(); return; }
    if (!quick.deliverCode(t)) TV.toast("No answer from the chat on your clipboard. Press Copy there first.", 4000);
  });
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && quick.run()) return;
    if (e.key === "Enter") { const first = document.querySelector("#grid .hub-card"); if (first) location.href = first.href; }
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
        <div class="tv-item__main"><div class="tv-item__title" style="font-weight:600">${esc(a.action === "Visited" ? "Opened " + s.name : a.action)}${a.detail ? ` <span class="tv-muted" translate="no">· ${esc(a.detail)}</span>` : ""}</div><div class="tv-item__meta">${esc(s.name)} · ${ago(a.t)}</div></div>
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
    const tile = (id, big, small, extra, label) => { const s = TV.find(id), name = label || { tropdaily: "Daily", tropsudoku: "Sudoku", tropbudget: "Budget", tropsave: "Savings goal" }[id] || (s && s.name); if (s) tiles.push(`<a class="hub-tile" href="${TV.url(id)}${extra || ""}" style="--c:${s.color}"><span class="hub-tile__name"><span class="hub-tile__dot">${TV.glyph(s)}</span>${esc(name)}</span><b>${big}</b><small>${small}</small></a>`); };
    const mine = (html) => `<span translate="no">${html}</span>`; // your own words stay as written
    const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    // your day first: workout, meals, cards, budget (the other tools follow)
    const gym = J("tropgym.v1");
    if (gym) {
      const d = gym.plan && gym.plan.days && gym.plan.days.find((x) => x.wd === wd);
      const doneToday = (gym.workouts || []).some((w) => w.date === todayKey && w.items.some((i) => i.sets.some((x) => x.done)));
      if (doneToday || (gym.plan && gym.plan.days)) tile("tropgym", doneToday ? "Trained ✓" : d ? esc2(d.title) : "Rest day", d ? `${d.exs.length} exercises · ~${d.est} min` : doneToday ? "today" : "walk, stretch or do some cardio", "#today");
      // meals: what's in TropGym's food log today (under 18s see no calorie numbers, as in TropGym)
      if (gym.plan || Object.keys(gym.flog || {}).length) {
        const ate = ((gym.flog || {})[todayKey] || {}).items || [], sum = (k) => Math.round(ate.reduce((a, x) => a + (+x[k] || 0), 0));
        const young = +((gym.profile || {}).age) < 18 && +((gym.profile || {}).age) > 0;
        tile("tropgym", !ate.length ? "Nothing logged" : young ? `${ate.length} logged` : `${sum("kcal").toLocaleString()} kcal`, !ate.length ? "add what you ate" : young ? "today" : `${sum("p")} g protein today`, "#flog", "Meals");
      }
    }
    // flashcards due
    const cards = J("tropcards.v1");
    if (cards && cards.decks && cards.decks.some((d) => d.cards && d.cards.length)) {
      const t = cards.today && cards.today.date === todayKey ? cards.today : {};
      const per = cards.decks.map((d) => {
        const all = d.cards || [];
        const due = all.filter((c) => c.s === "learn" || (c.s === "review" && c.due <= eod.getTime())).length;
        const left = Math.max(0, (d.newPerDay || 15) + ((t.extra || {})[d.id] || 0) - ((t.newSeen || {})[d.id] || 0));
        return { id: d.id, due, fresh: Math.min(all.filter((c) => c.s === "new").length, left) };
      });
      const due = per.reduce((a, d) => a + d.due, 0), fresh = per.reduce((a, d) => a + d.fresh, 0);
      const top = per.slice().sort((a, b) => b.due - a.due || b.fresh - a.fresh)[0];
      tile("tropcards", due ? `${due} to review` : fresh ? `${fresh} new card${fresh === 1 ? "" : "s"}` : "All done ✓", due ? `plus up to ${fresh} new` : fresh ? "nothing to review today" : "come back tomorrow", due || fresh ? `#/study/${encodeURIComponent(top.id)}` : "");
    }
    // budget this month, counting repeating items TropMoney hasn't added yet (read only)
    const bud = J("tropbudget.v1");
    if (bud && ((bud.tx && bud.tx.length) || (bud.recur && bud.recur.length))) {
      const m = (bud.tx || []).filter((t) => (t.date || "").startsWith(ym));
      (bud.recur || []).forEach((r) => { if (r.start <= ym && !(r.skip || []).includes(ym) && !m.some((t) => t.recurId === r.id)) m.push(r); });
      const total = (list) => list.reduce((a, t) => a + (+t.amount || 0), 0);
      const out = total(m.filter((t) => t.kind !== "in")), inc = total(m.filter((t) => t.kind === "in"));
      const pool = inc || Object.values(bud.limits || {}).reduce((a, v) => a + (+v || 0), 0);
      const fmt = (v) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: bud.currency || "EUR", maximumFractionDigits: 0 }).format(v); } catch (e) { return Math.round(v); } };
      tile("tropbudget", out ? `${fmt(out)} spent` : "Nothing spent yet", pool ? `${fmt(pool - out)} left of ${fmt(pool)} this month` : "this month");
    }
    // Mandarin course
    const zh = J("tropmandarin.v1");
    if (zh && zh.sum && (Object.keys(zh.log || {}).length || Object.keys(zh.cards || {}).length)) {
      const did = zh.log && zh.log[todayKey];
      tile("tropyglot", did ? `Mandarin day ${zh.sum.day} ✓` : `Mandarin day ${zh.sum.day}`, `${esc2(zh.sum.title)}${zh.sum.due ? " · " + zh.sum.due + " cards due" : ""}`, "#/mandarin");
    }
    // shopping
    const shop = J("tropshop.v1");
    if (shop && shop.lists) {
      const l = shop.lists.find((x) => x.id === shop.cur) || shop.lists[0];
      const open = l ? l.items.filter((i) => !i.done) : [];
      if (open.length) tile("tropshop", `${open.length} to buy`, mine(esc2(open.slice(0, 3).map((i) => i.name).join(", ") + (open.length > 3 ? "…" : ""))));
    }
    // savings goal
    const sv = J("tropsave.v1");
    if (sv && sv.goals && sv.goals.length) {
      const g = sv.goals.map((x) => ({ x, s: (x.log || []).reduce((a, l) => a + l.amount, 0) })).filter((o) => o.s < o.x.target)[0];
      if (g) tile("tropsave", `${Math.round((g.s / g.x.target) * 100)}%`, mine(`${esc2(g.x.emoji || "")} ${esc2(g.x.name)}`));
    }
    // daily challenges: three finished games a day keep the streak
    const dy = (J("tropdaily.v1") || {}).days || {}, dn = (k) => Object.values(dy[k] || {}).filter((e) => e && typeof e.s === "number" && !e.late).length;
    if (Object.keys(dy).length) {
      const n = dn(todayKey), d = new Date(now); let run = 0; if (n < 3) d.setDate(d.getDate() - 1); while (dn(dk(d)) >= 3) { run++; d.setDate(d.getDate() - 1); }
      tile("tropdaily", n >= 3 ? `${n} games done ✓` : n ? `${n} of 3 games` : "New games today", run ? `${run} day${run === 1 ? "" : "s"} in a row${n < 3 ? ", keep it going" : ""}` : "three a day make a streak");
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
      tile("tropnotes", open ? `${open} open to-dos` : mine(esc2(title)), open ? "in your notes" : "last edited note", `#note=${last.id}`);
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
  /* ---- account: the button in the top bar opens it (assets/account.js) ---- */
  document.addEventListener("tropverse:synced", () => { again(); renderToday(); showUsed(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) renderToday(); });
  const toAccount = () => { if (location.hash !== "#syncCard" && location.hash !== "#account") return; history.replaceState(null, "", location.pathname + location.search); TV.openAccount(); }; // links from TravelTropia and Tropyglot
  window.addEventListener("hashchange", toAccount); toAccount();
  if (location.hash === "#backup") setTimeout(() => $("backup").scrollIntoView({ behavior: "smooth" }), 200);
})();
