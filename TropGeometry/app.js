/* TropGeometry — Area, volume and angles. Data stays in this browser (localStorage "tropgeometry.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgeometry.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const PI = Math.PI;
  const S = {
    square: { n: "Square", f: [["a", "Side"]], c: ({ a }) => [["Area", a * a, "a²", 2], ["Perimeter", 4 * a, "4a", 1], ["Diagonal", a * Math.SQRT2, "a√2", 1]], pic: `<rect x="50" y="30" width="100" height="100" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><text x="100" y="148" text-anchor="middle" fill="var(--tv-text-2)">a</text>` },
    rect: { n: "Rectangle", f: [["l", "Length"], ["w", "Width"]], c: ({ l, w }) => [["Area", l * w, "l × w", 2], ["Perimeter", 2 * (l + w), "2(l + w)", 1], ["Diagonal", Math.hypot(l, w), "√(l² + w²)", 1]], pic: `<rect x="25" y="40" width="150" height="85" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><text x="100" y="145" text-anchor="middle" fill="var(--tv-text-2)">l</text><text x="185" y="88" fill="var(--tv-text-2)">w</text>` },
    tri: { n: "Triangle", f: [["a", "Side a"], ["b", "Side b"], ["c", "Side c"]], c: ({ a, b, c }) => { if (a + b <= c || a + c <= b || b + c <= a) throw new Error("These sides can't make a triangle (each side must be shorter than the other two together)."); const s = (a + b + c) / 2; const A = Math.sqrt(s * (s - a) * (s - b) * (s - c)); return [["Area (Heron)", A, "√(s(s−a)(s−b)(s−c)), s = half the perimeter", 2], ["Perimeter", a + b + c, "a + b + c", 1], ["Height on a", (2 * A) / a, "2 × area / a", 1]]; }, pic: `<polygon points="30,135 170,135 80,25" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><text x="100" y="152" fill="var(--tv-text-2)">a</text><text x="135" y="75" fill="var(--tv-text-2)">b</text><text x="40" y="75" fill="var(--tv-text-2)">c</text>` },
    trih: { n: "Triangle (base × height)", f: [["b", "Base"], ["h", "Height"]], c: ({ b, h }) => [["Area", (b * h) / 2, "½ × base × height", 2]], pic: `<polygon points="30,135 170,135 80,25" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><line x1="80" y1="25" x2="80" y2="135" stroke="var(--tv-text-2)" stroke-dasharray="4 4"/><text x="86" y="90" fill="var(--tv-text-2)">h</text><text x="100" y="152" fill="var(--tv-text-2)">base</text>` },
    circle: { n: "Circle", f: [["r", "Radius"]], c: ({ r }) => [["Area", PI * r * r, "π r²", 2], ["Circumference", 2 * PI * r, "2 π r", 1], ["Diameter", 2 * r, "2r", 1]], pic: `<circle cx="100" cy="80" r="60" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><line x1="100" y1="80" x2="160" y2="80" stroke="var(--tv-text-2)" stroke-width="2"/><text x="125" y="74" fill="var(--tv-text-2)">r</text>` },
    trap: { n: "Trapezium", f: [["a", "Top side"], ["b", "Bottom side"], ["h", "Height"]], c: ({ a, b, h }) => [["Area", ((a + b) / 2) * h, "½ (a + b) × h", 2]], pic: `<polygon points="60,35 140,35 180,130 20,130" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><text x="100" y="28" text-anchor="middle" fill="var(--tv-text-2)">a</text><text x="100" y="150" text-anchor="middle" fill="var(--tv-text-2)">b</text>` },
    para: { n: "Parallelogram", f: [["b", "Base"], ["h", "Height"], ["s", "Slanted side"]], c: ({ b, h, s }) => [["Area", b * h, "base × height", 2], ["Perimeter", 2 * (b + s), "2(base + side)", 1]], pic: `<polygon points="55,35 185,35 145,130 15,130" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/>` },
    ellipse: { n: "Ellipse", f: [["a", "Long radius"], ["b", "Short radius"]], c: ({ a, b }) => [["Area", PI * a * b, "π a b", 2], ["Perimeter (approx.)", PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))), "Ramanujan's formula", 1]], pic: `<ellipse cx="100" cy="80" rx="85" ry="50" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/>` },
    poly: { n: "Regular polygon", f: [["n", "Number of sides"], ["a", "Side length"]], c: ({ n, a }) => { n = Math.round(n); if (n < 3) throw new Error("A polygon needs at least 3 sides"); return [["Area", (n * a * a) / (4 * Math.tan(PI / n)), "n a² / (4 tan(π/n))", 2], ["Perimeter", n * a, "n × a", 1], ["Each inside angle", ((n - 2) * 180) / n, "(n − 2) × 180° / n", "°"]]; }, pic: `<polygon points="100,20 157,61 135,128 65,128 43,61" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/>` },
    cube: { n: "Cube", f: [["a", "Side"]], c: ({ a }) => [["Volume", a ** 3, "a³", 3], ["Surface area", 6 * a * a, "6a²", 2], ["Space diagonal", a * Math.sqrt(3), "a√3", 1]], pic: `<polygon points="50,55 120,55 120,125 50,125" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><polygon points="50,55 80,30 150,30 120,55" fill="none" stroke="var(--tv-accent)" stroke-width="3"/><polygon points="120,55 150,30 150,100 120,125" fill="none" stroke="var(--tv-accent)" stroke-width="3"/>` },
    box: { n: "Box (cuboid)", f: [["l", "Length"], ["w", "Width"], ["h", "Height"]], c: ({ l, w, h }) => [["Volume", l * w * h, "l × w × h", 3], ["Surface area", 2 * (l * w + l * h + w * h), "2(lw + lh + wh)", 2], ["Litres (if cm)", (l * w * h) / 1000, "cm³ ÷ 1000", "L"]], pic: `<polygon points="30,60 130,60 130,125 30,125" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><polygon points="30,60 65,35 165,35 130,60" fill="none" stroke="var(--tv-accent)" stroke-width="3"/><polygon points="130,60 165,35 165,100 130,125" fill="none" stroke="var(--tv-accent)" stroke-width="3"/>` },
    cyl: { n: "Cylinder", f: [["r", "Radius"], ["h", "Height"]], c: ({ r, h }) => [["Volume", PI * r * r * h, "π r² h", 3], ["Surface area", 2 * PI * r * (r + h), "2π r (r + h)", 2], ["Litres (if cm)", (PI * r * r * h) / 1000, "cm³ ÷ 1000", "L"]], pic: `<ellipse cx="100" cy="35" rx="55" ry="15" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><path d="M45 35 V125 A55 15 0 0 0 155 125 V35" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/>` },
    sphere: { n: "Sphere", f: [["r", "Radius"]], c: ({ r }) => [["Volume", (4 / 3) * PI * r ** 3, "⁴⁄₃ π r³", 3], ["Surface area", 4 * PI * r * r, "4 π r²", 2]], pic: `<circle cx="100" cy="80" r="60" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><ellipse cx="100" cy="80" rx="60" ry="16" fill="none" stroke="var(--tv-accent)" stroke-dasharray="5 5"/>` },
    cone: { n: "Cone", f: [["r", "Radius"], ["h", "Height"]], c: ({ r, h }) => { const s = Math.hypot(r, h); return [["Volume", (PI * r * r * h) / 3, "⅓ π r² h", 3], ["Surface area", PI * r * (r + s), "π r (r + s), s = slant", 2], ["Slant height", s, "√(r² + h²)", 1]]; }, pic: `<path d="M100 20 L45 125 A55 15 0 0 0 155 125 Z" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/>` },
    pyr: { n: "Square pyramid", f: [["a", "Base side"], ["h", "Height"]], c: ({ a, h }) => { const sl = Math.hypot(a / 2, h); return [["Volume", (a * a * h) / 3, "⅓ a² h", 3], ["Surface area", a * a + 2 * a * sl, "a² + 2a × slant", 2]]; }, pic: `<polygon points="100,20 40,120 120,135" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><polygon points="100,20 120,135 165,115" fill="none" stroke="var(--tv-accent)" stroke-width="3"/>` },
    pyth: { n: "Pythagoras", f: [["a", "Side a (or empty)"], ["b", "Side b (or empty)"], ["c", "Long side c (or empty)"]], opt: true, c: ({ a, b, c }) => { const have = [a, b, c].filter((v) => v > 0).length; if (have !== 2) throw new Error("Fill in exactly two of the three sides."); if (!c) return [["c (long side)", Math.hypot(a, b), "c = √(a² + b²)", 1]]; if (c <= (a || b)) throw new Error("The long side c must be the longest."); return [[a ? "b" : "a", Math.sqrt(c * c - (a || b) ** 2), `${a ? "b" : "a"} = √(c² − ${a ? "a" : "b"}²)`, 1]]; }, pic: `<polygon points="40,130 160,130 40,40" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><rect x="40" y="118" width="12" height="12" fill="none" stroke="var(--tv-accent)"/><text x="25" y="90" fill="var(--tv-text-2)">a</text><text x="95" y="148" fill="var(--tv-text-2)">b</text><text x="105" y="78" fill="var(--tv-text-2)">c</text>` },
    angles: { n: "Triangle angles", f: [["a", "Side a"], ["b", "Side b"], ["c", "Side c"]], c: ({ a, b, c }) => { if (a + b <= c || a + c <= b || b + c <= a) throw new Error("These sides can't make a triangle."); const A = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / PI, B = (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / PI; const C = 180 - A - B; const kind = Math.max(A, B, C) > 90.0001 ? "obtuse" : Math.abs(Math.max(A, B, C) - 90) < 0.0001 ? "right-angled" : "acute"; return [["Angle A (opposite a)", A, "cosine rule", "°"], ["Angle B (opposite b)", B, "cosine rule", "°"], ["Angle C (opposite c)", C, "180° − A − B", "°"], [`It's ${kind}`, null, a === b && b === c ? "equilateral" : a === b || b === c || a === c ? "isosceles" : "scalene", ""]]; }, pic: `<polygon points="30,135 170,135 80,25" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="3"/><text x="100" y="152" fill="var(--tv-text-2)">a</text><text x="135" y="75" fill="var(--tv-text-2)">b</text><text x="40" y="75" fill="var(--tv-text-2)">c</text>` },
  };
  let state = TV.load(KEY, null) || {};
  state = { shape: "rect", unit: "cm", vals: {}, ...state };
  if (!S[state.shape]) state.shape = "rect";
  const save = () => TV.save(KEY, state);
  $("shapes").innerHTML = Object.entries(S).map(([k, s]) => `<button type="button" class="tv-chip" data-s="${k}">${s.n}</button>`).join("");
  function fields() {
    const sh = S[state.shape];
    $("title").textContent = sh.n;
    $("shapes").querySelectorAll("[data-s]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === state.shape));
    const v = state.vals[state.shape] || {};
    $("fields").innerHTML = sh.f.map(([k, l]) => `<label class="tv-field"><span class="tv-label">${l} <b>${k}</b></span><input class="tv-input" data-k="${k}" inputmode="decimal" value="${v[k] ?? (sh.opt ? "" : k === "n" ? 6 : 5)}"></label>`).join("");
    $("pic").innerHTML = sh.pic;
    calc();
  }
  const fmt = (x) => (+x.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
  function calc() {
    const sh = S[state.shape], u = state.unit;
    const v = {};
    $("fields").querySelectorAll("[data-k]").forEach((i) => { const x = parseFloat(i.value.replace(",", ".")); v[i.dataset.k] = isFinite(x) && x > 0 ? x : 0; });
    state.vals[state.shape] = Object.fromEntries([...$("fields").querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value]));
    save();
    if (!sh.opt && Object.values(v).some((x) => !x)) { $("out").innerHTML = `<p class="tv-muted">Fill in all sizes (bigger than 0).</p>`; return; }
    try {
      $("out").innerHTML = sh.c(v).map(([name, val, formula, pow]) => `<div><span>${name}</span>${val === null ? "" : `<b>${fmt(val)} ${pow === "°" ? "°" : pow === "L" ? "L" : u + (pow === 2 ? "²" : pow === 3 ? "³" : "")}</b>`}<code>${formula}</code></div>`).join("");
    } catch (e) { $("out").innerHTML = `<p style="color:var(--tv-danger)">${esc(e.message)}</p>`; }
  }
  $("shapes").addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) { state.shape = b.dataset.s; save(); fields(); } });
  $("fields").addEventListener("input", calc);
  $("unit").value = state.unit;
  $("unit").addEventListener("change", () => { state.unit = $("unit").value; save(); calc(); });
  window.TropGeometry = { S };
  fields();
})();
