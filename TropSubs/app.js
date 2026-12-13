/* TropSubs — subscriptions and renewals. Data: localStorage "tropsubs.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropsubs.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;

  const CURRENCIES = ["EUR", "USD", "GBP", "TRY", "CHF", "JPY", "CAD", "AUD", "SEK", "NOK", "DKK", "PLN"];
  const CATS = ["Streaming", "Music", "Software", "Cloud & storage", "Gaming", "News & reading", "Fitness", "Phone & internet", "Insurance", "Home", "Other"];
  const CYCLES = {
    weekly: { label: "week", perYear: 52, rrule: "FREQ=WEEKLY" },
    monthly: { label: "month", perYear: 12, rrule: "FREQ=MONTHLY" },
    quarterly: { label: "3 months", perYear: 4, rrule: "FREQ=MONTHLY;INTERVAL=3" },
    yearly: { label: "year", perYear: 1, rrule: "FREQ=YEARLY" },
  };
  const COLORS = ["#86cf6e", "#6fa3f2", "#f0a060", "#e5c55a", "#5cc0e0", "#c194f0", "#f2879b", "#79d8a8", "#ed7a6e", "#97adf7"];

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.subs)) state = { subs: [], currency: "EUR", sort: "next" };
  state.subs = state.subs.filter((s) => s && s.id && s.name && CYCLES[s.cycle] && /^\d{4}-\d{2}-\d{2}$/.test(s.start) && isFinite(s.price));
  if (!CURRENCIES.includes(state.currency)) state.currency = "EUR";
  let editing = null;

  const save = () => TV.save(KEY, state);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---- money & dates ---- */
  let fmt;
  function setFormatter() {
    fmt = new Intl.NumberFormat(undefined, { style: "currency", currency: state.currency });
  }
  const money = (n) => fmt.format(Math.round(n * 100) / 100);

  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  function addMonths(date, n) {
    const day = date.getDate();
    const d = new Date(date.getFullYear(), date.getMonth() + n, 1);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
    return d;
  }
  // k-th payment counted from the first one (no drift at month ends)
  function nth(sub, k) {
    const first = parseDay(sub.start);
    if (sub.cycle === "weekly") return new Date(first.getFullYear(), first.getMonth(), first.getDate() + 7 * k);
    return addMonths(first, k * { monthly: 1, quarterly: 3, yearly: 12 }[sub.cycle]);
  }
  function nextPayment(sub, from = today()) {
    let k = 0;
    // jump close first, then step
    const first = parseDay(sub.start);
    if (first < from) {
      const days = (from - first) / 864e5;
      const per = { weekly: 7, monthly: 30.44, quarterly: 91.31, yearly: 365.25 }[sub.cycle];
      k = Math.max(0, Math.floor(days / per) - 1);
    }
    let d = nth(sub, k);
    while (d < from) d = nth(sub, ++k);
    return d;
  }
  const daysUntil = (d) => Math.round((d - today()) / 864e5);
  const perMonth = (s) => (s.price * CYCLES[s.cycle].perYear) / 12;
  const whenText = (n) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);

  /* ---- render ---- */
  function render() {
    const active = state.subs.filter((s) => !s.paused);
    const month = active.reduce((a, s) => a + perMonth(s), 0);
    const upcoming = active.map((s) => ({ s, d: nextPayment(s) })).sort((a, b) => a.d - b.d);
    const next = upcoming[0];

    $("kpis").innerHTML = `
      <div class="tv-kpi"><span>Per month</span><b>${money(month)}</b></div>
      <div class="tv-kpi"><span>Per year</span><b>${money(month * 12)}</b></div>
      <div class="tv-kpi"><span>Active</span><b>${active.length}<span class="tv-small"> of ${state.subs.length}</span></b></div>
      <div class="tv-kpi"><span>Next payment</span><b>${next ? esc(next.s.name) : "—"}</b>${next ? `<span>${whenText(daysUntil(next.d))} · ${money(next.s.price)}</span>` : ""}</div>`;

    const sorters = {
      next: (a, b) => nextPayment(a) - nextPayment(b),
      cost: (a, b) => perMonth(b) - perMonth(a),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    const list = [...state.subs].sort((a, b) => (a.paused - b.paused) || sorters[state.sort](a, b));
    $("list").innerHTML = list.map((s) => {
      const d = nextPayment(s);
      const n = daysUntil(d);
      const color = COLORS[Math.abs([...s.name].reduce((a, c) => a + c.charCodeAt(0), 0)) % COLORS.length];
      return `<li class="tv-item${s.paused ? " is-paused" : ""}" data-id="${s.id}">
        <span class="tv-tile sub-tile" style="--c:${color}" aria-hidden="true">${esc([...s.name][0].toUpperCase())}</span>
        <div class="tv-item__main">
          <div class="tv-item__title">${esc(s.name)}</div>
          <div class="tv-item__meta">${esc(s.cat)} · every ${CYCLES[s.cycle].label} · ${s.paused ? "paused" : `<span class="${n <= 7 ? "soon" : ""}">${whenText(n)}</span> (${d.toLocaleDateString(undefined, { day: "numeric", month: "short" })})`}${s.note ? " · " + esc(s.note) : ""}</div>
        </div>
        <div class="sub-price"><b>${money(s.price)}</b><span>${money(perMonth(s) * 12)} / year</span></div>
        <button class="tv-icon-btn" data-act="pause" title="${s.paused ? "Resume" : "Pause (keeps it out of the totals)"}" aria-label="${s.paused ? "Resume" : "Pause"} ${esc(s.name)}">${s.paused ? "▶" : "Ⅱ"}</button>
        <button class="tv-icon-btn" data-act="edit" title="Edit" aria-label="Edit ${esc(s.name)}">✎</button>
        <button class="tv-icon-btn tv-icon-btn--danger" data-act="del" title="Delete" aria-label="Delete ${esc(s.name)}">✕</button>
      </li>`;
    }).join("");
    $("empty").hidden = state.subs.length > 0;
    $("sort").value = state.sort;

    // categories
    const byCat = {};
    active.forEach((s) => { byCat[s.cat] = (byCat[s.cat] || 0) + perMonth(s); });
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const max = cats.length ? cats[0][1] : 1;
    $("cats").innerHTML = cats.length
      ? cats.map(([c, v]) => `<div class="cat-row"><span>${esc(c)}</span><div class="tv-progress" style="--p:${(v / max) * 100}%"><i></i></div><b>${money(v)}</b></div>`).join("")
      : `<p class="tv-small">Nothing yet.</p>`;

    // next 30 days (every payment, also repeats)
    const end = new Date(today().getTime() + 30 * 864e5);
    const pays = [];
    active.forEach((s) => {
      let d = nextPayment(s);
      let guard = 0;
      while (d <= end && guard++ < 10) { pays.push({ s, d }); d = nextPayment(s, new Date(d.getTime() + 864e5)); }
    });
    pays.sort((a, b) => a.d - b.d);
    $("upcoming").innerHTML = pays.length
      ? pays.map(({ s, d }) => `<li><span>${d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })} · ${esc(s.name)}</span><b>${money(s.price)}</b></li>`).join("")
      : `<li><span class="tv-small">No payments in the next 30 days.</span></li>`;
    $("upcomingTotal").textContent = pays.length ? money(pays.reduce((a, p) => a + p.s.price, 0)) + " total" : "";
  }

  /* ---- form ---- */
  const form = $("form");
  $("catSelect").innerHTML = CATS.map((c) => `<option>${c}</option>`).join("");
  $("currency").innerHTML = CURRENCIES.map((c) => `<option ${c === state.currency ? "selected" : ""}>${c}</option>`).join("");
  form.elements.start.value = isoDay(today());

  function resetForm() {
    editing = null;
    form.reset();
    form.elements.start.value = isoDay(today());
    $("formTitle").textContent = "Add a subscription";
    $("saveBtn").textContent = "Add subscription";
    $("cancelEdit").hidden = true;
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const price = parseFloat(form.elements.price.value);
    const name = form.elements.sname.value.trim();
    if (!name || !(price >= 0) || !form.elements.start.value) return;
    const data = { name, price: Math.round(price * 100) / 100, cycle: form.elements.cycle.value, start: form.elements.start.value, cat: form.elements.cat.value, note: form.elements.note.value.trim() };
    if (editing) {
      Object.assign(state.subs.find((s) => s.id === editing), data);
      TV.toast(`${name} updated`);
    } else {
      state.subs.push({ id: uid(), paused: false, ...data });
      TV.toast(`${name} added`);
      TV.log("tropsubs", "Added a subscription", name);
    }
    save(); resetForm(); render();
  });
  $("cancelEdit").addEventListener("click", resetForm);

  $("list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.closest("[data-id]").dataset.id;
    const s = state.subs.find((x) => x.id === id);
    if (!s) return;
    if (btn.dataset.act === "del") {
      if (!confirm(`Delete ${s.name}?`)) return;
      state.subs = state.subs.filter((x) => x.id !== id);
      if (editing === id) resetForm();
    } else if (btn.dataset.act === "pause") {
      s.paused = !s.paused;
    } else if (btn.dataset.act === "edit") {
      editing = id;
      form.elements.sname.value = s.name; form.elements.price.value = s.price; form.elements.cycle.value = s.cycle;
      form.elements.start.value = isoDay(nextPayment(s)); form.elements.cat.value = s.cat; form.elements.note.value = s.note || "";
      $("formTitle").textContent = `Edit ${s.name}`;
      $("saveBtn").textContent = "Save changes";
      $("cancelEdit").hidden = false;
      form.elements.sname.focus();
      return;
    }
    save(); render();
  });

  $("sort").addEventListener("change", (e) => { state.sort = e.target.value; save(); render(); });
  $("currency").addEventListener("change", (e) => { state.currency = e.target.value; setFormatter(); save(); render(); });

  $("demoBtn").addEventListener("click", () => {
    const t = today();
    const d = (n) => isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n));
    state.subs = [
      { name: "Netflix", price: 13.99, cycle: "monthly", start: d(4), cat: "Streaming" },
      { name: "Spotify", price: 11.99, cycle: "monthly", start: d(12), cat: "Music" },
      { name: "iCloud+", price: 2.99, cycle: "monthly", start: d(20), cat: "Cloud & storage" },
      { name: "Gym", price: 34.5, cycle: "monthly", start: d(1), cat: "Fitness" },
      { name: "Adobe Creative Cloud", price: 714.67, cycle: "yearly", start: d(96), cat: "Software" },
      { name: "Phone plan", price: 18, cycle: "monthly", start: d(9), cat: "Phone & internet" },
    ].map((s) => ({ id: uid(), paused: false, note: "", ...s }));
    save(); render();
  });

  /* ---- files ---- */
  const csvCell = (v) => /[",\n;]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  $("csvBtn").addEventListener("click", () => {
    const rows = [["Name", "Price", "Every", "Next payment", "Per month", "Per year", "Category", "Paused", "Note"]];
    state.subs.forEach((s) => rows.push([s.name, s.price.toFixed(2), CYCLES[s.cycle].label, isoDay(nextPayment(s)), perMonth(s).toFixed(2), (perMonth(s) * 12).toFixed(2), s.cat, s.paused ? "yes" : "no", s.note || ""]));
    TV.download("subscriptions.csv", "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n"), "text/csv");
  });
  $("backupBtn").addEventListener("click", () => {
    TV.download(`tropsubs-backup-${isoDay(today())}.json`, JSON.stringify({ app: "tropsubs", version: 1, ...state }, null, 2), "application/json");
  });
  $("importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || data.app !== "tropsubs" || !Array.isArray(data.subs)) throw new Error();
      if (state.subs.length && !confirm("Replace your current subscriptions with the ones in this file?")) return;
      state = { subs: data.subs, currency: CURRENCIES.includes(data.currency) ? data.currency : state.currency, sort: "next" };
      state.subs = state.subs.filter((s) => s && s.name && CYCLES[s.cycle] && /^\d{4}-\d{2}-\d{2}$/.test(s.start)).map((s) => ({ ...s, id: s.id || uid(), price: Number(s.price) || 0 }));
      setFormatter(); save(); render();
      TV.toast(`Imported ${state.subs.length} subscriptions`);
    } catch (err) { TV.toast("That file isn't a TropSubs backup."); }
  });
  $("icsBtn").addEventListener("click", () => {
    const active = state.subs.filter((s) => !s.paused);
    if (!active.length) return TV.toast("Add a subscription first.");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const icsText = (t) => String(t).replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TropVerse//TropSubs//EN", "CALSCALE:GREGORIAN"];
    active.forEach((s) => {
      const d = isoDay(nextPayment(s)).replace(/-/g, "");
      lines.push("BEGIN:VEVENT", `UID:${s.id}@tropsubs`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`,
        `SUMMARY:${icsText(`${s.name} renews (${money(s.price)})`)}`, `RRULE:${CYCLES[s.cycle].rrule}`,
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${icsText(s.name + " renews tomorrow")}`, "END:VALARM", "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    TV.download("subscriptions.ics", lines.join("\r\n"), "text/calendar");
    TV.toast("Open the file to add the renewals to your calendar");
  });

  setFormatter();
  render();
})();
