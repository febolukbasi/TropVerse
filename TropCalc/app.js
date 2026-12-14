/* TropCalc — Calculator with history. Data stays in this browser (localStorage "tropcalc.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropcalc.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { hist: [], ang: "deg", ans: 0, kbd: false, ...state };
  const save = () => TV.save(KEY, state);

  /* ---- safe expression parser (no eval) ---- */
  function tokenize(s) {
    s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/,/g, ".");
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; if (/[eE]/.test(s[j]) && /[-+0-9]/.test(s[j + 1] || "") && /[0-9]/.test(s[j + 1] === "-" || s[j + 1] === "+" ? s[j + 2] || "" : s[j + 1])) { j += 2; while (j < s.length && /[0-9]/.test(s[j])) j++; } const v = s.slice(i, j); if ((v.match(/\./g) || []).length > 1) throw new Error("Two dots in one number"); out.push({ t: "n", v: parseFloat(v) }); i = j; continue; }
      if (/[a-zA-Z]/.test(c)) { let j = i; while (j < s.length && /[a-zA-Z0-9]/.test(s[j])) j++; out.push({ t: "id", v: s.slice(i, j).toLowerCase() }); i = j; continue; }
      if ("+-*/^()%!".includes(c)) { out.push({ t: c }); i++; continue; }
      throw new Error(`I don't understand “${c}”`);
    }
    return out;
  }
  const FN = { sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil, log: Math.log10, ln: Math.log, exp: Math.exp };
  const TRIG = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan };
  function fact(n) { if (n < 0 || !Number.isInteger(n)) throw new Error("! only works on whole numbers ≥ 0"); if (n > 170) return Infinity; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  function evaluate(src) {
    const tk = tokenize(src);
    let p = 0;
    const peek = () => tk[p], eat = (t) => { if (tk[p] && tk[p].t === t) return tk[p++]; return null; };
    const startsFactor = (x) => x && (x.t === "n" || x.t === "id" || x.t === "(");
    function expr() {
      let v = +term();
      for (;;) {
        if (eat("+")) { const r = term(); v = r.pct ? v + v * r.v : v + r.v; }
        else if (eat("-")) { const r = term(); v = r.pct ? v - v * r.v : v - r.v; }
        else return v;
      }
    }
    // term returns a number, except right after + or − where we need to know if it was a bare percentage
    function term() {
      let r = factor();
      let v = r.v, pct = r.pct;
      for (;;) {
        if (eat("*")) { v *= factor().v; pct = false; }
        else if (eat("/")) { const d = factor().v; if (d === 0) throw new Error("You can't divide by zero"); v /= d; pct = false; }
        else if (startsFactor(peek())) { v *= factor().v; pct = false; } // 2pi, 3(4+1)
        else break;
      }
      return termWrap(v, pct);
    }
    function termWrap(v, pct) { const o = { v, pct }; o.valueOf = () => v; return o; }
    // unary minus binds looser than ^, so -2^2 = -4 and 2^-1 = 0.5
    function factor() {
      if (eat("-")) { const u = factor(); return { v: -u.v, pct: u.pct }; }
      if (eat("+")) return factor();
      const b = postfix();
      if (eat("^")) { const e = factor(); return { v: Math.pow(b.v, e.v), pct: false }; }
      return b;
    }
    function postfix() {
      let v = primary(), pct = false;
      for (;;) {
        if (eat("!")) v = fact(v);
        else if (eat("%")) { v /= 100; pct = true; }
        else break;
      }
      return { v, pct };
    }
    function primary() {
      const t = peek();
      if (!t) throw new Error("Unfinished sum");
      if (eat("n")) return t.v;
      if (eat("(")) { const v = +expr(); if (!eat(")")) throw new Error("Missing )"); return v; }
      if (t.t === "id") {
        p++;
        if (t.v === "pi") return Math.PI;
        if (t.v === "e") return Math.E;
        if (t.v === "ans") return state.ans;
        const f = FN[t.v] || TRIG[t.v];
        if (!f) throw new Error(`Unknown: ${t.v}`);
        let arg;
        if (eat("(")) { arg = +expr(); if (!eat(")")) throw new Error("Missing )"); }
        else arg = factor().v;
        if (TRIG[t.v]) {
          const inv = t.v.startsWith("a");
          if (state.ang === "deg" && !inv) arg = (arg * Math.PI) / 180;
          let r = f(arg);
          if (state.ang === "deg" && inv) r = (r * 180) / Math.PI;
          if (!inv && Math.abs(r) < 1e-12) r = 0;
          if (t.v === "tan" && Math.abs(r) > 1e15) throw new Error("tan is undefined here");
          return r;
        }
        return f(arg);
      }
      throw new Error(t.t === ")" ? "Unexpected )" : `Unexpected ${t.t}`);
    }
    const v = +expr();
    if (p < tk.length) throw new Error(tk[p].t === ")" ? "Unexpected )" : "Something's off near the end");
    if (Number.isNaN(v)) throw new Error("Not a number (e.g. root of a negative)");
    return v;
  }
  function show(v) {
    if (!isFinite(v)) return v > 0 ? "∞" : "−∞";
    if (Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-9 && v !== 0)) return v.toExponential(8).replace(/\.?0+e/, "e");
    return (+v.toPrecision(12)).toLocaleString(undefined, { maximumFractionDigits: 10 });
  }
  const plain = (v) => (!isFinite(v) ? "0" : String(+v.toPrecision(12)));

  const E = $("expr");
  function live() {
    const s = E.value.trim();
    if (!s) { $("res").textContent = "0"; $("res").className = "res"; return null; }
    try { const v = evaluate(s); $("res").textContent = "= " + show(v); $("res").className = "res"; return v; }
    catch (err) { $("res").textContent = err.message; $("res").className = "res err"; return null; }
  }
  function commit() {
    const s = E.value.trim();
    if (!s) return;
    let v;
    try { v = evaluate(s); } catch (err) { $("res").textContent = err.message; $("res").className = "res err"; return; }
    state.ans = v;
    if (!state.hist.length || state.hist[0].e !== s) state.hist.unshift({ e: s, v });
    state.hist = state.hist.slice(0, 100);
    save(); renderHist();
    E.value = plain(v);
    $("res").textContent = "= " + show(v); $("res").className = "res";
  }
  function insert(txt) {
    const a = E.selectionStart ?? E.value.length, b = E.selectionEnd ?? E.value.length;
    E.setRangeText(txt, a, b, "end");
    if (txt.endsWith("()")) E.setSelectionRange(E.selectionStart - 1, E.selectionStart - 1);
    E.focus(); live();
  }
  const KEYS = [["C", "clr", "clear"], ["(", "fn"], [")", "fn"], ["%", "fn"], ["÷", "op"], ["sin", "fn", "sin()"], ["7"], ["8"], ["9"], ["×", "op"], ["cos", "fn", "cos()"], ["4"], ["5"], ["6"], ["−", "op"], ["√", "fn", "sqrt()"], ["1"], ["2"], ["3"], ["+", "op"], ["x²", "fn", "^2"], ["0"], [".", ""], ["⌫", "fn", "back"], ["=", "eq", "eq"], ["xʸ", "fn", "^"], ["π", "fn", "pi"], ["ans", "fn", "ans"], ["n!", "fn", "!"], ["log", "fn", "log()"]];
  $("keys").innerHTML = KEYS.map(([l, c, v]) => `<button type="button" class="k ${c || ""}" data-v="${esc(v || l)}">${l}</button>`).join("");
  $("keys").addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    const v = b.dataset.v;
    if (v === "clear") { E.value = ""; live(); E.focus(); return; }
    if (v === "back") { const a = E.selectionStart, z = E.selectionEnd; if (a === z && a > 0) E.setRangeText("", a - 1, a, "end"); else E.setRangeText("", a, z, "end"); live(); E.focus(); return; }
    if (v === "eq") { commit(); return; }
    insert(v);
  });
  E.addEventListener("input", live);
  E.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === "=") { e.preventDefault(); commit(); }
    if (e.key === "Escape") { E.value = ""; live(); }
    if (e.key === "ArrowUp" && state.hist[0]) { e.preventDefault(); E.value = state.hist[0].e; live(); }
  });
  function renderHist() {
    $("hist").innerHTML = state.hist.map((h, i) => `<li><button type="button" data-i="${i}"><small>${esc(h.e)}</small>${esc(show(h.v))}</button></li>`).join("") || `<li class="tv-small">Press = or Enter to keep a result here.</li>`;
  }
  $("hist").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { const h = state.hist[+b.dataset.i]; E.value = h.e; live(); E.focus(); } });
  $("clearHist").addEventListener("click", () => { state.hist = []; save(); renderHist(); });
  const seg = () => $("ang").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.ang));
  $("ang").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.ang = b.dataset.v; save(); seg(); live(); } });
  $("kbd").checked = state.kbd;
  const kbdMode = () => E.setAttribute("inputmode", state.kbd ? "decimal" : "none");
  $("kbd").addEventListener("change", (e) => { state.kbd = e.target.checked; save(); kbdMode(); });
  if (!matchMedia("(pointer: coarse)").matches) E.removeAttribute("inputmode"); else kbdMode();
  window.TropCalc = { evaluate };
  seg(); renderHist(); E.focus();
})();
