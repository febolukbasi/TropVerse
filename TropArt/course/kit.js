/* TropArt drawing course: the small drawing kit the lesson pictures are made with.
   Every picture is 320 x 200, the same shape as the drawing board, so a step can also lie on the board as a tracing guide.
   A lesson: { id, ch, t (title), min, why, steps: [[heading, text, layers]], wrong: [mistakes], task }.
   Layers of a step: u = under the lines (fills), g = guide lines, d = drawing lines, o = on top.
   calm: true shows a step without highlighting what is new.
   ink: true takes earlier guide lines away; drop: "u" | "g" | "d" | "o" (or several, or "all") takes earlier layers away. */
(() => {
  "use strict";
  const INK = "#232838", PAPER = "#fcfbf7", NEW = "#2f6fe4", GUIDE = "#93a9c6";
  const r1 = (v) => Math.round(v * 10) / 10;
  const pts = (s) => (typeof s === "string" ? s.trim().split(/\s+/).map((p) => p.split(",").map(Number)) : s);
  const str = (a) => a.map((p) => r1(p[0]) + " " + r1(p[1])).join(" ");
  /* a smooth curve through all points */
  const sp = (s, closed) => {
    const p = pts(s), n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    let d = "M" + str([p[0]]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      d += "C" + str([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
    }
    return d + (closed ? "Z" : "");
  };
  /* points along that same curve, k per piece */
  const walk = (s, k = 10, closed) => {
    const p = pts(s), n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]), out = [];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      const q = [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c];
      for (let j = 0; j < k; j++) { const t = j / k, m = 1 - t; out.push([0, 1].map((z) => m * m * m * q[0][z] + 3 * m * m * t * q[1][z] + 3 * m * t * t * q[2][z] + t * t * t * q[3][z])); }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  };
  const P = (d, a = "") => `<path d="${d}" ${a}/>`;
  const cv = (s, a) => P(sp(s), a);
  const bl = (s, a) => P(sp(s, true), a);
  const pl = (s, a) => P("M" + str(pts(s)), a);
  const pg = (s, a) => P("M" + str(pts(s)) + "Z", a);
  const L = (x1, y1, x2, y2, a) => P("M" + str([[x1, y1], [x2, y2]]), a);
  const E = (x, y, rx, ry, rot = 0, a = "") => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"${rot ? ` transform="rotate(${rot} ${r1(x)} ${r1(y)})"` : ""} ${a}/>`;
  const C = (x, y, r, a) => E(x, y, r, r, 0, a);
  const R = (x, y, w, h, a = "", q = 0) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${q ? ` rx="${q}"` : ""} ${a}/>`;
  const el = (x, y, rx, ry, deg, rot = 0) => { const t = (deg * Math.PI) / 180, q = (rot * Math.PI) / 180, a = rx * Math.cos(t), b = ry * Math.sin(t); return [x + a * Math.cos(q) - b * Math.sin(q), y + a * Math.sin(q) + b * Math.cos(q)]; };
  /* part of an ellipse, from angle a0 to a1 in degrees (0 = right, 90 = down) */
  const arc = (x, y, rx, ry, a0, a1, a = "", rot = 0) => { const s = el(x, y, rx, ry, a0, rot), e = el(x, y, rx, ry, a1, rot); return P(`M${str([s])}A${r1(rx)} ${r1(ry)} ${rot} ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${str([e])}`, a); };
  const T = (x, y, s, a = "") => `<text x="${x}" y="${y}" fill="currentColor" stroke="none" ${a}>${s}</text>`;
  const F = (c, op) => `fill="${c}" stroke="none"${op ? ` opacity="${op}"` : ""}`;
  const dot = (x, y, r = 3) => C(x, y, r, 'fill="currentColor" stroke="none"');
  const dash = 'stroke-dasharray="5 5"';
  const thin = 'stroke-width="1.1"';
  const arrow = (x1, y1, x2, y2, a = "") => { const t = Math.atan2(y2 - y1, x2 - x1), h = 7, q = (z) => [x2 - h * Math.cos(t + z), y2 - h * Math.sin(t + z)]; return L(x1, y1, x2, y2, a) + pl([q(0.5), [x2, y2], q(-0.5)], a.replace(dash, "")); };
  const G = (a, s) => `<g ${a}>${s}</g>`;
  let ids = 0;
  /* ids start with § and get a number of their own each time a picture is shown */
  const clip = (shape, inside) => { const id = "§c" + ++ids; return `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${inside}</g>`; };
  const grad = (tag, at, stops) => { const id = "§g" + ++ids; return { def: `<${tag} id="${id}" gradientUnits="userSpaceOnUse" ${at}>${stops.map(([o, c, q]) => `<stop offset="${o}" stop-color="${c}"${q !== undefined ? ` stop-opacity="${q}"` : ""}/>`).join("")}</${tag}>`, f: `fill="url(#${id})" stroke="none"` }; };
  const lin = (x1, y1, x2, y2, ...stops) => grad("linearGradient", `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, stops);
  const rad = (x, y, r, ...stops) => grad("radialGradient", `cx="${x}" cy="${y}" r="${r}"`, stops);
  const soft = (n, s) => { const id = "§f" + ++ids; return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="400" height="280"><feGaussianBlur stdDeviation="${n}"/></filter><g filter="url(#${id})">${s}</g>`; };
  /* parallel lines over a box; use inside clip() */
  const hatch = (x, y, w, h, deg, gap, a = thin) => {
    const t = (deg * Math.PI) / 180, cx = x + w / 2, cy = y + h / 2, r = Math.hypot(w, h) / 2, dx = Math.cos(t), dy = Math.sin(t); let d = "";
    for (let o = -r; o <= r; o += gap) d += "M" + str([[cx - dy * o - dx * r, cy + dx * o - dy * r], [cx - dy * o + dx * r, cy + dx * o + dy * r]]);
    return P(d, a);
  };
  /* a brush stroke that is thick in the middle and thin at the ends (or thick at the start with one = true) */
  const tap = (s, w = 4, one, a = 'fill="currentColor" stroke="none"') => {
    const p = walk(s, 8), n = p.length - 1, l = [], r = [];
    p.forEach((q, i) => { const b = p[Math.max(0, i - 1)], c = p[Math.min(n, i + 1)], m = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, t = i / n, k = (one ? 1 - t * 0.9 : 0.18 + 0.82 * Math.sin(Math.PI * t)) * w / 2; const nx = (-(c[1] - b[1]) / m) * k, ny = ((c[0] - b[0]) / m) * k; l.push([q[0] + nx, q[1] + ny]); r.push([q[0] - nx, q[1] - ny]); });
    return pg(l.concat(r.reverse()), a);
  };
  /* an arm, leg or other tube between two points */
  const limb = (a, b, w1, w2, at = "") => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), s = Math.sin(t), c = Math.cos(t), q = (p, w, k) => [p[0] - s * w * k, p[1] + c * w * k]; return P(`M${str([q(a, w1, 1)])}L${str([q(b, w2, 1)])}A${w2} ${w2} 0 0 0 ${str([q(b, w2, -1)])}L${str([q(a, w1, -1)])}A${w1} ${w1} 0 0 0 ${str([q(a, w1, 1)])}Z`, at); };
  /* shapes melted together into one outline: parts are functions that take their attributes */
  const fuse = (parts, fill = PAPER, w = 3.6, ink = "currentColor") => G("", parts.map((f) => f(`fill="${ink}" stroke="${ink}" stroke-width="${w}"`)).join("") + parts.map((f) => f(F(fill))).join(""));
  /* the outline around a cloud of points, for cast shadows */
  const hull = (a) => { const p = a.slice().sort((m, n) => m[0] - n[0] || m[1] - n[1]), half = (q) => { const h = []; for (const v of q) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (v[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (v[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return half(p).concat(half(p.reverse())); };
  const round = (x, y, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => el(x, y, rx, ry, (i * 360) / n));
  /* a standing person, h high, feet at y */
  const person = (x, y, h, a = 'fill="currentColor" stroke="none"', kid) => { const t = y - h, k = kid ? 1.35 : 1, q = (v) => t + h * v; return G(a, E(x, q(0.065 * k), h * 0.047 * k, h * 0.064 * k) + R(x - h * 0.02, q(0.1 * k), h * 0.04, h * 0.08) + P(`M${r1(x - h * 0.08)} ${r1(q(0.165))}Q${x} ${r1(q(0.14))} ${r1(x + h * 0.08)} ${r1(q(0.165))}Q${r1(x + h * 0.125)} ${r1(q(0.19))} ${r1(x + h * 0.105)} ${r1(q(0.28))}L${r1(x + h * 0.075)} ${r1(q(0.4))}L${r1(x + h * 0.095)} ${r1(q(0.54))}L${r1(x - h * 0.095)} ${r1(q(0.54))}L${r1(x - h * 0.075)} ${r1(q(0.4))}L${r1(x - h * 0.105)} ${r1(q(0.28))}Q${r1(x - h * 0.125)} ${r1(q(0.19))} ${r1(x - h * 0.08)} ${r1(q(0.165))}Z`) + limb([x - h * 0.048, q(0.53)], [x - h * 0.055, q(0.965)], h * 0.047, h * 0.024) + limb([x + h * 0.048, q(0.53)], [x + h * 0.06, q(0.965)], h * 0.047, h * 0.024) + E(x - h * 0.065, q(0.985), h * 0.042, h * 0.016) + E(x + h * 0.072, q(0.985), h * 0.042, h * 0.016) + limb([x - h * 0.105, q(0.2)], [x - h * 0.135, q(0.5)], h * 0.028, h * 0.018) + limb([x + h * 0.105, q(0.2)], [x + h * 0.135, q(0.5)], h * 0.028, h * 0.018)); };
  /* a camera: gives the place on paper of a point in space (metres). Lines that go away really meet where they should. */
  const cam = ({ x = 160, y = 80, f = 160, eye = 1.6, turn = 0, back = 0, side = 0 }) => (X, Y, Z) => {
    const t = (turn * Math.PI) / 180, a = X * Math.cos(t) - Z * Math.sin(t) + side, b = X * Math.sin(t) + Z * Math.cos(t) + back;
    return [x + (f * a) / b, y - (f * (Y - eye)) / b];
  };
  /* the same "random" numbers every time */
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

  const lessons = [];
  const NAMES = { u: "u", g: "g", d: "d", o: "o" };
  /* the picture of step k (all = finished look, nothing highlighted) */
  let shown = 0;
  function picture(l, k, { all = false, trace = false } = {}) {
    let on = [];
    for (let i = 0; i <= k; i++) {
      const s = l.steps[i][2], cut = (s.drop === "all" ? "ugdo" : s.drop || "") + (s.ink ? "g" : "");
      on = on.filter((x) => !cut.includes(x.n));
      for (const n of Object.keys(NAMES)) if (s[n]) on.push({ n, i, s: typeof s[n] === "function" ? (s[n] = s[n]()) : s[n] });
    }
    const calm = l.steps[k][2].calm || (k === l.steps.length - 1 && !!l.steps[k][2].u); // a coloured last step shows the finished drawing
    const out = Object.keys(NAMES).map((n) => on.filter((x) => x.n === n).map((x) => {
      const fresh = !all && !calm && x.i === k;
      if (n === "u") return `<g color="${INK}">${x.s}</g>`;
      return `<g color="${n === "g" ? GUIDE : n === "o" ? INK : fresh ? NEW : INK}"${n === "g" ? ' stroke-width="1.2"' : ""}>${x.s}</g>`;
    }).join("")).join("");
    return `<svg class="cs-pic" viewBox="0 0 320 200" ${trace ? "" : `role="img" aria-label="${l.t}, step ${k + 1}" `}fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="Outfit, system-ui, sans-serif" font-size="10" font-weight="600">${trace ? "" : `<rect width="320" height="200" fill="${PAPER}" stroke="none"/>`}${out}</svg>`.replace(/§/g, "cs" + ++shown + "-");
  }
  window.TropCourse = { lessons, picture, chapters: [], K: { INK, PAPER, NEW, GUIDE, r1, pts, str, sp, walk, P, cv, bl, pl, pg, L, E, C, R, el, arc, T, F, dot, dash, thin, arrow, G, clip, lin, rad, soft, hatch, tap, fuse, limb, hull, round, person, cam, rng } };
})();
