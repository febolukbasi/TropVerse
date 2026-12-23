/* TropCode learning path: lessons that lead into projects.
   Loaded only when a path is opened. Content lives in <lang>-u<n>.js (TropPath.unit).
   Learner code always runs in a sandboxed iframe (opaque origin), so it can't read or change
   anything saved by TropVerse. Loops and functions get a time guard so a mistake can't freeze the page. */
(function () {
"use strict";
const P = window.TropPath = window.TropPath || {};
const paths = P.paths = P.paths || {};
P.unit = (lang, u) => {
  if (lang === "py" || lang === "sql") { u.lessons.forEach(l => { l.lang = lang; l.start = l.start || ""; }); if (u.project) u.project.lang = lang; }
  if (lang === "sql") {
    u.lessons.forEach(l => l.checks.forEach(c => { c[1].ref = c[1].ref || l.sol; }));
  }
  if (lang === "html" || lang === "css") u.lessons.forEach(l => { l.file = l.file || lang; });
  const list = (paths[lang] = paths[lang] || []).filter(x => x.n !== u.n); list.push(u); paths[lang] = list;
};
/* Extra projects, outside the units: `<lang>-x.js`, shown at the end of the path as x1, x2… */
const extras = P.extras = P.extras || {};
P.extra = (lang, list) => { extras[lang] = list.map((p, i) => ({ n: "x" + (i + 1), lessons: [], project: Object.assign({ lang }, p) })); };
/* Short builders for checks. Each returns [label, code]; the code is a string because it runs inside the sandbox. */
const J = JSON.stringify, rx = r => r ? `/${r.source}/${r.flags}` : "null";
P.ck = {
  run: (label, code, opts) => [label, `async t => { ${code} }`, opts],
  has: (label, sel, min = 1, msg) => [label, `t => t.count(${J(sel)}, ${min}, ${J(msg || "")})`],
  text: (label, sel, re, msg) => [label, `t => t.match(${J(sel)}, ${rx(re)}, ${J(msg || "")})`],
  attr: (label, sel, a, re, msg) => [label, `t => t.attr(${J(sel)}, ${J(a)}, ${rx(re)}, ${J(msg || "")})`],
  css: (label, sel, prop, want, opts) => [label, `t => t.style(${J(sel)}, ${J(prop)}, ${J(want)})`, opts],
  num: (label, sel, prop, min, max, opts) => [label, `t => t.num(${J(sel)}, ${J(prop)}, ${min}, ${max == null ? "null" : max})`, opts],
};

/* ---------- loop guard ---------- */
function guard(code) {
  const ast = window.acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" });
  const ins = []; // [position, text, isClose, order]
  let n = 0;
  const wrap = (node, open, close) => { ins.push([node.start, open, 0, n], [node.end, close, 1, n]); n++; };
  (function walk(node) {
    if (!node || typeof node.type !== "string") return;
    if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(node.type)) {
      const b = node.body;
      if (b.type === "BlockStatement") ins.push([b.start + 1, "__g();", 0, n++]);
      else wrap(b, "{__g();", "}");
    } else if (/Function/.test(node.type) && node.body) {
      const b = node.body;
      if (b.type === "BlockStatement") ins.push([b.start + 1, "__g();", 0, n++]);
      else wrap(b, "(__g(),", ")");
    }
    for (const k in node) {
      const v = node[k];
      if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v);
    }
  })(ast);
  // apply from the end; at one position closers go first (inner before outer), then openers (outer before inner)
  ins.sort((a, b) => b[0] - a[0] || a[2] - b[2] || (a[2] ? a[3] - b[3] : b[3] - a[3]));
  let out = code;
  for (const [pos, text] of ins) out = out.slice(0, pos) + text + out.slice(pos);
  return out;
}
P.guard = guard;

/* ---------- code that runs inside the sandbox ---------- */
function sandboxRuntime(cfg) {
  const send = m => parent.postMessage(Object.assign({ tp: cfg.id }, m), "*");
  const logs = [], errors = [];
  const fmt = (v, deep) => {
    if (typeof v === "string") return deep ? JSON.stringify(v) : v;
    if (v === undefined) return "undefined";
    if (typeof v === "function") return "[function " + (v.name || "anonymous") + "]";
    if (typeof v !== "object" || v === null) return String(v);
    if (v instanceof Error) return v.name + ": " + v.message;
    if (v instanceof Element) return "<" + v.tagName.toLowerCase() + (v.id ? "#" + v.id : "") + ">";
    if (v instanceof Promise) return "[Promise]";
    if (v instanceof Set) return "Set(" + v.size + ") " + fmt([...v], true);
    if (v instanceof Map) return "Map(" + v.size + ") " + fmt([...v], true);
    try {
      if (Array.isArray(v)) return "[" + v.map(x => fmt(x, true)).join(", ") + "]";
      const ks = Object.keys(v);
      return ks.length ? "{ " + ks.map(k => k + ": " + fmt(v[k], true)).join(", ") + " }" : "{}";
    } catch (e) { return String(v); }
  };
  const log = err => (...a) => {
    if (logs.length >= 200) return;
    const text = a.map(x => fmt(x)).join(" ").slice(0, 2000);
    logs.push(text); send({ log: text, err });
  };
  Object.assign(console, { log: log(false), info: log(false), debug: log(false), warn: log(false), error: log(true), table: log(false) });
  const fail = msg => { if (errors.length < 20) { errors.push(msg); send({ log: msg, err: true }); } };
  addEventListener("error", e => { const line = e.lineno - cfg.offset; fail(String(e.message).replace(/^Uncaught /, "") + (line > 0 && line <= cfg.lines ? " (line " + line + ")" : "")); e.preventDefault(); });
  addEventListener("unhandledrejection", e => { const r = e.reason; fail("Uncaught (in promise) " + (r && r.message ? r.name + ": " + r.message : fmt(r))); e.preventDefault(); });

  let t0 = 0, count = 0;
  const later = window.setTimeout.bind(window), now = Date.now;
  window.__g = () => {
    if (!t0) { t0 = now(); later(() => { t0 = 0; }, 0); }
    if ((++count & 255) === 0 && now() - t0 > 1500) throw new Error("Your code ran too long. Is there an endless loop?");
  };

  const data = Object.assign({}, cfg.store);
  const changed = () => { if (!cfg.check) send({ store: data }); };
  const storage = {
    getItem: k => Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null,
    setItem: (k, v) => { data[k] = String(v); changed(); },
    removeItem: k => { delete data[k]; changed(); },
    clear: () => { for (const k in data) delete data[k]; changed(); },
    key: i => Object.keys(data)[i] ?? null,
    get length() { return Object.keys(data).length; },
  };
  try { Object.defineProperty(window, "localStorage", { value: storage, configurable: true }); } catch (e) {}
  try { Object.defineProperty(window, "sessionStorage", { value: storage, configurable: true }); } catch (e) {}

  // in checks, the internet is replaced by fixed answers so results never depend on the weather
  const calls = [];
  if (cfg.check) window.fetch = url => {
    url = String(url); calls.push(url);
    const key = Object.keys(cfg.mock || {}).find(k => url.includes(k));
    if (key === undefined) return Promise.reject(new TypeError("Failed to fetch"));
    const m = cfg.mock[key];
    if (m === "offline") return Promise.reject(new TypeError("Failed to fetch"));
    const status = typeof m === "number" ? m : 200;
    return Promise.resolve(new Response(JSON.stringify(typeof m === "number" ? {} : m), { status, headers: { "Content-Type": "application/json" } }));
  };
  // the sandbox blocks real form sending, so the runtime fires the submit event itself (nothing is ever sent)
  HTMLFormElement.prototype.requestSubmit = HTMLFormElement.prototype.submit = function () { this.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true })); };
  addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("button, input[type=submit]");
    if (!b || !b.form || e.defaultPrevented || (b.type !== "submit")) return;
    e.preventDefault(); if (b.form.noValidate || b.form.reportValidity()) b.form.requestSubmit();
  });

  const eq = (a, b) => {
    if (Object.is(a, b) || a === b) return true;
    if (typeof a !== "object" || typeof b !== "object" || !a || !b) return typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-9;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => k in b && eq(a[k], b[k]));
  };
  class Miss extends Error {}
  const miss = m => { throw new Miss(m); };
  const find = sel => document.querySelector(sel) || miss("I couldn't find " + sel + " on the page.");
  const T = {
    logs, calls, errors, store: data, eq,
    ok: (cond, msg) => cond ? true : miss(msg),
    is: (got, want, what) => eq(got, want) ? true : miss((what ? what + " should be " : "Expected ") + fmt(want, true) + ", but got " + fmt(got, true) + "."),
    get: expr => { try { return (0, eval)(expr); } catch (e) { return miss(e.name === "ReferenceError" ? e.message : e.name + ": " + e.message); } },
    fn: name => { const f = T.get("typeof " + name + " === 'function' ? " + name + " : undefined"); return f || miss("Write a function called " + name + "."); },
    call: (name, args, want) => {
      const f = T.fn(name);
      let got; try { got = f(...JSON.parse(JSON.stringify(args))); } catch (e) { miss(name + "() crashed: " + e.message); }
      return T.is(got, want, name + "(" + args.map(a => fmt(a, true)).join(", ") + ")");
    },
    printed: want => logs.some(l => l.trim() === String(want)) ? true : miss("The console should show: " + want),
    $: s => document.querySelector(s), $$: s => Array.from(document.querySelectorAll(s)),
    text: s => find(s).textContent.replace(/\s+/g, " ").trim(),
    click: s => { (typeof s === "string" ? find(s) : s).click(); },
    type: (s, v) => { const el = find(s); el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); },
    submit: s => { find(s).requestSubmit(); },
    press: (key, s) => { const el = s ? find(s) : document.body; el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); },
    sleep: ms => new Promise(r => later(r, ms)),
  };
  const all = (s, msg) => { const l = Array.from(document.querySelectorAll(s)); return l.length ? l : miss(msg || "I couldn't find " + s + " on the page."); };
  const words = el => el.textContent.replace(/\s+/g, " ").trim();
  const COLOR = /color$/i;
  Object.assign(T, {
    count: (s, min = 1, msg) => { const n = document.querySelectorAll(s).length; return n >= min ? true : miss(msg || (min === 1 ? "I couldn't find " + s + " on the page." : "I need at least " + min + " of " + s + ", but found " + n + ".")); },
    match: (s, re, msg) => all(s, msg).some(el => re ? re.test(words(el)) : words(el)) ? true : miss(msg || (re ? "No " + s + " has the text I expected." : s + " needs some text in it.")),
    attr: (s, a, re, msg) => all(s, msg).some(el => el.hasAttribute(a) && (re ? re.test(el.getAttribute(a).trim()) : el.getAttribute(a).trim())) ? true : miss(msg || "Give " + s + " a suitable " + a + " attribute."),
    css: (s, prop) => getComputedStyle(find(s)).getPropertyValue(prop.replace(/[A-Z]/g, c => "-" + c.toLowerCase())).trim(),
    px: (s, prop) => parseFloat(T.css(s, prop)) || 0,
    rgb: c => { const i = document.createElement("i"); i.style.color = c; document.body.appendChild(i); const v = getComputedStyle(i).color; i.remove(); return v; },
    style: (s, prop, want) => {
      const colour = COLOR.test(prop);
      return all(s).every(el => { const got = getComputedStyle(el).getPropertyValue(prop).trim(); return colour ? got === T.rgb(want) : [].concat(want).some(w => got === w); }) ? true
        : miss(prop + " of " + s + " should be " + [].concat(want)[0] + ", but it is " + (T.css(s, prop) || "not set") + ".");
    },
    num: (s, prop, min, max) => all(s).every(el => { const v = parseFloat(getComputedStyle(el).getPropertyValue(prop)); return v >= min - .5 && (max == null || v <= max + .5); }) ? true
      : miss(prop + " of " + s + " should be " + (max == null ? "at least " + min : min === max ? "exactly " + min : "between " + min + " and " + max) + ", but it is " + T.css(s, prop) + "."),
    box: s => find(s).getBoundingClientRect(),
    /* every style rule, with the @media text it sits inside */
    rules: () => { const out = []; const walk = (list, media) => { for (const r of list) { if (r.selectorText) out.push({ sel: r.selectorText, style: r.style, media }); if (r.cssRules && !r.selectorText) walk(r.cssRules, r.media ? r.media.mediaText : media); } }; for (const sh of document.styleSheets) walk(sh.cssRules, ""); return out; },
    rule: (re, prop, msg) => T.rules().some(r => re.test(r.sel) && (!prop || r.style.getPropertyValue(prop))) ? true : miss(msg || "I couldn't find a CSS rule for that with " + prop + "."),
    /* contrast between an element's text and the background behind it (4.5 or more is easy to read) */
    contrast: s => {
      const rgba = c => { const m = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); if (/^color\(srgb/.test(c)) for (let i = 0; i < 3; i++) m[i] *= 255; return [m[0], m[1], m[2], m.length > 3 ? m[3] : 1]; };
      const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
      let el = find(s), bg = [255, 255, 255];
      const fg = rgba(getComputedStyle(el).color);
      for (; el; el = el.parentElement) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > .5) { bg = c; break; } }
      const x = lum(fg), y = lum(bg); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
    },
    /* the learner's HTML read as a whole file, for doctype, head and title */
    doc: () => new DOMParser().parseFromString(cfg.src || "", "text/html"),
  });
  // in-page links scroll instead of loading the site inside the preview
  addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    e.preventDefault(); const to = a.getAttribute("href").slice(1), el = to && document.getElementById(to);
    el ? el.scrollIntoView({ behavior: "smooth" }) : scrollTo(0, 0);
  });
  window.__check = async fn => {
    await T.sleep(20);
    try { await fn(T); send({ result: { ok: true } }); }
    catch (e) {
      let msg = e instanceof Miss ? e.message : (e.name + ": " + e.message);
      if (errors.length) msg = errors[0] + " · " + msg;
      send({ result: { ok: false, msg } });
    }
  };
}

const escScript = s => s.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
let seq = 0;
function buildDoc(o) {
  const id = "tp" + (++seq) + "-" + Math.random().toString(36).slice(2, 8);
  let js = "", syntax = null;
  const bad = e => "SyntaxError: " + e.message.replace(/\s*\((\d+):(\d+)\)$/, " (line $1)");
  try { js = guard(o.js || ""); } catch (e) { syntax = bad(e); }
  // scripts typed into the HTML get the same loop guard
  const html = (o.html || "").replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, a, code, z) => { try { return a + guard(code) + z; } catch (e) { syntax = syntax || bad(e); return ""; } }) + (o.helper || "");
  const cfg = { id, check: !!o.check, mock: o.mock || null, store: o.store || {}, src: o.check ? o.src || "" : "", offset: 0, lines: (o.js || "").split("\n").length };
  const head = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${o.theme || ""}${o.css || ""}</style></head><body>${html}\n`;
  const rt = c => `<script>(${sandboxRuntime.toString()})(${JSON.stringify(c).replace(/</g, "\\u003c")})<\/script>`;
  // the runtime goes first so it catches errors from the very first line
  const build = () => head.replace("<head>", () => "<head>" + rt(cfg)) + "<script>";
  cfg.offset = build().split("\n").length - 1;
  let doc = build() + escScript(js) + "<\/script>";
  if (o.check) doc += `<script>__check(${escScript(o.check)})<\/script>`;
  return { id, doc: doc + "</body></html>", syntax };
}

function mountFrame(doc, frame, onMsg) {
  const listen = e => { if (e.source === frame.contentWindow && e.data && e.data.tp === doc.id) onMsg(e.data); };
  addEventListener("message", listen);
  frame.srcdoc = doc.doc;
  return () => removeEventListener("message", listen);
}
const newFrame = () => { const f = document.createElement("iframe"); f.setAttribute("sandbox", "allow-scripts"); return f; };

/* Run one check in its own hidden frame. */
function runCheck(item, code, check) {
  const [label, fn, opts = {}] = check;
  const files = parts(item, code);
  const doc = buildDoc(Object.assign(files, { check: fn.toString(), mock: opts.mock, store: opts.store, src: files.html }));
  if (doc.syntax) return Promise.resolve({ label, ok: false, msg: doc.syntax });
  return new Promise(resolve => {
    const f = newFrame(); f.className = "tp-hidden"; f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
    f.style.width = (opts.width || 360) + "px"; // same size everywhere, so checks don't depend on the screen
    let off, done = false;
    const end = r => { if (done) return; done = true; clearTimeout(to); off(); f.remove(); resolve(Object.assign({ label }, r)); };
    const to = setTimeout(() => end({ ok: false, msg: "This took too long. Is something waiting for ever, or looping?" }), 6000);
    off = mountFrame(doc, f, m => { if (m.result) end(m.result); });
    document.body.appendChild(f);
  });
}
/* `code` replaces one of the page's files: the script by default, or html/css for those paths. */
function parts(item, code) {
  const p = { html: item.html || "", css: item.css || "", js: item.js || "", helper: item.helper || "" };
  p[item.file || "js"] = code;
  return p;
}
async function runChecks(item, code, checks) {
  if (item.lang === "py" || item.lang === "sql") return P[item.lang].runChecks(item, code, checks);
  const out = [];
  for (const c of checks) {
    const r = await runCheck(item, code, c);
    out.push(r);
    if (!r.ok && /^SyntaxError|ran too long|took too long/.test(r.msg)) break;
  }
  return out;
}
P.runChecks = runChecks;
P.buildDoc = buildDoc;

/* ---------- the pages ---------- */
let A = null, stopLive = null;
const units = lang => (paths[lang] || []).slice().sort((a, b) => a.n - b.n);
const lessonId = (lang, u, i) => `${lang}-u${u.n}l${i + 1}`;
const projId = (lang, u) => `${lang}-p${u.n}`;
const esc = s => A.esc(s);
const rich = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const S = () => A.state();
const href = (lang, page) => `#${lang}-path${page ? "/" + page : ""}`;
P.counts = lang => {
  const us = units(lang);
  return { lessons: us.reduce((a, u) => a + u.lessons.length, 0), projects: us.filter(u => u.project).length };
};

const DRAFTS = "tropcode:drafts";
const drafts = () => { try { return JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch (e) { return {}; } };
const setDraft = (id, v) => { const d = drafts(); d[id] = v; try { localStorage.setItem(DRAFTS, JSON.stringify(d)); } catch (e) {} };

function themeCss(soft) {
  const s = getComputedStyle(document.body), v = (n, d) => (s.getPropertyValue(n) || "").trim() || d;
  const dark = document.documentElement.dataset.theme !== "light";
  if (soft) return `:root{color-scheme:${dark ? "dark" : "light"}}body{background:${v("--card", "#151b20")};color:${v("--ink", "#d9e2de")};font-family:system-ui,sans-serif}a{color:${v("--accent", "#5bb5a2")}}\n`;
  return `:root{color-scheme:${dark ? "dark" : "light"};--bg:${v("--card", "#151b20")};--panel:${v("--card2", "#1b2329")};--ink:${v("--ink", "#d9e2de")};--line:${v("--line", "#26313a")};--accent:${v("--accent", "#5bb5a2")};--accent-ink:${v("--accent-ink", "#0c1f1b")};--bad:#d47a6a}
*{box-sizing:border-box}body{margin:0;padding:14px;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,sans-serif;overflow-wrap:anywhere}
button,input,select{font:inherit;color:inherit;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 12px;min-height:40px;max-width:100%}
button{cursor:pointer}input[type=checkbox]{min-height:0}h1,h2,h3{line-height:1.2;margin:0 0 10px}
`;
}

/* A visible preview + console for `code`. */
function live(item, code, frameBox, consoleBox, storeKey) {
  if (stopLive) stopLive();
  if (item.lang === "py" || item.lang === "sql") return P[item.lang].live(item, code, frameBox, consoleBox);
  consoleBox.textContent = ""; consoleBox.classList.add("hidden");
  let store = {};
  if (storeKey) { try { store = JSON.parse(localStorage.getItem(storeKey)) || {}; } catch (e) {} }
  const doc = buildDoc(Object.assign(parts(item, code), { theme: themeCss(item.soft || item.file === "html" || item.file === "css"), store }));
  const write = (text, err) => {
    consoleBox.classList.remove("hidden");
    if (consoleBox.childElementCount >= 200) return;
    const d = document.createElement("div"); d.textContent = text; if (err) d.className = "err"; consoleBox.appendChild(d);
  };
  const f = newFrame(); f.title = "Preview of your code";
  if (!(item.html || item.file === "html" || item.file === "css")) f.className = "tp-hidden"; // console-only: no page to show
  frameBox.innerHTML = ""; frameBox.appendChild(f);
  frameBox.classList.toggle("hidden", f.className === "tp-hidden");
  if (doc.syntax) { write(doc.syntax, true); return; }
  let printed = false;
  stopLive = mountFrame(doc, f, m => {
    if (m.log != null) { printed = true; write(m.log, m.err); }
    if (m.store && storeKey) { try { const s = JSON.stringify(m.store); if (s.length < 20000) localStorage.setItem(storeKey, s); } catch (e) {} }
  });
  if (f.className === "tp-hidden") setTimeout(() => { if (!printed && f.isConnected) write("(nothing was printed)"); }, 600);
}

/* Code editor with a row of symbols that are awkward to type on a phone. */
const KEYS = { sql: ["SELECT ", "FROM ", "WHERE ", "*", ",", "'", "(", ")", "=", "<", ">", ";", "_", "%", "."],
  py: [":", "(", ")", "[", "]", "{", "}", "=", "\"", "'", "_", "#", ",", ".", "+", "-", "*", "/", "<", ">", "!", "    "],
  js: ["{", "}", "(", ")", "[", "]", "=", "=>", "\"", "`", "${}", ";", "<", ">", "+", "!", "&&", "||", "  "],
  html: ["<", ">", "/", "=", "\"", "</", "!", "-", "#", "{", "}", ":", ";", "  "], css: ["{", "}", ":", ";", ".", "#", "-", "(", ")", "%", ",", "@", "\"", "  "] };
function editorHtml(label, lang) {
  return `<div class="tp-keys" aria-label="Insert a symbol">${(KEYS[lang] || KEYS.js).map(k => `<button type="button" data-k="${esc(k)}">${!k.trim() ? "Tab" : esc(k)}</button>`).join("")}</div>
  <textarea class="editor tp-ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${esc(label)}"></textarea>`;
}
function bindEditor(box, value, onInput, run) {
  const ed = box.querySelector(".tp-ed"); ed.value = value;
  ed.rows = Math.max(9, Math.min(22, value.split("\n").length + 2));
  ed.oninput = () => onInput(ed.value);
  box.querySelectorAll("[data-k]").forEach(b => {
    b.onpointerdown = e => e.preventDefault(); // keep the keyboard open
    b.onclick = () => {
      const k = b.dataset.k, s = ed.selectionStart;
      ed.focus(); ed.setRangeText(k, s, ed.selectionEnd, "end");
      if (k === "${}") ed.setSelectionRange(s + 2, s + 2);
      onInput(ed.value);
    };
  });
  A.editorKeys(ed, run, box.querySelector('[data-k="    "]') ? "    " : "  ");
  return ed;
}
const resultsHtml = res => `<ul class="checks">${res.map(r => `<li><span class="${r.ok ? "pass" : "fail"}">${r.ok ? "✓" : "✗"}</span><div>${esc(r.label)}${r.ok ? "" : `<small>${esc(r.msg)}</small>`}</div></li>`).join("")}</ul>`;

function reward(xp, el) {
  A.addXP(xp, el); A.beep("good");
  if (window.TropVerse && TropVerse.award) TropVerse.award("tropcode", Math.max(5, Math.round(xp / 3)), "TropCode");
}
const lessonDone = id => !!(S().path || {})[id];
const projState = id => (A && S().proj || {})[id] || {};

function nextUp(lang) {
  for (const u of units(lang)) {
    const i = u.lessons.findIndex((l, i) => !lessonDone(lessonId(lang, u, i)));
    if (i >= 0) return { page: `u${u.n}l${i + 1}`, label: u.lessons[i].t };
    if (u.project && !projState(projId(lang, u)).done) return { page: `p${u.n}`, label: "Project: " + u.project.title };
  }
  return null;
}
const unitDone = (lang, u) => u.lessons.filter((l, i) => lessonDone(lessonId(lang, u, i))).length;

function viewPath(lang, app) {
  const us = units(lang), c = P.counts(lang);
  const done = us.reduce((a, u) => a + unitDone(lang, u), 0), pdone = us.filter(u => u.project && projState(projId(lang, u)).done).length;
  const bank = window.TropPractice, key = k => lang === "js" ? k : lang + "-" + k;
  const chapters = us.map(u => {
    const nodes = u.lessons.map((l, i) => ({ label: l.t, n: i + 1, href: href(lang, `u${u.n}l${i + 1}`), done: lessonDone(lessonId(lang, u, i)) }));
    const sets = bank ? u.lessons.map((l, i) => [`u${u.n}l${i + 1}`, bank.lessons[key(`u${u.n}l${i + 1}`)] || []]) : [];
    const all = sets.flatMap(x => x[1]), got = all.filter(e => S().s[e.id]).length, open = sets.find(x => x[1].some(e => !S().s[e.id])) || sets[0];
    if (all.length) nodes.push({ type: "game", label: "Chapter games", meta: `${got}/${all.length}`, href: `#${lang}-practice/${open[0]}`, done: got === all.length });
    if (u.project) { const st = projState(projId(lang, u)); nodes.push({ type: "project", label: "Project: " + u.project.title, meta: st.done ? "built" : st.step ? `step ${st.step + 1} of ${u.project.steps.length}` : "", href: href(lang, "p" + u.n), done: !!st.done }); }
    return { title: u.title, sub: u.blurb, nodes };
  });
  // the HTML and CSS paths both end in the portfolio website
  if ((lang === "html" || lang === "css") && P.capstone) {
    const p = P.capstone, st = projState(p.id);
    chapters.push({ title: "Final project", sub: p.blurb, nodes: [{ type: "project", label: "Project: " + p.title, meta: st.done ? "built" : st.step ? `step ${st.step + 1} of ${p.steps.length}` : "", href: "#css-path/final", done: !!st.done }] });
  }
  if (extras[lang]) chapters.push({ title: "More projects", sub: "Extra things to build once you have the basics.", nodes: extras[lang].map(u => { const st = projState(`${lang}-p${u.n}`); return { type: "project", label: "Project: " + u.project.title, meta: st.done ? "built" : st.step ? `step ${st.step + 1} of ${u.project.steps.length}` : "", href: href(lang, u.n), done: !!st.done }; }) });
  app.innerHTML = `<section class="band"><div class="wrap tp">
    <div class="gtop"><a href="#${lang}" class="btn sm ghost">← ${esc(A.LANGS[lang].name)}</a></div>
    <div class="sechead"><div><h2>${esc(A.LANGS[lang].name)} path</h2><p>${c.lessons} lessons and ${c.projects} real projects. ${done}/${c.lessons} lessons and ${pdone}/${c.projects} projects done.</p></div></div>
    ${A.mapHtml(chapters)}
    <p class="status">Prefer a quick overview? <a href="#${lang}-learn">Short lessons and glossary</a>.${P.finals[lang] ? ` The earlier small builds are on the <a href="#${lang}-map">chapter map</a>.` : ""}</p>
  </div></section>`;
}

/* link to the lesson's eight exercises */
function practice(lang, lesson) {
  const set = window.TropPractice && window.TropPractice.lessons[lang === "js" ? lesson : lang + "-" + lesson];
  if (!set) return "";
  const solved = set.filter(e => S().s[e.id]).length;
  return `<p style="margin-top:14px"><a class="btn" href="#${lang}-practice/${lesson}">Practise in the games · ${solved}/${set.length}</a></p>`;
}
function viewLesson(lang, app, u, i) {
  const l = u.lessons[i], id = lessonId(lang, u, i);
  const next = i + 1 < u.lessons.length ? { page: `u${u.n}l${i + 2}`, label: "Next lesson" } : u.project ? { page: "p" + u.n, label: "Build the project: " + u.project.title } : { page: "", label: "Back to the path" };
  app.innerHTML = `<section class="band"><div class="wrap tp tp-narrow">
    <div class="gtop"><a href="${href(lang)}" class="btn sm ghost">← Path</a><span class="status">Unit ${u.n} · lesson ${i + 1} of ${u.lessons.length}</span></div>
    <div class="card lesson"><h2>${esc(l.t)}</h2>${l.body.map(p => `<p${lang === "js" || lang === "py" ? "" : ' translate="no"'}>${rich(p)}</p>`).join("")}
      <pre class="code">${A.hlCode(l.ex, lang)}</pre>
      <button class="btn sm" id="tpEx">▶ Run this example</button>
      <div class="preview tp-view hidden" id="tpExView"></div><div class="console hidden" id="tpExOut"></div></div>
    <div class="card" id="tpTask"><div class="qhead"><span class="pill l1">Your turn</span>${lessonDone(id) ? '<span class="pass">✓ done</span>' : "<span>+20 XP</span>"}</div>
      <p>${rich(l.task)}</p>
      ${lang === "sql" ? P.sql.tables(l.db, true) : ""}
      ${l.html ? `<div class="previewlab">The page you're working with</div><pre class="code">${A.hlCode(l.html, "html")}</pre>` : ""}
      ${editorHtml("Your code", lang)}
      <div class="actions"><button class="btn pri" id="tpCheck">Check</button><button class="btn" id="tpRun">▶ Run</button>${A.explainBtn}<span class="sp"></span><button class="btn sm ghost" id="tpHint">Hint</button><button class="btn sm ghost" id="tpReset">Reset</button></div>
      ${A.explainNote}
      <p class="note hidden" id="tpHintText">${rich(l.hint)}</p>
      <div class="preview tp-view hidden" id="tpView"></div><div class="console hidden" id="tpOut"></div>
      <div id="tpRes" aria-live="polite"></div>
      <div class="reveal"><button class="btn sm ghost" id="tpSol">Show one solution</button><pre class="code hidden" id="tpSolText">${A.hlCode(l.sol, lang)}</pre></div>
      ${practice(lang, `u${u.n}l${i + 1}`)}
      <div class="actions"><a class="btn" id="tpNext" href="${href(lang, next.page)}">${esc(next.label)} →</a></div>
    </div></div></section>`;
  const box = app.querySelector("#tpTask"), q = s => app.querySelector(s);
  const run = () => live(l, ed.value, q("#tpView"), q("#tpOut"));
  const check = async () => {
    const btn = q("#tpCheck"); btn.disabled = true; S().runs++; A.save();
    q("#tpRes").innerHTML = '<p class="status"><span class="spin"></span>Checking…</p>';
    const res = await runChecks(l, ed.value, l.checks);
    if (!btn.isConnected) return;
    btn.disabled = false;
    const pass = res.length === l.checks.length && res.every(r => r.ok);
    let msg = "Not yet. Read the note next to ✗ and try again.";
    if (pass) {
      msg = "Correct!";
      if (!lessonDone(id)) { S().path[id] = 1; reward(20, btn); msg += " +20 XP"; A.checkAch(); A.save(); }
      q("#tpNext").classList.add("pri");
    } else A.beep("bad");
    q("#tpRes").innerHTML = resultsHtml(res) + `<div class="fb ${pass ? "good" : "bad"}"><b>${msg}</b></div>`;
    run();
  };
  const ed = bindEditor(box, drafts()[id] ?? l.start, v => setDraft(id, v), check);
  q("[data-explain]").onclick = () => A.explain(lang, l.t + ". " + l.task, ed.value, [q("#tpRes"), q("#tpOut .err") && q("#tpOut")]);
  q("#tpEx").onclick = () => live(lang === "py" ? Object.assign({}, l, { inputs: l.exInputs }) : l, l.ex, q("#tpExView"), q("#tpExOut"));
  q("#tpCheck").onclick = check; q("#tpRun").onclick = run;
  q("#tpHint").onclick = () => q("#tpHintText").classList.toggle("hidden");
  q("#tpReset").onclick = () => { ed.value = l.start; setDraft(id, l.start); };
  q("#tpSol").onclick = e => { q("#tpSolText").classList.remove("hidden"); e.target.remove(); };
}

const SCRIPT = /\s*<script>[\s\S]*<\/script>/;
const markupOf = p => (p.html || "").replace(SCRIPT, "").trim() + "\n";
const helperOf = p => ((p.html || "").match(SCRIPT) || [""])[0];
const prettyCss = c => (c || "").replace(/\}\s*(?=\S)/g, "}\n").trim() + (c ? "\n" : "");
const pid = (lang, u) => u.id || projId(lang, u);
function projectStart(lang, u) {
  const p = u.project;
  if (p.from) { // carry on from the learner's own earlier project
    const prev = projState(`${lang}-p${p.from}`);
    if (prev.done && prev.code) return prev.code.replace(/\s*$/, "\n\n") + p.more;
    const old = units(lang).find(x => x.n === p.from).project;
    return old.steps[old.steps.length - 1].sol.replace(/\s*$/, "\n\n") + p.more;
  }
  return p.start;
}
/* The finished files of an earlier project: the learner's own if they built it, otherwise the model answer. */
function carried(id) {
  const [lang, n] = id.split("-p"), u = units(lang).find(x => x.n === +n), p = u.project;
  const base = p.carry ? carried(p.carry) : { html: markupOf(p), css: prettyCss(p.css), js: "" };
  const model = Object.assign({}, base, ...p.steps.map(s => s.files || {}));
  if (!projState(id).done) return model;
  const mine = filesOf(lang, u);
  return { html: mine.html, css: mine.css, js: mine.js };
}
/* The learner's three files, falling back to the starting ones. */
function filesOf(lang, u) {
  const p = u.project, st = projState(pid(lang, u));
  const base = p.carry ? carried(p.carry) : null, more = p.more || {};
  const add = f => base[f].replace(/\s*$/, "\n") + (p.carry && more[f] ? more[f] : "");
  if (base) return { html: st.html ?? add("html"), css: st.css ?? add("css"), js: st.code ?? (base.js || p.start || "") };
  return { html: st.html ?? markupOf(p), css: st.css ?? prettyCss(p.css), js: st.code ?? projectStart(lang, u) };
}
const pageItem = (p, files) => p.lang === "py" ? { lang: "py", inputs: p.inputs } : p.lang === "sql" ? { lang: "sql", db: p.db } : ({ html: files.html, css: files.css, helper: helperOf(p), soft: p.plain });

function pageFile(title, files, helper, plain) {
  if (plain) { const h = new DOMParser().parseFromString(files.html, "text/html").querySelector("h1"); title = h && h.textContent.trim() || title; }
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<style>\n${plain ? "" : themeCss()}${files.css}</style>\n</head>\n<body>\n${files.html}${helper || ""}\n<script>\n${escScript(files.js)}\n</scr` + `ipt>\n</body>\n</html>\n`;
}
function download(title, files, helper, plain, py) {
  const ext = py === "sql" ? ".sql" : ".py";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([py ? files.js : pageFile(title, files, helper, plain)], { type: py === "sql" ? "application/sql" : py ? "text/x-python" : "text/html" }));
  a.download = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + (py ? ext : ".html");
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

const FILES = [["html", "HTML"], ["css", "CSS"], ["js", "JavaScript"]];
/* A three-file editor. `files` is updated in place. */
function tabbedEditor(box, files, first, onChange, run) {
  let cur = first;
  const ed = bindEditor(box, files[cur], v => { files[cur] = v; onChange(cur); }, run);
  const tabs = Array.from(box.querySelectorAll("[data-file]"));
  const show = f => { cur = f; ed.value = files[f]; ed.setAttribute("aria-label", f + " editor"); tabs.forEach(t => { const on = t.dataset.file === f; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); }); };
  tabs.forEach(t => t.onclick = () => show(t.dataset.file));
  show(first);
  return { show, refresh: () => show(cur) };
}
const filesText = files => FILES.map(([f, n]) => files[f] && files[f].trim() ? `--- ${n} ---\n${files[f]}` : "").filter(Boolean).join("\n");
const tabsHtml = (label, lang) => `<div class="seg tp-tabs" role="tablist" aria-label="File">${FILES.map(([f, n]) => `<button type="button" role="tab" data-file="${f}">${n}</button>`).join("")}</div>${editorHtml(label, lang)}`;

function viewProject(lang, app, u, at, back) {
  const solo = lang === "py" || lang === "sql", codeName = lang === "sql" ? "SQL" : "Python";
  const p = u.project, id = pid(lang, u), st = projState(id), n = p.steps.length;
  back = back || { href: href(lang), label: "Path", tag: "Project " + u.n };
  const reached = st.done ? n - 1 : Math.min(st.step || 0, n - 1);
  const k = at == null ? reached : at, step = p.steps[k];
  const storeKey = "tropcode:store:" + id;
  const unfinished = u.lessons.length ? u.lessons.length - unitDone(lang, u) : 0;
  const files = filesOf(lang, u);
  const saveFile = f => { S().proj[id] = Object.assign({}, projState(id), { [f === "js" ? "code" : f]: files[f] }); A.save(); };
  const solFiles = Object.assign({ js: step.sol }, step.files);
  app.innerHTML = `<section class="band"><div class="wrap tp">
    <div class="gtop"><a href="${back.href}" class="btn sm ghost">← ${back.label}</a><span class="status">${back.tag}</span></div>
    <div class="sechead"><div><h2>${esc(p.title)}</h2><p>${esc(p.intro)}</p></div></div>
    ${unfinished ? `<p class="note">This project uses the lessons in unit ${u.n}. You have ${unfinished} left, so <a href="${href(lang)}">do those first</a> if a step feels hard.</p>` : ""}
    <div class="tp-steps">${p.steps.map((s, j) => `<button data-step="${j}" class="${j === k ? "on" : ""} ${st.done || j < reached ? "ok" : ""}" ${j > reached ? "disabled" : ""} aria-label="Step ${j + 1}">${st.done || j < reached ? "✓" : j + 1}</button>`).join("")}</div>
    <div class="tp-split">
      <div class="card" id="tpTask"><h3>Step ${k + 1} of ${n}: ${esc(step.title)}</h3>${step.task.map(t => `<p>${rich(t)}</p>`).join("")}
        ${lang === "sql" ? P.sql.tables(p.db) : ""}
        ${solo ? editorHtml("Your project code", lang) : tabsHtml("Your project code", lang)}
        <div class="actions"><button class="btn pri" id="tpCheck">Check step ${k + 1}</button><button class="btn" id="tpRun">▶ Run</button>${A.explainBtn}<span class="sp"></span><button class="btn sm ghost" id="tpHint">Hint</button></div>
        ${A.explainNote}
        <p class="note hidden" id="tpHintText">${rich(step.hint)}</p>
        <div id="tpRes" aria-live="polite"></div>
        <div class="reveal"><button class="btn sm ghost" id="tpSol">Stuck? Show the solution</button>
          <div class="hidden" id="tpSolBox">${FILES.filter(([f]) => solFiles[f] != null).map(([f, name]) => `<div class="previewlab">${solo ? codeName : name}</div><pre class="code">${A.hlCode(solFiles[f], lang === "py" ? "py" : f)}</pre>`).join("")}<button class="btn sm" id="tpUse">Put this in my editor</button></div></div>
        <p class="status">Your code is saved as you type and carries over to the next step. <button class="linklike" id="tpFresh">Start the project over</button></p>
      </div>
      <div class="card tp-side"><div class="previewlab">${lang === "py" ? "Output" : lang === "sql" ? "Result" : "Live preview"}</div><div class="preview tp-view${p.tall ? " tall" : ""}" id="tpView"></div><div class="console hidden" id="tpOut" aria-live="polite"></div>
        ${p.live ? `<p class="status">${esc(p.live)}</p>` : ""}
        ${st.done ? `<button class="btn" id="tpDl">⬇ Download ${solo ? `the ${codeName} file` : "as a web page"}</button>` : ""}</div>
    </div></div></section>`;
  const q = s => app.querySelector(s);
  const run = () => live(pageItem(p, files), files.js, q("#tpView"), q("#tpOut"), storeKey);
  let deb = 0;
  const check = async () => {
    const btn = q("#tpCheck"); btn.disabled = true; S().runs++; A.save();
    q("#tpRes").innerHTML = '<p class="status"><span class="spin"></span>Checking…</p>';
    // earlier steps are checked too, so a new step can't quietly break an old one
    const checks = p.steps.slice(0, k + 1).flatMap(s => s.checks);
    const res = await runChecks(pageItem(p, files), files.js, checks);
    if (!btn.isConnected) return;
    btn.disabled = false;
    const pass = res.length === checks.length && res.every(r => r.ok);
    const mine = step.checks.length, shown = res.filter((r, j) => !r.ok || j >= checks.length - mine);
    let extra = "";
    if (pass) {
      const cur = projState(id), last = k === n - 1;
      const fresh = !cur.done && k >= (cur.step || 0);
      S().proj[id] = Object.assign({}, cur, { code: files.js, step: Math.max(cur.step || 0, last ? k : k + 1) }, last ? { done: 1 } : {});
      if (fresh) { reward(last ? 100 : 30, btn); if (last) A.confetti(180); }
      A.checkAch(); A.save();
      const on = !u.lessons.length ? back.href : href(lang, nextUp(lang) ? nextUp(lang).page : "");
      extra = last ? `<div class="fb good"><b>You built it: ${esc(p.title)}!</b></div><div class="actions"><button class="btn pri" id="tpDl2">⬇ Download ${solo ? `the ${codeName} file` : "as a web page"}</button><a class="btn" href="${on}">Keep going →</a></div>`
        : `<div class="fb good"><b>Step ${k + 1} works!${fresh ? " +30 XP" : ""}</b></div><div class="actions"><button class="btn pri" id="tpGo">Step ${k + 2} →</button></div>`;
    } else { A.beep("bad"); extra = '<div class="fb bad"><b>Not yet. Read the note next to ✗ and try again.</b></div>'; }
    q("#tpRes").innerHTML = resultsHtml(shown) + extra;
    const go = q("#tpGo"); if (go) go.onclick = () => { viewProject(lang, app, u, k + 1, back); window.scrollTo(0, 0); };
    const dl = q("#tpDl2"); if (dl) dl.onclick = () => download(p.plain ? "My website" : p.title, files, helperOf(p), p.plain, solo && lang);
    run();
  };
  const changed = f => { saveFile(f); clearTimeout(deb); deb = setTimeout(() => { if (solo) return; try { guard(files.js); } catch (e) { return; } if (q("#tpView").isConnected) run(); }, 1200); };
  let ed;
  if (solo) { const box = bindEditor(q("#tpTask"), files.js, v => { files.js = v; changed("js"); }, check); ed = { refresh: () => { box.value = files.js; } }; }
  else ed = tabbedEditor(q("#tpTask"), files, step.tab || (lang === "html" || lang === "css" ? lang : "js"), changed, check);
  app.querySelectorAll("[data-step]").forEach(b => b.onclick = () => viewProject(lang, app, u, +b.dataset.step, back));
  q("#tpCheck").onclick = check;
  q("[data-explain]").onclick = () => A.explain(lang, `${p.title}, step ${k + 1}: ${step.title}. ${step.task.join(" ")}`, solo ? files.js : filesText(files), [q("#tpRes"), q("#tpOut .err") && q("#tpOut")]);
  q("#tpRun").onclick = () => { run(); if (innerWidth < 900) q(solo ? "#tpView" : "#tpView").scrollIntoView({ block: "center", behavior: "smooth" }); };
  q("#tpHint").onclick = () => q("#tpHintText").classList.toggle("hidden");
  q("#tpSol").onclick = e => { q("#tpSolBox").classList.remove("hidden"); e.target.remove(); };
  const use = () => { for (const [f] of FILES) if (solFiles[f] != null) { files[f] = solFiles[f]; saveFile(f); } ed.refresh(); run(); };
  q("#tpUse").onclick = () => !p.plain ? use() : A.modal('<h2>Replace your own page?</h2><p>The example answer is about someone else. It replaces what you wrote in this project.</p><div class="actions"><button class="btn" data-close>Keep mine</button><span class="sp"></span><button class="btn danger" id="tpYes">Use the example</button></div>', m => { m.querySelector("#tpYes").onclick = () => { A.closeModal(); use(); }; });
  q("#tpFresh").onclick = () => A.modal('<h2>Start this project over?</h2><p>Your code for this project is replaced with the starting code. Your XP stays.</p><div class="actions"><button class="btn" data-close>Cancel</button><span class="sp"></span><button class="btn danger" id="tpYes">Start over</button></div>', m => {
    m.querySelector("#tpYes").onclick = () => { const cur = Object.assign({}, projState(id)); delete cur.html; delete cur.css; delete cur.code; S().proj[id] = cur; try { localStorage.removeItem(storeKey); } catch (e) {} A.save(); A.closeModal(); viewProject(lang, app, u, 0, back); };
  });
  const dl = q("#tpDl"); if (dl) dl.onclick = () => download(p.plain ? "My website" : p.title, files, helperOf(p), p.plain, solo && lang);
  if (!solo) run();
}

/* ---------- Page Lab ---------- */
const BLANK = {
  html: '<h1>My page</h1>\n<p>Edit the three files and watch me change.</p>\n<button id="hello">Say hello</button>\n<p id="out"></p>\n',
  css: "h1 { color: var(--accent); }\n",
  js: 'document.querySelector("#hello").addEventListener("click", () => {\n  document.querySelector("#out").textContent = "Hello!";\n  console.log("clicked");\n});\n',
};
const HEALTH = [
  ["The scripts run without errors", async t => { await t.sleep(100); t.ok(!t.errors.length, t.errors[0]); }],
  ["The page has a heading", async t => t.ok(t.$("h1, h2"), "Add a heading such as <h1>.")],
  ["Every button has a name", async t => t.ok(t.$$("button").every(b => b.textContent.trim() || b.getAttribute("aria-label")), "Give each button some text or an aria-label.")],
  ["Every input has a label", async t => t.ok(t.$$("input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea").every(i => i.labels.length || i.getAttribute("aria-label")), "Add a <label> or an aria-label to each input.")],
  ["Every picture has a description", async t => t.ok(t.$$("img").every(i => i.hasAttribute("alt")), "Add alt text to each <img>.")],
];
/* the five guided projects: two small ones of their own, and three that are also path projects */
function guided(lang) {
  const unit = n => units(lang).find(u => u.n === n);
  const own = (P.guided || []).map(g => ({ key: g.key, id: `${lang}-${g.key}`, lessons: [], project: g }));
  return [...own, ...[["todo", 3], ["quiz", 1], ["weather", 4]].map(([key, n]) => ({ key, id: projId(lang, unit(n)), n, lessons: [], project: unit(n).project }))];
}
P.guidedList = guided;

function viewLabHome(lang, app) {
  app.innerHTML = `<section class="band"><div class="wrap tp">
    <div class="sechead"><div><h2>Page Lab</h2><p>Write HTML, CSS and JavaScript and see your page live, with a console and automatic checks. Your code runs in a sealed frame.</p></div></div>
    <a class="card tp-proj" href="#pagelab/free"><b>Blank page →</b><span>Build anything you like, then download it.</span></a>
    <h3>Guided projects</h3>
    <div class="grid">${guided(lang).map(g => { const st = projState(g.id), n = g.project.steps.length; return `<a class="tile" href="#pagelab/${g.key}"><h3>${esc(g.project.title)}</h3><p>${esc(g.project.blurb)}</p><div class="meta"><span>${st.done ? "Built ✓" : st.step ? `Step ${st.step + 1} of ${n}` : n + " steps"}</span></div><div class="pbar"><i style="width:${(st.done ? n : st.step || 0) / n * 100}%"></i></div></a>`; }).join("")}</div>
  </div></section>`;
}
function viewFree(lang, app) {
  const pages = S().pages, id = lang + "-free";
  const files = Object.assign({}, BLANK, pages[id]);
  app.innerHTML = `<section class="band"><div class="wrap tp">
    <div class="gtop"><a href="#pagelab" class="btn sm ghost">← Page Lab</a></div>
    <div class="tp-split">
      <div class="card" id="tpTask"><h3>Blank page</h3>${tabsHtml("Your code")}
        <div class="actions"><button class="btn pri" id="tpRun">▶ Run</button><button class="btn" id="tpCheck">Check my page</button>${A.explainBtn}<span class="sp"></span><button class="btn sm ghost" id="tpDl">⬇ Download</button></div>
        ${A.explainNote}
        <div id="tpRes" aria-live="polite"></div>
        <p class="status">Saved as you type. Ctrl/⌘ + Enter runs. <button class="linklike" id="tpFresh">Start over</button></p></div>
      <div class="card tp-side"><div class="previewlab">Live preview</div><div class="preview tp-view" id="tpView"></div><div class="previewlab">Console</div><div class="console hidden" id="tpOut" aria-live="polite"></div></div>
    </div></div></section>`;
  const q = s => app.querySelector(s);
  const item = () => ({ html: files.html, css: files.css });
  const run = () => live(item(), files.js, q("#tpView"), q("#tpOut"), "tropcode:store:" + id);
  let deb = 0;
  const ed = tabbedEditor(q("#tpTask"), files, "html", () => { pages[id] = Object.assign({}, files); A.save(); clearTimeout(deb); deb = setTimeout(() => { try { guard(files.js); } catch (e) { return; } if (q("#tpView").isConnected) run(); }, 900); }, run);
  q("#tpRun").onclick = () => { S().runs++; A.checkAch(); A.save(); run(); if (innerWidth < 900) q("#tpView").scrollIntoView({ block: "center", behavior: "smooth" }); };
  q("#tpCheck").onclick = async () => {
    const btn = q("#tpCheck"); btn.disabled = true; q("#tpRes").innerHTML = '<p class="status"><span class="spin"></span>Checking…</p>';
    const res = await runChecks(item(), files.js, HEALTH);
    if (!btn.isConnected) return;
    btn.disabled = false;
    const pass = res.length === HEALTH.length && res.every(r => r.ok);
    q("#tpRes").innerHTML = resultsHtml(res) + `<div class="fb ${pass ? "good" : "bad"}"><b>${pass ? "Your page is in good shape!" : "A few things to fix."}</b></div>`;
    A.beep(pass ? "good" : "bad"); if (pass) { pages.healthy = 1; A.checkAch(); A.save(); }
  };
  q("#tpDl").onclick = () => download("My page", files);
  q("[data-explain]").onclick = () => A.explain(lang, "My own web page, no set task.", filesText(files), [q("#tpRes"), q("#tpOut .err") && q("#tpOut")]);
  q("#tpFresh").onclick = () => A.modal('<h2>Start over?</h2><p>This replaces your blank-page code with the example.</p><div class="actions"><button class="btn" data-close>Cancel</button><span class="sp"></span><button class="btn danger" id="tpYes">Start over</button></div>', m => {
    m.querySelector("#tpYes").onclick = () => { delete pages[id]; try { localStorage.removeItem("tropcode:store:" + id); } catch (e) {} A.save(); A.closeModal(); viewFree(lang, app); };
  });
  run();
}
P.lab = (api, lang, sub, app) => {
  A = api; P.stop();
  if (sub === "free") return viewFree(lang, app);
  const g = sub && guided(lang).find(x => x.key === sub);
  if (g) return viewProject(lang, app, g, null, { href: "#pagelab", label: "Page Lab", tag: "Guided project" });
  viewLabHome(lang, app);
};

P.view = (api, lang, page, app) => {
  A = P.api = api; P.stop();
  if (page === "final" && lang === "css" && P.capstone) return viewProject(lang, app, { id: P.capstone.id, lessons: [], project: P.capstone }, null, { href: href(lang), label: "Path", tag: "Final project" });
  const x = (extras[lang] || []).find(u => u.n === page);
  if (x) return viewProject(lang, app, x, null, { href: href(lang), label: "Path", tag: "Extra project" });
  const m = String(page || "").match(/^(?:u(\d+)l(\d+)|p(\d+))$/);
  if (m) {
    const u = units(lang).find(x => x.n === +(m[1] || m[3]));
    if (u && m[1] && u.lessons[m[2] - 1]) return viewLesson(lang, app, u, m[2] - 1);
    if (u && m[3] && u.project) return viewProject(lang, app, u);
  }
  viewPath(lang, app);
};
P.stop = () => { if (stopLive) { stopLive(); stopLive = null; } };
P.final = (api, lang, sub, app) => {
  A = api; P.stop();
  const [l, n] = sub.split("/"), g = (P.finals[l] || [])[n - 1];
  if (!g) { location.hash = "#" + l + "-map"; return; }
  viewProject(l, app, { id: `${l}-final${n}`, lessons: [], project: g }, null, { href: `#${l}-map`, label: "Map", tag: "Final build" });
};
P.units = units;
P.carried = carried;
P.projectStart = projectStart;
})();
