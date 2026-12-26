/* Chapters 10 and 11: quick tricks, finished drawings */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { sp, P, cv, bl, pl, pg, L, E, C, R, T, F, dot, dash, thin, arrow, G, clip, lin, rad, soft, tap, fuse, rng, PAPER, INK, pine, ridge, face } = K;
  chapters.push({ id: 10, em: "⚡", t: "Quick tricks", d: "Small habits and shortcuts with a big effect." });
  chapters.push({ id: 11, em: "🏆", t: "Finished drawings", d: "Everything together, step by step, in two complete pictures." });
  const no = (x, y) => C(x, y, 9, F("#d9483b")) + pl([[x - 3.5, y - 3.5], [x + 3.5, y + 3.5]], 'stroke="#fff"') + pl([[x + 3.5, y - 3.5], [x - 3.5, y + 3.5]], 'stroke="#fff"');
  const yes = (x, y) => C(x, y, 9, F("#2f9e4a")) + pl([[x - 4, y], [x - 1, y + 3.5], [x + 4.5, y - 3]], 'stroke="#fff"');
  const at = (x, y, k, s) => G(`transform="translate(${x} ${y}) scale(${k})"`, s);
  const bar = L(160, 16, 160, 184, 'stroke="#d8d5cb" stroke-width="1.4"');

  /* ---- 34. tricks ---- */
  const mugSide = "M-26 -30L-24 30A24 7 0 0 0 24 30L26 -30A26 7 0 0 0 -26 -30Z", hnd = "M24 -18C52 -26 56 16 23 18";
  const tpot = (f) => bl("-34,-4 -28,-24 0,-32 28,-24 34,-4 26,20 0,27 -26,20", f) + P("M-28 6C-46 8 -46 -14 -62 -22L-54 -28C-40 -20 -40 -8 -30 -10Z", f) + E(0, -32, 14, 4, 0, f) + C(0, -40, 4.5, f);
  const chair = ["-24,-62 -17,-62 -17,0 -24,0", "17,-62 24,-62 24,0 17,0", "-18,-56 18,-56 18,-45 -18,-45", "-18,-35 18,-35 18,-26 -18,-26", "-26,-6 26,-6 36,12 -36,12", "-36,10 -28,10 -27,58 -35,58", "28,10 36,10 35,58 27,58", "-21,10 -15,10 -15,42 -21,42", "15,10 21,10 21,42 15,42"].map((s) => (a) => pg(s, a));
  const stoneS = (x, y, w, h) => pg([[x - w, y], [x - w * 0.8, y - h * 0.65], [x - w * 0.25, y - h], [x + w * 0.45, y - h * 0.9], [x + w * 0.9, y - h * 0.45], [x + w, y]], 'fill="#c9c7c1"') + pg([[x + w * 0.2, y - h * 0.4], [x + w * 0.45, y - h * 0.9], [x + w * 0.9, y - h * 0.45], [x + w, y], [x + w * 0.3, y]], F("#8b8a8c")) + pg([[x - w, y], [x - w * 0.8, y - h * 0.65], [x - w * 0.25, y - h], [x + w * 0.45, y - h * 0.9], [x + w * 0.9, y - h * 0.45], [x + w, y]]);
  const fishP = "-46,0 -30,-20 0,-26 28,-14 44,-2 62,-22 58,0 62,22 44,4 28,16 0,24 -30,18";
  const fishD = (s) => bl(fishP, `fill="#f0a24e" ${s || ""}`) + C(-28, -5, 3, 'fill="currentColor" stroke="none"') + cv("-16,-16 -10,0 -16,14", thin) + cv("0,-26 10,-40 24,-16", 'fill="#d9812f"') + cv("6,-14 12,0 6,12", thin) + cv("20,-10 25,0 20,10", thin);
  const treeT = (b) => { const s = R(-90, -90, 180, 180, F("#dfeef2")) + R(-90, 44, 180, 60, F("#93b86a")) + R(-7, 6, 14, 48, F("#5b4030")) + C(0, -28, 34, F("#4d8a47")) + C(-26, -10, 22, F("#3f7a3f")) + C(27, -10, 23, F("#356b38")) + C(-10, -40, 16, F("#8cc06a")); const r = rng(4); let d = ""; for (let i = 0; i < 70; i++) { const t = r() * 6.28, q = Math.sqrt(r()) * 40; d += E(Math.cos(t) * q * 1.15, -22 + Math.sin(t) * q * 0.85, 3, 1.8, Math.round(r() * 180), F(["#a9d483", "#2f5f33", "#74ae58"][i % 3])); } return b ? s : s + d; };
  const faceS = (sk) => at(0, 0, 1, G(`transform="skewX(${sk})"`, bl("-30,-34 0,-46 30,-34 34,0 22,34 0,46 -22,34 -34,0", `fill="${PAPER}"`) + E(-13, -4, 5.5, 3.4) + E(13, sk ? -7 : -4, 5.5, 3.4) + dot(-13, -4, 1.8) + dot(13, sk ? -7 : -4, 1.8) + cv("-2,2 -4,14 4,15", thin) + cv("-11,25 0,29 11,25") + bl("-33,-10 -34,-36 0,-54 34,-36 33,-10 24,-28 0,-34 -22,-30", 'fill="currentColor"')));
  const strip = (x) => clip(R(x - 60, 30, 120, 120, "", 10), x > 160 ? soft(6, at(x, 92, 1, treeT(1))) : at(x, 92, 1, treeT(0))) + R(x - 60, 30, 120, 120, 'stroke-width="1.4"', 10);
  const cap = (a, b) => G('color="#4b506c"', T(80, 176, a, 'text-anchor="middle"') + T(240, 176, b, 'text-anchor="middle"'));
  lessons.push({
    id: "tricks", ch: 10, t: "Eight tricks that work straight away", min: 15,
    why: "You can use these today, in any drawing. Most of them are ways to see your picture with fresh eyes, because after half an hour of looking you stop noticing mistakes.",
    steps: [
      ["1. Squint", "Close your eyes halfway. Detail disappears and only the big light and dark shapes stay. If the picture still reads, your values are right. If it turns to mush, make the darks darker.", { o: strip(80) + strip(240) + cap("normal", "squinting") }],
      ["2. Flip it", "Look at your drawing in a mirror, or save it and flip it in your photos. A tilted face or a leaning house you never noticed jumps out at once.", { drop: "all", o: bar + at(80, 90, 1.15, faceS(10)) + at(240, 90, 1.15, G('transform="scale(-1 1)"', faceS(10))) + G('color="#d9483b"', L(68, 28, 92, 152, dash) + L(252, 28, 228, 152, dash)) + cap("looks fine?", "flipped: it leans") }],
      ["3. Draw the holes", "If a thing is hard to draw, draw the empty shapes around and between it. Your brain has no fixed idea of what an empty space should look like, so you copy it correctly.", { drop: "all", o: bar + at(80, 92, 1.05, fuse(chair)) + clip(R(184, 22, 112, 134, "", 8), R(184, 22, 112, 134, F("#f0a24e")) + at(240, 92, 1.05, chair.map((f) => f(F(PAPER))).join(""))) + cap("the chair", "the space around it") }],
      ["4. The silhouette test", "Fill your subject with solid black. Can you still tell what it is? If not, turn it until the outline tells the story. From the front, this teapot could be anything.", { drop: "all", o: bar + at(80, 92, 1.05, bl("-34,-4 -28,-24 0,-32 28,-24 34,-4 26,20 0,27 -26,20", F(INK)) + E(0, -32, 14, 4, 0, F(INK)) + C(0, -40, 4.5, F(INK))) + at(240, 92, 1.05, tpot(F(INK)) + P("M28 -18C56 -26 58 14 28 12", 'stroke-width="6"')) + no(24, 30) + yes(184, 30) + cap("from the front", "from the side") }],
      ["5. Big, medium, small", "Equal sizes are boring. Use one large shape, one medium one and a few small ones, with uneven gaps. It works for rocks, trees, clouds, windows, flowers and hair.", { drop: "all", o: bar + [32, 64, 96, 128].map((x) => stoneS(x, 118, 14, 24)).join("") + stoneS(224, 118, 38, 66) + stoneS(274, 120, 17, 28) + stoneS(297, 121, 6, 9) + stoneS(191, 121, 7, 10) + L(14, 121, 146, 121, thin) + L(174, 122, 308, 122, thin) + no(24, 30) + yes(184, 30) + cap("all the same", "big, medium, small") }],
      ["6. Straight against curved", "Two curves opposite each other look like a balloon. Put a straighter line on one side and a curve on the other. Arms, legs, leaves and tree trunks get instant character.", { drop: "all", o: bar + bl("68,30 58,56 56,84 64,112 70,142 90,142 96,112 104,84 102,56 92,30", `fill="${PAPER}"`) + P("M226 30C222 60 224 90 232 142L252 142C254 118 272 92 264 62C260 48 254 40 250 30Z", `fill="${PAPER}"`) + G('color="#2f6fe4"', L(218, 32, 224, 140, dash) + cv("260,30 276,64 268,98 260,140", dash)) + no(24, 30) + yes(184, 30) + cap("balloon", "a leg with life") }],
      ["7. Copy with a grid", "Lay a grid over a photo and the same grid on your page, then copy square by square. Portrait painters have done this for centuries. In TropArt, the Grid button shows one that isn't saved in your drawing.", { drop: "all", o: bar + at(80, 92, 0.95, fishD()) + at(240, 92, 0.95, clip(R(-80, -60, 78, 120), fishD()) + G('opacity=".28"', bl(fishP))) + G('color="#93a9c6"', [20, 50, 80, 110, 140, 180, 210, 240, 270, 300].map((x) => L(x, 47, x, 137, thin)).join("") + [47, 77, 107, 137].map((y) => L(20, y, 140, y, thin) + L(180, y, 300, y, thin)).join("")) + cap("the example", "square by square") }],
      ["8. Stop at 80%", "Detail in one place, simple shapes everywhere else. Finish the focal point with care and only hint at the rest. It looks better than a drawing that is worked out evenly, and takes half the time.", { drop: "all", o: (() => { const F2 = face; return at(0, 2, 1, G('stroke-width="1.6"', bl(F2.head, `fill="${PAPER}"`)) + bl(F2.hair, F("#4a3a3a")) + clip(bl(F2.head), soft(3, pg("184,60 210,60 210,140 176,160 186,120", F("#e6b796", 0.9)) + E(160, 126, 12, 4, 0, F("#e6b796", 0.8)))) + F2.eye(142.4, -1, "#4f8a95") + F2.eye(177.6, 1, "#4f8a95") + F2.brow(142.4, -1) + F2.brow(177.6, 1) + F2.nose + F2.mouth) + G('opacity=".55"', cv("139,152 138,174 112,186 70,196", thin) + cv("181,152 182,174 210,186 252,196", thin) + cv("116,186 126,200", thin) + cv("206,186 196,200", thin) + cv("224,40 238,60 232,96", thin) + cv("96,40 84,64 90,100", thin)); })() }]
    ],
    wrong: ["Using all eight at once. Pick one trick per drawing until it becomes a habit."],
    task: "Take a drawing you made earlier in the course. Squint, flip it and do the silhouette test. Fix one thing you find."
  });

  /* ---- 35. moon silhouette ---- */
  const nsky = rad(196, 78, 230, [0, "#7f9fd6"], [0.35, "#3f5aa0"], [0.75, "#1c2a62"], [1, "#0d1438"]);
  const stars = (() => { const r = rng(91); let d = ""; for (let i = 0; i < 70; i++) { const x = r() * 320, y = r() * 150; if (Math.hypot(x - 196, y - 78) > 50) d += C(x, y, 0.4 + r() * 0.9, F("#fff", 0.5 + r() * 0.5)); } return d; })();
  const moon = soft(10, C(196, 78, 50, F("#dfe9ff", 0.55))) + C(196, 78, 42, F("#fbf6e2")) + clip(C(196, 78, 42), bl("176,56 190,50 200,58 192,70 178,70", F("#e6dfc6")) + bl("206,84 222,80 226,96 212,104 202,96", F("#e6dfc6")) + C(180, 92, 7, F("#e6dfc6")) + C(214, 60, 5, F("#e6dfc6")) + C(196, 108, 5, F("#e6dfc6")));
  const DK = "#0a0f26", D = F(DK);
  const branch = tap("330,150 262,146 200,142 140,146 84,138", 13, true, D) + tap("216,143 180,156 150,176", 5, true, D) + tap("148,146 118,132 100,112", 4.5, true, D) + tap("272,148 286,170 280,190", 5, true, D) + tap("116,143 96,150 78,148", 3.5, true, D);
  const leaves = (() => { const r = rng(6); let d = ""; [[84, 138], [100, 114], [108, 124], [80, 148], [152, 174], [168, 162], [282, 188], [286, 172], [132, 139], [94, 141]].forEach(([x, y]) => { for (let i = 0; i < 3; i++) { const a = r() * 6.28, l = 9 + r() * 6; d += tap([[x, y], [x + Math.cos(a) * l * 0.5 + 1.5, y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 6, false, D); } }); return d; })();
  const kitty = (c) => bl("186,144 180,128 182,110 188,98 200,94 212,100 222,114 228,130 226,144 206,146", c) + bl("180,96 178,82 176,68 186,75 194,74 204,67 203,82 202,94 192,100", c) + cv("224,140 236,150 236,168 226,178 218,172", c.includes("none") ? `stroke="${DK}" stroke-width="6"` : 'stroke-width="6"');
  lessons.push({
    id: "moon", ch: 10, t: "Five minutes: a cat in the moonlight", min: 5,
    why: "When you want something good quickly, draw a silhouette in front of a light. The outline does all the work, so you don't need shading or detail.",
    steps: [
      ["Dark sky with a glow", "Fill the page dark blue. Make it lighter around the place where the moon will be. Large marker, low opacity, a few circles on top of each other.", { u: nsky.def + R(0, 0, 320, 200, nsky.f) }],
      ["A big moon", "Draw one pale yellow circle, larger than you think. Add a few soft grey patches. Not white, because the stars should be whiter.", { u: moon }],
      ["Scatter stars", "Dots of different sizes in uneven groups. Leave the area around the moon empty: its light drowns them out.", { u: stars }],
      ["One branch across", "Use a very dark blue. Start thick at the edge of the page and get thinner. Let side twigs split off like a Y, and add a few leaves at the ends.", { u: branch + leaves }],
      ["Put the cat in front of the moon", "A pear and a circle with two ears, seen from behind, and a tail that hangs down. Place it exactly where the background is brightest. Two whiskers, and you're done.", { u: kitty(D) + [[180, 88, 166, 85], [180, 91, 166, 93], [202, 87, 216, 83], [202, 90, 216, 91]].map(([a, b, c, d]) => L(a, b, c, d, `stroke="${DK}" stroke-width=".9"`)).join("") }]
    ],
    wrong: ["A silhouette in front of a dark area. It must stand against the light.", "Shapes that overlap into one lump. Keep ears, tail and twigs separate."],
    task: "Make your own version in five minutes: an owl, a couple on a bench, a wolf or a city skyline."
  });

  /* ---- 36. portrait ---- */
  const hr = "112,150 100,118 100,74 112,36 140,12 176,10 206,30 219,66 220,112 210,152 220,176 196,170 200,130 204,96 199,68 186,48 162,40 146,46 130,58 121,80 119,110 122,140 118,168 96,176";
  const nk = "M140 146C141 162 140 170 128 177C108 184 88 190 80 200H242C234 190 212 184 192 177C182 170 180 162 181 146Z";
  const top = "M80 202C92 186 112 182 128 177C140 192 178 192 192 177C210 182 230 186 242 202Z";
  const skin = "#eab890", mid = "#cf8d68", dk = "#8f5145";
  const strandsP = ["138,14 114,48 108,100 112,150", "150,14 122,44 114,92", "178,12 204,40 212,92 206,150", "168,12 196,34 208,72", "128,24 106,64 104,112"];
  const wash = R(0, 0, 320, 200, F("#8fa7a3")) + soft(14, E(80, 80, 90, 80, 0, F("#c9d6c8", 0.9)) + E(270, 130, 70, 90, 0, F("#4f6b70", 0.8)));
  const shape = (c1, c2) => clip(bl(face.head), c1) + clip(P(nk), c2);
  const shadowF = pg("172,20 210,20 210,160 160,160 164,146 172,140 168,128 176,120 168,100 170,84", F(mid)) , deepF = bl("196,60 206,60 206,120 190,146 172,158 184,136 194,108", F(dk, 0.75));
  const linesP = G('stroke-width="1.5"', bl(face.head) + cv("140,148 140,170 128,177 80,200") + cv("181,148 181,170 192,177 242,200"));
  lessons.push({
    id: "portrait", ch: 11, t: "Finished drawing: a portrait with light", min: 40,
    why: "This brings together the face, the form shading and the colour lessons. The light comes from one side, which gives a face depth and makes the shading easier, because one half is simply darker.",
    steps: [
      ["Build the map", "Ball, cross, thirds and jaw, as in the face lesson. Leave room for the hair and shoulders. Take your time: everything else hangs on this.", { g: C(160, 82, 57) + L(160, 18, 160, 164) + L(104, 82, 216, 82) + [44, 120, 158].map((y) => L(112, y, 208, y, dash)).join(""), d: bl(face.head) }],
      ["Features, hair and shoulders", "Draw the eyes halfway down the head, then nose and mouth. The hair is one large shape around the face. Add neck and shoulders with a few lines.", { ink: true, drop: "d", d: linesP + bl(hr, `fill="${PAPER}"`) + face.eye(142.4, -1, "#8c93a8") + face.eye(177.6, 1, "#8c93a8") + face.brow(142.4, -1) + face.brow(177.6, 1) + face.nose + face.mouth + cv("128,177 144,190 176,190 192,177") }],
      ["Flat colours", "Fill every area with its middle tone: background, skin, hair, clothes. Pick a background that is darker than the light side of the face and lighter than the dark side.", { drop: "ud", calm: true, u: wash + bl(hr, F("#5a3a30")) + P(nk, F(skin)) + P(top, F("#c4523f")) + bl(face.head, F(skin)) + bl(hr, F("#5a3a30")), d: linesP + bl(hr, 'fill="#5a3a30" stroke-width="1.5"') + face.eye(142.4, -1, "#5b7f4d") + face.eye(177.6, 1, "#5b7f4d") + face.brow(142.4, -1, "#4a2f28") + face.brow(177.6, 1, "#4a2f28") + face.nose + face.mouth }],
      ["One large shadow", "The light comes from the left. Fill the right side of the face, the underside of the nose and the neck below the chin with one darker, redder tone. Ignore details, just find the shape of the shadow.", { drop: "ud", calm: true, u: wash + bl(hr, F("#4a2e28")) + P(nk, F(skin)) + clip(P(nk), bl("138,144 160,166 184,150 200,176 190,196 170,186 150,176", F(mid)) + pg("176,140 250,140 250,204 190,204", F(mid))) + P(top, F("#c4523f")) + clip(P(top), pg("178,170 250,170 250,204 170,204", F("#8f3440"))) + shape(R(100, 10, 120, 160, F(skin)) + shadowF, "") + bl(hr, F("#5a3a30")), d: face.eye(142.4, -1, "#5b7f4d") + face.eye(177.6, 1, "#5b7f4d") + face.brow(142.4, -1, "#4a2f28") + face.brow(177.6, 1, "#4a2f28") + face.nose + face.mouth }],
      ["Soften, deepen, warm up", "Blend the edge on the round cheek but keep it sharper next to the nose. Darken the eye sockets, the far cheek and the neck. Add a little red to cheeks, nose and lips.", { drop: "ud", calm: true, u: "" }],
      ["Hair, highlights and finish", "Paint the hair in ribbons, dark first, then a few light ones on the sunny side. Add highlights on the forehead, the nose and the lower lip, and one in each eye. Then stop.", { drop: "ud", u: "" }]
    ],
    wrong: ["Outlining every shape at the end. In a shaded portrait, most lines should disappear.", "Equal light on both sides. Choose a side and be brave with the dark one."],
    task: "Sit next to a window and draw yourself in the mirror. Use the same six steps and give yourself at least half an hour."
  });
  {
    const p = lessons[lessons.length - 1].steps;
    const lips = P("M145 134C152 128 156 127.5 160 129.4C164 127.5 168 128 175 134C168 143.5 152 143.5 145 134Z", F("#b8564f")) + P("M145 134C152 128 156 127.5 160 129.4C164 127.5 168 128 175 134C166 133 154 133 145 134Z", F("#943f42"));
    const model = clip(bl(face.head), R(100, 10, 120, 160, F(skin)) + soft(4.5, shadowF) + soft(5, deepF + E(142, 88, 13, 6, 0, F("#c07a5c", 0.75)) + E(178, 88, 13, 6, 0, F(dk, 0.75)) + E(134, 118, 13, 9, 0, F("#e58a6e", 0.65)) + E(186, 118, 11, 9, 0, F("#b0584c", 0.6)) + E(161, 146, 12, 3, 0, F("#b87355", 0.8))) + soft(2, pg("164,92 172,112 172,122 160,124 163,110", F("#b36c50", 0.8)) + E(160, 121, 10, 3, 0, F("#a65c48", 0.85))));
    const lay = (h) => wash + bl(hr, F("#3f2622")) + P(nk, F(skin)) + clip(P(nk), soft(3, bl("134,142 160,170 188,146 206,176 194,200 170,188 148,176", F(dk, 0.85)) + pg("178,150 250,150 250,204 188,204", F(mid)))) + P(top, F("#c4523f")) + clip(P(top), soft(5, pg("180,168 250,168 250,210 168,210", F("#7c2c3b")))) + model + lips + h;
    const feat = face.eye(142.4, -1, "#5b7f4d") + face.eye(177.6, 1, "#4c6b42") + face.brow(142.4, -1, "#4a2f28") + face.brow(177.6, 1, "#3a2320") + G('color="#6e362f"', face.nose) + tap("145,134 153,132.6 160,134.2 167,132.6 175,134", 1.8, false, F("#5e2529"));
    p[4][2].u = lay(bl(hr, F("#5a3a30"))); p[4][2].d = feat;
    p[5][2].u = lay(soft(2.5, bl("121,80 130,58 146,46 162,40 186,48 199,68 204,96 194,76 180,58 160,52 140,60 128,82", F("#7a4538", 0.7))) + bl(hr, F("#4f3029")) + clip(bl(hr), strandsP.map((s, i) => tap(s, 7, false, F(["#7d5040", "#94634a", "#3a221f", "#6a4236", "#8a5a44"][i]))).join("") + ["132,22 112,56 106,96", "144,14 122,34 116,62", "186,16 208,46 214,84", "108,120 108,144 104,168", "208,120 206,146 212,170"].map((s, i) => tap(s, 3, false, F(["#c08a62", "#b27a56", "#6a4236", "#94634a", "#3a221f"][i]))).join(""))) + soft(3, E(144, 62, 12, 7, -20, F("#ffe6cc", 0.5)) + E(130, 106, 7, 5, 0, F("#ffdcc0", 0.6))) + soft(1, E(157, 113, 2.6, 3.6, 0, F("#fff3e4", 0.95)) + E(155, 138, 5, 1.2, 0, F("#ffd9cf", 0.9)) + E(156, 103, 1.6, 9, 0, F("#ffe3ca", 0.7)));
    p[5][2].d = feat;
  }

  /* ---- 37. cabin by the lake ---- */
  const nS = lin(0, 0, 0, 118, [0, "#0c1437"], [0.6, "#1f3a6b"], [1, "#3f7a8f"]), nL = lin(0, 116, 0, 200, [0, "#346b80"], [0.4, "#193a5e"], [1, "#0a1330"]);
  const st2 = (() => { const r = rng(55); let d = ""; for (let i = 0; i < 80; i++) d += C(r() * 320, r() * 80, 0.35 + r() * 0.8, F("#fff", 0.4 + r() * 0.6)); return d; })();
  const aur = (() => { const band = (pts, c, h, o) => { const w = K.walk(pts, 14); let d = ""; for (let i = 0; i < w.length - 1; i++) { const [x, y] = w[i], hh = h * (0.7 + 0.3 * Math.sin(i * 0.9) * Math.cos(i * 0.37)); d += pg([[x, y], [w[i + 1][0] + 1, w[i + 1][1]], [w[i + 1][0] + 5, y - hh], [x + 3, y - hh]], F(c, (o * (0.65 + 0.35 * Math.sin(i * 0.7))).toFixed(2))); } return d; }; return soft(5, band("-10,70 50,58 100,76 160,60 220,74 270,52 330,60", "#7fe8b8", 40, 0.6)) + soft(3, band("-10,72 50,60 100,78 160,62 220,76 270,54 330,62", "#a5f5c8", 16, 0.7)) + soft(8, band("-10,44 60,30 130,46 200,30 280,28 330,34", "#9a7be0", 30, 0.45)); })();
  const mA = ridge(41, 112, 52, 7, 0.3), mB = ridge(63, 116, 26, 9, 0.3), cl2 = (p) => p.concat([[330, 118], [-10, 118]]);
  const snow = clip(pg(cl2(mA)), pg(mA.map(([x, y]) => [x, y - 2]).concat(mA.slice().reverse().map(([x, y], i) => [x - 5, y + 6 + (i % 3) * 4])), F("#a9c6de", 0.75)));
  const shore = "-10,122 60,118 130,121 170,124 200,130 170,134 90,136 40,142 -10,146";
  const cabin = (k) => { const wood = k ? "#5d3a2e" : PAPER, wd2 = k ? "#3d2622" : PAPER, roof = k ? "#2a2338" : PAPER, a = k ? 'stroke="#1b1424" stroke-width="1"' : ""; return pg("64,96 64,126 104,128 104,96", `fill="${wood}" ${a}`) + pg("104,96 104,128 132,124 132,96 118,78", `fill="${wd2}" ${a}`) + pg("58,98 74,76 118,76 104,98", `fill="${roof}" ${a}`) + pg("118,76 137,98 131,99 118,83 106,98 102,98", `fill="${k ? "#d5e3ee" : PAPER}" ${a}`) + R(84, 66, 8, 13, `fill="${wd2}" ${a}`) + (k ? [101, 106, 111, 116, 121].map((y) => L(64, y, 104, y + 0.4, 'stroke="#3d2622" stroke-width=".9"')).join("") + pg("58,98 74,76 118,76 113,83 78,83 68,98", F("#d5e3ee")) : "") + R(71, 103, 11, 10, `fill="${k ? "#ffd574" : PAPER}" ${a}`) + R(88, 106, 9, 21.4, `fill="${k ? "#7a4a33" : PAPER}" ${a}`) + pg("113,103 123,102.5 123,112 113,113", `fill="${k ? "#ffc45c" : PAPER}" ${a}`) + (k ? L(76.5, 103, 76.5, 113, 'stroke="#3d2622" stroke-width="1"') + L(71, 108, 82, 108, 'stroke="#3d2622" stroke-width="1"') + L(118, 103, 118, 112.5, 'stroke="#3d2622" stroke-width="1"') : ""); };
  const jetty = (k) => pg("128,128 140,126 196,146 180,150", k ? 'fill="#5b4238" stroke="#1b1424" stroke-width="1"' : `fill="${PAPER}"`) + [[182, 149], [194, 146], [158, 141]].map(([x, y]) => L(x, y, x, y + 9, k ? 'stroke="#1b1424" stroke-width="2.4"' : "")).join("");
  const pinesB = [[14, 126, 46], [30, 122, 62], [48, 123, 44], [146, 122, 40], [160, 124, 28]], pinesF = [[290, 206, 150], [262, 208, 96], [314, 206, 110]];
  const smoke = (o) => soft(2, tap("88,64 82,52 92,42 84,28 94,14", 7, false, F("#d3dfea", o)));
  const warm = soft(7, E(77, 110, 18, 12, 0, F("#ffb84d", 0.65)) + E(118, 108, 15, 11, 0, F("#ffb84d", 0.55))), mir = (s) => G('transform="translate(0 252) scale(1 -1)"', s);
  const lakeRef = clip(pg("-10,146 40,142 90,136 170,134 200,130 170,124 330,117 330,200 -10,200"), G('opacity=".5"', soft(1.6, mir(aur + pg(cl2(mA).map(([x, y]) => [x, y + 16]), F("#2d4f78")) + pinesB.map(([x, y, h]) => pine(x, y + 4, h, F("#0d2233"))).join("")))));
  const streaks = soft(1.8, [[76, 151, 5, 17], [118, 148, 4.5, 15]].map((e) => E(...e, 0, F("#ffc861", 0.85))).join(""));
  const rp = (() => { const r = rng(19); let d = ""; for (let i = 0; i < 40; i++) { const t = r(), y = 136 + t * 62, w = 10 + t * 40, x = r() * 320; d += tap([[x, y], [x + w / 2, y + 0.6], [x + w, y]], 0.9 + t * 1.3, false, F(i % 3 ? "#8fd9c4" : "#0a1330", 0.4)); } return d + [142, 148, 154, 160, 166].map((y, i) => tap([[66 - i, y], [77, y + 0.5], [88 + i, y]], 1.6, false, F("#ffe2a0", 0.8)) + tap([[110 - i, y - 2], [118, y - 1.5], [127 + i, y - 2]], 1.4, false, F("#ffe2a0", 0.7))).join(""); })();
  lessons.push({
    id: "cabin", ch: 11, t: "Finished drawing: a cabin under the northern lights", min: 45,
    why: "Your last project uses nearly the whole course: thumbnail, perspective, layers, trees, reflections, glow and warm against cool. Work from back to front and don't rush. Save in between with Save to gallery.",
    steps: [
      ["Plan the big shapes", "Horizon above the middle, cabin on the left third, tall trees on the right to close the picture. Everything stays loose and light. Try two or three small versions first.", { g: L(0, 117, 320, 117) + L(106.7, 0, 106.7, 200, dash) + L(213.3, 0, 213.3, 200, dash) + pl(mA) + cv("-10,146 40,142 90,136 170,134 200,130 170,124") + pinesF.map((a) => pine(...a, "")).join(""), d: R(64, 78, 68, 50) }],
      ["Draw the cabin", "It is a box with a roof, seen from the corner. Add the chimney, door, windows and a small jetty that leads into the water.", { d: cabin() + jetty(), drop: "d" }],
      ["Night sky and northern lights", "Paint the sky from almost black to blue-green. Then pull soft green strokes upward from a wavy line, brightest at the lower edge, with a touch of purple above. Add stars.", { drop: "all", u: nS.def + R(0, 0, 320, 120, nS.f) + st2 + aur }],
      ["Mountains and far trees", "Two layers: pale blue at the back with snow on the peaks, darker in front. Then a dark row of pines on the shore around the place for the cabin.", { u: pg(cl2(mA), F("#4a6f96")) + snow + pg(cl2(mB), F("#24486a")) + pinesB.map((a) => pine(...a, F("#0d2233"))).join("") }],
      ["The lake is a mirror", "Fill the water with the darkened sky colours. Copy mountains, trees and lights upside down, softer and darker than the real ones.", { u: nL.def + R(0, 117, 320, 83, nL.f) + lakeRef + bl(shore, F("#15303a")) + tap("-10,124 60,119 130,122 196,129", 3, false, F("#b8cfdd", 0.8)) }],
      ["Cabin with warm windows", "Paint the cabin in dark browns with snow on the roof. Then the most important colour of the whole picture: yellow windows. That small warm spot in a cold world is your focal point.", { u: streaks + jetty(1) + cabin(1) + warm + smoke(0.55) }],
      ["Dark foreground, last lights", "Add the large pines on the right in nearly black. Break the reflections with level ripples and draw light streaks below the windows. Step back, squint and stop. This one belongs in your gallery.", { u: rp + bl("230,200 250,186 290,180 330,176 330,206 230,206", F("#070d20")) + pinesF.map((a) => pine(...a, F("#070d20"))).join("") + tap("250,187 290,181 326,177", 2.4, false, F("#7fa3b8", 0.6)) }]
    ],
    wrong: ["Every window, star and tree equally bright. The cabin must win.", "Giving up halfway. Every painting has an ugly stage in the middle. Keep going until the last step."],
    task: "Now make a picture that is completely yours. Pick a place you love, make four thumbnails and use the lessons you need. You have all the tools."
  });
})();
