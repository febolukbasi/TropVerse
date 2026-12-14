/* TropExam — Exam dates and a study plan. Data stays in this browser (localStorage "tropexam.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropexam.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const COLORS = ["#ffcf70", "#8fb4ff", "#ff7eb6", "#6fdc9c", "#c3a6ff", "#64d2ff", "#ff8f70", "#9fe07a"];
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.exams)) state = { exams: [], hours: [3, 2, 2, 2, 2, 2, 3] }; // Sun..Sat
  if (!Array.isArray(state.hours) || state.hours.length !== 7) state.hours = [3, 2, 2, 2, 2, 2, 3];
  const save = () => TV.save(KEY, state);
  let editing = null;
  const t0 = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const between = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fmtH = (h) => (h % 1 ? h.toFixed(1) : String(h)) + " h";
  const color = (ex) => COLORS[state.exams.indexOf(ex) % COLORS.length];

  /* ---- planning ---- */
  function plan() {
    const today = t0();
    const exams = state.exams.filter((e) => parseDay(e.date) >= today).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!exams.length) return { days: [], short: [] };
    const last = parseDay(exams[exams.length - 1].date);
    const n = between(today, last) + 1;
    const cap = Array.from({ length: n }, (_, i) => state.hours[addD(today, i).getDay()]);
    const days = Array.from({ length: n }, (_, i) => ({ date: addD(today, i), items: [] }));
    const short = [];
    // reserve the day before each exam (up to 2 h) for review
    exams.forEach((e) => {
      const ei = between(today, parseDay(e.date));
      days[ei].items.push({ ex: e, kind: "exam" });
      if (ei >= 1 && e.topics.some((t) => !t.done || true)) {
        const r = Math.min(2, cap[ei - 1]);
        if (r > 0) { days[ei - 1].items.push({ ex: e, kind: "review", h: r }); cap[ei - 1] -= r; }
      }
    });
    // remaining work per exam, topic by topic
    const work = exams.map((e) => {
      const open = e.topics.filter((t) => !t.done);
      const per = e.topics.length ? e.hours / e.topics.length : e.hours;
      return { e, queue: open.length ? open.map((t) => ({ t, left: per })) : e.topics.length ? [] : [{ t: { name: "Study", id: "_" }, left: e.hours }], ei: between(today, parseDay(e.date)) };
    });
    for (let d = 0; d < n; d++) {
      while (cap[d] > 0.01) {
        // most urgent exam that is still ahead: hours left / days left
        let best = null, bestP = -1;
        work.forEach((w) => {
          if (w.ei <= d || !w.queue.length) return;
          const hoursLeft = w.queue.reduce((a, q) => a + q.left, 0);
          let daysLeft = 0;
          for (let k = d; k < w.ei; k++) daysLeft += Math.min(1, cap[k] > 0 ? 1 : 0);
          const p = hoursLeft / Math.max(1, daysLeft) + 1 / (w.ei - d);
          if (p > bestP) { bestP = p; best = w; }
        });
        if (!best) break;
        const q = best.queue[0];
        const h = Math.min(cap[d], q.left, 2); // at most 2 h on one topic in one go
        const block = Math.max(0.5, Math.round(h * 2) / 2);
        const use = Math.min(block, cap[d], q.left);
        const existing = days[d].items.find((it) => it.kind === "study" && it.topic === q.t);
        if (existing) existing.h += use; else days[d].items.push({ ex: best.e, kind: "study", topic: q.t, h: use });
        q.left -= use; cap[d] -= use;
        if (q.left <= 0.01) best.queue.shift();
        if (use < 0.25) break;
      }
    }
    work.forEach((w) => { const left = w.queue.reduce((a, q) => a + q.left, 0); if (left > 0.05) short.push({ e: w.e, h: left }); });
    // first-pass reviews: an extra short look at a topic ~3 days after studying it, if there is room
    return { days: days.filter((d) => d.items.length), short };
  }

  function render() {
    const p = plan();
    const today = t0();
    const upcoming = state.exams.filter((e) => parseDay(e.date) >= today).sort((a, b) => (a.date < b.date ? -1 : 1));
    const next = upcoming[0];
    const allT = state.exams.flatMap((e) => e.topics), doneT = allT.filter((t) => t.done).length;
    const todayH = (p.days.find((d) => between(today, d.date) === 0) || { items: [] }).items.filter((i) => i.kind !== "exam").reduce((a, i) => a + i.h, 0);
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Next exam</span><b>${next ? `${esc(next.name)} · ${between(today, parseDay(next.date)) === 0 ? "today!" : between(today, parseDay(next.date)) + " d"}` : "—"}</b></div>
      <div class="tv-kpi"><span>Study today</span><b>${fmtH(todayH)}</b></div>
      <div class="tv-kpi"><span>Topics done</span><b>${doneT} / ${allT.length}</b></div>
      <div class="tv-kpi"><span>Exams ahead</span><b>${upcoming.length}</b></div>`;
    $("exams").innerHTML = state.exams.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).map((e) => {
      const d = between(today, parseDay(e.date));
      const done = e.topics.filter((t) => t.done).length;
      return `<div class="exam" data-id="${e.id}"><div class="exam__top"><span class="dot" style="background:${color(e)}"></span><b>${esc(e.name)}</b><span class="tv-small">${d < 0 ? "done" : d === 0 ? "today" : `in ${d} d`}</span><button class="tv-icon-btn" type="button" data-act="edit" aria-label="Edit">✎</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="del" aria-label="Delete">✕</button></div>
        <span class="tv-small">${parseDay(e.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })} · ${fmtH(e.hours)} planned</span>
        ${e.topics.length ? `<div class="tv-progress" style="--p:${(done / e.topics.length) * 100}%;--tv-accent:${color(e)}"><i></i></div><div class="topics">${e.topics.map((t) => `<button type="button" class="topic ${t.done ? "done" : ""}" data-t="${t.id}">${esc(t.name)}</button>`).join("")}</div>` : ""}</div>`;
    }).join("");
    $("noExams").hidden = state.exams.length > 0;
    $("warn").innerHTML = p.short.map((s) => `<div class="warnbox">⚠️ Not enough time for <b>${esc(s.e.name)}</b>: about ${fmtH(Math.round(s.h * 2) / 2)} won't fit. Add study hours, lower the hours needed, or start today.</div>`).join("");
    // topics ticked off today stay visible (ticked) in today's list
    const doneToday = state.exams.flatMap((ex) => ex.topics.filter((t) => t.done && t.doneOn === dayKey()).map((t) => ({ ex, kind: "study", topic: t, h: ex.topics.length ? ex.hours / ex.topics.length : 0 })));
    if (doneToday.length) {
      let td = p.days.find((d) => between(today, d.date) === 0);
      if (!td) { td = { date: today, items: [] }; p.days.unshift(td); }
      td.items = [...doneToday, ...td.items];
    }
    $("days").innerHTML = p.days.slice(0, 60).map((d) => {
      const rel = between(today, d.date);
      const total = d.items.filter((i) => i.kind !== "exam").reduce((a, i) => a + i.h, 0);
      const label = rel === 0 ? "Today" : rel === 1 ? "Tomorrow" : d.date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" });
      return `<div class="day ${rel === 0 ? "today" : ""}"><h3>${label}<span>${total ? fmtH(total) : ""}</span></h3>${d.items.map((it) => {
        if (it.kind === "exam") return `<div class="sess examday"><span class="dot" style="background:${color(it.ex)}"></span><span class="name">📝 ${esc(it.ex.name)} exam</span></div>`;
        if (it.kind === "review") return `<div class="sess review"><span class="dot" style="background:${color(it.ex)}"></span><span class="name">Review all of ${esc(it.ex.name)}: summaries, practice questions, weak spots</span><span class="h">${fmtH(it.h)}</span></div>`;
        const t = it.topic;
        return `<div class="sess"><span class="dot" style="background:${color(it.ex)}"></span><span class="name">${esc(it.ex.name)} · ${esc(t.name)}</span><span class="h">${fmtH(it.h)}</span>${t.id !== "_" ? `<input type="checkbox" data-ex="${it.ex.id}" data-t="${t.id}" ${t.done ? "checked" : ""} aria-label="Done with ${esc(t.name)}" title="Done with this topic">` : ""}</div>`;
      }).join("")}</div>`;
    }).join("");
    $("empty").hidden = p.days.length > 0;
  }

  function toggleTopic(exId, tId) {
    const e = state.exams.find((x) => x.id === exId);
    const t = e && e.topics.find((x) => x.id === tId);
    if (!t) return;
    t.done = !t.done;
    t.doneOn = t.done ? dayKey() : "";
    if (t.done) TV.log("tropexam", "Studied", `${e.name}: ${t.name}`);
    save(); render();
  }
  $("days").addEventListener("change", (e) => { if (e.target.dataset.t) toggleTopic(e.target.dataset.ex, e.target.dataset.t); });
  $("exams").addEventListener("click", (e) => {
    const card = e.target.closest("[data-id]");
    if (!card) return;
    const ex = state.exams.find((x) => x.id === card.dataset.id);
    const t = e.target.closest("[data-t]");
    if (t) return toggleTopic(ex.id, t.dataset.t);
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "del") { if (confirm(`Delete the ${ex.name} exam?`)) { state.exams = state.exams.filter((x) => x !== ex); save(); render(); } return; }
    editing = ex.id;
    const f = $("form").elements;
    f.xname.value = ex.name; f.xdate.value = ex.date; f.xhours.value = ex.hours; f.xtopics.value = ex.topics.map((t) => t.name).join("\n");
    $("formTitle").textContent = "Edit exam"; $("saveBtn").textContent = "Save"; $("cancelEdit").hidden = false;
    $("form").scrollIntoView({ behavior: "smooth", block: "center" });
  });
  function resetForm() { editing = null; $("form").reset(); $("form").elements.xhours.value = 10; $("formTitle").textContent = "Add an exam"; $("saveBtn").textContent = "Add exam"; $("cancelEdit").hidden = true; }
  $("cancelEdit").addEventListener("click", resetForm);
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const names = f.xtopics.value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 80);
    const data = { name: f.xname.value.trim().slice(0, 50), date: f.xdate.value, hours: Math.max(0.5, Math.min(300, parseFloat(f.xhours.value) || 10)) };
    if (!data.name || !data.date) return;
    if (editing) {
      const ex = state.exams.find((x) => x.id === editing);
      const old = ex.topics;
      Object.assign(ex, data, { topics: names.map((n) => old.find((t) => t.name === n) || { id: uid(), name: n, done: false }) });
    } else state.exams.push({ id: uid(), ...data, topics: names.map((n) => ({ id: uid(), name: n, done: false })) });
    save(); resetForm(); render();
  });
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<label>${WD[d]}<input class="tv-input" type="number" min="0" max="16" step="0.5" data-wd="${d}" value="${state.hours[d]}"></label>`).join("");
  $("hours").addEventListener("input", (e) => { const d = e.target.dataset.wd; if (d == null) return; const v = parseFloat(e.target.value); state.hours[+d] = isFinite(v) ? Math.max(0, Math.min(16, v)) : 0; save(); render(); });
  $("icsBtn").addEventListener("click", () => {
    if (!state.exams.length) return TV.toast("Add an exam first");
    const ev = state.exams.map((e) => { const d = e.date.replace(/-/g, ""); const n = dayKey(addD(parseDay(e.date), 1)).replace(/-/g, ""); return `BEGIN:VEVENT\r\nUID:${e.id}@tropexam\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}\r\nDTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${n}\r\nSUMMARY:Exam: ${e.name.replace(/[,;\\]/g, " ")}\r\nEND:VEVENT`; });
    TV.download("exams.ics", `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//TropVerse//TropExam//EN\r\n${ev.join("\r\n")}\r\nEND:VCALENDAR`, "text/calendar");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropexam-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.exams)) throw 0; state = { hours: [3, 2, 2, 2, 2, 2, 3], ...j }; save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropExam backup"); }
  });
  window.TropExam = { plan };
  render();
})();
