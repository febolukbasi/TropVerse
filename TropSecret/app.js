/* TropSecret: the frame. Sections register with TS.add(); this draws the home page, routes, keeps progress and runs quizzes.
   localStorage "tropsecret.v1" = { done: { "l:morse": ms, … } }, synced with the account. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropsecret.v1";
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const btn = (label, cls, on) => { const b = el("button", "tv-btn" + (cls ? " " + cls : ""), label); b.type = "button"; if (on) b.addEventListener("click", on); return b; };
  const card = (html, cls) => el("section", "tv-card tv-card--pad" + (cls ? " " + cls : ""), html);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  const shuffle = (a) => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = rand(i + 1); [c[i], c[j]] = [c[j], c[i]]; } return c; };

  /* ---- progress and agent rank ---- */
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const done = () => obj(obj(TV.load(KEY, {})).done);
  const POINTS = { l: 10, m: 10, s: 10, c: 40 }; // lesson, mission, survival, case
  const RANKS = [["Recruit", 0], ["Trainee", 20], ["Field Agent", 60], ["Operative", 110], ["Senior Agent", 200], ["Spymaster", 300], ["Shadow Agent", 420], ["Spy Chief", 580], ["Legend", 750]];
  const points = () => Object.keys(done()).reduce((a, k) => a + (POINTS[k[0]] || 0), 0);
  const rank = (p = points()) => {
    let i = 0;
    while (i + 1 < RANKS.length && p >= RANKS[i + 1][1]) i++;
    return { i, name: RANKS[i][0], next: RANKS[i + 1] || null, points: p };
  };
  function complete(id, what) {
    if (done()[id]) return;
    const before = rank().i;
    TV.save(KEY, Object.assign({}, obj(TV.load(KEY, {})), { done: Object.assign({}, done(), { [id]: Date.now() }) }));
    if (!done()[id]) return TV.toast("Couldn't save: this browser's storage is full or blocked", 4000);
    TV.log("tropsecret", "Passed a spy lesson", what);
    TV.award("tropsecret", POINTS[id[0]] || 10, what);
    if (rank().i > before) TV.toast(`Promoted: you are now ${rank().name}`, 5000);
  }

  /* ---- quiz: make() gives { q: html, a: "answer", options?: [..], setup?(node) } ---- */
  const tidy = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}.\-·]/gu, "");
  function quiz(box, o) {
    const n = o.n || 10, pass = o.pass || Math.ceil(n * 0.8);
    let i = 0, right = 0, seen = new Set();
    const code = String(o.id).startsWith("l:");
    const start = () => {
      box.innerHTML = `<h3>${o.title || "Practice"}</h3><p>${n} questions. Get ${pass} right to pass.${o.id && done()[o.id] ? " <b>You have passed this one ✓</b>" : ""}</p>`;
      box.append(btn("Start", "tv-btn--primary", () => { i = 0; right = 0; seen = new Set(); ask(); }));
    };
    function ask() {
      let t = o.make(i);
      for (let k = 0; k < 20 && seen.has(t.q + t.a); k++) t = o.make(i);
      seen.add(t.q + t.a);
      box.innerHTML = `<h3>Question ${i + 1} of ${n} <span class="ts-score">${right} right</span></h3><div class="ts-q">${t.q}</div>`;
      const say = el("p", "ts-say"); say.setAttribute("role", "status");
      let answered = false;
      const answer = (value) => {
        if (answered) return;
        answered = true;
        const ok = tidy(value) === tidy(t.a);
        if (ok) right++;
        say.innerHTML = ok ? '<b class="ts-ok">✓ Right.</b>' : `<b class="ts-no">✗ Not quite.</b> The answer is <b${code ? ' translate="no"' : ""}>${esc(t.a)}</b>.`;
        box.querySelectorAll(".ts-opts button, .ts-type input, .ts-type button").forEach((b) => { b.disabled = true; });
        const next = btn(i + 1 < n ? "Next →" : "See result", "tv-btn--primary", () => { i++; if (i < n) ask(); else end(); });
        box.append(next);
        next.focus({ preventScroll: true });
      };
      let first;
      if (t.options) {
        const row = el("div", "ts-opts");
        if (code) row.setAttribute("translate", "no"); // the choices are letters, codes and code words
        t.options.forEach((v) => { const b = btn(esc(v), "", () => answer(v)); row.append(b); });
        box.append(row);
        first = row.firstChild;
      } else {
        const f = el("form", "ts-type");
        f.innerHTML = '<input class="tv-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer" placeholder="Your answer"><button class="tv-btn tv-btn--primary">Check</button>';
        f.addEventListener("submit", (e) => { e.preventDefault(); if (f.firstChild.value.trim()) answer(f.firstChild.value); });
        box.append(f);
        first = f.firstChild;
      }
      box.append(say);
      if (t.setup) t.setup(box.querySelector(".ts-q"));
      first.focus({ preventScroll: true });
    }
    function end() {
      const ok = right >= pass;
      if (ok && o.id) complete(o.id, o.what || o.title);
      box.innerHTML = `<h3>${ok ? "Passed ✓" : "Nearly there"}</h3><p role="status">${right} of ${n} right.${ok ? "" : ` You need ${pass}.`}</p>`;
      const b = btn("Go again", "tv-btn--primary", () => { i = 0; right = 0; seen = new Set(); ask(); });
      box.append(b);
      b.focus({ preventScroll: true });
    }
    start();
  }

  /* ---- sections, home and routes ---- */
  const sections = [];
  const add = (s) => sections.push(s);
  const view = () => document.getElementById("view");
  function home() {
    const r = rank(), v = view();
    const from = RANKS[r.i][1], pct = r.next ? Math.round(((r.points - from) / (r.next[1] - from)) * 100) : 100;
    v.replaceChildren(card(`<span class="tv-eyebrow">Your agent rank</span><h2 class="ts-rank">${r.name}</h2>
      <div class="ts-meter" role="progressbar" aria-label="Progress to the next rank" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
      <p class="tv-small">${r.points} points. ${r.next ? `${r.next[1] - r.points} more to become ${r.next[0]}.` : "The highest rank there is."}</p>
      <p class="tv-small ts-ranks">${RANKS.map((x, i) => { const n = window.TropVerse?.t?.(x[0]) || x[0]; return i === r.i ? `<b>${n}</b>` : n; }).join(" → ")}</p>`, "ts-rankcard"));
    sections.forEach((s) => s.home(v));
  }
  let cleanups = [];
  const onLeave = (f) => cleanups.push(f);
  function route(e) {
    cleanups.splice(0).forEach((f) => f());
    const [id, ...rest] = location.hash.slice(1).split("/");
    const v = view();
    const s = sections.find((x) => x.id === id);
    const page = s && s.page && s.page(rest.join("/"));
    document.querySelector(".tv-tool-head").hidden = !!page;
    document.title = page ? page.title + " · TropSecret" : "TropSecret · Spy school: codes, alphabets and agent ranks";
    if (page) {
      v.innerHTML = `<article class="ts-page"><p><a href="#">← TropSecret</a></p><span class="tv-eyebrow">${page.kicker}</span><h2 tabindex="-1">${page.title}</h2></article>`;
      page.render(v.firstChild);
    } else home();
    if (e) { window.scrollTo(0, 0); const h = v.querySelector(".ts-page h2"); if (h) h.focus({ preventScroll: true }); }
  }
  function start() {
    window.addEventListener("hashchange", route);
    document.addEventListener("tropverse:synced", () => { if (!location.hash.slice(1)) route(); });
    window.addEventListener("storage", (e) => { if (e.key === KEY && !location.hash.slice(1)) route(); });
    route();
  }

  window.TS = { el, btn, card, esc, rand, pick, shuffle, done, complete, rank, quiz, add, onLeave, start };
})();
