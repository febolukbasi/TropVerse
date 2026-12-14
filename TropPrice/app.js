/* TropPrice — Unit prices, discounts, VAT and tips. Data stays in this browser (localStorage "tropprice.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropprice.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const CURRENCIES = ["EUR", "USD", "GBP", "TRY", "CHF", "JPY", "CNY", "KRW", "SEK", "NOK", "DKK", "PLN"];
  let state = TV.load(KEY, null) || {};
  state = { currency: "EUR", rows: [{ n: "Big pack", p: "4.99", q: "1", a: "750", u: "g" }, { n: "Small pack", p: "2.29", q: "1", a: "300", u: "g" }, { n: "Offer: 2 for", p: "5.00", q: "2", a: "400", u: "g" }], ftype: "fuel", ...state };
  const save = () => TV.save(KEY, state);
  let fmt;
  const setFmt = () => { fmt = new Intl.NumberFormat(undefined, { style: "currency", currency: state.currency }); };
  setFmt();
  const money = (n) => (isFinite(n) ? fmt.format(n) : "—");
  const v = (id) => { const x = parseFloat(String($(id).value).replace(",", ".")); return isFinite(x) ? x : 0; };
  const num = (s) => { const x = parseFloat(String(s).replace(",", ".")); return isFinite(x) ? x : 0; };
  const UNITS = { g: ["kg", 0.001], kg: ["kg", 1], ml: ["L", 0.001], cl: ["L", 0.01], l: ["L", 1], pcs: ["piece", 1], m: ["m", 1] };

  function renderRows() {
    $("rows").innerHTML = `<div class="row head"><span>Name</span><span>Price</span><span>Packs</span><span>Size</span><span>Unit</span><span style="text-align:right">Price per</span><span></span></div>` + state.rows.map((r, i) => `<div class="row" data-i="${i}">
      <input class="tv-input" data-f="n" value="${esc(r.n)}" placeholder="Option ${i + 1}" aria-label="Name">
      <input class="tv-input" data-f="p" value="${esc(r.p)}" inputmode="decimal" placeholder="Price" aria-label="Price">
      <input class="tv-input" data-f="q" value="${esc(r.q)}" inputmode="numeric" placeholder="1" aria-label="Packs for that price">
      <input class="tv-input" data-f="a" value="${esc(r.a)}" inputmode="decimal" placeholder="500" aria-label="Size per pack">
      <select class="tv-select" data-f="u" aria-label="Unit">${Object.keys(UNITS).map((u) => `<option ${u === r.u ? "selected" : ""}>${u}</option>`).join("")}</select>
      <span class="per" data-per></span>
      <button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del aria-label="Remove">✕</button></div>`).join("");
    compare();
  }
  function compare() {
    const res = state.rows.map((r) => {
      const [base, f] = UNITS[r.u] || UNITS.g;
      const qty = num(r.a) * f * Math.max(1, num(r.q) || 1);
      return { base, per: qty > 0 && num(r.p) > 0 ? num(r.p) / qty : NaN };
    });
    const bases = new Set(res.filter((x) => isFinite(x.per)).map((x) => x.base));
    const valid = res.filter((x) => isFinite(x.per));
    const min = Math.min(...valid.map((x) => x.per));
    document.querySelectorAll("#rows .row[data-i]").forEach((el, i) => {
      const x = res[i];
      el.querySelector("[data-per]").textContent = isFinite(x.per) ? `${money(x.per)} / ${x.base}` : "—";
      el.classList.toggle("best", bases.size === 1 && valid.length > 1 && x.per === min);
    });
    if (bases.size > 1) { $("cmpOut").textContent = "Mix of units (weight, volume, pieces): pick the same kind of unit to compare."; return; }
    if (valid.length < 2) { $("cmpOut").textContent = "Add at least two options to compare."; return; }
    const sorted = valid.slice().sort((a, b) => a.per - b.per);
    const best = state.rows[res.indexOf(sorted[0])], worst = sorted[sorted.length - 1];
    $("cmpOut").innerHTML = `<b>${esc(best.n || "The green one")}</b> is cheapest. The most expensive costs ${Math.round((worst.per / sorted[0].per - 1) * 100)}% more per ${sorted[0].base}.`;
  }
  $("rows").addEventListener("input", (e) => { const f = e.target.dataset.f; if (!f) return; state.rows[+e.target.closest("[data-i]").dataset.i][f] = e.target.value; save(); compare(); });
  $("rows").addEventListener("change", (e) => { if (e.target.dataset.f === "u") { save(); compare(); } });
  $("rows").addEventListener("click", (e) => { if (e.target.closest("[data-del]")) { state.rows.splice(+e.target.closest("[data-i]").dataset.i, 1); save(); renderRows(); } });
  $("addRow").addEventListener("click", () => { const last = state.rows[state.rows.length - 1]; state.rows.push({ n: "", p: "", q: "1", a: "", u: last ? last.u : "g" }); save(); renderRows(); });
  $("cur").innerHTML = CURRENCIES.map((c) => `<option ${c === state.currency ? "selected" : ""}>${c}</option>`).join("");
  $("cur").addEventListener("change", () => { state.currency = $("cur").value; setFmt(); save(); compare(); all(); });

  function all() {
    // discount
    const p = v("dP"), a = v("dA"), b = v("dB");
    const final = p * (1 - a / 100) * (1 - b / 100);
    $("dOut").textContent = money(final);
    $("dSub").textContent = `You save ${money(p - final)}${b ? ` · that's ${+(100 - final / p * 100).toFixed(1)}% in total, not ${a + b}%` : ""}`;
    // vat
    const amt = v("vA"), r = v("vR");
    $("vOut").innerHTML = `<b>${money(amt)} without VAT</b> → ${money(amt * (1 + r / 100))} with ${r}% VAT (VAT ${money(amt * r / 100)})<br><b>${money(amt)} with VAT</b> → ${money(amt / (1 + r / 100))} without (VAT ${money(amt - amt / (1 + r / 100))})`;
    // tip
    const bill = v("tB"), tip = v("tT"), n = Math.max(1, Math.round(v("tN")));
    let tot = bill * (1 + tip / 100);
    if ($("tRound").checked) tot = Math.ceil(tot);
    $("tOut").textContent = `${money(tot / n)} each`;
    $("tSub").textContent = `Total ${money(tot)} · tip ${money(tot - bill)}${n > 1 ? ` · ${n} people` : ""}`;
    // fuel
    const ev = state.ftype === "ev";
    const d = v("fD") * ($("fRet").checked ? 2 : 1), use = v("fU"), price = v("fP"), ppl = Math.max(1, Math.round(v("fN")));
    const amount = (d * use) / 100, cost = amount * price;
    $("fOut").textContent = money(cost / ppl) + (ppl > 1 ? " each" : "");
    $("fSub").textContent = `${amount.toFixed(1)} ${ev ? "kWh" : "litres"} for ${d} km · total ${money(cost)} · ${money(cost / Math.max(1, d) * 100)} per 100 km`;
    // hours of work
    const hp = v("hP"), w = v("hW"), per = $("hPer").value;
    const hourly = per === "h" ? w : per === "m" ? (w * 12) / (52 * 38) : w / (52 * 38);
    const hours = hourly > 0 ? hp / hourly : NaN;
    $("hOut").textContent = isFinite(hours) ? (hours < 1 ? `${Math.round(hours * 60)} minutes` : hours < 38 ? `${hours.toFixed(1)} hours` : `${(hours / 38).toFixed(1)} weeks`) : "—";
    $("hSub").textContent = isFinite(hours) ? `of work at about ${money(hourly)} an hour (38-hour week)${hours >= 8 ? ` · ${(hours / 8).toFixed(1)} working days` : ""}` : "";
    state.form = Object.fromEntries(["dP", "dA", "dB", "vA", "vR", "tB", "tT", "tN", "fD", "fU", "fP", "fN", "hP", "hW"].map((id) => [id, $(id).value]));
    state.form.hPer = $("hPer").value;
    save();
  }
  function setFuel(t) {
    state.ftype = t;
    $("fType").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    $("fUseL").textContent = t === "ev" ? "Use (kWh/100 km)" : "Use (L/100 km)";
    $("fPriceL").textContent = t === "ev" ? "Price per kWh" : "Price per litre";
  }
  $("fType").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; setFuel(b.dataset.v); if (b.dataset.v === "ev") { $("fU").value = 17; $("fP").value = 0.35; } else { $("fU").value = 6.5; $("fP").value = 2.05; } all(); });
  document.querySelectorAll(".grid input, .grid select").forEach((el) => el.addEventListener("input", all));
  document.querySelectorAll("[data-vat]").forEach((b) => b.addEventListener("click", () => { $("vR").value = b.dataset.vat; all(); }));
  if (state.form) Object.entries(state.form).forEach(([k, val]) => { if ($(k) && val !== undefined) $(k).value = val; });
  setFuel(state.ftype === "ev" ? "ev" : "fuel");
  renderRows(); all();
})();
