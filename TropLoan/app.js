/* TropLoan — Loans, interest and percentages. Data stays in this browser (localStorage "troploan.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troploan.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const CURRENCIES = ["EUR", "USD", "GBP", "TRY", "CHF", "JPY", "CNY", "KRW", "CAD", "AUD", "SEK", "NOK", "DKK", "PLN"];
  const st = TV.load(KEY, { tab: "loan", currency: "EUR" });
  let fmt, fmt0;
  const setFmt = () => { fmt = new Intl.NumberFormat(undefined, { style: "currency", currency: st.currency }); fmt0 = new Intl.NumberFormat(undefined, { style: "currency", currency: st.currency, maximumFractionDigits: 0 }); };
  setFmt();
  const money = (n) => fmt.format(isFinite(n) ? n : 0);
  const money0 = (n) => fmt0.format(isFinite(n) ? n : 0);
  const num = (id) => { const v = parseFloat($(id).value); return isFinite(v) ? v : 0; };
  const nice = (n, d = 2) => (isFinite(n) ? (+n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d }) : "—");

  function tab(t) {
    st.tab = t; TV.save(KEY, st);
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === t));
    document.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== t; });
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });

  /* ---- loan: month by month so extra repayments are exact ---- */
  function loan(P, ratePct, years, type, extra) {
    const n = Math.max(1, Math.round(years * 12));
    const r = ratePct / 100 / 12;
    const annuity = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
    const fixedRepay = P / n;
    let bal = P, month = 0, totalInt = 0, first = 0, last = 0;
    const years_ = [];
    while (bal > 0.005 && month < n) {
      const interest = bal * r;
      let repay = type === "ann" ? annuity - interest : fixedRepay;
      repay = Math.min(bal, repay + extra);
      const pay = repay + interest;
      if (month === 0) first = pay;
      last = pay;
      bal -= repay;
      totalInt += interest;
      const y = Math.floor(month / 12);
      years_[y] = years_[y] || { paid: 0, interest: 0, repaid: 0, owed: 0 };
      years_[y].paid += pay; years_[y].interest += interest; years_[y].repaid += repay; years_[y].owed = Math.max(0, bal);
      month++;
    }
    return { months: month, totalInt, total: P + totalInt, first, last, annuity, years: years_, plannedMonths: n };
  }
  function bars(el, rows, a, b) {
    const max = Math.max(...rows.map((r) => a(r) + b(r)), 1);
    el.innerHTML = rows.map((r, i) => `<div title="Year ${i + 1}"><i class="a" style="height:${(a(r) / max) * 100}%"></i><i class="b" style="height:${(b(r) / max) * 100}%"></i></div>`).join("");
  }
  function renderLoan() {
    const P = num("lAmt"), rate = num("lRate"), years = num("lYears"), type = $("lType").value, extra = num("lExtra");
    if (P <= 0 || years <= 0) { $("lMonthly").textContent = "—"; return; }
    const L = loan(P, rate, years, type, extra);
    $("lFirstLbl").textContent = type === "ann" ? "Monthly payment" : "First monthly payment";
    $("lMonthly").textContent = money(L.first);
    $("lSub").textContent = type === "ann" ? (extra ? `${money(L.annuity)} + ${money(extra)} extra` : "the same every month") : `falling to ${money(L.last)} at the end`;
    const saved = extra ? loan(P, rate, years, type, 0) : null;
    const yrs = Math.floor(L.months / 12), mo = L.months % 12;
    $("lFacts").innerHTML = `
      <div><span>Total interest</span><b>${money0(L.totalInt)}</b></div>
      <div><span>Total you pay</span><b>${money0(L.total)}</b></div>
      <div><span>Paid off in</span><b>${yrs ? yrs + " y " : ""}${mo ? mo + " m" : ""}</b></div>
      <div><span>Interest share</span><b>${nice((L.totalInt / L.total) * 100, 1)}%</b></div>
      ${saved ? `<div><span>Extra saves you</span><b>${money0(saved.totalInt - L.totalInt)}</b></div>` : ""}`;
    bars($("lBars"), L.years, (r) => r.repaid, (r) => r.interest);
    $("lTable").innerHTML = L.years.map((r, i) => `<tr><td>${i + 1}</td><td>${money0(r.paid)}</td><td>${money0(r.interest)}</td><td>${money0(r.repaid)}</td><td>${money0(r.owed)}</td></tr>`).join("");
  }

  /* ---- savings growth (monthly compounding of the yearly rate) ---- */
  function grow(start, monthly, ratePct, years) {
    const r = Math.pow(1 + ratePct / 100, 1 / 12) - 1;
    let bal = start, put = start;
    const rows = [];
    for (let y = 0; y < years; y++) {
      for (let m = 0; m < 12; m++) { bal = bal * (1 + r) + monthly; put += monthly; }
      rows.push({ bal, put });
    }
    return rows;
  }
  function renderGrow() {
    const s = num("gStart"), m = num("gMonthly"), rate = num("gRate"), y = Math.max(1, Math.min(80, Math.round(num("gYears")))), infl = num("gInfl");
    const rows = grow(s, m, rate, y);
    const end = rows[rows.length - 1];
    $("gYearsTxt").textContent = `${y} year${y === 1 ? "" : "s"}`;
    $("gEnd").textContent = money0(end.bal);
    const real = end.bal / Math.pow(1 + infl / 100, y);
    $("gSub").textContent = infl ? `worth about ${money0(real)} in today's money` : "";
    const doubleAt = rows.findIndex((r) => r.bal >= 2 * r.put);
    $("gFacts").innerHTML = `
      <div><span>You put in</span><b>${money0(end.put)}</b></div>
      <div><span>Growth</span><b>${money0(end.bal - end.put)}</b></div>
      <div><span>Growth share</span><b>${nice(((end.bal - end.put) / end.bal) * 100, 1)}%</b></div>
      <div><span>Growth beats deposits from</span><b>${doubleAt >= 0 ? "year " + (doubleAt + 1) : "—"}</b></div>`;
    bars($("gBars"), rows, (r) => Math.min(r.put, r.bal), (r) => Math.max(0, r.bal - r.put));
  }

  function renderPct() {
    const v = (id) => num(id);
    $("p1").textContent = nice((v("p1a") / 100) * v("p1b"), 4);
    $("p2").textContent = v("p2b") ? nice((v("p2a") / v("p2b")) * 100, 3) + "%" : "—";
    const ch = v("p3a") ? ((v("p3b") - v("p3a")) / Math.abs(v("p3a"))) * 100 : NaN;
    $("p3").textContent = isFinite(ch) ? `${ch > 0 ? "+" : ""}${nice(ch, 2)}% (${v("p3b") - v("p3a") > 0 ? "+" : ""}${nice(v("p3b") - v("p3a"), 4)})` : "—";
    $("p4").innerHTML = `+ ${nice(v("p4a") * (1 + v("p4b") / 100), 4)} &nbsp;·&nbsp; − ${nice(v("p4a") * (1 - v("p4b") / 100), 4)}`;
    const base = v("p5a") / (1 + v("p5b") / 100);
    $("p5").textContent = `${nice(base, 4)} + ${nice(v("p5a") - base, 4)}`;
    $("p6").textContent = v("p6a") > 0 ? `doubles in about ${nice(72 / v("p6a"), 1)} years` : "—";
  }
  $("cur").innerHTML = CURRENCIES.map((c) => `<option ${c === st.currency ? "selected" : ""}>${c}</option>`).join("");
  $("cur").addEventListener("change", (e) => { st.currency = e.target.value; TV.save(KEY, st); setFmt(); renderLoan(); renderGrow(); });
  document.querySelectorAll('[data-panel="loan"] input, [data-panel="loan"] select').forEach((el) => el.addEventListener("input", renderLoan));
  document.querySelectorAll('[data-panel="grow"] input').forEach((el) => el.addEventListener("input", renderGrow));
  document.querySelectorAll('[data-panel="pct"] input').forEach((el) => el.addEventListener("input", renderPct));
  document.querySelectorAll("form").forEach((f) => f.addEventListener("submit", (e) => e.preventDefault()));
  window.TropLoan = { loan, grow };
  tab(["loan", "grow", "pct"].includes(st.tab) ? st.tab : "loan");
  renderLoan(); renderGrow(); renderPct();
})();
