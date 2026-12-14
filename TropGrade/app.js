/* TropGrade — Grade averages and what you need. Data stays in this browser (localStorage "tropgrade.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgrade.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SCALES = {
    nl: { min: 1, max: 10, pass: 5.5, step: 0.1, dec: 1, better: 1 },
    pct: { min: 0, max: 100, pass: 55, step: 1, dec: 0, better: 1 },
    us: { min: 0, max: 4, pass: 2, step: 0.01, dec: 2, better: 1 },
    de: { min: 1, max: 6, pass: 4, step: 0.1, dec: 1, better: -1 },
  };
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.subjects)) state = null;
  const blank = (name) => ({ id: uid(), name, credits: 0, goal: null, grades: [{ id: uid(), name: "", grade: "", weight: "1" }] });
  if (!state) state = { scale: "nl", current: null, subjects: [{ ...blank("Mathematics"), grades: [{ id: uid(), name: "Test 1", grade: "6.8", weight: "1" }, { id: uid(), name: "Test 2", grade: "5.9", weight: "2" }, { id: uid(), name: "", grade: "", weight: "1" }] }, blank("English")] };
  if (!SCALES[state.scale]) state.scale = "nl";
  if (!state.subjects.length) state.subjects.push(blank("Subject 1"));
  if (!state.subjects.find((s) => s.id === state.current)) state.current = state.subjects[0].id;
  const save = () => TV.save(KEY, state);
  const S = () => SCALES[state.scale];
  const sub = () => state.subjects.find((s) => s.id === state.current);
  const n = (v) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) ? x : NaN; };
  const fmt = (v) => (isFinite(v) ? v.toFixed(S().dec) : "—");
  const passes = (v) => (S().better > 0 ? v >= S().pass - 1e-9 : v <= S().pass + 1e-9);

  function average(s) {
    let sum = 0, w = 0;
    s.grades.forEach((g) => { const gv = n(g.grade), wv = n(g.weight); if (isFinite(gv) && isFinite(wv) && wv > 0) { sum += gv * wv; w += wv; } });
    return { avg: w ? sum / w : NaN, weight: w, sum };
  }
  function overall() {
    let sum = 0, w = 0, plain = 0, cnt = 0;
    state.subjects.forEach((s) => { const a = average(s).avg; if (isFinite(a)) { plain += a; cnt++; const c = n(s.credits) > 0 ? n(s.credits) : 0; if (c) { sum += a * c; w += c; } } });
    return { weighted: w ? sum / w : NaN, plain: cnt ? plain / cnt : NaN, cnt, credits: w };
  }

  function renderSubjects() {
    $("subjects").innerHTML = state.subjects.map((s) => {
      const a = average(s).avg;
      return `<button type="button" class="subj ${isFinite(a) ? (passes(a) ? "pass" : "fail") : ""}" data-sid="${s.id}" aria-pressed="${s.id === state.current}">${esc(s.name)}<b>${fmt(a)}</b></button>`;
    }).join("") + `<button type="button" class="tv-btn tv-btn--sm" id="addS">＋ Subject</button>`;
  }
  function renderRows() {
    const s = sub(), sc = S();
    $("sName").textContent = s.name;
    $("credits").value = s.credits || "";
    $("goal").value = s.goal ?? "";
    $("goal").placeholder = sc.pass;
    $("rows").innerHTML = `<div class="grow head"><span>Test</span><span>Grade</span><span>Weight</span><span></span></div>` + s.grades.map((g) => `<div class="grow" data-gid="${g.id}">
      <input class="tv-input" data-f="name" value="${esc(g.name)}" placeholder="e.g. Exam" maxlength="40" aria-label="Test name">
      <input class="tv-input" data-f="grade" value="${esc(g.grade)}" inputmode="decimal" placeholder="${sc.better > 0 ? sc.max : sc.min}" aria-label="Grade">
      <input class="tv-input" data-f="weight" value="${esc(g.weight)}" inputmode="decimal" placeholder="1" aria-label="Weight">
      <button class="tv-icon-btn tv-icon-btn--danger" type="button" data-delg aria-label="Remove">✕</button></div>`).join("");
  }
  function renderResult() {
    const s = sub(), sc = S();
    const a = average(s);
    $("avg").textContent = fmt(a.avg);
    $("avg").className = "avg " + (isFinite(a.avg) ? (passes(a.avg) ? "pass" : "fail") : "");
    const pct = (v) => ((v - sc.min) / (sc.max - sc.min)) * 100;
    const fill = isFinite(a.avg) ? (sc.better > 0 ? pct(a.avg) : 100 - pct(a.avg)) : 0;
    const passPos = sc.better > 0 ? pct(sc.pass) : 100 - pct(sc.pass);
    $("bar").innerHTML = `<span style="width:${Math.max(0, Math.min(100, fill))}%"></span><i class="passmark" style="left:${passPos}%" title="Pass mark"></i>`;
    $("avgSub").textContent = isFinite(a.avg) ? `${passes(a.avg) ? "Passing" : "Not passing yet"} · pass mark ${sc.pass} · total weight ${+a.weight.toFixed(2)}` : "Add a grade to see your average.";
    // what do I need
    const target = isFinite(n($("target").value)) ? n($("target").value) : isFinite(n(s.goal)) ? n(s.goal) : sc.pass;
    if (!$("target").value) $("target").placeholder = target;
    const w = n($("nextW").value) > 0 ? n($("nextW").value) : 1;
    const need = (target * (a.weight + w) - a.sum) / w;
    let msg;
    if (!a.weight) msg = `Score <b>${fmt(target)}</b> on it and that's your average.`;
    else if (sc.better > 0 ? need > sc.max : need < sc.min) msg = `<b>${fmt(need)}</b><br>That's not possible on one test. Even a perfect ${sc.better > 0 ? sc.max : sc.min} gives you ${fmt((a.sum + (sc.better > 0 ? sc.max : sc.min) * w) / (a.weight + w))}. Try a heavier test or more tests.`;
    else if (sc.better > 0 ? need <= sc.min : need >= sc.max) msg = `You're safe: even a ${sc.better > 0 ? sc.min : sc.max} keeps you at ${fmt((a.sum + (sc.better > 0 ? sc.min : sc.max) * w) / (a.weight + w))}.`;
    else msg = `You need ${sc.better > 0 ? "at least" : "at most"} <b>${fmt(sc.better > 0 ? Math.ceil(need / sc.step - 1e-9) * sc.step : Math.floor(need / sc.step + 1e-9) * sc.step)}</b><br>on a test with weight ${+w.toFixed(2)} to reach ${fmt(target)}.`;
    $("needOut").innerHTML = msg;
    // overall
    const o = overall();
    const passed = state.subjects.filter((x) => { const v = average(x).avg; return isFinite(v) && passes(v); }).length;
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Overall average</span><b>${fmt(o.plain)}</b></div>
      <div class="tv-kpi"><span>Weighted by credits</span><b>${o.credits ? fmt(o.weighted) : "—"}</b></div>
      <div class="tv-kpi"><span>Subjects passing</span><b>${passed} / ${o.cnt}</b></div>
      <div class="tv-kpi"><span>Credits counted</span><b>${o.credits || 0}</b></div>`;
    renderSubjects();
  }
  function renderAll() { renderRows(); renderResult(); }

  $("rows").addEventListener("input", (e) => {
    const f = e.target.dataset.f;
    if (!f) return;
    const g = sub().grades.find((x) => x.id === e.target.closest("[data-gid]").dataset.gid);
    g[f] = e.target.value.slice(0, 40);
    const v = n(e.target.value);
    e.target.style.borderColor = f === "grade" && e.target.value && (!isFinite(v) || v < S().min || v > S().max) ? "var(--tv-danger)" : "";
    // keep one empty row at the bottom
    const last = sub().grades[sub().grades.length - 1];
    if (last.grade || last.name) { sub().grades.push({ id: uid(), name: "", grade: "", weight: "1" }); save(); const focusId = g.id, fld = f; renderRows(); const el = $("rows").querySelector(`[data-gid="${focusId}"] [data-f="${fld}"]`); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    save(); renderResult();
  });
  $("rows").addEventListener("click", (e) => {
    if (!e.target.closest("[data-delg]")) return;
    const id = e.target.closest("[data-gid]").dataset.gid;
    sub().grades = sub().grades.filter((x) => x.id !== id);
    if (!sub().grades.length) sub().grades.push({ id: uid(), name: "", grade: "", weight: "1" });
    save(); renderAll();
  });
  $("addRow").addEventListener("click", () => { sub().grades.push({ id: uid(), name: "", grade: "", weight: "1" }); save(); renderRows(); $("rows").querySelector(".grow:last-child input").focus(); });
  $("subjects").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sid]");
    if (b) { state.current = b.dataset.sid; $("target").value = ""; save(); renderAll(); return; }
    if (e.target.closest("#addS")) {
      const name = (prompt("Subject name:", "") || "").trim();
      if (!name) return;
      const s = blank(name.slice(0, 40));
      state.subjects.push(s); state.current = s.id; save(); renderAll();
    }
  });
  $("renameS").addEventListener("click", () => { const name = (prompt("New name:", sub().name) || "").trim(); if (name) { sub().name = name.slice(0, 40); save(); renderAll(); } });
  $("delS").addEventListener("click", () => {
    if (!confirm(`Delete “${sub().name}” and its grades?`)) return;
    state.subjects = state.subjects.filter((s) => s !== sub());
    if (!state.subjects.length) state.subjects.push(blank("Subject 1"));
    state.current = state.subjects[0].id; save(); renderAll();
  });
  $("credits").addEventListener("input", () => { sub().credits = n($("credits").value) || 0; save(); renderResult(); });
  $("goal").addEventListener("input", () => { sub().goal = $("goal").value === "" ? null : n($("goal").value); save(); renderResult(); });
  ["target", "nextW"].forEach((id) => $(id).addEventListener("input", renderResult));
  $("scale").value = state.scale;
  $("scale").addEventListener("change", () => { state.scale = $("scale").value; save(); renderAll(); });
  $("backupBtn").addEventListener("click", () => TV.download(`tropgrade-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.subjects) || !j.subjects.length) throw 0; state = j; if (!SCALES[state.scale]) state.scale = "nl"; state.current = state.subjects[0].id; save(); $("scale").value = state.scale; renderAll(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropGrade backup"); }
  });
  window.TropGrade = { average };
  renderAll();
})();
