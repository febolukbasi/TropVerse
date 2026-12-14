/* TropEquation — Solve equations step by step. Data stays in this browser (localStorage "tropequation.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropequation.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { tab: "one", ...state };
  const save = () => TV.save(KEY, state);
  const num = (v) => { if (Math.abs(v) < 1e-12) return "0"; const r = Math.round(v * 1e9) / 1e9; if (Number.isInteger(r)) return String(r); for (let d = 2; d <= 64; d++) { const n = Math.round(r * d); if (Math.abs(n / d - r) < 1e-9) return `${n}/${d}`; } return String(+r.toFixed(6)); };
  /* linear-algebra-light: each side becomes {c, x, y, xx} (constant, x, y, x²) */
  function parseSide(src, vars) {
    const s = src.replace(/²/g, "^2").replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".").replace(/\s+/g, "");
    let i = 0;
    const Z = () => ({ c: 0, x: 0, y: 0, xx: 0 });
    const add = (a, b, k = 1) => ({ c: a.c + k * b.c, x: a.x + k * b.x, y: a.y + k * b.y, xx: a.xx + k * b.xx });
    const scale = (a, k) => ({ c: a.c * k, x: a.x * k, y: a.y * k, xx: a.xx * k });
    const isConst = (a) => !a.x && !a.y && !a.xx;
    function mul(a, b) {
      if (isConst(a)) return scale(b, a.c);
      if (isConst(b)) return scale(a, b.c);
      if (a.y || b.y || a.xx || b.xx) throw new Error("That would go beyond x² — too complex for this solver");
      return { c: a.c * b.c, x: a.c * b.x + a.x * b.c, y: 0, xx: a.x * b.x };
    }
    function expr() { let v = term(); while (s[i] === "+" || s[i] === "-") { const op = s[i++]; v = add(v, term(), op === "-" ? -1 : 1); } return v; }
    function term() { let v = factor(); for (;;) { if (s[i] === "*") { i++; v = mul(v, factor()); } else if (s[i] === "/") { i++; const d = factor(); if (!isConst(d)) throw new Error("Dividing by x isn't supported here"); if (d.c === 0) throw new Error("Division by zero"); v = scale(v, 1 / d.c); } else if (s[i] && /[0-9.(a-z]/i.test(s[i])) v = mul(v, factor()); else return v; } }
    function factor() {
      if (s[i] === "-") { i++; return scale(factor(), -1); }
      if (s[i] === "+") { i++; return factor(); }
      let b = atom();
      if (s[i] === "^") { i++; const e = atom(); if (!isConst(e) || ![0, 1, 2].includes(e.c)) throw new Error("Only powers 0, 1 and 2"); b = e.c === 0 ? { ...Z(), c: 1 } : e.c === 1 ? b : mul(b, b); }
      return b;
    }
    function atom() {
      const c = s[i];
      if (c === "(") { i++; const v = expr(); if (s[i++] !== ")") throw new Error("Missing )"); return v; }
      if (/[0-9.]/.test(c || "")) { let j = i; while (/[0-9.]/.test(s[j] || "")) j++; const v = parseFloat(s.slice(i, j)); i = j; return { ...Z(), c: v }; }
      if (c && vars.includes(c.toLowerCase())) { i++; return { ...Z(), [c.toLowerCase()]: 1 }; }
      throw new Error(c ? `I don't understand “${c}”` : "Something is missing");
    }
    const v = expr();
    if (i < s.length) throw new Error(`I don't understand “${s.slice(i)}”`);
    return v;
  }
  function show(p, vars = ["x"]) {
    const parts = [];
    if (p.xx) parts.push([p.xx, "x²"]);
    if (p.x) parts.push([p.x, "x"]);
    if (vars.includes("y") && p.y) parts.push([p.y, "y"]);
    if (p.c || !parts.length) parts.push([p.c, ""]);
    return parts.map(([k, v], idx) => { const sign = k < 0 ? (idx ? " − " : "−") : idx ? " + " : ""; const a = Math.abs(k); return sign + (v && a === 1 ? "" : num(a)) + v; }).join("");
  }
  function solveOne(src) {
    const steps = [];
    const sides = src.split("=");
    if (sides.length !== 2) throw new Error("Use exactly one = sign");
    const L = parseSide(sides[0], ["x"]), R = parseSide(sides[1], ["x"]);
    steps.push(["Write both sides out", `${show(L)} = ${show(R)}`]);
    const P = { c: L.c - R.c, x: L.x - R.x, y: 0, xx: L.xx - R.xx };
    if (Math.abs(P.xx) > 1e-12) {
      steps.push(["Bring everything to the left", `${show(P)} = 0`]);
      const a = P.xx, b = P.x, c = P.c;
      steps.push(["Read a, b and c", `a = ${num(a)}, b = ${num(b)}, c = ${num(c)}`]);
      const D = b * b - 4 * a * c;
      steps.push(["Discriminant D = b² − 4ac", `D = (${num(b)})² − 4·(${num(a)})·(${num(c)}) = ${num(D)}`]);
      if (D < -1e-12) { steps.push(["D is negative", "There is no real solution (the parabola never touches the x-axis)."]); return { ans: "No real solutions", steps }; }
      if (Math.abs(D) < 1e-12) { const x = -b / (2 * a); steps.push(["D = 0: one solution", `x = −b / 2a = ${num(-b)} / ${num(2 * a)} = ${num(x)}`]); return { ans: `x = ${num(x)}`, steps, roots: [x] }; }
      const r = Math.sqrt(D);
      const x1 = (-b + r) / (2 * a), x2 = (-b - r) / (2 * a);
      steps.push(["D > 0: two solutions with the abc formula", `x = (−b ± √D) / 2a = (${num(-b)} ± ${Number.isInteger(r) ? r : "√" + num(D)}) / ${num(2 * a)}`]);
      steps.push(["Work out both", `x₁ = ${num(x1)}   and   x₂ = ${num(x2)}`]);
      return { ans: `x = ${num(Math.min(x1, x2))} or x = ${num(Math.max(x1, x2))}`, steps, roots: [x1, x2].sort((p, q) => p - q) };
    }
    const a = L.x - R.x, b = R.c - L.c;
    if (L.x && R.x) steps.push([`Subtract ${num(R.x)}x from both sides`, `${show({ c: L.c, x: a, y: 0, xx: 0 })} = ${num(R.c)}`]);
    else if (R.x && !L.x) steps.push(["Move the x-term to the left", `${show({ c: L.c, x: a, y: 0, xx: 0 })} = ${num(R.c)}`]);
    if (L.c) steps.push([`${L.c > 0 ? "Subtract" : "Add"} ${num(Math.abs(L.c))} on both sides`, `${show({ c: 0, x: a, y: 0, xx: 0 })} = ${num(b)}`]);
    if (Math.abs(a) < 1e-12) { const all = Math.abs(b) < 1e-12; steps.push([all ? "Both sides are always equal" : "This can never be true", all ? "Every number is a solution." : `0 = ${num(b)} is false: no solution.`]); return { ans: all ? "Every x works" : "No solution", steps }; }
    if (a !== 1) steps.push([`Divide both sides by ${num(a)}`, `x = ${num(b)} / ${num(a)} = ${num(b / a)}`]);
    steps.push(["Check", `Left: ${num(L.c + L.x * (b / a))}, right: ${num(R.c + R.x * (b / a))} ✓`]);
    return { ans: `x = ${num(b / a)}`, steps, roots: [b / a] };
  }
  function solveSys(e1, e2) {
    const steps = [];
    const norm = (src) => { const p = src.split("="); if (p.length !== 2) throw new Error("Each equation needs one = sign"); const L = parseSide(p[0], ["x", "y"]), R = parseSide(p[1], ["x", "y"]); if (L.xx || R.xx) throw new Error("Only straight-line (linear) systems"); return { a: L.x - R.x, b: L.y - R.y, c: R.c - L.c }; };
    const A = norm(e1), B = norm(e2);
    const fmt = (q) => `${show({ c: 0, x: q.a, y: q.b, xx: 0 }, ["x", "y"])} = ${num(q.c)}`;
    steps.push(["Write both in the form ax + by = c", `${fmt(A)}\n${fmt(B)}`]);
    const det = A.a * B.b - A.b * B.a;
    if (Math.abs(det) < 1e-12) { const same = Math.abs(A.a * B.c - A.c * B.a) < 1e-12 && Math.abs(A.b * B.c - A.c * B.b) < 1e-12; steps.push(["The lines are parallel", same ? "They are the same line: infinitely many solutions." : "They never cross: no solution."]); return { ans: same ? "Infinitely many solutions" : "No solution", steps }; }
    // elimination of y
    const k1 = B.b, k2 = A.b;
    steps.push([`Multiply equation 1 by ${num(k1)} and equation 2 by ${num(k2)}`, `${fmt({ a: A.a * k1, b: A.b * k1, c: A.c * k1 })}\n${fmt({ a: B.a * k2, b: B.b * k2, c: B.c * k2 })}`]);
    const ax = A.a * k1 - B.a * k2, cx = A.c * k1 - B.c * k2;
    steps.push(["Subtract them, y disappears", `${num(ax)}x = ${num(cx)}`]);
    const x = cx / ax;
    steps.push(["Solve for x", `x = ${num(cx)} / ${num(ax)} = ${num(x)}`]);
    const ref = Math.abs(A.b) > 1e-12 ? A : B;
    const y = (ref.c - ref.a * x) / ref.b;
    steps.push(["Put x back in to find y", `${num(ref.b)}y = ${num(ref.c)} − ${num(ref.a)}·${num(x)}  →  y = ${num(y)}`]);
    steps.push(["Check in both", `${num(A.a * x + A.b * y)} = ${num(A.c)} ✓ and ${num(B.a * x + B.b * y)} = ${num(B.c)} ✓`]);
    return { ans: `x = ${num(x)}, y = ${num(y)}`, steps, x, y };
  }
  function run() {
    try {
      const r = state.tab === "one" ? solveOne($("e1").value) : solveSys($("s1").value, $("s2").value);
      $("err").textContent = "";
      $("ans").textContent = r.ans;
      $("steps").innerHTML = r.steps.map(([t, c]) => `<li><small>${esc(t)}</small><code>${esc(c).replace(/\n/g, "<br>")}</code></li>`).join("");
    } catch (e) { $("err").textContent = e.message; $("ans").textContent = ""; $("steps").innerHTML = ""; }
  }
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    $("oneBox").hidden = t !== "one"; $("sysBox").hidden = t !== "sys";
    const ex = t === "one" ? ["3(x - 2) = x + 4", "x/2 + 3 = 7", "5x - 3 = 2x + 9", "x^2 - 5x + 6 = 0", "2x^2 + 3x - 2 = 0", "x^2 + 4 = 0", "(x + 1)(x - 3) = 5"] : ["2x + y = 7 | x - y = 2", "3x + 2y = 12 | x + 4y = 14", "x + y = 10 | x - y = 4"];
    $("chips").innerHTML = ex.map((x) => `<button class="tv-chip" type="button" data-ex="${esc(x)}">${esc(x)}</button>`).join("");
    run();
  }
  $("chips").addEventListener("click", (e) => { const b = e.target.closest("[data-ex]"); if (!b) return; if (state.tab === "one") $("e1").value = b.dataset.ex; else { const [a, c] = b.dataset.ex.split(" | "); $("s1").value = a; $("s2").value = c; } run(); });
  ["e1", "s1", "s2"].forEach((id) => $(id).addEventListener("input", run));
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) tab(b.dataset.v); });
  window.TropEquation = { solveOne, solveSys };
  tab(state.tab === "sys" ? "sys" : "one");
})();
