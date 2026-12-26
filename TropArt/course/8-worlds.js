/* Chapter 9: environments and backgrounds */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { sp, walk, P, cv, bl, pl, pg, L, E, C, R, T, F, dot, dash, thin, G, clip, lin, rad, soft, hatch, tap, rng, cam, person, PAPER, INK } = K;
  chapters.push({ id: 9, em: "🏞️", t: "Environments and backgrounds", d: "Build places: mountains, skies, water, rooms and city streets." });
  const ln = (a, b, t) => L(a[0], a[1], b[0], b[1], t);

  /* ---- 30. layers ---- */
  const ridge = (seed, y, amp, n, jag = 0.35) => { const r = rng(seed), p = []; for (let i = 0; i <= n; i++) p.push([-10 + (340 * i) / n, y - amp * (0.25 + 0.75 * r()) * (i % 2 ? 1 : 0.35)]); const out = []; p.forEach((q, i) => { out.push(q); if (p[i + 1]) for (let k = 1; k < 4; k++) out.push([q[0] + ((p[i + 1][0] - q[0]) * k) / 4, q[1] + ((p[i + 1][1] - q[1]) * k) / 4 + (r() - 0.5) * amp * jag * 0.5]); }); return out; };
  const r1p = ridge(14, 84, 44, 7), r2p = ridge(29, 112, 50, 6), r3p = ridge(8, 140, 40, 5, 0.25);
  const shut = (p) => p.concat([[330, 200], [-10, 200]]);
  const pine = (x, y, h, c) => { const s = [], n = 5; for (let i = 1; i <= n; i++) { const yy = y - h + (h * 0.9 * i) / n, w = h * 0.05 * i + h * 0.03; s.push([x + w, yy], [x + w * 0.5, yy - h * 0.02]); } const m = s.slice().reverse().map(([a, b]) => [2 * x - a, b]); return pg([[x, y - h], ...s, [x + h * 0.03, y], [x - h * 0.03, y], ...m], c); };
  K.pine = pine; K.ridge = ridge;
  const pinesMid = [[22, 150, 26], [36, 148, 34], [52, 151, 24], [250, 148, 30], [264, 146, 38], [280, 149, 28], [296, 147, 36], [312, 150, 26]];
  const fgP = "-10,176 30,168 80,172 130,182 190,184 250,176 330,166 330,210 -10,210";
  const fgT = [[18, 182, 104], [48, 184, 72], [300, 184, 100], [270, 189, 68]];
  const skyM = lin(0, 0, 0, 120, [0, "#9cc9dd"], [1, "#fdf0d5"]);
  const mist = (y, o) => soft(6, E(160, y, 210, 7, 0, F("#fdf3e0", o)));
  const hiker = (c) => person(170, 186, 30, c) + pg("167,160 161.5,161 161.5,171 167,172", c || 'fill="currentColor" stroke="none"') + L(174.5, 170, 178, 187, 'stroke-width="1"');
  lessons.push({
    id: "layers", ch: 9, t: "Mountains in layers: instant depth", min: 12,
    why: "This is the easiest way to draw a huge landscape. Air is not completely clear, so things far away get paler and bluer and lose detail. Stack a few layers from pale to dark and you can almost feel the distance.",
    steps: [
      ["Sky first, light at the bottom", "Fill the sky from blue at the top to pale cream near the horizon. The sky is nearly always lighter low down.", { u: skyM.def + R(0, 0, 320, 200, skyM.f) }],
      ["The farthest mountains", "Draw one jagged line and fill everything below it with a pale colour, only a bit darker than the sky. No details at all.", { u: pg(shut(r1p), F("#a9c5d2")) + mist(108, 0.75) }],
      ["The next layer", "Draw a second line lower down, with different peaks. Make it a step darker. Add soft mist at its foot: that separates the layers.", { u: pg(shut(r2p), F("#7ba0b0")) + mist(136, 0.6) }],
      ["The middle ground", "This layer is darker again, and now the first shapes appear: little trees along the edge. Still no single branches.", { u: pg(shut(r3p), F("#4c7681")) + pinesMid.map((a) => pine(...a, F("#4c7681"))).join("") + mist(164, 0.45) }],
      ["The foreground", "The ground close to you is the darkest and has the most detail. Large trees at both sides frame the view and make the mountains look enormous.", { u: bl(fgP, F("#1f3d45")) + fgT.map((a) => pine(...a, F("#1f3d45"))).join("") }],
      ["A tiny person for scale", "One small figure tells you how big everything is. Add a few birds and a pale sun. Now you have foreground, middle ground and background: the recipe for almost every landscape.", { u: C(206, 44, 11, F("#fffaf0")) + soft(8, C(206, 44, 20, F("#fff6df", 0.7))) + hiker(F("#d9552f")) + ["96,46 101,42 105,46 109,42 114,46", "118,56 122,53 125,56 128,53 132,56", "84,60 87,58 90,60 93,58 96,60"].map((s) => cv(s, 'stroke="#4c7681" stroke-width="1.3"')).join("") }]
    ],
    wrong: ["Making the far mountains dark and detailed. They jump forward and the depth is gone.", "Three layers with the same outline. Vary the height and the place of the peaks."],
    task: "Paint a second version at night, with deep blues, or in autumn, with orange in front and purple in the distance."
  });

  /* ---- 31. clouds, water, rocks ---- */
  const cl = [[108, 62, 26], [138, 44, 32], [174, 52, 27], [204, 66, 20], [82, 74, 16]];
  const cloudP = "62,84 66,70 78,64 88,46 104,38 116,20 138,12 160,22 168,28 188,28 200,44 216,50 226,64 224,80 206,86 150,87 90,87";
  const cloudD = (c, s1, s2) => bl(cloudP, F(c)) + clip(bl(cloudP), bl("60,92 70,76 92,80 104,66 128,72 146,56 166,70 190,64 204,78 228,70 230,96", F(s1)) + bl("60,96 84,84 120,86 160,80 204,86 232,82 230,100", F(s2)));
  const rk = [{ o: "20,164 30,132 50,116 78,120 98,140 108,166", t: "30,132 50,116 78,120 66,134 44,140", s: "66,134 78,120 98,140 108,166 72,166" }, { o: "218,172 226,146 246,130 272,132 292,150 300,174", t: "226,146 246,130 272,132 262,148 240,152", s: "262,148 272,132 292,150 300,174 260,174" }, { o: "112,170 120,154 136,150 152,158 158,171", t: "120,154 136,150 152,158 138,162", s: "138,162 152,158 158,171 136,171" }];
  const rocks = (c) => rk.map((k) => pg(k.o, c ? F("#8d8a86") : `fill="${PAPER}"`) + pg(k.t, c ? F("#cfcac0") : "") + pg(k.s, c ? F("#5b5a63") : "") + (c ? "" : "")).join("");
  const crack = [["44,140 48,152 42,164"], ["240,152 236,162 242,172"], ["84,136 86,148"], ["276,146 280,158"]].map(([s]) => pl(s, thin)).join("");
  const rip = (seed, c, n = 40, op = 0.8) => { const r = rng(seed); let d = ""; for (let i = 0; i < n; i++) { const t = r(), y = 118 + t * t * 80, w = 8 + t * 46, x = -10 + r() * 330; d += tap([[x, y], [x + w * 0.3, y - 0.8 - t], [x + w * 0.6, y + 0.8 + t], [x + w, y]], 1 + t * 1.8, false, F(c, op)); } return d; };
  const skyW = lin(0, 0, 0, 112, [0, "#5ea9d8"], [1, "#d8eef4"]), lakeW = lin(0, 112, 0, 200, [0, "#bfe0e8"], [0.35, "#5f9fbd"], [1, "#25586f"]);
  const refl = rk.map((k) => { const p = K.pts(k.o), y0 = p[0][1]; return pg(p.map(([x, y]) => [x + (x % 3) - 1, y0 + 3 + (y0 - y) * 0.75]), F("#3a4d5a", 0.55)); }).join("");
  const foam = rk.map((k) => { const p = K.pts(k.o), a = p[0], b = p[p.length - 1]; return tap([[a[0] - 7, a[1] + 1], [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 4], [b[0] + 7, b[1] + 1]], 3.4, false, F("#f4fbfb")); }).join("");
  const far = "-10,112 -10,100 30,94 70,100 120,92 170,99 220,90 270,98 330,92 330,112";
  lessons.push({
    id: "nature", ch: 9, t: "Clouds, water and rocks", min: 15,
    why: "These three turn up in nearly every landscape. Each one has a simple trick: clouds are balls with a flat bottom, rocks are broken boxes, and water is a mirror with level lines on top.",
    steps: [
      ["Clouds: balls on a flat base", "Draw a few circles of different sizes next to each other and one flat line below them. The biggest is never exactly in the middle.", { g: cl.map((c) => C(...c)).join("") + L(56, 86, 232, 86) }],
      ["Give the cloud a bumpy edge", "Follow the circles with small and large bumps on top and keep the bottom flat. Then shade the underside: a cloud is a solid form with light on top.", { ink: true, u: skyW.def + R(0, 0, 320, 112, skyW.f) + cloudD("#ffffff", "#dfe8f0", "#b9cbdb") + bl("250,40 262,32 278,34 290,28 306,36 312,44 280,47", F("#fff", 0.85)) }],
      ["Rocks: boxes with broken corners", "Use straight lines and sharp angles only. Find a top, a front and a side for each rock, like on a box. Vary the sizes: big, medium, small.", { u: pg(far, F("#7fa79c")), d: rocks() + crack }],
      ["Three tones on the rocks", "Light top, middle front, dark side. Add a few cracks near the edges. Leave the big planes empty.", { drop: "d", calm: true, u: R(0, 112, 320, 88, F("#fcfbf7")) + rocks(1), d: crack }],
      ["Water repeats what is above it", "Fill it with sky colour, light far away and darker close by. Under each rock, draw its reflection straight down, a bit darker and less sharp than the rock.", { drop: "ud", calm: true, u: skyW.def + lakeW.def + R(0, 0, 320, 112, skyW.f) + cloudD("#ffffff", "#dfe8f0", "#b9cbdb") + bl("250,40 262,32 278,34 290,28 306,36 312,44 280,47", F("#fff", 0.85)) + pg(far, F("#7fa79c")) + R(0, 112, 320, 88, lakeW.f) + soft(2, E(146, 128, 66, 9, 0, F("#fff", 0.5)) + pg("-10,112 330,112 330,118 -10,120", F("#5f8a86", 0.6))) + soft(0.8, refl) + rocks(1), d: crack }],
      ["Level ripples break the mirror", "Add flat strokes: thin and close together far away, longer and wider apart near you. Let them cut through the reflections. A bright line where rock meets water makes it wet.", { u: rip(5, "#e8f6f8", 34, 0.75) + rip(9, "#1f4a61", 26, 0.4) + rocks(1) + foam }]
    ],
    wrong: ["Clouds like cotton balls in a row. Vary the size and overlap them.", "Curved or slanted ripples on a calm lake. Water lies flat, so the lines are level."],
    task: "Draw a small beach or lake with one large cloud and three rocks of different sizes."
  });

  /* ---- 32. room ---- */
  const c1 = cam({ x: 160, y: 92, f: 150, eye: 1.5 });
  const W = 2, Hh = 2.6, B = 4.4, N = 1.9;
  const quad = (a, at) => pg(a.map((q) => c1(...q)), at);
  const back = [[-W, 0, B], [W, 0, B], [W, Hh, B], [-W, Hh, B]];
  const boxR = (x0, x1, y0, y1, z0, z1, f) => { let s = ""; if (x0 > 0) s += quad([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], f(2)); if (x1 < 0) s += quad([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], f(2)); if (y1 < 1.5) s += quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], f(0)); return s + quad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], f(1)); };
  const nof = () => `fill="${PAPER}"`, tone = (a) => (i) => `fill="${a[i]}" stroke-width="1.4"`;
  const corners = [[-W, 0], [W, 0], [W, Hh], [-W, Hh]].map(([x, y]) => ln(c1(x, y, B), c1(x, y, 1.0))).join("");
  const winQ = (at) => quad([[-0.75, 1, B], [0.75, 1, B], [0.75, 2.15, B], [-0.75, 2.15, B]], at) + ln(c1(0, 1, B), c1(0, 2.15, B)) + ln(c1(-0.75, 1.6, B), c1(0.75, 1.6, B));
  const doorQ = (at) => quad([[-W, 0, 2.6], [-W, 0, 3.4], [-W, 2.05, 3.4], [-W, 2.05, 2.6]], at);
  const picQ = (at, a2) => quad([[W, 1.45, 2.7], [W, 1.45, 3.7], [W, 2.1, 3.7], [W, 2.1, 2.7]], at) + quad([[W, 1.55, 2.82], [W, 1.55, 3.58], [W, 2, 3.58], [W, 2, 2.82]], a2 || thin);
  const bed = (f, m, pw) => boxR(0.75, W, 0, 0.32, 2.5, B, f) + boxR(0.75, W, 0.32, 0.56, 2.5, B, m) + boxR(0.95, 1.85, 0.56, 0.72, 3.85, 4.25, pw);
  const desk = (f) => boxR(-W, -1.1, 0, 0.72, 3.75, B, f);
  const lampR = (c) => { const a = c1(-1.6, 0.72, 4), b = c1(-1.6, 1.12, 4); return ln(a, b) + E(a[0], a[1], 5, 1.6, 0, 'fill="currentColor"') + pg([[b[0] - 5, b[1] - 9], [b[0] + 5, b[1] - 9], [b[0] + 9, b[1] + 1], [b[0] - 9, b[1] + 1]], c); };
  const rug = (at) => { const p = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; p.push(c1(-0.35 + 0.95 * Math.cos(t), 0, 2.9 + 0.62 * Math.sin(t))); } return bl(p, at); };
  const boards = Array.from({ length: 13 }, (_, i) => { const x = -W + (i * 4) / 12; return ln(c1(x, 0, B), c1(x, 0, 1.0), thin); }).join("");
  const plant = (x, z, c) => { const p = c1(x, 0, z), a = (i) => (c ? F(c[i]) : undefined); return tap([p, [p[0] - 1, p[1] - 14], [p[0] - 7, p[1] - 26]], 5, true, a(0)) + tap([p, [p[0] + 2, p[1] - 16], [p[0] + 7, p[1] - 28]], 5, true, a(1)) + tap([p, [p[0], p[1] - 18], [p[0], p[1] - 32]], 5, true, a(2)) + pg([[p[0] - 5, p[1] - 9], [p[0] + 5, p[1] - 9], [p[0] + 4, p[1]], [p[0] - 4, p[1]]], c ? F("#d9764a") : `fill="${PAPER}"`); };
  lessons.push({
    id: "room", ch: 9, t: "A cosy room", min: 20,
    why: "Rooms are backgrounds for comics, stories and portraits. With one vanishing point, a room is only a small rectangle inside a large one. All furniture is made of boxes.",
    steps: [
      ["Back wall and eye level", "Draw a rectangle in the middle of the page. That's the far wall. Put a dot inside it at your eye level. A dot above the middle means that you stand, a lower one means that you sit.", { d: quad(back) + dot(160, 92, 3) }],
      ["Open it up", "From the dot, draw light lines through the four corners to the edges of the page. They become the edges of the floor, the ceiling and the side walls.", { g: [[-W, 0], [W, 0], [W, Hh], [-W, Hh]].map(([x, y]) => ln([160, 92], c1(x, y, B), dash)).join(""), d: corners }],
      ["Window, door and picture", "On the back wall, everything stays straight and level. On the side walls, the tops and bottoms run towards the dot and only the uprights stay upright.", { d: winQ("") + doorQ("") + picQ("") }],
      ["Furniture as boxes", "Put a bed and a desk down as plain boxes. Their depth lines go to the dot as well. Draw them on the floor first, then raise them.", { ink: true, d: R(155, 87, 10, 10, F(PAPER)) + G(`color="${INK}"`, ln(c1(0, 1.2, B), c1(0, 1.8, B)) + ln(c1(-0.3, 1.6, B), c1(0.3, 1.6, B))) + desk(nof) + bed(nof, nof, nof) }],
      ["Things that make it a home", "Add a lamp, a rug, floorboards and a plant. A round rug is an ellipse. Ask yourself who lives here, and add two objects that belong to that person.", { u: G(`color="${K.NEW}"`, clip(quad([[-W, 0, B], [W, 0, B], [W, 0, 1], [-W, 0, 1]]), boards) + rug(`fill="${PAPER}"`)), d: dot(...c1(-W, 1, 2.75), 1.6) + lampR(`fill="${PAPER}"`) + plant(-0.95, 4.2) }],
      ["Let the lamp light it", "Pick one warm light and let everything else fall into a cool shadow. The light is strongest close to the lamp and fades with distance. The window shows the night outside.", (() => {
        const g = rad(...c1(-1.6, 1.12, 4), 230, [0, "#fff0b8", 0.7], [0.12, "#ffd27f", 0.36], [0.34, "#f39a52", 0.14], [0.6, "#2a2550", 0.2], [1, "#12133a", 0.62]);
        const s = (a) => quad(a[0], F(a[1]));
        return { drop: "all", u: R(0, 0, 320, 200, F("#6c5f86")) + s([[[-W, 0, B], [W, 0, B], [W, 0, 0.9], [-W, 0, 0.9]], "#a9785a"]) + s([[[-W, Hh, B], [W, Hh, B], [W, Hh, 0.9], [-W, Hh, 0.9]], "#7d7396"]) + s([[[-W, 0, B], [-W, Hh, B], [-W, Hh, 0.9], [-W, 0, 0.9]], "#8b7fa6"]) + s([[[W, 0, B], [W, Hh, B], [W, Hh, 0.9], [W, 0, 0.9]], "#7a6f97"]) + quad(back, F("#9c8fb4")) + clip(quad([[-W, 0, B], [W, 0, B], [W, 0, 1], [-W, 0, 1]]), G('color="#7f5742"', boards)) + rug(F("#c9584f")) + G('transform="translate(0 0)"', rug('stroke="#f0c98a" stroke-width="1.6" stroke-dasharray="4 3"')) + winQ('fill="#1e2a58"') + [[140, 77], [151, 84], [165, 98], [180, 100], [143, 101]].map(([x, y]) => C(x, y, 0.9, F("#fff"))).join("") + C(173, 80, 4.6, F("#fdf3cf")) + doorQ('fill="#7b5844" stroke-width="1.4"') + dot(...c1(-W, 1, 2.75), 1.6) + picQ('fill="#e9dcc3" stroke-width="1.4"', 'fill="#5f9aa8" stroke-width="1"') + desk(tone(["#c08a5e", "#96653f", "#74492d"])) + plant(-0.95, 4.2, ["#4c8a53", "#3b7345", "#5b9c5c"]) + bed(tone(["#8a5f43", "#7a5139", "#5e3c2a"]), tone(["#7fb0b8", "#4f8a95", "#3a6a77"]), tone(["#fbf3e4", "#e6d9c6", "#c9baa8"])) + g.def + R(0, 0, 320, 200, g.f) + lampR('fill="#fff2b0" stroke-width="1.2"') };
      })()]
    ],
    wrong: ["Furniture that floats. Mark on the floor where its feet stand.", "Lines on the side walls that miss the vanishing point by a little. Use a ruler or the line tool."],
    task: "Draw your own room from the doorway. Boxes first, then five objects that say something about you."
  });

  /* ---- 33. city street ---- */
  const c2 = cam({ x: 160, y: 132, f: 170, eye: 1.7 });
  const q2 = (a, at) => pg(a.map((q) => c2(...q)), at);
  const bld = [[3.6, 7, 10.5], [7, 11, 15.5], [11, 16, 11.5], [16, 23, 19], [23, 32, 14], [32, 46, 21]], bldR = [[3.2, 6.2, 14], [6.2, 10, 9.5], [10, 15, 17], [15, 21, 12.5], [21, 30, 18], [30, 46, 13]];
  const X0 = 5.2, wallC = ["#46406f", "#544a80", "#3c3a68", "#5b5188", "#4a4577", "#655a94"], frontC = ["#33305a", "#3d376a", "#2d2c55", "#453e74", "#383462", "#4c457c"];
  const side = (sx, list, col, wins) => { let d = ""; const r = rng(sx < 0 ? 12 : 31); list.map((b, i) => [b, i]).reverse().forEach(([[z0, z1, h], i]) => { const x = sx * X0; if (wins !== 2) d += q2([[x, 0, z0], [x + sx * 12, 0, z0], [x + sx * 12, h, z0], [x, h, z0]], col ? F(frontC[i]) : `fill="${PAPER}"`) + q2([[x, 0, z0], [x, 0, z1], [x, h, z1], [x, h, z0]], col ? F(wallC[i]) : `fill="${PAPER}"`); if (wins) { const n = Math.max(2, Math.round((z1 - z0) / 1.6)), rows = Math.floor((h - 3.4) / 2.1); for (let a = 0; a < rows; a++) for (let b = 0; b < n; b++) { const w = (z1 - z0) / n, u = z0 + w * (b + 0.25), v = z0 + w * (b + 0.75), y = 3.6 + a * 2.1, on = r() < 0.6; d += q2([[x, y, u], [x, y, v], [x, y + 1.2, v], [x, y + 1.2, u]], col ? F(on ? (r() < 0.3 ? "#ffb35c" : "#ffd97f") : "#2a2750") : 'stroke-width=".8"'); } d += q2([[x, 0.3, z0 + 0.4], [x, 0.3, z1 - 0.4], [x, 2.6, z1 - 0.4], [x, 2.6, z0 + 0.4]], col ? F(["#ff9f5a", "#7fe0d0", "#ffd97f", "#ff7f9a", "#ffcf7a", "#9fd6ff"][i]) : 'stroke-width=".9"'); if (col) d += q2([[x, 2.6, z0 + 0.3], [x, 3, z0 + 0.3], [x, 3, z1 - 0.3], [x, 2.6, z1 - 0.3]], F(["#c04a5a", "#2f8f8a", "#c98a2a", "#8a3a74", "#b8564a", "#3a6aa8"][i])); } }); return d; };
  const kerb = [-3.6, 3.6].map((x) => ln(c2(x, 0, 60), c2(x, 0, 2.2))).join("");
  const lampS = (x, z, c) => { const a = c2(x, 0, z), b = c2(x, 4.6, z), e = c2(x * 0.78, 4.7, z), w = (7 / z).toFixed(1); return pl([a, b, e], `stroke-width="${w}" stroke="${c || "currentColor"}"`) + C(e[0], e[1] + 4 / z, 9 / z, c ? F("#fff3c4") : `fill="${PAPER}"`) + (c ? soft(16 / z, C(e[0], e[1] + 4 / z, 40 / z, F("#ffdf8a", 0.8))) + C(e[0], e[1] + 4 / z, 9 / z, F("#fff8dc")) : ""); };
  const lampsZ = [22, 15, 10, 6.6], walkers = [[-1.0, 8.4, "#1b1a38"], [0.3, 8.8, "#1b1a38"], [1.9, 19, "#25234a"], [4.3, 13, "#25234a"]];
  const ppl = (c) => walkers.map(([x, z, col]) => { const a = c2(x, 0, z), b = c2(x, 1.75, z); return person(a[0], a[1], a[1] - b[1], c ? F(col) : 'fill="currentColor" stroke="none"'); }).join("");
  const Zv = [160, 132];
  lessons.push({
    id: "city", ch: 9, t: "A city street at night", min: 20,
    why: "A busy city looks impossible until you see that it's a road with boxes along it. You already know both. Night makes it easier still: dark shapes, bright windows, done.",
    steps: [
      ["Low horizon, one dot", "A low horizon makes buildings tower over you. Put the vanishing point in the centre and draw the edges of the road and pavement towards it.", { g: L(0, 132, 320, 132) + dot(...Zv, 3), d: kerb }],
      ["Row of boxes", "Buildings are boxes that stand side by side. Draw the far ones first. Their tops and bottoms run to the dot. Vary the heights, so the skyline has rhythm.", { d: side(-1, bld) + side(1, bldR) }],
      ["Windows in rows", "Draw light lines to the dot first and place the windows between them. Near windows are large, far ones are only dots. Leave a tall strip at street level for shops.", { ink: true, d: side(-1, bld, 0, 2) + side(1, bldR, 0, 2) }],
      ["Lamps and people", "Repeat street lamps at even steps in depth, like the poles in the road lesson. All heads are near the horizon, because everyone stands on the same flat street.", { d: lampsZ.map((z) => lampS(-3.9, z) + lampS(3.9, z)).join("") + ppl() }],
      ["Night colours", "Fill the sky dark blue and lighter near the horizon. Give the buildings purples that get paler in the distance. Now switch on some windows with yellow and orange, not all of them.", (() => { const g = lin(0, 0, 0, 132, [0, "#141638"], [0.7, "#4b3f7d"], [1, "#d9828a"]); return { drop: "all", u: g.def + R(0, 0, 320, 139, g.f) + C(176, 30, 9, F("#fdf3d2")) + C(172.5, 28, 8, F("#1f1f49")) + [[150, 18], [166, 60], [140, 44], [186, 74], [158, 84], [196, 14], [130, 10]].map(([x, y]) => C(x, y, 0.8, F("#fff"))).join("") + q2([[-14, 0, 60], [14, 0, 60], [14, 0, 1.6], [-14, 0, 1.6]], F("#3a3661")) + q2([[-3.6, 0, 60], [3.6, 0, 60], [3.6, 0, 1.6], [-3.6, 0, 1.6]], F("#26254a")) + side(-1, bld, 1, 1) + side(1, bldR, 1, 1) }; })()],
      ["Glow and wet street", "Give each lamp a soft halo. Then make the road wet: under every light, pull a soft streak straight down. It is the oldest trick for a beautiful night scene.", { u: soft(2.4, [[-4.6, 5.4, "#ff9f5a"], [-4.6, 9, "#7fe0d0"], [-4.4, 13.5, "#ffd97f"], [4.6, 4.8, "#ff9f5a"], [4.6, 8, "#7fe0d0"], [4.4, 12.5, "#ffd97f"]].map(([x, z, c]) => { const a = c2(x * 0.66, 0, z); return E(a[0], a[1] + 16, 60 / z, 22, 0, F(c, 0.42)); }).join("") + lampsZ.map((z) => [-1, 1].map((s) => { const a = c2(s * 3.05, 0, z); return E(a[0], a[1] + 60 / z, 11 / z, 110 / z, 0, F("#ffe9a8", 0.75)); }).join("")).join("") + E(160, 140, 12, 5, 0, F("#f5a49a", 0.6))) + ppl(1) + lampsZ.map((z) => lampS(-3.9, z, "#15142f") + lampS(3.9, z, "#15142f")).join("") }]
    ],
    wrong: ["Switching on every window. Dark windows make the lit ones shine.", "Buildings of the same height, like a wall. Mix tall and low."],
    task: "Draw your own street. By day with long shadows, or at night in the rain."
  });
})();
