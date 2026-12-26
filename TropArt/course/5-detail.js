/* Chapter 5: detail and texture */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { P, cv, bl, pl, pg, L, E, C, R, T, F, thin, G, clip, lin, hatch, tap, rng, sp, walk, PAPER, INK } = K;
  chapters.push({ id: 5, em: "🍃", t: "Detail and texture", d: "Get more detailed without drawing every hair and leaf." });

  /* ---- 16. textures ---- */
  const at = (i) => [8 + (i % 3) * 104, 8 + Math.floor(i / 3) * 96, 96, 88];
  const sw = (i, u, d) => { const [x, y, w, h] = at(i); const box = R(x, y, w, h, "", 6); return { u: clip(box, G(`transform="translate(${x} ${y})"`, u)), d: clip(box, G(`transform="translate(${x} ${y})"`, d)) + box }; };
  const wood = (() => { let d = "", r = rng(5); for (const y0 of [0, 29, 58]) { d += L(0, y0 + 29, 96, y0 + 29); const kx = 22 + r() * 50, ky = y0 + 14; d += E(kx, ky, 5, 2.6, 0, thin) + E(kx, ky, 2, 1, 0, thin); for (const o of [-10, -6, 6, 10]) d += cv([[0, ky + o], [kx - 16, ky + o * 0.9], [kx, ky + o * 0.85 + Math.sign(o) * 0.6], [kx + 16, ky + o * 0.9], [96, ky + o + r() * 2]], thin); d += L(8 + r() * 10, ky, kx - 10, ky, thin) + L(kx + 10, ky, 84, ky, thin); } return d + L(60, 0, 60, 29) + L(34, 29, 34, 58) + L(74, 58, 74, 87); })();
  const stones = (() => { const r = rng(11); let d = "", u = ""; [0, 1, 2, 3].forEach((j) => { let x = j % 2 ? -14 : -4; while (x < 96) { const w = 22 + r() * 14, y = j * 22 + 1, q = () => (r() - 0.5) * 3; const s = [[x + 4 + q(), y + 2], [x + w / 2, y + q()], [x + w - 4 + q(), y + 2], [x + w - 1, y + 11 + q()], [x + w - 4 + q(), y + 19], [x + w / 2, y + 20 + q()], [x + 4 + q(), y + 19], [x + 1, y + 11 + q()]]; const c = ["#b9bbbf", "#a7aab0", "#c7c6c2", "#979ba4"][Math.floor(r() * 4)]; u += bl(s, F(c)); d += bl(s, 'stroke-width="1.5"') + P(`M${x + w - 9} ${y + 16}l4 -3M${x + w - 12} ${y + 17}l6 -6M${x + 7} ${y + 6 + r() * 3}h.1M${x + 11} ${y + 9 + r() * 4}h.1`, thin); x += w + 1; } }); return [R(0, 0, 96, 88, F("#5d616c")) + u, d]; })();
  const blades = (n, seed, w, h, y0, a, s = 4) => { const r = rng(seed); let d = ""; for (let i = 0; i < n; i++) { const x = r() * w, y = y0 + r() * 26, l = h * (0.5 + r() * 0.6), b = (r() - 0.5) * l * 0.7; d += tap([[x, y], [x + b * 0.3, y - l * 0.6], [x + b, y - l]], s, true, a); } return d; };
  const fur = (() => { const r = rng(9); let a = "", b = ""; for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) { const x = i * 8.4 + (j % 2) * 4 + r() * 4, y = j * 11 - 4 + r() * 4, l = 10 + r() * 6; const s = [[x, y], [x + 3, y + l * 0.55], [x + 1 + r() * 7, y + l]]; if ((i + j * 2) % 3) a += tap(s, 2, true, F("#8a5a34")); else b += tap(s, 2.4, true); } return [R(0, 0, 96, 88, F("#d9a066")) + a, b]; })();
  const metal = (() => { const g = lin(0, 0, 0, 88, [0, "#8f9bab"], [0.16, "#f8fbff"], [0.3, "#aeb9c6"], [0.47, "#5a6677"], [0.5, "#1d2430"], [0.56, "#2c3645"], [0.64, "#c7d2de"], [0.8, "#ffffff"], [1, "#7b8797"]); const c = lin(18, 0, 78, 0, [0, "#39434f"], [0.1, "#eef3f8"], [0.24, "#aab5c1"], [0.42, "#dfe6ee"], [0.6, "#6a7686"], [0.74, "#1f2632"], [0.84, "#8f9cab"], [1, "#46505e"]); return [R(0, 0, 96, 88, F("#dfe3e6")) + c.def + P("M18 20L18 70A30 8 0 0 0 78 70L78 20Z", c.f) + E(48, 20, 30, 8, 0, F("#b9c4cf")) + E(48, 21, 25, 6, 0, F("#5a6677")), P("M18 20L18 70A30 8 0 0 0 78 70L78 20") + E(48, 20, 30, 8) + E(48, 21, 25, 6, 0, thin)]; })();
  const glass = [R(0, 0, 96, 60, F("#dbe9ee")) + R(0, 60, 96, 28, F("#c3b8a4")) + P("M27 14L32 72A16 4.5 0 0 0 64 72L69 14Z", F("#fff", 0.45)) + P("M29.5 40L32 72A16 4.5 0 0 0 64 72L66.5 40A18.5 4.5 0 0 1 29.5 40Z", F("#86c3da", 0.75)) + E(48, 40, 18.5, 4.5, 0, F("#b9e2ee")) + E(80, 78, 18, 4, 0, F("#8f8471", 0.6)) + P("M66 76L88 80L72 82Z", F("#fff", 0.8)) + P("M33 20L36 66L40 67L38 20Z", F("#fff", 0.85)) + P("M62 22L60 50L62 50L64.5 22Z", F("#fff", 0.8)), E(48, 14, 21, 5) + P("M27 14L32 72A16 4.5 0 0 0 64 72L69 14") + E(48, 40, 18.5, 4.5, 0, thin) + P("M34 72.5A14 3 0 0 0 62 72.5", 'stroke-width="3"')];
  lessons.push({
    id: "texture", ch: 5, t: "Six textures you can use everywhere", min: 15,
    why: "Texture tells people what a thing is made of. You never draw every hair or every blade of grass. You draw a few good marks in the right direction, and the viewer's brain fills in the rest.",
    steps: [
      ["Wood", "Draw the edges of the planks. Add one or two small ovals as knots, then long lines that flow around the knots like water around a stone.", sw(0, R(0, 0, 96, 88, F("#d9ab74")) + R(0, 29, 96, 29, F("#cf9d64")), wood)],
      ["Stone", "Draw rounded blocks of different sizes with narrow dark gaps. Give each stone a few small lines in the lower right corner and one or two dots. Leave the rest empty.", sw(1, stones[0], stones[1])],
      ["Grass", "Flick upward from the ground: press at the bottom, lift at the top. Mix lengths and directions. Work from the back to the front, with darker blades low down.", sw(2, R(0, 0, 96, 88, F("#cfe3b0")) + blades(60, 3, 96, 34, 40, F("#a5c878")) + blades(60, 4, 96, 40, 66, F("#76a84e")) + blades(46, 6, 96, 40, 88, F("#4d7f36")), blades(12, 8, 96, 40, 84, undefined, 3))],
      ["Fur", "Short strokes that all follow the direction the hair grows. Let them overlap like roof tiles. Draw clumps instead of single hairs, with darker strokes in the gaps.", sw(3, fur[0], fur[1])],
      ["Shiny metal", "Metal is a mirror. So use hard jumps from almost black to pure white, with no soft change between them. Strong contrast is what reads as shiny.", sw(4, metal[0], metal[1])],
      ["Glass", "Draw what is behind it, a little lighter. Then add dark lines at the thick edges and the bottom, and two or three sharp white streaks. Don't forget the bright spot inside its shadow.", sw(5, glass[0], glass[1])]
    ],
    wrong: ["Covering the whole surface evenly. Put texture near shadows and edges, and leave the light areas calm.", "The same mark for everything. Fur, grass and wood each need their own stroke."],
    task: "Draw six boxes and make six textures from things around you: bread, a towel, brick, leaves, denim, water."
  });

  /* ---- 17. tree ---- */
  const trunk = "M138 182C148 176 151 158 151 138C150 124 138 116 124 108L128 103C140 108 150 112 155 120C157 104 156 92 152 78L160 77C162 92 163 102 166 114C172 106 184 100 196 96L199 102C184 108 172 118 171 136C171 158 176 174 190 182C178 180 172 182 166 186C160 180 150 181 138 182Z";
  const mass = [[160, 56, 40, 32], [116, 86, 32, 26], [206, 84, 34, 27], [138, 74, 28, 24], [186, 66, 28, 24]];
  const leafy = (x, y, rx, ry, n, seed) => { const r = rng(seed), p = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, k = 1 + (i % 2 ? 0.1 : -0.06) + (r() - 0.5) * 0.12; p.push([x + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k]); } return p; };
  const crown = "80,92 86,72 102,66 110,48 128,42 138,26 160,20 184,28 196,42 214,48 222,64 240,74 242,92 228,108 206,110 190,104 172,100 158,96 142,104 120,112 96,108";
  const rough = (s, seed, k = 4) => { const r = rng(seed); return walk(s, 5, true).map((p, i) => [p[0] + (r() - 0.5) * k * 1.6 + (i % 2 ? k * 0.4 : 0), p[1] + (r() - 0.5) * k * 1.6]); };
  const dabs = (list, n, seed, a, sz = 3.4) => { const r = rng(seed); let d = ""; list.forEach(([x, y, rx, ry]) => { for (let i = 0; i < n; i++) { const t = r() * 6.283, q = Math.sqrt(r()); d += E(x + Math.cos(t) * rx * q, y + Math.sin(t) * ry * q, sz * (0.7 + r() * 0.6), sz * 0.62, Math.round(r() * 180), a); } }); return d; };
  const lit = [[146, 42, 24, 14], [104, 74, 18, 11], [196, 66, 22, 11], [176, 48, 14, 9]];
  const scal = (x, y, w, n) => { let d = `M${x} ${y}`; for (let i = 0; i < n; i++) d += `q${w / 2} ${i % 2 ? 6 : 5} ${w} ${i % 2 ? -2 : 1}`; return P(d, thin); };
  const bumps = scal(98, 92, 8, 4) + scal(186, 90, 8, 5) + scal(132, 76, 8, 4) + scal(150, 58, 8, 5) + scal(196, 72, 7, 3) + scal(108, 74, 7, 3);
  const treeInk = bl(rough(crown, 21)) + bumps;
  lessons.push({
    id: "tree", ch: 5, t: "A tree without drawing every leaf", min: 12,
    why: "Detail works when it sits on top of big simple shapes. This is the recipe professionals use for trees, hair and clouds: big masses first, light and shadow second, small detail last and only in a few places.",
    steps: [
      ["Trunk with roots and arms", "The trunk is wide at the ground, gets thinner, and splits like a Y. Branches get thinner after every split. Avoid a straight pole with a ball on top.", { d: P(trunk) }],
      ["Leaves as big balls", "Place four or five overlapping ellipses of different sizes. Let some branches show in the gaps. Uneven looks natural.", { g: mass.map((m) => E(...m)).join("") }],
      ["One ragged outline", "Go around the outside with a loose, bumpy line: small bumps, big bumps, now and then a gap. Rub out the branches where leaves cover them.", { ink: true, drop: "d", d: P(trunk, `fill="${PAPER}"`) + bl(rough(crown, 21), `fill="${PAPER}"`) }],
      ["Hint at leaf clusters", "Add short rows of bumps inside, mostly on the underside of each mass. That's the only place you need them.", { d: bumps }],
      ["Two tones: light above, dark below", "Give the whole crown one middle green. Then make the lower right of every mass darker, and the trunk under the leaves darkest of all.", { drop: "d", calm: true, u: E(170, 185, 70, 7, 0, F("#c9d9ae")), d: P(trunk, 'fill="#7a5b43"') + bl(rough(crown, 21), 'fill="#6fa653"') + clip(bl(rough(crown, 21)), bl("84,98 110,92 128,98 146,84 168,88 184,74 206,92 232,82 250,110 180,120 90,118", F("#457c3c")) + bl("120,66 138,62 160,72 188,62 176,80 150,80", F("#457c3c"))) + treeInk }],
      ["Leaves only where it counts", "Dab small light leaves on the sunny side and a few along the edge. Add loose leaves outside the outline, grass at the roots, and stop. Empty areas make the detail look richer.", { drop: "ud", u: E(170, 185, 78, 8, 0, F("#b9cf98")) + P(trunk, F("#7a5b43")) + P("M160 77C162 92 163 102 166 114C172 106 184 100 196 96L199 102C184 108 172 118 171 136C171 158 176 174 190 182C178 180 172 182 166 186C164 150 160 120 152 78Z", F("#573e2d")) + bl(rough(crown, 21), F("#5b9447")) + clip(bl(rough(crown, 21)), bl("84,98 110,92 128,98 146,84 168,88 184,74 206,92 232,82 250,110 180,120 90,118", F("#386b34")) + bl("120,66 138,62 160,72 188,62 176,80 150,80", F("#3f7538"))) + dabs(lit, 22, 31, F("#8fc262")) + dabs(lit.map(([x, y, a, b]) => [x - 5, y - 4, a * 0.6, b * 0.6]), 12, 41, F("#c3e07f"), 2.8) + dabs([[212, 98, 22, 8], [110, 102, 18, 6]], 10, 51, F("#2c5a2d")) + dabs([[84, 98, 12, 8], [240, 92, 9, 14], [150, 24, 30, 5]], 7, 61, F("#5b9447")) + G('transform="translate(122 126)"', blades(26, 71, 90, 15, 46, F("#5f9444"), 3)), d: "" }]
    ],
    wrong: ["Drawing single leaves from the start. You lose the big shape and your patience.", "Making the crown one smooth ball. Give it bumps, gaps and an uneven outline."],
    task: "Find a photo of a tree. Squint until you only see three or four masses, and draw those first."
  });

  /* ---- 18. line weight: tulip ---- */
  const petL = "148,92 128,76 120,46 130,24 146,38", petR = "172,92 192,76 200,46 190,24 174,38", petM = "160,96 142,84 136,56 146,32 160,18 174,32 184,56 178,84";
  const stem = "161,96 164,130 156,182", lf1 = "158,178 128,160 108,122 100,78 128,112 150,146", lf2 = "160,176 182,158 206,140 228,108 222,146 196,170";
  const fl = (w, c) => { const a = `stroke-width="${w}"`, f = (i) => `${a} fill="${c ? c[i] : PAPER}"`; return bl(lf1, f(0)) + bl(lf2, f(1)) + cv(stem, `stroke-width="${c ? 7 : 7}" `) + cv(stem, `stroke="${c ? c[2] : PAPER}" stroke-width="${7 - w * 2}"`) + P(sp(petL) + "L160 96Z", f(3)) + P(sp(petR) + "L160 96Z", f(4)) + bl(petM, f(5)); };
  const heavy = tap("174,38 190,24 200,46 192,76 172,93", 5) + tap("182,50 184,58 178,84 160,96 146,88", 5) + tap("164,100 167,130 160,180", 4) + tap("158,178 128,160 108,122 100,78", 4.5) + tap("228,108 222,146 196,170 160,177", 5);
  const veins = [["160,24 158,50 160,74"], ["150,36 146,58 151,78"], ["170,36 174,58 169,78"], ["108,92 124,122 146,158"], ["214,128 196,150 174,168"], ["126,36 128,56 136,72"], ["194,36 192,56 185,72"]].map(([s]) => tap(s, 2.2, true)).join("");
  const blacks = bl("160,97 150,92 143,86 136,82 150,95", 'fill="currentColor"') + bl("171,95 178,88 184,82 176,93", 'fill="currentColor"') + bl("157,176 150,162 146,146 158,160", 'fill="currentColor"') + bl("163,174 172,162 184,156 176,168", 'fill="currentColor"');
  lessons.push({
    id: "weight", ch: 5, t: "Thick and thin lines: a tulip", min: 10,
    why: "Compare a colouring book with a comic by a professional. The biggest difference is line weight. When lines swell and thin out, a drawing gets depth and rhythm before you add a single tone.",
    steps: [
      ["Draw it thin", "Start with an egg for the middle petal, a petal peeking out on each side, a curved stem and two long leaves. Use a thin pen of size 2 or 3 for everything.", { d: fl(1.3) }],
      ["Thicken the shadow side", "The light comes from the upper left. Go over the lines on the lower right with a thicker pen. Start thin, swell in the middle, end thin.", { d: heavy }],
      ["Keep inner lines thin", "Lines inside a shape must be lighter than its outline. Use quick strokes that fade out before they reach the edge. Never join them to the other side.", { d: veins }],
      ["Fill the deepest gaps", "Where petals overlap and leaves meet the stem, fill the corner with solid black. These small black spots make the front parts jump forward.", { d: blacks }],
      ["Add flat colour", "Good lines do most of the work, so simple colours are enough: one light and one darker tone for the petals, two greens for the leaves.", { drop: "d", u: E(166, 184, 60, 5, 0, F("#d8d2c6")), d: fl(1.3, ["#7fae5c", "#5f9444", "#6d9e4d", "#d94f6a", "#b93a59", "#f07a8c"]) + clip(bl(petM), bl("172,24 190,56 180,90 160,98 166,60", F("#dd5b74"))) + bl(petM, 'stroke-width="1.3"') + heavy + veins + blacks }]
    ],
    wrong: ["One thickness for everything. The drawing looks like a wire.", "Thick lines on tiny details. Thick is for the outside and the front."],
    task: "Take one of your earlier drawings and go over it with three line widths: thick outside, medium for overlaps, thin inside."
  });
})();
