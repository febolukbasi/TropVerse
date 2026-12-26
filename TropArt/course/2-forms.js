/* Chapter 2: from flat shapes to solid forms */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { sp, P, cv, bl, pl, pg, L, E, C, R, el, arc, T, F, dot, dash, thin, G, clip, lin, rad, hatch, tap, limb, cam, PAPER } = K;
  chapters.push({ id: 2, em: "🧊", t: "Solid forms", d: "Turn flat shapes into things that look like you could pick them up." });

  /* ---- 5. box ---- */
  const cm = cam({ x: 160, y: -6, f: 300, eye: 2.4, turn: 38, back: 5.2 });
  const S = 0.85, H = 1.25; // half width, height
  const q = (x, y, z) => cm(x * S, y, z * S);
  const A = q(-1, H, -1), B = q(-1, H, 1), Cc = q(1, H, -1), D = q(1, H, 1), A0 = q(-1, 0, -1), B0 = q(-1, 0, 1), C0 = q(1, 0, -1), D0 = q(1, 0, 1);
  const ln = (a, b, t) => L(a[0], a[1], b[0], b[1], t);
  const far = (a, b, k = 1.7) => ln(b, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dash);
  const w = 0.2;
  const ribbon = pg([q(-1, 0, -w), q(-1, H, -w), q(1, H, -w), q(1, H, w), q(-1, H, w), q(-1, 0, w)]);
  const rib1 = [q(-1, H, -w), q(1, H, -w), q(1, H, w), q(-1, H, w)], rib2 = [q(-w, H, -1), q(-w, H, 1), q(w, H, 1), q(w, H, -1)];
  const rib3 = [q(-1, 0, -w), q(-1, H, -w), q(-1, H, w), q(-1, 0, w)], rib4 = [q(-w, 0, -1), q(-w, H, -1), q(w, H, -1), q(w, 0, -1)];
  const mid = q(0, H, 0), bow = (s) => bl([[mid[0], mid[1]], [mid[0] + s * 20, mid[1] - 22], [mid[0] + s * 40, mid[1] - 20], [mid[0] + s * 34, mid[1] - 3]], `fill="#f4c542"`);
  lessons.push({
    id: "box", ch: 2, t: "A box you could pick up", min: 10,
    why: "The box is the most useful form there is. Houses, cars, books, phones, heads and feet all start as one. If you can draw a box from any side, you can draw a room full of things.",
    steps: [
      ["Start with a Y", "Draw the corner that is closest to you: one line straight down and two lines going up and away. That single Y already shows three sides.", { d: ln(A, A0) + ln(A, B) + ln(A, Cc) }],
      ["Add the two sides", "Draw a line straight down from each end. They are a little shorter than the middle one, because they are further away.", { d: ln(B, B0) + ln(Cc, C0) }],
      ["Close the bottom", "Join the lower ends. Compare each bottom line with the top line above it: they are almost parallel, but slowly move towards each other.", { d: ln(A0, B0) + ln(A0, C0) }],
      ["Close the lid", "Draw the last two edges of the top. Each one runs with the edge on the opposite side of the lid.", { d: ln(B, D) + ln(Cc, D) }],
      ["Check it with long lines", "Stretch the edges with a light pencil. Lines that go the same way must come closer together in the distance. If they spread apart, the box looks broken.", { g: far(A, B) + far(A0, B0) + far(Cc, D) + far(A, Cc) + far(A0, C0) + far(B, D) }],
      ["Make each side a different tone", "Leave the top light, make one side middle and one side dark. This one trick gives you solid form without any careful shading.", { ink: true, u: pg([A, B, D, Cc], F("#fbe3dc")) + pg([A, B, B0, A0], F("#e58a78")) + pg([A, Cc, C0, A0], F("#c25a4e")) + pg([A0, C0, [C0[0] + 46, C0[1] + 4], [A0[0] + 66, A0[1] + 6]], F("#d8d2c6")) }],
      ["Wrap it up", "A ribbon follows the same edges as the box. Keep its lines running with the sides, and finish with a bow. A plain box became a present.", { drop: "ud", u: pg([A0, C0, [C0[0] + 46, C0[1] + 4], [A0[0] + 66, A0[1] + 6]], F("#d8d2c6")) + pg([A, B, D, Cc], F("#f0a596")) + pg([A, B, B0, A0], F("#e07f6c")) + pg([A, Cc, C0, A0], F("#c25a4e")) + pg(rib1, F("#ffe08a")) + pg(rib2, F("#ffe08a")) + pg(rib3, F("#f4c542")) + pg(rib4, F("#d9a421")), d: pg([A, B, D, Cc]) + pl([B, B0, A0, C0, Cc]) + ln(A, A0) + G(thin, pg(rib1) + pg(rib2) + pg(rib3) + pg(rib4)) + bow(-1) + bow(1) + E(mid[0], mid[1] - 4, 7, 6, 0, 'fill="#f4c542"') }]
    ],
    wrong: ["Back edges that are longer than front edges. Further away always means smaller.", "Side edges that lean. For now, keep all upright lines perfectly vertical."],
    task: "Draw five boxes from the Y: one flat like a book, one tall like a fridge, one seen from high above. Turn one of them into a real object."
  });

  /* ---- 6. cylinder: mug ---- */
  const cup = "M104 62L108 150A42 15 0 0 0 192 150L196 62";
  const handleO = "195,80 226,74 240,96 230,124 193,136", handleI = "195,92 218,88 227,100 219,116 194,123";
  const handle = P(sp(handleO) + "L194 123" + sp(K.pts(handleI).reverse()).replace("M", "L") + "Z", `fill="${PAPER}"`);
  lessons.push({
    id: "mug", ch: 2, t: "Cylinders: a mug of coffee", min: 10,
    why: "Mugs, trees, lamps, arms and legs are all cylinders. The secret is in the two ellipses: the lower one is a bit rounder than the top one, because you look down on it more.",
    steps: [
      ["Centre line and box", "Draw a vertical line for the middle and a light box around it. Everything you draw next is the same left and right of that line.", { g: L(150, 36, 150, 176, dash) + R(104, 62, 92, 88) }],
      ["Two ellipses", "Put a thin ellipse at the top and a rounder one at the bottom. Draw them all the way around, even the part you won't see later.", { g: E(150, 150, 42, 15), d: E(150, 62, 46, 12) }],
      ["Join the sides", "Connect the outer ends with two straight lines. Only the front half of the bottom ellipse stays visible.", { d: P(cup) }],
      ["Attach the handle", "Think of a flat C shape. Draw the outside curve first, then the inside one. It touches the mug in two places, one above the other.", { ink: true, d: handle }],
      ["Give the rim some thickness", "Draw a second ellipse just inside the first. Then add the coffee as an ellipse lower down, where you only see the front part disappear behind the rim.", { d: E(150, 62.6, 41, 9.6) + clip(E(150, 62.6, 41, 9.6), E(150, 68, 40, 9.6)) }],
      ["Shade around the form", "Make the right side darker and let the shading follow the curve. Fill the coffee dark brown and leave a small light edge. Add steam with two lazy S curves.", { u: E(178, 162, 66, 10, 0, F("#d8d2c6")) + (() => { const g = lin(104, 0, 196, 0, [0, "#7fb4c9"], [0.25, "#a9d3e2"], [0.7, "#5f9bb3"], [0.92, "#437a92"], [1, "#5790a8"]); return g.def + P(cup + "A46 12 0 0 1 104 62Z", g.f) + P(sp(handleO) + "L194 123" + sp(K.pts(handleI).reverse()).replace("M", "L") + "Z", F("#5f9bb3")); })() + E(150, 62, 46, 12, 0, F("#cfe8f0")) + clip(E(150, 62.6, 41, 9.6), R(100, 40, 100, 40, F("#6f9fb3")) + E(150, 68, 40, 9.6, 0, F("#5a3826")) + E(140, 69, 18, 3, 0, F("#8a5b40"))), drop: "d", d: P(cup) + E(150, 62, 46, 12) + E(150, 62.6, 41, 9.6, 0, thin) + P(sp(handleO)) + P(sp(handleI)), o: G('opacity=".55"', tap("138,46 130,36 144,26 134,12", 4) + tap("162,46 154,34 170,24 160,8", 4)) }]
    ],
    wrong: ["A flat bottom. If you can see into the top, the bottom must be curved too.", "Corners where the sides meet the ellipse. The line flows into the curve without a kink."],
    task: "Draw a tin can, a drinking glass and a candle. Same steps, different heights and widths."
  });

  /* ---- 7. contour lines: pumpkin ---- */
  const lobes = [[118, 116, 34, 42, 8], [202, 116, 34, 42, -8], [138, 119, 31, 48, 4], [182, 119, 31, 48, -4], [160, 122, 25, 50, 0]];
  const stem = "152,76 154,58 146,44 158,38 168,52 170,76";
  const curl = "170,70 196,56 214,66 204,78 196,66 220,50 240,60";
  lessons.push({
    id: "contour", ch: 2, t: "Make it feel round: a pumpkin", min: 10,
    why: "A circle is flat until you draw something across it. Lines that bend around a form tell the eye how the surface turns. These are called contour lines, and they work for apples, faces, hills and muscles.",
    steps: [
      ["Start with a squashed ball", "Draw a wide ellipse. Add a small flat ellipse near the top for the dent where the stem grows.", { g: E(160, 118, 76, 50) + E(160, 77, 20, 6) }],
      ["Wrap lines around it", "Draw curves from the dent down to the bottom. The one in the middle is straight. The further to the side, the more it bends. This is what makes it round.", { g: [22, 48, 66].map((x) => arc(160, 120, x, 46, -90, 90) + arc(160, 120, x, 46, 90, 270)).join("") + L(160, 77, 160, 168) }],
      ["Draw the middle segment", "Use the dark pen. The segment in front is a tall egg shape. It is the only one you see completely.", { d: E(...lobes[4], `fill="${PAPER}"`) }],
      ["Tuck the others behind it", "Each next segment peeks out from behind the last one. They get narrower towards the sides, because they turn away from you.", { drop: "d", d: lobes.map((l) => E(...l, `fill="${PAPER}"`)).join("") }],
      ["Add stem and curl", "The stem is a bent cylinder that gets wider at the bottom. Add a loose curl in one quick stroke.", { ink: true, d: bl(stem, `fill="${PAPER}"`) + cv(curl) + cv("158,74 159,58 154,46", thin) }],
      ["Colour and shade each segment", "Fill with orange. Then make every segment dark along its edges and light in the middle, as if each is its own little ball.", { drop: "d", u: E(172, 170, 88, 9, 0, F("#d8d2c6")), d: lobes.map((l, i) => { const g = rad(l[0] - 6, l[1] - 18, l[3] * 1.05, [0, "#ffb45c"], [0.55, "#f28a2e"], [1, i === 1 || i === 3 ? "#b9520f" : "#cf6618"]); return g.def + E(...l, `fill="${g.f.slice(6, -15)}"`); }).join("") + bl(stem, 'fill="#7c9a4d"') + cv(curl, 'stroke="#5f7d36"') + cv("158,74 159,58 154,46", thin) }]
    ],
    wrong: ["Straight lines across a round form. They make it flat again.", "Making every segment the same width. The sides must look narrower."],
    task: "Draw a hot-air balloon, a shell or a wool hat, and show how round it is with contour lines only."
  });

  /* ---- 8. combine: robot ---- */
  const box = (x, y, w, h, d, c) => pg([[x, y], [x + d, y - d * 0.6], [x + w + d, y - d * 0.6], [x + w, y]], `fill="${c ? c[0] : PAPER}"`) + pg([[x + w, y], [x + w + d, y - d * 0.6], [x + w + d, y + h - d * 0.6], [x + w, y + h]], `fill="${c ? c[2] : PAPER}"`) + R(x, y, w, h, `fill="${c ? c[1] : PAPER}"`);
  const bot = (c) => ({
    body: box(118, 82, 66, 56, 22, c && ["#f7cf6b", "#f0b43c", "#c98a1f"]),
    head: R(150, 62, 12, 14, `fill="${c ? "#8a93a5" : PAPER}"`) + box(126, 32, 50, 36, 18, c && ["#d8eef0", "#9fd0d6", "#6da7b0"]),
    arms: limb([108, 92], [88, 122], 7, 6, `fill="${c ? "#8a93a5" : PAPER}"`) + limb([207, 86], [234, 62], 7, 6, `fill="${c ? "#8a93a5" : PAPER}"`) + C(110, 90, 9, `fill="${c ? "#e06a4e" : PAPER}"`) + C(205, 86, 9, `fill="${c ? "#e06a4e" : PAPER}"`) + C(85, 127, 11, `fill="${c ? "#e06a4e" : PAPER}"`) + C(238, 56, 11, `fill="${c ? "#e06a4e" : PAPER}"`),
    legs: [134, 170].map((x) => R(x - 7, 138, 14, 28, `fill="${c ? "#8a93a5" : PAPER}"`) + P(`M${x - 17} 178A17 14 0 0 1 ${x + 17} 178Z`, `fill="${c ? "#e06a4e" : PAPER}"`)).join(""),
    face: C(141, 48, 5.5, `fill="${c ? "#fff" : PAPER}"`) + C(161, 48, 5.5, `fill="${c ? "#fff" : PAPER}"`) + dot(142, 48, 2.4) + dot(162, 48, 2.4) + cv("142,59 151,62 160,59") + L(160, 26, 160, 14) + C(160, 11, 3.6, `fill="${c ? "#e06a4e" : "currentColor"}"`) + R(128, 92, 30, 18, `fill="${c ? "#fff6dd" : PAPER}"`, 3) + cv("131,104 137,97 143,106 149,98 155,103", thin) + C(170, 96, 3) + C(170, 107, 3) + [128, 138, 148, 158, 168].map((x) => L(x, 122, x + 5, 130, thin)).join("")
  });
  const b0 = bot(), b1 = bot(1);
  lessons.push({
    id: "robot", ch: 2, t: "Build anything from forms: a robot", min: 12,
    why: "Boxes, balls and cylinders are like building bricks. A robot is the best way to practise, because it can't look wrong. The same method later gives you people, cars and animals.",
    steps: [
      ["Plan it flat", "Sketch the size and place of each part with plain light shapes. Do the arms and legs have enough room? Change it now, while it costs nothing.", { g: R(118, 82, 66, 56) + R(126, 32, 50, 36) + C(85, 127, 11) + C(238, 56, 11) + L(110, 90, 88, 122) + L(205, 86, 234, 62) + R(127, 138, 14, 28) + R(163, 138, 14, 28) }],
      ["Turn the body into a box", "Keep the front flat. From three corners, draw short slanted lines, all in the same direction and the same length. Then join their ends.", { d: b0.body }],
      ["Do the same for the head", "Use the same slant, otherwise head and body seem to look in different directions. A short neck joins them.", { d: b0.head }],
      ["Add arms and legs", "Arms are cylinders with a ball at each joint. Let one arm wave: an uneven pose has more life than two equal arms. Feet are half balls.", { ink: true, drop: "d", d: b0.legs + b0.body + b0.head + b0.arms }],
      ["Now the fun part", "Eyes, a mouth, an antenna, a screen and buttons. Put the details in groups and leave some areas empty, so there is somewhere to look first.", { d: b0.face }],
      ["Colour by form", "Use three tones for each box: light on top, middle in front, dark on the side. That makes your robot solid at once.", { drop: "d", u: E(170, 180, 70, 7, 0, F("#d8d2c6")), d: b1.legs + b1.body + b1.head + b1.arms + b1.face }]
    ],
    wrong: ["Slanted lines that go in different directions. Pick one slant for the whole drawing.", "Drawing buttons and bolts before the body stands."],
    task: "Design your own robot, or build a truck, a camera or a castle out of the same forms."
  });
})();
