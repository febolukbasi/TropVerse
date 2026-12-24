/* Lesson and project pages for languages that can't run in a browser. The map is the engine's own.
   Content: <lang>-u<n>.js calls TropPath.unit; <lang>-out.js holds output recorded from real runs.
   To add a language: an entry in LANGS below, its unit files, and it in STATIC in app.js. */
(function () {
"use strict";
const P = window.TropPath;
const recorded = P.recorded = P.recorded || {};
const LANGS = {
  java: {
    ext: ".java",
    steps: ["Install a free JDK (version 17 or newer) from `adoptium.net`.", "Put the downloaded `.java` files together in one new folder.", "Open a terminal in that folder and type `javac *.java`, then `java Main`."],
    keys: ["{", "}", "(", ")", ";", "\"", ".", "=", "+", "<", ">", "[", "]", "!", "&&", "||", "-", "*", "/", "%", "'", ",", ":", "->", "  "],
  },
  cs: {
    ext: ".cs",
    steps: ["Install the free .NET SDK (version 8 or newer) from `dotnet.microsoft.com/download`.", "Open a terminal and type `dotnet new console -o MyApp`. This makes a folder called `MyApp`.", "Put the downloaded `.cs` files in `MyApp`, replacing its `Program.cs`.", "Type `cd MyApp`, then `dotnet run`."],
    keys: ["{", "}", "(", ")", ";", "\"", ".", "=", "$", "+", "<", ">", "[", "]", "!", "&&", "||", "-", "*", "/", "%", "'", ",", ":", "?", "  "],
  },
  cpp: {
    ext: ".cpp",
    steps: ["Install a free C++ compiler. Windows: get MSYS2 from `msys2.org` and install its `g++` package. Mac: type `xcode-select --install` in Terminal. Linux: install `g++`.", "Put the downloaded files together in one new folder.", "Open a terminal in that folder and type `g++ -std=c++17 *.cpp -o app`, then `./app` (on Windows `.\\app`)."],
    keys: ["{", "}", "(", ")", ";", "<<", ">>", "\"", "::", ".", "=", "+", "<", ">", "[", "]", "&", "*", "!", "&&", "||", "-", "/", "%", "'", ",", ":", "->", "#", "  "],
  },
};
let A = null;
const DRAFTS = "tropcode:drafts";
const drafts = () => { try { return JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch (e) { return {}; } };
const setDraft = (id, v) => { const d = drafts(); d[id] = v; try { localStorage.setItem(DRAFTS, JSON.stringify(d)); } catch (e) {} };
const S = () => A.state();
const esc = s => A.esc(s);
const rich = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const href = (lang, page) => `#${lang}-path${page ? "/" + page : ""}`;
const units = lang => (P.paths[lang] || []).slice().sort((a, b) => a.n - b.n);
const out = (lang, key) => (recorded[lang] || {})[key];
const lessonDone = id => !!(S().path || {})[id];
const projState = id => (S().proj || {})[id] || {};

function reward(xp, el) {
  A.addXP(xp, el); A.beep("good");
  if (window.TropVerse && TropVerse.award) TropVerse.award("tropcode", Math.max(5, Math.round(xp / 3)), "TropCode");
}
const notRun = name => `<p class="status">${name} can't run on this page. Your code is checked by reading it, so run it on your computer to see your own output.</p>`;
const outputBlock = (label, text, input) => text == null ? "" : `${input ? `<div class="previewlab">Typed in</div><pre class="code">${esc(input.replace(/\n$/, ""))}</pre>` : ""}<div class="previewlab">${label}</div><div class="console"><div${text ? ' translate="no"' : ""}>${esc(text.replace(/\n$/, "")) || "(prints nothing)"}</div></div>`;
const results = res => `<ul class="checks">${res.map(r => `<li><span class="${r.ok ? "pass" : "fail"}">${r.ok ? "✓" : "✗"}</span><div>${esc(r.label)}${r.ok ? "" : `<small>${esc(r.msg)}</small>`}</div></li>`).join("")}</ul>`;

function editorHtml(lang, label) {
  return `<div class="tp-keys" aria-label="Insert a symbol">${LANGS[lang].keys.map(k => `<button type="button" data-k="${esc(k)}">${k === "  " ? "Tab" : esc(k)}</button>`).join("")}</div>
  <textarea class="editor tp-ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${esc(label)}"></textarea>`;
}
function bindEditor(box, onInput, run) {
  const ed = box.querySelector(".tp-ed");
  const set = v => { ed.value = v; ed.rows = Math.max(9, Math.min(24, v.split("\n").length + 2)); };
  ed.oninput = () => onInput(ed.value);
  box.querySelectorAll("[data-k]").forEach(b => {
    b.onpointerdown = e => e.preventDefault(); // keep the keyboard open
    b.onclick = () => { ed.focus(); ed.setRangeText(b.dataset.k, ed.selectionStart, ed.selectionEnd, "end"); onInput(ed.value); };
  });
  A.editorKeys(ed, run, "    ");
  return { ed, set };
}

function lessonPage(lang, app, u, i) {
  const l = u.lessons[i], id = `${lang}-u${u.n}l${i + 1}`, key = `u${u.n}l${i + 1}`, name = A.LANGS[lang].name;
  const next = i + 1 < u.lessons.length ? { page: `u${u.n}l${i + 2}`, label: "Next lesson" } : u.project ? { page: "p" + u.n, label: "Build the project: " + u.project.title } : { page: "", label: "Back to the path" };
  const set = window.TropPractice && TropPractice.lessons[lang + "-" + key];
  const solved = set ? set.filter(e => S().s[e.id]).length : 0;
  app.innerHTML = `<section class="band"><div class="wrap tp tp-narrow">
    <div class="gtop"><a href="${href(lang)}" class="btn sm ghost">← Path</a><span class="status">Unit ${u.n} · lesson ${i + 1} of ${u.lessons.length}</span></div>
    <div class="card lesson"><h2>${esc(l.t)}</h2>${l.body.map(p => `<p>${rich(p)}</p>`).join("")}
      <pre class="code">${A.hlCode(l.ex, lang)}</pre>
      <button class="btn sm" id="tpEx">Show what it prints</button>
      <div class="hidden" id="tpExOut">${outputBlock("Recorded from a real run of this example", out(lang, key + ".ex"), l.exIn)}</div></div>
    <div class="card" id="tpTask"><div class="qhead"><span class="pill l1">Your turn</span>${lessonDone(id) ? '<span class="pass">✓ done</span>' : "<span>+20 XP</span>"}</div>
      <p>${rich(l.task)}</p>
      ${editorHtml(lang, "Your code")}
      <div class="actions"><button class="btn pri" id="tpCheck">Check</button>${A.explainBtn}<span class="sp"></span><button class="btn sm ghost" id="tpHint">Hint</button><button class="btn sm ghost" id="tpReset">Reset</button></div>
      ${A.explainNote}
      <p class="note hidden" id="tpHintText">${rich(l.hint)}</p>
      <div id="tpRes" aria-live="polite"></div>
      ${notRun(name)}
      <div class="reveal"><button class="btn sm ghost" id="tpSol">Show one solution</button><div class="hidden" id="tpSolText"><pre class="code">${A.hlCode(l.sol, lang)}</pre>${outputBlock("What this solution prints (recorded from a real run)", out(lang, key), l.input)}</div></div>
      ${set ? `<p style="margin-top:14px"><a class="btn" href="#${lang}-practice/${key}">Practise in the games · ${solved}/${set.length}</a></p>` : ""}
      <div class="actions"><a class="btn" id="tpNext" href="${href(lang, next.page)}">${esc(next.label)} →</a></div>
    </div></div></section>`;
  const q = s => app.querySelector(s);
  const check = () => {
    S().runs++;
    const res = P.staticCheck.run(ed.value, l.checks, lang), pass = res.every(r => r.ok);
    let msg = "Not yet. Read the note next to ✗ and try again.";
    if (pass) {
      msg = "Your code has what the task asks for.";
      if (!lessonDone(id)) { S().path[id] = 1; reward(20, q("#tpCheck")); msg += " +20 XP"; A.checkAch(); }
      q("#tpNext").classList.add("pri");
    } else A.beep("bad");
    A.save();
    q("#tpRes").innerHTML = results(res) + `<div class="fb ${pass ? "good" : "bad"}"><b>${msg}</b></div>` + (pass ? outputBlock("What the model solution prints (your code wasn't run)", out(lang, key), l.input) : "");
  };
  const { ed, set: put } = bindEditor(q("#tpTask"), v => setDraft(id, v), check);
  put(drafts()[id] ?? l.start);
  q("[data-explain]").onclick = () => A.explain(lang, l.t + ". " + l.task, ed.value, [q("#tpRes")]);
  q("#tpEx").onclick = () => q("#tpExOut").classList.toggle("hidden");
  q("#tpCheck").onclick = check;
  q("#tpHint").onclick = () => q("#tpHintText").classList.toggle("hidden");
  q("#tpReset").onclick = () => { put(l.start); setDraft(id, l.start); };
  q("#tpSol").onclick = e => { q("#tpSolText").classList.remove("hidden"); e.target.remove(); };
}

function save(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
/* The model answer after step k: each step lists only the files it changes. */
const solutionAt = (p, k) => Object.assign({}, p.start, ...p.steps.slice(0, k + 1).map(s => s.files));
P.staticSolution = solutionAt;

function projectPage(lang, app, u, at) {
  const p = u.project, id = `${lang}-p${u.n}`, n = p.steps.length, name = A.LANGS[lang].name;
  const st = projState(id), reached = st.done ? n - 1 : Math.min(st.step || 0, n - 1);
  const k = at == null ? reached : at, step = p.steps[k];
  const files = Object.assign({}, p.start, st.files);
  // a file that first appears in this step gets an empty tab
  for (const s of p.steps.slice(0, k + 1)) for (const f in s.files) if (files[f] == null) files[f] = "";
  const names = Object.keys(files);
  let cur = names.includes(step.tab) ? step.tab : names[0];
  const unfinished = u.lessons.filter((l, i) => !lessonDone(`${lang}-u${u.n}l${i + 1}`)).length;
  const sol = solutionAt(p, k);
  app.innerHTML = `<section class="band"><div class="wrap tp tp-narrow">
    <div class="gtop"><a href="${href(lang)}" class="btn sm ghost">← Path</a><span class="status">${u.lessons.length ? "Project " + u.n : "Extra project"}</span></div>
    <div class="sechead"><div><h2>${esc(p.title)}</h2><p>${esc(p.intro)}</p></div></div>
    ${unfinished ? `<p class="note">This project uses the lessons in unit ${u.n}. You have ${unfinished} left, so <a href="${href(lang)}">do those first</a> if a step feels hard.</p>` : ""}
    <div class="tp-steps">${p.steps.map((s, j) => `<button data-step="${j}" class="${j === k ? "on" : ""} ${st.done || j < reached ? "ok" : ""}" ${j > reached ? "disabled" : ""} aria-label="Step ${j + 1}">${st.done || j < reached ? "✓" : j + 1}</button>`).join("")}</div>
    <div class="card" id="tpTask"><h3>Step ${k + 1} of ${n}: ${esc(step.title)}</h3>${step.task.map(t => `<p>${rich(t)}</p>`).join("")}
      <div class="seg tp-tabs" role="tablist" aria-label="File">${names.map(f => `<button type="button" role="tab" data-file="${esc(f)}">${esc(f)}</button>`).join("")}</div>
      ${editorHtml(lang, "Your project code")}
      <div class="actions"><button class="btn pri" id="tpCheck">Check step ${k + 1}</button>${A.explainBtn}<span class="sp"></span><button class="btn sm ghost" id="tpHint">Hint</button></div>
      ${A.explainNote}
      <p class="note hidden" id="tpHintText">${rich(step.hint)}</p>
      <div id="tpRes" aria-live="polite"></div>
      ${notRun(name)}
      <div class="reveal"><button class="btn sm ghost" id="tpSol">Stuck? Show the solution</button>
        <div class="hidden" id="tpSolBox">${Object.keys(step.files).map(f => `<div class="previewlab">${esc(f)}</div><pre class="code">${A.hlCode(sol[f], lang)}</pre>`).join("")}<button class="btn sm" id="tpUse">Put this in my editor</button></div></div>
      <p class="status">Your code is saved as you type and carries over to the next step. <button class="linklike" id="tpFresh">Start the project over</button></p>
    </div>
    <div class="card"><h3>Run it on your computer</h3>
      <ol>${LANGS[lang].steps.map(s => `<li>${rich(s)}</li>`).join("")}</ol>
      <div class="actions">${names.map(f => `<button class="btn sm" data-dl="${esc(f)}">⬇ ${esc(f)}</button>`).join("")}</div>
      ${outputBlock(`What the model solution prints after step ${k + 1} (recorded from a real run)`, out(lang, `p${u.n}s${k + 1}`), step.input)}
    </div></div></section>`;
  const q = s => app.querySelector(s);
  const keep = () => { S().proj[id] = Object.assign({}, projState(id), { files: Object.assign({}, files) }); A.save(); };
  const { ed, set: put } = bindEditor(q("#tpTask"), v => { files[cur] = v; keep(); }, () => check());
  const tabs = Array.from(app.querySelectorAll("[data-file]"));
  const show = f => { cur = f; put(files[f]); ed.setAttribute("aria-label", f + " editor"); tabs.forEach(t => { const on = t.dataset.file === f; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); }); };
  tabs.forEach(t => t.onclick = () => show(t.dataset.file));
  function check() {
    S().runs++;
    // each file is checked for slips on its own, then the step's rules read all of them together
    const slip = Object.keys(files).map(f => { const m = P.staticCheck.problems(files[f], lang); return m && `${f}: ${m}`; }).filter(Boolean)[0];
    const res = P.staticCheck.run(Object.values(files).join("\n"), step.checks, lang);
    if (slip) res[0] = Object.assign(res[0], { ok: false, msg: slip });
    const pass = res.every(r => r.ok);
    let extra = "";
    if (pass) {
      const was = projState(id), last = k === n - 1, fresh = !was.done && k >= (was.step || 0);
      S().proj[id] = Object.assign({}, was, { files: Object.assign({}, files), step: Math.max(was.step || 0, last ? k : k + 1) }, last ? { done: 1 } : {});
      if (fresh) { reward(last ? 100 : 30, q("#tpCheck")); if (last) A.confetti(180); }
      A.checkAch();
      extra = last ? `<div class="fb good"><b>You built it: ${esc(p.title)}!</b> Download the files below and run it.</div><div class="actions"><a class="btn pri" href="${href(lang)}">Back to the path →</a></div>`
        : `<div class="fb good"><b>Step ${k + 1} has what it needs.${fresh ? " +30 XP" : ""}</b></div><div class="actions"><button class="btn pri" id="tpGo">Step ${k + 2} →</button></div>`;
    } else { A.beep("bad"); extra = '<div class="fb bad"><b>Not yet. Read the note next to ✗ and try again.</b></div>'; }
    A.save();
    q("#tpRes").innerHTML = results(res) + extra;
    const go = q("#tpGo"); if (go) go.onclick = () => { projectPage(lang, app, u, k + 1); window.scrollTo(0, 0); };
  }
  show(cur);
  app.querySelectorAll("[data-step]").forEach(b => b.onclick = () => projectPage(lang, app, u, +b.dataset.step));
  app.querySelectorAll("[data-dl]").forEach(b => b.onclick = () => save(b.dataset.dl, files[b.dataset.dl]));
  q("#tpCheck").onclick = check;
  q("[data-explain]").onclick = () => A.explain(lang, `${p.title}, step ${k + 1}: ${step.title}. ${step.task.join(" ")}`, Object.entries(files).map(([f, v]) => `// ${f}\n${v}`).join("\n"), [q("#tpRes")]);
  q("#tpHint").onclick = () => q("#tpHintText").classList.toggle("hidden");
  q("#tpSol").onclick = e => { q("#tpSolBox").classList.remove("hidden"); e.target.remove(); };
  q("#tpUse").onclick = () => { for (const f in step.files) files[f] = sol[f]; keep(); show(Object.keys(step.files)[0]); };
  q("#tpFresh").onclick = () => A.modal('<h2>Start this project over?</h2><p>Your code for this project is replaced with the starting code. Your XP stays.</p><div class="actions"><button class="btn" data-close>Cancel</button><span class="sp"></span><button class="btn danger" id="tpYes">Start over</button></div>', m => {
    m.querySelector("#tpYes").onclick = () => { const was = Object.assign({}, projState(id)); delete was.files; S().proj[id] = was; A.save(); A.closeModal(); projectPage(lang, app, u, 0); };
  });
}

/* take over lesson and project pages for these languages; everything else stays with the engine */
const view = P.view;
P.view = (api, lang, page, app) => {
  if (!LANGS[lang]) return view(api, lang, page, app);
  A = api; P.stop();
  const m = String(page || "").match(/^(?:u(\d+)l(\d+)|p(\d+))$/);
  const u = m && units(lang).find(x => x.n === +(m[1] || m[3]));
  if (u && m[1] && u.lessons[m[2] - 1]) return lessonPage(lang, app, u, m[2] - 1);
  if (u && m[3] && u.project) return projectPage(lang, app, u);
  const x = (P.extras[lang] || []).find(e => e.n === page);
  if (x) return projectPage(lang, app, x);
  view(api, lang, page, app);
  // the earlier three-chapter map and its finals stay reachable
  const note = app.querySelector(".wrap.tp > p.status");
  if (note) note.insertAdjacentHTML("beforeend", ` Your earlier chapter finals are on the <a href="#${lang}-map">chapter map</a>.`);
};
})();
