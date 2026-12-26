/* Chapter 3: perspective. All points come from cam(), so lines meet exactly where they should. */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { P, cv, bl, pl, pg, L, E, C, R, T, F, dot, dash, thin, arrow, G, clip, lin, person, cam, PAPER } = K;
  chapters.push({ id: 3, em: "📐", t: "Perspective", d: "Make a flat page look deep, with roads, houses and people in the right size." });
  const ln = (a, b, t) => L(a[0], a[1], b[0], b[1], t);

  /* ---- 9. one point: road ---- */
  const p = cam({ x: 160, y: 80, f: 160, eye: 2.2 });
  const Z = [5, 9, 13, 17, 21, 25, 29], H = 4.4, X = -4.2;
  const pole = (z, a = "") => ln(p(X, 0, z), p(X, H, z), `stroke-width="${(18 / z).toFixed(1)}" ${a}`) + ln(p(X - 0.55, H - 0.5, z), p(X + 0.55, H - 0.5, z), `stroke-width="${(11 / z).toFixed(1)}" ${a}`);
  const mark = (z) => pg([p(-0.09, 0, z), p(0.09, 0, z), p(0.09, 0, z + 1.4), p(-0.09, 0, z + 1.4)], 'fill="currentColor" stroke="none"');
  const marks = [3.1, 5.9, 8.7, 11.5, 14.3, 17.1, 20, 23, 26];
  const tree = (z, c) => { const a = p(4.4, 0, z), b = p(4.4, 1.6, z), t = p(4.4, 3, z), r = (160 * 1.35) / z; return (c ? ln(a, b, `stroke="#6e4f37" stroke-width="${(26 / z).toFixed(1)}"`) + E(t[0], t[1], r, r * 1.15, 0, F(c)) + E(t[0] - r * 0.25, t[1] - r * 0.3, r * 0.55, r * 0.6, 0, F("#8fc272")) : ln(a, b) + E(t[0], t[1], r, r * 1.15, 0, `fill="${PAPER}"`)); };
  const TZ = [27, 23, 19, 15, 11, 7.5];
  const near = p(-2, 0, 2.93), nearR = p(2, 0, 2.93), vp = [160, 80];
  const hills = "0,80 0,66 40,56 86,68 120,60 160,72 206,54 250,66 290,58 320,66 320,80";
  lessons.push({
    id: "road", ch: 3, t: "One vanishing point: a road into the distance", min: 12,
    why: "When you look down a straight road, everything that runs away from you heads for one single point. Learn this once and you can draw roads, corridors, railways, streets and rooms.",
    steps: [
      ["Horizon and vanishing point", "Draw a level line across the page. This is your eye level. Put one dot on it. Everything that runs straight away from you will aim at that dot.", { g: L(0, 80, 320, 80), d: dot(160, 80, 3.5) + T(168, 75, "vanishing point") }],
      ["Draw the road", "Draw two lines from the dot to the bottom of the page. That's all a road is: a triangle.", { drop: "d", d: dot(160, 80, 2.5) + ln(vp, near) + ln(vp, nearR) }],
      ["Dashes that shrink", "Add the white stripes in the middle. Each next one is shorter, thinner and closer to the one before it. Shrinking gaps are what your eye reads as distance.", { d: marks.map(mark).join("") }],
      ["Place the first pole", "Draw one tall upright pole beside the road. From its top and its foot, draw light lines to the dot. Every pole of the same height fits exactly between those two lines.", { g: ln(p(X, H, 5), vp) + ln(p(X, 0, 5), vp), d: pole(5) }],
      ["Find the right gaps", "Draw the second pole by eye. Mark the middle of it. A line from the top of pole one through that middle hits the ground where pole three stands. Repeat for the next.", { g: ln(p(X, H, 5), p(X, 0, 13), dash) + ln(p(X, H, 9), p(X, 0, 17), dash) + dot(...p(X, H / 2, 9), 2.4) + dot(...p(X, H / 2, 13), 2), d: Z.slice(1).map((z) => pole(z)).join("") }],
      ["Do the same for trees", "Trees on the other side also get smaller towards the dot. Draw the farthest first, so the near ones cover them.", { ink: true, d: TZ.map((z) => tree(z)).join("") }],
      ["Finish the view", "Add hills on the horizon, grass, sky and the wires between the poles. Keep the far hills pale: that pushes them back.", (() => {
        const g = lin(0, 0, 0, 80, [0, "#8cc3e6"], [1, "#eaf4f3"]), wire = Z.slice(0, -1).map((z, i) => { const a = p(X, H - 0.5, z), b = p(X, H - 0.5, Z[i + 1]); return cv([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 22 / z], b], 'stroke-width=".9"'); }).join("");
        return { drop: "all", u: g.def + R(0, 0, 320, 82, g.f) + bl("210,30 226,20 244,24 256,18 274,28 270,36 220,37", F("#fff", 0.85)) + pg(hills, F("#a9c3cf")) + R(0, 80, 320, 120, F("#a7c778")) + pg([[0, 80], [0, 116], [160, 80]], F("#b9d48a")) + pg([vp, near, nearR], F("#6d7280")) + G('color="#f7f3e3"', marks.map(mark).join("")) + TZ.map((z) => tree(z, "#5f9a55")).join(""), d: ln(vp, near, thin) + ln(vp, nearR, thin) + Z.slice().reverse().map((z) => pole(z)).join("") + wire + cv([p(X, H - 0.5, 5), [6, 16], [-6, 12]], 'stroke-width=".9"') };
      })()]
    ],
    wrong: ["Drawing all stripes and poles the same size. Closer means bigger, always.", "Leaning poles. Upright things stay upright in this kind of view."],
    task: "Draw a railway, a long corridor or a row of shops with one vanishing point. Then move the dot to the left and try again."
  });

  /* ---- 10. two point: house ---- */
  const h = cam({ x: 150, y: 110, f: 146, eye: 1.6, turn: 42, back: 4.2 });
  const V1 = [150 - 146 * Math.tan((42 * Math.PI) / 180), 110], V2 = [150 + 146 / Math.tan((42 * Math.PI) / 180), 110];
  const n0 = h(0, 0, 0), n3 = h(0, 3, 0), r0 = h(5, 0, 0), r3 = h(5, 3, 0), l0 = h(0, 0, 3.6), l3 = h(0, 3, 3.6), pk = h(0, 4.6, 1.8), rg = h(5, 4.6, 1.8);
  const wx = (a, b, c, d) => [h(a, c, 0), h(b, c, 0), h(b, d, 0), h(a, d, 0)], wz = (a, b, c, d) => [h(0, c, a), h(0, c, b), h(0, d, b), h(0, d, a)];
  const win = (q, a) => { const m = (i, j) => [(q[i][0] + q[j][0]) / 2, (q[i][1] + q[j][1]) / 2]; return pg(q, a) + ln(m(0, 1), m(2, 3), thin) + ln(m(1, 2), m(3, 0), thin); };
  const door = wx(2.05, 2.95, 0, 2.15), wins = [wx(0.55, 1.5, 1, 2.1), wx(3.5, 4.45, 1, 2.1), wz(1.2, 2.4, 1, 2.1)];
  const chim = [[h(3.5, 4.15, 1.3), h(4.1, 4.15, 1.3), h(4.1, 5.3, 1.3), h(3.5, 5.3, 1.3)], [h(3.5, 4.15, 1.3), h(3.5, 4.6, 1.8), h(3.5, 5.3, 1.8), h(3.5, 5.3, 1.3)]];
  const house = (c) => pg([l0, n0, n3, pk, l3], `fill="${c ? "#fbeccb" : PAPER}"`) + pg([n0, r0, r3, n3], `fill="${c ? "#e3bf8d" : PAPER}"`) + pg([n3, r3, rg, pk], `fill="${c ? "#c4573f" : PAPER}"`);
  const extra = (c) => pg(chim[0], `fill="${c ? "#a8543f" : PAPER}"`) + pg(chim[1], `fill="${c ? "#d08168" : PAPER}"`) + pg(door, `fill="${c ? "#4f7f86" : PAPER}"`) + dot(...h(2.8, 1, 0), 1.4) + wins.map((w) => win(w, `fill="${c ? "#8fc4da" : PAPER}"`)).join("");
  lessons.push({
    id: "house", ch: 3, t: "Two vanishing points: a house", min: 15,
    why: "Look at the corner of a building and you see two walls that run away in two directions. Each wall gets its own vanishing point. This is how most buildings in comics and concept art are drawn.",
    steps: [
      ["Horizon with two dots", "Draw the horizon and put a dot near each edge of the page. Keep them far apart. When they sit close together, everything looks squeezed.", { g: L(0, 110, 320, 110), d: dot(V1[0], 110, 3.5) + dot(V2[0], 110, 3.5) }],
      ["The nearest corner", "Draw one upright line that crosses the horizon. This corner of the house is closest to you, so it is the tallest line. Draw light lines from both ends to both dots.", { g: [V1, V2].map((v) => ln(n0, v) + ln(n3, v)).join(""), d: ln(n0, n3) }],
      ["Decide how long the walls are", "Draw an upright line on each side where the wall stops. The bottom and top edges follow the light lines. Now you have a box.", { d: pl([n0, l0, l3, n3]) + pl([n0, r0, r3, n3]) }],
      ["Find the roof point", "Draw a cross from corner to corner on the left wall. The centre of the cross is the real middle of the wall. Go straight up from there and mark the top of the roof.", { g: ln(l0, n3, dash) + ln(n0, l3, dash) + ln(h(0, 0, 1.8), pk, dash), d: pl([l3, pk, n3]) }],
      ["Run the roof back", "From the roof point, draw a line to the right dot. Join its end to the far corner of the wall, at almost the same slant as the front edge of the roof.", { g: ln(pk, V2, dash), d: ln(pk, rg) + ln(rg, r3) }],
      ["Doors and windows follow too", "The tops and bottoms of windows and doors also aim at the dots. Only the upright lines are truly upright. Add a chimney as a small box.", { ink: true, drop: "d", d: house() + extra() }],
      ["Light and colour", "Choose the sunny side. Here the left wall is light and the right wall is a darker version of the same colour. Add a shadow on the ground, a path and some bushes.", (() => {
        const g = lin(0, 0, 0, 120, [0, "#a9d5ec"], [1, "#f3f6ea"]);
        return { drop: "all", u: g.def + R(0, 0, 320, 112, g.f) + pg("0,110 0,94 60,86 110,96 180,84 250,96 320,86 320,110", F("#b7d0c4")) + R(0, 110, 320, 90, F("#a9cb80")) + pg([n0, r0, h(6.6, 0, -0.4), h(4.4, 0, -1.7), h(0.9, 0, -1)], F("#82a861")) + pg([h(2.05, 0, 0), h(2.95, 0, 0), h(3.1, 0, -1.9), h(1.6, 0, -1.9)], F("#ead9b4")), d: house(1) + extra(1), o: [[26, 134, 13], [44, 138, 16], [64, 141, 12], [252, 138, 13], [272, 142, 17]].map(([x, y, r]) => C(x, y, r, F("#5f9a55")) + C(x - 3, y - 4, r * 0.6, F("#86bb68"))).join("") };
      })()]
    ],
    wrong: ["Windows with level tops and bottoms. They must slant along with the wall.", "Putting the roof point in the middle by eye. The far half of a wall looks narrower, so use the cross."],
    task: "Draw your own street corner, a shed or a stack of books with two vanishing points."
  });

  /* ---- 11. depth with people ---- */
  const hz = 84, ft = (hh) => hz + hh * 0.93;
  const stand = (x, hh, a) => person(x, ft(hh), hh, a), kid = (x, hh, a) => person(x, ft(hh), hh * 0.62, a, true);
  const fill = (c) => `fill="${c}" stroke="none"`;
  lessons.push({
    id: "depth", ch: 3, t: "The right size in the distance: people in a park", min: 10,
    why: "People in a scene often look like giants or dolls. There is one simple rule that prevents it: if the ground is flat and you stand up, the horizon runs through the eyes of everyone who is as tall as you.",
    steps: [
      ["Draw the horizon", "This line is the height of your own eyes.", { g: L(0, hz, 320, hz), d: T(8, hz - 6, "your eye level") }],
      ["One person close by", "Draw a person with their eyes on the line and their feet near the bottom of the page. A simple shape is enough: head, body, legs.", { drop: "d", d: stand(70, 112) }],
      ["Others further away", "Everyone else has their eyes on the same line too. The higher their feet on the page, the further away they are and the smaller they get.", { d: stand(140, 66) + stand(190, 38) + stand(222, 24) + stand(236, 23) }],
      ["Check the feet", "A light line from the feet of one person to the feet of another should reach the horizon at some point. Children are shorter, so their head stays under the line.", { g: (() => { const a = [70, ft(112)], b = [140, ft(66)], t = (hz - a[1]) / (b[1] - a[1]); return ln(a, [a[0] + (b[0] - a[0]) * t, hz], dash); })(), d: kid(104, 104) + kid(208, 40) }],
      ["Let things overlap", "Put a tree or bench partly in front of something else. Overlap is the strongest sign of depth there is, stronger than size.", { drop: "g", d: P("M286 200C290 150 288 100 278 40L320 20L320 200Z", `fill="${PAPER}"`) + bl("210,40 226,10 262,4 300,-10 340,10 330,56 296,64 262,52 236,60", `fill="${PAPER}"`) + pl("164,132 208,132 208,127 164,127 164,132") + pl("164,120 208,120") + L(168, 132, 168, 142) + L(204, 132, 204, 142) + L(168, 127, 168, 116) + L(204, 127, 204, 116) }],
      ["Fade what is far", "Colours near you are dark and strong. Far away they turn pale and a little blue. Try it: size, position, overlap and fading together make real space.", (() => {
        const g = lin(0, 0, 0, hz, [0, "#a5d2ea"], [1, "#eff5ec"]), gr = lin(0, hz, 0, 200, [0, "#cfe0b4"], [1, "#86b45f"]);
        return { drop: "all", u: g.def + gr.def + R(0, 0, 320, hz + 1, g.f) + bl("0,86 0,62 30,56 60,66 96,58 130,70 168,60 210,68 250,58 320,64 320,86", F("#b9d1c6")) + R(0, hz, 320, 120, gr.f) + pg("150,84 170,84 330,200 60,200", F("#e9dcb8", 0.8)) + stand(236, 23, fill("#9aa9bd")) + stand(222, 24, fill("#a3a5bb")) + stand(190, 38, fill("#7f8fae")) + kid(208, 40, fill("#b08a94")) + G("", R(164, 126, 44, 6, F("#8f6b4b")) + R(164, 117, 44, 5, F("#a47c58")) + R(166, 116, 3, 27, F("#6d5039")) + R(203, 116, 3, 27, F("#6d5039"))) + stand(140, 66, fill("#4a6b9c")) + E(76, 190, 34, 5, 0, F("#5c8440", 0.6)) + stand(70, 112, fill("#25324f")) + kid(104, 104, fill("#c04a3a")), o: P("M286 200C290 150 288 100 278 40L320 20L320 200Z", F("#4a3527")) + bl("210,40 226,10 262,4 300,-10 340,10 330,56 296,64 262,52 236,60", F("#33592f")) + bl("230,30 250,12 280,14 300,6 296,30 262,36", F("#4c7a40")) };
      })()]
    ],
    wrong: ["Placing far people lower on the page. On flat ground, further away means higher up.", "Using the same dark outline for near and far things."],
    task: "Draw a beach with at least six people: two near, two in the middle, two far away. Check that all adults have their eyes on the horizon."
  });
})();
