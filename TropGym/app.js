/* TropGym — Workout log and personal records. Data stays in this browser (localStorage "tropgym.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgym.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const LIB = ["Bench press", "Incline bench press", "Dumbbell press", "Overhead press", "Squat", "Front squat", "Leg press", "Deadlift", "Romanian deadlift", "Hip thrust", "Lunges", "Leg curl", "Leg extension", "Calf raise", "Pull-up", "Chin-up", "Lat pulldown", "Barbell row", "Dumbbell row", "Seated cable row", "Face pull", "Lateral raise", "Biceps curl", "Hammer curl", "Triceps pushdown", "Dips", "Skull crusher", "Push-up", "Plank (seconds)", "Crunch", "Hanging leg raise"];
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.workouts)) state = { workouts: [], unit: "kg", rest: 90, prog: "" };
  const save = () => TV.save(KEY, state);
  let date = dayKey();
  const e1rm = (w, r) => (r > 0 && w > 0 ? (r === 1 ? w : w * (1 + r / 30)) : 0);
  const workout = (d, create) => { let w = state.workouts.find((x) => x.date === d); if (!w && create) { w = { id: uid(), date: d, items: [] }; state.workouts.push(w); } return w; };
  const allNames = () => [...new Set([...LIB, ...state.workouts.flatMap((w) => w.items.map((i) => i.ex))])].sort();
  const num = (v) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) ? x : 0; };
  function lastTime(ex, before) {
    const ws = state.workouts.filter((w) => w.date < before && w.items.some((i) => i.ex === ex)).sort((a, b) => (a.date < b.date ? 1 : -1));
    return ws.length ? ws[0].items.find((i) => i.ex === ex) : null;
  }
  function bests(ex, before) {
    let w = 0, r = 0, e = 0;
    state.workouts.filter((x) => !before || x.date < before).forEach((wk) => wk.items.filter((i) => i.ex === ex).forEach((i) => i.sets.filter((s) => s.done).forEach((s) => { w = Math.max(w, num(s.w)); r = Math.max(r, num(s.r)); e = Math.max(e, e1rm(num(s.w), num(s.r))); })));
    return { w, r, e };
  }
  function renderWorkout() {
    const w = workout(date);
    const rel = Math.round((parseDay(dayKey()) - parseDay(date)) / 864e5);
    $("wTitle").textContent = rel === 0 ? "Today's workout" : rel === 1 ? "Yesterday's workout" : `Workout · ${parseDay(date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}`;
    $("exNames").innerHTML = allNames().map((n) => `<option value="${esc(n)}">`).join("");
    const items = w ? w.items : [];
    $("exlist").innerHTML = items.map((it, k) => {
      const last = lastTime(it.ex, date);
      const pb = bests(it.ex, date);
      return `<div class="ex" data-k="${k}"><div class="ex__top"><b>${esc(it.ex)}</b><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-act="copy" ${last ? "" : "disabled"}>Same as last time</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="delex" aria-label="Remove exercise">✕</button></div>
        <div class="last">${last ? `Last time: ${last.sets.filter((s) => s.done || s.r).map((s) => `${s.r}×${s.w || 0}`).join(", ")}` : "First time logging this one"}${pb.e ? ` · best e1RM ${pb.e.toFixed(1)} ${state.unit}` : ""}</div>
        <div class="set sethead"><span>Set</span><span>Reps</span><span>${state.unit}</span><span>Done</span><span></span></div>
        ${it.sets.map((s, j) => { const isPr = s.done && pb.e && e1rm(num(s.w), num(s.r)) > pb.e + 1e-9; return `<div class="set ${isPr ? "pr" : ""}" data-j="${j}"><span class="n">${j + 1}${isPr ? "🏆" : ""}</span><input class="tv-input" inputmode="numeric" data-f="r" value="${esc(s.r)}" placeholder="${last && last.sets[j] ? esc(last.sets[j].r) : "8"}" aria-label="Reps"><input class="tv-input" inputmode="decimal" data-f="w" value="${esc(s.w)}" placeholder="${last && last.sets[j] ? esc(last.sets[j].w) : "0"}" aria-label="Weight"><button type="button" class="chk ${s.done ? "on" : ""}" data-act="done" aria-label="Set done" aria-pressed="${!!s.done}">✓</button><button class="tv-icon-btn" type="button" data-act="delset" aria-label="Remove set">−</button></div>`; }).join("")}
        <button class="tv-btn tv-btn--sm" type="button" data-act="addset">＋ Set</button></div>`;
    }).join("");
    $("noEx").hidden = items.length > 0;
  }
  function renderSide() {
    const today = parseDay(dayKey());
    const wk = (d) => { const x = parseDay(d); const m = new Date(x); m.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(m); };
    const done = state.workouts.filter((w) => w.items.some((i) => i.sets.some((s) => s.done)));
    const thisWeek = done.filter((w) => wk(w.date) === wk(dayKey())).length;
    const weeks = new Set(done.map((w) => wk(w.date)));
    let streak = 0; const c = new Date(today); c.setDate(c.getDate() - ((c.getDay() + 6) % 7));
    if (!weeks.has(dayKey(c))) c.setDate(c.getDate() - 7);
    while (weeks.has(dayKey(c))) { streak++; c.setDate(c.getDate() - 7); }
    const vol = done.filter((w) => (today - parseDay(w.date)) / 864e5 < 30).reduce((a, w) => a + w.items.reduce((b, i) => b + i.sets.filter((s) => s.done).reduce((x, s) => x + num(s.r) * num(s.w), 0), 0), 0);
    $("kpis").innerHTML = `<div class="tv-kpi"><span>Workouts this week</span><b>${thisWeek}</b></div><div class="tv-kpi"><span>Weeks in a row</span><b>${streak}</b></div><div class="tv-kpi"><span>Volume, last 30 days</span><b>${Math.round(vol).toLocaleString()} ${state.unit}</b></div><div class="tv-kpi"><span>Workouts logged</span><b>${done.length}</b></div>`;
    const names = [...new Set(state.workouts.flatMap((w) => w.items.map((i) => i.ex)))].sort();
    if (!names.includes(state.prog)) state.prog = names[0] || "";
    $("progEx").innerHTML = names.map((n) => `<option ${n === state.prog ? "selected" : ""}>${esc(n)}</option>`).join("") || `<option>No data yet</option>`;
    const b = bests(state.prog);
    $("prs").innerHTML = `<div><span>Heaviest</span><b>${b.w || "—"} ${b.w ? state.unit : ""}</b></div><div><span>Most reps</span><b>${b.r || "—"}</b></div><div><span>Est. 1RM</span><b>${b.e ? b.e.toFixed(1) : "—"}</b></div>`;
    const pts = state.workouts.filter((w) => w.items.some((i) => i.ex === state.prog)).sort((a, b) => (a.date < b.date ? -1 : 1)).map((w) => ({ d: w.date, v: Math.max(0, ...w.items.filter((i) => i.ex === state.prog).flatMap((i) => i.sets.filter((s) => s.done).map((s) => e1rm(num(s.w), num(s.r))))) })).filter((p) => p.v > 0);
    if (pts.length) {
      const lo = Math.min(...pts.map((p) => p.v)) * 0.95, hi = Math.max(...pts.map((p) => p.v)) * 1.03;
      const X = (i) => (pts.length === 1 ? 170 : 14 + (i / (pts.length - 1)) * 312), Y = (v) => 150 - ((v - lo) / Math.max(1e-9, hi - lo)) * 130;
      $("chart").innerHTML = `<polyline fill="none" stroke="var(--tv-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${pts.map((p, i) => `${X(i)},${Y(p.v)}`).join(" ")}"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3.5" fill="var(--tv-accent)"><title>${p.d}: ${p.v.toFixed(1)}</title></circle>`).join("")}<text x="4" y="14" font-size="11" fill="var(--tv-text-3)">${hi.toFixed(0)}</text><text x="4" y="164" font-size="11" fill="var(--tv-text-3)">${lo.toFixed(0)}</text>`;
    } else $("chart").innerHTML = `<text x="170" y="90" text-anchor="middle" font-size="13" fill="var(--tv-text-3)">Finish some sets to see your progress</text>`;
    $("hist").innerHTML = done.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 12).map((w) => `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title">${parseDay(w.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</div><div class="tv-item__meta">${w.items.filter((i) => i.sets.some((s) => s.done)).map((i) => esc(i.ex)).join(" · ")}</div></div><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-open="${w.date}">Open</button></li>`).join("") || `<li class="tv-small">Your workouts appear here.</li>`;
  }
  const render = () => { renderWorkout(); renderSide(); };
  function addExercise(name) {
    name = name.trim().slice(0, 60);
    if (!name) return;
    const w = workout(date, true);
    if (w.items.some((i) => i.ex.toLowerCase() === name.toLowerCase())) return TV.toast("Already in this workout");
    const known = allNames().find((n) => n.toLowerCase() === name.toLowerCase());
    w.items.push({ ex: known || name, sets: [{ r: "", w: "", done: false }, { r: "", w: "", done: false }, { r: "", w: "", done: false }] });
    $("exIn").value = "";
    save(); render();
  }
  $("addEx").addEventListener("click", () => addExercise($("exIn").value));
  $("exIn").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addExercise($("exIn").value); } });
  $("exlist").addEventListener("input", (e) => {
    const f = e.target.dataset.f;
    if (!f) return;
    const w = workout(date);
    const it = w.items[+e.target.closest("[data-k]").dataset.k];
    it.sets[+e.target.closest("[data-j]").dataset.j][f] = e.target.value.slice(0, 8);
    save();
  });
  $("exlist").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const w = workout(date);
    const k = +b.closest("[data-k]").dataset.k, it = w.items[k];
    const act = b.dataset.act;
    if (act === "delex") { if (it.sets.some((s) => s.done) && !confirm(`Remove ${it.ex} from this workout?`)) return; w.items.splice(k, 1); if (!w.items.length) state.workouts = state.workouts.filter((x) => x !== w); }
    if (act === "addset") { const prev = it.sets[it.sets.length - 1] || { r: "", w: "" }; it.sets.push({ r: prev.r, w: prev.w, done: false }); }
    if (act === "delset") { it.sets.splice(+b.closest("[data-j]").dataset.j, 1); if (!it.sets.length) it.sets.push({ r: "", w: "", done: false }); }
    if (act === "copy") { const last = lastTime(it.ex, date); if (last) it.sets = last.sets.map((s) => ({ r: s.r, w: s.w, done: false })); }
    if (act === "done") {
      const j = +b.closest("[data-j]").dataset.j, s = it.sets[j];
      const last = lastTime(it.ex, date);
      if (!s.r && last && last.sets[j]) { s.r = last.sets[j].r; s.w = last.sets[j].w; }
      if (!s.r) { TV.toast("Fill in the reps first"); return; }
      s.done = !s.done;
      if (s.done) { startRest(); const pb = bests(it.ex, date); if (pb.e && e1rm(num(s.w), num(s.r)) > pb.e + 1e-9) TV.toast(`🏆 New record on ${it.ex}!`); TV.log("tropgym", "Trained", it.ex); }
    }
    save(); render();
  });
  /* rest timer */
  let restEnd = 0, restIv = 0;
  function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, 0.25, 0.5].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.15, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.18); o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.2); }); } catch (e) {} if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
  function startRest() {
    if (!state.rest) return;
    restEnd = Date.now() + state.rest * 1000;
    $("timer").hidden = false;
    clearInterval(restIv);
    const tick = () => { const s = Math.ceil((restEnd - Date.now()) / 1000); if (s <= 0) { clearInterval(restIv); $("tLeft").textContent = "Go!"; beep(); setTimeout(() => { $("timer").hidden = true; }, 3000); return; } $("tLeft").textContent = `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
    tick(); restIv = setInterval(tick, 250);
  }
  $("timer").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) restEnd += +b.dataset.t * 1000; });
  $("tStop").addEventListener("click", () => { clearInterval(restIv); $("timer").hidden = true; });
  const seg = (id, v) => $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === String(v)));
  $("restSel").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.rest = +b.dataset.v; save(); seg("restSel", state.rest); } });
  $("unitSel").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.unit = b.dataset.v; save(); seg("unitSel", state.unit); render(); } });
  $("progEx").addEventListener("change", () => { state.prog = $("progEx").value; save(); renderSide(); });
  $("wDate").value = date;
  $("wDate").addEventListener("change", () => { if ($("wDate").value) { date = $("wDate").value; render(); } });
  $("hist").addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) { date = b.dataset.open; $("wDate").value = date; render(); window.scrollTo({ top: 0, behavior: "smooth" }); } });
  $("csvBtn").addEventListener("click", () => {
    const rows = [];
    state.workouts.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((w) => w.items.forEach((i) => i.sets.forEach((s, j) => { if (s.done) rows.push([w.date, `"${i.ex.replace(/"/g, '""')}"`, j + 1, s.r, s.w, state.unit].join(",")); })));
    TV.download("workouts.csv", "date,exercise,set,reps,weight,unit\r\n" + rows.join("\r\n"), "text/csv");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropgym-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.workouts)) throw 0; state = { unit: "kg", rest: 90, prog: "", ...j }; save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropGym backup"); }
  });
  seg("restSel", state.rest); seg("unitSel", state.unit);
  window.TropGym = { e1rm };
  render();
})();
