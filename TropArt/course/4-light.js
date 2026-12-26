/* Chapter 4: light and shading */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { P, cv, bl, pl, pg, L, E, C, R, el, arc, T, F, dot, dash, thin, arrow, G, clip, lin, rad, soft, hatch, tap, hull, round, PAPER, INK } = K;
  chapters.push({ id: 4, em: "💡", t: "Light and shading", d: "The step that makes people say: that looks real." });
  const sun = (x, y) => C(x, y, 9, 'stroke="#d99a1c" fill="#ffe08a"') + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const p = el(x, y, 13, 13, a), q = el(x, y, 17, 17, a); return L(p[0], p[1], q[0], q[1], 'stroke="#d99a1c"'); }).join("");

  /* ---- 12. values and hatching ---- */
  const bx = (i) => [18 + i * 58, 26, 52, 52], bx2 = (i) => [18 + i * 58, 122, 52, 52];
  const pear = "160,40 176,48 182,72 200,98 208,130 192,162 160,172 128,162 112,130 120,98 138,72 144,48";
  const inPear = (s) => clip(bl(pear), s);
  const pMid = "176,44 170,80 172,110 160,150 130,166 160,182 220,170 216,100 186,60", pDark = "188,70 192,100 192,136 168,164 150,174 190,176 220,140 206,90";
  lessons.push({
    id: "values", ch: 4, t: "Light to dark: hatching a pear", min: 10,
    why: "How light or dark something is, is called its value. Values matter more than colour: a drawing with good values works even in black and white. Most beginner drawings are too pale, so learn to go really dark.",
    steps: [
      ["Make a scale", "Draw five boxes in a row. Leave the first one white. The last one will be almost black. The others are the steps in between.", { d: [0, 1, 2, 3, 4].map((i) => R(...bx(i))).join("") }],
      ["Hatch the lighter boxes", "Fill box two with slanted lines that are wide apart, and box three with lines closer together. Quick, even strokes, all in one direction.", { d: clip(R(...bx(1)), hatch(...bx(1), -55, 6.5)) + clip(R(...bx(2)), hatch(...bx(2), -55, 3.4)) }],
      ["Cross the darker ones", "For box four, hatch again on top in another direction. For box five, add a third layer. Building up in layers gives you control. Pressing hard does not.", { d: clip(R(...bx(3)), hatch(...bx(3), -55, 3.2) + hatch(...bx(3), 25, 3.2)) + clip(R(...bx(4)), hatch(...bx(4), -55, 2.5) + hatch(...bx(4), 25, 2.5) + hatch(...bx(4), 80, 2.3)) }],
      ["The same scale with the marker", "The marker is see-through, so each extra layer makes it darker. Pick a grey and add one, two, three, then four layers. Lift the pen between layers.", { u: [0, 1, 2, 3, 4].map((i) => R(...bx2(i), F(["#fcfbf7", "#c9ccd2", "#979ca8", "#636a7a", "#2a3042"][i]))).join(""), d: [0, 1, 2, 3, 4].map((i) => R(...bx2(i))).join("") }],
      ["Use it: draw a pear", "Light comes from the left. Draw the outline, then lightly mark two areas: where it gets darker, and where it gets darkest.", { drop: "all", g: sun(48, 44) + inPear(bl(pMid) + bl(pDark)), d: bl(pear) + tap("160,44 162,30 172,20", 5, true) }],
      ["Hatch the middle tone", "Fill the whole darker area with one layer of lines. Leave the left side completely white. White paper is your brightest light.", { drop: "g", g: sun(48, 44), d: inPear(clip(bl(pMid), hatch(100, 40, 120, 140, -55, 4.4))) }],
      ["Add the darks and a shadow", "Cross-hatch the darkest area and the shadow on the table. Squint at your drawing: you should see three clear steps, light, middle and dark.", { ink: true, u: sun(48, 44), d: inPear(clip(bl(pDark), hatch(100, 40, 120, 140, 20, 3.4) + hatch(100, 40, 120, 140, 75, 3.6))) + clip(E(210, 170, 66, 10), G("", hatch(140, 155, 140, 30, 0, 2.6) + hatch(140, 155, 140, 30, -40, 3.2))) + bl(pear) }]
    ],
    wrong: ["Stopping too early. If your darkest dark is only grey, the drawing stays flat.", "Hatching in every direction at random. Keep one direction per layer."],
    task: "Make your own five-step scale, then draw an egg, a pear or a potato with only three values: white, middle and dark."
  });

  /* ---- 13. sphere ---- */
  const cx = 150, cy = 94, r = 54, k = 0.38, d7 = Math.SQRT1_2 * r;
  const ta = [cx + d7, cy - d7], tb = [cx - d7, cy + d7], f1 = (v) => v.toFixed(1);
  const termPath = `M${f1(tb[0])} ${f1(tb[1])}A${r} ${f1(r * k)} -45 0 0 ${f1(ta[0])} ${f1(ta[1])}`;
  const shadeSide = `M${f1(tb[0])} ${f1(tb[1])}A${r} ${r} 0 0 0 ${f1(ta[0])} ${f1(ta[1])}A${r} ${f1(r * k)} -45 0 1 ${f1(tb[0])} ${f1(tb[1])}Z`;
  const cast = E(200, 150, 62, 13);
  const ground = L(20, 128, 104, 128, thin) + L(196, 128, 300, 128, thin);
  const ball = (stops) => { const g = rad(cx - 20, cy - 22, 90, ...stops); return g.def + C(cx, cy, r, g.f); };
  const HAL = [[0, "#ffffff"], [0.3, "#e6e6e4"], [0.62, "#a9abb0"], [0.78, "#5b6070"]];
  const lab = (x, y, s, x2, y2, end) => T(x, y, s, `font-size="9"${end ? ' text-anchor="end"' : ""}`) + L(x + (end ? 3 : -3), y - 3, x2, y2, 'stroke-width=".9"') + C(x2, y2, 1.5, 'fill="currentColor" stroke="none"');
  lessons.push({
    id: "sphere", ch: 4, t: "Shade a ball", min: 12,
    why: "The ball is the most important shading exercise in art. The same pattern of light and shadow appears on a cheek, an apple, a cloud and a shoulder. Learn it once, use it everywhere.",
    steps: [
      ["Choose the light", "Draw a circle and a sun or arrow that shows where the light comes from. Always decide this first and stick with it for the whole drawing.", { g: ground, u: sun(48, 26), d: C(cx, cy, r) + arrow(66, 38, 98, 58) }],
      ["Split light from shadow", "Draw a curved line across the ball, bending away from the light. This is where the surface turns away. On one side is light, on the other side shadow.", { drop: "d", d: C(cx, cy, r) + P(termPath) }],
      ["Fill the shadow side", "Give the shadow side one flat grey. Add the shadow on the ground: a flat ellipse that starts under the ball and points away from the light. Already it is a ball, not a circle.", { u: cast.replace("/>", F("#8d919c") + "/>") + C(cx, cy, r, F(PAPER)) + P(shadeSide, F("#8d919c")), d: "" }],
      ["Soften the edge", "A ball turns slowly, so the change from light to dark must be soft. Fill the space in between with middle tones, called halftones. The change goes slowly in the light and fast near the shadow line.", { drop: "ud", ink: true, u: sun(48, 26) + soft(1.5, cast.replace("/>", F("#8d919c") + "/>")) + C(cx, cy, r, F(PAPER)) + ball([...HAL, [1, "#5b6070"]]), d: C(cx, cy, r, thin) }],
      ["Add reflected light", "Light bounces off the table and brightens the lower edge of the shadow a little. Keep it subtle. It must stay darker than anything on the light side.", { drop: "ud", u: sun(48, 26) + soft(1.5, cast.replace("/>", F("#8d919c") + "/>")) + ball([...HAL, [0.86, "#6d7282"], [0.97, "#8b90a0"]]), d: C(cx, cy, r, thin) }],
      ["Darkest dark and brightest light", "Put a very dark thin shadow right where the ball touches the ground. Last of all, add the highlight. Leave that one spot pure white.", { drop: "ud", u: sun(48, 26) + soft(1.8, cast.replace("/>", F("#858a96") + "/>")) + soft(1.4, E(164, 147, 28, 4.5, 0, F("#1d2130"))) + ball([[0, "#f6f6f4"], ...HAL.slice(1), [0.86, "#6d7282"], [0.97, "#8b90a0"]]) + soft(1.4, E(cx - 21, cy - 23, 9, 6, -45, F("#fff"))), o: lab(88, 66, "highlight", 127, 70, 1) + lab(84, 98, "halftone", 116, 104, 1) + lab(228, 74, "core shadow", 183, 96) + lab(228, 104, "reflected light", 196, 118) + lab(window.TropLang ? 242 : 262, 186, "cast shadow", 236, 154) + lab(120, 180, "darkest dark", 152, 148, 1) }]
    ],
    wrong: ["Making the reflected light too bright. Then the ball looks like it has two suns.", "An outline that is darker than the shading. In a realistic drawing, tones make the edge, not a line."],
    task: "Shade three balls with the light from the left, from the right and from straight above. Use the marker with low opacity and build up slowly."
  });

  /* ---- 14. box, cylinder, cone ---- */
  const sx = 0.45, sy = 0.16, cast2 = (pts, hh) => hull(pts.concat(pts.map((p) => [p[0] + hh * sx, p[1] + hh * sy])));
  const base = [[32, 150], [84, 150], [104, 138], [52, 138]];
  const shB = pg(cast2(base, 58), F("#9a9ca6")), shC = pg(cast2(round(160, 146, 26, 8), 80), F("#9a9ca6")), shK = pg(hull(round(256, 146, 32, 9).concat([[256 + 94 * sx, 146 + 94 * sy]])), F("#9a9ca6"));
  const boxF = (a, b, c) => pg("32,92 52,80 104,80 84,92", `fill="${a}"`) + pg("84,92 104,80 104,138 84,150", `fill="${c}"`) + R(32, 92, 52, 58, `fill="${b}"`);
  const cylP = "M134 66L134 146A26 8 0 0 0 186 146L186 66", coneP = "M224 146L256 52L288 146A32 9 0 0 1 224 146Z";
  const cylG = lin(134, 0, 186, 0, [0, "#cfd0d2"], [0.25, "#f7f7f5"], [0.5, "#b9bbc0"], [0.78, "#565b6c"], [0.92, "#6a7081"], [1, "#878c9b"]);
  const shadeAt = (t) => { const s = [[0, 207], [0.25, 247], [0.5, 187], [0.78, 91], [0.92, 112], [1, 140]]; for (let i = 1; i < s.length; i++) if (t <= s[i][0]) { const m = (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * m; } return 140; };
  const cone = Array.from({ length: 32 }, (_, i) => { const a = 224 + i * 2, v = Math.round(shadeAt((i + 0.5) / 32)), y = (x) => 146 + 9 * Math.sqrt(Math.max(0, 1 - ((x - 256) / 32) ** 2)); return pg([[256, 52], [a, y(a)], [a + 3.4, y(Math.min(288, a + 3.4))]], F(`rgb(${v},${v},${v + 8})`)); }).join("");
  const outl = pg("32,92 52,80 104,80 84,92") + pg("84,92 104,80 104,138 84,150") + R(32, 92, 52, 58) + P(cylP) + E(160, 66, 26, 8) + P(coneP);
  lessons.push({
    id: "formshade", ch: 4, t: "Shade a box, a cylinder and a cone", min: 12,
    why: "Together with the ball, these three cover almost everything you will ever shade. A building is a box, an arm is a cylinder, a tree or nose is close to a cone.",
    steps: [
      ["Draw the three forms", "Set them on the same ground. The light comes from the upper left.", { u: sun(20, 24), d: outl }],
      ["The box: one tone per side", "Flat sides don't fade. Give the top the lightest tone, the front a middle one and the side the darkest. The edge between two sides is sharp.", { u: boxF("#f7f7f5", "#c3c5ca", "#6d7282") }],
      ["The cylinder: upright stripes", "A cylinder curves in one direction only. So the tones run in straight bands from top to bottom: light, lightest, middle, dark, and a little lighter at the far edge.", { u: cylG.def + P(cylP + "Z", cylG.f) + E(160, 66, 26, 8, 0, F("#f3f3f1")) }],
      ["The cone: bands that meet at the tip", "Use the same bands as on the cylinder, but let them all run to the point. They are wide at the bottom and thin at the top.", { u: cone }],
      ["Cast the shadows", "All shadows fall in the same direction, away from the light, and lie flat on the ground. Each shadow has the shape of its object: a block, a rounded bar and a point.", { drop: "u", u: sun(20, 24) + shB + shC + shK + boxF("#f7f7f5", "#c3c5ca", "#6d7282") + cylG.def + P(cylP + "Z", cylG.f) + E(160, 66, 26, 8, 0, F("#f3f3f1")) + cone + G("", L(32, 150, 84, 150) + L(84, 150, 104, 138)) }]
    ],
    wrong: ["Soft shading on a box. Its edges must be crisp, or it looks like a pillow.", "Shadows that go in different directions. There is only one sun."],
    task: "Draw a small castle from boxes, cylinders and cones. Shade everything with the light from the same side."
  });

  /* ---- 15. apple ---- */
  const apple = "156,72 176,60 204,66 217,94 206,130 182,156 158,151 134,156 110,134 98,98 108,68 134,60";
  const inA = (s) => clip(bl(apple), s);
  const dip = "134,69 144,77 157,80 170,77 180,68", stemA = "157,79 158,62 168,44", leafA = "164,56 176,38 200,34 216,42 200,56 180,60";
  const shA = "190,58 196,90 184,124 150,146 116,142 140,170 190,170 226,130 224,80";
  const bend = [118, 130, 143, 171, 184, 195, 205].map((x) => { const t = (x - 157) / 60; return cv([[157 + t * 18, 80], [157 + t * 62, 104], [157 + t * 44, 152]], thin); }).join("");
  const castA = E(200, 153, 66, 10);
  lessons.push({
    id: "apple", ch: 4, t: "An apple that looks real", min: 15,
    why: "Now you put it all together: outline, contour lines, shadow, halftones and highlight. If you have an apple, put it under a lamp and draw yours. Looking at the real thing teaches more than any picture.",
    steps: [
      ["Outline with character", "An apple is not a circle. It is wider at the top, has a dent and stands on small bumps. Draw it with short straight pieces first if that helps.", { g: C(157, 108, 54), d: bl(apple) }],
      ["Dent, stem and leaf", "The dent is a curve just below the top edge. The stem starts deep inside that dent, not on the outline.", { ink: true, d: cv(dip) + tap(stemA, 5, true) + bl(leafA) + cv("166,56 186,46 208,42", thin) }],
      ["Map the shadow", "Light from the upper left. Lightly draw the edge of the shadow side on the apple, and an ellipse for the shadow on the table.", { g: sun(40, 32) + inA(bl(shA)) + castA }],
      ["Follow the form with your strokes", "Draw soft lines that run from the dent, bend around the side and end at the bottom. These are the same contour lines as on the pumpkin.", { d: inA(bend) }],
      ["Build the tone", "Hatch the shadow side, then add a second layer near the lower right. Leave a thin lighter edge at the far right for reflected light. The table shadow is darkest under the apple.", { drop: "g", u: sun(40, 32), d: inA(clip(bl(shA), hatch(90, 50, 140, 120, -50, 3.6)) + clip(bl("196,86 194,120 164,146 140,150 176,160 202,140 212,104"), hatch(90, 50, 140, 120, 25, 3.2))) + clip(castA, hatch(130, 140, 140, 28, 0, 2.4) + clip(E(172, 153, 36, 6), hatch(130, 140, 140, 28, -45, 2.6))) }],
      ["Finish in colour", "Use dark red in the shadow, bright red in the middle and orange-yellow around the stem. Add streaks that follow the form. The highlight comes last: one clean white shape.", (() => {
        const g = rad(134, 90, 96, [0, "#f2674c"], [0.4, "#d9352f"], [0.72, "#97202b"], [0.88, "#6d1526"], [1, "#8d2a35"]);
        const streak = [-0.8, -0.55, -0.3, -0.1, 0.12, 0.34, 0.58, 0.8].map((t, i) => tap([[157 + t * 20, 82], [157 + t * 54, 98 + (i % 3) * 4], [157 + t * 58, 120 + (i % 2) * 10]], 3, true, F(t < 0.2 ? "#ffb15e" : "#e0604a", 0.6))).join("");
        return { drop: "all", u: soft(1.6, castA.replace("/>", F("#a9a39a") + "/>")) + soft(1.2, E(166, 153, 34, 4.5, 0, F("#3a2a2c"))) + g.def + bl(apple, g.f) + inA(soft(4, E(157, 76, 34, 10, 0, F("#f3b04e", 0.85))) + streak + soft(1.5, E(157, 78, 14, 3.5, 0, F("#6e3a1c", 0.8)))) + tap(stemA, 6, true, F("#5b3d25")) + bl(leafA, F("#5f9444")) + bl("166,56 186,46 208,42 200,56 180,60", F("#437331")) + soft(0.7, bl("118,84 126,74 136,78 130,92 120,98", F("#fff", 0.92))) };
      })()]
    ],
    wrong: ["Colouring everything one red. Without dark reds, there is no form.", "A hard black outline around a shaded apple. Let the tones do the work."],
    task: "Draw a real piece of fruit under one lamp. Spend 15 minutes on it: five on the outline, ten on light and shadow."
  });
})();
