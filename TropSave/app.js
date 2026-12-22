/* TropSave — savings goals. Data: localStorage "tropsave.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropsave.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const CURRENCIES = ["EUR", "USD", "GBP", "TRY", "CHF", "JPY", "CAD", "AUD", "SEK", "NOK", "DKK", "PLN"];
  const EMOJIS = ["✈️", "🏠", "🚗", "💻", "🎓", "💍", "🛟", "🎁", "📷", "🎮", "🚲", "🌴"];

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.goals)) state = { goals: [], currency: "EUR" };
  state.goals = state.goals.filter((g) => g && g.id && g.name && g.target > 0).map((g) => ({ ...g, log: Array.isArray(g.log) ? g.log : [] }));
  if (!CURRENCIES.includes(state.currency)) state.currency = "EUR";
  let emoji = EMOJIS[0];

  const save = () => TV.save(KEY, state);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  let fmt;
  const setFmt = () => { fmt = new Intl.NumberFormat(undefined, { style: "currency", currency: state.currency }); };
  const money = (n) => fmt.format(Math.round(n * 100) / 100);
  const saved = (g) => Math.round(g.log.reduce((a, x) => a + x.amount, 0) * 100) / 100;
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  function plan(g) {
    const left = Math.max(0, g.target - saved(g));
    if (!g.deadline || left === 0) return null;
    const days = Math.round((parseDay(g.deadline) - today()) / 864e5);
    if (days <= 0) return { late: true, left };
    return { days, left, week: left / Math.max(1, days / 7), month: left / Math.max(1, days / 30.44) };
  }

  // on-track check: compare what you've saved with a straight line from the first deposit to the target date
  function pace(g) {
    if (!g.deadline || !g.log.length) return "";
    const start = new Date(Math.min(g.created || Infinity, ...g.log.map((x) => x.t))), end = parseDay(g.deadline);
    const s0 = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const total = Math.round((end - s0) / 864e5), gone = Math.round((today() - s0) / 864e5);
    if (total <= 7 || gone < 0) return "";
    const should = Math.min(g.target, (g.target * gone) / total), s = saved(g), diff = s - should;
    if (Math.abs(diff) < g.target * 0.02) return `<div class="pace ok">✓ Right on track</div>`;
    return diff > 0 ? `<div class="pace ok">✓ Ahead of schedule by ${money(diff)}</div>` : `<div class="pace behind">⚠ ${money(-diff)} behind schedule. Catch up with a little extra this week.</div>`;
  }
  function spark(g) {
    if (g.log.length < 2) return "";
    const pts = []; let run = 0;
    g.log.slice().sort((a, b) => a.t - b.t).forEach((x) => { run += x.amount; pts.push([x.t, run]); });
    const t0 = pts[0][0], t1 = Math.max(g.deadline ? parseDay(g.deadline).getTime() : 0, pts[pts.length - 1][0], t0 + 864e5);
    const mx = Math.max(g.target, ...pts.map((p) => p[1]));
    const X = (t) => ((t - t0) / (t1 - t0)) * 300, Y = (v) => 58 - (Math.max(0, v) / mx) * 54;
    const line = pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(" ");
    const ideal = g.deadline ? `<line x1="${X(t0)}" y1="${Y(0)}" x2="${X(parseDay(g.deadline).getTime())}" y2="${Y(g.target)}" stroke="var(--tv-text-3)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>` : "";
    return `<svg class="spark" viewBox="0 0 300 62" preserveAspectRatio="none" aria-label="Savings over time">${ideal}<line x1="0" x2="300" y1="${Y(g.target)}" y2="${Y(g.target)}" stroke="var(--tv-line)" vector-effect="non-scaling-stroke"/><path d="${line}" fill="none" stroke="var(--tv-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function render() {
    const total = state.goals.reduce((a, g) => a + saved(g), 0);
    const target = state.goals.reduce((a, g) => a + g.target, 0);
    const done = state.goals.filter((g) => saved(g) >= g.target).length;
    const weekly = state.goals.reduce((a, g) => { const p = plan(g); return a + (p && !p.late ? p.week : 0); }, 0);
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Saved so far</span><b>${money(total)}</b></div>
      <div class="tv-kpi"><span>Of all goals</span><b>${target ? Math.round((total / target) * 100) : 0}%</b><span>${money(target)} in total</span></div>
      <div class="tv-kpi"><span>To save per week</span><b>${money(weekly)}</b><span>to hit every date</span></div>
      <div class="tv-kpi"><span>Goals reached</span><b>${done} / ${state.goals.length}</b></div>`;

    $("goals").innerHTML = state.goals.map((g) => {
      const s = saved(g);
      const pct = Math.min(100, (s / g.target) * 100);
      const p = plan(g);
      const isDone = s >= g.target;
      const planHtml = isDone
        ? `<div class="tv-alert tv-alert--ok">🎉 Goal reached. Enjoy it!</div>`
        : p && p.late
          ? `<div class="tv-alert tv-alert--warn">The date has passed with ${money(p.left)} to go. Pick a new date below.</div>`
          : p
            ? `<div class="plan"><div><b>${money(p.week)}</b><span>per week</span></div><div><b>${money(p.month)}</b><span>per month</span></div><div><b>${p.days}</b><span>days left</span></div></div>`
            : `<p class="tv-small" style="margin:0">${money(g.target - s)} to go. Add a date to get a weekly plan.</p>`;
      return `<article class="tv-card tv-card--pad goal${isDone ? " is-done" : ""}" data-id="${g.id}">
        <div class="goal__top">
          <span class="goal__emoji" aria-hidden="true">${esc(g.emoji || "🎯")}</span>
          <div style="flex:1;min-width:0"><div class="goal__name">${esc(g.name)}</div><div class="tv-small">${g.deadline ? "by " + parseDay(g.deadline).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "no date"}</div></div>
          <button class="tv-icon-btn tv-icon-btn--danger" data-act="del" aria-label="Delete ${esc(g.name)}" title="Delete goal">✕</button>
        </div>
        <div class="goal__amounts"><b>${money(s)}</b><span class="tv-muted">of ${money(g.target)} · ${Math.floor(pct)}%</span></div>
        <div class="tv-progress" style="--p:${pct}%"><i></i></div>
        ${isDone ? "" : pace(g)}
        ${spark(g)}
        ${planHtml}
        <form class="deposit" data-act="deposit">
          <input class="tv-input" type="number" step="0.01" name="amount" placeholder="Amount" aria-label="Amount to add to ${esc(g.name)}" required>
          <button class="tv-btn tv-btn--primary" type="submit" name="dir" value="in">Add</button>
          <button class="tv-btn" type="submit" name="dir" value="out" title="Take money out">Take out</button>
        </form>
        <details>
          <summary>History and settings</summary>
          <div class="tv-stack" style="gap:12px;margin-top:12px">
            <ul class="history">${g.log.slice().reverse().map((x) => `<li><span>${new Date(x.t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span><b class="${x.amount < 0 ? "neg" : ""}">${x.amount < 0 ? "" : "+"}${money(x.amount)}</b></li>`).join("") || "<li>No entries yet.</li>"}</ul>
            <div class="tv-fields">
              <label class="tv-field"><span class="tv-label">Target</span><input class="tv-input" type="number" min="1" step="0.01" value="${g.target}" data-edit="target"></label>
              <label class="tv-field"><span class="tv-label">Date</span><input class="tv-input" type="date" value="${g.deadline || ""}" data-edit="deadline"></label>
            </div>
          </div>
        </details>
      </article>`;
    }).join("");
    $("empty").hidden = state.goals.length > 0;
  }

  /* ---- create ---- */
  $("emojiPick").innerHTML = EMOJIS.map((e, i) => `<button type="button" aria-pressed="${i === 0}" aria-label="Icon ${e}">${e}</button>`).join("");
  $("emojiPick").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    emoji = b.textContent;
    $("emojiPick").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  });
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const target = parseFloat(f.elements.gtarget.value);
    const start = parseFloat(f.elements.gsaved.value) || 0;
    if (!(target > 0)) return;
    const g = { id: uid(), name: f.elements.gname.value.trim(), target: Math.round(target * 100) / 100, deadline: f.elements.gdate.value || "", emoji, log: [] };
    if (start) g.log.push({ t: Date.now(), amount: Math.round(start * 100) / 100 });
    state.goals.push(g);
    TV.log("tropsave", "New goal", g.name);
    save(); f.reset(); render();
  });

  /* ---- goal actions ---- */
  $("goals").addEventListener("submit", (e) => {
    const f = e.target.closest('[data-act="deposit"]');
    if (!f) return;
    e.preventDefault();
    const g = state.goals.find((x) => x.id === f.closest("[data-id]").dataset.id);
    const amt = Math.abs(parseFloat(f.elements.amount.value));
    if (!g || !amt) return;
    const out = e.submitter && e.submitter.value === "out";
    const was = saved(g) >= g.target;
    g.log.push({ t: Date.now(), amount: out ? -amt : amt });
    save(); render();
    if (!was && saved(g) >= g.target) { TV.toast(`🎉 You reached “${g.name}”!`, 4000); TV.log("tropsave", "Goal reached", g.name); }
    else TV.toast(out ? `Took out ${money(amt)}` : `Added ${money(amt)}`);
  });
  $("goals").addEventListener("click", (e) => {
    const b = e.target.closest('[data-act="del"]');
    if (!b) return;
    const g = state.goals.find((x) => x.id === b.closest("[data-id]").dataset.id);
    if (g && confirm(`Delete the goal “${g.name}” and its history?`)) {
      state.goals = state.goals.filter((x) => x !== g);
      save(); render();
    }
  });
  $("goals").addEventListener("change", (e) => {
    const inp = e.target.closest("[data-edit]");
    if (!inp) return;
    const g = state.goals.find((x) => x.id === inp.closest("[data-id]").dataset.id);
    if (!g) return;
    if (inp.dataset.edit === "target") { const v = parseFloat(inp.value); if (v > 0) g.target = Math.round(v * 100) / 100; }
    else g.deadline = inp.value || "";
    save(); render();
  });

  /* ---- settings & files ---- */
  $("currency").innerHTML = CURRENCIES.map((c) => `<option ${c === state.currency ? "selected" : ""}>${c}</option>`).join("");
  $("currency").addEventListener("change", (e) => { state.currency = e.target.value; setFmt(); save(); render(); });
  $("backupBtn").addEventListener("click", () => TV.download("tropsave-backup.json", JSON.stringify({ app: "tropsave", version: 1, ...state }, null, 2), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || data.app !== "tropsave" || !Array.isArray(data.goals)) throw new Error();
      if (state.goals.length && !confirm("Replace your current goals with the ones in this file?")) return;
      state = { goals: data.goals.filter((g) => g && g.name && g.target > 0).map((g) => ({ ...g, id: g.id || uid(), log: Array.isArray(g.log) ? g.log : [] })), currency: CURRENCIES.includes(data.currency) ? data.currency : "EUR" };
      setFmt(); save(); render();
    } catch (err) { TV.toast("That file isn't a TropSave backup."); }
  });

  setFmt();
  render();
  // sent from the hub box, the Ctrl K panel or the Claude chat
  TV.receive("tropsave", (m) => {
    const x = m.data; if (m.kind !== "save" || !x || !(x.amount > 0)) return false;
    if (!state.goals.length) return { ok: false, info: "Make a savings goal in TropSave first." };
    if (x.currency && x.currency !== state.currency) return { ok: false, info: `Your goals are in ${state.currency} and this is in ${x.currency}.` };
    const q = String(x.goal || "").toLowerCase(), hit = q ? state.goals.filter((g) => { const n = g.name.toLowerCase(); return n.includes(q) || q.includes(n) || q.split(/\s+/).some((w) => w.length > 3 && n.includes(w)); }) : state.goals;
    if (hit.length !== 1) return { ok: false, info: `Which goal? You have ${state.goals.map((g) => "“" + g.name + "”").slice(0, 5).join(", ")}.` };
    const g = hit[0]; g.log.push({ t: Date.now(), amount: x.out ? -x.amount : x.amount }); save(); render();
    TV.log("tropsave", x.out ? "Took out" : "Saved", `${money(x.amount)} ${g.name}`);
    return `${money(x.amount)} ${x.out ? "out of" : "to"} “${g.name}”: ${money(saved(g))} of ${money(g.target)}`;
  });
})();
