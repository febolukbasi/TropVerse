/* ==========================================================================
   TropVerse — shared runtime  (v4, one repo)
   --------------------------------------------------------------------------
   Every page in this repo loads it as the LAST line of <head>:

     <script src="../assets/tropverse.js" data-site="tropmoney"></script>

   Options (attributes on the script tag):
     data-site="tropmoney"   which site this is (an id from SITES below)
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

    { id: "tropmoney", name: "TropMoney", path: "TropMoney", icon: "€", color: "#6fdc9c", cat: "Money", desc: "Price lists, cost splitting, savings, budget and margins" },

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
    { id: "tropmeta", name: "TropMeta", path: "TropMeta", icon: "Mt", color: "#5fd3a5", cat: "Skills", desc: "Get better at chess and GeoGuessr" },
    { id: "tropnotes", name: "TropNotes", path: "TropNotes", icon: "Nt", color: "#ffd479", cat: "Organise", desc: "Quick notes with Markdown" },
    { id: "tropshop", name: "TropShop", path: "TropShop", icon: "Sh", color: "#9be36b", cat: "Organise", desc: "Grocery lists sorted by aisle" },
    { id: "tropgym", name: "TropGym", path: "TropGym", icon: "Gym", color: "#ff8a5c", cat: "Health", desc: "Gym programs, food plans and a workout log" },
    { id: "tropunits", name: "TropUnits", path: "TropUnits", icon: "Un", color: "#b0c7d6", cat: "Everyday", desc: "Convert any unit" },
    { id: "troppass", name: "TropPass", path: "TropPass", icon: "Pw", color: "#e8e070", cat: "Everyday", desc: "Strong passwords and passphrases" },
    { id: "troppick", name: "TropPick", path: "TropPick", icon: "Rd", color: "#ffc35c", cat: "Everyday", desc: "Coin, dice, wheel and team maker" },
    { id: "tropdev", name: "TropDev", path: "TropDev", icon: "{}", color: "#8fd3c0", cat: "Files & text", desc: "Toolbox for coders: tidy JSON, test regex, decode tokens" },
    { id: "tropmusic", name: "TropMusic", path: "TropMusic", icon: "♪", color: "#d98cff", cat: "Skills", desc: "Piano, beat maker, metronome, tuner and ear training" },
    { id: "tropbench", name: "TropBench", path: "TropBench", icon: "⚡", color: "#ffd45c", cat: "Play", desc: "Test your reaction time and memory" },
    { id: "tropdraw", name: "TropArt", path: "TropArt", icon: "Ar", color: "#7fd6a8", cat: "Design", desc: "Drawing board and pixel art animations" },
    { id: "troplibrary", name: "TropLibrary", path: "TropLibrary", icon: "Mg", color: "#e0b48a", cat: "Design", desc: "Read free comics and books, and make your own" },
    { id: "tropcss", name: "TropCSS", path: "TropCSS", icon: "CSS", color: "#8fc7ff", cat: "Design", desc: "Gradients, shadows and corners" },
    { id: "tropgames", name: "TropGames", path: "TropGames", icon: "Gm", color: "#ff7b6b", cat: "Play", desc: "Daily challenges, Sudoku, trivia, party games and more" },
    { id: "tropcreator", name: "TropCreator", path: "TropCreator", icon: "Cr", color: "#f77fd0", cat: "Skills", desc: "Video ideas for YouTubers and streamers" },
    { id: "tropsecret", name: "TropSecret", path: "TropSecret", icon: "Se", color: "#b5c26a", cat: "Skills", desc: "Spy school, secret messages, survival and detective cases" }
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
  var MOVED = { tropmanga: ["troplibrary", ""], tropgeo: ["tropmeta", "geo.html"], tropchess: ["tropmeta", "chess.html"], tropsudoku: ["tropgames", "sudoku/"], troptrivia: ["tropgames", "trivia/"], tropdaily: ["tropgames", "daily/"], trally: ["tropmoney", "tally/"], tropsplit: ["tropmoney", "split/"], tropsave: ["tropmoney", "save/"], tropbudget: ["tropmoney", "budget/"] };
  function siteUrl(s) {
    return base + (s.path ? s.path + "/" : "");
  }
  function pageUrl(id) {
    var s = find(id);
    return s ? siteUrl(s) + (MOVED.hasOwnProperty(id) ? MOVED[id][1] : "") : null;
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

  /* ---- Language ------------------------------------------------------- */
  // English is built in. Another language loads assets/i18n.js and its dictionary before the page is
  // drawn; anything without a translation stays English.
  var KEY_LANG = "tropverse.lang";
  var LANGS = [["en", "English"], ["nl", "Nederlands"], ["de", "Deutsch"], ["es", "Español"], ["tr", "Türkçe"], ["ru", "Русский"], ["zh", "中文"]];
  function knownLang(code) { return LANGS.some(function (l) { return l[0] === code; }); }
  var lang = read(KEY_LANG, "en");
  if (!knownLang(lang)) lang = "en";
  if (lang !== "en") {
    window.TropLang = lang;
    root.lang = lang === "zh" ? "zh-CN" : lang;
    var files = [base + "assets/i18n.js", base + "assets/i18n/" + lang + ".js"];
    if (opt("lessons")) files.push(base + "assets/i18n/" + opt("lessons") + "." + lang + ".js"); // long texts, only where they are shown
    if (document.readyState === "loading") // written here so it runs before the tool's own scripts
      document.write(files.map(function (f) { return '<script src="' + f.replace(/"/g, "&quot;") + '"><\/script>'; }).join(""));
    else files.forEach(function (f) { var sc = document.createElement("script"); sc.src = f; sc.async = false; document.head.appendChild(sc); });
  }
  function t(text) { return window.TropI18n ? window.TropI18n.t(text) : text; }
  function setLang(code) {
    if (!knownLang(code) || code === lang) return;
    write(KEY_LANG, code);
    location.reload();
  }
  // the browser's language is only a suggestion, made once
  function suggestLang() {
    if (read(KEY_LANG, null) !== null) return;
    var want = String(navigator.language || "").slice(0, 2).toLowerCase();
    var ASK = { nl: ["TropVerse is er ook in het Nederlands.", "Overschakelen"], de: ["TropVerse gibt es auch auf Deutsch.", "Umschalten"], es: ["TropVerse también está en español.", "Cambiar"], tr: ["TropVerse Türkçe de kullanılabilir.", "Geçiş yap"], ru: ["TropVerse есть и на русском.", "Переключить"], zh: ["TropVerse 也提供中文版。", "切换"] };
    if (!ASK[want]) return;
    write(KEY_LANG, "en");
    updateBar(ASK[want][0], ASK[want][1], function () { setLang(want); });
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

  /* ---- Unlockable themes: colours, logo animations and profile frames ---- */
  // Picked in assets/themes.js, unlocked by level (assets/levels.js), kept in "tropverse.skin": { color, logo, frame, own }.
  // The first one of each list is the house style. To add one: a line here, and for a logo or frame its drawing
  // in logoMark() or FRAMES (moving parts are in tropverse.css).
  // Colours: lv = the level it unlocks at, a = accent, b = second colour, h and c = hue and strength of the tint
  // in the backgrounds. The brightness of every token stays the same as in tropverse.css, so text stays readable.
  var KEY_SKIN = "tropverse.skin";
  var SKINS = {
    color: [
      { id: "house", name: "House style", lv: 1 },
      { id: "lagoon", name: "Lagoon", lv: 2, a: "#4fc3e8", b: "#4fe0b0", h: 225, c: 0.032 },
      { id: "sunset", name: "Sunset", lv: 4, a: "#ff9166", b: "#ff6fa3", h: 12, c: 0.03 },
      { id: "forest", name: "Forest", lv: 6, a: "#8fcf6a", b: "#e0c45c", h: 145, c: 0.028 },
      { id: "blossom", name: "Blossom", lv: 8, a: "#ff9ec4", b: "#c9a2ff", h: 350, c: 0.034 },
      { id: "midnight", name: "Midnight", lv: 10, a: "#aab8ff", b: "#7ee0ff", h: 270, c: 0.006, black: true },
      { id: "nebula", name: "Nebula", lv: 13, a: "#b79bff", b: "#ff7ad1", h: 295, c: 0.05 },
      { id: "ember", name: "Ember", lv: 16, a: "#ff7a63", b: "#ffc04d", h: 45, c: 0.024 },
      { id: "aurora", name: "Aurora", lv: 20, a: "#5df0b5", b: "#a58bff", h: 185, c: 0.036 },
      { id: "gold", name: "Gold rush", lv: 25, a: "#f2c84b", b: "#ff9d5c", h: 85, c: 0.03 },
      { id: "supernova", name: "Supernova", lv: 35, a: "#ff8df0", b: "#6ff2ff", h: 325, c: 0.055 }
    ],
    logo: [
      { id: "orbit", name: "Orbit", lv: 1 }, { id: "moons", name: "Two moons", lv: 3 }, { id: "pulse", name: "Heartbeat", lv: 5 },
      { id: "bounce", name: "Bouncy", lv: 7 }, { id: "comet", name: "Comet", lv: 9 }, { id: "night", name: "Day and night", lv: 12 },
      { id: "atom", name: "Atom", lv: 15 }, { id: "stars", name: "Starlight", lv: 18 }, { id: "nova", name: "Big bang", lv: 28 }
    ],
    frame: [
      { id: "none", name: "No frame", lv: 1 }, { id: "ring", name: "Ring", lv: 2 }, { id: "stitch", name: "Stitches", lv: 5 },
      { id: "petals", name: "Petals", lv: 8 }, { id: "duo", name: "Two-tone", lv: 11 }, { id: "laurel", name: "Laurel", lv: 14 },
      { id: "moon", name: "Own moon", lv: 17 }, { id: "rainbow", name: "Rainbow", lv: 22 }, { id: "crown", name: "Crown", lv: 30 },
      { id: "cosmic", name: "Cosmic", lv: 45 }
    ]
  };
  function skinItem(kind, id) {
    return SKINS[kind].filter(function (x) { return x.id === id; })[0] || SKINS[kind][0];
  }
  var trying = null; // a locked one you're trying out: shown, never saved
  function getSkin() {
    var s = trying || read(KEY_SKIN, null);
    if (!isObj(s)) s = {};
    return { color: skinItem("color", s.color).id, logo: skinItem("logo", s.logo).id, frame: skinItem("frame", s.frame).id, own: s.own === true };
  }
  // the backgrounds, lines and text of tropverse.css as [brightness dark, brightness light, how much tint]
  var TOKENS = {
    bg: [0.162, 0.961, 1], bar: [0.188, 0.981, 1], surface: [0.21, 0.997, 1], raised: [0.242, 0.97, 1], hover: [0.285, 0.93, 1.1],
    line: [0.3, 0.9, 1.1], "line-strong": [0.362, 0.843, 1.1], "line-bold": [0.44, 0.73, 1.1],
    text: [0.933, 0.226, 0.5], "text-2": [0.74, 0.44, 0.7], "text-3": [0.665, 0.502, 0.7]
  };
  function oklch(l, c, h) {
    var a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
    var L = Math.pow(l + 0.3963377774 * a + 0.2158037573 * b, 3), M = Math.pow(l - 0.1055613458 * a - 0.0638541728 * b, 3), S = Math.pow(l - 0.0894841775 * a - 1.291485548 * b, 3);
    return "#" + [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S].map(function (v) {
      v = Math.min(1, Math.max(0, v));
      v = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function skinTokens(id, theme) { // null for the house style
    var s = skinItem("color", id), out = {};
    if (!s.a) return null;
    Object.keys(TOKENS).forEach(function (k) {
      var t = TOKENS[k], dark = theme === "dark", l = dark ? t[0] : t[1];
      if (dark && s.black && l < 0.5) l = k === "bg" ? 0 : 0.11 + (l - 0.199) * 1.4;
      out["--tv-" + k] = oklch(l, s.c * t[2] * (dark ? 1 : k.indexOf("text") ? 0.42 : 0.9), s.h);
    });
    out["--sk-a"] = s.a; out["--sk-b"] = s.b;
    return out;
  }
  function applySkin(theme) {
    var s = getSkin(), t = skinTokens(s.color, theme), st = root.style;
    Object.keys(TOKENS).map(function (k) { return "--tv-" + k; }).concat("--sk-a", "--sk-b").forEach(function (k) {
      if (t) st.setProperty(k, t[k]); else st.removeProperty(k);
    });
    if (t) root.setAttribute("data-tv-skin", s.color); else root.removeAttribute("data-tv-skin");
    var keep = !t || (s.own && siteId && siteId !== "trophub"), col = keep ? siteColor : t["--sk-a"];
    root.classList.toggle("tv-skin-own", !!t && !!keep);
    if (/^#[0-9a-f]{3,8}$/i.test(col)) st.setProperty("--tv-site", col); else st.removeProperty("--tv-site");
    return t ? t["--tv-bg"] : theme === "dark" ? "#0a0d19" : "#f4f2eb";
  }
  function skinChanged() {
    applyTheme(getTheme());
    try { window.dispatchEvent(new CustomEvent("tropverse:theme", { detail: getTheme() })); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent("tropverse:skin")); } catch (e) {}
  }
  function setSkin(patch) {
    trying = null;
    var s = getSkin();
    ["color", "logo", "frame", "own"].forEach(function (k) { if (k in patch) s[k] = patch[k]; });
    write(KEY_SKIN, s);
    skinChanged();
  }
  function trySkin(patch) {
    trying = null;
    if (patch) { var s = getSkin(); Object.keys(patch).forEach(function (k) { s[k] = patch[k]; }); trying = s; }
    skinChanged();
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
    var bg = applySkin(theme);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", bg);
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
    if (e.key === KEY_SKIN) skinChanged();
  });
  document.addEventListener("tropverse:synced", function () { if (!trying) skinChanged(); });

  /* ---- Activity ------------------------------------------------------- */
  function getActivity() {
    var items = read(KEY_ACTIVITY, []);
    if (!Array.isArray(items)) return [];
    items.forEach(function (a) { if (a && MOVED.hasOwnProperty(a.site)) a.site = MOVED[a.site][0]; });
    return items;
  }
  function log(site, action, detail) {
    site = { troppix: "tropfiles", filetrop: "tropfiles", troppdf: "tropfiles", tropgeo: "tropmeta", tropchess: "tropmeta", tropsudoku: "tropgames", troptrivia: "tropgames", tropdaily: "tropgames", trally: "tropmoney", tropsplit: "tropmoney", tropsave: "tropmoney", tropbudget: "tropmoney" }[site] || site;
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
      keys(get("tropgeo.v1").learned) * 5 + keys(get("tropchess.v1").learned) * 5 + keys(get("tropmandarin.v1").log) * 10 + (+get("tropcode.v1").xp || 0) / 3 + len(get("tropbudget.v1").tx) * 2;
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
  var GLYPHS = {"trophub": "<circle cx=\"12\" cy=\"12\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10.5\" ry=\"3.6\" transform=\"rotate(-22 12 12)\"/>", "tropyglot": "<path d=\"M3 5.5A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5v4A2.5 2.5 0 0 1 12.5 12H8l-3.5 3v-3.2A2.5 2.5 0 0 1 3 9.5z\"/><path d=\"M18 8.5h.5A2.5 2.5 0 0 1 21 11v4a2.5 2.5 0 0 1-2.5 2.5V21L15 17.5h-3.5A2.5 2.5 0 0 1 9 15v-.5\"/>", "tropcode": "<path d=\"M8 7l-5 5 5 5\"/><path d=\"M16 7l5 5-5 5\"/><path d=\"M13.5 4l-3 16\"/>", "tropcards": "<path d=\"M8.5 3.5h9A2.5 2.5 0 0 1 20 6v11.5\"/><rect x=\"4\" y=\"6.5\" width=\"12.5\" height=\"14\" rx=\"2.5\"/>", "tropmoney": "<path d=\"M18.5 6.5A7.5 7.5 0 1 0 18.5 17.5\"/><path d=\"M3.5 10h9\"/><path d=\"M3.5 14h8\"/>", "traveltropia": "<path d=\"M21 3L3 10.5l7.2 2.8L13 20.5z\"/><path d=\"M21 3L10.2 13.3\"/>", "troppack": "<rect x=\"3.5\" y=\"7\" width=\"17\" height=\"13\" rx=\"2.5\"/><path d=\"M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7\"/><path d=\"M8 7v13\"/><path d=\"M16 7v13\"/>", "tropzone": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/>", "troppalette": "<path d=\"M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.4 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"10\" cy=\"7\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.8\" cy=\"7.2\" r=\"1.4\" fill=\"currentColor\" stroke=\"none\"/>", "tralue": "<rect x=\"2.5\" y=\"8\" width=\"19\" height=\"8\" rx=\"1.5\"/><path d=\"M6.5 8v3\"/><path d=\"M10 8v4.5\"/><path d=\"M13.5 8v3\"/><path d=\"M17 8v4.5\"/>", "tropqr": "<rect x=\"3.5\" y=\"3.5\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14.5\" y=\"3.5\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"3.5\" y=\"14.5\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"18\" y=\"18\" width=\"3\" height=\"3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"18\" y=\"14\" width=\"2.5\" height=\"2.5\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"14\" y=\"18\" width=\"2.5\" height=\"2.5\" fill=\"currentColor\" stroke=\"none\"/>", "tropfiles": "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5\"/><path d=\"M9 13h6\"/><path d=\"M9 17h4\"/>", "troptext": "<path d=\"M4 6h16\"/><path d=\"M4 10.5h16\"/><path d=\"M4 15h16\"/><path d=\"M4 19.5h9\"/>", "tropfit": "<path d=\"M12 7.5a2.2 2.2 0 1 1 2.2-2.2c0 1-.8 1.5-1.5 1.9-.5.3-.7.6-.7 1.1V9\"/><path d=\"M12 9l-8.6 6.2c-.9.7-.4 2 .7 2h15.8c1.1 0 1.6-1.3.7-2z\"/>", "tropchef": "<path d=\"M7 14.5a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17.6 6.6 4 4 0 0 1 17 14.5V20H7z\"/><path d=\"M7 17h10\"/>", "troptype": "<rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M7.5 14.5h9\"/><circle cx=\"6.5\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"10\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"13.5\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17\" cy=\"10\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>", "tropmeta": "<path d=\"M4 4l5 5\"/><path d=\"M9 4L4 9\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"3\"/><path d=\"M6.5 14v2.5a3 3 0 0 0 3 3H11\"/><path d=\"M13.5 6.5H19\"/><path d=\"M16.5 3.5l3 3-3 3\"/>", "tropnotes": "<path d=\"M5 3.5h14A1.5 1.5 0 0 1 20.5 5v10l-5.5 5.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z\"/><path d=\"M20.5 15H16.5a1.5 1.5 0 0 0-1.5 1.5v4\"/><path d=\"M7.5 8.5h9\"/><path d=\"M7.5 12.5h6\"/>", "tropshop": "<path d=\"M2.5 3.5h2.6l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6\"/><circle cx=\"9.5\" cy=\"20\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17\" cy=\"20\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>", "tropgym": "<path d=\"M6.5 7v10\"/><path d=\"M17.5 7v10\"/><path d=\"M3.5 9.5v5\"/><path d=\"M20.5 9.5v5\"/><path d=\"M6.5 12h11\"/>", "tropunits": "<path d=\"M4 8h15\"/><path d=\"M15.5 4.5L19 8l-3.5 3.5\"/><path d=\"M20 16H5\"/><path d=\"M8.5 12.5L5 16l3.5 3.5\"/>", "troppass": "<rect x=\"4.5\" y=\"10.5\" width=\"15\" height=\"10.5\" rx=\"2.5\"/><path d=\"M8 10.5V7.5a4 4 0 0 1 8 0v3\"/><circle cx=\"12\" cy=\"15.7\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>", "troppick": "<rect x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\"/><circle cx=\"8.3\" cy=\"8.3\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"15.7\" cy=\"15.7\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/>", "tropdev": "<path d=\"M8.5 3.5H8A2.5 2.5 0 0 0 5.5 6v3.2c0 1-.8 2-2 2.8 1.2.8 2 1.8 2 2.8V18A2.5 2.5 0 0 0 8 20.5h.5\"/><path d=\"M15.5 3.5h.5A2.5 2.5 0 0 1 18.5 6v3.2c0 1 .8 2 2 2.8-1.2.8-2 1.8-2 2.8V18a2.5 2.5 0 0 1-2.5 2.5h-.5\"/>", "tropcreator": "<path d=\"M9 18h6\"/><path d=\"M10 21.500h4\"/><path d=\"M12 2.500a7 7 0 0 0-4 12.700c.700.500 1 1.200 1 2h6c0-.800.300-1.500 1-2a7 7 0 0 0-4-12.700z\"/><path d=\"M10.500 7l4 2.800-4 2.800z\" fill=\"currentColor\" stroke=\"none\"/>", "tropsecret": "<path d=\"M3 10.500h18\"/><path d=\"M6 10.500l1.600-6.200c.200-.700 1-1.100 1.700-.800L12 4.600l2.700-1.100c.700-.300 1.500.100 1.700.800l1.600 6.200\"/><circle cx=\"7.500\" cy=\"17\" r=\"3\"/><circle cx=\"16.500\" cy=\"17\" r=\"3\"/><path d=\"M10.500 16.500c.9-.8 2.100-.8 3 0\"/>", "tropmusic": "<path d=\"M9 18V5.5l11-2.2V16\"/><path d=\"M9 9.2l11-2.2\"/><ellipse cx=\"6.3\" cy=\"18\" rx=\"2.8\" ry=\"2.3\" fill=\"currentColor\" stroke=\"none\"/><ellipse cx=\"17.3\" cy=\"16\" rx=\"2.8\" ry=\"2.3\" fill=\"currentColor\" stroke=\"none\"/>", "tropbench": "<path d=\"M13.5 2.5L4.5 14h7l-1 7.5 9-11.5h-7z\" stroke-linejoin=\"round\"/>", "troplibrary": "<path d=\"M12 6.500C9.500 4.500 6 4.500 3 5.500v13c3-1 6.500-1 9 1 2.500-2 6-2 9-1v-13c-3-1-6.500-1-9 1z\"/><path d=\"M12 6.500v13M6 10h3M15 9h3M15 13h3\"/>", "tropdraw": "<path d=\"M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4.5 1.5L5 15z\"/><path d=\"M14.5 5.5l3 3\"/>", "tropcss": "<rect x=\"7.5\" y=\"7.5\" width=\"13\" height=\"13\" rx=\"3.5\" stroke-dasharray=\"2.2 2.4\"/><rect x=\"3.5\" y=\"3.5\" width=\"13\" height=\"13\" rx=\"3.5\"/>", "tropgames": "<path d=\"M7.500 7h9a5 5 0 0 1 4.900 6l-.800 4a2.200 2.200 0 0 1-3.900.900L14.800 15.500H9.200l-1.900 2.400a2.200 2.200 0 0 1-3.900-.900l-.800-4a5 5 0 0 1 4.900-6z\"/><path d=\"M8.500 9.800v3.400\"/><path d=\"M6.800 11.500h3.400\"/><circle cx=\"15.500\" cy=\"10.500\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17.500\" cy=\"12.700\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/>"}; /*GLYPHS*/
  // a tool's symbol as inline SVG (falls back to its short text icon)
  function glyph(s) {
    if (typeof s === "string") s = SITES.filter(function (x) { return x.id === s; })[0];
    if (!s) return "";
    var g = GLYPHS[s.id];
    return g ? '<svg class="tv-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g + "</svg>" : esc(s.icon);
  }
  /* The logo: a planet in the colour of the tool you're in, with a moon that passes in front of it and behind it.
     The moving parts are in tropverse.css (.tv-logo). */
  // which: an animation from SKINS.logo
  var logoCount = 0;
  function logoMark(which) {
    var id = "tvLogo" + ++logoCount;
    var moon = function (r, style) { return '<g class="tv-logo__x"' + (style ? ' style="' + style + '"' : "") + '><g class="tv-logo__y"><circle r="' + (r || 2.1) + '" class="tv-logo__moon"/></g></g>'; };
    // one ring with its moons: the half behind the planet and the half in front of it
    var ring = function (front, moons, cls) {
      return '<g class="tv-logo__tilt' + (cls || "") + '"><path d="' + (front ? "M19 0A19 6.4 0 0 1-19 0" : "M-19 0A19 6.4 0 0 1 19 0") + '" stroke="url(#' + id + 'R)" stroke-width="2.3" stroke-linecap="round"' + (front ? "" : ' opacity=".5"') + "/>" +
        moons.map(function (m) { return '<g class="tv-logo__' + (front ? "front" : "back") + '"' + (m[1] ? ' style="' + m[1] + '"' : "") + ">" + moon(m[0], m[1]) + "</g>"; }).join("") + "</g>";
    };
    var HALF = "--o:calc(var(--t) / -2);--f:-1", moons = [[2.1, ""]], under = "", over = "", rings = [""];
    if (which === "moons") moons.push([1.5, HALF]);
    if (which === "comet") for (var i = 1; i < 7; i++) moons.unshift([2.1 - i * 0.24, "--o:calc(var(--t) / -1 + " + (i * 0.075).toFixed(3) + "s)"]);
    if (which === "atom") rings.push(" is-2");
    if (which === "pulse") under = '<circle r="11.4" class="tv-logo__wave"/><circle r="11.4" class="tv-logo__wave is-2"/>';
    if (which === "night") over = '<clipPath id="' + id + 'C"><circle r="11.4"/></clipPath><g clip-path="url(#' + id + 'C)"><circle r="13" class="tv-logo__night"/></g>';
    if (which === "stars") over = [[-17, -15, 3.4], [16, -17, 2.6], [20, 9, 3], [-20, 12, 2.4], [2, 20, 2.8], [1, -21, 2]].map(function (p, n) {
      return '<g transform="translate(' + p[0] + " " + p[1] + ") scale(" + p[2] + ')"><path class="tv-logo__star" style="animation-delay:' + -n * 0.55 + 's" d="M0-1.3Q.18-.18 1.3 0 .18.18 0 1.3-.18.18-1.3 0-.18-.18 0-1.3z"/></g>';
    }).join("");
    if (which === "nova") {
      for (var a = 0; a < 12; a++) under += '<path d="M0-13.5V' + (a % 2 ? -18 : -22) + '" transform="rotate(' + a * 30 + ')"/>';
      under = '<g class="tv-logo__rays">' + under + "</g>";
    }
    var draw = function (front) { return rings.map(function (c, n) { return ring(front, n ? [[1.8, HALF]] : moons, c); }).join(""); };
    return '<svg class="tv-logo tv-logo--' + which + '" viewBox="0 0 48 48" fill="none" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'P" x1=".2" y1=".05" x2=".8" y2=".95"><stop offset="0" class="tv-logo__p1"/><stop offset=".5" class="tv-logo__p2"/><stop offset="1" class="tv-logo__p3"/></linearGradient>' +
      '<linearGradient id="' + id + 'R" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="tv-logo__r1"/><stop offset="1" class="tv-logo__r2"/></linearGradient></defs>' +
      '<g transform="translate(24 24)"><g class="tv-logo__all">' + under + draw(false) +
      '<g class="tv-logo__planet"><circle r="11.4" fill="url(#' + id + 'P)"/><ellipse cx="-3.9" cy="-5.4" rx="4.6" ry="2.7" fill="#fff" opacity=".28" transform="rotate(-32 -3.9 -5.4)"/></g>' +
      (which === "night" ? over : "") + draw(true) + (which === "night" ? "" : over) + "</g></g></svg>";
  }
  /* Profile frames, drawn around a picture with radius 38 in the middle of a 100 by 100 square */
  var FRAMES = (function () {
    var around = function (n, f) { for (var i = 0, o = ""; i < n; i++) o += f((i * 360) / n, i); return o; };
    var arc = function (from, to, r) {
      var p = function (d) { return (r * Math.sin(d * Math.PI / 180)).toFixed(2) + " " + (-r * Math.cos(d * Math.PI / 180)).toFixed(2); };
      return "M" + p(from) + "A" + r + " " + r + " 0 " + (to - from > 180 ? 1 : 0) + " 1 " + p(to);
    };
    var spin = function (inside, time) { return '<g class="tv-frame__spin" style="--t:' + time + 's">' + inside + "</g>"; };
    var star = function (x, y, k, n) { return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')"><path class="tv-logo__star" style="animation-delay:' + -n * 0.6 + 's" d="M0-1.3Q.18-.18 1.3 0 .18.18 0 1.3-.18.18-1.3 0-.18-.18 0-1.3z"/></g>'; };
    var gold = "#e9b93c";
    return {
      ring: '<circle r="44" stroke="var(--tv-accent)" stroke-width="5"/>',
      stitch: spin('<circle r="44" stroke="var(--tv-accent)" stroke-width="5" stroke-linecap="round" pathLength="120" stroke-dasharray="5 5"/>', 24),
      petals: spin(around(10, function (d) { return '<path d="M-13-38Q-13-50 0-50T13-38A40 40 0 0 0-13-38z" fill="' + (d % 72 ? "#ff9ec4" : "#ffc2da") + '" transform="rotate(' + d + ')"/>'; }), 40),
      duo: spin('<path d="' + arc(6, 174, 44) + '" stroke="#ff8a5c" stroke-width="6" stroke-linecap="round"/><path d="' + arc(186, 354, 44) + '" stroke="#2fc4a8" stroke-width="6" stroke-linecap="round"/>', 9),
      laurel: '<path d="' + arc(198, 330, 43) + '" stroke="#4f9a4a" stroke-width="1.8"/><path d="' + arc(30, 162, 43) + '" stroke="#4f9a4a" stroke-width="1.8"/>' +
        [1, -1].map(function (m) { return '<g transform="scale(' + m + ' 1)">' + [34, 54, 74, 94, 114, 134, 154].map(function (d, i) { return '<g transform="rotate(' + d + ') translate(0 -44)"><path d="M4 2Q-6 6-10-1-2-7 4 2z" fill="' + (i % 2 ? "#63b45b" : "#86cf6e") + '"/><path d="M4-2Q-3-10-8-6-6 0 4-2z" fill="#4f9a4a"/></g>'; }).join("") + "</g>"; }).join(""),
      moon: '<circle r="44" stroke="var(--tv-line-bold)" stroke-width="2"/>' + spin('<circle cy="-44" r="6" fill="var(--tv-accent)"/><circle cx="-1.8" cy="-45.6" r="1.7" fill="#fff" opacity=".55"/>', 7),
      rainbow: spin(around(24, function (d) { return '<path d="' + arc(d - 0.5, d + 15.5, 44) + '" stroke="hsl(' + d + ' 85% 62%)" stroke-width="6"/>'; }), 10),
      crown: '<circle r="43" stroke="' + gold + '" stroke-width="4.5"/><path d="M-19-37L-22-57-10-48 0-61 10-48 22-57 19-37Q0-44-19-37z" fill="' + gold + '" stroke="#a87812" stroke-width="1.6" stroke-linejoin="round"/><circle cy="-47" r="2.6" fill="#d9486a"/><circle cx="-12" cy="-44.5" r="1.9" fill="#4aa8e0"/><circle cx="12" cy="-44.5" r="1.9" fill="#4aa8e0"/>',
      cosmic: spin(around(24, function (d) { var k = Math.abs(d - 180) / 180; return '<path d="' + arc(d - 0.5, d + 15.5, 43.5) + '" stroke="hsl(' + (190 + 130 * k) + ' 90% 64%)" stroke-width="7"/>'; }), 14) +
        spin('<circle cy="-44" r="6.5" fill="#ff8a5c"/><ellipse cy="-44" rx="10" ry="2.8" stroke="#ffd9a8" stroke-width="1.6" transform="rotate(-20 0 -44)"/><circle cy="45" r="4.2" fill="#8ff0dc"/>', 11) + star(-37, -33, 7, 0) + star(40, 27, 6, 1) + star(-28, 40, 5, 2) + star(33, -37, 5, 3)
    };
  })();
  function frameArt(id) {
    return FRAMES[id] ? '<svg class="tv-frame" viewBox="0 0 100 100" fill="none" aria-hidden="true"><g transform="translate(50 50)">' + FRAMES[id] + "</g></svg>" : "";
  }
  var ICON_SUN =
    '<svg class="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var ICON_MOON =
    '<svg class="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';

  var ICON_SEARCH = '<svg class="tv-find__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';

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
          '<a class="tv-switcher__item" href="' + siteUrl(s) + '" data-q="' + esc((s.name + " " + s.desc + " " + s.cat + " " + t(s.desc) + " " + t(s.cat)).toLowerCase()) + '"' +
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
      '<div class="tv-find">' +
      '<button class="tv-bar__btn tv-find__open" type="button" data-tv="switch" aria-haspopup="true" aria-expanded="false" aria-controls="tv-switcher" aria-label="Search all tools or add something">' +
      ICON_SEARCH + '<span class="tv-find__label">Search</span></button>' +
      '<div class="tv-find__box">' + ICON_SEARCH +
      '<input class="tv-switcher__search" type="search" placeholder="Find a tool or add…" title="Find a tool by name, or add something (Ctrl K)" aria-label="Find a tool or add something" aria-controls="tv-switcher" autocomplete="off">' +
      '<button class="tv-find__close" type="button" aria-label="Close search">✕</button></div></div>' +
      (mine && mine.id !== "trophub" ? '<a class="tv-bar__site" href="' + siteUrl(mine) + '">' + esc(mine.name) + "</a>" : "") +
      "</div>" +
      '<a class="tv-bar__home" href="' + siteUrl(hub) + '" aria-label="TropVerse home">' + logoMark(getSkin().logo) + '<span class="tv-bar__word">TropVerse</span></a>' +
      '<div class="tv-bar__side tv-bar__side--end">' +
      '<label class="tv-bar__btn tv-bar__lang" translate="no" title="Language"><span aria-hidden="true">' + lang.toUpperCase() + "</span>" +
      '<select aria-label="Language">' + LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === lang ? " selected" : "") + ">" + l[1] + "</option>"; }).join("") + "</select></label>" +
      '<button class="tv-bar__btn tv-bar__btn--icon" type="button" data-tv="theme" aria-label="Switch light or dark theme" title="Light or dark">' +
      ICON_SUN + ICON_MOON + "</button>" +
      '<button class="tv-bar__me" type="button" data-tv="account" aria-haspopup="dialog"></button>' +
      "</div>" +
      '<div class="tv-switcher" id="tv-switcher" role="dialog" aria-label="All TropVerse sites" hidden>' +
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
        return '<a class="tv-switcher__hit" href="' + (site ? pageUrl(r.site) : "#") + (r.hash || "") + '"><span class="tv-switcher__dot" style="background:' + (site ? site.color : "#888") + '">' + (site ? glyph(site) : "") + '</span><span class="tv-switcher__hittext" translate="no"><b>' + esc(r.title) + "</b><small>" + esc((site ? site.name : "") + (r.sub ? " · " + r.sub : "")) + "</small></span></a>";
      }).join("") : "";
      none.hidden = shown > 0 || found.length > 0 || q.length > 2;
    }
    var findBox = bar.querySelector(".tv-find");
    function open(v) {
      var was = !sw.hidden;
      sw.hidden = !v;
      bar.classList.toggle("is-searching", v);
      btn.setAttribute("aria-expanded", v ? "true" : "false");
      if (v) {
        if (!was) filter();
        search.focus();
      } else {
        search.value = "";
        search.blur();
      }
    }
    function show() { if (sw.hidden) open(true); }
    search.addEventListener("focus", show);
    search.addEventListener("click", show);
    search.addEventListener("input", function () { if (document.activeElement === search) show(); filter(); });
    bar.querySelector(".tv-find__close").addEventListener("click", function (e) { e.stopPropagation(); open(false); });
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
    function arrows(e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var vis = visibleLinks(); if (!vis.length) return;
      e.preventDefault();
      var i = vis.indexOf(document.activeElement);
      var cols = Math.max(1, Math.round(sw.querySelector(".tv-switcher__grid").clientWidth / (vis[0].offsetWidth || 1)));
      if (i < 0) { (e.key === "ArrowDown" ? vis[0] : vis[vis.length - 1]).focus(); return; }
      var j = e.key === "ArrowDown" ? i + cols : i - cols;
      if (j < 0) { search.focus(); return; }
      vis[Math.min(vis.length - 1, j)].focus();
    }
    sw.addEventListener("keydown", arrows);
    search.addEventListener("keydown", arrows);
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
      if (!sw.hidden && !sw.contains(e.target) && !findBox.contains(e.target)) open(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sw.hidden) {
        e.preventDefault();
        open(false);
        btn.focus();
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        var mid = bar.classList.contains("is-findaway") && document.querySelector(".hub-search input");
        if (mid) { mid.focus(); mid.select(); mid.scrollIntoView({ block: "center" }); }
        else open(sw.hidden);
      }
    });
    bar.querySelector(".tv-bar__lang select").addEventListener("change", function (e) { setLang(e.target.value); });
    bar.querySelector('[data-tv="theme"]').addEventListener("click", toggleTheme);
    bar.querySelector('[data-tv="account"]').addEventListener("click", function () { openAccount(); });
    showMe(bar);
    document.addEventListener("tropverse:skin", function () {
      var l = bar.querySelector(".tv-bar__home .tv-logo"), now = getSkin().logo;
      if (l && !l.classList.contains("tv-logo--" + now)) l.outerHTML = logoMark(now);
      showMe(bar);
    });
    ["tropverse:sync", "tropverse:synced", "tropverse:profile"].forEach(function (t) { document.addEventListener(t, function () { showMe(bar); }); });
    window.addEventListener("storage", function (e) { if (e.key === KEY_PROFILE || e.key === "tropverse.auth") showMe(bar); });
    window.addEventListener("pageshow", function (e) { if (e.persisted) showMe(bar); });
    followScroll(bar);
    return bar;
  }

  /* the bar gets a little lower and less see-through once you scroll, and the logo's ring tilts along */
  function followScroll(bar) {
    // on the home page the header search only shows once the big one in the middle has scrolled away
    var mid = null, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, due = false;
    function step() {
      due = false;
      var y = Math.max(0, window.scrollY);
      bar.classList.toggle("is-scrolled", y > 8);
      mid = mid || document.querySelector(".hub-search");
      if (mid) bar.classList.toggle("is-findaway", mid.getBoundingClientRect().bottom > bar.getBoundingClientRect().bottom);
      if (!calm) bar.style.setProperty("--tv-tilt", (-22 + 16 * Math.sin(y / 320)).toFixed(1) + "deg");
    }
    window.addEventListener("scroll", function () { if (!due) { due = true; requestAnimationFrame(step); } }, { passive: true });
    window.addEventListener("resize", step);
    step();
    requestAnimationFrame(step); // the bar is not in the page yet on the first call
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
  function avatar(withFrame) { // withFrame: another frame than the one you picked
    var frame = frameArt(withFrame || getSkin().frame);
    var p = getProfile(), letter = Array.from(p.name || p.email || "?")[0].toUpperCase();
    var inside = p.look === "photo" && p.photo ? '<img src="' + p.photo + '" alt="">' : p.look === "emoji" && p.emoji ? "<i>" + esc(p.emoji) + "</i>" : "<b>" + esc(letter) + "</b>";
    return '<span class="tv-avatar' + (frame ? " has-frame" : "") + '" style="--c:' + p.color + '" aria-hidden="true">' + inside + frame + "</span>";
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
  function openThemes() {
    return loadScript("themes.js", function () { return !!window.TropThemes; })
      .then(function () { window.TropThemes.open(); }, function () { toast("Couldn't open the themes. Check your connection and try again."); });
  }
  function openAccount(view) {
    return loadScript("cloud.js", function () { return !!window.TropCloud; })
      .then(function () { return loadScript("account.js", function () { return !!window.TropAccount; }); })
      .then(function () { window.TropAccount.open(view); }, function () { toast("Couldn't open your account. Check your connection and try again."); });
  }

  function signedIn() { try { return !!localStorage.getItem("tropverse.auth"); } catch (e) { return false; } }
  // the tools that go well with each tool, linked at the foot of its pages
  var RELATED = {
    tropyglot: "tropcards tropsecret troptype", tropcode: "tropdev tropcss troptype", tropcards: "tropyglot tropnotes tropmeta",
    tropmoney: "traveltropia tropshop tropgym", traveltropia: "troppack tropzone tropmoney", troppack: "traveltropia tropfit tropshop",
    tropzone: "traveltropia tropunits tropcreator", troppalette: "tropcss tropfit tropdraw", tralue: "tropcss tropunits tropdev",
    tropqr: "troppass tropfiles tropsecret", tropfiles: "tropdraw troptext tropqr", troptext: "tropnotes tropfiles tropdev",
    tropfit: "troppack troppalette tropgym", tropchef: "tropshop tropgym tropunits", troptype: "tropbench tropcode tropgames",
    tropmeta: "tropgames tropcards tropbench", tropnotes: "tropcards troptext tropshop", tropshop: "tropchef tropmoney tropnotes",
    tropgym: "tropchef tropshop tropbench", tropunits: "tropchef tralue tropzone", troppass: "tropsecret tropqr tropdev",
    troppick: "tropgames tropchef tropcreator", tropdev: "tropcode tropcss troptext", tropmusic: "tropcreator tropbench tropdraw",
    tropbench: "tropgames troptype tropmeta", tropdraw: "troplibrary tropfiles tropgames", troplibrary: "tropdraw tropfiles tropcreator", tropcss: "troppalette tralue tropdev",
    tropgames: "tropbench tropmeta troppick", tropcreator: "tropdraw tropmusic tropfiles", tropsecret: "troppass tropyglot tropgames"
  };
  function relatedRow() {
    var links = String(RELATED[siteId] || "").split(" ").map(find).filter(Boolean).map(function (s) {
      return '<a href="' + siteUrl(s) + '" style="--c:' + esc(s.color) + '"><span aria-hidden="true">' + glyph(s) + '</span><b translate="no">' + esc(s.name) + "</b></a>";
    });
    return links.length ? '<nav class="tv-related" aria-label="Goes well with"><span>Goes well with</span>' + links.join("") + "</nav>" : "";
  }
  function buildFooter() {
    var hub = SITES[0];
    var foot = document.createElement("div");
    foot.className = "tv-foot";
    foot.setAttribute("role", "contentinfo");
    foot.setAttribute("data-tropverse", "footer");
    foot.innerHTML =
      relatedRow() +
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
    location.href = pageUrl(target);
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
    var s = find(id);
    c[s ? s.id : id] = Date.now();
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
    if (!framed) { lateToast(); suggestLang(); }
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

  /* iPhone and iPad zoom into any field with small text when you tap it. This stops that and
     leaves the sizes alone; pinching to zoom still works there (iOS ignores the limit for pinches). */
  if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    var vp = document.querySelector('meta[name="viewport"]');
    if (vp && !/maximum-scale/.test(vp.content)) vp.content += ", maximum-scale=1";
  }

  /* ---- Ask Claude: your own chat (copy, open, paste), so no key and your own usage ---- */
  function askClaude(prompt) {
    var byHand = function () { window.prompt("Copy this, then paste it in Claude (pick Haiku):", prompt); };
    var done = function () { toast("Copied. In Claude, pick Haiku, then paste and send.", 6000); };
    if (navigator.clipboard) navigator.clipboard.writeText(prompt).then(done, byHand);
    else byHand();
    window.open("https://claude.ai/new", "_blank", "noopener");
  }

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
    openThemes: openThemes,
    skins: SKINS,
    getSkin: getSkin,
    setSkin: setSkin,
    trySkin: trySkin,
    skinTokens: skinTokens,
    logoMark: logoMark,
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
    url: pageUrl,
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
    t: t,
    lang: lang,
    langs: LANGS,
    setLang: setLang,
    askClaude: askClaude,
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
