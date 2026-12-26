/* TropArt drawing course: the lesson list, the lesson pages and the draw-along panel on the drawing board.
   The lessons and their pictures live in course/ and are only loaded when the course is opened.
   Progress is in the TropArt state: courseDone { lesson id: true }, follow { id, step, trace }. */
(() => {
  "use strict";
  const TV = window.TropVerse, $ = (id) => document.getElementById(id);
  const FILES = ["kit", "1-shapes", "2-forms", "3-perspective", "4-light", "5-detail", "6-colour", "7-living", "8-worlds", "9-finish"];
  const PEN = { sketch: { color: "#9fb1c6", size: 3 }, ink: { color: "#1f2430", size: 5 } };
  let host = null, loading = null, seen = null;
  const load = () => (loading = loading || FILES.reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement("script"); s.src = `course/${f}.js`; s.onload = ok; s.onerror = no; document.head.appendChild(s); })), Promise.resolve()).then(() => window.TropCourse).catch((e) => { loading = null; throw e; }));
  const C = () => window.TropCourse, all = () => C().lessons, get = (id) => all().find((l) => l.id === id), nr = (l) => all().indexOf(l) + 1;
  const done = () => host.state.courseDone || {}, isDone = (l) => !!done()[l.id];
  const pic = (l, k, o) => C().picture(l, k, o), last = (l) => l.steps.length - 1;
  const note = () => (window.TropLang && window.TropLang !== "en" ? `<p class="tv-small cs-note" lang="en" translate="no">The lessons are in English for now.</p>` : "");

  function setDone(l, on) {
    const d = { ...done() }; if (on) d[l.id] = true; else delete d[l.id];
    host.state.courseDone = d; host.save();
    if (on) TV.log("tropdraw", "Finished a drawing lesson", l.t);
  }

  /* ---------- the list ---------- */
  function home() {
    const n = all().filter(isDone).length, total = all().length, next = all().find((l) => !isDone(l)) || all()[0];
    $("courseMode").innerHTML = `<section class="tv-card tv-card--pad cs-intro"><div><h2 lang="en" translate="no">Learn to draw, step by step</h2>
        <p lang="en" translate="no">${total} lessons that start with one line and end with a finished picture. Every step has its own drawing. Blue is what you add in that step.</p>
        <p lang="en" translate="no">Do them in order if you're new, one or two a day. Press <b>Draw along</b> in a lesson to see the steps next to the drawing board. You can lay each step faintly on the board and trace it first, then try again without.</p>${note()}
        <div class="cs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}" aria-label="Lessons done"><i style="width:${(n / total) * 100}%"></i></div>
        <div class="bar" style="margin:10px 0 0"><a class="tv-btn tv-btn--primary" href="#course/${next.id}" lang="en" translate="no">${n ? (n === total ? "Start again" : "Continue") : "Start"}: ${next.t}</a><span class="tv-small" lang="en" translate="no">${n} of ${total} done</span></div></div></section>` +
      C().chapters.map((c) => `<section class="cs-ch" lang="en" translate="no"><h2><span aria-hidden="true">${c.em}</span> ${c.t}</h2><p class="tv-small">${c.d}</p><div class="cs-grid">${all().filter((l) => l.ch === c.id).map((l) => `<a class="cs-card" href="#course/${l.id}"><span class="cs-thumb" data-thumb="${l.id}"></span><span class="cs-name"><b>${nr(l)}. ${l.t}</b><small>${isDone(l) ? '<em>✓ Done</em>' : `${l.steps.length} steps, about ${l.min} min`}</small></span></a>`).join("")}</div></section>`).join("") +
      `<p class="tv-small" lang="en" translate="no" style="margin:20px 0 0">Want even more practice? <a href="https://drawabox.com" target="_blank" rel="noopener">Drawabox</a> (lines and boxes), <a href="https://www.proko.com" target="_blank" rel="noopener">Proko</a> (people and shading) and <a href="https://www.ctrlpaint.com" target="_blank" rel="noopener">Ctrl+Paint</a> (digital painting) have free lessons too.</p>`;
    if (seen) seen.disconnect();
    const show = (el) => { const l = get(el.dataset.thumb); el.innerHTML = pic(l, last(l), { all: true }); };
    seen = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); show(e.target); } }), { rootMargin: "500px" }) : null;
    $("courseMode").querySelectorAll("[data-thumb]").forEach((el) => (seen ? seen.observe(el) : show(el)));
  }

  /* ---------- one lesson ---------- */
  function lesson(l) {
    const i = nr(l) - 1, prev = all()[i - 1], next = all()[i + 1], ch = C().chapters.find((c) => c.id === l.ch), going = host.state.follow && host.state.follow.id === l.id;
    const draw = `<button class="tv-btn tv-btn--primary" type="button" data-cs="draw">✏️ ${going ? "Go on drawing" : "Draw along"}</button>`;
    $("courseMode").innerHTML = `<article class="cs-lesson" lang="en" translate="no">
      <p class="cs-top"><a href="#course">← All lessons</a><span class="tv-small">Lesson ${i + 1} of ${all().length} · ${ch.t}</span></p>
      <header class="tv-card tv-card--pad cs-hero"><div class="cs-frame">${pic(l, last(l), { all: true })}</div><div><h2>${l.t}</h2><p>${l.why}</p><p class="tv-small">${l.steps.length} steps, about ${l.min} minutes</p><div class="bar" style="margin:0">${draw}</div></div></header>${note()}
      <ol class="cs-steps">${l.steps.map((s, k) => `<li class="tv-card"><div class="cs-frame">${pic(l, k)}</div><div class="cs-txt"><h3><span class="cs-n">${k + 1}</span>${s[0].replace(/^\d+\. /, "")}</h3><p>${s[1]}</p></div></li>`).join("")}</ol>
      <div class="cs-two"><section class="tv-card tv-card--pad"><h3>Common mistakes</h3><ul>${l.wrong.map((w) => `<li>${w}</li>`).join("")}</ul></section><section class="tv-card tv-card--pad cs-task"><h3>Your turn</h3><p>${l.task}</p></section></div>
      <div class="bar cs-end">${draw}<button class="tv-btn" type="button" data-cs="done">${isDone(l) ? "✓ Done (undo)" : "Mark as done"}</button><span class="tv-spacer"></span>${prev ? `<a class="tv-btn" href="#course/${prev.id}">← ${prev.t}</a>` : ""}${next ? `<a class="tv-btn" href="#course/${next.id}">${next.t} →</a>` : ""}</div></article>`;
    $("courseMode").onclick = (e) => {
      const b = e.target.closest("[data-cs]"); if (!b) return;
      if (b.dataset.cs === "done") { const y = window.scrollY; setDone(l, !isDone(l)); lesson(l); window.scrollTo(0, y); return; }
      if (!going) { if (!host.fresh(l.t)) return; host.state.follow = { id: l.id, step: 0, trace: false }; pen("sketch"); }
      host.save(); location.hash = "draw"; follow(); requestAnimationFrame(() => $("follow").scrollIntoView({ block: "start" }));
    };
  }
  function show(id) {
    if (!window.TropCourse || !window.TropCourse.lessons.length) $("courseMode").innerHTML = `<p class="tv-muted">Loading…</p>`;
    load().then(() => { if (host.state.mode !== "course") return; const l = id && get(id); $("courseMode").onclick = null; l ? lesson(l) : home(); window.scrollTo(0, id ? $("modes").getBoundingClientRect().top + window.scrollY - 70 : 0); })
      .catch(() => { $("courseMode").innerHTML = `<p class="tv-alert" lang="en" translate="no">The course couldn't load. Check your connection and open it again.</p>`; });
  }

  /* ---------- the panel above the drawing board ---------- */
  const pen = (k) => host.pen(PEN[k]);
  function follow() {
    const f = host.state.follow, box = $("follow"), guide = $("guide");
    if (!f) { box.hidden = true; box.innerHTML = guide.innerHTML = ""; return; }
    load().then(() => {
      const l = get(f.id); if (!l) { host.state.follow = null; return follow(); }
      const k = Math.min(f.step, last(l)), s = l.steps[k], end = f.end, next = all()[nr(l)];
      box.hidden = false;
      guide.innerHTML = f.trace && !end ? pic(l, k, { trace: true, all: true }) : "";
      box.innerHTML = end ? `<div class="cs-fhead"><b>Lesson done: ${l.t}</b><button class="tv-icon-btn" type="button" data-f="close" aria-label="Close the lesson">✕</button></div><p>Well done. Save your drawing to the gallery, so you can see later how far you've come. For more practice: ${l.task}</p><div class="bar" style="margin:0"><button class="tv-btn tv-btn--primary" type="button" data-f="save">Save to gallery</button>${next ? `<a class="tv-btn" href="#course/${next.id}">Next: ${next.t} →</a>` : `<a class="tv-btn" href="#course">All lessons</a>`}</div>`
        : `<div class="cs-fhead"><b>Step ${k + 1} of ${l.steps.length}: ${s[0].replace(/^\d+\. /, "")}</b><button class="tv-icon-btn" type="button" data-f="close" aria-label="Close the lesson">✕</button></div>
        <div class="cs-fbody${f.big ? " is-big" : ""}"><button class="cs-frame" type="button" data-f="big" aria-label="Make the picture larger or smaller">${pic(l, k)}</button><p>${s[1]}</p>
        <div class="bar cs-fbar"><button class="tv-btn" type="button" data-f="back" ${k ? "" : "disabled"}>← Back</button><button class="tv-btn tv-btn--primary" type="button" data-f="next">${k < last(l) ? "Next step →" : "✓ Finish"}</button><span class="tv-spacer"></span><button class="tv-btn" type="button" data-f="trace" aria-pressed="${!!f.trace}" title="Lay this step faintly on the board. It isn't saved in your drawing.">Trace</button><button class="tv-btn" type="button" data-f="sketch" title="Light grey, thin">Light pencil</button><button class="tv-btn" type="button" data-f="ink" title="Dark, a bit thicker">Dark pen</button></div></div>`;
    }).catch(() => { box.hidden = true; });
  }
  function onPanel(e) {
    const b = e.target.closest("[data-f]"), f = host.state.follow; if (!b || !f) return;
    const a = b.dataset.f, l = get(f.id);
    if (a === "close") host.state.follow = null;
    if (a === "back") f.step = Math.max(0, f.step - 1);
    if (a === "next") { if (f.step < last(l)) f.step++; else { f.end = true; if (!isDone(l)) setDone(l, true); } }
    if (a === "trace") f.trace = !f.trace;
    if (a === "big") f.big = !f.big;
    if (a === "sketch" || a === "ink") return pen(a);
    if (a === "save") { host.state.follow = null; host.saveArt(); }
    host.save(); follow();
  }
  window.TropCourseUI = { init(h) { host = h; $("follow").addEventListener("click", onPanel); follow(); }, show, follow };
})();
