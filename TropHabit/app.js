/* TropHabit — Habits, streaks and a heatmap. Data stays in this browser (localStorage "trophabit.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "trophabit.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.habits)) state = { habits: [] };
  state.habits = state.habits.filter((h) => h && h.id && h.name).map((h) => ({ ...h, goal: Math.min(7, Math.max(1, +h.goal || 7)), done: h.done && typeof h.done === "object" ? h.done : {} }));
  const save = () => TV.save(KEY, state);
  const EMO = ["💧", "🏃", "📚", "🧘", "🥦", "😴", "🦷", "💪", "🀄", "✍️", "🚶", "🎸"];
  let emoji = EMO[0];
  $("emo").innerHTML = EMO.map((e) => `<button type="button" aria-pressed="${e === emoji}" data-e="${e}">${e}</button>`).join("");
  $("emo").addEventListener("click", (e) => {
    const b = e.target.closest("[data-e]");
    if (!b) return;
    emoji = b.dataset.e;
    [...$("emo").children].forEach((x) => x.setAttribute("aria-pressed", x === b));
  });
  const lastDays = (n) => { const t = new Date(); return Array.from({ length: n }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() - (n - 1 - i))); };
  function streak(h) {
    let n = 0;
    const d = new Date();
    if (!h.done[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (h.done[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function best(h) {
    let b = 0, c = 0, prev = null;
    Object.keys(h.done).filter((k) => h.done[k]).sort().forEach((k) => {
      const t = parseDay(k);
      c = prev && Math.round((t - prev) / 864e5) === 1 ? c + 1 : 1;
      b = Math.max(b, c);
      prev = t;
    });
    return b;
  }
  const WD = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  function render() {
    const t = dayKey();
    const hs = state.habits;
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Done today</span><b>${hs.filter((h) => h.done[t]).length} / ${hs.length}</b></div>
      <div class="tv-kpi"><span>Longest streak now</span><b>${Math.max(0, ...hs.map(streak))} days</b></div>
      <div class="tv-kpi"><span>Best streak ever</span><b>${Math.max(0, ...hs.map(best))} days</b></div>
      <div class="tv-kpi"><span>Check-ins</span><b>${hs.reduce((a, h) => a + Object.values(h.done).filter(Boolean).length, 0)}</b></div>`;
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) - 7 * 17);
    $("list").innerHTML = hs.map((h) => {
      const s = streak(h);
      const w = lastDays(7).filter((d) => h.done[dayKey(d)]).length;
      const week = lastDays(7).map((d) => {
        const k = dayKey(d);
        return `<button type="button" class="day ${h.done[k] ? "on" : ""} ${k === t ? "today" : ""}" data-h="${h.id}" data-d="${k}" aria-pressed="${!!h.done[k]}" aria-label="${d.toDateString()}"><span>${WD[d.getDay()]}</span><b>${d.getDate()}</b></button>`;
      }).join("");
      const cells = [];
      for (let d = new Date(start); d <= now; d.setDate(d.getDate() + 1)) cells.push(`<i class="${h.done[dayKey(d)] ? "on" : ""}" title="${dayKey(d)}"></i>`);
      return `<article class="tv-card tv-card--pad habit">
        <div class="habit__top"><span class="habit__emo">${esc(h.emoji || "✓")}</span>
          <div class="habit__name"><b>${esc(h.name)}</b><span class="tv-small">${w} of ${h.goal} in the last 7 days · ${s ? "🔥 " + s + " day streak" : "no streak yet"}</span></div>
          <button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del="${h.id}" aria-label="Delete ${esc(h.name)}">✕</button></div>
        <div class="tv-progress" style="--p:${Math.min(100, (w / h.goal) * 100)}%"><i></i></div>
        <div class="week">${week}</div>
        <div class="heat" aria-label="Last 18 weeks">${cells.join("")}</div>
      </article>`;
    }).join("");
    $("empty").hidden = hs.length > 0;
    $("list").dataset.day = t;
  }
  $("list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (b) {
      const h = state.habits.find((x) => x.id === b.dataset.h);
      if (h.done[b.dataset.d]) delete h.done[b.dataset.d];
      else { h.done[b.dataset.d] = 1; if (b.dataset.d === dayKey()) TV.log("trophabit", "Checked off", h.name); }
      save(); render();
      return;
    }
    const del = e.target.closest("[data-del]");
    if (del) {
      const h = state.habits.find((x) => x.id === del.dataset.del);
      if (confirm(`Delete “${h.name}” and its history?`)) { state.habits = state.habits.filter((x) => x !== h); save(); render(); }
    }
  });
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.elements.hname.value.trim();
    if (!name) return;
    state.habits.push({ id: uid(), name: name.slice(0, 60), emoji, goal: +f.elements.hgoal.value || 7, done: {}, created: dayKey() });
    save(); f.reset(); render();
    TV.toast("Habit added");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`trophabit-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.habits)) throw 0; state = j; save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropHabit backup"); }
  });
  setInterval(() => { if ($("list").dataset.day !== dayKey()) render(); }, 60000);
  render();
})();
