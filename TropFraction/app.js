/* TropFraction — Fractions with steps. Data stays in this browser (localStorage "tropfraction.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropfraction.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const F = (n, d = 1) => { if (d === 0) throw new Error("You can't divide by zero"); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const raw = (n, d) => ({ n, d }); // not simplified, for showing steps
  const html = (f) => (f.d === 1 ? `<span style="font-family:var(--tv-mono)">${f.n}</span>` : `<span class="frac"><span>${f.n}</span><span>${f.d}</span></span>`);
  const plain = (f) => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);
  const mixed = (f) => { if (Math.abs(f.n) < f.d || f.d === 1) return plain(f); const w = Math.trunc(f.n / f.d), r = Math.abs(f.n % f.d); return r ? `${w} ${r}/${f.d}` : String(w); };
  function fromDecimal(str) {
    const s = String(str).trim().replace(",", ".");
    if (!/^-?\d*\.?\d+$/.test(s)) throw new Error("Not a number");
    const [i, frac = ""] = s.replace("-", "").split(".");
    const d = Math.pow(10, frac.length);
    const n = parseInt((i || "0") + frac, 10) * (s.startsWith("-") ? -1 : 1);
    return F(n, d);
  }
  /* parser: numbers, decimals, a/b, mixed "2 1/3", + − × ÷ ^, brackets; collects steps for simple binary sums */
  function solve(src) {
    const s = src.replace(/×|\*/g, "*").replace(/÷|:/g, "/ ").replace(/−/g, "-").trim();
    const tk = [];
    const re = /\s*(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d*\.?\d+|[-+*/^()])/y;
    let m, pos = 0;
    while (pos < s.length) {
      re.lastIndex = pos;
      m = re.exec(s);
      if (!m) { if (/\s/.test(s[pos])) { pos++; continue; } throw new Error(`I don't understand “${s[pos]}”`); }
      const t = m[1];
      if (/^\d+\s+\d+\s*\/\s*\d+$/.test(t)) { const [, w, a, b] = t.match(/(\d+)\s+(\d+)\s*\/\s*(\d+)/); tk.push({ v: F(+w * +b + +a, +b), shown: raw(+w * +b + +a, +b), mixed: `${w} ${a}/${b}` }); }
      else if (/\//.test(t) && /\d/.test(t)) { const [a, b] = t.split("/").map((x) => +x.trim()); tk.push({ v: F(a, b), shown: raw(a, b) }); }
      else if (/^\d*\.?\d+$/.test(t)) { const v = t.includes(".") ? fromDecimal(t) : F(+t, 1); tk.push({ v, shown: v, dec: t.includes(".") ? t : null }); }
      else tk.push({ op: t });
      pos = re.lastIndex;
    }
    let i = 0;
    const peek = () => tk[i];
    const steps = [];
    const add = (a, b, sub) => {
      const L = lcm(a.d, b.d);
      if (a.d !== b.d) steps.push(`Make the bottoms the same (${L}): ${html(a)} = ${html(raw(a.n * (L / a.d), L))} and ${html(b)} = ${html(raw(b.n * (L / b.d), L))}<small>The lowest common denominator of ${a.d} and ${b.d} is ${L}.</small>`);
      const n = a.n * (L / a.d) + (sub ? -1 : 1) * b.n * (L / b.d);
      steps.push(`${sub ? "Subtract" : "Add"} the tops: ${html(raw(a.n * (L / a.d), L))} ${sub ? "−" : "+"} ${html(raw(b.n * (L / b.d), L))} = ${html(raw(n, L))}`);
      return simp(raw(n, L));
    };
    const simp = (f) => { const g = F(f.n, f.d); if (g.n !== f.n || g.d !== f.d) steps.push(`Simplify: divide top and bottom by ${gcd(f.n, f.d)} → ${html(g)}`); return g; };
    const mul = (a, b) => { steps.push(`Multiply tops and bottoms: ${html(a)} × ${html(b)} = ${html(raw(a.n * b.n, a.d * b.d))}`); return simp(raw(a.n * b.n, a.d * b.d)); };
    const div = (a, b) => { if (b.n === 0) throw new Error("You can't divide by zero"); steps.push(`Dividing is multiplying by the flipped fraction: ${html(a)} ÷ ${html(b)} = ${html(a)} × ${html(raw(b.d, b.n))}`); return mul(a, F(b.d, b.n)); };
    function expr() { let v = term(); while (peek() && (peek().op === "+" || peek().op === "-")) { const op = tk[i++].op; const r = term(); v = add(v, r, op === "-"); } return v; }
    function term() { let v = power(); while (peek() && (peek().op === "*" || peek().op === "/")) { const op = tk[i++].op; const r = power(); v = op === "*" ? mul(v, r) : div(v, r); } return v; }
    function power() { const b = unary(); if (peek() && peek().op === "^") { i++; const e = unary(); if (e.d !== 1) throw new Error("Only whole-number powers"); const k = Math.abs(e.n); let r = { n: Math.pow(b.n, k), d: Math.pow(b.d, k) }; if (e.n < 0) r = { n: r.d, d: r.n }; steps.push(`Power: (${html(b)})<sup>${e.n}</sup> = ${html(F(r.n, r.d))}`); return F(r.n, r.d); } return b; }
    function unary() { if (peek() && peek().op === "-") { i++; const v = unary(); return { n: -v.n, d: v.d }; } if (peek() && peek().op === "+") { i++; return unary(); } return atom(); }
    function atom() {
      const t = tk[i++];
      if (!t) throw new Error("Unfinished sum");
      if (t.op === "(") { const v = expr(); if (!tk[i] || tk[i++].op !== ")") throw new Error("Missing )"); return v; }
      if (t.op) throw new Error(`Unexpected ${t.op}`);
      if (t.mixed) steps.push(`Mixed number to fraction: ${t.mixed} = ${html(t.shown)}<small>whole × bottom + top = ${t.shown.n}</small>`);
      if (t.dec) steps.push(`Decimal to fraction: ${t.dec} = ${html(t.v)}`);
      if (t.shown && (t.shown.n !== t.v.n || t.shown.d !== t.v.d) && !t.mixed) steps.push(`Simplify ${html(t.shown)} = ${html(t.v)}`);
      return t.v;
    }
    const v = expr();
    if (i < tk.length) throw new Error("Something's off near the end");
    return { v, steps };
  }
  function run() {
    const src = $("in").value;
    if (!src.trim()) { $("res").innerHTML = ""; $("steps").innerHTML = ""; $("err").textContent = ""; return; }
    try {
      const { v, steps } = solve(src);
      $("err").textContent = "";
      $("res").innerHTML = `<div><span>Answer</span><b>${html(v)}</b></div><div><span>Mixed number</span><b>${mixed(v)}</b></div><div><span>Decimal</span><b>${+(v.n / v.d).toFixed(10)}</b></div><div><span>Percentage</span><b>${+((v.n / v.d) * 100).toFixed(6)}%</b></div>`;
      $("steps").innerHTML = steps.length ? steps.map((s) => `<li>${s}</li>`).join("") + `<li>Answer: ${html(v)}${Math.abs(v.n) > v.d && v.d > 1 ? ` = ${mixed(v)}` : ""}</li>` : `<li>Nothing to calculate: ${html(v)}</li>`;
    } catch (e) { $("err").textContent = e.message; }
  }
  $("in").addEventListener("input", run);
  $("chips").innerHTML = ["1/2 + 3/4", "5/6 - 1/4", "2/3 × 9/10", "3/4 ÷ 1/8", "2 1/3 + 1 3/4", "(1/2 + 1/3) × 6/5", "0.25 + 1/3", "(2/3)^2"].map((x) => `<button class="tv-chip" type="button">${x}</button>`).join("");
  $("chips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { $("in").value = b.textContent; run(); } });
  function decRun() {
    const s = $("dec").value.trim();
    try {
      // repeating decimals like 0.333... are approximated with continued fractions
      const x = parseFloat(s.replace(",", "."));
      if (!isFinite(x)) throw 0;
      let f = fromDecimal(s);
      if (f.d > 1000) { let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x; for (let n = 0; n < 20; n++) { const a = Math.floor(b); [h0, h1] = [h1, a * h1 + h0]; [k0, k1] = [k1, a * k1 + k0]; if (Math.abs(x - h1 / k1) < 1e-9 || k1 > 10000) break; b = 1 / (b - a); } if (k1 <= 10000 && Math.abs(x - h1 / k1) < 1e-6) f = F(h1, k1); }
      $("decOut").innerHTML = `${esc(s)} = ${html(f)}${Math.abs(f.n) > f.d && f.d > 1 ? ` = ${mixed(f)}` : ""}`;
    } catch (e) { $("decOut").textContent = "Type a decimal number"; }
  }
  $("dec").addEventListener("input", decRun);
  function simpRun() {
    const n = parseInt($("sn").value, 10), d = parseInt($("sd").value, 10);
    if (!isFinite(n) || !isFinite(d) || d === 0) { $("simpOut").textContent = "Enter two whole numbers (bottom not 0)"; return; }
    const g = gcd(n, d), f = F(n, d);
    $("simpOut").innerHTML = g > 1 ? `Greatest common divisor of ${n} and ${d} is <b>${g}</b>.<br>${html(raw(n, d))} = ${html(raw(n / g, d / g))}${d / g < 0 ? "" : ""}` : `${html(raw(n, d))} is already as simple as it gets.`;
    void f;
  }
  ["sn", "sd"].forEach((id) => $(id).addEventListener("input", simpRun));
  window.TropFraction = { solve: (s) => { const r = solve(s); return plain(r.v); } };
  run(); decRun(); simpRun();
})();
