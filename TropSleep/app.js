/* TropSleep — Best times to sleep and wake. Data stays in this browser (localStorage "tropsleep.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropsleep.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.nights)) state = { nights: [], need: 8, wake: "07:00", fall: 15 };
  const save = () => TV.save(KEY, state);
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fmtMin = (m) => { m = ((m % 1440) + 1440) % 1440; const d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60); return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); };
  const hrs = (m) => `${Math.floor(m / 60)}h${m % 60 ? " " + pad2(m % 60) : ""}`;
  const CYCLES = [6, 5, 4, 3];

  function renderCalc() {
    const fall = +$("fall").value;
    const w = $("wake").value;
    if (w) {
      $("bedtimes").innerHTML = CYCLES.map((c) => `<div class="time ${c >= 5 ? "best" : ""}"><b>${fmtMin(toMin(w) - c * 90 - fall)}</b><span>${c} cycles · ${hrs(c * 90)}</span></div>`).join("");
    }
    const b = $("bed").value;
    if (b) {
      $("waketimes").innerHTML = [3, 4, 5, 6].map((c) => `<div class="time ${c >= 5 ? "best" : ""}"><b>${fmtMin(toMin(b) + fall + c * 90)}</b><span>${c} cycles · ${hrs(c * 90)}</span></div>`).join("");
    }
    const n = new Date(), nowMin = n.getHours() * 60 + n.getMinutes();
    $("naps").innerHTML = [[20, "power nap"], [90, "full cycle"]].map(([m, l]) => `<span class="time" style="padding:8px 12px"><b style="font-size:18px">${fmtMin(nowMin + fall + m)}</b><span>${l}</span></span>`).join("");
    state.wake = w; state.fall = fall; save();
  }
  function setNow() { const n = new Date(); $("bed").value = `${pad2(n.getHours())}:${pad2(n.getMinutes())}`; renderCalc(); }
  $("wake").value = state.wake || "07:00";
  $("fall").value = String(state.fall || 15);
  ["wake", "bed", "fall"].forEach((id) => $(id).addEventListener("input", renderCalc));
  $("nowBtn").addEventListener("click", setNow);
  setNow();
  setInterval(renderCalc, 30000);

  /* ---- log ---- */
  let quality = 3;
  const drawStars = () => { $("stars").innerHTML = ["😫", "😕", "😐", "🙂", "😄"].map((e, i) => `<button type="button" data-q="${i + 1}" aria-pressed="${quality === i + 1}" aria-label="${i + 1} of 5">${e}</button>`).join(""); };
  drawStars();
  $("stars").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) { quality = +b.dataset.q; drawStars(); } });
  const dur = (n) => { let m = toMin(n.to) - toMin(n.from); if (m <= 0) m += 1440; return m; };
  $("need").value = state.need || 8;
  $("need").addEventListener("change", () => { const v = parseFloat($("need").value); if (v >= 5 && v <= 11) { state.need = v; save(); renderLog(); } });
  function renderLog() {
    const nights = state.nights.slice().sort((a, b) => (a.night < b.night ? 1 : -1));
    const last7 = nights.filter((n) => (new Date() - parseDay(n.night)) / 864e5 <= 7.5);
    const avg = last7.length ? last7.reduce((a, n) => a + dur(n), 0) / last7.length : 0;
    const need = (state.need || 8) * 60;
    const debt = last7.reduce((a, n) => a + (need - dur(n)), 0);
    const q = last7.length ? last7.reduce((a, n) => a + (n.q || 3), 0) / last7.length : 0;
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Average, last 7 nights</span><b>${avg ? hrs(Math.round(avg)) : "—"}</b></div>
      <div class="tv-kpi"><span>${debt > 0 ? "Sleep debt this week" : "Extra sleep this week"}</span><b style="color:${debt > 120 ? "var(--tv-warn)" : "inherit"}">${last7.length ? hrs(Math.abs(Math.round(debt))) : "—"}</b></div>
      <div class="tv-kpi"><span>Average feeling</span><b>${q ? ["😫", "😕", "😐", "🙂", "😄"][Math.round(q) - 1] + " " + q.toFixed(1) : "—"}</b></div>
      <div class="tv-kpi"><span>Nights logged</span><b>${state.nights.length}</b></div>`;
    const days = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i - 1); days.push(dayKey(d)); }
    const max = Math.max(need + 60, ...state.nights.map(dur), 600);
    $("chart").innerHTML = days.map((k) => {
      const n = state.nights.find((x) => x.night === k);
      const m = n ? dur(n) : 0;
      return `<div title="${k}${n ? ": " + hrs(m) : ""}"><i class="${m && m < need - 60 ? "low" : ""}" style="height:${(m / max) * 100}%"></i></div>`;
    }).join("") + `<span class="target" style="bottom:${(need / max) * 100}%" title="Your target: ${state.need || 8} h"></span>`;
    $("labels").innerHTML = days.map((k) => `<span>${parseDay(k).getDate()}</span>`).join("");
    $("list").innerHTML = nights.slice(0, 10).map((n) => `<li class="tv-item" data-night="${n.night}"><div class="tv-item__main"><div class="tv-item__title">${parseDay(n.night).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })} · <b>${hrs(dur(n))}</b></div><div class="tv-item__meta">${n.from} → ${n.to} · ${["😫", "😕", "😐", "🙂", "😄"][(n.q || 3) - 1]}</div></div><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del aria-label="Delete">✕</button></li>`).join("") || `<li class="tv-small">No nights logged yet.</li>`;
  }
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const n = { night: f.night.value, from: f.from.value, to: f.to.value, q: quality };
    if (!n.night || !n.from || !n.to) return;
    state.nights = state.nights.filter((x) => x.night !== n.night);
    state.nights.push(n);
    save(); renderLog();
    TV.toast(`Saved: ${hrs(dur(n))}`);
    TV.log("tropsleep", "Logged a night", hrs(dur(n)));
  });
  $("list").addEventListener("click", (e) => {
    if (!e.target.closest("[data-del]")) return;
    const k = e.target.closest("[data-night]").dataset.night;
    state.nights = state.nights.filter((x) => x.night !== k);
    save(); renderLog();
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropsleep-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  $("form").elements.night.value = dayKey(yesterday);
  window.TropSleep = { dur };
  renderLog();
})();
