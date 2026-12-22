/* TropMoney: Margin Calculator. Entries are kept only in this browser (localStorage "tropmargin.v1").
   This key is deliberately not listed in assets/cloud.js, so it is never synced or sent anywhere. */
(() => {
  "use strict";
  const esc = window.TropVerse.esc;
  const $ = (id) => document.getElementById(id);
  const KEY = "tropmargin.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const cat = (name) => ({ id: uid(), name, units: "", mult: "" });
  const period = (name) => ({ id: uid(), name, extra: "", ded: "" });
  const fresh = () => ({ base: "", cats: ["A", "B", "C", "D"].map((l) => cat("Type " + l)), periods: [1, 2, 3, 4, 5].map((n) => period("Period " + n)), qty: {} });

  let state = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.cats) && s.cats.length && Array.isArray(s.periods) && s.periods.length) return { ...s, qty: s.qty || {} };
    } catch (e) {}
    return fresh();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  /* empty counts as 0; comma or point; never negative */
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

  function margin(p) {
    const sum = state.cats.reduce((a, c) => a + num(state.qty[c.id + "|" + p.id]) * num(c.units) * num(state.base) * (num(c.mult) / 100), 0);
    return (sum + num(p.extra)) * (1 - Math.min(100, num(p.ded)) / 100);
  }
  function results() {
    let total = 0;
    state.periods.forEach((p) => { const m = margin(p); total += m; $("m-" + p.id).textContent = euros.format(m); });
    $("total").textContent = euros.format(total);
  }

  const box = (key, value, label) => `<input class="tv-input num" type="text" inputmode="decimal" autocomplete="off" data-num="${key}" value="${esc(value)}" aria-label="${esc(label)}">`;
  const nameBox = (key, value, label) => `<input class="tv-input" type="text" maxlength="40" autocomplete="off" data-name="${key}" value="${esc(value)}" aria-label="${label}">`;
  const remove = (kind, id, label, only) => `<button class="m-x" type="button" data-del="${kind}" data-id="${id}" aria-label="${label}" title="${label}"${only ? " disabled" : ""}>×</button>`;
  function draw() {
    const { cats, periods } = state;
    const row = (label, cell, cls) => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${label}</th>${periods.map(cell).join("")}</tr>`;
    $("grid").innerHTML =
      `<thead><tr><th scope="col" class="tv-small">Category / period</th>${periods.map((p) => `<th scope="col"><div class="m-head">${nameBox("per:" + p.id, p.name, "Period name or date")}${remove("per", p.id, "Remove period", periods.length < 2)}</div></th>`).join("")}</tr></thead><tbody>` +
      cats.map((c) => `<tr><th scope="row"><div class="m-head">${nameBox("cat:" + c.id, c.name, "Category name")}${remove("cat", c.id, "Remove category", cats.length < 2)}</div>
        <div class="m-pair"><label>Units${box("units:" + c.id, c.units, "Units")}</label><label>Multiplier %${box("mult:" + c.id, c.mult, "Multiplier %")}</label></div></th>${
        periods.map((p) => `<td>${box("qty:" + c.id + "|" + p.id, state.qty[c.id + "|" + p.id] || "", `Quantity, ${c.name}, ${p.name}`)}</td>`).join("")}</tr>`).join("") +
      row("Extra (€)", (p) => `<td>${box("extra:" + p.id, p.extra, `Extra amount in euros, ${p.name}`)}</td>`) +
      row("Deduction %", (p) => `<td>${box("ded:" + p.id, p.ded, `Deduction %, ${p.name}`)}</td>`) +
      row("Margin", (p) => `<td id="m-${p.id}"></td>`, "out") + `</tbody>`;
    $("base").value = state.base;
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
    const el = e.target, key = el.dataset.num || el.dataset.name || (el.id === "base" ? "base" : "");
    if (!key) return;
    if (!el.dataset.name) {
      const v = tidy(el.value, e.inputType !== "insertText");
      if (v !== el.value) el.value = v;
    }
    if (key === "base") state.base = el.value; else put(key, el.value);
    save(); results();
  });

  const next = (list, make) => { let i = 1; while (list.some((x) => x.name === make(i))) i++; return make(i); };
  const letter = (i) => "Type " + (i <= 26 ? String.fromCharCode(64 + i) : i);
  const changed = () => { save(); draw(); };
  $("addCat").addEventListener("click", () => { state.cats.push(cat(next(state.cats, letter))); changed(); });
  $("addPer").addEventListener("click", () => { state.periods.push(period(next(state.periods, (i) => "Period " + i))); changed(); $("grid").parentNode.scrollLeft = 1e6; });
  $("grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const isCat = b.dataset.del === "cat", list = isCat ? state.cats : state.periods, item = list.find((x) => x.id === b.dataset.id);
    const keys = Object.keys(state.qty).filter((k) => k.split("|")[isCat ? 0 : 1] === item.id);
    const filled = keys.some((k) => state.qty[k]) || (isCat ? item.units || item.mult : item.extra || item.ded);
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
