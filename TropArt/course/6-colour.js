/* Chapters 6 and 7: colour, composition */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { P, cv, bl, pl, pg, L, E, C, R, el, T, F, dot, dash, thin, arrow, G, clip, lin, rad, soft, tap, rng, r1, PAPER, INK } = K;
  chapters.push({ id: 6, em: "🎨", t: "Colour", d: "Pick colours that belong together and light that glows." });
  chapters.push({ id: 7, em: "🖼️", t: "Composition", d: "Decide what goes where, so people look at the right spot first." });

  /* ---- 19. colour wheel ---- */
  const HUE = ["#f7de17", "#f9b418", "#f58220", "#ee4d23", "#dd1f2d", "#a8246f", "#6a2c91", "#3f3f9e", "#1f62b5", "#0e8f95", "#2f9e4a", "#9bc53d"];
  const seg = (i, r0 = 42, r9 = 82, a = "") => { const a0 = i * 30 - 105, a1 = a0 + 30, p = (r, t) => el(96, 100, r, r, t).map(r1).join(" "); return P(`M${p(r9, a0)}A${r9} ${r9} 0 0 1 ${p(r9, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`, `fill="${HUE[i]}" stroke="${PAPER}" stroke-width="2" ${a}`); };
  const segs = (list, a) => list.map((i) => seg(i, 42, 82, a)).join(""), rest = (list) => [...Array(12).keys()].filter((i) => !list.includes(i));
  const sws = (x, y, cols, w = 30, h = 26) => cols.map((c, i) => R(x + i * (w + 3), y, w, h, F(c), 5)).join("");
  const mid = (i) => el(96, 100, 62, 62, i * 30 - 90);
  const camp = (() => {
    const g = lin(0, 0, 0, 200, [0, "#182a52"], [1, "#35598a"]); const r = rng(77); let s = ""; for (let i = 0; i < 40; i++) s += C(r() * 320, r() * 96, 0.5 + r() * 0.9, F("#dfe9ff"));
    const pine = (x, y, h, c) => pg([[x, y - h], [x + h * 0.2, y - h * 0.5], [x + h * 0.11, y - h * 0.5], [x + h * 0.27, y], [x - h * 0.27, y], [x - h * 0.11, y - h * 0.5], [x - h * 0.2, y - h * 0.5]], F(c));
    return g.def + R(0, 0, 320, 200, g.f) + s + pg("0,150 0,110 44,76 90,116 140,70 204,122 250,86 320,128 320,150", F("#2b6d80")) + pg("140,70 156,84 146,88 138,84 126,82", F("#7fb8c0")) + R(0, 142, 320, 58, F("#1c4256")) + [[20, 150, 60], [46, 154, 44], [280, 152, 66], [306, 156, 50], [248, 150, 36], [74, 150, 32]].map(([x, y, h]) => pine(x, y, h, "#123243")).join("") + soft(9, E(160, 164, 62, 22, 0, F("#f58a2b", 0.6))) + pg("160,112 116,174 204,174", F("#f58a2b")) + pg("160,112 204,174 222,166", F("#b9551a")) + pg("160,126 147,174 173,174", F("#ffe08a")) + L(160, 112, 160, 106, 'stroke="#b9551a"');
  })();
  lessons.push({
    id: "wheel", ch: 6, t: "Colours that go together", min: 10,
    why: "Too many colours fight each other. Good pictures often use just two or three families. The colour wheel tells you which ones work, so you don't have to guess.",
    steps: [
      ["Three to start with", "In the painter's wheel, yellow, red and blue sit at equal distances. All other colours lie in between.", { u: segs([0, 4, 8]) }],
      ["Fill in the rest", "Mix neighbours. Yellow and red give orange, red and blue give purple, blue and yellow give green. Fill the smaller steps in between too.", { drop: "u", u: segs([...Array(12).keys()]) }],
      ["Opposites make a pop", "Colours across from each other are called complementary, such as blue and orange. Side by side they glow. Use a lot of one and only a little of the other.", { drop: "u", u: segs(rest([2, 8]), 'opacity=".22"') + segs([2, 8]) + sws(204, 74, ["#1f62b5", "#1f62b5", "#f58220"], 32, 50), d: L(...mid(2), ...mid(8), 'stroke="#232838"') }],
      ["Neighbours feel calm", "Three or four colours next to each other always look good together: blue, blue-green and green for the sea, or red, orange and yellow for autumn.", { drop: "ud", u: segs(rest([8, 9, 10, 11]), 'opacity=".22"') + segs([8, 9, 10, 11]) + sws(198, 74, ["#1f62b5", "#0e8f95", "#2f9e4a", "#9bc53d"], 25, 50) }],
      ["Change strength before you change colour", "Each colour also has light, dark and greyish versions. A row of quiet colours with one bright one looks better than five bright ones shouting.", { drop: "ud", u: segs([...Array(12).keys()], 'opacity=".22"') + seg(8) + sws(196, 40, ["#dbe7f6", "#8fb4e0", "#1f62b5", "#0f3565"], 25, 26) + sws(196, 104, ["#1f62b5", "#4a6f9f", "#6d8098", "#8b9097"], 25, 26), g: G('color="#4b506c"', T(196, 34, "light to dark") + T(196, 98, "bright to grey")) }],
      ["The 60, 30, 10 rule", "Use about 60% of one main colour, 30% of a second one that fits, and 10% of a bright accent. Here blue, blue-green and a small orange tent. Where do you look first?", { drop: "all", u: camp }]
    ],
    wrong: ["Using every colour at full strength. Then nothing stands out.", "Picking a new colour for each object. Repeat your colours all over the picture."],
    task: "Pick one main colour, one neighbour and one opposite. Draw a small scene with only these three, plus lighter and darker versions."
  });

  /* ---- 20. light and shadow colours ---- */
  const bx = 160, by = 92, br = 54, inB = (s) => clip(C(bx, by, br), s);
  const crescent = (dx, dy, c, op) => P(`M${bx - 80} ${by - 80}H${bx + 80}V${by + 80}H${bx - 80}ZM${bx + dx - br} ${by + dy}a${br} ${br} 0 1 0 ${br * 2} 0a${br} ${br} 0 1 0 ${-br * 2} 0Z`, `fill-rule="evenodd" ${F(c, op)}`);
  const two = (l, rr) => G('transform="translate(8 48) scale(.52)"', G('transform="translate(-20 0)"', l)) + G('transform="translate(150 48) scale(.52)"', rr);
  const tbl = (c) => R(0, 118, 320, 82, F(c)), wall = (c) => R(0, 0, 320, 118, F(c));
  const good = (n) => (n > 0 ? E(222, 148, 62, 12, 0, F(n > 1 ? "#8b7bab" : "#b9a27e")) : "") + C(bx, by, br, F("#f6992f")) + (n > 0 ? inB(crescent(-28, -28, "#d9532c") + (n > 1 ? crescent(-12, -12, "#a23350") : "")) : "") + (n > 2 ? inB(crescent(24, 24, "#ffc04d") + crescent(10, 10, "#ffdd7a")) : "") + (n > 3 ? inB(soft(3, E(202, 128, 13, 24, 40, F("#d9756b", 0.85)))) + E(134, 62, 10, 7, -40, F("#fffbe8")) + soft(1.4, E(174, 146, 26, 3.6, 0, F("#3f2b52"))) : "");
  const bad = E(222, 148, 62, 12, 0, F("#8e8e8e")) + C(bx, by, br, F("#f6992f")) + inB(crescent(-28, -28, "#a8671f") + crescent(-12, -12, "#5c3811") + crescent(24, 24, "#fabb74") + crescent(10, 10, "#fbdcb8"));
  lessons.push({
    id: "colourlight", ch: 6, t: "Shadows are not just darker", min: 10,
    why: "Adding black for shadow and white for light gives muddy, lifeless colour. In warm light, shadows shift towards cooler colours such as red-purple and blue. This one habit makes pictures glow.",
    steps: [
      ["Start with the real colour", "Fill the ball with its plain colour, without light or shadow. This is called the local colour.", { u: wall("#f7efdc") + tbl("#ead9b8") + good(0) }],
      ["Shift the shadow", "For the shadow, make the colour darker and also move it along the colour wheel. Orange moves to red. Don't pick black.", { drop: "u", u: wall("#f7efdc") + tbl("#ead9b8") + good(1) }],
      ["Shift further in the deep shadow", "The darkest part moves on to purple-red. The shadow on the table turns cool too: it is lit by the blue sky, not by the yellow sun.", { drop: "u", u: wall("#f7efdc") + tbl("#ead9b8") + good(2) }],
      ["Shift the light the other way", "The bright side doesn't get white, it gets more yellow. Yellow is the lightest colour on the wheel, so light colours look sunny when they lean that way.", { drop: "u", u: wall("#f7efdc") + tbl("#ead9b8") + good(3) }],
      ["Bounce, highlight and contact", "Add a hint of the table's colour in the shadow, a dark line where ball and table touch, and one small highlight.", { drop: "u", u: wall("#f7efdc") + tbl("#ead9b8") + good(4) }],
      ["Compare the two", "Left: only black and white mixed in. Right: shifted colours. Same ball, same light. In cool light, such as moonlight, it is the other way round: cool lights, warmer shadows.", { drop: "u", u: R(0, 0, 160, 200, F("#efeeec")) + R(0, 110, 160, 90, F("#d8d6d2")) + R(160, 0, 160, 200, F("#f7efdc")) + R(160, 110, 160, 90, F("#ead9b8")) + two(bad, good(4)), g: G('color="#4b506c"', T(80, 170, "just black and white", 'text-anchor="middle"') + T(238, 170, "shifted colours", 'text-anchor="middle"')) }]
    ],
    wrong: ["Black shadows everywhere. Keep pure black for tiny gaps.", "Light and shadow that are equally warm. If the light is warm, cool the shadow a little."],
    task: "Colour a green leaf, a blue cup and a red tomato. For each one choose a light and a shadow colour that shift along the wheel."
  });

  /* ---- 21. sunset ---- */
  const sky = lin(0, 0, 0, 116, [0, "#3b2f6b"], [0.35, "#a1406f"], [0.68, "#f0725a"], [1, "#ffce73"]);
  const sea = lin(0, 116, 0, 200, [0, "#f39a63"], [0.3, "#a54e74"], [1, "#2b2657"]);
  const sunS = clip(R(0, 0, 320, 116), soft(12, C(206, 100, 34, F("#ffe08a", 0.75))) + C(206, 100, 17, F("#fff6cf")));
  const cloud = (x, y, w, c1, c2) => bl([[x, y], [x + w * 0.2, y - 5], [x + w * 0.42, y - 9], [x + w * 0.6, y - 5], [x + w * 0.82, y - 6], [x + w, y], [x + w * 0.7, y + 3], [x + w * 0.3, y + 3]], F(c1)) + tap([[x + w * 0.12, y + 2.5], [x + w * 0.5, y + 4], [x + w * 0.9, y + 1.5]], 3, false, F(c2));
  const clouds = cloud(20, 46, 120, "#7c3a72", "#ff9c6b") + cloud(170, 30, 130, "#6a3570", "#f7836a") + cloud(90, 74, 90, "#c4526a", "#ffd58a") + cloud(232, 66, 84, "#b84b6d", "#ffd58a");
  const glint = (() => { const r = rng(17); let d = ""; for (let i = 0; i < 46; i++) { const t = i / 46, y = 118 + t * t * 80, w = 7 + t * 24 + r() * 10, x = 206 + (r() - 0.5) * (8 + t * 40); d += tap([[x - w / 2, y], [x, y + 0.6], [x + w / 2, y]], 1.4 + t * 2.4, false, F(t < 0.5 ? "#ffe39a" : "#f9a870", 0.95 - t * 0.4)); } return d; })();
  const waves = (() => { const r = rng(23); let d = ""; for (let i = 0; i < 34; i++) { const t = r(), y = 122 + t * 76, w = 12 + t * 40, x = r() * 320; d += tap([[x, y], [x + w / 2, y + 1], [x + w, y]], 1 + t * 1.6, false, F(i % 2 ? "#5b3a78" : "#d9706f", 0.55)); } return d; })();
  const frond = (x, y, a, l) => { const q = (t, k) => [x + Math.cos(a) * l * t, y + Math.sin(a) * l * t + k * l]; return tap([[x, y], q(0.35, -0.12), q(0.7, -0.02), q(1, 0.3)], 5, true, F("#1a1636")); };
  const palm = (x, y, h, b) => tap([[x, y], [x + b * 0.35, y - h * 0.5], [x + b, y - h]], 6, true, F("#1a1636")) + [-2.9, -2.4, -1.6, -0.8, -0.3, 0.15, 3.0].map((a) => frond(x + b, y - h, a, h * 0.42)).join("") + tap([[x + b * 0.9, y - h * 0.92], [x + b * 0.96, y - h * 0.97], [x + b, y - h]], 4, false, F("#1a1636"));
  const isle = bl("-20,130 -4,112 26,106 54,110 84,120 112,126 80,132 20,134", F("#1a1636")) + palm(28, 110, 66, 16) + palm(48, 112, 46, 20);
  const boat = P("M252 132L288 132L282 139L258 139Z", F("#1a1636")) + pg("269,130 269,98 287,128", F("#1a1636")) + pg("266,130 266,104 253,128", F("#3a2a55")) + tap("250,143 270,144 292,143", 3, false, F("#1a1636", 0.6));
  lessons.push({
    id: "sunset", ch: 6, t: "Paint a sunset in ten minutes", min: 12,
    why: "A sunset is one of the quickest ways to make something that looks impressive. It needs no difficult drawing at all: soft colour bands, one glowing sun and dark silhouettes.",
    steps: [
      ["Bands of sky", "Work from the top down: dark purple, pink-red, orange, yellow. Use the marker at the biggest size and let the bands overlap. Go over each edge again to soften it.", { u: sky.def + R(0, 0, 320, 117, sky.f) }],
      ["The sun and its glow", "Draw a pale yellow circle just above the horizon. Around it, add a few bigger see-through circles at low opacity. The centre is almost white, not orange.", { u: sunS }],
      ["Clouds lit from below", "Draw long flat shapes in purple. The sun is low, so the undersides glow: add an orange or yellow edge along the bottom.", { u: clouds }],
      ["Turn the sky upside down for the sea", "Water repeats the sky in reverse. Yellow near the horizon, darkest at the front. Keep the horizon perfectly level.", { u: sea.def + R(0, 116, 320, 84, sea.f) + waves }],
      ["Break the reflection into strokes", "Under the sun, paint short level strokes. They start small and close together, and get longer and wider apart towards you.", { u: glint }],
      ["Dark silhouettes in front", "Finish with an island, palm trees and a little boat in one very dark purple. No details are needed. The strong contrast makes the sky glow.", { u: isle + boat }]
    ],
    wrong: ["A slanted horizon. Turn on the grid if you find it hard to keep level.", "Pure black silhouettes. A very dark purple fits the light much better."],
    task: "Paint a second sunset with a different palette: blue, green and pale yellow, or red and gold. Swap the island for a city skyline or mountains."
  });

  /* ---- 22. focal point: lighthouse ---- */
  const thirds = L(106.7, 0, 106.7, 200, dash) + L(213.3, 0, 213.3, 200, dash) + L(0, 66.7, 320, 66.7, dash) + L(0, 133.3, 320, 133.3, dash);
  const lh = (c) => { const f = (a) => `fill="${c ? a : PAPER}"`; return pg("205,72 222,72 227,140 200,140", f("#fbf4e6")) + (c ? pg("215,72 222,72 227,140 216,140", F("#cdbfc4")) + pg("204,86 223,86 224.2,102 202.8,102", F("#c9423c")) + pg("202,113 225,113 226.4,128 200.8,128", F("#c9423c")) + pg("215,86 223,86 224.2,102 215,102", F("#94283a")) + pg("215,113 225,113 226.4,128 215,128", F("#94283a")) : L(203.8, 86, 223.2, 86) + L(202.7, 102, 224.4, 102) + L(202, 113, 225, 113) + L(201, 128, 226, 128)) + R(202, 69, 23, 4, f("#3a3048")) + R(207, 58, 13, 11, f("#fff0a8")) + pg("204,58 223,58 213.5,48", f("#3a3048")) + R(211, 131, 5, 9, f("#3a3048")); };
  const cliff = "150,200 162,170 168,150 184,140 214,137 244,141 262,152 290,160 330,168 344,204";
  const pathL = [[212, 141], [204, 150], [222, 160], [214, 172], [186, 186], [170, 200]], pathR = [[218, 141], [213, 150], [236, 160], [236, 174], [214, 188], [206, 200]];
  const pathS = P(K.sp(pathL) + "L206 200" + K.sp(pathR.slice().reverse()).replace("M", "L") + "Z", F("#f0d9ae"));
  const reeds = (c) => { const r = rng(3); let d = ""; for (let i = 0; i < 26; i++) { const x = -4 + r() * 84 * (0.4 + r() * 0.6), h = 60 + r() * 76 * (1 - x / 110); d += tap([[x, 204], [x + 3, 200 - h * 0.5], [x + 6 + r() * 16, 200 - h]], 4.5, true, c); } return d; };
  const dusk = lin(0, 0, 0, 134, [0, "#2c3768"], [0.55, "#7f6d9e"], [1, "#f3b79a"]), sea2 = lin(0, 133, 0, 200, [0, "#c08f9c"], [1, "#35406f"]);
  lessons.push({
    id: "focal", ch: 7, t: "Lead the eye: a lighthouse", min: 12,
    why: "Every good picture has one place you look at first, the focal point. You decide where it is and use everything else to point at it.",
    steps: [
      ["Divide the page in thirds", "Draw two lines down and two across. The four crossings are strong places for something important. The exact middle is often the dullest spot.", { g: thirds + [[106.7, 66.7], [213.3, 66.7], [106.7, 133.3], [213.3, 133.3]].map(([x, y]) => C(x, y, 5)).join("") }],
      ["Horizon on a third", "Put the horizon low for a big sky, or high to show a lot of land. In the middle it cuts the picture in two equal halves.", { d: L(0, 133, 168, 133) + L(262, 133, 320, 133) }],
      ["Subject on a crossing", "Place the lamp of the lighthouse near the upper right crossing and let the cliff rise towards it. The empty sky on the left gives it room.", { d: cv(cliff) + lh() }],
      ["Point at it", "Paths, rivers, fences and beams of light work like arrows. This path starts at the bottom of the page and walks your eye up to the door.", { ink: true, d: cv(pathL) + cv(pathR) + L(204, 60, 60, 30, thin) + L(204, 66, 60, 74, thin) }],
      ["Frame it", "Dark shapes along an edge act like a window. Tall grass on the left closes the picture, so the eye doesn't wander off.", { d: reeds('fill="currentColor" stroke="none"') }],
      ["Strongest contrast at the focal point", "Put your lightest light next to your darkest dark right at the lamp. Keep contrast lower everywhere else. Now nobody can miss it.", { drop: "all", u: dusk.def + sea2.def + R(0, 0, 320, 134, dusk.f) + bl("30,100 70,92 110,96 150,90 190,98 130,104 70,106", F("#e39a94", 0.6)) + bl("230,112 260,104 300,108 340,104 340,116 270,118", F("#e39a94", 0.6)) + R(0, 133, 320, 67, sea2.f) + [[20, 146, 40], [90, 152, 50], [60, 166, 46], [120, 178, 36], [110, 140, 26]].map(([x, y, w]) => tap([[x, y], [x + w / 2, y + 1], [x + w, y]], 1.8, false, F("#f3c4a8", 0.6))).join("") + soft(2.5, pg("214,60 214,67 -10,96 -10,8", F("#fff2b8", 0.42))) + P(K.sp(cliff) + "Z", F("#4d5a4e")) + bl("170,150 184,140 214,137 244,141 262,152 230,148 200,150", F("#7c8a5e")) + pathS + lh(1) + soft(5, C(213.5, 63, 13, F("#fff0a8", 0.85))) + R(207, 58, 13, 11, F("#fffbe6")) + reeds(F("#1b2140")), d: "" }]
    ],
    wrong: ["Two focal points of the same size. Pick one and make the other smaller or duller.", "Lines that run out of a corner. They pull the eye off the page."],
    task: "Look at three film posters or photos you like. Where do you look first, and what points there? Then plan your own picture with a grid."
  });

  /* ---- 23. thumbnails ---- */
  const V = ["#eceae4", "#a3a8b4", "#2f3444"];
  const pine = (x, y, h, c) => { const s = [[x, y - h]]; for (let i = 1; i <= 4; i++) { s.push([x + h * 0.075 * i, y - h * (1 - i * 0.22)], [x + h * 0.045 * i, y - h * (1 - i * 0.22)]); } const m = s.slice(1).reverse().map(([a, b]) => [2 * x - a, b]); return pg(s.concat(m), c); };
  const mount = "0,132 30,96 62,112 118,46 150,84 176,66 230,118 262,98 320,134";
  const cab = (x, y, k, a, b, w) => G(`transform="translate(${x} ${y}) scale(${k})"`, pg("0,0 0,-20 40,-20 40,0", a) + pg("-6,-18 8,-38 48,-38 46,-18", b) + (w ? R(8, -14, 8, 8, w) + R(24, -14, 8, 14, w) : ""));
  const f0 = 'stroke-width="3"', D = F(V[2]), M = F(V[1]);
  const wide = (v) => (v ? R(0, 0, 320, 200, F(V[0])) + pg(mount + " 320,150 0,150", M) + R(0, 146, 320, 54, D) + [[40, 154, 50], [64, 156, 36], [270, 156, 60], [296, 158, 44]].map((a) => pine(...a, D)).join("") : pl(mount, f0) + L(0, 146, 320, 146, f0) + pine(40, 154, 50, f0) + pine(270, 156, 60, f0));
  const roadT = (v) => (v ? R(0, 0, 320, 200, F(V[0])) + pg("0,62 60,30 120,56 190,20 260,58 320,40 320,80 0,80", M) + R(0, 70, 320, 130, D) + P("M150 200C250 170 60 140 150 112C190 98 180 90 176 84L190 84C200 92 214 100 184 116C120 146 330 166 262 200Z", F(V[0])) + cab(160, 84, 0.9, M, D, F(V[0])) : pl("0,62 60,30 120,56 190,20 260,58 320,40", f0) + L(0, 70, 320, 70, f0) + P("M150 200C250 170 60 140 150 112C190 98 180 90 176 84M262 200C330 166 120 146 184 116C214 100 200 92 190 84", f0) + cab(160, 84, 0.9, f0, f0));
  const trunkT = (x, w, a) => P(`M${x - w} 200C${x - w * 0.5} 150 ${x - w * 0.6} 60 ${x - w * 0.7} 0L${x + w * 0.7} 0C${x + w * 0.5} 70 ${x + w * 0.7} 150 ${x + w * 1.2} 200Z`, a);
  const fr = (v) => (v ? R(0, 0, 320, 200, F(V[0])) + pg("40,120 90,84 130,100 180,52 222,96 250,84 300,122", M) + P("M0 118H320V150H0Z", M) + bl("60,154 92,138 150,133 224,136 266,154 160,160", F(V[0])) + P("M0 156C80 146 220 150 320 158V200H0Z", D) + cab(180, 124, 0.7, D, D, F(V[0])) + trunkT(34, 22, D) + trunkT(292, 17, D) + P("M0 0H320V22C290 34 270 20 240 28C200 18 150 26 110 20C70 34 30 24 0 36Z", D) : pl("56,112 90,84 130,100 180,52 222,96 250,84 280,108", f0) + L(56, 122, 280, 122, f0) + cv("50,156 160,150 280,156", f0) + trunkT(34, 22, f0) + trunkT(292, 17, f0) + cab(180, 124, 0.7, f0, f0) + cv("50,26 110,20 160,26 240,28 280,20", f0));
  const close = (v) => (v ? R(0, 0, 320, 200, F(V[1])) + pg("0,120 70,40 130,96 220,10 320,110 320,150 0,150", F(V[0])) + R(0, 140, 320, 60, M) + cab(70, 176, 3.4, D, D, F(V[0])) : pl("0,120 70,40 130,96 220,10 320,110", f0) + cab(70, 176, 3.4, 'stroke-width=".9"', 'stroke-width=".9"'));
  const spots = [[14, 8], [168, 8], [14, 104], [168, 104]], th = (i, s) => { const [x, y] = spots[i]; return G(`transform="translate(${x} ${y}) scale(.431)"`, clip(R(0, 0, 320, 200), s)) + R(x, y, 138, 86.2); };
  const all4 = [wide, roadT, fr, close];
  const final = (() => { const s = lin(0, 0, 0, 125, [0, "#8fc1dc"], [1, "#fbe6c4"]); const tr = "#2c2a3d"; return s.def + R(0, 0, 320, 200, s.f) + pg("40,122 90,84 130,100 180,52 222,96 250,84 300,122", F("#8d9dbd")) + pg("180,52 194,68 186,72 178,66 168,72 164,68", F("#f7f2ee")) + pg("180,52 222,96 250,84 300,122 200,122 190,86", F("#7486ab", 0.7)) + [70, 84, 98, 114, 236, 250, 262].map((x, i) => pine(x, 125, 22 + (i % 3) * 6, F("#4d6f78"))).join("") + R(0, 122, 320, 40, F("#a9cbd3")) + pg("90,122 130,150 180,158 222,146 262,122", F("#8d9dbd", 0.45)) + [[80, 132, 60], [160, 140, 70], [110, 147, 40], [200, 130, 50]].map(([x, y, w]) => tap([[x, y], [x + w / 2, y + 1], [x + w, y]], 1.6, false, F("#fff", 0.7))).join("") + bl("-20,119 60,119 160,121 240,119 340,120 340,132 250,130 200,134 140,129 70,132 -20,130", F("#5f7f6a")) + cab(180, 127, 0.7, F("#8a4b35"), F("#5a2f2b"), F("#ffd97a")) + tap("186,137 200,138 214,137", 3, false, F("#ffd97a", 0.8)) + P("M0 156C80 146 220 150 320 158V200H0Z", F("#3d4a3c")) + P("M60 160C120 152 200 154 260 162C200 164 120 168 60 160Z", F("#6d7f4c")) + trunkT(34, 22, F(tr)) + trunkT(292, 17, F(tr)) + P("M20 200C26 140 24 60 22 0L30 0C32 80 34 150 38 200Z", F("#4b3f4e")) + P("M0 0H320V22C290 34 270 20 240 28C200 18 150 26 110 20C70 34 30 24 0 36Z", F("#263d36")) + [[60, 24], [84, 28], [120, 20], [150, 25], [206, 22], [236, 28], [262, 24]].map(([x, y], i) => bl([[x - 9, y - 6], [x, y - 8], [x + 9, y - 4], [x + 5, y + 5], [x - 4, y + 6]], F(i % 2 ? "#36584a" : "#263d36"))).join(""); })();
  lessons.push({
    id: "thumbs", ch: 7, t: "Small plans first: thumbnails", min: 10,
    why: "Professionals make tiny sketches before they start, often ten or more. A thumbnail takes a minute. It shows you right away if a picture will work, before you spend an hour on it.",
    steps: [
      ["Draw four small frames", "Give them the same shape as your page. Small is good: there is no room for detail, so you can only think about the big shapes.", { d: spots.map(([x, y]) => R(x, y, 138, 86.2)).join("") }],
      ["Try four different ideas", "Same subject, four views: a cabin near a mountain. Low horizon, high horizon with a road, seen through trees, very close. Five lines each.", { drop: "d", d: all4.map((f, i) => th(i, f(0))).join("") }],
      ["Fill in three values", "Use one light, one middle and one dark. No more. Keep each value in one big area instead of spreading it around in small spots.", { drop: "d", d: all4.map((f, i) => th(i, f(1))).join("") }],
      ["Choose the strongest one", "Step back or squint. Which one is clear in one second? Here the trees make a dark frame, and the light lake points at the cabin.", { o: R(12, 102, 142, 90, 'stroke="#2f9e4a" stroke-width="4"', 4) + C(146, 110, 9, F("#2f9e4a")) + pl("142,110 145,113.5 150.5,107", 'stroke="#fff"') }],
      ["Enlarge it", "Copy the big shapes onto a full page and keep the same three values.", { drop: "all", u: fr(1) }],
      ["Colour inside the values", "Now add colour, but keep light areas light and dark areas dark. If the values work, almost any colours will.", { drop: "all", u: final }]
    ],
    wrong: ["Taking the first idea. The third or fourth is usually better.", "Drawing detail in a thumbnail. If it needs detail to work, the idea isn't strong enough."],
    task: "Draw six thumbnails of your own room or street, choose one and make it full size with three values."
  });
})();
