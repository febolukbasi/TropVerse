/* TropMoney: Margin Calculator. Entries are kept only in this browser (localStorage "tropmargin.v1").
   This key is deliberately not listed in assets/cloud.js, so it is never synced or sent anywhere. */
(() => {
  "use strict";
  const esc = window.TropVerse.esc;
  const $ = (id) => document.getElementById(id);
  const KEY = "tropmargin.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const cat = (name) => ({ id: uid(), name, units: "1", mult: "100" });
  const period = (name) => ({ id: uid(), name, extra: "", ded: "", off: "" });
  const fresh = () => ({ base: "", totalOff: "", cats: ["A", "B", "C", "D"].map((l) => cat("Type " + l)), periods: [1, 2, 3, 4, 5].map((n) => period("Period " + n)), qty: {} });

  let state = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.cats) && s.cats.length && Array.isArray(s.periods) && s.periods.length) {
        // entries from before units and multiplier started at 1 and 100
        s.cats.forEach((c) => { c.units = c.units || "1"; c.mult = c.mult || "100"; });
        s.periods.forEach((p) => { p.off = p.off || ""; });
        return { ...s, qty: s.qty || {}, totalOff: s.totalOff || "" };
      }
    } catch (e) {}
    return fresh();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  /* comma or point; never negative; an empty box counts as 0, except units (1) and multiplier (100) */
  const num = (v) => { const x = parseFloat(String(v || "").replace(",", ".")); return isFinite(x) && x > 0 ? x : 0; };
  function tidy(value, pasted) {
    let v = value.replace(/[^\d.,]/g, "");
    const seps = v.match(/[.,]/g);
    if (seps && seps.length > 1) {
      // a pasted 1.000,50 keeps its last mark; while typing, a second mark is ignored
      const keep = pasted ? Math.max(v.lastIndexOf("."), v.lastIndexOf(",")) : v.search(/[.,]/);
      v = v.replace(/[.,]/g, (m, i) => (i === keep ? m : ""));
    }
    return v;
  }
  const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const or = (v, d) => (String(v || "").trim() === "" ? d : num(v));
  const amount = (c, p) => num(state.qty[c.id + "|" + p.id]) * or(c.units, 1) * num(state.base) * (or(c.mult, 100) / 100);
  const catTotal = (c) => state.periods.reduce((a, p) => a + amount(c, p), 0);
  function figures(p) {
    const before = state.cats.reduce((a, c) => a + amount(c, p), 0) + num(p.extra);
    const margin = before * (1 - Math.min(100, num(p.ded)) / 100) - num(p.off);
    return { name: p.name, before, off: before - margin, margin };
  }
  function summary() {
    const rows = state.periods.map(figures), sum = rows.reduce((a, r) => a + r.margin, 0), off = num(state.totalOff);
    return { rows, sum, off, total: sum - off, average: sum / rows.length };
  }
  const money = (v) => euros.format(Math.abs(v) < 0.005 ? 0 : v);
  const show = (el, v) => { el.textContent = money(v); el.classList.toggle("neg", v <= -0.005); };
  function results() {
    const s = summary();
    state.periods.forEach((p, i) => show($("m-" + p.id), s.rows[i].margin));
    state.cats.forEach((c) => show($("c-" + c.id), catTotal(c)));
    $("over").innerHTML = `<thead><tr><th scope="col">Period</th><th scope="col">Before deductions</th><th scope="col">Deducted</th><th scope="col">Margin</th></tr></thead><tbody>${
      s.rows.map((r) => `<tr><th scope="row">${esc(r.name)}</th><td>${money(r.before)}</td><td>${money(r.off)}</td><td${r.margin <= -0.005 ? ' class="neg"' : ""}>${money(r.margin)}</td></tr>`).join("")}</tbody>`;
    show($("average"), s.average);
    show($("sum"), s.sum);
    show($("total"), s.total);
  }

  /* ---- take the overview with you ---- */
  function asText() {
    const s = summary();
    return ["Margin overview", ...s.rows.map((r) => `${r.name}: before deductions ${money(r.before)}, deducted ${money(r.off)}, margin ${money(r.margin)}`),
      "", ...state.cats.map((c) => `${c.name}: ${money(catTotal(c))}`), "", `Average per period: ${money(s.average)}`, `Sum of the periods: ${money(s.sum)}`, `Deduction from total: ${money(s.off)}`, `Total margin: ${money(s.total)}`].join("\n");
  }
  function asCsv() {
    const s = summary();
    // a name that starts like a formula is kept as plain text in spreadsheets
    const cell = (v) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const fix = (v) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
    return [[cell("Period"), cell("Before deductions (€)"), cell("Deducted (€)"), cell("Margin (€)")],
      ...s.rows.map((r) => [cell(r.name), fix(r.before), fix(r.off), fix(r.margin)]),
      [cell("Average per period"), "", "", fix(s.average)], [cell("Sum of the periods"), "", "", fix(s.sum)], [cell("Deduction from total"), "", "", fix(s.off)], [cell("Total margin"), "", "", fix(s.total)], [],
      [cell("Category"), cell("Total (€)")], ...state.cats.map((c) => [cell(c.name), fix(catTotal(c))])].map((r) => r.join(",")).join("\r\n");
  }
  $("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(asText()); window.TropVerse.toast("Overview copied"); }
    catch (e) { window.TropVerse.toast("Couldn't copy here. Try Download CSV."); }
  });
  $("csv").addEventListener("click", () => window.TropVerse.download("margin-overview.csv", "\ufeff" + asCsv(), "text/csv"));

  const box = (key, value, label, hint = "") => `<input class="tv-input num" placeholder="${hint}" type="text" inputmode="decimal" autocomplete="off" data-num="${key}" value="${esc(value)}" aria-label="${esc(label)}">`;
  const nameBox = (key, value, label) => `<input class="tv-input" type="text" maxlength="40" autocomplete="off" data-name="${key}" value="${esc(value)}" aria-label="${label}">`;
  const remove = (kind, id, label, only) => `<button class="m-x" type="button" data-del="${kind}" data-id="${id}" aria-label="${label}" title="${label}"${only ? " disabled" : ""}>×</button>`;
  function draw() {
    const { cats, periods } = state;
    const row = (label, cell, cls) => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${label}</th>${periods.map(cell).join("")}</tr>`;
    $("grid").innerHTML =
      `<thead><tr><th scope="col" class="tv-small">Category / period</th>${periods.map((p) => `<th scope="col"><div class="m-head">${nameBox("per:" + p.id, p.name, "Period name or date")}${remove("per", p.id, "Remove period", periods.length < 2)}</div><button class="m-dup" type="button" data-dup="${p.id}" aria-label="Duplicate ${esc(p.name)}">Duplicate</button></th>`).join("")}</tr></thead><tbody>` +
      cats.map((c) => `<tr><th scope="row"><div class="m-head">${nameBox("cat:" + c.id, c.name, "Category name")}${remove("cat", c.id, "Remove category", cats.length < 2)}</div>
        <div class="m-pair"><label>Units${box("units:" + c.id, c.units, "Units", "1")}</label><label>Multiplier %${box("mult:" + c.id, c.mult, "Multiplier %", "100")}</label></div><div class="m-sum">Total <b id="c-${c.id}"></b></div></th>${
        periods.map((p) => `<td>${box("qty:" + c.id + "|" + p.id, state.qty[c.id + "|" + p.id] || "", `Quantity, ${c.name}, ${p.name}`)}</td>`).join("")}</tr>`).join("") +
      row("Extra (€)", (p) => `<td>${box("extra:" + p.id, p.extra, `Extra amount in euros, ${p.name}`)}</td>`) +
      row("Deduction %", (p) => `<td>${box("ded:" + p.id, p.ded, `Deduction %, ${p.name}`)}</td>`) +
      row("Deduction (€)", (p) => `<td>${box("off:" + p.id, p.off, `Deduction in euros, ${p.name}`)}</td>`) +
      row("Margin", (p) => `<td id="m-${p.id}"></td>`, "out") + `</tbody>`;
    $("base").value = state.base;
    $("totalOff").value = state.totalOff;
    results();
  }

  function put(key, v) {
    const i = key.indexOf(":"), kind = key.slice(0, i), id = key.slice(i + 1);
    if (kind === "qty") state.qty[id] = v;
    else if (kind === "cat") state.cats.find((c) => c.id === id).name = v;
    else if (kind === "per") state.periods.find((p) => p.id === id).name = v;
    else if (kind === "units" || kind === "mult") state.cats.find((c) => c.id === id)[kind] = v;
    else state.periods.find((p) => p.id === id)[kind] = v;
  }
  document.querySelector("main").addEventListener("input", (e) => {
    const el = e.target, key = el.dataset.num || el.dataset.name || (el.id === "base" || el.id === "totalOff" ? el.id : "");
    if (!key) return;
    if (!el.dataset.name) {
      const v = tidy(el.value, e.inputType !== "insertText");
      if (v !== el.value) el.value = v;
    }
    if (key === "base" || key === "totalOff") state[key] = el.value; else put(key, el.value);
    save(); results();
  });

  const next = (list, make) => { let i = 1; while (list.some((x) => x.name === make(i))) i++; return make(i); };
  const letter = (i) => "Type " + (i <= 26 ? String.fromCharCode(64 + i) : i);
  const changed = () => { save(); draw(); };
  $("addCat").addEventListener("click", () => { state.cats.push(cat(next(state.cats, letter))); changed(); });
  $("addPer").addEventListener("click", () => { state.periods.push(period(next(state.periods, (i) => "Period " + i))); changed(); $("grid").parentNode.scrollLeft = 1e6; });
  function duplicate(id) {
    const i = state.periods.findIndex((p) => p.id === id), from = state.periods[i];
    const copy = { ...from, id: uid(), name: next(state.periods, (n) => "Period " + n) };
    state.cats.forEach((c) => { const v = state.qty[c.id + "|" + from.id]; if (v) state.qty[c.id + "|" + copy.id] = v; });
    state.periods.splice(i + 1, 0, copy);
    changed();
  }
  $("grid").addEventListener("click", (e) => {
    const d = e.target.closest("[data-dup]");
    if (d) return duplicate(d.dataset.dup);
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const isCat = b.dataset.del === "cat", list = isCat ? state.cats : state.periods, item = list.find((x) => x.id === b.dataset.id);
    const keys = Object.keys(state.qty).filter((k) => k.split("|")[isCat ? 0 : 1] === item.id);
    const filled = keys.some((k) => state.qty[k]) || (isCat ? or(item.units, 1) !== 1 || or(item.mult, 100) !== 100 : item.extra || item.ded || item.off);
    if (filled && !confirm(`Remove “${item.name}” and its numbers?`)) return;
    keys.forEach((k) => delete state.qty[k]);
    list.splice(list.indexOf(item), 1);
    changed();
  });
  $("reset").addEventListener("click", () => {
    if (!confirm("Clear everything and start over?")) return;
    state = fresh();
    changed();
  });
  // the same page open in another tab
  window.addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); draw(); } });
  draw();
})();
