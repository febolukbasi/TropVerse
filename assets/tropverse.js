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
  var CATEGORIES = ["Learn", "Skills", "Maths", "Organise", "Money", "Health", "Travel", "Design", "Files & text", "Everyday", "Play"];
  var SITES = [
    { id: "trophub", name: "TropVerse", path: "", icon: "TV", color: "#c9d3cf", cat: "", desc: "Home of every Trop site" },

    { id: "tropyglot", name: "Tropyglot", path: "Tropyglot", icon: "Ty", color: "#86cf6e", cat: "Learn", desc: "Learn languages from YouTube videos" },
    { id: "tropcode", name: "TropCode", path: "TropCode", icon: "</>", color: "#5bb5a2", cat: "Learn", desc: "Learn to code with tiny games" },
    { id: "tropcards", name: "TropCards", path: "TropCards", icon: "Fc", color: "#b8a4ff", cat: "Learn", desc: "Flashcards for any language or topic" },

    { id: "trally", name: "Trally", path: "Trally", icon: "Tl", color: "#e5c55a", cat: "Money", desc: "Price lists you can export as PDF" },
    { id: "tropsplit", name: "TropSplit", path: "TropSplit", icon: "Sp", color: "#5cc0e0", cat: "Money", desc: "Split group costs, settle up fast" },
    { id: "tropsubs", name: "TropSubs", path: "TropSubs", icon: "Su", color: "#79d8a8", cat: "Money", desc: "Track subscriptions and renewals" },
    { id: "tropsave", name: "TropSave", path: "TropSave", icon: "Sv", color: "#b6da6c", cat: "Money", desc: "Savings goals with a weekly plan" },

    { id: "traveltropia", name: "TravelTropia", path: "TravelTropia", icon: "Tv", color: "#f0a060", cat: "Travel", desc: "Plan trips with budget and itinerary" },
    { id: "troppack", name: "TropPack", path: "TropPack", icon: "Pk", color: "#d8d579", cat: "Travel", desc: "Packing lists that write themselves" },
    { id: "tropzone", name: "TropZone", path: "TropZone", icon: "Tz", color: "#6ad1dc", cat: "Travel", desc: "Time zones and meeting planner" },

    { id: "troppalette", name: "TropPalette", path: "TropPalette", icon: "Pa", color: "#c194f0", cat: "Design", desc: "Palettes, image colours, contrast" },
    { id: "tralue", name: "Tralue", path: "Tralue", icon: "px", color: "#959cf6", cat: "Design", desc: "Convert px, em, rem, vw and more" },
    { id: "troppix", name: "TropPix", path: "TropPix", icon: "Im", color: "#e694e6", cat: "Design", desc: "Resize, crop and compress images" },
    { id: "tropqr", name: "TropQR", path: "TropQR", icon: "QR", color: "#97adf7", cat: "Design", desc: "QR codes for links, Wi-Fi and contacts" },

    { id: "filetrop", name: "FileTrop", path: "FileTrop", icon: "Fi", color: "#6fa3f2", cat: "Files & text", desc: "Convert audio, video and images" },
    { id: "troppdf", name: "TropPDF", path: "TropPDF", icon: "PD", color: "#ed7a6e", cat: "Files & text", desc: "Merge, split and make PDFs" },
    { id: "troptext", name: "TropText", path: "TropText", icon: "Tx", color: "#a6bbc9", cat: "Files & text", desc: "Count, clean, convert and compare text" },

    { id: "tropfit", name: "TropFit", path: "TropFit", icon: "Ft", color: "#f2879b", cat: "Everyday", desc: "Outfits from your own closet" },
    { id: "tropfocus", name: "TropFocus", path: "TropFocus", icon: "Fo", color: "#f089c0", cat: "Everyday", desc: "Focus timer, tasks and streaks" },
    { id: "tropchef", name: "TropChef", path: "TropChef", icon: "Ch", color: "#efbf6c", cat: "Everyday", desc: "Scale recipes, convert units, shop" },

    { id: "tropgrade", name: "TropGrade", path: "TropGrade", icon: "Gr", color: "#ffb38a", cat: "Learn", desc: "Grade averages and what you need", isNew: true },
    { id: "troptones", name: "TropTones", path: "TropTones", icon: "Tn", color: "#ff6f91", cat: "Learn", desc: "Hear and learn the Mandarin tones", isNew: true },
    { id: "tropexam", name: "TropExam", path: "TropExam", icon: "Ex", color: "#ffcf70", cat: "Learn", desc: "Exam dates and a study plan", isNew: true },
    { id: "tropbooks", name: "TropBooks", path: "TropBooks", icon: "Bk", color: "#e0a878", cat: "Learn", desc: "Reading list and yearly goal", isNew: true },
    { id: "troptype", name: "TropType", path: "TropType", icon: "Kb", color: "#64d2ff", cat: "Skills", desc: "Typing speed test and practice", isNew: true },
    { id: "tropmath", name: "TropMath", path: "TropMath", icon: "Mx", color: "#ff9f9f", cat: "Skills", desc: "Mental maths trainer", isNew: true },
    { id: "tropgeo", name: "TropGeo", path: "TropGeo", icon: "Geo", color: "#5fd3a5", cat: "Skills", desc: "Get better at GeoGuessr", isNew: true },
    { id: "tropchess", name: "TropChess", path: "TropChess", icon: "Cs", color: "#d9c7a0", cat: "Skills", desc: "Get better at chess", isNew: true },
    { id: "tropread", name: "TropRead", path: "TropRead", icon: "Sr", color: "#7ab8ff", cat: "Skills", desc: "Speed reading trainer", isNew: true },
    { id: "tropmemo", name: "TropMemo", path: "TropMemo", icon: "Me", color: "#c3a6ff", cat: "Skills", desc: "Memory training games", isNew: true },
    { id: "trophabit", name: "TropHabit", path: "TropHabit", icon: "Hb", color: "#ff8f70", cat: "Organise", desc: "Habits, streaks and a heatmap", isNew: true },
    { id: "troptodo", name: "TropTodo", path: "TropTodo", icon: "Td", color: "#8fb4ff", cat: "Organise", desc: "To-dos with dates and priorities", isNew: true },
    { id: "tropnotes", name: "TropNotes", path: "TropNotes", icon: "Nt", color: "#ffd479", cat: "Organise", desc: "Quick notes with Markdown", isNew: true },
    { id: "tropcount", name: "TropCount", path: "TropCount", icon: "Cd", color: "#ff7eb6", cat: "Organise", desc: "Countdowns, birthdays and date maths", isNew: true },
    { id: "tropshop", name: "TropShop", path: "TropShop", icon: "Sh", color: "#9be36b", cat: "Organise", desc: "Grocery lists sorted by aisle", isNew: true },
    { id: "tropsnip", name: "TropSnip", path: "TropSnip", icon: "Sn", color: "#c8d68a", cat: "Organise", desc: "Text snippets ready to copy", isNew: true },
    { id: "tropbudget", name: "TropBudget", path: "TropBudget", icon: "Bg", color: "#6fdc9c", cat: "Money", desc: "Monthly budget and spending", isNew: true },
    { id: "troploan", name: "TropLoan", path: "TropLoan", icon: "Ln", color: "#9fe07a", cat: "Money", desc: "Loans, interest and percentages", isNew: true },
    { id: "tropprice", name: "TropPrice", path: "TropPrice", icon: "%", color: "#7fdc8a", cat: "Money", desc: "Unit prices, discounts, VAT and tips", isNew: true },
    { id: "tropsleep", name: "TropSleep", path: "TropSleep", icon: "Zz", color: "#8e9cff", cat: "Health", desc: "Best times to sleep and wake", isNew: true },
    { id: "tropbreathe", name: "TropBreathe", path: "TropBreathe", icon: "Br", color: "#7fe3d0", cat: "Health", desc: "Guided breathing to calm down", isNew: true },
    { id: "tropjournal", name: "TropJournal", path: "TropJournal", icon: "Jr", color: "#f7a8c8", cat: "Health", desc: "A daily journal with moods", isNew: true },
    { id: "tropgym", name: "TropGym", path: "TropGym", icon: "Gy", color: "#ff8a5c", cat: "Health", desc: "Workout log and personal records", isNew: true },
    { id: "tropunits", name: "TropUnits", path: "TropUnits", icon: "Un", color: "#b0c7d6", cat: "Everyday", desc: "Convert any unit", isNew: true },
    { id: "troppass", name: "TropPass", path: "TropPass", icon: "Pw", color: "#e8e070", cat: "Everyday", desc: "Strong passwords and passphrases", isNew: true },
    { id: "troppick", name: "TropPick", path: "TropPick", icon: "Rd", color: "#ffc35c", cat: "Everyday", desc: "Coin, dice, wheel and team maker", isNew: true },
    { id: "troptimer", name: "TropTimer", path: "TropTimer", icon: "Ti", color: "#5fd0e0", cat: "Everyday", desc: "Stopwatch, timers and intervals", isNew: true },
    { id: "tropcalc", name: "TropCalc", path: "TropCalc", icon: "Ca", color: "#a9b8ff", cat: "Everyday", desc: "Calculator with history", isNew: true },
    { id: "tropdecide", name: "TropDecide", path: "TropDecide", icon: "Dc", color: "#f59ad1", cat: "Everyday", desc: "Weigh options and decide", isNew: true },
    { id: "tropdev", name: "TropDev", path: "TropDev", icon: "{}", color: "#8fd3c0", cat: "Files & text", desc: "JSON, regex, Base64 and more", isNew: true },
    { id: "tropkana", name: "TropKana", path: "TropKana", icon: "あ", color: "#ff9eb8", cat: "Learn", desc: "Learn hiragana and katakana", isNew: true },
    { id: "tropradicals", name: "TropRadicals", path: "TropRadicals", icon: "部", color: "#e88f6a", cat: "Learn", desc: "Chinese character building blocks", isNew: true },
    { id: "tropverbs", name: "TropVerbs", path: "TropVerbs", icon: "Vb", color: "#7cc4ff", cat: "Learn", desc: "English irregular verbs", isNew: true },
    { id: "tropcapitals", name: "TropCapitals", path: "TropCapitals", icon: "Cp", color: "#5dd39e", cat: "Learn", desc: "Countries and capitals quiz", isNew: true },
    { id: "tropperiodic", name: "TropPeriodic", path: "TropPeriodic", icon: "Pt", color: "#a2d96b", cat: "Learn", desc: "Periodic table and molar mass", isNew: true },
    { id: "tropspell", name: "TropSpell", path: "TropSpell", icon: "Sp", color: "#f5b971", cat: "Learn", desc: "Dictation and spelling practice", isNew: true },
    { id: "tropphrase", name: "TropPhrase", path: "TropPhrase", icon: "Ph", color: "#6ec9c4", cat: "Travel", desc: "Travel phrases that speak", isNew: true },
    { id: "tropcite", name: "TropCite", path: "TropCite", icon: "“”", color: "#c9b6f2", cat: "Learn", desc: "APA and MLA citations", isNew: true },
    { id: "tropmorse", name: "TropMorse", path: "TropMorse", icon: "·−", color: "#b5c96a", cat: "Skills", desc: "Morse code translator and trainer", isNew: true },
    { id: "tropkeys", name: "TropKeys", path: "TropKeys", icon: "♪", color: "#ff8fa3", cat: "Skills", desc: "Piano, scales and chords", isNew: true },
    { id: "tropgraph", name: "TropGraph", path: "TropGraph", icon: "y=", color: "#7aa7ff", cat: "Maths", desc: "Plot functions and graphs", isNew: true },
    { id: "tropstats", name: "TropStats", path: "TropStats", icon: "σ", color: "#5fc7d9", cat: "Maths", desc: "Mean, median and more", isNew: true },
    { id: "tropfraction", name: "TropFraction", path: "TropFraction", icon: "½", color: "#f3a3c4", cat: "Maths", desc: "Fractions with steps", isNew: true },
    { id: "tropequation", name: "TropEquation", path: "TropEquation", icon: "x=", color: "#ffc06e", cat: "Maths", desc: "Solve equations step by step", isNew: true },
    { id: "tropgeometry", name: "TropGeometry", path: "TropGeometry", icon: "△", color: "#8ad48a", cat: "Maths", desc: "Area, volume and angles", isNew: true },
    { id: "tropnumbers", name: "TropNumbers", path: "TropNumbers", icon: "№", color: "#d0a8ff", cat: "Maths", desc: "Roman numerals, primes, words", isNew: true },
    { id: "tropbeat", name: "TropBeat", path: "TropBeat", icon: "Bt", color: "#d98cff", cat: "Skills", desc: "Metronome and tuner", isNew: true },
    { id: "tropreact", name: "TropReact", path: "TropReact", icon: "⚡", color: "#ffd45c", cat: "Play", desc: "Reaction time and aim trainer", isNew: true },
    { id: "tropfx", name: "TropFX", path: "TropFX", icon: "€$", color: "#7ee0a8", cat: "Money", desc: "Currency converter with live rates", isNew: true },
    { id: "tropdebt", name: "TropDebt", path: "TropDebt", icon: "Db", color: "#ff9f80", cat: "Money", desc: "Plan to pay off debt", isNew: true }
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
  function siteUrl(s) {
    return base + (s.path ? s.path + "/" : "");
  }
  function find(id) {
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
  function getFavs() {
    var f = read(KEY_FAVS, []);
    return Array.isArray(f) ? f.filter(function (id) { return typeof id === "string" && find(id); }) : [];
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
      return { id: String(x.id), name: String(x.name).slice(0, 40), emoji: String(x.emoji || "📁").slice(0, 4), sites: x.sites.filter(function (id) { return typeof id === "string" && find(id); }) };
    });
  }
  function saveCollections(list) { write(KEY_COLS, list); }
  function write(key, value) {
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
      var svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="' + mine.color +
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
    return Array.isArray(items) ? items : [];
  }
  function log(site, action, detail) {
    if (!site) return;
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
  var ICON_MARK =
    '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1 2.5h10M6 2.5V11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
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
    var ordered = SITES.slice(1).sort(function (a, b) {
      var fa = favs.indexOf(a.id), fb = favs.indexOf(b.id);
      if (fa < 0 && fb < 0) return 0;
      if (fa < 0) return 1;
      if (fb < 0) return -1;
      return fa - fb;
    });
    var items = ordered
      .map(function (s) {
        return (
          '<a class="tv-switcher__item" href="' + siteUrl(s) + '" data-q="' + esc((s.name + " " + s.desc + " " + s.cat).toLowerCase()) + '"' +
          (mine && s.id === mine.id ? ' aria-current="page"' : "") + ">" +
          '<span class="tv-switcher__icon" aria-hidden="true" style="--c:' + esc(s.color) + '">' + esc(s.icon) + "</span>" +
          '<span class="tv-switcher__text"><span class="tv-switcher__name">' + esc(s.name) + (favs.indexOf(s.id) >= 0 ? ' <span class="tv-switcher__fav" title="Favourite">★</span>' : "") +
          '</span><span class="tv-switcher__desc">' + esc(s.desc) + "</span></span></a>"
        );
      })
      .join("");

    bar.innerHTML =
      '<div class="tv-bar__inner">' +
      '<div class="tv-bar__brand">' +
      '<a class="tv-bar__home" href="' + siteUrl(hub) + '" aria-label="TropVerse home">' +
      '<span class="tv-bar__mark" aria-hidden="true">' + ICON_MARK + "</span>" +
      "<span>TropVerse</span></a>" +
      (mine && mine.id !== "trophub"
        ? '<span class="tv-bar__sep" aria-hidden="true">/</span><a class="tv-bar__site" href="' + siteUrl(mine) + '">' + esc(mine.name) + "</a>"
        : "") +
      "</div>" +
      '<div class="tv-bar__actions">' +
      '<button class="tv-bar__btn" type="button" data-tv="switch" aria-haspopup="true" aria-expanded="false" aria-controls="tv-switcher" title="All sites (Ctrl K)">' +
      ICON_GRID + '<span class="tv-bar__label">Sites</span></button>' +
      '<button class="tv-bar__btn tv-bar__btn--icon" type="button" data-tv="theme" aria-label="Switch light or dark theme" title="Light or dark">' +
      ICON_SUN + ICON_MOON + "</button>" +
      "</div>" +
      '<div class="tv-switcher" id="tv-switcher" role="dialog" aria-label="All TropVerse sites" hidden>' +
      '<input class="tv-switcher__search" type="search" placeholder="Search ' + (SITES.length - 1) + ' sites…" aria-label="Search sites" autocomplete="off">' +
      '<nav class="tv-switcher__grid">' + items + '<p class="tv-switcher__none" hidden>No site matches.</p></nav>' +
      '<div class="tv-switcher__foot"><span><span class="tv-kbd">Ctrl</span> <span class="tv-kbd">K</span> opens this anywhere</span><a href="' + siteUrl(hub) + '">TropVerse home →</a></div>' +
      "</div></div>";

    var sw = bar.querySelector(".tv-switcher");
    var btn = bar.querySelector('[data-tv="switch"]');
    var search = bar.querySelector(".tv-switcher__search");
    var none = bar.querySelector(".tv-switcher__none");
    var links = bar.querySelectorAll(".tv-switcher__item");

    function filter() {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      for (var i = 0; i < links.length; i++) {
        var hit = !q || links[i].getAttribute("data-q").indexOf(q) !== -1;
        links[i].hidden = !hit;
        if (hit) shown++;
      }
      none.hidden = shown > 0;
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
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        for (var i = 0; i < links.length; i++) {
          if (!links[i].hidden) {
            location.href = links[i].href;
            break;
          }
        }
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
    return bar;
  }

  function buildFooter() {
    var hub = SITES[0];
    var foot = document.createElement("div");
    foot.className = "tv-foot";
    foot.setAttribute("role", "contentinfo");
    foot.setAttribute("data-tropverse", "footer");
    foot.innerHTML =
      '<div class="tv-foot__inner">' +
      "<span>© " + new Date().getFullYear() + " TropVerse · Made by Trop · Your data stays in this browser.</span>" +
      '<span class="tv-foot__links"><a href="' + siteUrl(hub) + '">Home</a>' +
      '<a href="' + siteUrl(hub) + '#sites">All sites</a></span></div>';
    return foot;
  }

  function mount() {
    if (framed) return;
    // A page without data-site gets no shared chrome.
    var isHub = !siteId;
    if (!isHub && opt("bar") !== "off" && !document.querySelector('[data-tropverse="bar"]')) {
      document.body.insertBefore(buildBar(), document.body.firstChild);
    }
    if (!isHub && opt("footer") !== "off" && !document.querySelector('[data-tropverse="footer"]')) {
      document.body.appendChild(buildFooter());
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  if (siteId && siteId !== "trophub" && opt("log") !== "off" && !framed) log(siteId, "Visited", "");

  /* ---- Public API ----------------------------------------------------- */
  window.TropVerse = {
    sites: SITES,
    categories: CATEGORIES,
    site: mine,
    find: find,
    url: function (id) {
      var s = find(id);
      return s ? siteUrl(s) : null;
    },
    log: log,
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
