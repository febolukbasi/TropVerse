/* TropTodo — To-dos with dates and priorities. Data stays in this browser (localStorage "troptodo.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troptodo.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.tasks)) state = { tasks: [], view: "today" };
  state.tasks = state.tasks.filter((t) => t && t.id && t.text);
  let tagFilter = "";
  const save = () => TV.save(KEY, state);
  const today0 = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

  /* "pay rent fri !" -> {text:"pay rent", due:"2026-12-18", prio:true, tags:[]} */
  function parseQuick(raw) {
    let words = raw.trim().split(/\s+/).filter(Boolean);
    let due = "", prio = false, repeat = "";
    const tags = [];
    const t0 = today0();
    const out = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i], lw = w.toLowerCase().replace(/[.,]$/, "");
      const next = (words[i + 1] || "").toLowerCase();
      if (/^!+$/.test(w)) { prio = true; continue; }
      if (/^#[\p{L}\p{N}_-]+$/u.test(w)) { tags.push(w.slice(1).toLowerCase()); continue; }
      if (lw === "today" || lw === "tonight") { due = dayKey(t0); continue; }
      if (lw === "tomorrow" || lw === "tmr" || lw === "tmrw") { due = dayKey(addDays(t0, 1)); continue; }
      if (lw === "every" && ["day", "week", "month", "year"].includes(next)) { repeat = next; i++; if (!due) due = dayKey(t0); continue; }
      if (["daily", "weekly", "monthly", "yearly"].includes(lw)) { repeat = { daily: "day", weekly: "week", monthly: "month", yearly: "year" }[lw]; if (!due) due = dayKey(t0); continue; }
      if (lw === "next" && next === "week") { due = dayKey(addDays(t0, 7 - ((t0.getDay() + 6) % 7))); i++; continue; }
      if (lw === "in" && /^\d+$/.test(next) && /^(days?|weeks?)$/.test((words[i + 2] || "").toLowerCase())) {
        const n = +next * (/^week/.test(words[i + 2].toLowerCase()) ? 7 : 1);
        due = dayKey(addDays(t0, n)); i += 2; continue;
      }
      const wd = DAYS.findIndex((d) => lw.length >= 3 && d.startsWith(lw) && (lw.length >= 3));
      if (wd >= 0 && (lw.length >= 3 && (lw === DAYS[wd] || lw === DAYS[wd].slice(0, 3) || lw === DAYS[wd].slice(0, 4)))) {
        let diff = (wd - t0.getDay() + 7) % 7;
        if (diff === 0) diff = 7;
        due = dayKey(addDays(t0, diff)); continue;
      }
      let m = lw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (m) { due = dayKey(new Date(+m[1], +m[2] - 1, +m[3])); continue; }
      m = lw.match(/^(\d{1,2})[/-](\d{1,2})$/); // day/month, the European way
      if (m && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31) {
        let d = new Date(t0.getFullYear(), +m[2] - 1, +m[1]);
        if (d < t0) d = new Date(t0.getFullYear() + 1, +m[2] - 1, +m[1]);
        due = dayKey(d); continue;
      }
      out.push(w);
    }
    return { text: out.join(" "), due, prio, tags, repeat };
  }

  function dueLabel(due) {
    if (!due) return null;
    const n = Math.round((parseDay(due) - today0()) / 864e5);
    if (n < 0) return { cls: "tag--late", txt: n === -1 ? "Yesterday" : `${-n} days late` };
    if (n === 0) return { cls: "tag--due", txt: "Today" };
    if (n === 1) return { cls: "tag--due", txt: "Tomorrow" };
    const d = parseDay(due);
    if (n < 7) return { cls: "", txt: d.toLocaleDateString(undefined, { weekday: "long" }) };
    return { cls: "", txt: d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: d.getFullYear() !== today0().getFullYear() ? "numeric" : undefined }) };
  }
  const REP = { day: "every day", week: "every week", month: "every month", year: "every year" };

  function nextDue(due, rep) {
    const d = parseDay(due || dayKey());
    if (rep === "day") return dayKey(addDays(d, 1));
    if (rep === "week") return dayKey(addDays(d, 7));
    if (rep === "month") { const n = new Date(d.getFullYear(), d.getMonth() + 1, 1); n.setDate(Math.min(d.getDate(), new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate())); return dayKey(n); }
    if (rep === "year") return dayKey(new Date(d.getFullYear() + 1, d.getMonth(), Math.min(d.getDate(), new Date(d.getFullYear() + 1, d.getMonth() + 1, 0).getDate())));
    return due;
  }

  const VIEWS = {
    today: { name: "Today", test: (t) => !t.done && t.due && t.due <= dayKey(), empty: ["Nothing due today", "Enjoy it, or pull something forward from Upcoming."] },
    upcoming: { name: "Upcoming", test: (t) => !t.done && t.due && t.due > dayKey(), empty: ["Nothing planned", "Add a date to a task, like “dentist 14/1”."] },
    anytime: { name: "Anytime", test: (t) => !t.done && !t.due, empty: ["No undated tasks", "Tasks without a date land here."] },
    all: { name: "All open", test: (t) => !t.done, empty: ["All done!", "Add a task above."] },
    done: { name: "Done", test: (t) => t.done, empty: ["Nothing finished yet", "Tick a task and it moves here."] },
  };
  if (!VIEWS[state.view]) state.view = "today";

  function sorted(list) {
    return list.slice().sort((a, b) => {
      if (state.view === "done") return (b.doneAt || 0) - (a.doneAt || 0);
      if (a.prio !== b.prio) return a.prio ? -1 : 1;
      if ((a.due || "9") !== (b.due || "9")) return (a.due || "9") < (b.due || "9") ? -1 : 1;
      return a.created - b.created;
    });
  }

  function render() {
    const open = state.tasks.filter((t) => !t.done);
    $("views").innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button type="button" role="tab" data-view="${k}" aria-selected="${state.view === k}">${v.name}<b>${state.tasks.filter(v.test).length}</b></button>`).join("");
    const tags = [...new Set(open.flatMap((t) => t.tags || []))].sort();
    if (tagFilter && !tags.includes(tagFilter)) tagFilter = "";
    $("tags").innerHTML = tags.map((g) => `<button type="button" class="tv-chip" data-tag="${esc(g)}" aria-pressed="${tagFilter === g}">#${esc(g)}</button>`).join("");
    const list = sorted(state.tasks.filter(VIEWS[state.view].test).filter((t) => !tagFilter || (t.tags || []).includes(tagFilter)));
    $("list").innerHTML = list.map((t) => {
      const dl = dueLabel(t.due);
      return `<li class="task ${t.done ? "is-done" : ""} ${t.prio ? "is-prio" : ""}" data-id="${t.id}">
        <button type="button" class="tick" data-act="done" aria-label="${t.done ? "Mark as not done" : "Mark as done"}">✓</button>
        <div class="task__main"><span class="task__text" contenteditable="true" spellcheck="false" data-act="text">${esc(t.text)}</span>
          <div class="task__meta">${dl ? `<span class="tag ${dl.cls}">${dl.txt}</span>` : ""}${t.repeat ? `<span class="tag">↻ ${REP[t.repeat]}</span>` : ""}${(t.tags || []).map((g) => `<span class="tag">#${esc(g)}</span>`).join("")}</div></div>
        <div class="task__act">
          <input class="tv-input date-in" type="date" value="${t.due || ""}" data-act="date" aria-label="Due date">
          <button type="button" class="tv-icon-btn star" data-act="prio" aria-label="Important" aria-pressed="${!!t.prio}">★</button>
          <button type="button" class="tv-icon-btn tv-icon-btn--danger" data-act="del" aria-label="Delete">✕</button>
        </div></li>`;
    }).join("");
    const v = VIEWS[state.view];
    $("empty").hidden = list.length > 0;
    $("emptyTitle").textContent = tagFilter ? `Nothing tagged #${tagFilter} here` : v.empty[0];
    $("emptyText").textContent = tagFilter ? "Pick another view or tag." : v.empty[1];
    $("clearDone").hidden = !state.tasks.some((t) => t.done);
  }

  function showParse() {
    const raw = $("quick").value;
    if (!raw.trim()) { $("parse").innerHTML = ""; return; }
    const p = parseQuick(raw);
    const due = p.due || $("optDate").value;
    const dl = dueLabel(due);
    const rep = p.repeat || $("optRepeat").value;
    $("parse").innerHTML = (dl ? `<span class="tag ${dl.cls}">📅 ${dl.txt}</span>` : "") + (rep ? `<span class="tag">↻ ${REP[rep]}</span>` : "") +
      (p.prio || $("optPrio").checked ? `<span class="tag tag--prio">★ important</span>` : "") + p.tags.map((g) => `<span class="tag">#${esc(g)}</span>`).join("");
  }
  ["quick", "optDate", "optRepeat", "optPrio"].forEach((id) => $(id).addEventListener("input", showParse));

  $("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = parseQuick($("quick").value);
    if (!p.text) { TV.toast("Type what you need to do"); return; }
    const task = { id: uid(), text: p.text.slice(0, 300), due: p.due || $("optDate").value || "", prio: p.prio || $("optPrio").checked, tags: p.tags, repeat: p.repeat || $("optRepeat").value || "", done: false, created: Date.now() };
    if (task.repeat && !task.due) task.due = dayKey();
    state.tasks.push(task);
    if (VIEWS[state.view] && !VIEWS[state.view].test(task)) state.view = task.due ? (task.due <= dayKey() ? "today" : "upcoming") : "anytime";
    save();
    $("quick").value = ""; $("optDate").value = ""; $("optRepeat").value = ""; $("optPrio").checked = false;
    showParse(); render();
    $("quick").focus();
  });

  $("views").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) { state.view = b.dataset.view; save(); render(); } });
  $("tags").addEventListener("click", (e) => { const b = e.target.closest("[data-tag]"); if (b) { tagFilter = tagFilter === b.dataset.tag ? "" : b.dataset.tag; render(); } });

  const find = (el) => state.tasks.find((t) => t.id === el.closest("[data-id]").dataset.id);
  $("list").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const t = find(b);
    if (b.dataset.act === "done") {
      if (!t.done && t.repeat) {
        state.tasks.push({ ...t, id: uid(), due: nextDue(t.due, t.repeat), created: Date.now() });
        t.repeat = "";
        TV.toast(`Done. Next one is on the list.`);
      }
      t.done = !t.done;
      t.doneAt = t.done ? Date.now() : 0;
      if (t.done) TV.log("troptodo", "Finished", t.text);
    }
    if (b.dataset.act === "prio") t.prio = !t.prio;
    if (b.dataset.act === "del") state.tasks = state.tasks.filter((x) => x !== t);
    save(); render();
  });
  $("list").addEventListener("change", (e) => {
    if (e.target.dataset.act !== "date") return;
    find(e.target).due = e.target.value;
    save(); render();
  });
  $("list").addEventListener("keydown", (e) => {
    if (e.target.dataset.act === "text" && e.key === "Enter") { e.preventDefault(); e.target.blur(); }
    if (e.target.dataset.act === "text" && e.key === "Escape") { e.target.textContent = find(e.target).text; e.target.blur(); }
  });
  $("list").addEventListener("focusout", (e) => {
    if (e.target.dataset.act !== "text") return;
    const t = find(e.target);
    const v = e.target.textContent.trim();
    if (v && v !== t.text) { t.text = v.slice(0, 300); save(); }
    else e.target.textContent = t.text;
  });
  $("clearDone").addEventListener("click", () => {
    const n = state.tasks.filter((t) => t.done).length;
    if (!confirm(`Remove ${n} finished task${n === 1 ? "" : "s"}?`)) return;
    state.tasks = state.tasks.filter((t) => !t.done);
    save(); render();
  });
  $("backupBtn").addEventListener("click", () => TV.download(`troptodo-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.tasks)) throw 0; state = { view: "all", ...j }; save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropTodo backup"); }
  });
  let lastDay = dayKey();
  setInterval(() => { if (dayKey() !== lastDay) { lastDay = dayKey(); render(); } }, 60000);
  window.TropTodo = { parseQuick };
  render();
})();
