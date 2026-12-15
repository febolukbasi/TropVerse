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

    { id: "tropyglot", name: "Tropyglot", path: "Tropyglot", icon: "Ty", color: "#86cf6e", cat: "Learn", desc: "Learn languages from YouTube videos" },
    { id: "tropcode", name: "TropCode", path: "TropCode", icon: "</>", color: "#5bb5a2", cat: "Learn", desc: "Learn to code with tiny games" },
    { id: "tropcards", name: "TropCards", path: "TropCards", icon: "Fc", color: "#b8a4ff", cat: "Learn", desc: "Flashcards for any language or topic" },

    { id: "trally", name: "Trally", path: "Trally", icon: "Tl", color: "#e5c55a", cat: "Money", desc: "Price lists you can export as PDF" },
    { id: "tropsplit", name: "TropSplit", path: "TropSplit", icon: "Sp", color: "#5cc0e0", cat: "Money", desc: "Split group costs, settle up fast" },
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
    { id: "tropchef", name: "TropChef", path: "TropChef", icon: "Ch", color: "#efbf6c", cat: "Everyday", desc: "Scale recipes, convert units, shop" },

    { id: "troptones", name: "TropTones", path: "TropTones", icon: "Tn", color: "#ff6f91", cat: "Learn", desc: "Hear and learn the Mandarin tones" },
    { id: "troptype", name: "TropType", path: "TropType", icon: "Kb", color: "#64d2ff", cat: "Skills", desc: "Typing speed test and practice" },
    { id: "tropgeo", name: "TropGeo", path: "TropGeo", icon: "Geo", color: "#5fd3a5", cat: "Skills", desc: "Get better at GeoGuessr" },
    { id: "tropchess", name: "TropChess", path: "TropChess", icon: "Cs", color: "#d9c7a0", cat: "Skills", desc: "Get better at chess" },
    { id: "tropnotes", name: "TropNotes", path: "TropNotes", icon: "Nt", color: "#ffd479", cat: "Organise", desc: "Quick notes with Markdown" },
    { id: "tropshop", name: "TropShop", path: "TropShop", icon: "Sh", color: "#9be36b", cat: "Organise", desc: "Grocery lists sorted by aisle" },
    { id: "tropbudget", name: "TropBudget", path: "TropBudget", icon: "Bg", color: "#6fdc9c", cat: "Money", desc: "Monthly budget and spending" },
    { id: "tropgym", name: "TropGym", path: "TropGym", icon: "Gy", color: "#ff8a5c", cat: "Health", desc: "Gym programs, food plans and a workout log", isNew: true },
    { id: "tropunits", name: "TropUnits", path: "TropUnits", icon: "Un", color: "#b0c7d6", cat: "Everyday", desc: "Convert any unit" },
    { id: "troppass", name: "TropPass", path: "TropPass", icon: "Pw", color: "#e8e070", cat: "Everyday", desc: "Strong passwords and passphrases" },
    { id: "troppick", name: "TropPick", path: "TropPick", icon: "Rd", color: "#ffc35c", cat: "Everyday", desc: "Coin, dice, wheel and team maker" },
    { id: "tropdev", name: "TropDev", path: "TropDev", icon: "{}", color: "#8fd3c0", cat: "Files & text", desc: "JSON, regex, Base64 and more" },
    { id: "tropkana", name: "TropKana", path: "TropKana", icon: "あ", color: "#ff9eb8", cat: "Learn", desc: "Learn hiragana and katakana", isNew: true },
    { id: "tropmusic", name: "TropMusic", path: "TropMusic", icon: "♪", color: "#d98cff", cat: "Skills", desc: "Piano, metronome, tuner and ear training", isNew: true },
    { id: "tropbench", name: "TropBench", path: "TropBench", icon: "⚡", color: "#ffd45c", cat: "Play", desc: "Test your reaction time and memory", isNew: true },
    { id: "tropdraw", name: "TropDraw", path: "TropDraw", icon: "Dr", color: "#7fd6a8", cat: "Design", desc: "Sketch and save drawings", isNew: true },
    { id: "tropcss", name: "TropCSS", path: "TropCSS", icon: "CSS", color: "#8fc7ff", cat: "Design", desc: "Gradients, shadows and corners", isNew: true },
    { id: "tropsudoku", name: "TropSudoku", path: "TropSudoku", icon: "9", color: "#8fb4ff", cat: "Play", desc: "Sudoku with hints", isNew: true },
    { id: "troptrivia", name: "TropTrivia", path: "TropTrivia", icon: "?", color: "#e7a0ff", cat: "Play", desc: "General knowledge quiz", isNew: true }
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
          '<span class="tv-switcher__icon" aria-hidden="true" style="--c:' + esc(s.color) + '">' + esc(s.icon) + "</span>" +
          '<span class="tv-switcher__text"><span class="tv-switcher__name">' + esc(s.name) + (favs.indexOf(s.id) >= 0 ? ' <span class="tv-switcher__fav" title="Favourite">★</span>' : recent.indexOf(s.id) >= 0 ? ' <span class="tv-switcher__recent" title="Used recently">recent</span>' : "") +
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
      '<div class="tv-switcher__stuff" hidden></div>' +
      '<div class="tv-switcher__foot"><span><span class="tv-kbd">Ctrl</span> <span class="tv-kbd">K</span> opens this anywhere</span><a href="' + siteUrl(hub) + '">TropVerse home →</a></div>' +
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
        return '<a class="tv-switcher__hit" href="' + (site ? siteUrl(site) : "#") + (r.hash || "") + '"><span class="tv-switcher__dot" style="background:' + (site ? site.color : "#888") + '">' + esc(site ? site.icon : "") + '</span><span class="tv-switcher__hittext"><b>' + esc(r.title) + "</b><small>" + esc((site ? site.name : "") + (r.sub ? " · " + r.sub : "")) + "</small></span></a>";
      }).join("") : "";
      none.hidden = shown > 0 || found.length > 0;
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
    log(siteId || "trophub", "Sent to " + site.name, payload.title || "");
    if (!opts.stay) location.href = siteUrl(site);
    return true;
  }
  function receive(target, handler) {
    var box = readInbox(), mine = box.filter(function (m) { return m.to === target; });
    if (!mine.length) return 0;
    try { localStorage.setItem(INBOX, JSON.stringify(box.filter(function (m) { return m.to !== target; }))); } catch (e) {}
    var n = 0;
    mine.forEach(function (m) { try { if (handler(m) !== false) n++; } catch (e) { console.error(e); } });
    if (n) {
      var from = find(mine[0].from);
      toast((n === 1 ? (mine[0].title ? "“" + mine[0].title + "”" : "1 item") : n + " things") + " received" + (from && from.id !== "trophub" ? " from " + from.name : ""), 3500);
    }
    return n;
  }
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
      return '<button type="button" role="menuitem" data-send="' + id + '"><span class="tv-switcher__dot" style="background:' + s2.color + '">' + esc(s2.icon) + '</span><span><b>' + esc(s2.name) + "</b><small>" + esc(TARGET_LABEL[id] || s2.desc) + (TARGET_HINT[id] ? " · " + TARGET_HINT[id] : "") + "</small></span></button>";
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
  var SKIP_KEYS = /^(firebase|__|_grecaptcha|debug$)|token|auth/i;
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

  function mount() {
    registerSW();
    offlineBadge();
    if (framed) return;

    // A page without data-site gets no shared chrome.
    var isHub = !siteId;
    if (!isHub && opt("bar") !== "off" && !document.querySelector('[data-tropverse="bar"]')) {
      document.body.insertBefore(buildBar(), document.body.firstChild);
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  if (siteId && siteId !== "trophub" && opt("log") !== "off" && !framed) log(siteId, "Visited", "");

  /* ---- Public API ----------------------------------------------------- */
  window.TropVerse = {
    sites: SITES,
    categories: CATEGORIES,
    site: mine,
    find: find,
    send: send,
    receive: receive,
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
