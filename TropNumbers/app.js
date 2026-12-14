/* TropNumbers — Roman numerals, primes, words. Data stays in this browser (localStorage "tropnumbers.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropnumbers.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const ROM = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  function toRoman(n) { if (n < 1 || n > 3999) return null; let s = ""; for (const [v, r] of ROM) while (n >= v) { s += r; n -= v; } return s; }
  function fromRoman(s) {
    s = s.toUpperCase();
    if (!/^[MDCLXVI]+$/.test(s)) return null;
    const val = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
    let t = 0;
    for (let i = 0; i < s.length; i++) { const a = val[s[i]], b = val[s[i + 1]] || 0; t += a < b ? -a : a; }
    return toRoman(t) === s ? t : null; // only accept properly written numerals
  }
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const SCALE = ["", "thousand", "million", "billion", "trillion", "quadrillion"];
  function en(n) {
    if (n === 0) return "zero";
    if (n < 0) return "minus " + en(-n);
    const chunk = (x) => { const h = Math.floor(x / 100), r = x % 100; const p = []; if (h) p.push(ONES[h] + " hundred"); if (r) p.push((h ? "and " : "") + (r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? "-" + ONES[r % 10] : ""))); return p.join(" "); };
    const parts = []; let i = 0;
    while (n > 0) { const c = n % 1000; if (c) parts.unshift(chunk(c) + (SCALE[i] ? " " + SCALE[i] : "")); n = Math.floor(n / 1000); i++; }
    return parts.join(", ");
  }
  const NL1 = ["nul", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf", "dertien", "veertien", "vijftien", "zestien", "zeventien", "achttien", "negentien"];
  const NL10 = ["", "", "twintig", "dertig", "veertig", "vijftig", "zestig", "zeventig", "tachtig", "negentig"];
  function nl(n) {
    if (n === 0) return "nul";
    if (n < 0) return "min " + nl(-n);
    const under100 = (x) => { if (x < 20) return NL1[x]; const o = x % 10, t = NL10[Math.floor(x / 10)]; if (!o) return t; const e = NL1[o]; return e + (/[ae]$/.test(e) ? "ën" : "en") + t; };
    const under1000 = (x) => { const h = Math.floor(x / 100), r = x % 100; return (h ? (h === 1 ? "honderd" : NL1[h] + "honderd") : "") + (r ? under100(r) : ""); };
    const big = [[1e15, "biljard"], [1e12, "biljoen"], [1e9, "miljard"], [1e6, "miljoen"]];
    const parts = [];
    for (const [v, w] of big) if (n >= v) { const k = Math.floor(n / v); parts.push(nl(k) + " " + w); n -= k * v; }
    if (n >= 1000) { const k = Math.floor(n / 1000); parts.push(k === 1 ? "duizend" : under1000(k) + "duizend"); n %= 1000; }
    if (n) parts.push(under1000(n));
    return parts.join(" ").replace(/duizend (\S)/, "duizend $1");
  }
  function factor(n) { const f = []; let d = 2; while (d * d <= n) { while (n % d === 0) { f.push(d); n /= d; } d += d === 2 ? 1 : 2; if (d > 1e7) break; } if (n > 1) f.push(n); return f; }
  const isPrime = (n) => n >= 2 && factor(n).length === 1;
  function divisors(n) { if (n > 1e12) return null; const s = [], b = []; for (let d = 1; d * d <= n; d++) if (n % d === 0) { s.push(d); if (d * d !== n) b.unshift(n / d); } return s.concat(b); }
  const sup = (k) => String(k).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
  function parse(raw) {
    const s = raw.trim().replace(/[\s_.,'’]/g, "");
    if (!s) return null;
    if (/^0b[01]+$/i.test(s)) return { n: parseInt(s.slice(2), 2), from: "binary" };
    if (/^0x[0-9a-f]+$/i.test(s)) return { n: parseInt(s.slice(2), 16), from: "hex" };
    if (/^0o[0-7]+$/i.test(s)) return { n: parseInt(s.slice(2), 8), from: "octal" };
    if (/^-?\d+$/.test(s)) return { n: Number(s) };
    if (/^[mdclxvi]+$/i.test(s)) { const r = fromRoman(s); if (r === null) throw new Error(`“${raw.trim()}” isn't a correctly written Roman numeral`); return { n: r, from: "Roman numerals" }; }
    throw new Error("Type a whole number, Roman numeral, 0b… or 0x…");
  }
  function facts(n) {
    const f = [];
    if (n < 0) return f;
    if (isPrime(n)) f.push("prime");
    else if (n > 1) f.push("composite");
    f.push(n % 2 ? "odd" : "even");
    if (Number.isInteger(Math.sqrt(n))) f.push(`square of ${Math.sqrt(n)}`);
    const cb = Math.round(Math.cbrt(n)); if (cb ** 3 === n) f.push(`cube of ${cb}`);
    if (n > 0 && (n & (n - 1)) === 0 && n < 2 ** 31) f.push(`2${sup(Math.log2(n))}`);
    let a = 0, b = 1; while (b < n) [a, b] = [b, a + b]; if (b === n || n === 0) f.push("Fibonacci number");
    const tri = (Math.sqrt(8 * n + 1) - 1) / 2; if (Number.isInteger(tri) && n > 0) f.push(`triangular (1+…+${tri})`);
    const s = String(n); if (s.length > 1 && s === [...s].reverse().join("")) f.push("palindrome");
    const dv = n <= 1e9 ? divisors(n) : null; if (dv && n > 1) { const sum = dv.reduce((x, y) => x + y, 0) - n; if (sum === n) f.push("perfect number"); }
    if (n >= 1000 && n <= 2100) f.push(`year: ${n % 4 === 0 && (n % 100 !== 0 || n % 400 === 0) ? "leap year" : "not a leap year"}`);
    return f;
  }
  function run() {
    const raw = $("in").value;
    let p;
    try { p = parse(raw); } catch (e) { $("err").textContent = e.message; $("out").innerHTML = ""; return; }
    $("err").textContent = "";
    if (!p) { $("out").innerHTML = ""; return; }
    const n = p.n;
    if (!Number.isSafeInteger(n)) { $("err").textContent = "That number is too big to work with exactly."; $("out").innerHTML = ""; return; }
    const a = Math.abs(n);
    const fac = a >= 2 ? factor(a) : [];
    const grouped = {}; fac.forEach((x) => (grouped[x] = (grouped[x] || 0) + 1));
    const facStr = a < 2 ? "—" : Object.entries(grouped).map(([b, k]) => b + (k > 1 ? sup(k) : "")).join(" × ");
    const dv = a >= 1 ? divisors(a) : null;
    const cells = [
      [p.from ? `Number (from ${p.from})` : "Number", n.toLocaleString("en-US")],
      ["Roman numerals", toRoman(n) || "Only 1 to 3999"],
      ["Binary", (n < 0 ? "−" : "") + a.toString(2).replace(/\B(?=(\d{4})+(?!\d))/g, " ")],
      ["Hexadecimal", (n < 0 ? "−" : "") + "0x" + a.toString(16).toUpperCase()],
      ["Octal", (n < 0 ? "−" : "") + "0o" + a.toString(8)],
      ["Prime factors", facStr + (fac.length === 1 ? " (prime!)" : "")],
      ["Scientific", a ? n.toExponential(Math.min(String(a).replace(/0+$/, "").length - 1, 8)).replace("e+", " × 10^") : "0"],
      ["Square root", +Math.sqrt(a).toFixed(6) + (n < 0 ? "i" : "")],
      ["English", en(n), true],
      ["Dutch", nl(n), true],
      [`Divisors${dv ? ` (${dv.length})` : ""}`, dv ? (dv.length > 60 ? dv.slice(0, 60).join(", ") + " …" : dv.join(", ")) : "Too many to list", true],
    ];
    $("out").innerHTML = cells.map(([k, v, w]) => `<div class="cell${w ? " wide" : ""}"><button class="tv-icon-btn copy" type="button" data-copy="${esc(String(v))}" aria-label="Copy ${esc(k)}" title="Copy">⧉</button><span>${esc(k)}</span><b>${esc(String(v))}</b></div>`).join("") + `<div class="cell wide"><span>Facts</span><div class="facts">${facts(a).map((f) => `<span class="tv-chip">${esc(f)}</span>`).join("")}</div></div>`;
  }
  $("out").addEventListener("click", (e) => { const b = e.target.closest("[data-copy]"); if (b) navigator.clipboard?.writeText(b.dataset.copy).then(() => TV.toast("Copied"), () => {}); });
  $("in").addEventListener("input", run);
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  function glRun() {
    const ns = $("gl").value.split(/[\s,;]+/).map((x) => parseInt(x, 10)).filter((x) => x > 0);
    if (ns.length < 2) { $("glOut").textContent = "Type at least two positive whole numbers"; return; }
    const g = ns.reduce(gcd);
    let l = ns.reduce((a, b) => (a / gcd(a, b)) * b);
    $("glOut").innerHTML = `Greatest common divisor: <b>${g}</b><br>Least common multiple: <b>${Number.isSafeInteger(l) ? l.toLocaleString("en-US") : "too big"}</b>`;
  }
  $("gl").addEventListener("input", glRun);
  function pRun() {
    let a = Math.max(0, parseInt($("pa").value, 10) || 0), b = parseInt($("pb").value, 10) || 0;
    if (b - a > 2000000) { $("pOut").textContent = "Pick a range of at most 2 million numbers."; return; }
    if (b < a) { $("pOut").textContent = "The second number should be bigger."; return; }
    const sieve = new Uint8Array(b + 1); const out = [];
    for (let i = 2; i <= b; i++) { if (!sieve[i]) { if (i >= a) out.push(i); for (let j = i * i; j <= b; j += i) sieve[j] = 1; } }
    $("pOut").innerHTML = `<b style="font-family:var(--tv-font)">${out.length.toLocaleString("en-US")} primes</b><br>${out.slice(0, 1500).join(", ")}${out.length > 1500 ? " …" : ""}`;
  }
  ["pa", "pb"].forEach((id) => $(id).addEventListener("input", pRun));
  window.TropNumbers = { toRoman, fromRoman, en, nl, factor };
  run(); glRun(); pRun();
})();
