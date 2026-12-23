/* TropBudget — Monthly budget and spending. Data stays in this browser (localStorage "tropbudget.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropbudget.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const OUT = [["groceries", "🛒", "Groceries"], ["housing", "🏠", "Rent & housing"], ["bills", "⚡", "Bills & utilities"], ["transport", "🚆", "Transport"], ["food", "🍔", "Eating out"], ["fun", "🎉", "Going out & fun"], ["shopping", "🛍️", "Shopping"], ["subs", "📺", "Subscriptions"], ["health", "💊", "Health & care"], ["study", "📚", "Study"], ["gifts", "🎁", "Gifts"], ["other", "📦", "Other"]];
  const IN = [["salary", "💼", "Salary"], ["side", "💡", "Side income"], ["giftin", "🎁", "Gift"], ["refund", "↩️", "Refund"], ["otherin", "➕", "Other income"]];
  const CAT = Object.fromEntries([...OUT, ...IN].map(([id, e, n]) => [id, { e, n }]));
  const COLORS = ["#6fdc9c", "#8fb4ff", "#ffb38a", "#ff7eb6", "#ffd479", "#c3a6ff", "#64d2ff", "#ff8f70", "#9fe07a", "#f7a8c8", "#e0a878", "#b0c7d6"];
  const CURRENCIES = ["EUR", "USD", "GBP", "TRY", "CHF", "JPY", "CNY", "KRW", "CAD", "AUD", "SEK", "NOK", "DKK", "PLN"];
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.tx)) state = { tx: [], recur: [], limits: {}, currency: "EUR" };
  state.tx = state.tx.filter((t) => t && t.id && t.amount > 0 && CAT[t.cat] && /^\d{4}-\d{2}-\d{2}$/.test(t.date));
  state.recur = Array.isArray(state.recur) ? state.recur.filter((r) => r && r.id && CAT[r.cat]) : [];
  state.limits = state.limits || {};
  // trips come from TravelTropia's trip mode: {id, name, start, end, plan: {category: amount}, limit}. A payment belongs to one through t.trip.
  const cleanTrips = (a) => (Array.isArray(a) ? a.filter((t) => t && t.id && t.plan && typeof t.plan === "object") : []);
  state.trips = cleanTrips(state.trips);
  if (!CURRENCIES.includes(state.currency)) state.currency = "EUR";
  const save = () => TV.save(KEY, state);
  let fmt;
  const setFmt = () => { fmt = new Intl.NumberFormat(undefined, { style: "currency", currency: state.currency }); };
  setFmt();
  const money = (n) => fmt.format(Math.round(n * 100) / 100);
  let kind = "out";
  const now = new Date();
  let ym = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
  const ymOf = (date) => date.slice(0, 7);
  const thisYm = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; };
  const shiftYm = (s, n) => { const [y, m] = s.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; };
  const daysIn = (s) => { const [y, m] = s.split("-").map(Number); return new Date(y, m, 0).getDate(); };

  // put repeating items into every month from their start up to this month (once each)
  function materialize() {
    let added = 0;
    const last = thisYm();
    state.recur.forEach((r) => {
      for (let m = r.start; m <= last; m = shiftYm(m, 1)) {
        if ((r.skip || []).includes(m)) continue;
        if (state.tx.some((t) => t.recurId === r.id && ymOf(t.date) === m)) continue;
        const day = Math.min(r.day, daysIn(m));
        state.tx.push({ id: uid(), amount: r.amount, cat: r.cat, note: r.note, date: `${m}-${pad2(day)}`, kind: r.kind, recurId: r.id });
        added++;
      }
    });
    if (added) save();
  }

  function fillCats() {
    const list = kind === "out" ? OUT : IN;
    const was = $("catSel").value, trip = kind === "out" && $("tripSel").value;
    $("catSel").innerHTML = list.map(([id, e, n]) => `<option value="${id}">${trip && id === "housing" ? "🛏️ Places to stay" : `${e} ${n}`}</option>`).join("");
    if (list.some(([id]) => id === was)) $("catSel").value = was;
  }

  /* ---- trips ---- */
  const TRIP_CATS = [["transport", "✈️", "Flights & transport", ["transport"]], ["housing", "🛏️", "Places to stay", ["housing"]], ["food", "🍽️", "Food & drink", ["food", "groceries"]], ["fun", "🎟️", "Activities", ["fun"]]];
  const tripOn = (date) => { const t = state.trips.find((x) => x.start && x.end && date >= x.start && date <= x.end); return t ? t.id : ""; };
  const tripMax = (t) => t.limit || Object.values(t.plan).reduce((a, v) => a + (+v || 0), 0);
  let tripTouched = false;
  function fillTrips() {
    const cur = $("tripSel").value, today = dayKey(), open = state.trips.filter((t) => !t.end || t.end >= today || t.id === cur || daysBetween(t.end, today) <= 60);
    $("tripField").hidden = !open.length || kind !== "out";
    $("tripSel").innerHTML = `<option value="">Not for a trip</option>` + open.map((t) => `<option translate="no" value="${esc(t.id)}">${esc(t.name)}</option>`).join("");
    const pick = tripTouched ? cur : tripOn($("form").elements.date.value);
    $("tripSel").value = open.some((t) => t.id === pick) ? pick : "";
    fillCats();
  }
  const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 864e5);
  $("tripSel").addEventListener("change", () => { tripTouched = true; fillCats(); });
  $("form").elements.date.addEventListener("change", () => { if (!tripTouched) fillTrips(); });
  function renderTrips() {
    const today = dayKey(), list = state.trips.slice().sort((a, b) => (a.end && a.end < today) - (b.end && b.end < today) || (a.start || "9").localeCompare(b.start || "9"));
    $("trips").hidden = !list.length;
    $("tripList").innerHTML = list.map((t) => {
      const by = {}; let spent = 0;
      state.tx.forEach((x) => { if (x.trip !== t.id) return; const v = x.kind === "in" ? -x.amount : x.amount; spent += v; by[x.cat] = (by[x.cat] || 0) + v; });
      const max = tripMax(t), left = max - spent, on = t.start && t.end && today >= t.start && today <= t.end, days = on ? daysBetween(today, t.end) + 1 : 0;
      const fmtDay = (d) => parseDay(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });
      const when = !t.start ? "No dates yet" : `${fmtDay(t.start)}${t.end ? ` – ${fmtDay(t.end)}` : ""}${t.end && t.end < today ? " · finished" : on ? " · now" : ` · in ${daysBetween(today, t.start)} day${daysBetween(today, t.start) === 1 ? "" : "s"}`}`;
      const used = TRIP_CATS.flatMap((c) => c[3]), rest = Object.keys(by).filter((c) => !used.includes(c)).reduce((a, c) => a + by[c], 0);
      const bar = (v, m) => `<div class="tv-progress" style="--p:${m ? Math.max(0, Math.min(100, (v / m) * 100)) : 0}%"><i></i></div>`;
      const cls = (v, m) => (m && v > m ? "over" : m && v > m * 0.85 ? "warn" : "");
      return `<article class="trip" data-trip="${esc(t.id)}"><div class="trip__head"><div><h3>${esc(t.name)}</h3><span class="tv-small">${when}</span></div><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-tripdel aria-label="Remove ${esc(t.name)}" title="Remove this trip">✕</button></div>
        <div class="cat ${cls(spent, max)}">${bar(spent, max)}<div class="trip__sum"><b>${money(spent)} of ${money(max)}</b><span>${left < 0 ? `${money(-left)} over` : days ? `${money(left / days)} a day for ${days} more day${days === 1 ? "" : "s"}` : `${money(left)} left`}</span></div></div>
        <div class="trip__cats">${TRIP_CATS.map(([id, e, n, cs]) => { const v = cs.reduce((a, c) => a + (by[c] || 0), 0), m = +t.plan[id] || 0; return v || m ? `<div class="cat ${cls(v, m)}"><div class="cat__row">${e} ${n}<b>${money(v)}${m ? ` / ${money(m)}` : ""}</b></div>${bar(v, m)}</div>` : ""; }).join("")}${rest ? `<div class="cat"><div class="cat__row">📦 Other<b>${money(rest)}</b></div></div>` : ""}</div></article>`;
    }).join("");
  }
  $("tripList").addEventListener("click", (e) => {
    if (!e.target.closest("[data-tripdel]")) return;
    const t = state.trips.find((x) => x.id === e.target.closest("[data-trip]").dataset.trip);
    if (!confirm(`Remove the budget for “${t.name}”? What you spent stays in your months.`)) return;
    state.trips = state.trips.filter((x) => x !== t);
    state.tx.forEach((x) => { if (x.trip === t.id) delete x.trip; });
    save(); fillTrips(); render();
  });
  $("kind").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]");
    if (!b) return;
    kind = b.dataset.kind;
    $("kind").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    fillTrips();
  });

  const tripName = (id) => (state.trips.find((x) => x.id === id) || {}).name || "";
  function renderYear() {
    const y = ym.slice(0, 4), months = Array.from({ length: 12 }, (_, i) => `${y}-${pad2(i + 1)}`);
    const sums = months.map((m) => { const t = state.tx.filter((x) => ymOf(x.date) === m); return { m, inc: t.filter((x) => x.kind === "in").reduce((a, x) => a + x.amount, 0), out: t.filter((x) => x.kind !== "in").reduce((a, x) => a + x.amount, 0) }; });
    const mx = Math.max(1, ...sums.map((x) => Math.max(x.inc, x.out)));
    const bw = 600 / 12;
    $("yearTitle").textContent = `${y} at a glance`;
    $("yearChart").innerHTML = sums.map((x, i) => {
      const hi = (x.inc / mx) * 150, ho = (x.out / mx) * 150, X = i * bw;
      const sel = x.m === ym;
      return `<g data-ym="${x.m}" style="cursor:pointer"><rect x="${X + 2}" y="0" width="${bw - 4}" height="190" fill="${sel ? "var(--tv-accent-soft)" : "transparent"}" rx="6"/>
        <rect x="${X + bw * 0.18}" y="${165 - hi}" width="${bw * 0.3}" height="${hi}" rx="3" fill="var(--tv-ok)"><title>Income ${money(x.inc)}</title></rect>
        <rect x="${X + bw * 0.52}" y="${165 - ho}" width="${bw * 0.3}" height="${ho}" rx="3" fill="var(--tv-danger)" opacity=".85"><title>Spent ${money(x.out)}</title></rect>
        <text x="${X + bw / 2}" y="182" text-anchor="middle" font-size="11" fill="var(--tv-text-3)">${new Date(+y, i, 1).toLocaleDateString(undefined, { month: "short" })}</text></g>`;
    }).join("");
    const inc = sums.reduce((a, x) => a + x.inc, 0), out = sums.reduce((a, x) => a + x.out, 0), used = sums.filter((x) => x.inc || x.out).length;
    $("yearKpis").innerHTML = `<div class="tv-kpi"><span>Income</span><b>${money(inc)}</b></div><div class="tv-kpi"><span>Spent</span><b>${money(out)}</b></div><div class="tv-kpi"><span>Saved</span><b style="color:${inc - out >= 0 ? "var(--tv-ok)" : "var(--tv-danger)"}">${money(inc - out)}</b></div><div class="tv-kpi"><span>Savings rate</span><b>${inc ? Math.round(((inc - out) / inc) * 100) + "%" : "—"}</b></div><div class="tv-kpi"><span>Avg. spent / month</span><b>${used ? money(out / used) : "—"}</b></div>`;
    const byCat = {};
    state.tx.filter((x) => x.date.startsWith(y) && x.kind !== "in").forEach((x) => (byCat[x.cat] = (byCat[x.cat] || 0) + x.amount));
    const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 6);
    $("yearCats").innerHTML = top.length ? `<div class="tv-small" style="margin-bottom:6px">Biggest spending this year</div>` + top.map(([c, v]) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--tv-line)"><span>${CAT[c].e} ${esc(CAT[c].n)}</span><b>${money(v)} <span class="tv-small">${Math.round((v / out) * 100)}%</span></b></div>`).join("") : "";
  }
  $("yearChart").addEventListener("click", (e) => { const g = e.target.closest("[data-ym]"); if (g) { ym = g.dataset.ym; render(); } });
  function render() {
    setTimeout(renderYear);
    renderTrips();
    const [y, m] = ym.split("-").map(Number);
    $("monthName").textContent = new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const txs = state.tx.filter((t) => ymOf(t.date) === ym);
    const income = txs.filter((t) => t.kind === "in").reduce((a, t) => a + t.amount, 0);
    const spent = txs.filter((t) => t.kind === "out").reduce((a, t) => a + t.amount, 0);
    const limitTotal = OUT.reduce((a, [id]) => a + (+state.limits[id] || 0), 0);
    const isNow = ym === thisYm();
    const daysLeft = isNow ? daysIn(ym) - new Date().getDate() + 1 : 0;
    const pool = income > 0 ? income : limitTotal;
    const perDay = isNow && pool ? (pool - spent) / daysLeft : null;
    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Income</span><b>${money(income)}</b></div>
      <div class="tv-kpi"><span>Spent</span><b>${money(spent)}</b></div>
      <div class="tv-kpi"><span>${income ? "Left over" : "Saved\u200b"}</span><b style="color:${income - spent < 0 ? "var(--tv-danger)" : "inherit"}">${money(income - spent)}</b></div>
      <div class="tv-kpi"><span>${isNow ? "You can spend per day" : "Savings rate"}</span><b>${isNow ? (perDay == null ? "—" : money(Math.max(0, perDay))) : income ? Math.round(((income - spent) / income) * 100) + "%" : "—"}</b></div>`;

    // donut
    const byCat = {};
    txs.filter((t) => t.kind === "out").forEach((t) => { byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; });
    const parts = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    let off = 25, svg = `<circle cx="21" cy="21" r="15.915" fill="none" stroke="var(--tv-hover)" stroke-width="5"></circle>`;
    parts.forEach(([c, v], i) => {
      const pct = (v / spent) * 100;
      svg += `<circle cx="21" cy="21" r="15.915" fill="none" stroke="${COLORS[OUT.findIndex((o) => o[0] === c) % COLORS.length]}" stroke-width="5" stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="${off}"><title>${CAT[c].n}: ${money(v)}</title></circle>`;
      off -= pct;
    });
    svg += `<text x="21" y="20" text-anchor="middle" font-size="3.4" fill="var(--tv-text-3)">spent</text><text x="21" y="25" text-anchor="middle" font-size="4.6" font-weight="700" fill="var(--tv-text)">${esc(money(spent))}</text>`;
    $("donut").innerHTML = svg;
    $("legend").innerHTML = parts.map(([c, v]) => `<li><i style="background:${COLORS[OUT.findIndex((o) => o[0] === c) % COLORS.length]}"></i>${CAT[c].e} ${CAT[c].n}<b>${Math.round((v / spent) * 100)}%</b></li>`).join("") || `<li class="tv-muted">No spending yet.</li>`;

    // categories with limits
    const shown = OUT.filter(([id]) => byCat[id] || +state.limits[id]);
    $("cats").innerHTML = shown.map(([id, e, n]) => {
      const v = byCat[id] || 0, lim = +state.limits[id] || 0;
      const p = lim ? (v / lim) * 100 : 0;
      return `<div class="cat ${lim && p > 100 ? "over" : lim && p > 85 ? "warn" : ""}"><div class="cat__row">${e} ${n}<b>${money(v)}${lim ? ` / ${money(lim)}` : ""}</b></div>${lim ? `<div class="tv-progress" style="--p:${Math.min(100, p)}%"><i></i></div><span class="tv-small">${v > lim ? `${money(v - lim)} over` : `${money(lim - v)} left`}</span>` : ""}</div>`;
    }).join("") || `<p class="tv-muted" style="margin:0">Set limits on the left to see how you're doing.</p>`;

    // list grouped by day
    const q = $("search").value.trim().toLowerCase();
    const list = txs.filter((t) => !q || `${t.note} ${CAT[t.cat].n} ${t.amount}`.toLowerCase().includes(q)).sort((a, b) => (b.date === a.date ? 0 : b.date > a.date ? 1 : -1));
    let lastDay = "";
    $("list").innerHTML = list.map((t) => {
      let h = "";
      if (t.date !== lastDay) { lastDay = t.date; h = `<li class="day-h">${parseDay(t.date).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</li>`; }
      return h + `<li data-id="${t.id}"><span class="em">${CAT[t.cat].e}</span><div class="main"><b>${esc(t.note || CAT[t.cat].n)}</b><span class="tv-small">${CAT[t.cat].n}${t.recurId ? " · ↻ monthly" : ""}${t.trip && tripName(t.trip) ? ` · ✈️ ${esc(tripName(t.trip))}` : ""}</span></div><span class="amt ${t.kind === "in" ? "in" : ""}">${t.kind === "in" ? "+" : "−"}${money(t.amount)}</span><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del aria-label="Delete">✕</button></li>`;
    }).join("");
    $("empty").hidden = list.length > 0;

    // limits editor and recurring list
    if (!$("limits").contains(document.activeElement)) $("limits").innerHTML = OUT.map(([id, e, n]) => `<label>${e} ${n}<input class="tv-input" type="number" min="0" step="1" inputmode="decimal" data-limit="${id}" value="${state.limits[id] || ""}" placeholder="—"></label>`).join("");
    $("recurList").innerHTML = state.recur.map((r) => `<li data-rid="${r.id}"><span class="em">${CAT[r.cat].e}</span><div class="main"><b>${esc(r.note || CAT[r.cat].n)}</b><span class="tv-small">day ${r.day} of every month</span></div><span class="amt ${r.kind === "in" ? "in" : ""}">${r.kind === "in" ? "+" : "−"}${money(r.amount)}</span><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-stop aria-label="Stop repeating">✕</button></li>`).join("");
    $("recurEmpty").hidden = state.recur.length > 0;
  }

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const amount = Math.round(parseFloat(f.amt.value) * 100) / 100;
    if (!(amount > 0) || !f.date.value) return;
    const t = { id: uid(), amount, cat: f.cat.value, note: f.note.value.trim().slice(0, 60), date: f.date.value, kind };
    if (kind === "out" && f.trip.value) t.trip = f.trip.value;
    if (f.rep.checked) {
      const r = { id: uid(), amount, cat: t.cat, note: t.note, day: +f.date.value.slice(8), start: ymOf(f.date.value), kind, skip: [] };
      state.recur.push(r);
      t.recurId = r.id;
    }
    state.tx.push(t);
    ym = ymOf(t.date);
    materialize(); save();
    f.amt.value = ""; f.note.value = ""; f.rep.checked = false;
    render();
    TV.log("tropbudget", kind === "in" ? "Logged income" : "Logged an expense", `${money(amount)} ${CAT[t.cat].n}`);
    f.amt.focus();
  });
  $("list").addEventListener("click", (e) => {
    if (!e.target.closest("[data-del]")) return;
    const t = state.tx.find((x) => x.id === e.target.closest("[data-id]").dataset.id);
    if (t.recurId) { const r = state.recur.find((x) => x.id === t.recurId); if (r) (r.skip = r.skip || []).push(ymOf(t.date)); }
    state.tx = state.tx.filter((x) => x !== t);
    save(); render();
  });
  $("recurList").addEventListener("click", (e) => {
    if (!e.target.closest("[data-stop]")) return;
    const r = state.recur.find((x) => x.id === e.target.closest("[data-rid]").dataset.rid);
    if (!confirm(`Stop repeating “${r.note || CAT[r.cat].n}”? Months already logged stay.`)) return;
    state.recur = state.recur.filter((x) => x !== r);
    state.tx.forEach((t) => { if (t.recurId === r.id) delete t.recurId; });
    save(); render();
  });
  $("limits").addEventListener("change", (e) => {
    const id = e.target.dataset.limit;
    if (!id) return;
    const v = parseFloat(e.target.value);
    if (v > 0) state.limits[id] = v; else delete state.limits[id];
    save(); render();
  });
  $("search").addEventListener("input", render);
  $("prevM").addEventListener("click", () => { ym = shiftYm(ym, -1); render(); });
  $("nextM").addEventListener("click", () => { ym = shiftYm(ym, 1); render(); });
  $("thisM").addEventListener("click", () => { ym = thisYm(); render(); });
  $("currency").innerHTML = CURRENCIES.map((c) => `<option ${c === state.currency ? "selected" : ""}>${c}</option>`).join("");
  $("currency").addEventListener("change", (e) => { state.currency = e.target.value; setFmt(); save(); render(); });
  $("csvBtn").addEventListener("click", () => {
    const rows = state.tx.filter((t) => ymOf(t.date) === ym).sort((a, b) => (a.date > b.date ? 1 : -1));
    const cell = (v) => (/[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v);
    const csv = "date,type,category,note,amount\r\n" + rows.map((t) => [t.date, t.kind === "in" ? "income" : "expense", CAT[t.cat].n, t.note, (t.kind === "in" ? 1 : -1) * t.amount].map((v) => cell(String(v))).join(",")).join("\r\n");
    TV.download(`budget-${ym}.csv`, "﻿" + csv, "text/csv");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropbudget-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.tx)) throw 0; state = { recur: [], limits: {}, currency: "EUR", ...j }; state.trips = cleanTrips(state.trips); fillTrips(); setFmt(); materialize(); save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a Budget backup"); }
  });
  $("form").elements.date.value = dayKey();
  fillTrips();
  materialize();
  // sent from the hub box, the Ctrl K panel or the Claude chat
  TV.receive("tropbudget", (m) => {
    if (m.kind === "budgettrip" && m.data && m.data.trip) {
      const y = m.data, fresh = !state.tx.length && !state.recur.length && !state.trips.length && !Object.keys(state.limits).length;
      if (fresh && CURRENCIES.includes(y.currency)) { state.currency = y.currency; $("currency").value = y.currency; setFmt(); }
      if (y.currency !== state.currency) return { ok: false, info: `Your budget is in ${state.currency} and this trip is in ${y.currency}.` };
      const old = state.trips.find((t) => t.id === y.trip), trip = { id: y.trip, name: y.name, start: y.start, end: y.end, plan: y.plan, limit: y.limit };
      if (old) Object.assign(old, trip); else state.trips.push(trip);
      save(); fillTrips();
      return `${old ? "Updated" : "New trip budget"}: ${money(tripMax(trip))}`;
    }
    const x = m.data || {}, amount = Math.round(x.amount * 100) / 100;
    if (m.kind !== "spend" || !(amount > 0)) return false;
    if (x.currency && x.currency !== state.currency) return { ok: false, info: `Your budget is in ${state.currency} and this is in ${x.currency}. Convert it first.` };
    const t = { id: uid(), amount, cat: CAT[x.cat] ? x.cat : x.kind === "in" ? "otherin" : "other", note: String(x.note || "").slice(0, 60), date: x.date, kind: x.kind === "in" ? "in" : "out" };
    if (t.kind === "out" && tripOn(t.date)) t.trip = tripOn(t.date);
    state.tx.push(t); ym = ymOf(t.date); save();
    TV.log("tropbudget", t.kind === "in" ? "Logged income" : "Logged an expense", `${money(amount)} ${CAT[t.cat].n}`);
    return `${money(amount)}${t.note ? " " + t.note : ""} · ${CAT[t.cat].n}${t.date === dayKey() ? "" : " · " + t.date}`;
  });
  render();
  if (location.hash === "#trips" && state.trips.length) $("trips").scrollIntoView();
})();
