/* TropGraph — Plot functions and graphs. Data stays in this browser (localStorage "tropgraph.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgraph.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const COLORS = ["#7aa7ff", "#ff7eb6", "#6fdc9c", "#ffc35c"];
  let state = TV.load(KEY, null) || {};
  state = { fns: ["x^2 - 3", "sin(x)", "", ""], view: { cx: 0, cy: 0, scale: 50 }, ...state };
  const save = () => TV.save(KEY, state);

  /* parser → AST → function of x (no eval) */
  function compile(src) {
    const s = src.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/,/g, ".").replace(/\s+/g, "");
    let i = 0;
    const peek = () => s[i];
    const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sign: Math.sign };
    function expr() { let a = term(); while (peek() === "+" || peek() === "-") { const op = s[i++]; const b = term(); const l = a; a = op === "+" ? (x) => l(x) + b(x) : (x) => l(x) - b(x); } return a; }
    function startsFactor() { const c = peek(); return c && /[0-9.a-z(]/i.test(c); }
    function term() { let a = factor(); for (;;) { if (peek() === "*" || peek() === "/") { const op = s[i++]; const b = factor(); const l = a; a = op === "*" ? (x) => l(x) * b(x) : (x) => l(x) / b(x); } else if (startsFactor()) { const b = factor(); const l = a; a = (x) => l(x) * b(x); } else return a; } }
    function factor() { if (peek() === "-") { i++; const f = factor(); return (x) => -f(x); } if (peek() === "+") { i++; return factor(); } const b = atom(); if (peek() === "^") { i++; const e = factor(); return (x) => Math.pow(b(x), e(x)); } return b; }
    function atom() {
      const c = peek();
      if (c === undefined) throw new Error("Unfinished");
      if (c === "(") { i++; const e = expr(); if (s[i++] !== ")") throw new Error("Missing )"); return e; }
      if (/[0-9.]/.test(c)) { let j = i; while (/[0-9.]/.test(s[j] || "")) j++; const v = parseFloat(s.slice(i, j)); if (isNaN(v)) throw new Error("Bad number"); i = j; return () => v; }
      if (/[a-z]/i.test(c)) {
        let j = i; while (/[a-z]/i.test(s[j] || "")) j++;
        let w = s.slice(i, j).toLowerCase();
        // split things like "xsin" or "pix" into known pieces
        const known = ["asin", "acos", "atan", "sinh", "cosh", "tanh", "sqrt", "floor", "ceil", "round", "sign", "sin", "cos", "tan", "abs", "exp", "log", "ln", "pi", "e", "x"];
        const k = known.find((n) => w.startsWith(n));
        if (!k) throw new Error(`Unknown: ${w}`);
        i += k.length;
        if (k === "x") return (x) => x;
        if (k === "pi") return () => Math.PI;
        if (k === "e") return () => Math.E;
        const f = F[k];
        let arg;
        if (peek() === "(") { i++; arg = expr(); if (s[i++] !== ")") throw new Error("Missing )"); } else arg = factor();
        return (x) => f(arg(x));
      }
      throw new Error(`Unexpected “${c}”`);
    }
    const f = expr();
    if (i < s.length) throw new Error(`Unexpected “${s[i]}”`);
    return f;
  }
  let compiled = [];
  function rebuild() {
    compiled = state.fns.map((src, k) => {
      const el = $("f" + k);
      if (!src.trim()) { if (el) el.classList.remove("bad"); return null; }
      try { const f = compile(src); f(1); if (el) { el.classList.remove("bad"); el.title = ""; } return f; }
      catch (err) { if (el) { el.classList.add("bad"); el.title = err.message; } return null; }
    });
  }
  $("fns").innerHTML = `<div class="tv-card__head" style="margin:0 0 10px"><h2>Functions</h2></div>` + state.fns.map((f, k) => `<label class="fn"><i style="background:${COLORS[k]}"></i><span>y =</span><input class="tv-input" id="f${k}" value="${esc(f)}" spellcheck="false" autocomplete="off" aria-label="Function ${k + 1}"></label>`).join("");
  $("fns").addEventListener("input", (e) => { const k = +e.target.id.slice(1); state.fns[k] = e.target.value; save(); rebuild(); draw(); table(); });
  const EX = ["x^2", "x^3 - 3x", "1/x", "sqrt(x)", "2^x", "ln(x)", "sin(x)", "abs(x) - 2", "(x-1)(x+2)", "3sin(2x)"];
  $("examples").innerHTML = EX.map((x) => `<button class="tv-chip" type="button" data-ex="${esc(x)}">${esc(x)}</button>`).join("");
  $("examples").addEventListener("click", (e) => { const b = e.target.closest("[data-ex]"); if (!b) return; let k = state.fns.findIndex((f) => !f.trim()); if (k < 0) k = 3; state.fns[k] = b.dataset.ex; $("f" + k).value = b.dataset.ex; save(); rebuild(); draw(); table(); });

  /* drawing */
  const cv = $("cv"), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, mouse = null;
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function resize() { dpr = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; draw(); }
  const V = () => state.view;
  const toX = (x) => W / 2 + (x - V().cx) * V().scale, toY = (y) => H / 2 - (y - V().cy) * V().scale;
  const fromX = (px) => V().cx + (px - W / 2) / V().scale, fromY = (py) => V().cy - (py - H / 2) / V().scale;
  function niceStep(scale) { const raw = 80 / scale; const p = Math.pow(10, Math.floor(Math.log10(raw))); const n = raw / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; }
  const fmt = (v) => (Math.abs(v) < 1e-10 ? "0" : Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3 ? v.toExponential(1) : +v.toPrecision(6) + "");
  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const step = niceStep(V().scale);
    const x0 = fromX(0), x1 = fromX(W), y0 = fromY(H), y1 = fromY(0);
    ctx.lineWidth = 1; ctx.strokeStyle = css("--tv-line"); ctx.fillStyle = css("--tv-text-3"); ctx.font = "11px sans-serif";
    ctx.beginPath();
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { const px = Math.round(toX(x)) + 0.5; ctx.moveTo(px, 0); ctx.lineTo(px, H); }
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const py = Math.round(toY(y)) + 0.5; ctx.moveTo(0, py); ctx.lineTo(W, py); }
    ctx.stroke();
    ctx.strokeStyle = css("--tv-text-2"); ctx.lineWidth = 1.5; ctx.beginPath();
    const ax = toX(0), ay = toY(0);
    ctx.moveTo(0, ay); ctx.lineTo(W, ay); ctx.moveTo(ax, 0); ctx.lineTo(ax, H); ctx.stroke();
    const lx = Math.min(Math.max(ax + 4, 4), W - 30), ly = Math.min(Math.max(ay + 14, 14), H - 4);
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) if (Math.abs(x) > step / 2) ctx.fillText(fmt(x), toX(x) + 3, ly);
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) if (Math.abs(y) > step / 2) ctx.fillText(fmt(y), lx, toY(y) - 3);
    compiled.forEach((f, k) => {
      if (!f) return;
      ctx.strokeStyle = COLORS[k]; ctx.lineWidth = 2.4; ctx.beginPath();
      let pen = false, prevY = null;
      for (let px = 0; px <= W; px += 1) {
        const y = f(fromX(px));
        if (!isFinite(y)) { pen = false; prevY = null; continue; }
        const py = toY(y);
        if (prevY !== null && Math.abs(py - prevY) > H * 2) pen = false; // asymptote jump
        if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py);
        prevY = py;
      }
      ctx.stroke();
    });
    if (mouse) {
      const x = fromX(mouse.x);
      ctx.strokeStyle = css("--tv-text-3"); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mouse.x, 0); ctx.lineTo(mouse.x, H); ctx.stroke(); ctx.setLineDash([]);
      const parts = [`x = ${fmt(x)}`];
      compiled.forEach((f, k) => { if (!f) return; const y = f(x); if (isFinite(y)) { ctx.fillStyle = COLORS[k]; ctx.beginPath(); ctx.arc(mouse.x, toY(y), 4, 0, Math.PI * 2); ctx.fill(); parts.push(`<span style="color:${COLORS[k]}">y${k + 1} = ${fmt(y)}</span>`); } });
      $("readout").innerHTML = parts.join("<br>");
    }
  }
  let drag = null, pinch = null;
  const pts = new Map();
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); if (pts.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: V().cx, cy: V().cy }; else { drag = null; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: V().scale }; } });
  cv.addEventListener("pointermove", (e) => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; V().scale = Math.max(2, Math.min(5000, pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)); draw(); return; }
    if (drag) { V().cx = drag.cx - (e.offsetX - drag.x) / V().scale; V().cy = drag.cy + (e.offsetY - drag.y) / V().scale; }
    mouse = { x: e.offsetX, y: e.offsetY };
    draw();
  });
  const end = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; drag = null; save(); };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("pointerleave", () => { mouse = null; draw(); $("readout").textContent = "Hover over the graph"; });
  function zoom(f, px = W / 2, py = H / 2) { const x = fromX(px), y = fromY(py); V().scale = Math.max(2, Math.min(5000, V().scale * f)); V().cx = x - (px - W / 2) / V().scale; V().cy = y + (py - H / 2) / V().scale; save(); draw(); }
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
  $("zin").addEventListener("click", () => zoom(1.4)); $("zout").addEventListener("click", () => zoom(1 / 1.4));
  $("zreset").addEventListener("click", () => { state.view = { cx: 0, cy: 0, scale: 50 }; save(); draw(); });
  function table() {
    const t0 = parseFloat($("t0").value) || 0, st = parseFloat($("tstep").value) || 1;
    const active = compiled.map((f, k) => (f ? k : -1)).filter((k) => k >= 0);
    $("thead").innerHTML = `<tr><th>x</th>${active.map((k) => `<th style="color:${COLORS[k]}">y${k + 1}</th>`).join("")}</tr>`;
    $("tbody").innerHTML = Array.from({ length: 11 }, (_, i) => t0 + i * st).map((x) => `<tr><td>${fmt(x)}</td>${active.map((k) => { const y = compiled[k](x); return `<td>${isFinite(y) ? fmt(y) : "—"}</td>`; }).join("")}</tr>`).join("");
  }
  ["t0", "tstep"].forEach((id) => $(id).addEventListener("input", table));
  window.addEventListener("resize", resize);
  window.TropGraph = { compile };
  rebuild(); requestAnimationFrame(resize); table();
})();
