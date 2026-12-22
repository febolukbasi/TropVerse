/* TropCode learning path: lessons that lead into projects.
   Loaded only when a path is opened. Content lives in <lang>-u<n>.js (TropPath.unit).
   Learner code always runs in a sandboxed iframe (opaque origin), so it can't read or change
   anything saved by TropVerse. Loops and functions get a time guard so a mistake can't freeze the page. */
(function () {
"use strict";
const P = window.TropPath = window.TropPath || {};
const paths = P.paths = P.paths || {};
P.unit = (lang, u) => { (paths[lang] = paths[lang] || []).push(u); };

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
  // a form that isn't stopped would reload the preview; this runs after the learner's own listeners
  addEventListener("submit", e => e.preventDefault());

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
  try { js = guard(o.js || ""); }
  catch (e) { syntax = "SyntaxError: " + e.message.replace(/\s*\((\d+):(\d+)\)$/, " (line $1)"); }
  const cfg = { id, check: !!o.check, mock: o.mock || null, store: o.store || {}, offset: 0, lines: (o.js || "").split("\n").length };
  const head = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${o.theme || ""}${o.css || ""}</style></head><body>${o.html || ""}\n`;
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
const newFrame = () => { const f = document.createElement("iframe"); f.setAttribute("sandbox", "allow-scripts allow-forms"); return f; };

/* Run one check in its own hidden frame. */
function runCheck(item, code, check) {
  const [label, fn, opts = {}] = check;
  const doc = buildDoc(Object.assign(parts(item, code), { check: fn.toString(), mock: opts.mock, store: opts.store }));
  if (doc.syntax) return Promise.resolve({ label, ok: false, msg: doc.syntax });
  return new Promise(resolve => {
    const f = newFrame(); f.className = "tp-hidden"; f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
    let off, done = false;
    const end = r => { if (done) return; done = true; clearTimeout(to); off(); f.remove(); resolve(Object.assign({ label }, r)); };
    const to = setTimeout(() => end({ ok: false, msg: "This took too long. Is something waiting for ever, or looping?" }), 6000);
    off = mountFrame(doc, f, m => { if (m.result) end(m.result); });
    document.body.appendChild(f);
  });
}
/* `code` replaces one of the page's files: the script by default, or html/css for those paths. */
function parts(item, code) {
  const p = { html: item.html || "", css: item.css || "", js: item.js || "" };
  p[item.file || "js"] = code;
  return p;
}
async function runChecks(item, code, checks) {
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

function themeCss() {
  const s = getComputedStyle(document.body), v = (n, d) => (s.getPropertyValue(n) || "").trim() || d;
  const dark = document.documentElement.dataset.theme !== "light";
  return `:root{color-scheme:${dark ? "dark" : "light"};--bg:${v("--card", "#151b20")};--panel:${v("--card2", "#1b2329")};--ink:${v("--ink", "#d9e2de")};--line:${v("--line", "#26313a")};--accent:${v("--accent", "#5bb5a2")};--accent-ink:${v("--accent-ink", "#0c1f1b")};--bad:#d47a6a}
*{box-sizing:border-box}body{margin:0;padding:14px;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,sans-serif;overflow-wrap:anywhere}
button,input,select{font:inherit;color:inherit;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 12px;min-height:40px;max-width:100%}
button{cursor:pointer}input[type=checkbox]{min-height:0}h1,h2,h3{line-height:1.2;margin:0 0 10px}
`;
}

/* A visible preview + console for `code`. */
function live(item, code, frameBox, consoleBox, storeKey) {
  if (stopLive) stopLive();
  consoleBox.textContent = ""; consoleBox.classList.add("hidden");
  let store = {};
  if (storeKey) { try { store = JSON.parse(localStorage.getItem(storeKey)) || {}; } catch (e) {} }
  const doc = buildDoc(Object.assign(parts(item, code), { theme: themeCss(), store }));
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
function editorHtml(label) {
  return `<div class="tp-keys" aria-label="Insert a symbol">${["{", "}", "(", ")", "[", "]", "=", "=>", "\"", "`", "${}", ";", "<", ">", "+", "!", "&&", "||", "  "].map(k => `<button type="button" data-k="${esc(k)}">${k === "  " ? "Tab" : esc(k)}</button>`).join("")}</div>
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
  A.editorKeys(ed, run, "  ");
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
  const us = units(lang), c = P.counts(lang), next = nextUp(lang);
  const done = us.reduce((a, u) => a + unitDone(lang, u), 0), pdone = us.filter(u => u.project && projState(projId(lang, u)).done).length;
  const open = next ? +next.page.match(/\d+/)[0] : 1;
  app.innerHTML = `<section class="band"><div class="wrap tp">
    <div class="gtop"><a href="#${lang}" class="btn sm ghost">← ${esc(A.LANGS[lang].name)}</a></div>
    <div class="sechead"><div><h2>${esc(A.LANGS[lang].name)} path</h2><p>${c.lessons} lessons and ${c.projects} real projects. Each project uses the lessons before it, and you keep what you build.</p></div></div>
    <div class="card tp-top"><div><b>${done}/${c.lessons} lessons · ${pdone}/${c.projects} projects</b><div class="pbar"><i style="width:${(done + pdone) / (c.lessons + c.projects) * 100}%"></i></div></div>
      ${next ? `<a class="btn pri" href="${href(lang, next.page)}">${done || pdone ? "Continue" : "Start"}: ${esc(next.label)} →</a>` : "<b class=\"pass\">Path complete. Amazing work!</b>"}</div>
    ${us.map(u => {
      const d = unitDone(lang, u), st = u.project ? projState(projId(lang, u)) : {};
      return `<details class="card tp-unit" ${u.n === open ? "open" : ""}><summary><span class="tp-num">${u.n}</span><span><b>${esc(u.title)}</b><small>${esc(u.blurb)}</small></span><span class="tp-count">${d}/${u.lessons.length}${st.done ? " ★" : ""}</span></summary>
        <ol>${u.lessons.map((l, i) => `<li><a href="${href(lang, `u${u.n}l${i + 1}`)}"><span>${i + 1}. ${esc(l.t)}</span><span class="pass">${lessonDone(lessonId(lang, u, i)) ? "✓" : ""}</span></a></li>`).join("")}</ol>
        ${u.project ? `<a class="tp-proj" href="${href(lang, "p" + u.n)}"><small>Project ${u.n}${st.done ? " · built ✓" : st.step ? ` · step ${st.step + 1} of ${u.project.steps.length}` : ""}</small><b>${esc(u.project.title)}</b><span>${esc(u.project.blurb)}</span></a>` : ""}
      </details>`;
    }).join("")}
    <p class="status">Prefer a quick overview? <a href="#${lang}-learn">Short lessons and glossary</a>.</p>
  </div></section>`;
}

/* link to the lesson's eight exercises */
function practice(lang, lesson) {
  const set = window.TropPractice && window.TropPractice.lessons[lesson];
  if (!set) return "";
  const solved = set.filter(e => S().s[e.id]).length;
  return `<p style="margin-top:14px"><a class="btn" href="#${lang}-practice/${lesson}">Practise in the games · ${solved}/${set.length}</a></p>`;
}
function viewLesson(lang, app, u, i) {
  const l = u.lessons[i], id = lessonId(lang, u, i);
  const next = i + 1 < u.lessons.length ? { page: `u${u.n}l${i + 2}`, label: "Next lesson" } : u.project ? { page: "p" + u.n, label: "Build the project: " + u.project.title } : { page: "", label: "Back to the path" };
  app.innerHTML = `<section class="band"><div class="wrap tp tp-narrow">
    <div class="gtop"><a href="${href(lang)}" class="btn sm ghost">← Path</a><span class="status">Unit ${u.n} · lesson ${i + 1} of ${u.lessons.length}</span></div>
    <div class="card lesson"><h2>${esc(l.t)}</h2>${l.body.map(p => `<p>${rich(p)}</p>`).join("")}
      <pre class="code">${A.hlCode(l.ex, lang)}</pre>
      <button class="btn sm" id="tpEx">▶ Run this example</button>
      <div class="preview tp-view hidden" id="tpExView"></div><div class="console hidden" id="tpExOut"></div></div>
    <div class="card" id="tpTask"><div class="qhead"><span class="pill l1">Your turn</span>${lessonDone(id) ? '<span class="pass">✓ done</span>' : "<span>+20 XP</span>"}</div>
      <p>${rich(l.task)}</p>
      ${l.html ? `<div class="previewlab">The page you're working with</div><pre class="code">${A.hlCode(l.html, "html")}</pre>` : ""}
      ${editorHtml("Your code")}
      <div class="actions"><button class="btn pri" id="tpCheck">Check</button><button class="btn" id="tpRun">▶ Run</button><span class="sp"></span><button class="btn sm ghost" id="tpHint">Hint</button><button class="btn sm ghost" id="tpReset">Reset</button></div>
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
  q("#tpEx").onclick = () => live(l, l.ex, q("#tpExView"), q("#tpExOut"));
  q("#tpCheck").onclick = check; q("#tpRun").onclick = run;
  q("#tpHint").onclick = () => q("#tpHintText").classList.toggle("hidden");
  q("#tpReset").onclick = () => { ed.value = l.start; setDraft(id, l.start); };
  q("#tpSol").onclick = e => { q("#tpSolText").classList.remove("hidden"); e.target.remove(); };
}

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
function download(lang, u, code) {
  const p = u.project, f = p.file || "js";
  const html = f === "html" ? code : p.html, css = f === "css" ? code : p.css || "", js = f === "js" ? code : p.js || "";
  const theme = themeCss();
  const page = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${p.title}</title>\n<style>\n${theme}${css}\n</style>\n</head>\n<body>\n${html}\n<script>\n${escScript(js)}\n</scr` + `ipt>\n</body>\n</html>\n`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([page], { type: "text/html" }));
  a.download = p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

function viewProject(lang, app, u, at) {
  const p = u.project, id = projId(lang, u), st = projState(id), n = p.steps.length;
  const reached = st.done ? n - 1 : Math.min(st.step || 0, n - 1);
  const k = at == null ? reached : at, step = p.steps[k];
  const storeKey = "tropcode:store:" + id;
  const unfinished = u.lessons.length - unitDone(lang, u);
  const saveCode = code => { S().proj[id] = Object.assign({}, projState(id), { code }); A.save(); };
  app.innerHTML = `<section class="band"><div class="wrap tp">
    <div class="gtop"><a href="${href(lang)}" class="btn sm ghost">← Path</a><span class="status">Project ${u.n}</span></div>
    <div class="sechead"><div><h2>${esc(p.title)}</h2><p>${esc(p.intro)}</p></div></div>
    ${unfinished ? `<p class="note">This project uses the lessons in unit ${u.n}. You have ${unfinished} left, so <a href="${href(lang)}">do those first</a> if a step feels hard.</p>` : ""}
    <div class="tp-steps">${p.steps.map((s, j) => `<button data-step="${j}" class="${j === k ? "on" : ""} ${st.done || j < reached ? "ok" : ""}" ${j > reached ? "disabled" : ""} aria-label="Step ${j + 1}">${st.done || j < reached ? "✓" : j + 1}</button>`).join("")}</div>
    <div class="tp-split">
      <div class="card" id="tpTask"><h3>Step ${k + 1} of ${n}: ${esc(step.title)}</h3>${step.task.map(t => `<p>${rich(t)}</p>`).join("")}
        ${editorHtml("Your project code")}
        <div class="actions"><button class="btn pri" id="tpCheck">Check step ${k + 1}</button><button class="btn" id="tpRun">▶ Run</button><span class="sp"></span><button class="btn sm ghost" id="tpHint">Hint</button></div>
        <p class="note hidden" id="tpHintText">${rich(step.hint)}</p>
        <div id="tpRes" aria-live="polite"></div>
        <div class="reveal"><button class="btn sm ghost" id="tpSol">Stuck? Show the solution</button>
          <div class="hidden" id="tpSolBox"><pre class="code">${A.hlCode(step.sol, "js")}</pre><button class="btn sm" id="tpUse">Put this in my editor</button></div></div>
        <p class="status">Your code is saved as you type and carries over to the next step. <button class="linklike" id="tpFresh">Start the project over</button></p>
      </div>
      <div class="card tp-side"><div class="previewlab">Live preview</div><div class="preview tp-view" id="tpView"></div><div class="console hidden" id="tpOut"></div>
        ${p.live ? `<p class="status">${esc(p.live)}</p>` : ""}
        <div class="previewlab">The page (already written for you)</div><pre class="code">${A.hlCode(p.html.replace(/\s*<script>[\s\S]*<\/script>/, ""), "html")}</pre>
        ${st.done ? '<button class="btn" id="tpDl">⬇ Download as a web page</button>' : ""}</div>
    </div></div></section>`;
  const q = s => app.querySelector(s);
  const item = p;
  const run = () => live(item, ed.value, q("#tpView"), q("#tpOut"), storeKey);
  let deb = 0;
  const check = async () => {
    const btn = q("#tpCheck"); btn.disabled = true; S().runs++; saveCode(ed.value);
    q("#tpRes").innerHTML = '<p class="status"><span class="spin"></span>Checking…</p>';
    // earlier steps are checked too, so a new step can't quietly break an old one
    const checks = p.steps.slice(0, k + 1).flatMap(s => s.checks);
    const res = await runChecks(item, ed.value, checks);
    if (!btn.isConnected) return;
    btn.disabled = false;
    const pass = res.length === checks.length && res.every(r => r.ok);
    const mine = step.checks.length, shown = res.filter((r, j) => !r.ok || j >= checks.length - mine);
    let extra = "";
    if (pass) {
      const cur = projState(id), last = k === n - 1;
      const fresh = !cur.done && k >= (cur.step || 0);
      S().proj[id] = Object.assign({}, cur, { code: ed.value, step: Math.max(cur.step || 0, last ? k : k + 1) }, last ? { done: 1 } : {});
      if (fresh) { reward(last ? 100 : 30, btn); if (last) A.confetti(180); }
      A.checkAch(); A.save();
      extra = last ? `<div class="fb good"><b>You built it: ${esc(p.title)}!</b></div><div class="actions"><button class="btn pri" id="tpDl2">⬇ Download as a web page</button><a class="btn" href="${href(lang, nextUp(lang) ? nextUp(lang).page : "")}">Keep going →</a></div>`
        : `<div class="fb good"><b>Step ${k + 1} works!${fresh ? " +30 XP" : ""}</b></div><div class="actions"><button class="btn pri" id="tpGo">Step ${k + 2} →</button></div>`;
    } else { A.beep("bad"); extra = '<div class="fb bad"><b>Not yet. Read the note next to ✗ and try again.</b></div>'; }
    q("#tpRes").innerHTML = resultsHtml(shown) + extra;
    const go = q("#tpGo"); if (go) go.onclick = () => { viewProject(lang, app, u, k + 1); window.scrollTo(0, 0); };
    const dl = q("#tpDl2"); if (dl) dl.onclick = () => download(lang, u, ed.value);
    run();
  };
  const ed = bindEditor(q("#tpTask"), st.code ?? projectStart(lang, u), v => { saveCode(v); clearTimeout(deb); deb = setTimeout(() => { try { guard(v); } catch (e) { return; } if (ed.isConnected) run(); }, 1200); }, check);
  app.querySelectorAll("[data-step]").forEach(b => b.onclick = () => viewProject(lang, app, u, +b.dataset.step));
  q("#tpCheck").onclick = check;
  q("#tpRun").onclick = () => { run(); if (innerWidth < 900) q("#tpView").scrollIntoView({ block: "center", behavior: "smooth" }); };
  q("#tpHint").onclick = () => q("#tpHintText").classList.toggle("hidden");
  q("#tpSol").onclick = e => { q("#tpSolBox").classList.remove("hidden"); e.target.remove(); };
  q("#tpUse").onclick = () => { ed.value = step.sol; ed.oninput(); };
  q("#tpFresh").onclick = () => A.modal('<h2>Start this project over?</h2><p>Your code for this project is replaced with the starting code. Your XP stays.</p><div class="actions"><button class="btn" data-close>Cancel</button><span class="sp"></span><button class="btn danger" id="tpYes">Start over</button></div>', m => {
    m.querySelector("#tpYes").onclick = () => { S().proj[id] = Object.assign({}, projState(id), { code: projectStart(lang, u) }); try { localStorage.removeItem(storeKey); } catch (e) {} A.save(); A.closeModal(); viewProject(lang, app, u, 0); };
  });
  const dl = q("#tpDl"); if (dl) dl.onclick = () => download(lang, u, ed.value);
  run();
}

P.view = (api, lang, page, app) => {
  A = api; P.stop();
  const m = String(page || "").match(/^(?:u(\d+)l(\d+)|p(\d+))$/);
  if (m) {
    const u = units(lang).find(x => x.n === +(m[1] || m[3]));
    if (u && m[1] && u.lessons[m[2] - 1]) return viewLesson(lang, app, u, m[2] - 1);
    if (u && m[3] && u.project) return viewProject(lang, app, u);
  }
  viewPath(lang, app);
};
P.stop = () => { if (stopLive) { stopLive(); stopLive = null; } };
P.units = units;
P.projectStart = projectStart;
})();
