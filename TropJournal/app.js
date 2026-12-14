/* TropJournal — A daily journal with moods. Data stays in this browser (localStorage "tropjournal.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropjournal.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const MOODS = [["😞", "Awful"], ["🙁", "Bad"], ["😐", "Okay"], ["🙂", "Good"], ["😄", "Great"]];
  const PROMPTS = ["What made you smile today?", "What's one thing you learned today?", "What drained your energy, and what gave you energy?", "What would make tomorrow a good day?", "Who are you grateful for, and why?", "What's worrying you? What's one small step you could take?", "What did you do today that you're proud of?", "If today had a title, what would it be?", "What do you want to remember about today?", "What would you tell yourself a year ago?", "What's something you're looking forward to?", "Where did you spend your time today? Is that how you want it?", "What did you avoid today, and why?", "Describe a moment today in detail: what did you see, hear, feel?", "What's one habit you'd like to start, or stop?"];
  let state = TV.load(KEY, null);
  if (!state || typeof state.days !== "object") state = { days: {} };
  const save = () => TV.save(KEY, state);
  let day = dayKey();
  let calYm = day.slice(0, 7);
  let promptIdx = 0;
  const entry = (k) => state.days[k] || { mood: 0, energy: 0, text: "", grat: ["", "", ""] };
  const hasContent = (e) => e && (e.mood || e.energy || (e.text || "").trim() || (e.grat || []).some((g) => g && g.trim()));
  const shift = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };

  function loadDay() {
    const e = entry(day);
    const d = parseDay(day);
    const rel = Math.round((parseDay(dayKey()) - d) / 864e5);
    $("dayName").textContent = rel === 0 ? "Today" : rel === 1 ? "Yesterday" : d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: d.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined });
    $("nextD").disabled = day >= dayKey();
    $("moods").innerHTML = MOODS.map(([em, n], i) => `<button type="button" data-mood="${i + 1}" aria-pressed="${e.mood === i + 1}"><span>${em}</span>${n}</button>`).join("");
    $("energy").innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" data-en="${n}" class="${e.energy >= n ? "on" : ""}" aria-label="Energy ${n} of 5">${n}</button>`).join("");
    $("text").value = e.text || "";
    [0, 1, 2].forEach((i) => { $("g" + i).value = (e.grat || [])[i] || ""; });
    promptIdx = Math.abs([...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % PROMPTS.length;
    $("prompt").textContent = PROMPTS[promptIdx];
    $("saved").textContent = e.updated ? `Saved ${new Date(e.updated).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : "";
    calYm = day.slice(0, 7);
    renderSide();
  }
  function store(patch) {
    const e = { ...entry(day), ...patch, updated: Date.now() };
    if (hasContent(e)) state.days[day] = e; else delete state.days[day];
    save();
    $("saved").textContent = `Saved ${new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
  }
  $("moods").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mood]");
    if (!b) return;
    const m = +b.dataset.mood;
    const was = entry(day).mood;
    store({ mood: was === m ? 0 : m });
    if (!was) TV.log("tropjournal", "Wrote in the journal", MOODS[m - 1][1]);
    loadDay();
  });
  $("energy").addEventListener("click", (e) => { const b = e.target.closest("[data-en]"); if (b) { const n = +b.dataset.en; store({ energy: entry(day).energy === n ? 0 : n }); loadDay(); } });
  let t = null;
  const typed = () => { clearTimeout(t); t = setTimeout(() => { store({ text: $("text").value, grat: [0, 1, 2].map((i) => $("g" + i).value) }); renderSide(); }, 400); };
  ["text", "g0", "g1", "g2"].forEach((id) => $(id).addEventListener("input", typed));
  window.addEventListener("beforeunload", () => { clearTimeout(t); if ($("text").value || entry(day).text) store({ text: $("text").value, grat: [0, 1, 2].map((i) => $("g" + i).value) }); });
  $("newPrompt").addEventListener("click", () => { promptIdx = (promptIdx + 1) % PROMPTS.length; $("prompt").textContent = PROMPTS[promptIdx]; });
  const go = (k) => { clearTimeout(t); if (k > dayKey()) return; day = k; loadDay(); };
  const flush = () => { if (t) { clearTimeout(t); t = null; store({ text: $("text").value, grat: [0, 1, 2].map((i) => $("g" + i).value) }); } };
  $("prevD").addEventListener("click", () => { flush(); go(shift(day, -1)); });
  $("nextD").addEventListener("click", () => { flush(); go(shift(day, 1)); });
  $("todayBtn").addEventListener("click", () => { flush(); go(dayKey()); });
  $("clearDay").addEventListener("click", () => { if (hasContent(state.days[day]) && confirm("Clear everything you wrote on this day?")) { delete state.days[day]; save(); loadDay(); } });

  function renderSide() {
    // KPIs
    const keys = Object.keys(state.days).filter((k) => hasContent(state.days[k])).sort();
    let streak = 0;
    let k = dayKey();
    if (!state.days[k]) k = shift(k, -1);
    while (state.days[k] && hasContent(state.days[k])) { streak++; k = shift(k, -1); }
    const month = keys.filter((x) => x.startsWith(dayKey().slice(0, 7)) && state.days[x].mood);
    const avg = month.length ? month.reduce((a, x) => a + state.days[x].mood, 0) / month.length : 0;
    const words = keys.reduce((a, x) => a + ((state.days[x].text || "").match(/[\p{L}\p{N}']+/gu) || []).length, 0);
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Streak</span><b>${streak} day${streak === 1 ? "" : "s"}</b></div>
      <div class="tv-kpi"><span>Mood this month</span><b>${avg ? MOODS[Math.round(avg) - 1][0] + " " + avg.toFixed(1) : "—"}</b></div>
      <div class="tv-kpi"><span>Days written</span><b>${keys.length}</b></div>
      <div class="tv-kpi"><span>Words</span><b>${words.toLocaleString()}</b></div>`;
    // calendar
    const [y, m] = calYm.split("-").map(Number);
    $("monthName").textContent = new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const first = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const n = new Date(y, m, 0).getDate();
    let cells = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((h) => `<span class="h">${h}</span>`).join("");
    for (let i = 0; i < first; i++) cells += "<span></span>";
    for (let d = 1; d <= n; d++) {
      const kk = `${calYm}-${pad2(d)}`;
      const e = state.days[kk];
      const cls = [e && e.mood ? "m" + e.mood : "", kk === dayKey() ? "today" : "", kk === day ? "sel" : "", kk > dayKey() ? "future" : ""].join(" ");
      cells += `<button type="button" class="${cls}" data-day="${kk}" ${kk > dayKey() ? "disabled" : ""} aria-label="${kk}${e && e.mood ? ", " + MOODS[e.mood - 1][1] : ""}">${e && !e.mood && hasContent(e) ? "•" : d}</button>`;
    }
    $("cal").innerHTML = cells;
    // sparkline
    const pts = [];
    for (let i = 29; i >= 0; i--) { const kk = shift(dayKey(), -i); const e = state.days[kk]; if (e && e.mood) pts.push([(29 - i) * (300 / 29), 56 - (e.mood - 1) * 13]); }
    $("spark").innerHTML = `<line x1="0" x2="300" y1="30" y2="30" stroke="var(--tv-line)" stroke-dasharray="3 4"/>` + (pts.length > 1 ? `<polyline fill="none" stroke="var(--tv-accent)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${pts.map((p) => p.join(",")).join(" ")}"/>` : "") + pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="var(--tv-accent)"/>`).join("") + (pts.length ? "" : `<text x="150" y="34" text-anchor="middle" font-size="11" fill="var(--tv-text-3)">Pick a mood to start the line</text>`);
    renderSearch();
  }
  function renderSearch() {
    const q = $("search").value.trim().toLowerCase();
    if (!q) { $("results").innerHTML = ""; return; }
    const hits = Object.keys(state.days).sort().reverse().filter((k) => `${state.days[k].text || ""} ${(state.days[k].grat || []).join(" ")}`.toLowerCase().includes(q)).slice(0, 40);
    $("results").innerHTML = hits.map((k) => {
      const txt = `${state.days[k].text || ""} ${(state.days[k].grat || []).join(" ")}`;
      const i = txt.toLowerCase().indexOf(q);
      const snip = txt.slice(Math.max(0, i - 30), i + 60);
      return `<li><button type="button" data-day="${k}">${parseDay(k).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })} ${state.days[k].mood ? MOODS[state.days[k].mood - 1][0] : ""}<small>…${esc(snip)}…</small></button></li>`;
    }).join("") || `<li class="tv-small">Nothing found.</li>`;
  }
  $("search").addEventListener("input", renderSearch);
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-day]"); if (b && !b.disabled) { flush(); go(b.dataset.day); } });
  const shiftYm = (s, n) => { const [y, m] = s.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; };
  $("prevM").addEventListener("click", () => { calYm = shiftYm(calYm, -1); renderSide(); });
  $("nextM").addEventListener("click", () => { if (calYm < dayKey().slice(0, 7)) { calYm = shiftYm(calYm, 1); renderSide(); } });
  $("mdBtn").addEventListener("click", () => {
    const keys = Object.keys(state.days).filter((k) => hasContent(state.days[k])).sort();
    if (!keys.length) return TV.toast("Nothing written yet");
    const out = keys.map((k) => {
      const e = state.days[k];
      const g = (e.grat || []).filter((x) => x && x.trim());
      return `## ${parseDay(k).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}\n` + (e.mood ? `Mood: ${MOODS[e.mood - 1][0]} ${MOODS[e.mood - 1][1]}` : "") + (e.energy ? ` · Energy: ${e.energy}/5` : "") + `\n\n${e.text || ""}\n` + (g.length ? `\nGood things:\n${g.map((x) => "- " + x).join("\n")}\n` : "");
    }).join("\n");
    TV.download(`journal-${dayKey()}.md`, `# My journal\n\n${out}`, "text/markdown");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropjournal-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (typeof j.days !== "object") throw 0;
      const clash = Object.keys(j.days).filter((k) => state.days[k]).length;
      if (clash && !confirm(`${clash} day(s) exist in both. Replace those with the backup?`)) return;
      Object.assign(state.days, j.days);
      save(); loadDay(); TV.toast("Imported");
    } catch (err) { TV.toast("That file isn't a TropJournal backup"); }
  });
  loadDay();
})();
