/* Chapter 1: lines and shapes */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { sp, walk, P, cv, bl, pl, pg, L, E, C, R, arc, T, F, dot, dash, thin, arrow, G, clip, lin, hatch, tap, rng, INK, PAPER } = K;
  chapters.push({ id: 1, em: "✏️", t: "Lines and shapes", d: "Get a steady hand and learn to see the simple shapes inside everything." });

  /* ---- 1. lines ---- */
  const leaf = "78,168 52,130 50,88 84,40 112,84 112,128 78,168";
  const scratchy = (s, seed) => { const r = rng(seed), w = walk(s, 12); let d = ""; for (let i = 0; i < w.length - 6; i += 3) { const j = () => (r() - 0.5) * 6; d += `M${w[i][0] + j()} ${w[i][1] + j()}L${w[i + 6][0] + j()} ${w[i + 6][1] + j()}`; } return P(d, 'stroke-width="1.4"'); };
  const shift = (s, dx) => K.pts(s).map((p) => [p[0] + dx, p[1]]);
  const vein = (dx) => cv(shift("80,166 80,120 84,44", dx)) + [[140, 56, 116, 108, 118], [120, 53, 92, 111, 94], [98, 60, 72, 105, 72]].map(([y, x1, y1, x2, y2]) => cv([[80 + dx, y], [(80 + x1) / 2 + dx, (y + y1) / 2 + 3], [x1 + dx, y1]], thin) + cv([[81 + dx, y], [(81 + x2) / 2 + dx, (y + y2) / 2 + 3], [x2 + dx, y2]], thin)).join("");
  lessons.push({
    id: "lines", ch: 1, t: "Draw one sure line", min: 5,
    why: "This is the one habit that makes every drawing look better straight away. Beginners often build a line from many short, hairy strokes. One smooth stroke looks far more confident, even when it lands a little off.",
    steps: [
      ["Put down two dots", "The dots are your start and finish. Decide where the line goes before you draw it.", { d: dot(45, 130, 4) + dot(275, 66, 4) }],
      ["Rehearse in the air", "Move from dot to dot two or three times without touching the screen. Use your whole arm for long lines, not just your fingers. Look at the dot you are going to, not at your hand.", { g: L(45, 130, 275, 66, dash) + arrow(90, 100, 230, 61, dash) }],
      ["Draw it in one go", "Now make the same movement and touch down. Keep your speed even. If you miss the dot a little, leave it. Never go back over it to repair it.", { ink: true, d: L(45, 130, 275, 66) }],
      ["Add neighbours", "Draw more lines next to the first with the same gap between them. This is real practice: later you use rows like these for shading.", { d: [1, 2, 3, 4].map((i) => L(45 + i * 3, 130 + i * 13, 275 + i * 3, 66 + i * 13)).join("") }],
      ["Do the same with curves", "Rehearse the curve, then draw it through the dots in one movement. Curves come from the elbow and shoulder. Slow drawing makes them wobble.", { drop: "all", g: [[40, 60], [120, 38], [200, 66], [280, 44], [40, 150], [120, 96], [200, 96], [280, 150]].map((p) => dot(p[0], p[1], 3)).join(""), d: cv("40,60 120,38 200,66 280,44") + cv("40,150 120,96 200,96 280,150") }],
      ["Use it: one leaf, two ways", "Both leaves have the same shape. The left one is made of nervous little strokes. The right one uses one stroke for each side. Draw the right one, then add the veins with quick single strokes.", { drop: "all", g: T(62, 188, "hairy strokes") + T(206, 188, "one stroke per side"), d: scratchy(leaf, 7) + G("", tap(shift("78,168 52,130 50,88 84,40", 160), 4.5) + tap(shift("84,40 112,84 112,128 78,168", 160), 4.5) + vein(160)) }]
    ],
    wrong: ["Drawing slowly to be careful. That is what makes lines shake.", "Fixing a line by going over it. Undo and try again, or carry on."],
    task: "Fill one page with 20 straight lines and 10 curves, dot to dot. Then draw five leaves with one stroke for each side."
  });

  /* ---- 2. simple shapes: a bird ---- */
  const bird = "91,64 104,49 122,48 137,62 160,73 195,86 232,78 274,64 277,79 240,100 212,120 190,142 160,152 130,145 111,124 99,100 91,82";
  const wing = "150,94 180,92 222,110 238,104 212,124 180,128 157,117";
  const legs = L(158, 152, 153, 172) + L(178, 148, 176, 172) + pl("145,174 153,171 161,175") + pl("168,175 176,171 184,175");
  lessons.push({
    id: "shapes", ch: 1, t: "See the simple shapes: a bird", min: 8,
    why: "Nobody draws a bird by starting with feathers. You start with two circles and a triangle. Any subject gets easy once you ask: which circle, box or triangle is hiding in there?",
    steps: [
      ["The body is an egg", "Draw a big egg shape, tilted a little. Use the light pencil and press lightly. These first shapes are only scaffolding.", { g: E(158, 110, 50, 39, 8) }],
      ["The head is a circle", "Put a smaller circle at the top left. Let it overlap the body, because birds hardly have a neck. The head is about half as wide as the body.", { g: C(114, 73, 25) }],
      ["Tail and beak are triangles", "Add a long thin triangle for the tail and a tiny one for the beak. Stand back and look: it is already a bird.", { g: pg("196,84 276,62 278,80 200,118") + pg("91,67 72,74 91,80") }],
      ["Join them with one outline", "Switch to the dark pen. Go around the outside in long smooth curves, and round off the places where two shapes meet.", { d: bl(bird) + pl("91,67 72,74 91,80") }],
      ["Add the few details that matter", "An eye, a folded wing, two legs and a branch. Place the eye just above the line of the beak. Leave a white spot in it and the bird looks alive.", { ink: true, d: C(107, 69, 3.6, 'fill="currentColor"') + bl(wing) + cv("172,104 200,112 224,108", thin) + cv("170,112 192,118 212,117", thin) + legs, o: C(105.8, 67.6, 1.3, F("#fff")) + cv("50,177 130,174 200,176 290,170", 'stroke-width="4"') }],
      ["Give it colour", "Fill the body first, then the breast, then the wing in a darker tone. Three colours are enough. You just drew a robin.", { u: clip(bl(bird), R(60, 30, 230, 140, F("#a9927a")) + bl("90,60 108,62 124,84 134,112 158,130 176,150 120,156 84,110", F("#ee7f4b")) + bl("150,136 186,126 214,116 196,150 160,160", F("#f3e6d6"))) + bl(wing, F("#7d6750")) + pg("91,67 72,74 91,80", F("#5b4a3c")) }]
    ],
    wrong: ["Starting with details such as the eye, and running out of space for the body.", "Pressing hard on the first shapes, so you can't hide them later."],
    task: "Look around you and pick three objects. Draw each one with no more than five simple shapes, then join the outline."
  });

  /* ---- 3. measuring: bottle and lemon ---- */
  const bottle = "M117 27L117 56C117 74 99 74 99 94L99 162Q99 170 107 170L143 170Q151 170 151 162L151 94C151 74 133 74 133 56L133 27Z";
  const lemon = "170,148 178,146 188,128 206,121 226,127 238,142 247,146 238,152 226,166 206,170 187,163 178,151";
  lessons.push({
    id: "measure", ch: 1, t: "Measure before you draw: bottle and lemon", min: 10,
    why: "When a drawing looks wrong, the sizes are usually off, not the details. Artists check sizes against each other all the time: how many lemons tall is the bottle? It takes ten seconds and saves the whole drawing.",
    steps: [
      ["Draw the boxes they fit in", "Make a tall box for the bottle and a small one for the lemon. Get these right and nothing can go badly wrong afterwards.", { g: R(99, 20, 52, 150) + R(170, 120, 77, 50) + L(40, 170, 290, 170) }],
      ["Compare one thing with another", "Hold your pencil at arm's length, close one eye and measure the lemon with your thumb. How often does it fit in the bottle? Here, exactly three times.", { g: [20, 70, 120, 170].map((y) => L(78, y, 90, y)).join("") + L(84, 20, 84, 170) + T(66, 49, "1") + T(66, 99, "2") + T(66, 149, "3") }],
      ["Find middles and landmarks", "Draw a line down the centre of the bottle, so both sides can match. Then mark where the neck ends: a third of the way down.", { g: L(125, 12, 125, 178, dash) + L(99, 70, 151, 70, dash) + L(208, 114, 208, 176, dash) }],
      ["Block in with straight lines", "Use only straight lines for now. Straight lines make it easy to see if an angle or a width is wrong, and easy to fix.", { d: pg("117,20 133,20 133,58 151,84 151,170 99,170 99,84 117,58") + pg("172,147 188,126 208,120 230,127 246,147 230,165 208,170 188,164") }],
      ["Round it off", "Draw the real outline over the straight one. Check the left and right side of the bottle against the centre line.", { drop: "gd", d: P(bottle) + R(114, 20, 22, 8, "", 3) + bl(lemon), g: L(125, 12, 125, 178, dash) }],
      ["Finish with label, colour and shadow", "Colour first, then a darker tone on the right side of both objects. Shadows on the table make them stand instead of float.", { ink: true, u: E(166, 172, 80, 7, 0, F("#d9d2c3")) + E(232, 172, 44, 6, 0, F("#d9d2c3")) + clip(P(bottle), R(90, 10, 70, 170, F("#7fae8d")) + R(135, 10, 30, 170, F("#5e8f70")) + R(104, 84, 5, 74, F("#c8e2cf"), 2)) + R(114, 20, 22, 8, F("#c9a24b"), 3) + clip(bl(lemon), R(160, 110, 100, 70, F("#f6d54a")) + bl("176,158 200,162 226,152 238,136 260,150 230,180 180,176", F("#dfb02f")) + E(200, 134, 9, 5, -20, F("#fdf0ac"))), d: P("M99 106Q125 112 151 106M99 144Q125 150 151 144"), o: P("M113 124L137 124M117 132L133 132", 'stroke-width="1.4"') }]
    ],
    wrong: ["Drawing one object completely, then finding out the next one doesn't fit.", "Guessing sizes. Pick one object as your ruler and measure the others with it."],
    task: "Put a bottle or glass next to a piece of fruit. Measure how often the fruit fits in the height and the width, then draw both."
  });

  /* ---- 4. ellipses: Saturn ---- */
  const rot = (s) => G('transform="rotate(-16 160 100)"', s);
  const ring = (y0, y1, a) => P(`M58 100A102 25 0 0 ${y0} 262 100L236 100A76 16 0 0 ${y1} 84 100Z`, a);
  const edge = (up) => P(`M58 100A102 25 0 0 ${up} 262 100M84 100A76 16 0 0 ${up} 236 100`);
  const back = lin(58, 0, 262, 0, [0, "#f3dcae"], [0.2, "#b98f5e"], [0.8, "#b98f5e"], [1, "#f3dcae"]);
  const stars = [[40, 40], [70, 160], [270, 34], [288, 150], [110, 26], [230, 178], [34, 104], [252, 60]];
  lessons.push({
    id: "ellipses", ch: 1, t: "Circles and ellipses: a planet", min: 8,
    why: "An ellipse is a circle seen from the side. You need it for cups, plates, wheels, hats and eyes, so it pays to get it smooth. A planet with a ring is good practice, because it needs a clean circle and four ellipses.",
    steps: [
      ["Aim at a box", "Draw a light square and mark the middle of each side. A circle touches a square in exactly those four places.", { g: R(114, 54, 92, 92) + L(160, 48, 160, 152, dash) + L(108, 100, 212, 100, dash) }],
      ["Go around twice", "Rehearse the circle in the air, then go around it two times without stopping. The two rounds even each other out. Hold Shift with the ellipse tool if you want it perfect.", { d: C(160, 100, 46) + E(160.5, 99.5, 45, 47, 20, 'stroke-width="1"') }],
      ["Tilt an axis", "Draw a slanted line through the centre and a second line straight across it. An ellipse is always the same on both sides of these two lines.", { ink: true, g: rot(L(46, 100, 274, 100, dash) + L(160, 40, 160, 160, dash)) }],
      ["Draw the ring as a flat ellipse", "Make it long and thin. The two ends are round, never pointed like a lemon. Test each quarter: do all four look the same?", { d: rot(E(160, 100, 102, 25)) }],
      ["Add the inside edge", "Draw a smaller ellipse inside the first. The band looks widest left and right, and narrow in front, because you look at it from the side.", { d: rot(E(160, 100, 76, 16)) }],
      ["Decide what is in front", "The front of the ring covers the planet, and the planet covers the back. Rub out the lines that would be hidden. This is what makes it look deep.", { drop: "all", d: rot(edge(1)) + C(160, 100, 46, `fill="${PAPER}"`) + rot(ring(0, 1, F(PAPER)) + edge(0)) }],
      ["Paint it", "Follow the tilt of the ring with a few soft bands on the planet. Make the right side darker and add stars.", { drop: "all", u: R(0, 0, 320, 200, F("#1b2145")) + stars.map(([x, y], i) => C(x, y, i % 3 ? 1.1 : 1.9, F("#fff3cf"))).join("") + back.def + rot(ring(1, 0, back.f)) + clip(C(160, 100, 46), R(110, 50, 100, 100, F("#f0b46a")) + rot(E(160, 74, 70, 10, 0, F("#f8cf92")) + E(160, 98, 70, 7, 0, F("#d98f4c")) + E(160, 126, 70, 9, 0, F("#f6c582"))) + P("M172 40A62 62 0 0 1 172 160L230 160L230 40Z", F("#7a3f3a", 0.38))) + rot(ring(0, 1, F("#f3dcae")) + P("M71 100A89 20.5 0 0 0 249 100", 'stroke="#c79a62" stroke-width="1.6"')), o: "" }]
    ],
    wrong: ["Pointed ends. Even a very thin ellipse is rounded at the tips.", "Drawing it in small pieces. One flowing movement is always rounder."],
    task: "Fill a page with boxes of different widths and fit one ellipse in each. Then draw your own planet with a differently tilted ring."
  });
})();
