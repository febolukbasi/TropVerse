/* Chapter 8: people and animals */
(() => {
  "use strict";
  const { chapters, lessons, K } = window.TropCourse;
  const { sp, P, cv, bl, pl, pg, L, E, C, R, arc, T, F, dot, dash, thin, G, clip, lin, rad, soft, hatch, tap, fuse, limb, rng, PAPER, INK } = K;
  chapters.push({ id: 8, em: "🧑", t: "People and animals", d: "Faces, bodies, hands, cats and anything on four legs." });

  /* ---- the face, also used for the portrait in the last chapter ---- */
  const head = "160,26 186,32 201,54 204,84 201,112 192,136 176,153 160,158 144,153 128,136 119,112 116,84 119,54 134,32";
  const earR = "203,84 212,82 213,96 208,112 201,116", earL = "117,84 108,82 107,96 112,112 119,116";
  const hair = "113,98 105,66 114,34 142,14 176,12 204,28 215,58 208,98 203,84 200,68 190,54 168,58 144,48 126,60 118,78";
  const eyeP = (x, s) => { const X = (d) => x + d * s; return `M${X(-9)} 95C${X(-5)} 87.5 ${X(4)} 86.5 ${X(9.5)} 93.5C${X(5)} 98.5 ${X(-4)} 99 ${X(-9)} 95Z`; };
  const eye = (x, s, iris) => P(eyeP(x, s), F("#fff")) + clip(P(eyeP(x, s)), C(x, 92.6, 4.7, F(iris)) + C(x, 92.6, 2.2, F(INK))) + C(x - 1.6, 90.8, 1.1, F("#fff")) + tap([[x - 9.5 * s, 95.4], [x - 4 * s, 88.6], [x + 3 * s, 87.3], [x + 10.5 * s, 93]], 2.8) + tap([[x - 6 * s, 97.4], [x, 98.6], [x + 7 * s, 96.2]], 1);
  const brow = (x, s, c) => tap([[x - 10 * s, 83.5], [x - 2 * s, 79], [x + 11 * s, 81.5]], 3.8, false, F(c || INK));
  const nose = cv("150,115 149,119 153,121.5 156,120") + cv("170,115 171,119 167,121.5 164,120") + cv("155,121 160,123.5 165,121", thin);
  const mouth = tap("145,134 153,132.6 160,134.2 167,132.6 175,134", 2.8) + cv("152,130 156,127.8 160,129.2 164,127.8 168,130", thin) + cv("153,141 160,143 167,141", thin);
  const neck = cv("139,150 140,172 122,184 96,196") + cv("181,150 180,172 198,184 224,196");
  K.face = { head, earR, earL, hair, eyeP, eye, brow, nose, mouth };
  const strands = ["142,16 124,36 120,66", "152,14 140,30 136,48", "166,13 172,34 168,54", "182,15 198,38 203,72", "174,13 188,32 194,56"].map((s) => tap(s, 1.6, false, 'fill="#8c93a8" stroke="none"')).join("");

  /* ---- 24. face ---- */
  lessons.push({
    id: "face", ch: 8, t: "A face from the front", min: 20,
    why: "Faces look hard because we care about them so much. But a face follows a simple map. Once you know where everything goes, you can draw anybody, and then change the map a little to make it a person.",
    steps: [
      ["Ball with flat sides", "Draw a circle for the skull. A head is not a full ball: the sides are flat. So cut off a slice left and right.", { g: C(160, 82, 57) + arc(160, 82, 43, 57, -90, 90, dash) + arc(160, 82, 43, 57, 90, 270, dash) }],
      ["The cross", "Draw a line down the middle and one across the centre of the ball. The line across is where the eyebrows go. If the head tilts, tilt the cross.", { g: L(160, 18, 160, 164) + L(104, 82, 216, 82) }],
      ["Three equal parts", "Hairline to eyebrows, eyebrows to nose, nose to chin: these three distances are about the same. Mark them and you know where the chin ends.", { g: [44, 120, 158].map((y) => L(112, y, 208, y, dash)).join("") + [63, 101, 139].map((y, i) => T(222, y + 3, ["1", "2", "3"][i])).join("") }],
      ["Jaw and ears", "Draw the jaw from the sides down to the chin. Ears sit between the eyebrow line and the nose line. Most people draw them too small and too high.", { d: bl(head) + cv(earR) + cv(earL) }],
      ["Eyes in the middle", "The eyes sit halfway down the whole head, lower than you expect. Between them there is room for exactly one more eye. Draw them on the light line.", { ink: true, g: L(110, 93, 210, 93, dash) + [133.6, 151.2, 168.8, 186.4].map((x) => L(x, 86, x, 101, thin)).join(""), d: G("", eye(142.4, -1, "#8c93a8") + eye(177.6, 1, "#8c93a8")) + brow(142.4, -1) + brow(177.6, 1) }],
      ["Nose and mouth", "Draw only the underside of the nose, as wide as the gap between the eyes. The mouth sits a third of the way from nose to chin. The line between the lips is the darkest one.", { ink: true, d: nose + mouth }],
      ["Hair and neck", "Hair is one big shape that sits on top of the skull, not on it like paint. Draw that shape first, then a few long strands. The neck is wide: it starts almost at the corners of the jaw.", { d: bl(hair, 'fill="currentColor"') + neck, o: strands }]
    ],
    wrong: ["Eyes too high. Measure: the distance from the eyes to the top of the head equals the distance to the chin.", "Outlining the whole nose and every tooth. A few marks are enough."],
    task: "Draw three faces with the same map. Change one thing each time: a wider jaw, bigger eyes, a longer nose. They will be three different people."
  });

  /* ---- 25. features ---- */
  const lidU = "40,60 56,40 80,32 104,39 122,57", lidL = "40,60 60,69 84,71.5 106,66 122,57";
  const eyeShape = sp(lidU) + "L122 57" + sp(K.pts(lidL).reverse()).replace(/^M[^C]*/, "") + "Z";
  const nWing = cv("219,60 214,69 219,77 227,76") + cv("261,60 266,69 261,77 253,76"), nTip = cv("230,79 240,83 250,79");
  const nost = bl("222,76 228,72 233,75 229,78", 'fill="currentColor"') + bl("258,76 252,72 247,75 251,78", 'fill="currentColor"');
  const lipU = "38,150 60,138 73,134 80,138 87,134 100,138 122,150", lipM = "38,150 60,148 74,149 80,152 86,149 100,148 122,150", lipL = "38,150 58,165 80,170 102,165 122,150";
  const lipShape = (a, b) => sp(a) + sp(K.pts(b).reverse()).replace(/^M[^C]*/, "") + "Z";
  const earO = "230,167 226,152 219,134 226,117 243,112 257,121 259,138 252,151 249,163 243,173 235,174", earI = cv("225,136 230,123 243,119 251,128 250,140 243,148") + cv("231,142 236,131 244,133 243,142 236,149 233,158", thin);
  const lash = [[44, 55, 36, 48], [50, 48, 42, 39], [58, 41, 52, 32], [106, 41, 113, 31], [113, 47, 122, 38], [119, 53, 129, 46]].map(([a, b, c, d]) => tap([[a, b], [(a + c) / 2 + 1, (b + d) / 2 + 1.5], [c, d]], 2.6, true)).join("");
  lessons.push({
    id: "features", ch: 8, t: "Eyes, nose, mouth and ears", min: 15,
    why: "Practise the parts on their own, large, and they'll be easy when they are small. The trick is the same as always: each part is a simple form, not a symbol.",
    steps: [
      ["The eye is a ball", "Start with a ball. The eyelids are two skins that wrap around it. The highest point of the top lid and the lowest point of the bottom lid are not opposite each other.", { g: C(81, 54, 31), d: cv(lidU) + cv(lidL) }],
      ["Iris, pupil and light", "The top lid always covers a small slice of the iris, otherwise the eye looks frightened. Add a black pupil and one white spot. Draw the crease above and a few curved lashes near the corners.", { ink: true, d: clip(P(eyeShape), C(81, 49, 21) + dot(81, 49, 8.5)) + cv("44,48 60,32 82,25 106,32 120,44", thin) + lash + tap("34,28 60,12 90,9 126,22", 7), o: C(74, 43, 3.8, F("#fff")) }],
      ["The nose is three balls", "One larger ball for the tip and two small ones for the sides. Then draw only the outer curves and the nostrils. The nostrils are commas, not round holes.", { g: C(240, 65, 14) + C(223, 69, 8.5) + C(257, 69, 8.5) + L(232, 14, 230, 52) + L(248, 14, 250, 52), d: nWing + nTip + nost }],
      ["Start the mouth with the middle line", "The line where the lips meet is the most important one. It is a soft wave, not straight. The top lip is an M, the lower lip a wide U.", { ink: true, d: tap(lipM, 3.4) + cv(lipU) + cv(lipL) }],
      ["The ear is a question mark", "Draw a big C with a lobe, then a smaller curve inside that follows it, and a Y shape in the middle. That's enough for almost any drawing.", { d: bl(earO) + earI }],
      ["Shade the forms", "The top lid throws a shadow on the eyeball. The underside of the nose is dark. The top lip is darker than the lower one, because it faces down. The lower lip gets a highlight.", (() => { const s = F("#e9b592"), m = "#d0906d", d = "#a9654b"; return { drop: "all", u: R(0, 0, 320, 200, F("#f2c9a8")) + soft(3, bl("36,62 50,34 82,22 112,30 128,56 108,42 80,36 56,42", F(m, 0.7))) + P(eyeShape, F("#fdfaf5")) + clip(P(eyeShape), C(81, 49, 21, F("#4f7f8c")) + C(81, 55, 14, F("#7fb0b8")) + C(81, 49, 8.5, F(INK)) + soft(2, bl("36,60 56,38 80,30 104,37 126,57 104,46 80,41 56,48", F("#5b3a3a", 0.75)))) + soft(3.5, bl("219,60 214,72 226,80 240,84 254,80 266,72 261,60 250,72 240,74 230,72", F(d, 0.75)) + pg("250,14 252,54 262,62 258,14", F(m, 0.55))) + soft(3, C(238, 60, 5, F("#ffe9d6", 0.9))) + soft(2, bl("56,176 80,180 104,176 80,186", F(m, 0.8))) + P(lipShape(lipU, lipM), F("#b04f52")) + P(lipShape(lipM, lipL), F("#d57672")) + soft(1.6, E(78, 160, 15, 2.6, 0, F("#ffdcd4", 0.9))) + bl(earO, F("#e8ae8b")) + clip(bl(earO), soft(2.4, bl("231,142 226,128 240,120 250,128 249,142 238,150 234,162", F(d, 0.85)))), d: cv(lidU) + cv(lidL, thin) + clip(P(eyeShape), C(81, 49, 21, thin)) + cv("44,48 60,32 82,25 106,32 120,44", thin) + lash + tap("34,28 60,12 90,9 126,22", 7) + nWing + nTip.replace("/>", thin + "/>") + nost + tap(lipM, 3) + bl(earO, 'stroke-width="1.6"') + earI, o: C(74, 43, 3.8, F("#fff")) }; })()]
    ],
    wrong: ["A full round iris with white all around it. That is the look of panic.", "Lashes like a row of spikes. Let them curve and grow in small groups."],
    task: "Fill a page with ten eyes. Look in the mirror for half of them. Then five noses and five mouths."
  });

  /* ---- 26. figure ---- */
  const hU = 22.5, top = 14, lineY = (i) => top + i * hU;
  const sJ = { sh: [[71, 48], [109, 48]], el: [[65, 76], [115, 76]], wr: [[62, 101], [118, 101]], hip: [[80, 97], [100, 97]], kn: [[78, 138], [102, 138]], an: [[77, 176], [103, 176]] };
  const bones = (a) => pl(a, 'stroke-width="1.6"') + a.map((p) => dot(p[0], p[1], 2.2)).join("");
  const stickS = [0, 1].map((i) => bones([sJ.sh[i], sJ.el[i], sJ.wr[i]]) + bones([sJ.hip[i], sJ.kn[i], sJ.an[i]])).join("");
  const massS = E(90, 25.2, 8.6, 11.2) + E(90, 62, 17, 21) + pg("76,86 104,86 101,101 79,101");
  const wJ = { armB: [[228, 51], [246, 73], [266, 80]], armF: [[222, 51], [206, 74], [196, 95]], legF: [[224, 98], [247, 130], [255, 170]], legB: [[219, 98], [212, 138], [186, 162]] };
  const l2 = (j, a, b, c) => [(at) => limb(j[0], j[1], a, b, at), (at) => limb(j[1], j[2], b, c, at)];
  const walkPose = (c) => {
    const s = c || { skin: PAPER, shirt: PAPER, pants: PAPER, shoe: PAPER, hair: "currentColor", pants2: PAPER, skin2: PAPER, shirt2: PAPER };
    return fuse(l2(wJ.armB, 5.5, 4.4, 3.2).concat([(a) => C(268, 80, 4.6, a)]), s.skin2) + (c ? limb(wJ.armB[0], [240, 66], 6, 5.6, F(s.shirt2)) : "") + fuse([(a) => bl("181,158 190,164 192,174 186,182 180,176 177,166", a)], s.shoe) + fuse(l2(wJ.legB, 10, 7, 4.8), s.pants2) + fuse([(a) => bl("249,172 256,166 266,170 276,166 278,172 264,179 252,180", a)], s.shoe) + fuse(l2(wJ.legF, 10, 7.4, 5), s.pants) + fuse([(a) => limb([226, 34], [226, 46], 4.4, 5, a), (a) => bl("234,22 235,28 238,32 234,34 233,39 226,41 219,36 217,26 222,17 230,16", a)], s.skin) + bl("236,20 230,13 220,13 213,21 214,32 219,36 221,28 226,26 229,20", `fill="${s.hair}"`) + bl("216,48 226,45 236,50 238,64 236,82 235,100 222,103 209,99 211,80 210,60", `fill="${s.shirt}"`) + fuse(l2(wJ.armF, 5.6, 4.6, 3.3).concat([(a) => C(195, 98, 4.6, a)]), s.skin) + (c ? fuse([(a) => limb(wJ.armF[0], [211, 67], 6.4, 6, a)], s.shirt) : "");
  };
  const standPose = (c) => { const s = c || { skin: PAPER, shirt: PAPER, pants: PAPER, shoe: PAPER, hair: "currentColor" }; return fuse((c ? [] : [(a) => bl("70,46 82,42 90,45 98,42 110,46 112,58 106,78 106,100 90,103 74,100 74,78 68,58", a)]).concat([0, 1].flatMap((i) => [(a) => limb(sJ.sh[i], sJ.el[i], 5.4, 4.4, a), (a) => limb(sJ.el[i], sJ.wr[i], 4.4, 3.2, a), (a) => E(sJ.wr[i][0] + (i ? 1 : -1), 106, 3.8, 6, 0, a)])), s.skin) + fuse([0, 1].map((i) => (a) => E(sJ.an[i][0] + (i ? 3 : -3), 181, 7.5, 4, 0, a)), s.shoe) + fuse([(a) => pg("77,90 103,90 108,101 72,101", a)].concat([0, 1].flatMap((i) => [(a) => limb(sJ.hip[i], sJ.kn[i], 9.4, 7, a), (a) => limb(sJ.kn[i], sJ.an[i], 7, 5, a)])), s.pants) + fuse([(a) => limb([90, 34], [90, 44], 4.4, 5, a), (a) => E(90, 25.2, 8.6, 11.2, 0, a)], s.skin) + (c ? bl("70,46 82,42 90,45 98,42 110,46 112,58 106,78 106,100 90,103 74,100 74,78 68,58", `fill="${s.shirt}"`) : "") + (c ? fuse([0, 1].map((i) => (a) => limb([sJ.sh[i][0] + (i ? -1 : 1), 50], [sJ.el[i][0] + (i ? -1.6 : 1.6), 66], 6.2, 5.8, a)), s.shirt) + clip(bl("70,46 82,42 90,45 98,42 110,46 112,58 106,78 106,100 90,103 74,100 74,78 68,58"), R(72, 48, 36, 40, F(s.shirt))) : "") + bl("81,28 80,18 86,12 96,12 101,20 99,28 96,20 88,19", `fill="${s.hair}"`) + (c ? dot(86.8, 26, 0.9) + dot(93.2, 26, 0.9) + cv("87,31 90,32 93,31", 'stroke-width=".9"') : ""); };
  lessons.push({
    id: "figure", ch: 8, t: "The whole body, standing and walking", min: 20,
    why: "You don't need to know every muscle. You need the right lengths, three solid blocks for head, chest and hips, and tubes for arms and legs. That is enough for people who stand, walk and look alive.",
    steps: [
      ["Measure in heads", "An adult is about seven and a half heads tall. The middle of the body is at the hips, not at the belly. The knees are at about five and a half heads.", { g: Array.from({ length: 9 }, (_, i) => L(48, i === 8 ? 183 : lineY(i), 132, i === 8 ? 183 : lineY(i), thin)).join("") + [1, 2, 3, 4, 5, 6, 7].map((n) => T(37, lineY(n) - 8, n)).join("") + L(90, 10, 90, 186, dash) }],
      ["Three blocks and sticks", "Draw an egg for the head, a bigger egg for the ribs and a block for the hips. Connect arms and legs with sticks and a dot for each joint. Elbows reach the waist, hands reach the middle of the thigh.", { d: massS + stickS }],
      ["Turn sticks into tubes", "Wrap each stick with a tube that gets thinner towards the hand or foot. Upper arms and thighs are thickest. Draw the feet as wedges.", { ink: true, drop: "d", d: standPose() }],
      ["Now let it walk: line of action", "For movement, begin with one sweeping curve through the whole body. Then place the three blocks on it. When the left leg goes forward, the right arm does too.", { g: cv("226,14 230,60 214,110 188,166", dash), d: E(226, 28, 9, 11.5) + E(224, 66, 14.5, 20, 4) + pg("211,88 234,90 232,104 211,102") + Object.values(wJ).map(bones).join("") }],
      ["Build the walking figure", "Same recipe: tubes around the sticks. Draw the parts on the far side first, so the near arm and leg overlap them. One heel lands while the other foot pushes off.", { ink: true, drop: "d", u: standPose(), d: walkPose() }],
      ["Dress them", "Clothes follow the tubes underneath. Add folds only where the body bends: elbows, knees and hips. Make the far arm and leg a little darker.", { drop: "d", u: E(92, 184, 34, 4, 0, F("#d8d2c6")) + E(232, 182, 58, 4.5, 0, F("#d8d2c6")), d: standPose({ skin: "#e8b48f", shirt: "#4c9a8e", pants: "#3d4a6b", shoe: "#f1efe9", hair: "#3a2a25" }) + walkPose({ skin: "#b87b58", skin2: "#94603f", shirt: "#f0b43c", shirt2: "#c98a1f", pants: "#59708f", pants2: "#435674", shoe: "#c8503f", hair: "#241d22" }) + cv("240,120 246,126 254,127", thin) + cv("80,132 86,136", thin) + cv("94,136 100,132", thin) + cv("214,94 222,97 231,95", thin) + dot(231, 26, 1) }]
    ],
    wrong: ["Legs that are too short. From the hips down is half of the body.", "Stiff symmetrical poses. Shift the weight, tilt the hips or bend one knee."],
    task: "Pause a sports video ten times. Draw each pose in one minute: one curve, three blocks, sticks. Don't erase anything."
  });

  /* ---- 27. hand ---- */
  const kn = [[141, 106], [157, 100], [173, 102], [187, 110]], fm = [[136, 82], [156, 73], [176, 77], [195, 91]], ftip = [[132, 58], [155, 45], [179, 52], [203, 73]];
  const palm = "134,110 146,101 164,97 182,101 194,112 195,132 188,156 184,172 148,172 142,158 134,136", wrist = "149,166 148,204 184,204 183,166";
  const thumb = [[146, 150], [120, 126], [106, 104]];
  const hp = [(a) => pg(wrist, a), (a) => bl(palm, a)].concat(kn.flatMap((p, i) => [(a) => limb(p, fm[i], 8 - (i === 3 ? 1.4 : 0), 7.2 - (i === 3 ? 1.2 : 0), a), (a) => limb(fm[i], ftip[i], 7.2 - (i === 3 ? 1.2 : 0), 5.8 - (i === 3 ? 0.9 : 0), a)]), [(a) => limb(thumb[0], thumb[1], 14, 8.4, a), (a) => limb(thumb[1], thumb[2], 8.4, 6.4, a)]);
  const fold = (p, q, w) => { const t = Math.atan2(q[1] - p[1], q[0] - p[0]), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return cv([[x - Math.sin(t) * w, y + Math.cos(t) * w], [x + Math.cos(t) * -1.6, y + 1.8], [x + Math.sin(t) * w, y - Math.cos(t) * w]], thin); };
  const third = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const folds = kn.map((p, i) => { const tip = ftip[i]; const at = (t, w) => fold(third(p, tip, t - 0.01), third(p, tip, t + 0.01), w); return at(0.06, 5) + at(0.4, 5) + at(0.72, 4); }).join("") + fold([113, 115], [114, 116], 5);
  const lines = cv("138,128 156,126 172,118 178,106", thin) + cv("140,133 158,138 176,136 192,126", thin) + cv("139,134 152,144 158,160 156,170", thin);
  lessons.push({
    id: "hand", ch: 8, t: "Hands: start with a mitten", min: 15,
    why: "Everyone finds hands hard, because people start with the fingers. Start with the palm and one mitten for all fingers together, and a hand gets as simple as any other form.",
    steps: [
      ["The palm is a block", "Draw a square that is a bit wider at the top, and add the wrist. The palm takes up half of the hand's length.", { g: pg("137,108 191,104 187,170 145,172") + pl("149,172 149,200") + pl("183,171 183,200") }],
      ["Add the mitten and the thumb", "Draw one shape for all four fingers. Its top is a curve, highest at the middle finger. The thumb is a separate wedge that starts low, near the wrist.", { g: cv("137,108 128,62 140,46 156,38 180,44 204,64 208,78 191,104") + cv("139,108 160,98 180,101 191,108", dash) + bl("145,166 120,140 98,108 102,98 112,100 138,122") }],
      ["Divide the fingers", "Draw a line for the centre of each finger, fanning out from the wrist. The ring finger and index finger are nearly the same length, and the little one only reaches the last joint of its neighbour.", { d: kn.map((p, i) => bones([p, fm[i], ftip[i]])).join("") + bones(thumb) }],
      ["Tubes again", "Put a tube around each line. Fingers get slightly thinner towards the tip. Let the joints lie on curves, not on a straight row.", { ink: true, drop: "d", d: hp.slice(1).map((f) => f('stroke-width="1.6"')).join("") + pl("149,170 149,200") + pl("183,170 183,200") }],
      ["One clean outline", "Go around the outside only. Then add the creases: three for each finger and the big lines in the palm.", { drop: "d", d: fuse(hp) + folds + lines }],
      ["Give it volume", "The heel of the thumb and the pads under the fingers bulge a little, so they catch the light. The hollow of the palm and one side of each finger are darker.", { drop: "d", d: fuse(hp, "#eebb97") + clip(hp.map((f) => f("")).join(""), soft(3, bl("150,130 166,122 180,124 184,140 170,150 158,152", F("#c98662", 0.75)) + kn.map((p, i) => limb([p[0] + 6, p[1] - 2], [ftip[i][0] + 6, ftip[i][1]], 2.6, 2, F("#c98662", 0.8))).join("") + pg("180,150 190,150 190,204 176,204", F("#c98662", 0.8)) + limb([134, 148], [110, 116], 3, 2, F("#c98662", 0.6))) + soft(3, E(146, 140, 7, 11, -30, F("#ffdfc6", 0.9)) + E(164, 110, 16, 4, 0, F("#ffdfc6", 0.8)))) + folds + lines, u: E(166, 100, 1, 1, 0, F(PAPER)) }]
    ],
    wrong: ["Fingers like sausages of equal length. Check the curve across the tips.", "The thumb growing out of the side, next to the index finger. It starts near the wrist."],
    task: "Draw your own free hand in five positions: flat, fist, pointing, holding a cup, relaxed. Two minutes each."
  });

  /* ---- 28. cat ---- */
  const catB = "160,72 180,88 204,110 221,138 224,164 212,179 176,180 134,180 130,174 142,164 142,140 134,116 127,92 140,78";
  const catH = "118,62 116,48 112,26 128,38 142,36 156,38 172,24 169,48 167,64 156,79 142,84 127,78";
  const tailC = "210,174 240,178 262,166 262,146 248,138";
  const tail = (c) => cv(tailC, 'stroke-width="15"') + cv(tailC, `stroke="${c}" stroke-width="11"`);
  const catF = (iris) => bl("125,58 131,53 137,59 131,62", `fill="${iris}" stroke-width="1.4"`) + bl("148,59 154,53 160,58 154,62", `fill="${iris}" stroke-width="1.4"`) + E(131.4, 57.5, 1.3, 3.8, 0, 'fill="currentColor" stroke="none"') + E(153.6, 57.5, 1.3, 3.8, 0, 'fill="currentColor" stroke="none"') + pg("139.5,67 145.5,67 142.5,70", 'fill="currentColor" stroke-width="1.4"') + cv("135,74 139,75 142.5,71 146,75 150,74", thin);
  const wsk = [[128, 70, 104, 66], [128, 73, 104, 75], [157, 70, 181, 66], [157, 73, 181, 75]].map(([a, b, c, d]) => cv([[a, b], [(a + c) / 2, (b + d) / 2 - 2], [c, d]], 'stroke-width=".9"')).join("");
  const catL = cv("170,178 166,158 176,138 196,132 212,142") + cv("158,134 158,160 152,178") + L(138, 174, 138, 179, thin) + L(145, 174, 145, 179, thin) + L(162, 175, 162, 180, thin) + L(176, 174, 176, 179, thin);
  const stripesB = clip(bl(catB), ["206,104 194,112 188,124", "216,122 202,126 196,136", "224,142 210,144 202,152", "190,92 180,102 176,114", "227,160 214,162 206,168"].map((s) => tap(s, 7, true, F("#b4561c"))).join(""));
  const stripesH = clip(bl(catH), ["142,32 142,40 142,48", "134,34 135,41 137,47", "150,34 149,41 147,47", "116,60 122,63 127,64", "169,60 162,63 158,64"].map((s) => tap(s, 5, true, F("#b4561c"))).join(""));
  const stripesT = [["234,174 235,181"], ["254,168 259,174"], ["258,153 266,153"]].map(([s]) => cv(s, 'stroke="#b4561c" stroke-width="4" stroke-linecap="butt"')).join("");
  lessons.push({
    id: "cat", ch: 8, t: "A sitting cat", min: 12,
    why: "Animals are easier than people: small mistakes don't show. A sitting cat is a circle on top of a pear. Get those two right and it's a cat, even without a face.",
    steps: [
      ["Circle on a pear", "Draw a big leaning pear for the body and a circle for the head. The head overlaps the body, because the neck is hidden in fur.", { g: bl("150,74 176,84 212,118 224,152 212,178 150,180 136,150 134,104") + C(142, 58, 26) }],
      ["Haunch, legs and tail", "The back leg is folded into a big round shape low in the body. The front legs run straight down from the chest. The tail comes from the lowest point of the back and curls away.", { g: E(194, 156, 28, 24) + pl("138,120 142,176 156,176 158,130") + cv(tailC) }],
      ["Two triangles for ears", "Set the ears wide apart at the corners of the head, not on top. Add a cross for the face. The eyes sit just below the middle.", { g: pg("118,48 112,26 132,36") + pg("152,36 172,24 168,48") + L(142, 32, 142, 84, dash) + L(116, 58, 168, 58, dash) }],
      ["One smooth outline", "Draw the tail first, then body, then head on top. Make the back one long relaxed curve. Break the line with a few tufts at the cheeks and chest if you want it fluffier.", { ink: true, d: tail(PAPER) + bl(catB, `fill="${PAPER}"`) + bl(catH, `fill="${PAPER}"`) + catL }],
      ["The face is small", "Almond eyes with a thin upright pupil, a tiny triangle nose and a mouth like a flat W. Keep everything close together. The whiskers are fast light strokes.", { d: catF(PAPER) + wsk + pl("116,34 122,44 128,41", thin) + pl("168,33 163,43 157,41", thin) }],
      ["Coat and stripes", "Stripes follow the round body like the contour lines on the pumpkin. Add a light chest and a shadow on the floor.", { drop: "d", u: E(190, 181, 78, 6, 0, F("#d8d2c6")), d: tail("#ee9a4a") + stripesT + bl(catB, 'fill="#ee9a4a"') + clip(bl(catB), bl("128,84 150,82 158,104 156,132 148,150 134,130", F("#fdebd3")) + soft(3, pg("230,130 226,184 176,184 206,170", F("#c4651f", 0.8)))) + stripesB + bl(catB) + catL + bl(catH, 'fill="#ee9a4a"') + clip(bl(catH), bl("126,72 136,64 142,60 149,64 159,72 150,86 134,86", F("#fdebd3")) + pg("115,31 121,45 129,40", F("#e58c86")) + pg("169,30 164,45 156,40", F("#e58c86"))) + stripesH + bl(catH) + catF("#8cc152") + wsk }]
    ],
    wrong: ["Human eyes on a cat. Use tilted almonds and leave out the white.", "A thin neck between head and body. Let them melt together."],
    task: "Draw a cat that sleeps in a ball, one that stretches and one from behind. All from circles and pears."
  });

  /* ---- 29. four legs: fox ---- */
  const J = { f1: [[128, 106], [122, 128], [126, 150], [121, 172]], f2: [[138, 106], [139, 128], [146, 149], [144, 170]], h1: [[204, 102], [196, 130], [212, 150], [206, 172]], h2: [[210, 102], [212, 128], [228, 146], [225, 169]] };
  const legT = (j, k = 1) => [(a) => limb(j[0], j[1], 12 * k, 6.4, a), (a) => limb(j[1], j[2], 6.4, 4, a), (a) => limb(j[2], j[3], 4, 3.4, a), (a) => E(j[3][0] - 3, j[3][1] + 2.5, 6.4, 3.6, 0, a)];
  const trunkF = "106,74 122,76 150,82 180,80 206,80 221,92 220,110 204,118 176,112 150,118 128,122 112,112 104,94";
  const headF = "104,42 110,56 114,70 108,82 96,86 82,84 64,83 58,79 62,74 76,68 84,58 92,54";
  const earF1 = "90,56 88,34 100,44 104,56", earF2 = "102,54 108,32 115,46 112,62";
  const tailF = "214,88 236,92 262,112 284,140 266,142 240,132 222,112";
  const fox = (c) => { const s = c || { a: PAPER, b: PAPER, k: PAPER, w: PAPER }; const leg = (j, f, k2) => fuse(legT(j), f) + (c ? clip(legT(j).map((q) => q("")).join(""), R(90, 143, 170, 40, F(k2))) : ""); return leg(J.f2, s.b, "#1f1a22") + leg(J.h2, s.b, "#1f1a22") + bl(tailF, `fill="${s.a}"`) + (c ? clip(bl(tailF), bl("262,116 290,136 280,150 256,142 262,130", F(s.w))) + bl(tailF) : "") + leg(J.f1, s.a, s.k) + leg(J.h1, s.a, s.k) + bl(earF2, `fill="${c ? s.k : s.b}"`) + G("", bl(trunkF, `fill="${s.a}"`)) + clip(bl(trunkF), limb(J.f1[0], J.f1[1], 11.2, 5.6, F(s.a)) + limb(J.h1[0], J.h1[1], 11.2, 5.6, F(s.a))) + G("", limb(J.f1[0], [124, 122], 10.4, 6.6, F(s.a)) + limb(J.h1[0], [198, 122], 10.4, 6.8, F(s.a))) + (c ? clip(bl(trunkF), bl("104,84 116,90 122,108 132,120 112,118 102,104", F(s.w))) : "") + bl(headF, `fill="${s.a}"`) + (c ? clip(bl(headF), bl("58,80 76,77 92,76 104,82 98,90 70,90", F(s.w))) + bl(headF) : "") + bl(earF1, `fill="${s.a}"`) + (c ? bl("93,52 92,42 98,47 100,54", F(s.k)) : "") + E(61, 77.5, 3.2, 2.6, 0, 'fill="currentColor"') + E(86, 68, 2.4, 2, -20, 'fill="currentColor" stroke="none"') + cv("66,82 76,81 84,80", thin) + cv("136,92 134,104 128,116", thin) + cv("192,94 188,108 192,122", thin); };
  lessons.push({
    id: "animal", ch: 8, t: "Any animal on four legs: a fox", min: 15,
    why: "Dogs, horses, foxes, lions and deer all have the same plan. Learn it once, then change the lengths. The strange backwards knee on the back leg is not a knee at all: it is the heel.",
    steps: [
      ["Three balls", "A big one for the chest, a slightly smaller one for the hips, a small one for the head. The space between chest and hips decides how long the animal is.", { g: E(128, 98, 25, 23) + E(202, 98, 21, 20) + C(94, 68, 17) }],
      ["Join them", "Connect the balls with a line for the back and one for the belly. The belly rises towards the hips. Add two lines for the neck and a wedge for the snout.", { g: cv("104,56 122,74 160,80 206,78") + cv("126,121 160,116 200,117") + cv("88,84 100,94 106,108") + pl("80,60 58,77 88,84") }],
      ["Leg bones with joints", "Front leg: down from the shoulder, elbow at the belly line, then almost straight. Back leg: thigh goes forward to the knee, then back to the heel, then down. It makes a Z.", { d: Object.values(J).map(bones).join("") }],
      ["Flesh them out", "The upper legs are thick and muscular, the lower legs thin. Animals walk on their toes, so the paws are small. Add ears and a big tail.", { drop: "d", d: Object.values(J).flatMap((j) => legT(j)).map((f) => f('stroke-width="1.4"')).join("") + bl(earF1) + bl(earF2) + bl(tailF) }],
      ["Clean outline", "Draw the far legs first, then tail and near legs, then the body over them. Leave out lines where the legs flow into the body. Eye, nose and mouth are tiny.", { ink: true, drop: "d", d: fox() }],
      ["Colour makes the animal", "Orange coat, white chest, cheeks and tail tip, black legs and ears: a fox. With longer legs and a mane, the same skeleton is a horse.", { drop: "d", u: E(180, 176, 92, 7, 0, F("#cfdcb4")), d: fox({ a: "#e5742f", b: "#b9531d", k: "#2f262e", w: "#fdf3e6" }) }]
    ],
    wrong: ["Back legs that bend like human knees. Look for the Z.", "Legs like four table legs. They start inside the body, at shoulder and hip."],
    task: "Draw a horse, a dog and a deer from the same three balls. Change only the leg length, neck and head."
  });
})();
