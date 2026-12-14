/* TropDebt — Plan to pay off debt. Data stays in this browser (localStorage "tropdebt.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropdebt.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const COLORS = ["#7aa7ff", "#ff9f80", "#8ad48a", "#d0a8ff", "#ffd45c", "#5fd3d3", "#f3a3c4", "#c0c0c0"];
  let state = TV.load(KEY, null) || {};
  state = { debts: [], budget: "", cur: "EUR", method: "avalanche", ...state };
  const save = () => TV.save(KEY, state);
  const num = (v) => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) ? x : 0; };
  const money = (v) => new Intl.NumberFormat(undefined, { style: "currency", currency: state.cur, maximumFractionDigits: 0 }).format(v);
  const money2 = (v) => new Intl.NumberFormat(undefined, { style: "currency", currency: state.cur }).format(v);
  function drawDebts() {
    $("debts").innerHTML = state.debts.map((d, i) => `<div class="debt" data-id="${d.id}">
      <label class="tv-field"><span class="tv-label"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${COLORS[i % 8]};margin-right:5px"></i>Name</span><input class="tv-input" data-k="name" value="${esc(d.name)}" placeholder="Credit card"></label>
      <label class="tv-field"><span class="tv-label">Balance</span><input class="tv-input" data-k="bal" value="${esc(d.bal)}" inputmode="decimal"></label>
      <label class="tv-field"><span class="tv-label">Interest % / year</span><input class="tv-input" data-k="apr" value="${esc(d.apr)}" inputmode="decimal"></label>
      <label class="tv-field"><span class="tv-label">Minimum / month</span><input class="tv-input" data-k="min" value="${esc(d.min)}" inputmode="decimal"></label>
      <button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del aria-label="Remove debt" title="Remove">✕</button></div>`).join("") || `<div class="tv-empty">No debts yet. Add one, or load the example to see how it works.</div>`;
  }
  $("debts").addEventListener("input", (e) => { const row = e.target.closest("[data-id]"), k = e.target.dataset.k; if (!row || !k) return; const d = state.debts.find((x) => x.id === row.dataset.id); d[k] = e.target.value; save(); calc(); });
  $("debts").addEventListener("click", (e) => { if (!e.target.closest("[data-del]")) return; const id = e.target.closest("[data-id]").dataset.id; state.debts = state.debts.filter((x) => x.id !== id); save(); drawDebts(); calc(); });
  $("add").addEventListener("click", () => { state.debts.push({ id: uid(), name: "", bal: "", apr: "", min: "" }); save(); drawDebts(); calc(); $("debts").querySelector(".debt:last-child input")?.focus(); });
  $("example").addEventListener("click", () => { if (state.debts.length && !confirm("Replace your debts with the example?")) return; state.debts = [{ id: uid(), name: "Credit card", bal: "3200", apr: "21.9", min: "95" }, { id: uid(), name: "Car loan", bal: "8500", apr: "6.5", min: "210" }, { id: uid(), name: "Phone plan", bal: "600", apr: "0", min: "40" }, { id: uid(), name: "Overdraft", bal: "1200", apr: "12", min: "35" }]; state.budget = "550"; $("budget").value = state.budget; save(); drawDebts(); calc(); });
  /* simulation: every month add interest, pay minimums, throw all left-over money at the target debt; freed-up minimums roll over */
  function simulate(debts, budget, method) {
    let ds = debts.map((d, i) => ({ ...d, i, b: d.bal, r: d.apr / 100 / 12, paidOff: null, interest: 0 }));
    const order = (list) => [...list].sort(method === "snowball" ? (a, b) => a.b - b.b || b.apr - a.apr : method === "avalanche" ? (a, b) => b.apr - a.apr || a.b - b.b : (a, b) => a.i - b.i);
    const rows = [], totals = [ds.map((d) => d.b)];
    let month = 0, interest = 0, paid = 0;
    while (ds.some((d) => d.b > 0.005) && month < 600) {
      month++;
      let money = method === "minimum" ? Infinity : budget;
      const row = { m: month, pay: {}, bal: {} };
      for (const d of ds) if (d.b > 0.005) { const int = d.b * d.r; d.b += int; d.interest += int; interest += int; }
      for (const d of ds) if (d.b > 0.005) { const p = Math.min(d.b, d.min, money); d.b -= p; money -= p; paid += p; row.pay[d.i] = p; }
      if (method !== "minimum") for (const d of order(ds.filter((x) => x.b > 0.005))) { if (money <= 0.005) break; const p = Math.min(d.b, money); d.b -= p; money -= p; paid += p; row.pay[d.i] = (row.pay[d.i] || 0) + p; }
      for (const d of ds) { if (d.b <= 0.005 && d.paidOff === null) { d.b = 0; d.paidOff = month; } row.bal[d.i] = d.b; }
      rows.push(row); totals.push(ds.map((d) => d.b));
      // never-ending check: if balances grow overall for a year, stop
      if (month > 24 && ds.reduce((s, d) => s + d.b, 0) >= totals[month - 12].reduce((s, x) => s + x, 0) - 0.01) return { stuck: true, rows, totals, ds, month, interest, paid };
    }
    return { stuck: month >= 600, rows, totals, ds, month, interest, paid };
  }
  const when = (m) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + m); return d.toLocaleDateString(undefined, { month: "long", year: "numeric" }); };
  const dur = (m) => { const y = Math.floor(m / 12), r = m % 12; return [y ? `${y} yr` : "", r ? `${r} mo` : ""].filter(Boolean).join(" ") || "0 mo"; };
  let last = null;
  function calc() {
    const debts = state.debts.map((d) => ({ name: d.name.trim() || "Debt", bal: num(d.bal), apr: num(d.apr), min: num(d.min) })).filter((d) => d.bal > 0);
    const budget = num(state.budget);
    const minSum = debts.reduce((s, d) => s + d.min, 0);
    $("minNote").textContent = debts.length ? `Minimum payments add up to ${money2(minSum)} per month${budget > minSum ? `, so ${money2(budget - minSum)} goes extra towards one debt at a time.` : "."}` : "";
    $("warn").innerHTML = "";
    $("results").hidden = !debts.length;
    if (!debts.length) { $("cmp").innerHTML = `<p class="tv-muted">Add at least one debt with a balance.</p>`; ["chart", "legend", "order", "tbl"].forEach((id) => ($(id).innerHTML = "")); last = null; return; }
    if (budget < minSum) { $("warn").innerHTML = `<div class="warn">Your monthly budget (${money2(budget)}) is lower than the minimum payments (${money2(minSum)}). Raise it to at least the minimums to make a plan.</div>`; }
    const B = Math.max(budget, minSum);
    const res = { avalanche: simulate(debts, B, "avalanche"), snowball: simulate(debts, B, "snowball"), minimum: simulate(debts, B, "minimum") };
    const info = { avalanche: ["Avalanche", "Highest interest first. Saves the most money."], snowball: ["Snowball", "Smallest balance first. Quick wins keep you motivated."], minimum: ["Minimums only", "What happens if you only pay the minimums."] };
    $("cmp").innerHTML = Object.entries(res).map(([k, r]) => `<button type="button" class="plan" data-m="${k}" aria-pressed="${state.method === k}"><h3>${info[k][0]}</h3><small>${info[k][1]}</small>${r.stuck ? `<b style="color:var(--tv-danger)">Never</b><small>The interest is bigger than the payments.</small>` : `<b>${when(r.month)}</b><small>${dur(r.month)} · ${money(r.interest)} interest</small>`}</button>`).join("");
    if (!res.avalanche.stuck && !res.snowball.stuck) {
      const diff = res.snowball.interest - res.avalanche.interest, mdiff = res.minimum.stuck ? null : res.minimum.interest - res[state.method === "minimum" ? "avalanche" : state.method].interest;
      $("warn").innerHTML += `<p class="tv-small" style="margin-top:12px">${diff > 1 ? `Avalanche saves ${money2(diff)} in interest compared to snowball.` : "Both methods cost about the same here, so pick snowball if quick wins help you."}${mdiff && mdiff > 1 ? ` Compared to paying only minimums you save ${money2(mdiff)}${res.minimum.stuck ? "" : ` and finish ${dur(res.minimum.month - res[state.method === "minimum" ? "avalanche" : state.method].month)} sooner`}.` : ""}</p>`;
    }
    const r = res[state.method] || res.avalanche;
    last = { r, debts };
    // chart: stacked area per debt
    const T = r.totals, n = T.length - 1 || 1, mx = Math.max(...T.map((t) => t.reduce((s, x) => s + x, 0))) || 1;
    let paths = "";
    const cum = T.map(() => 0);
    debts.forEach((d, i) => {
      const top = T.map((t, m) => cum[m] + t[i]);
      const X = (m) => ((m / n) * 600).toFixed(1), Y = (v) => (215 - (v / mx) * 205).toFixed(1);
      const up = top.map((v, m) => `${m ? "L" : "M"}${X(m)} ${Y(v)}`).join("");
      const down = cum.map((v, m) => [m, v]).reverse().map(([m, v]) => `L${X(m)} ${Y(v)}`).join("");
      paths += `<path d="${up}${down}Z" fill="${COLORS[i % 8]}" opacity=".85"/>`;
      top.forEach((v, m) => (cum[m] = v));
    });
    $("chart").innerHTML = paths;
    $("legend").innerHTML = debts.map((d, i) => `<span><i style="background:${COLORS[i % 8]}"></i>${esc(d.name)}</span>`).join("") + `<span>${money(mx)} → 0 in ${dur(r.month)}</span>`;
    $("order").innerHTML = [...r.ds].sort((a, b) => (a.paidOff ?? 1e9) - (b.paidOff ?? 1e9)).map((d, k) => `<div><span><b>${k + 1}.</b> ${esc(d.name)}</span><span class="tv-muted">${d.paidOff ? `${when(d.paidOff)} · ${money(d.interest)} interest` : "not paid off"}</span></div>`).join("");
    const rows = r.rows.slice(0, 600);
    $("tbl").innerHTML = `<thead><tr><th>Month</th>${debts.map((d) => `<th>${esc(d.name)}</th>`).join("")}<th>Left</th></tr></thead><tbody>${rows.map((row) => `<tr><td>${row.m}<div class="tv-small">${when(row.m)}</div></td>${debts.map((d, i) => `<td>${row.pay[i] ? money2(row.pay[i]) : "–"}<div class="tv-small">${money(row.bal[i])}</div></td>`).join("")}<td>${money(Object.values(row.bal).reduce((s, x) => s + x, 0))}</td></tr>`).join("")}</tbody>`;
  }
  $("cmp").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { state.method = b.dataset.m; save(); calc(); } });
  $("budget").addEventListener("input", () => { state.budget = $("budget").value; save(); calc(); });
  $("cur").addEventListener("change", () => { state.cur = $("cur").value; save(); calc(); });
  $("csv").addEventListener("click", () => {
    if (!last) return TV.toast("Add a debt first");
    const { r, debts } = last;
    const lines = [["Month", ...debts.flatMap((d) => [`${d.name} paid`, `${d.name} left`]), "Total left"].join(",")];
    r.rows.forEach((row) => lines.push([row.m, ...debts.flatMap((d, i) => [(row.pay[i] || 0).toFixed(2), row.bal[i].toFixed(2)]), Object.values(row.bal).reduce((s, x) => s + x, 0).toFixed(2)].join(",")));
    TV.download("debt-plan.csv", lines.join("\n"), "text/csv");
  });
  $("budget").value = state.budget; $("cur").value = state.cur;
  window.TropDebt = { simulate };
  drawDebts(); calc();
})();
