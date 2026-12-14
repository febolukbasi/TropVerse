/* TropFX — Currency converter with live rates. Data stays in this browser (localStorage "tropfx.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropfx.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const API = "https://api.frankfurter.dev/v1";
  const NAMES = { EUR: ["Euro", "🇪🇺"], USD: ["US dollar", "🇺🇸"], GBP: ["British pound", "🇬🇧"], JPY: ["Japanese yen", "🇯🇵"], CHF: ["Swiss franc", "🇨🇭"], CNY: ["Chinese yuan", "🇨🇳"], KRW: ["South Korean won", "🇰🇷"], TRY: ["Turkish lira", "🇹🇷"], AUD: ["Australian dollar", "🇦🇺"], CAD: ["Canadian dollar", "🇨🇦"], NZD: ["New Zealand dollar", "🇳🇿"], SEK: ["Swedish krona", "🇸🇪"], NOK: ["Norwegian krone", "🇳🇴"], DKK: ["Danish krone", "🇩🇰"], PLN: ["Polish złoty", "🇵🇱"], CZK: ["Czech koruna", "🇨🇿"], HUF: ["Hungarian forint", "🇭🇺"], RON: ["Romanian leu", "🇷🇴"], ISK: ["Icelandic króna", "🇮🇸"], BRL: ["Brazilian real", "🇧🇷"], MXN: ["Mexican peso", "🇲🇽"], INR: ["Indian rupee", "🇮🇳"], IDR: ["Indonesian rupiah", "🇮🇩"], ILS: ["Israeli shekel", "🇮🇱"], HKD: ["Hong Kong dollar", "🇭🇰"], SGD: ["Singapore dollar", "🇸🇬"], THB: ["Thai baht", "🇹🇭"], MYR: ["Malaysian ringgit", "🇲🇾"], PHP: ["Philippine peso", "🇵🇭"], ZAR: ["South African rand", "🇿🇦"] };
  // last known rates (ECB, 11 Dec 2026) so the tool works before the first fetch or offline
  const FALLBACK = { date: "2026-12-11", rates: { EUR: 1, AUD: 1.6561, BRL: 6.2078, CAD: 1.5524, CHF: 0.9297, CNY: 7.2284, CZK: 24.495, DKK: 7.4751, GBP: 0.83505, HKD: 8.4751, HUF: 368.43, IDR: 19898.95, ILS: 3.5935, INR: 100.004, ISK: 136.8, JPY: 174.42, KRW: 1434.19, MXN: 21.5423, MYR: 4.5152, NOK: 10.726, NZD: 2.0065, PHP: 69.292, PLN: 4.4675, RON: 5.3491, SEK: 11.2785, SGD: 1.4024, THB: 36.745, TRY: 55.4064, USD: 1.082, ZAR: 18.9058 } };
  let state = TV.load(KEY, null) || {};
  state = { from: "EUR", to: "USD", amt: "100", favs: ["USD", "GBP", "JPY", "TRY", "CHF"], range: 30, cache: null, fetched: 0, ...state };
  const save = () => TV.save(KEY, state);
  let data = state.cache || FALLBACK, live = false;
  const codes = () => Object.keys(data.rates).filter((c) => NAMES[c] || true).sort((a, b) => (a === "EUR" ? -1 : b === "EUR" ? 1 : a.localeCompare(b)));
  const label = (c) => `${NAMES[c]?.[1] || "🏳️"} ${c} — ${NAMES[c]?.[0] || c}`;
  const conv = (amount, f, t) => (amount / data.rates[f]) * data.rates[t];
  const dec = (c, v) => (["JPY", "KRW", "IDR", "HUF", "ISK"].includes(c) ? (Math.abs(v) < 10 ? 2 : 0) : Math.abs(v) < 0.01 && v ? 6 : 2);
  const money = (v, c) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: c, minimumFractionDigits: dec(c, v), maximumFractionDigits: dec(c, v) }).format(v); } catch { return v.toFixed(2) + " " + c; } };
  const amount = () => { const v = parseFloat(String($("amt").value).replace(/\s/g, "").replace(/,(?=\d{1,2}$)/, ".").replace(/,/g, "")); return isFinite(v) ? v : 0; };
  function fillSelects() {
    const opts = codes().map((c) => `<option value="${c}">${esc(label(c))}</option>`).join("");
    $("from").innerHTML = opts; $("to").innerHTML = opts;
    if (!data.rates[state.from]) state.from = "EUR"; if (!data.rates[state.to]) state.to = "USD";
    $("from").value = state.from; $("to").value = state.to;
  }
  function render() {
    const a = amount(), f = state.from, t = state.to;
    const r = conv(a, f, t);
    $("outBox").textContent = r.toLocaleString(undefined, { maximumFractionDigits: dec(t, r) });
    $("big").textContent = `${money(a, f)} = ${money(r, t)}`;
    $("rate").innerHTML = `1 ${f} = ${(+conv(1, f, t).toPrecision(6)).toLocaleString(undefined, { maximumFractionDigits: 6 })} ${t} &nbsp;·&nbsp; 1 ${t} = ${(+conv(1, t, f).toPrecision(6)).toLocaleString(undefined, { maximumFractionDigits: 6 })} ${f}`;
    const ago = state.fetched ? Math.round((Date.now() - state.fetched) / 60000) : null;
    $("status").className = "status" + (live ? "" : " off");
    $("status").textContent = live ? `Live ECB rates from ${data.date}. The ECB publishes once per working day around 16:00 CET.` : `Offline: using saved rates from ${data.date}${ago !== null ? ` (checked ${ago < 60 ? ago + " min" : Math.round(ago / 60) + " h"} ago)` : ""}.`;
    list();
  }
  function list() {
    const q = $("q").value.trim().toLowerCase(), a = amount() || 1, f = state.from;
    const all = codes().filter((c) => c !== f);
    const sorted = [...all.filter((c) => state.favs.includes(c)), ...all.filter((c) => !state.favs.includes(c))].filter((c) => !q || c.toLowerCase().includes(q) || (NAMES[c]?.[0] || "").toLowerCase().includes(q));
    $("lstTitle").textContent = `${money(a, f)} in…`;
    $("lst").innerHTML = sorted.map((c) => `<div class="row"><button class="star ${state.favs.includes(c) ? "on" : ""}" type="button" data-fav="${c}" aria-label="Favourite ${c}">${state.favs.includes(c) ? "★" : "☆"}</button><a href="#" data-to="${c}" style="font-weight:700;color:var(--tv-text);text-decoration:none">${c}</a><span>${NAMES[c]?.[1] || ""} ${esc(NAMES[c]?.[0] || c)}</span><b>${money(conv(a, f, c), c)}</b></div>`).join("") || `<p class="tv-muted">No match</p>`;
  }
  $("lst").addEventListener("click", (e) => {
    const s = e.target.closest("[data-fav]"); if (s) { const c = s.dataset.fav; state.favs = state.favs.includes(c) ? state.favs.filter((x) => x !== c) : [...state.favs, c]; save(); list(); return; }
    const t = e.target.closest("[data-to]"); if (t) { e.preventDefault(); state.to = t.dataset.to; $("to").value = state.to; save(); render(); history(); }
  });
  async function load(force) {
    if (!force && state.cache && Date.now() - state.fetched < 3 * 3600e3) { live = true; render(); return; }
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      const res = await fetch(`${API}/latest?base=EUR`, { signal: ctl.signal });
      clearTimeout(to);
      if (!res.ok) throw new Error(res.status);
      const j = await res.json();
      data = { date: j.date, rates: { EUR: 1, ...j.rates } };
      state.cache = data; state.fetched = Date.now(); save(); live = true;
      fillSelects();
      if (force) TV.toast("Rates updated");
    } catch (e) { live = false; if (force) TV.toast("Couldn't reach the rate service — using saved rates"); }
    render();
  }
  const hcache = {};
  async function history() {
    const f = state.from, t = state.to, days = state.range;
    $("range").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.d === days));
    $("chTitle").textContent = `${f} → ${t}`;
    if (f === t) { $("chart").innerHTML = ""; $("chInfo").textContent = "Pick two different currencies."; $("chg").textContent = ""; return; }
    const start = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
    const k = `${f}-${t}-${days}`;
    let pts = hcache[k];
    if (!pts) {
      $("chInfo").textContent = "Loading…";
      try {
        const res = await fetch(`${API}/${start}..?base=${f}&symbols=${t}`);
        if (!res.ok) throw 0;
        const j = await res.json();
        pts = Object.entries(j.rates).map(([d, r]) => [d, r[t]]).filter((p) => isFinite(p[1]));
        hcache[k] = pts;
      } catch { $("chart").innerHTML = ""; $("chInfo").textContent = "History needs an internet connection."; $("chg").textContent = ""; return; }
    }
    if (state.from !== f || state.to !== t || state.range !== days) return; // user changed meanwhile
    if (pts.length < 2) { $("chInfo").textContent = "Not enough data."; return; }
    const ys = pts.map((p) => p[1]), mn = Math.min(...ys), mx = Math.max(...ys), span = mx - mn || mx * 0.01;
    const X = (i) => (i / (pts.length - 1)) * 600, Y = (v) => 200 - ((v - mn) / span) * 180;
    const d = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("");
    const up = ys[ys.length - 1] >= ys[0];
    const col = up ? "var(--tv-ok)" : "var(--tv-danger)";
    $("chart").innerHTML = `<path d="${d} L600 220 L0 220Z" fill="${col}" opacity=".12"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`;
    const pct = ((ys[ys.length - 1] - ys[0]) / ys[0]) * 100;
    $("chg").style.color = col; $("chg").textContent = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
    $("chInfo").textContent = `${pts[0][0]} → ${pts[pts.length - 1][0]} · low ${+mn.toPrecision(6)} · high ${+mx.toPrecision(6)}`;
  }
  $("range").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (b) { state.range = +b.dataset.d; save(); history(); } });
  $("amt").addEventListener("input", () => { state.amt = $("amt").value; save(); render(); });
  $("from").addEventListener("change", () => { state.from = $("from").value; save(); render(); history(); });
  $("to").addEventListener("change", () => { state.to = $("to").value; save(); render(); history(); });
  $("swap").addEventListener("click", () => { [state.from, state.to] = [state.to, state.from]; $("from").value = state.from; $("to").value = state.to; save(); render(); history(); });
  $("q").addEventListener("input", list);
  $("refresh").addEventListener("click", () => load(true));
  $("amt").value = state.amt;
  window.TropFX = { conv: (a, f, t) => conv(a, f, t) };
  fillSelects(); render(); load(false).then(history);
})();
