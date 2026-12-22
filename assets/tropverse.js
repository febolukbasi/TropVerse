/* ==========================================================================
   TropVerse — shared runtime  (v4, one repo)
   --------------------------------------------------------------------------
   Every page in this repo loads it as the LAST line of <head>:

     <script src="../assets/tropverse.js" data-site="trally"></script>

   Options (attributes on the script tag):
     data-site="trally"   which site this is (an id from SITES below)
     data-bar="off"       no shared top bar
     data-footer="off"    no shared footer
     data-log="off"       don't add visits to the activity feed
     data-color="#hex"    another accent colour than the one in SITES

   What it does
   1. Sets the site's accent colour and the shared light/dark theme before
      the page paints, and keeps the theme the same on every site and tab.
   2. Adds the shared top bar (brand, site switcher, theme toggle) and footer.
   3. Logs visits to the activity feed on the TropVerse home page.
   4. Exposes window.TropVerse (see the bottom of this file).

   Adding a site: make a folder, add one line to SITES. That's it: it shows
   up on the home page and in the switcher on every page.

   Everything stays in the browser (localStorage). Nothing is sent anywhere.
   ========================================================================== */

(function () {
  "use strict";

  /* ---- The TropVerse -------------------------------------------------- */
  // path: the folder name ("" = the home page). color: the accent, a light
  // and fairly saturated colour; it is darkened automatically in light mode.
  var CATEGORIES = ["Learn", "Skills", "Organise", "Money", "Health", "Travel", "Design", "Files & text", "Everyday", "Play"];
  var SITES = [
    { id: "trophub", name: "TropVerse", path: "", icon: "TV", color: "#c9d3cf", cat: "", desc: "Home of every Trop site" },

    { id: "tropyglot", name: "Tropyglot", path: "Tropyglot", icon: "Ty", color: "#86cf6e", cat: "Learn", desc: "Learn languages: videos, courses, tones and alphabets" },
    { id: "tropcode", name: "TropCode", path: "TropCode", icon: "</>", color: "#5bb5a2", cat: "Learn", desc: "Learn to code with tiny games" },
    { id: "tropcards", name: "TropCards", path: "TropCards", icon: "Fc", color: "#b8a4ff", cat: "Learn", desc: "Flashcards for any language or topic" },

    { id: "trally", name: "TropTally", path: "TropTally", icon: "Tl", color: "#e5c55a", cat: "Money", desc: "Price lists you can export as PDF" },
    { id: "tropsplit", name: "TropSplit", path: "TropSplit", icon: "Sp", color: "#5cc0e0", cat: "Money", desc: "Split group costs, settle up fast" },
    { id: "tropsave", name: "TropSave", path: "TropSave", icon: "Sv", color: "#b6da6c", cat: "Money", desc: "Savings goals with a weekly plan" },

    { id: "traveltropia", name: "TravelTropia", path: "TravelTropia", icon: "Tv", color: "#f0a060", cat: "Travel", desc: "Plan trips with budget and itinerary" },
    { id: "troppack", name: "TropPack", path: "TropPack", icon: "Pk", color: "#d8d579", cat: "Travel", desc: "Packing lists that write themselves" },
    { id: "tropzone", name: "TropZone", path: "TropZone", icon: "Tz", color: "#6ad1dc", cat: "Travel", desc: "Time zones and meeting planner" },

    { id: "troppalette", name: "TropPalette", path: "TropPalette", icon: "Pa", color: "#c194f0", cat: "Design", desc: "Palettes, image colours, contrast" },
    { id: "tralue", name: "TropValue", path: "TropValue", icon: "px", color: "#959cf6", cat: "Design", desc: "Convert px, em, rem, vw and more" },
    { id: "tropqr", name: "TropQR", path: "TropQR", icon: "QR", color: "#97adf7", cat: "Design", desc: "QR codes for links, Wi-Fi and contacts" },

    { id: "tropfiles", name: "TropFiles", path: "TropFiles", icon: "Fi", color: "#6fa3f2", cat: "Files & text", desc: "Images, file conversion and PDFs" },
    { id: "troptext", name: "TropText", path: "TropText", icon: "Tx", color: "#a6bbc9", cat: "Files & text", desc: "Count, clean, convert and compare text" },

    { id: "tropfit", name: "TropFit", path: "TropFit", icon: "Ft", color: "#f2879b", cat: "Everyday", desc: "Outfits from your own closet" },
    { id: "tropchef", name: "TropChef", path: "TropChef", icon: "Ch", color: "#efbf6c", cat: "Everyday", desc: "Scale recipes, convert units, shop" },

    { id: "troptype", name: "TropType", path: "TropType", icon: "Kb", color: "#64d2ff", cat: "Skills", desc: "Typing speed test and practice" },
    { id: "tropmeta", name: "TropMeta", path: "TropMeta", icon: "Mt", color: "#5fd3a5", cat: "Skills", desc: "Get better at chess, GeoGuessr, Wordle and more" },
    { id: "tropnotes", name: "TropNotes", path: "TropNotes", icon: "Nt", color: "#ffd479", cat: "Organise", desc: "Quick notes with Markdown" },
    { id: "tropshop", name: "TropShop", path: "TropShop", icon: "Sh", color: "#9be36b", cat: "Organise", desc: "Grocery lists sorted by aisle" },
    { id: "tropbudget", name: "TropBudget", path: "TropBudget", icon: "Bg", color: "#6fdc9c", cat: "Money", desc: "Monthly budget and spending" },
    { id: "tropgym", name: "TropGym", path: "TropGym", icon: "Gym", color: "#ff8a5c", cat: "Health", desc: "Gym programs, food plans and a workout log" },
    { id: "tropunits", name: "TropUnits", path: "TropUnits", icon: "Un", color: "#b0c7d6", cat: "Everyday", desc: "Convert any unit" },
    { id: "troppass", name: "TropPass", path: "TropPass", icon: "Pw", color: "#e8e070", cat: "Everyday", desc: "Strong passwords and passphrases" },
    { id: "troppick", name: "TropPick", path: "TropPick", icon: "Rd", color: "#ffc35c", cat: "Everyday", desc: "Coin, dice, wheel and team maker" },
    { id: "tropdev", name: "TropDev", path: "TropDev", icon: "{}", color: "#8fd3c0", cat: "Files & text", desc: "Toolbox for coders: tidy JSON, test regex, decode tokens" },
    { id: "tropmusic", name: "TropMusic", path: "TropMusic", icon: "♪", color: "#d98cff", cat: "Skills", desc: "Piano, beat maker, metronome, tuner and ear training" },
    { id: "tropbench", name: "TropBench", path: "TropBench", icon: "⚡", color: "#ffd45c", cat: "Play", desc: "Test your reaction time and memory" },
    { id: "tropdraw", name: "TropDraw", path: "TropDraw", icon: "Dr", color: "#7fd6a8", cat: "Design", desc: "Drawing board and pixel art animations" },
    { id: "tropcss", name: "TropCSS", path: "TropCSS", icon: "CSS", color: "#8fc7ff", cat: "Design", desc: "Gradients, shadows and corners" },
    { id: "tropsudoku", name: "TropSudoku", path: "TropSudoku", icon: "9", color: "#8fb4ff", cat: "Play", desc: "Sudoku with hints" },
    { id: "troptrivia", name: "TropTrivia", path: "TropTrivia", icon: "?", color: "#e7a0ff", cat: "Play", desc: "General knowledge quiz" },
    { id: "tropdaily", name: "TropDaily", path: "TropDaily", icon: "Da", color: "#ff7ab8", cat: "Play", desc: "Fourteen little challenges, new every day" }
  ];

  var KEY_ACTIVITY = "tropverse.activity";
  var KEY_THEME = "tropverse.theme";
  var MAX_ITEMS = 80;
  var root = document.documentElement;
  var script = document.currentScript;
  var framed = (function () {
    try {
      return window.top !== window.self;
    } catch (e) {
      return true;
    }
  })();

  function opt(name) {
    return ((script && script.getAttribute("data-" + name)) || "").toLowerCase();
  }
  var siteId = opt("site");

  // The repo root is the folder above assets/tropverse.js, wherever it lives.
  var base = "./";
  try {
    if (script && script.src) base = new URL("../", script.src).href;
  } catch (e) {}
  // Tools that became a page of another tool. Favourites, collections, activity and links with the old id keep working.
  var MOVED = { tropgeo: ["tropmeta", "geo.html"], tropchess: ["tropmeta", "chess.html"] };
  function siteUrl(s) {
    return base + (s.path ? s.path + "/" : "");
  }
  function find(id) {
    if (MOVED.hasOwnProperty(id)) id = MOVED[id][0];
    for (var i = 0; i < SITES.length; i++) if (SITES[i].id === id) return SITES[i];
    return null;
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  /* Favourites and your own collections (shared by the home page and the switcher) */
  var KEY_FAVS = "tropverse.favs";
  var KEY_COLS = "tropverse.collections";
  // ids of tools that exist, each once, with old ids turned into the new ones
  function known(ids) {
    return ids.map(function (id) { var s = typeof id === "string" && find(id); return s ? s.id : ""; }).filter(function (id, i, a) { return id && a.indexOf(id) === i; });
  }
  function getFavs() {
    var f = read(KEY_FAVS, []);
    return Array.isArray(f) ? known(f) : [];
  }
  function setFavs(list) { write(KEY_FAVS, list); }
  function toggleFav(id) {
    var f = getFavs();
    var i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1);
    else f.push(id);
    setFavs(f);
    return i < 0;
  }
  function getCollections() {
    var c = read(KEY_COLS, []);
    if (!Array.isArray(c)) return [];
    return c.filter(function (x) { return x && x.id && x.name && Array.isArray(x.sites); }).map(function (x) {
      return { id: String(x.id), name: String(x.name).slice(0, 40), emoji: String(x.emoji || "📁").slice(0, 4), sites: known(x.sites) };
    });
  }
  function saveCollections(list) { write(KEY_COLS, list); }
  function write(key, value) {
    if (frozen) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  /* ---- Site colour (before first paint) -------------------------------- */
  var mine = find(siteId);
  var siteColor = opt("color") || (mine && mine.color) || "";
  if (siteId) root.setAttribute("data-tv-site", siteId);
  if (/^#[0-9a-f]{3,8}$/i.test(siteColor)) root.style.setProperty("--tv-site", siteColor);

  // Pages without their own icon get a tile in the site colour.
  if (mine && !document.querySelector('link[rel~="icon"]')) {
    try {
      var G0 = typeof GLYPHS === "object" && GLYPHS ? GLYPHS[mine.id] : null;
      var svg = G0
        ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="' + mine.color + '"/><g transform="translate(13 13) scale(1.583)" fill="none" stroke="#0e1215" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + G0.replace(/currentColor/g, "#0e1215") + "</g></svg>"
        : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="' + mine.color +
        '"/><text x="32" y="42" font-family="ui-monospace,Menlo,monospace" font-size="' + (mine.icon.length > 2 ? 22 : 28) +
        '" font-weight="700" text-anchor="middle" fill="#0e1215">' + mine.icon.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</text></svg>";
      var link = document.createElement("link");
      link.rel = "icon";
      link.href = "data:image/svg+xml," + encodeURIComponent(svg);
      document.head.appendChild(link);
    } catch (e) {}
  }

  /* ---- Theme ---------------------------------------------------------- */
  // Sites that used to switch with @media (prefers-color-scheme) follow the
  // shared theme instead: those media rules are rewritten to match it.
  var SCHEME = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi;
  function syncMediaRules(theme) {
    function walk(list) {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (r.media && r.cssRules) {
          if (r.__tvOrig == null) {
            SCHEME.lastIndex = 0;
            if (SCHEME.test(r.media.mediaText)) r.__tvOrig = r.media.mediaText;
          }
          if (r.__tvOrig != null) {
            var next = r.__tvOrig.replace(SCHEME, function (m, s) {
              return s.toLowerCase() === theme ? "(min-width: 0px)" : "(max-width: 0px)";
            });
            if (r.media.mediaText !== next) r.media.mediaText = next;
          }
        }
        if (r.cssRules) walk(r.cssRules);
      }
    }
    for (var i = 0; i < document.styleSheets.length; i++) {
      try {
        walk(document.styleSheets[i].cssRules);
      } catch (e) {
        /* stylesheet from another site (e.g. Google Fonts): skip */
      }
    }
  }

  function getTheme() {
    var saved = read(KEY_THEME, null);
    return saved === "light" ? "light" : "dark"; // dark unless you pick light
  }
  var applying = false;
  function applyTheme(theme) {
    applying = true;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    syncMediaRules(theme);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", theme === "dark" ? "#0e1215" : "#f2f5f4");
    applying = false;
  }
  function setTheme(theme) {
    write(KEY_THEME, theme === "light" ? "light" : "dark");
    applyTheme(getTheme());
    try {
      window.dispatchEvent(new CustomEvent("tropverse:theme", { detail: getTheme() }));
    } catch (e) {}
  }
  function toggleTheme() {
    setTheme(getTheme() === "dark" ? "light" : "dark");
  }
  applyTheme(getTheme());

  function resync() {
    syncMediaRules(getTheme());
  }
  document.addEventListener(
    "load",
    function (e) {
      if (e.target && e.target.tagName === "LINK") resync();
    },
    true
  );
  document.addEventListener("DOMContentLoaded", resync);
  window.addEventListener("load", resync);

  // A site's own code may still touch data-theme: keep the shared theme.
  try {
    new MutationObserver(function () {
      if (applying) return;
      if (root.getAttribute("data-theme") !== getTheme()) applyTheme(getTheme());
    }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  } catch (e) {}
  window.addEventListener("storage", function (e) {
    if (e.key === KEY_THEME) applyTheme(getTheme());
  });

  /* ---- Activity ------------------------------------------------------- */
  function getActivity() {
    var items = read(KEY_ACTIVITY, []);
    if (!Array.isArray(items)) return [];
    items.forEach(function (a) { if (a && MOVED.hasOwnProperty(a.site)) a.site = MOVED[a.site][0]; });
    return items;
  }
  function log(site, action, detail) {
    site = { troppix: "tropfiles", filetrop: "tropfiles", troppdf: "tropfiles", tropgeo: "tropmeta", tropchess: "tropmeta" }[site] || site;
    if (!site) return;
    if (action && action !== "Visited") { if (action.indexOf("Sent to ")) give(site, XP_LOG, action, { id: site + "|" + action, max: 5 }); }
    else give(site, XP_VISIT, "", { id: "visit", max: 5, once: "v:" + site }); // the first five tools you open each day
    var items = getActivity();
    var now = Date.now();
    var last = items[0];
    if (
      last &&
      last.site === site &&
      last.action === (action || "Visited") &&
      (last.detail || "") === (detail || "") &&
      now - last.t < 5 * 60 * 1000
    ) {
      last.t = now;
    } else {
      items.unshift({ site: site, action: action || "Visited", detail: detail || "", t: now });
    }
    write(KEY_ACTIVITY, items.slice(0, MAX_ITEMS));
  }
  function clearActivity() {
    write(KEY_ACTIVITY, []);
  }

  /* ---- XP -------------------------------------------------------------- */
  // Every log() except "Visited" earns 10 XP, opening a tool 3. Tools give more with TropVerse.award(site, xp, why).
  // Each device only writes its own part of "tropverse.xp", so two devices never overwrite each other when they sync:
  //   { d: { <device>: { xp, s: {site: xp}, day: {"2026-12-22": xp} }, start: {…} }, b: { <badge>: when } }
  // Levels, badges and the card are in assets/levels.js.
  var KEY_XP = "tropverse.xp", KEY_XPDAY = "tropverse.xpday", KEY_DEVICE = "tropverse.device";
  var XP_LOG = 10, XP_VISIT = 3, XP_DAY = 20; // XP_DAY: the first thing you do each day
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function device() {
    var id = read(KEY_DEVICE, "");
    if (typeof id !== "string" || !id) write(KEY_DEVICE, (id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)));
    return id;
  }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  // What you had already done before XP existed counts for something: at most 600 XP.
  function startCredit() {
    var len = function (a) { return Array.isArray(a) ? a.length : 0; }, keys = function (o) { return isObj(o) ? Object.keys(o).length : 0; };
    var sum = function (o, f) { return isObj(o) ? Object.keys(o).reduce(function (a, k) { return a + (+f(o[k]) || 0); }, 0) : 0; };
    var get = function (k) { var v = read(k, null); return isObj(v) ? v : {}; };
    var xp = len(get("tropgym.v1").workouts) * 10 + keys(get("tropcards.v1").history) * 10 + sum(get("troptrivia.v1").stats, function (s) { return s && s[0]; }) +
      sum(get("tropbench.v1").scores, len) * 5 + sum(get("tropsudoku.v1").bests, function (b) { return b && b.n; }) * 10 + len(get("troptype.v1").hist) * 5 +
      keys(get("tropgeo.v1").learned) * 5 + keys(get("tropchess.v1").learned) * 5 + keys(get("tropmandarin.v1").log) * 10 + (+get("tropcode:local").xp || 0) / 3 + len(get("tropbudget.v1").tx) * 2;
    return Math.min(600, Math.round(xp));
  }
  function getXp() {
    var x = read(KEY_XP, null);
    if (!isObj(x) || !isObj(x.d)) {
      x = { d: {}, b: {} };
      var s = startCredit();
      if (s) x.d.start = { xp: s, s: {}, day: {} };
    }
    if (!isObj(x.b)) x.b = {};
    return x;
  }
  function give(site, amount, why, cap) {
    amount = Math.round(+amount);
    if (frozen || !(amount > 0) || !find(site) || site === "trophub") return 0;
    var day = today(), c = read(KEY_XPDAY, null);
    if (!isObj(c) || c.day !== day || !isObj(c.n)) c = { day: day, n: {} };
    if (cap && ((c.n[cap.id] || 0) >= cap.max || (cap.once && c.n[cap.once]))) return 0;
    amount = Math.min(amount, 200 - (c.n["xp:" + site] || 0)); // one tool gives at most 200 a day
    if (amount <= 0) return 0;
    if (cap) c.n[cap.id] = (c.n[cap.id] || 0) + 1;
    if (cap && cap.once) c.n[cap.once] = 1;
    c.n["xp:" + site] = (c.n["xp:" + site] || 0) + amount;
    var visit = cap && cap.id === "visit", total = amount;
    if (!visit && !c.n.first) { c.n.first = 1; total += XP_DAY; }
    write(KEY_XPDAY, c);
    var x = getXp(), id = device(), me = isObj(x.d[id]) ? x.d[id] : (x.d[id] = {});
    if (!isObj(me.s)) me.s = {};
    if (!isObj(me.day)) me.day = {};
    me.xp = (+me.xp || 0) + total;
    me.s[site] = (+me.s[site] || 0) + total;
    me.day[day] = (+me.day[day] || 0) + total;
    write(KEY_XP, x);
    try { document.dispatchEvent(new CustomEvent("tropverse:xp", { detail: { site: site, xp: total, why: why || "", quiet: visit } })); } catch (e) {}
    return total;
  }
  function award(site, amount, why) { return give(site, Math.min(50, amount), why); }

  /* ---- Toast ---------------------------------------------------------- */
  function toast(message, ms) {
    var wrap = document.querySelector(".tv-toasts");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "tv-toasts";
      wrap.setAttribute("role", "status");
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "tv-toast";
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, ms || 2400);
  }

  /* ---- Shared chrome -------------------------------------------------- */
  var GLYPHS = {"trophub": "<circle cx=\"12\" cy=\"12\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10.5\" ry=\"3.6\" transform=\"rotate(-22 12 12)\"/>", "tropyglot": "<path d=\"M3 5.5A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5v4A2.5 2.5 0 0 1 12.5 12H8l-3.5 3v-3.2A2.5 2.5 0 0 1 3 9.5z\"/><path d=\"M18 8.5h.5A2.5 2.5 0 0 1 21 11v4a2.5 2.5 0 0 1-2.5 2.5V21L15 17.5h-3.5A2.5 2.5 0 0 1 9 15v-.5\"/>", "tropcode": "<path d=\"M8 7l-5 5 5 5\"/><path d=\"M16 7l5 5-5 5\"/><path d=\"M13.5 4l-3 16\"/>", "tropcards": "<path d=\"M8.5 3.5h9A2.5 2.5 0 0 1 20 6v11.5\"/><rect x=\"4\" y=\"6.5\" width=\"12.5\" height=\"14\" rx=\"2.5\"/>", "trally": "<path d=\"M3 12.6V4.5A1.5 1.5 0 0 1 4.5 3h8.1a1.5 1.5 0 0 1 1.06.44l7 7a1.5 1.5 0 0 1 0 2.12l-8.1 8.1a1.5 1.5 0 0 1-2.12 0l-7-7A1.5 1.5 0 0 1 3 12.6z\"/><circle cx=\"8\" cy=\"8\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/>", "tropsplit": "<path d=\"M12 21v-7\"/><path d=\"M12 14L6 6\"/><path d=\"M12 14l6-8\"/><path d=\"M4 9V5h4\"/><path d=\"M20 9V5h-4\"/>", "tropsave": "<ellipse cx=\"12\" cy=\"6\" rx=\"7\" ry=\"2.8\"/><path d=\"M5 6v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6\"/><path d=\"M5 10v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-4\"/><path d=\"M5 14v4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-4\"/>", "traveltropia": "<path d=\"M21 3L3 10.5l7.2 2.8L13 20.5z\"/><path d=\"M21 3L10.2 13.3\"/>", "troppack": "<rect x=\"3.5\" y=\"7\" width=\"17\" height=\"13\" rx=\"2.5\"/><path d=\"M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7\"/><path d=\"M8 7v13\"/><path d=\"M16 7v13\"/>", "tropzone": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/>", "troppalette": "<path d=\"M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.4 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"10\" cy=\"7\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.8\" cy=\"7.2\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/>", "tralue": "<rect x=\"2.5\" y=\"8\" width=\"19\" height=\"8\" rx=\"1.5\"/><path d=\"M6.5 8v3\"/><path d=\"M10 8v4.5\"/><path d=\"M13.5 8v3\"/><path d=\"M17 8v4.5\"/>", "tropqr": "<rect x=\"3.5\" y=\"3.5\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14.5\" y=\"3.5\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"3.5\" y=\"14.5\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"18\" y=\"18\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"18\" y=\"14\" width=\"2.5\" height=\"2.5\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"14\" y=\"18\" width=\"2.5\" height=\"2.5\" fill=\"currentColor\" stroke=\"none\"/>", "tropfiles": "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5\"/><path d=\"M9 13h6\"/><path d=\"M9 17h4\"/>", "troptext": "<path d=\"M4 6h16\"/><path d=\"M4 10.5h16\"/><path d=\"M4 15h16\"/><path d=\"M4 19.5h9\"/>", "tropfit": "<path d=\"M12 7.5a2.2 2.2 0 1 1 2.2-2.2c0 1-.8 1.5-1.5 1.9-.5.3-.7.6-.7 1.1V9\"/><path d=\"M12 9l-8.6 6.2c-.9.7-.4 2 .7 2h15.8c1.1 0 1.6-1.3.7-2z\"/>", "tropchef": "<path d=\"M7 14.5a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17.6 6.6 4 4 0 0 1 17 14.5V20H7z\"/><path d=\"M7 17h10\"/>", "troptype": "<rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M7.5 14.5h9\"/><circle cx=\"6.5\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"10\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"13.5\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>", "tropgeo": "<path d=\"M12 21.5s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.6\"/>", "tropchess": "<path d=\"M7 20h11\"/><path d=\"M8 20c0-3 1.6-4.6 3.5-6.2-1.5.1-3.3.9-4.4 1.6L5.6 13.6C7 10 9 6.5 11 5l.6-2 2 2.3c2.6 1.1 4.2 4.1 4.2 7.2V20\"/><circle cx=\"12.3\" cy=\"8.4\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/>", "tropnotes": "<path d=\"M5 3.5h14A1.5 1.5 0 0 1 20.5 5v10l-5.5 5.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z\"/><path d=\"M20.5 15H16.5a1.5 1.5 0 0 0-1.5 1.5v4\"/><path d=\"M7.5 8.5h9\"/><path d=\"M7.5 12.5h6\"/>", "tropshop": "<path d=\"M2.5 3.5h2.6l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6\"/><circle cx=\"9.5\" cy=\"20\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17\" cy=\"20\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>", "tropbudget": "<path d=\"M21 12.5A9 9 0 1 1 11.5 3v9.5z\"/><path d=\"M15 2.8A9 9 0 0 1 21.2 9H15z\"/>", "tropgym": "<path d=\"M6.5 7v10\"/><path d=\"M17.5 7v10\"/><path d=\"M3.5 9.5v5\"/><path d=\"M20.5 9.5v5\"/><path d=\"M6.5 12h11\"/>", "tropunits": "<path d=\"M4 8h15\"/><path d=\"M15.5 4.5L19 8l-3.5 3.5\"/><path d=\"M20 16H5\"/><path d=\"M8.5 12.5L5 16l3.5 3.5\"/>", "troppass": "<rect x=\"4.5\" y=\"10.5\" width=\"15\" height=\"10.5\" rx=\"2.5\"/><path d=\"M8 10.5V7.5a4 4 0 0 1 8 0v3\"/><circle cx=\"12\" cy=\"15.7\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>", "troppick": "<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\"/><circle cx=\"8.3\" cy=\"8.3\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15.7\" cy=\"15.7\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>", "tropdev": "<path d=\"M8.5 3.5H8A2.5 2.5 0 0 0 5.5 6v3.2c0 1-.8 2-2 2.8 1.2.8 2 1.8 2 2.8V18A2.5 2.5 0 0 0 8 20.5h.5\"/><path d=\"M15.5 3.5h.5A2.5 2.5 0 0 1 18.5 6v3.2c0 1 .8 2 2 2.8-1.2.8-2 1.8-2 2.8V18a2.5 2.5 0 0 1-2.5 2.5h-.5\"/>", "tropmusic": "<path d=\"M9 18V5.5l11-2.2V16\"/><path d=\"M9 9.2l11-2.2\"/><ellipse cx=\"6.3\" cy=\"18\" rx=\"2.8\" ry=\"2.3\" fill=\"currentColor\" stroke=\"none\"/><ellipse cx=\"17.3\" cy=\"16\" rx=\"2.8\" ry=\"2.3\" fill=\"currentColor\" stroke=\"none\"/>", "tropbench": "<path d=\"M13.5 2.5L4.5 14h7l-1 7.5 9-11.5h-7z\" stroke-linejoin=\"round\"/>", "tropdraw": "<path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4.5 1.5L5 15z\"/><path d=\"M14.5 5.5l3 3\"/>", "tropcss": "<rect x=\"7.5\" y=\"7.5\" width=\"13\" height=\"13\" rx=\"3.5\" stroke-dasharray=\"2.2 2.4\"/><rect x=\"3.5\" y=\"3.5\" width=\"13\" height=\"13\" rx=\"3.5\"/>", "tropsudoku": "<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"2\"/><path d=\"M9.2 3.5v17\"/><path d=\"M14.8 3.5v17\"/><path d=\"M3.5 9.2h17\"/><path d=\"M3.5 14.8h17\"/>", "tropdaily": "<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"3\"/><path d=\"M8 2.8v4\"/><path d=\"M16 2.8v4\"/><path d=\"M8.3 13.2l2.6 2.6 4.8-5\"/>", "troptrivia": "<path d=\"M7.8 8.2a4.2 4.2 0 1 1 6.3 3.6c-1.3.8-2.1 1.7-2.1 3.2v.4\"/><circle cx=\"12\" cy=\"19.6\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/>"}; /*GLYPHS*/
  // a tool's symbol as inline SVG (falls back to its short text icon)
  function glyph(s) {
    if (typeof s === "string") s = SITES.filter(function (x) { return x.id === s; })[0];
    if (!s) return "";
    var g = GLYPHS[s.id];
    return g ? '<svg class="tv-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g + "</svg>" : esc(s.icon);
  }
  /* The logo: a planet in the colour of the tool you're in, with a moon that passes in front of it and behind it.
     The moving parts are in tropverse.css (.tv-logo). */
  var MOON = '<g class="tv-logo__x"><g class="tv-logo__y"><circle r="2.1" class="tv-logo__moon"/></g></g>';
  var ICON_MARK = '<svg class="tv-logo" viewBox="0 0 48 48" fill="none" aria-hidden="true"><defs>' +
    '<linearGradient id="tvLogoP" x1=".2" y1=".05" x2=".8" y2=".95"><stop offset="0" class="tv-logo__p1"/><stop offset=".5" class="tv-logo__p2"/><stop offset="1" class="tv-logo__p3"/></linearGradient>' +
    '<linearGradient id="tvLogoR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="tv-logo__r1"/><stop offset="1" class="tv-logo__r2"/></linearGradient></defs>' +
    '<g transform="translate(24 24)"><g class="tv-logo__tilt"><path d="M-19 0A19 6.4 0 0 1 19 0" stroke="url(#tvLogoR)" stroke-width="2.3" stroke-linecap="round" opacity=".5"/><g class="tv-logo__back">' + MOON + "</g></g>" +
    '<circle r="11.4" fill="url(#tvLogoP)"/><ellipse cx="-3.9" cy="-5.4" rx="4.6" ry="2.7" fill="#fff" opacity=".28" transform="rotate(-32 -3.9 -5.4)"/>' +
    '<g class="tv-logo__tilt"><path d="M19 0A19 6.4 0 0 1-19 0" stroke="url(#tvLogoR)" stroke-width="2.3" stroke-linecap="round"/><g class="tv-logo__front">' + MOON + "</g></g></g></svg>";
  var ICON_GRID =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="2" y="2" width="5" height="5" rx="1.4"/><rect x="9" y="2" width="5" height="5" rx="1.4"/><rect x="2" y="9" width="5" height="5" rx="1.4"/><rect x="9" y="9" width="5" height="5" rx="1.4"/></svg>';
  var ICON_SUN =
    '<svg class="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var ICON_MOON =
    '<svg class="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function buildBar() {
    var hub = SITES[0];
    var bar = document.createElement("div");
    bar.className = "tv-bar";
    bar.setAttribute("data-tropverse", "bar");

    var favs = getFavs();
    var recent = [];
    getActivity().forEach(function (a) { if (recent.indexOf(a.site) < 0 && find(a.site)) recent.push(a.site); });
    recent = recent.filter(function (id) { return id !== siteId; }).slice(0, 6);
    var rank = function (s) {
      var f = favs.indexOf(s.id); if (f >= 0) return f;
      var r = recent.indexOf(s.id); if (r >= 0) return 100 + r;
      return 1000;
    };
    var ordered = SITES.slice(1).map(function (s, i) { return [s, i]; }).sort(function (a, b) { return rank(a[0]) - rank(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    var items = ordered
      .map(function (s) {
        return (
          '<a class="tv-switcher__item" href="' + siteUrl(s) + '" data-q="' + esc((s.name + " " + s.desc + " " + s.cat).toLowerCase()) + '"' +
          (mine && s.id === mine.id ? ' aria-current="page"' : "") + ">" +
          '<span class="tv-switcher__icon" aria-hidden="true" style="--c:' + esc(s.color) + '">' + glyph(s) + "</span>" +
          '<span class="tv-switcher__text"><span class="tv-switcher__name">' + esc(s.name) + (favs.indexOf(s.id) >= 0 ? ' <span class="tv-switcher__fav" title="Favourite">★</span>' : recent.indexOf(s.id) >= 0 ? ' <span class="tv-switcher__recent" title="Used recently">recent</span>' : "") +
          '</span><span class="tv-switcher__desc">' + esc(s.desc) + "</span></span></a>"
        );
      })
      .join("");

    bar.innerHTML =
      '<div class="tv-bar__inner">' +
      '<div class="tv-bar__side">' +
      '<button class="tv-bar__btn" type="button" data-tv="switch" aria-haspopup="true" aria-expanded="false" aria-controls="tv-switcher" aria-label="All tools" title="All tools (Ctrl K)">' +
      ICON_GRID + '<span class="tv-bar__label">Tools</span></button>' +
      (mine && mine.id !== "trophub" ? '<a class="tv-bar__site" href="' + siteUrl(mine) + '">' + esc(mine.name) + "</a>" : "") +
      "</div>" +
      '<a class="tv-bar__home" href="' + siteUrl(hub) + '" aria-label="TropVerse home">' + ICON_MARK + '<span class="tv-bar__word">TropVerse</span></a>' +
      '<div class="tv-bar__side tv-bar__side--end">' +
      '<button class="tv-bar__btn tv-bar__btn--icon" type="button" data-tv="theme" aria-label="Switch light or dark theme" title="Light or dark">' +
      ICON_SUN + ICON_MOON + "</button>" +
      '<button class="tv-bar__me" type="button" data-tv="account" aria-haspopup="dialog"></button>' +
      "</div>" +
      '<div class="tv-switcher" id="tv-switcher" role="dialog" aria-label="All TropVerse sites" hidden>' +
      '<input class="tv-switcher__search" type="search" placeholder="Search, or type anything: 2 eggs, €12 lunch…" aria-label="Search sites or add something" autocomplete="off">' +
      '<div class="tv-do" hidden></div>' +
      '<nav class="tv-switcher__grid">' + items + '<p class="tv-switcher__none" hidden>No site matches.</p></nav>' +
      '<div class="tv-switcher__stuff" hidden></div>' +
      '<div class="tv-switcher__foot"><span><span class="tv-kbd">Ctrl</span> <span class="tv-kbd">K</span> opens this anywhere</span><span><a href="' + siteUrl(hub) + '">TropVerse home →</a></span></div>' +
      "</div></div>";

    var sw = bar.querySelector(".tv-switcher");
    var btn = bar.querySelector('[data-tv="switch"]');
    var search = bar.querySelector(".tv-switcher__search");
    var none = bar.querySelector(".tv-switcher__none");
    var links = bar.querySelectorAll(".tv-switcher__item");

    var stuffBox = bar.querySelector(".tv-switcher__stuff");
    function filter() {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      for (var i = 0; i < links.length; i++) {
        var hit = !q || links[i].getAttribute("data-q").indexOf(q) !== -1;
        links[i].hidden = !hit;
        if (hit) shown++;
      }
      var found = q.length >= 2 ? searchStuff(q) : [];
      stuffBox.hidden = !found.length;
      stuffBox.innerHTML = found.length ? '<div class="tv-switcher__label">In your tools</div>' + found.map(function (r) {
        var site = find(r.site);
        return '<a class="tv-switcher__hit" href="' + (site ? siteUrl(site) : "#") + (r.hash || "") + '"><span class="tv-switcher__dot" style="background:' + (site ? site.color : "#888") + '">' + (site ? glyph(site) : "") + '</span><span class="tv-switcher__hittext"><b>' + esc(r.title) + "</b><small>" + esc((site ? site.name : "") + (r.sub ? " · " + r.sub : "")) + "</small></span></a>";
      }).join("") : "";
      none.hidden = shown > 0 || found.length > 0 || q.length > 2;
    }
    function open(v) {
      sw.hidden = !v;
      btn.setAttribute("aria-expanded", v ? "true" : "false");
      if (v) {
        search.value = "";
        filter();
        search.focus();
      }
    }
    search.addEventListener("input", filter);
    // "2 eggs", "€12 lunch", "buy milk": quick add from any page (assets/connect.js, loaded when first needed)
    var doBox = bar.querySelector(".tv-do"), quick = null;
    function loadQuick() {
      if (quick || !base) return; quick = {};
      var sc = document.createElement("script"); sc.src = base + "assets/connect.js";
      sc.onload = function () { if (window.TropConnect) quick = window.TropConnect.attach(search, doBox); };
      document.head.appendChild(sc);
    }
    search.addEventListener("focus", loadQuick);
    function visibleLinks() { return Array.prototype.filter.call(links, function (l) { return !l.hidden; }); }
    sw.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var vis = visibleLinks(); if (!vis.length) return;
      e.preventDefault();
      var i = vis.indexOf(document.activeElement);
      var cols = Math.max(1, Math.round(sw.querySelector(".tv-switcher__grid").clientWidth / (vis[0].offsetWidth || 1)));
      if (i < 0) { (e.key === "ArrowDown" ? vis[0] : vis[vis.length - 1]).focus(); return; }
      var j = e.key === "ArrowDown" ? i + cols : i - cols;
      if (j < 0) { search.focus(); return; }
      vis[Math.min(vis.length - 1, j)].focus();
    });
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        if (e.defaultPrevented || (quick && quick.run && quick.run())) return;
        for (var i = 0; i < links.length; i++) {
          if (!links[i].hidden) {
            location.href = links[i].href;
            return;
          }
        }
        var hit = stuffBox.querySelector("a");
        if (hit) location.href = hit.href;
      }
    });
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      open(sw.hidden);
    });
    document.addEventListener("click", function (e) {
      if (!sw.hidden && !sw.contains(e.target)) open(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sw.hidden) {
        open(false);
        btn.focus();
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        open(sw.hidden);
      }
    });
    bar.querySelector('[data-tv="theme"]').addEventListener("click", toggleTheme);
    bar.querySelector('[data-tv="account"]').addEventListener("click", function () { openAccount(); });
    showMe(bar);
    ["tropverse:sync", "tropverse:synced", "tropverse:profile"].forEach(function (t) { document.addEventListener(t, function () { showMe(bar); }); });
    window.addEventListener("storage", function (e) { if (e.key === KEY_PROFILE || e.key === "tropverse.auth") showMe(bar); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) showMe(bar); });
    followScroll(bar);
    return bar;
  }

  /* the bar gets a little lower and less see-through once you scroll, and the logo's ring tilts along */
  function followScroll(bar) {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, due = false;
    function step() {
      due = false;
      var y = Math.max(0, window.scrollY);
      bar.classList.toggle("is-scrolled", y > 8);
      if (!calm) bar.style.setProperty("--tv-tilt", (-22 + 16 * Math.sin(y / 320)).toFixed(1) + "deg");
    }
    window.addEventListener("scroll", function () { if (!due) { due = true; requestAnimationFrame(step); } }, { passive: true });
    step();
  }

  /* ---- you: name, picture and colour (synced by assets/cloud.js, changed in assets/account.js) ---- */
  var KEY_PROFILE = "tropverse.profile";
  function getProfile() {
    var p = read(KEY_PROFILE, null) || {}, a = read("tropverse.auth", null) || {};
    var str = function (x, n) { return typeof x === "string" ? x.trim().slice(0, n) : ""; };
    return {
      name: str(p.name, 40), email: str(a.email, 200),
      color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : "#ff8a5c",
      look: p.look === "photo" || p.look === "emoji" ? p.look : "letter",
      emoji: str(p.emoji, 16),
      photo: typeof p.photo === "string" && p.photo.length < 200000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo) ? p.photo : ""
    };
  }
  function avatar() {
    var p = getProfile(), letter = Array.from(p.name || p.email || "?")[0].toUpperCase();
    var inside = p.look === "photo" && p.photo ? '<img src="' + p.photo + '" alt="">' : p.look === "emoji" && p.emoji ? "<i>" + esc(p.emoji) + "</i>" : "<b>" + esc(letter) + "</b>";
    return '<span class="tv-avatar" style="--c:' + p.color + '" aria-hidden="true">' + inside + "</span>";
  }
  function showMe(bar) {
    var b = bar.querySelector('[data-tv="account"]'), on = signedIn(), p = getProfile();
    var err = on && window.TropCloud && window.TropCloud.status().error;
    var html = on ? avatar() + (err ? '<span class="tv-bar__dot"></span>' : "") : "Sign in";
    if (b._html !== html) { b._html = html; b.innerHTML = html; }
    b.classList.toggle("is-in", on);
    if (on) b.setAttribute("aria-label", "Your account" + (p.name ? ", " + p.name : "") + (err ? ". " + err : "")); else b.removeAttribute("aria-label");
    b.title = on ? err || "Your account" : "Sign in or create an account";
  }
  function loadScript(file, ready) {
    return new Promise(function (ok, no) {
      if (ready()) { ok(); return; }
      var sc = document.createElement("script"); sc.src = base + "assets/" + file;
      sc.onload = function () { ready() ? ok() : no(); }; sc.onerror = function () { sc.remove(); no(); };
      document.head.appendChild(sc);
    });
  }
  function openAccount(view) {
    return loadScript("cloud.js", function () { return !!window.TropCloud; })
      .then(function () { return loadScript("account.js", function () { return !!window.TropAccount; }); })
      .then(function () { window.TropAccount.open(view); }, function () { toast("Couldn't open your account. Check your connection and try again."); });
  }

  function signedIn() { try { return !!localStorage.getItem("tropverse.auth"); } catch (e) { return false; } }
  function buildFooter() {
    var hub = SITES[0];
    var foot = document.createElement("div");
    foot.className = "tv-foot";
    foot.setAttribute("role", "contentinfo");
    foot.setAttribute("data-tropverse", "footer");
    foot.innerHTML =
      '<div class="tv-foot__inner">' +
      "<span>© " + new Date().getFullYear() + " TropVerse · Made by Trop · " + (signedIn() ? "Your data syncs with your account." : "Your data stays in this browser.") + "</span>" +
      '<span class="tv-foot__links"><a href="' + siteUrl(hub) + '">Home</a><a href="' + siteUrl(hub) + '#backup">Back up your data</a>' +
      '<a href="' + siteUrl(hub) + '#sites">All sites</a></span></div>';
    return foot;
  }

  /* ==== CONNECT: tools send things to each other ====
     A tool calls TV.send(target, {kind, title, text, items}) and the target tool opens and picks it up with
     TV.receive(siteId, handler). Messages wait in localStorage ("tropverse.inbox") until the target opens. */
  var KINDS = {
    text: ["tropnotes", "tropcards", "tropshop", "troptext", "tropqr"],
    items: ["tropshop", "tropnotes", "tropcards"],
    link: ["tropqr", "tropnotes"],
    event: ["tropnotes"],
  };
  var TARGET_LABEL = {
    tropnotes: "Save as a note", tropcards: "Make flashcards", tropshop: "Add to shopping list",
    troptext: "Count and clean the text", tropqr: "Turn into a QR code",
  };
  var TARGET_HINT = { tropcards: "one card per line: front - back", tropshop: "one item per line" };
  var INBOX = "tropverse.inbox";
  function readInbox() { try { var a = JSON.parse(localStorage.getItem(INBOX) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function send(target, payload, opts) {
    opts = opts || {};
    var site = find(target);
    if (!site) return false;
    var msg = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), to: target, from: siteId || "trophub", t: Date.now() };
    ["kind", "title", "text", "items", "url", "data"].forEach(function (k) { if (payload[k] !== undefined) msg[k] = payload[k]; });
    var box = readInbox().filter(function (m) { return Date.now() - m.t < 7 * 864e5; });
    box.push(msg);
    try { localStorage.setItem(INBOX, JSON.stringify(box)); } catch (e) { toast("Couldn't send: storage is full"); return false; }
    if (opts.stay) return msg.id;
    log(siteId || "trophub", "Sent to " + site.name, payload.title || "");
    location.href = siteUrl(site);
    return true;
  }
  /* A handler may return nothing (fine), false or {ok:false, info} (didn't work), or a string / {info} that says what it did.
     Inside a hidden frame (assets/connect.js) the outcome is told to the page that framed it. */
  function receive(target, handler) {
    var box = readInbox(), mine = box.filter(function (m) { return m.to === target; });
    if (!mine.length) return 0;
    try { localStorage.setItem(INBOX, JSON.stringify(box.filter(function (m) { return m.to !== target; }))); } catch (e) {}
    var n = 0, results = [];
    mine.forEach(function (m) {
      var r;
      try { r = handler(m); } catch (e) { console.error(e); r = { ok: false, info: "Something went wrong there." }; }
      var ok = r !== false && !(r && r.ok === false);
      if (ok) n++;
      results.push({ id: m.id, ok: ok, info: typeof r === "string" ? r : (r && r.info) || "" });
    });
    if (framed) {
      if (n) markChanged(target);
      try { window.parent.postMessage({ tropverse: "received", to: target, results: results }, location.origin); } catch (e) {}
      return n;
    }
    var bad = results.filter(function (r) { return !r.ok && r.info; })[0];
    if (n) {
      var from = find(mine[0].from);
      toast((n === 1 ? (results[0].info || (mine[0].title ? "“" + mine[0].title + "”" : "1 item")) : n + " things") + (n === 1 && results[0].info ? "" : " received" + (from && from.id !== "trophub" ? " from " + from.name : "")), 3500);
    } else if (bad) toast(bad.info, 4500);
    return n;
  }
  /* A tool that is open in another tab holds its data in memory. When something else changes that data, reload it,
     and don't let the old copy save over the new one on the way out. */
  var CHANGED = "tropverse.changed", bornAt = Date.now(), frozen = false;
  // from here on this page saves nothing more: it is about to reload with newer data
  function freeze() {
    if (frozen) return; frozen = true;
    try { var set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this !== localStorage) set.call(this, k, v); }; } catch (e) {}
  }
  function markChanged(id) {
    var c = {}; try { c = JSON.parse(localStorage.getItem(CHANGED) || "{}") || {}; } catch (e) {}
    c[id] = Date.now();
    try { localStorage.setItem(CHANGED, JSON.stringify(c)); } catch (e) {}
  }
  function reloadIfChanged() {
    if (framed || frozen || !siteId || siteId === "trophub") return;
    var c = {}; try { c = JSON.parse(localStorage.getItem(CHANGED) || "{}") || {}; } catch (e) {}
    if (c[siteId] > bornAt) { freeze(); location.reload(); }
  }
  window.addEventListener("storage", function (e) { if (e.key === CHANGED) reloadIfChanged(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) reloadIfChanged(); });
  var openMenu = null;
  function closeSendMenu() { if (openMenu) { openMenu.remove(); openMenu = null; } }
  function sendMenu(anchor, getPayload, kinds) {
    if (openMenu && openMenu._anchor === anchor) { closeSendMenu(); return; }
    closeSendMenu();
    kinds = kinds || ["text"];
    var ids = [];
    kinds.forEach(function (k) { (KINDS[k] || []).forEach(function (id) { if (ids.indexOf(id) < 0 && id !== siteId && find(id)) ids.push(id); }); });
    var m = document.createElement("div");
    m.className = "tv-sendmenu"; m.setAttribute("role", "menu"); m._anchor = anchor;
    m.innerHTML = '<div class="tv-sendmenu__head">Send to another tool</div>' + ids.map(function (id) {
      var s2 = find(id);
      return '<button type="button" role="menuitem" data-send="' + id + '"><span class="tv-switcher__dot" style="background:' + s2.color + '">' + glyph(s2) + '</span><span><b>' + esc(s2.name) + "</b><small>" + esc(TARGET_LABEL[id] || s2.desc) + (TARGET_HINT[id] ? " · " + TARGET_HINT[id] : "") + "</small></span></button>";
    }).join("");
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect();
    var top = r.bottom + 6 + window.scrollY, left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - m.offsetWidth - 8);
    if (r.bottom + m.offsetHeight + 12 > window.innerHeight && r.top > m.offsetHeight + 12) top = r.top + window.scrollY - m.offsetHeight - 6;
    m.style.top = top + "px"; m.style.left = Math.max(8, left) + "px";
    openMenu = m;
    var first = m.querySelector("button"); if (first) first.focus();
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-send]"); if (!b) return;
      var payload = getPayload(b.getAttribute("data-send"));
      closeSendMenu();
      if (!payload || (!payload.text && !(payload.items && payload.items.length) && !payload.url)) { toast("Nothing to send yet"); return; }
      send(b.getAttribute("data-send"), payload);
    });
    m.addEventListener("keydown", function (e) {
      var bs = Array.prototype.slice.call(m.querySelectorAll("button")), i = bs.indexOf(document.activeElement);
      if (e.key === "Escape") { closeSendMenu(); anchor.focus(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
    });
  }
  document.addEventListener("click", function (e) { if (openMenu && !openMenu.contains(e.target) && e.target !== openMenu._anchor && !(openMenu._anchor && openMenu._anchor.contains(e.target))) closeSendMenu(); });
  /* find things you made in any tool (for Ctrl K) */
  function jload(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function searchStuff(q) {
    var out = [], has = function (t) { return String(t || "").toLowerCase().indexOf(q) !== -1; };
    var notes = jload("tropnotes.v1");
    if (notes && notes.notes) notes.notes.forEach(function (n) {
      if (!has(n.text)) return;
      var title = (String(n.text).split("\n").find(function (l) { return l.trim(); }) || "Untitled").replace(/^#+\s*/, "").slice(0, 60);
      var i = String(n.text).toLowerCase().indexOf(q), snip = String(n.text).slice(Math.max(0, i - 20), i + 40).replace(/\s+/g, " ");
      out.push({ site: "tropnotes", title: title, sub: "…" + snip + "…", hash: "#note=" + n.id, rank: has(title) ? 0 : 1 });
    });
    var shop = jload("tropshop.v1");
    if (shop && shop.lists) shop.lists.forEach(function (l) { (l.items || []).forEach(function (it) { if (has(it.name)) out.push({ site: "tropshop", title: it.name, sub: l.name + (it.done ? " · in basket" : ""), rank: 2 }); }); });
    var cards = jload("tropcards.v1");
    if (cards && cards.decks) cards.decks.forEach(function (d) {
      if (has(d.name)) out.push({ site: "tropcards", title: d.name, sub: (d.cards || []).length + " cards", hash: "#/deck/" + d.id, rank: 1 });
      var c = (d.cards || []).find(function (c2) { return has(c2.f) || has(c2.b); });
      if (c && !has(d.name)) out.push({ site: "tropcards", title: c.f + " → " + c.b, sub: d.name, hash: "#/deck/" + d.id, rank: 2 });
    });
    var save = jload("tropsave.v1");
    if (save && save.goals) save.goals.forEach(function (g) { if (has(g.name)) out.push({ site: "tropsave", title: g.name, sub: "savings goal", rank: 1 }); });
    var chef = jload("tropchef.v1");
    if (chef && chef.recipes) chef.recipes.forEach(function (r) { if (has(r.name) || has(r.text)) out.push({ site: "tropchef", title: r.name || "Recipe", sub: "saved recipe", rank: has(r.name) ? 1 : 2 }); });
    var bud = jload("tropbudget.v1");
    if (bud && bud.tx) bud.tx.filter(function (t) { return has(t.note); }).slice(-4).forEach(function (t) { out.push({ site: "tropbudget", title: t.note, sub: t.date + " · " + (t.kind === "in" ? "+" : "−") + t.amount, rank: 3 }); });
    return out.sort(function (a, b) { return a.rank - b.rank; }).slice(0, 8);
  }

  /* ---- offline app (service worker), install prompt, connection badge ---- */
  var installEvent = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installEvent = e;
    document.dispatchEvent(new CustomEvent("tropverse:installable"));
  });
  function registerSW() {
    if (framed || !("serviceWorker" in navigator)) return;
    if (!(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) return;
    try {
      navigator.serviceWorker.register(base + "sw.js", { scope: base }).catch(function () {});
    } catch (e) {}
  }
  function offlineBadge() {
    var b = document.querySelector(".tv-offline");
    if (navigator.onLine) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement("div");
      b.className = "tv-offline";
      b.setAttribute("role", "status");
      b.textContent = "Offline · your tools still work";
      document.body.appendChild(b);
    }
  }
  window.addEventListener("online", offlineBadge);
  window.addEventListener("offline", offlineBadge);

  /* ---- backup and restore of everything TropVerse keeps in this browser ---- */
  var SKIP_KEYS = /^(firebase|__|_grecaptcha|debug$|tropverse\.(sync|changed|profile|device|xpday)$)|token|auth/i;
  function exportAll() {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (!k || SKIP_KEYS.test(k)) continue;
      data[k] = localStorage.getItem(k);
    }
    return { app: "TropVerse", version: 1, date: new Date().toISOString(), count: Object.keys(data).length, data: data };
  }
  function importAll(obj, mode) {
    if (!obj || obj.app !== "TropVerse" || typeof obj.data !== "object") throw new Error("not a TropVerse backup");
    var n = 0;
    if (mode === "replace") {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && !SKIP_KEYS.test(k)) keys.push(k); }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    }
    Object.keys(obj.data).forEach(function (k) {
      if (SKIP_KEYS.test(k) || typeof obj.data[k] !== "string") return;
      try { localStorage.setItem(k, obj.data[k]); n++; } catch (e) {}
    });
    return n;
  }
  function storageUsed() {
    var bytes = 0;
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); bytes += (k.length + (localStorage.getItem(k) || "").length) * 2; }
    return bytes;
  }

  /* ---- a small bar at the bottom: "newer data", "newer version" ---- */
  var bars = {};
  function updateBar(text, label, run) {
    var id = text === null ? label : label === "Update" ? "data" : "app", b = bars[id];
    if (text === null) { if (b) { b.remove(); delete bars[id]; } return; }
    if (b) return;
    b = bars[id] = document.createElement("div");
    b.className = "tv-update"; b.setAttribute("role", "status");
    b.innerHTML = "<span>" + esc(text) + '</span><button type="button" class="tv-btn tv-btn--sm tv-btn--primary">' + esc(label) + "</button>";
    b.querySelector("button").addEventListener("click", function () { b.remove(); delete bars[id]; run(); });
    document.body.appendChild(b);
  }
  /* ---- charts that stretch to the width of the page (data-chart): keep their text at its normal shape and size ---- */
  function fitText(svg) {
    var b = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
    if (!b || !b.width || !r.width) return;
    var sx = b.width / r.width, sy = b.height / r.height;
    svg.querySelectorAll("text").forEach(function (t) {
      var x = +t.getAttribute("x") || 0, y = +t.getAttribute("y") || 0;
      t.setAttribute("transform", "translate(" + x + " " + y + ") scale(" + sx + " " + sy + ") translate(" + -x + " " + -y + ")");
    });
  }
  function watchCharts() {
    if (!window.ResizeObserver) return;
    var seen = new WeakSet(), ro = new ResizeObserver(function (l) { l.forEach(function (e) { fitText(e.target); }); });
    var look = function () { document.querySelectorAll("svg[data-chart]").forEach(function (s) {
      if (seen.has(s)) return; seen.add(s); fitText(s); ro.observe(s);
      new MutationObserver(function () { fitText(s); }).observe(s, { childList: true });
    }); };
    look(); new MutationObserver(look).observe(document.body, { childList: true, subtree: true });
  }

  /* ---- an app that stayed open (iPhone home screen): look for a newer version when you come back ---- */
  function watchVersion() {
    if (framed || !("serviceWorker" in navigator)) return;
    var away = 0, asked = false;
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { away = Date.now(); return; }
      if (!away || Date.now() - away < 60000) return;
      navigator.serviceWorker.getRegistration().then(function (r) { if (r) { asked = true; return r.update(); } }).catch(function () {});
    });
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!asked) return; asked = false;
      var q = document.getElementById("q"), box = document.getElementById("do");
      if (siteId === "trophub" && q && !q.value && (!box || box.hidden) && !/^(input|textarea|select)$/i.test((document.activeElement || {}).tagName || "")) { location.reload(); return; }
      updateBar("A newer version of TropVerse is ready.", "Refresh", function () { location.reload(); });
    });
  }
  /* ---- sync between devices (assets/cloud.js), only once you've signed in ---- */
  function loadLevels() {
    if (framed || !siteId || !base) return;
    var sc = document.createElement("script"); sc.src = base + "assets/levels.js"; document.head.appendChild(sc);
  }
  function loadCloud() {
    if (framed || !siteId || !base) return;
    if (!signedIn()) return;
    loadScript("cloud.js", function () { return !!window.TropCloud; }).catch(function () {});
  }

  function mount() {
    registerSW();
    watchVersion();
    watchCharts();
    loadCloud();
    loadLevels();
    offlineBadge();
    if (!framed) lateToast();
    if (framed) { root.classList.add("tv-framed"); return; }

    // A page without data-site gets no shared chrome.
    var isHub = !siteId;
    if (!isHub && opt("bar") !== "off" && !document.querySelector('[data-tropverse="bar"]')) {
      document.body.insertBefore(buildBar(), document.body.firstChild);
      root.classList.add("tv-has-bar");
    }
    if (!isHub && opt("footer") !== "off" && !document.querySelector('[data-tropverse="footer"]')) {
      document.body.appendChild(buildFooter());
    }
    var main = document.querySelector("main");
    if (main && !document.querySelector(".tv-skip, .skip-link")) {
      if (!main.id) main.id = "main";
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      var skip = document.createElement("a");
      skip.className = "tv-skip";
      skip.href = "#" + main.id;
      skip.textContent = "Skip to content";
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }

  // a message that has to survive a reload ("Signed in")
  function lateToast() { try { var m = sessionStorage.getItem("tropverse.toast"); if (m) { sessionStorage.removeItem("tropverse.toast"); toast(m); } } catch (e) {} }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  if (siteId && siteId !== "trophub" && opt("log") !== "off" && !framed) log(siteId, "Visited", "");

  /* ---- Public API ----------------------------------------------------- */
  window.TropVerse = {
    sites: SITES,
    categories: CATEGORIES,
    site: mine,
    find: find,
    glyph: glyph,
    send: send,
    receive: receive,
    markChanged: markChanged,
    freeze: freeze,
    isFrozen: function () { return frozen; },
    signedIn: signedIn,
    profile: getProfile,
    avatar: avatar,
    openAccount: openAccount,
    updateBar: updateBar,
    base: base,
    sendMenu: sendMenu,
    searchStuff: searchStuff,
    exportAll: exportAll,
    importAll: importAll,
    storageUsed: storageUsed,
    canInstall: function () { return !!installEvent; },
    install: function () {
      if (!installEvent) return Promise.resolve(false);
      var ev = installEvent; installEvent = null;
      ev.prompt();
      return ev.userChoice.then(function (c) { return c && c.outcome === "accepted"; });
    },
    url: function (id) {
      var s = find(id);
      return s ? siteUrl(s) + (MOVED.hasOwnProperty(id) ? MOVED[id][1] : "") : null;
    },
    log: log,
    award: award,
    getXp: getXp,
    today: today,
    getActivity: getActivity,
    clearActivity: clearActivity,
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    toast: toast,
    esc: esc,
    // Small storage helpers for the TropVerse tools: TropVerse.load("tropsubs.v1", {...})
    getFavs: getFavs,
    setFavs: setFavs,
    toggleFav: toggleFav,
    getCollections: getCollections,
    saveCollections: saveCollections,
    load: read,
    save: write,
    // Download a text or Blob as a file
    download: function (name, data, type) {
      var blob = data instanceof Blob ? data : new Blob([data], { type: type || "text/plain" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
      }, 4000);
    }
  };
})();
