/* TropVerse translations. Only loaded when a language other than English is picked (see tropverse.js).
   It translates what is on screen, keyed by the English text; the tools' own code and saved data stay English.
   Dictionaries: assets/i18n/<lang>.js, built from dev/i18n/*.txt by dev/i18n/build.py.
   Mark anything that must stay as written (your own text, words you are learning, lesson content)
   with translate="no". */
(function () {
  "use strict";
  var lang = window.TropLang, root = document.documentElement;
  if (!lang || lang === "en" || window.TropI18n) return;

  var dict = Object.create(null), patterns = [], cache = new Map(), missing = new Set(), ours = new Set();
  var rules = new Intl.PluralRules(lang);
  // plural forms in a translation: "one|other", Russian "one|few|many"
  var FORMS = lang === "ru" ? ["one", "few", "many"] : ["one", "other"];

  function norm(s) { return s.replace(/\s+/g, " ").trim(); }

  function load(entries) {
    Object.keys(entries).forEach(function (k) {
      var v = entries[k];
      if (/\{[nx]\d?\}/.test(k)) {
        var names = [];
        var re = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{([nx]\d?)\}/g, function (m, n) {
          names.push(n);
          return n[0] === "n" ? "([-+]?[\\d][\\d.,  ]*)" : "(.+?)";
        });
        var weight = k.replace(/\{[nx]\d?\}/g, "").length;
        if (weight) patterns.push({ re: new RegExp("^" + re + "$"), names: names, value: v, weight: weight });
      } else dict[k] = v;
    });
    patterns.sort(function (a, b) { return b.weight - a.weight; });
    cache.clear();
  }

  function fill(p, m, depth) {
    var got = {};
    p.names.forEach(function (n, i) { got[n] = m[i + 1]; });
    var v = p.value, forms = v.split("|");
    if (forms.length > 1) {
      var count = parseFloat(String(got.n !== undefined ? got.n : got.n1).replace(/[^\d.]/g, ""));
      var at = FORMS.indexOf(rules.select(count));
      v = forms[at < 0 ? forms.length - 1 : Math.min(at, forms.length - 1)];
    }
    return v.replace(/\{([nx]\d?)\}/g, function (all, n) {
      if (got[n] === undefined) return all;
      return n[0] === "x" ? find(got[n], depth + 1) || got[n] : got[n];
    });
  }

  // the translation of one trimmed piece of text, or null
  function find(s, depth) {
    if (s in dict) return dict[s];
    if (!/[A-Za-z]{2}|^[AI]$/.test(s) || depth > 3) return null;
    for (var i = 0; i < patterns.length; i++) {
      var m = patterns[i].re.exec(s);
      if (m) return fill(patterns[i], m, depth);
    }
    // symbols around a known label: "＋ New", "Open →", "★ Favourites"
    var cut = /^([^\p{L}\p{N}"'“‘(]*)(.*?)(\s*[→←↗↓↑▾▸✓✕★☆✦]*)$/u.exec(s);
    if (cut && cut[2] && cut[2] !== s) {
      var mid = find(cut[2], depth + 1);
      if (mid) return cut[1] + mid + cut[3];
    }
    // "millimetre (mm)"
    var br = /^(.+?) (\([^()]*\))$/.exec(s);
    if (br) { var head = find(br[1], depth + 1); if (head) return head + " " + br[2]; }
    // "Label · label"
    if (s.indexOf(" · ") > 0) {
      var hit = false, parts = s.split(" · ").map(function (p) { var t = find(p, depth + 1); if (t) hit = true; return t || p; });
      if (hit) return parts.join(" · ");
    }
    // "Mild, City": only when every part is a known word
    if (s.indexOf(", ") > 0) {
      var list = s.split(", ").map(function (p) { return p in dict ? dict[p] : find(p, depth + 2); });
      if (list.every(Boolean)) return list.join(lang === "zh" ? "、" : ", ");
    }
    return null;
  }

  function t(text) {
    if (typeof text !== "string" || !text) return text;
    var out = cache.get(text);
    if (out !== undefined) return out;
    var key = norm(text), found = key ? find(key, 0) : null;
    if (found === null || found === undefined) {
      out = text;
      if (/[A-Za-z]{2}/.test(key) && !ours.has(key)) missing.add(key);
    } else {
      ours.add(found);
      out = /^\s*/.exec(text)[0] + found + /\s*$/.exec(text)[0];
    }
    if (cache.size > 4000) cache.clear();
    cache.set(text, out);
    return out;
  }

  /* ---- the page ---- */
  var SKIP = 'script,style,textarea,code,pre,noscript,[contenteditable]:not([contenteditable="false"]),[translate="no"],.notranslate';
  var ATTRS = ["placeholder", "aria-label", "title", "alt"];
  var INLINE = /^(A|B|I|U|EM|STRONG|SPAN|KBD|BR|SMALL|MARK|SUP|SUB|CODE)$/;
  var done = new WeakMap(); // text node -> what we wrote there

  function skipped(el) { return !el || !!el.closest(SKIP); }

  function textNode(node) {
    var value = node.nodeValue;
    if (!value || done.get(node) === value) return;
    var el = node.parentElement;
    if (skipped(el)) return;
    // options without a value report their text as the value: keep the English one for the code
    if (el.tagName === "OPTION" && !el.hasAttribute("value")) el.setAttribute("value", el.text);
    var out = t(value);
    if (out !== value) { done.set(node, out); node.nodeValue = out; }
  }

  function attrs(el) {
    if (!el.getAttribute || (el.closest && el.closest('[translate="no"],.notranslate'))) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (!v) continue;
      var out = t(v);
      if (out !== v) el.setAttribute(ATTRS[i], out);
    }
    if (el.tagName === "INPUT" && /^(button|submit|reset)$/.test(el.type) && el.value) {
      var val = t(el.value);
      if (val !== el.value) el.value = val;
    }
  }

  /* A sentence with a link or a bold word in it is one entry: "Press <1>Enter</1> to save".
     The same elements are kept (with their listeners), only moved into the translated order. */
  function sentence(el) {
    var kids = el.childNodes;
    if (!el.firstElementChild || kids.length < 2 || skipped(el)) return false;
    var key = "", tags = [], loose = false;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k.nodeType === 3) { key += k.nodeValue; if (/[A-Za-z]{2}/.test(k.nodeValue)) loose = true; }
      else if (k.nodeType === 1) {
        if (!INLINE.test(k.tagName) || k.firstElementChild) return false;
        tags.push(k);
        key += "<" + tags.length + ">" + k.textContent + "</" + tags.length + ">";
      }
    }
    if (!loose || !tags.length) return false;
    key = norm(key);
    var out = dict[key];
    // questions with a changing part, "Which letter is <1>{x}</1> ?"
    for (var p = 0; !out && p < patterns.length; p++) {
      var hit = patterns[p].re.source.indexOf("<1>") > -1 && patterns[p].re.exec(key);
      if (hit) out = fill(patterns[p], hit, 0);
    }
    if (!out) return false;
    if (out === key) return true;
    var frag = document.createDocumentFragment(), re = /<(\d+)>(.*?)<\/\1>/g, last = 0, m;
    var text = function (s) { if (s) { var n = document.createTextNode(s); done.set(n, s); frag.appendChild(n); } };
    while ((m = re.exec(out))) {
      text(out.slice(last, m.index));
      var tag = tags[m[1] - 1];
      if (tag) {
        if (tag.textContent !== m[2]) tag.textContent = m[2];
        if (tag.firstChild) done.set(tag.firstChild, m[2]);
        frag.appendChild(tag);
      }
      last = re.lastIndex;
    }
    text(out.slice(last));
    el.textContent = "";
    el.appendChild(frag);
    return true;
  }

  function walk(node) {
    if (node.nodeType === 3) { textNode(node); return; }
    if (node.nodeType !== 1) return;
    attrs(node);
    if (node.matches(SKIP)) return;
    if (sentence(node)) { for (var c = node.firstElementChild; c; c = c.nextElementSibling) attrs(c); return; }
    for (var k = node.firstChild; k; ) { var next = k.nextSibling; walk(k); k = next; }
  }

  var observer = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === "characterData") textNode(m.target);
      else if (m.type === "attributes") attrs(m.target);
      else {
        // the whole sentence first, while its bold words are still in English
        if (m.target.nodeType === 1 && m.addedNodes.length) sentence(m.target);
        for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].parentNode) walk(m.addedNodes[j]);
      }
    }
  });
  var watching = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat("value") };
  observer.observe(root, watching);
  // a shadow root is a page of its own to the browser, so tools that use one ask to be translated too
  function watch(shadow) {
    observer.observe(shadow, watching);
    for (var k = shadow.firstChild; k; ) { var next = k.nextSibling; walk(k); k = next; }
  }
  document.addEventListener("DOMContentLoaded", function () { walk(root); });

  // messages in the browser's own boxes
  var lines = function (s) { return String(s).split("\n").map(t).join("\n"); };
  ["alert", "confirm"].forEach(function (name) {
    var native = window[name];
    window[name] = function (msg) { return native.call(window, msg === undefined ? "" : lines(msg)); };
  });
  var ask = window.prompt;
  window.prompt = function (msg, value) { return ask.call(window, lines(msg || ""), value === undefined ? "" : value); };

  // dates and numbers shown without a chosen locale follow the site language
  [[Date.prototype, "toLocaleDateString"], [Date.prototype, "toLocaleTimeString"], [Date.prototype, "toLocaleString"], [Number.prototype, "toLocaleString"]].forEach(function (p) {
    var native = p[0][p[1]];
    p[0][p[1]] = function (locales, options) {
      return native.call(this, locales === undefined || (Array.isArray(locales) && !locales.length) ? lang : locales, options);
    };
  });

  ["DateTimeFormat", "NumberFormat"].forEach(function (name) {
    var Native = Intl[name];
    var Wrapped = function (locales, options) {
      return new Native(locales === undefined || (Array.isArray(locales) && !locales.length) ? lang : locales, options);
    };
    Wrapped.prototype = Native.prototype;
    Wrapped.supportedLocalesOf = Native.supportedLocalesOf;
    Intl[name] = Wrapped;
  });

  window.TropI18n = { lang: lang, load: load, t: t, watch: watch, missing: missing };
})();
