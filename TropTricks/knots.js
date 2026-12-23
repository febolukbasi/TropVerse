/* TropTricks: knots. Each drawing is one path per rope; `cross` says, crossing by crossing along that rope,
   whether it goes over (o) or under (u). dev/troptricks/check.js checks that the two ropes of every crossing agree.
   A step shows the rope only as far as you have tied it. */
(() => {
  "use strict";
  const T = (window.TRICKS = window.TRICKS || []);

  /* ---- drawing ---- */
  // smooth curve through the points (Catmull-Rom), as many short straight pieces
  function sample(p) {
    const out = [p[0]], mark = [0]; // mark[i] = where point i ended up
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let k = 1; k <= 16; k++) {
        const t = k / 16, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
      }
      mark.push(out.length - 1);
    }
    return { pts: out, mark };
  }
  function meet(a, b, c, d) {
    const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
    if (!den) return null;
    const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    return t >= 0 && t < 1 && u >= 0 && u < 1 ? { t, u } : null;
  }
  // every crossing of the ropes, in the order each rope passes through them
  function crossings(ropes) {
    const lines = ropes.map((r) => sample(r.p)), found = [];
    lines.forEach((A, i) => lines.forEach((B, j) => {
      if (j < i) return;
      for (let m = 0; m < A.pts.length - 1; m++) for (let n = j === i ? m + 3 : 0; n < B.pts.length - 1; n++) {
        const h = meet(A.pts[m], A.pts[m + 1], B.pts[n], B.pts[n + 1]);
        if (h) found.push({ a: [i, m + h.t], b: [j, n + h.u] });
      }
    }));
    const along = ropes.map((_, i) => found.flatMap((c) => [c.a[0] === i && { c, at: c.a[1], side: "a" }, c.b[0] === i && { c, at: c.b[1], side: "b" }]).filter(Boolean).sort((x, y) => x.at - y.at));
    along.forEach((list, i) => { const s = ropes[i].cross.replace(/\s/g, ""); list.forEach((e, k) => { e.c[e.side + "o"] = s[k]; }); });
    return { lines, found, along };
  }
  const d = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
  const stroke = (pts, w, colour) => `<path d="${d(pts)}" fill="none" stroke="var(--tv-surface)" stroke-width="${w + 8}" stroke-linejoin="round"/><path d="${d(pts)}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const COL = ["var(--tv-accent)", "#7aa7e8"];
  // upTo: for each rope, how many of its points are tied so far (nothing = all of them)
  function knot(k, upTo, label, extra) {
    const { lines, found } = crossings(k.ropes);
    const end = lines.map((L, i) => (upTo ? (upTo[i] ? L.mark[upTo[i] - 1] : 0) : L.pts.length - 1));
    let svg = "";
    lines.forEach((L, i) => { if (end[i]) svg += stroke(L.pts.slice(0, end[i] + 1), 13, COL[i]); });
    found.forEach((c) => {
      const [top, low] = c.ao === "o" ? [c.a, c.b] : [c.b, c.a];
      if (top[1] > end[top[0]] || low[1] > end[low[0]]) return;
      const L = lines[top[0]].pts, at = Math.round(top[1]);
      const bit = (reach) => {
        let from = at, to = at, run = 0;
        while (from > 0 && run < reach) { run += Math.hypot(L[from][0] - L[from - 1][0], L[from][1] - L[from - 1][1]); from--; }
        run = 0;
        while (to < end[top[0]] && run < reach) { run += Math.hypot(L[to + 1][0] - L[to][0], L[to + 1][1] - L[to][1]); to++; }
        return d(L.slice(from, to + 1));
      };
      // the colour reaches a little further than the outline, so no seam shows at the ends of the patch
      svg += `<path d="${bit(15)}" fill="none" stroke="var(--tv-surface)" stroke-width="21"/><path d="${bit(21)}" fill="none" stroke="${COL[top[0]]}" stroke-width="13" stroke-linejoin="round"/>`;
    });
    lines.forEach((L, i) => { // a dot marks the working end while you tie
      if (upTo && end[i] && upTo[i] < k.ropes[i].p.length) svg += `<circle cx="${L.pts[end[i]][0]}" cy="${L.pts[end[i]][1]}" r="11" fill="${COL[i]}" stroke="var(--tv-text)" stroke-width="3"/>`;
    });
    return `<svg class="tk-art" viewBox="${k.box}" role="img" aria-label="${label}">${svg}${extra || ""}</svg>`;
  }

  const EIGHT = { box: "60 10 290 390", ropes: [{ cross: "ouou ouou", p: [[220, 385], [220, 320], [220, 255], [214, 200], [180, 135], [160, 80], [200, 42], [255, 65], [268, 125], [240, 165], [185, 190], [145, 222], [150, 258], [195, 272], [265, 268], [310, 230], [300, 150], [250, 105], [200, 95], [140, 75], [100, 40]] }] };
  const REEF = { box: "0 40 400 220", ropes: [
    { cross: "ouo ouo", p: [[10, 125], [70, 125], [150, 125], [200, 100], [240, 78], [285, 100], [305, 150], [285, 200], [240, 222], [200, 200], [150, 175], [70, 175], [10, 175]] },
    { cross: "uou uou", p: [[390, 125], [330, 125], [250, 125], [200, 100], [160, 78], [115, 100], [95, 150], [115, 200], [160, 222], [200, 200], [250, 175], [330, 175], [390, 175]] }] };
  const BEND = { box: "0 30 400 280", ropes: [
    { cross: "ouu ouo", p: [[10, 110], [90, 110], [170, 110], [240, 110], [285, 122], [305, 150], [285, 178], [240, 190], [170, 190], [90, 190], [10, 190]] },
    { cross: "uoou uouo", p: [[255, 295], [236, 240], [232, 190], [232, 150], [226, 108], [205, 72], [170, 62], [150, 90], [148, 150], [150, 205], [164, 232], [186, 232], [200, 192], [212, 158], [240, 135], [275, 118], [320, 75], [345, 50]] }] };
  const BOW = { box: "70 0 280 350", ropes: [{ cross: "ouu oouuo uouoou", p: [[180, 4], [180, 50], [180, 85], [178, 118], [176, 150], [196, 182], [240, 192], [282, 170], [288, 125], [255, 100], [215, 100], [170, 112], [130, 140], [100, 200], [98, 275], [150, 325], [250, 330], [312, 285], [305, 225], [285, 200], [268, 172], [262, 140], [262, 100], [258, 65], [232, 42], [180, 38], [152, 52], [150, 75], [170, 88], [200, 92], [222, 115], [228, 150], [232, 190], [240, 225], [248, 275]] }] };

  // the clove hitch goes round a post, so its layers are listed back to front
  function clove(step) {
    const line = (pts, w, colour) => stroke(sample(pts).pts, w, colour);
    const rope = (pts) => line(pts, 13, COL[0]);
    const front1 = [[150, 290], [150, 230], [150, 150], [150, 100], [140, 82]], back1 = [[140, 82], [118, 100], [112, 150], [118, 205], [132, 218]];
    const cross = [[132, 218], [165, 205], [215, 140], [250, 90], [266, 82]], back2 = [[266, 82], [282, 100], [285, 150], [280, 200], [262, 222]];
    const front3 = [[262, 222], [232, 222], [208, 195], [202, 150], [202, 90], [202, 25]];
    const post = `<rect x="30" y="122" width="340" height="56" rx="10" fill="var(--tv-hover)" stroke="var(--tv-line-bold)" stroke-width="2"/><text x="40" y="155">post</text>`;
    let s = "";
    if (step >= 2) s += rope(back1); if (step >= 4) s += rope(back2);
    s += post;
    s += rope(front1); if (step >= 4) s += rope(front3); if (step >= 3) s += rope(cross);
    return `<svg class="tk-art" viewBox="20 10 360 290" role="img" aria-label="Clove hitch on a post, ${["front strand up over the post", "round the back", "crossing diagonally over itself", "finished"][step - 1]}">${s}</svg>`;
  }

  const add = (o) => T.push(Object.assign({ cat: "Knots", safety: "Never tie anything around a neck or anyone's body, and never trust a knot you've just learned with a person's weight." }, o));
  const need = "A shoelace or about a metre of soft cord. Thicker cord is easier to follow.";

  add({ id: "figure-eight", name: "Figure-eight knot", level: "Easy", mins: 3, need,
    effect: "A chunky stopper knot that won't slip through a hole and is easy to untie.",
    steps: [
      { t: "Make a loop: take the end up, round, and back <b>over</b> the long part.", art: () => knot(EIGHT, [12], "A loop with the end crossing over the standing part") },
      { t: "Carry the end <b>under</b> the long part, from left to right.", art: () => knot(EIGHT, [16], "The end now passes under the standing part") },
      { t: "Come back up and go <b>down into the loop</b>: over its side first.", art: () => knot(EIGHT, [19], "The end entering the loop from the front") },
      { t: "Out under the other side of the loop. Pull both ends. You should see the shape of an 8.", art: () => knot(EIGHT, null, "Finished figure-eight knot, loose") }],
    tips: ["Say “round the neck of the eight, then through its head” while you tie.", "Tighten by pulling the two long ends, not the loop."],
    show: "Race someone: you tie a figure eight, they untie your last one." });

  add({ id: "reef", name: "Reef (square) knot", level: "Easy", mins: 3, need: "Two ends: two laces, or both ends of one cord. Two colours help.",
    effect: "The neat, flat knot for parcels, bandages and bin bags.",
    steps: [
      "Hold one end in each hand. Cross <b>right over left</b>, then wrap it under and pull it up. That's the first half.",
      "Now cross <b>left over right</b> (the same end as before), wrap under and pull through.",
      { t: "Check it: each short end leaves on the <b>same side</b> as its own long part, and the two loops hug each other.", art: () => knot(REEF, null, "Reef knot, loose: two interlocked loops") },
      "Pull all four parts to tighten."],
    tips: ["“Right over left, left over right, makes a knot both tidy and tight.”", "If it looks twisted and crooked you've tied a granny knot: do the second half the other way.", "It can slip. Don't use it to join two ropes that must hold."],
    show: "Show someone the granny knot and the reef side by side." });

  add({ id: "clove", name: "Clove hitch", level: "Easy", mins: 4, need: "A cord, and a post: a broom handle or chair leg.",
    effect: "Fastens a rope to a post in seconds.",
    steps: [
      { t: "Take the end up in front of the post and over the top.", art: () => clove(1) },
      { t: "Bring it down behind the post and out underneath, to the left of your first strand.", art: () => clove(2) },
      { t: "Go up <b>diagonally across the front</b>, crossing over your first strand, and over the top again.", art: () => clove(3) },
      { t: "Down behind, round to the front, then up <b>under the diagonal</b>. Pull both ends.", art: () => clove(4) }],
    tips: ["The finished hitch shows a diagonal with both ends tucked beside and under it, pointing opposite ways.", "It can loosen if the post turns, so keep tension on it."],
    show: "Hang something from a chair leg with it, then undo it in one go." });

  add({ id: "sheet-bend", name: "Sheet bend", level: "Medium", mins: 6, need: "Two cords, ideally two colours and two thicknesses.",
    effect: "Joins two different ropes when a reef knot would slip.",
    steps: [
      { t: "Make a U-shaped bend (a bight) in the thicker cord and hold it.", art: () => knot(BEND, [11, 0], "A U-shaped bend in the first cord") },
      { t: "Bring the thin cord's end <b>up through the U</b> from underneath.", art: () => knot(BEND, [11, 4], "The second cord coming up through the bend") },
      { t: "Go out over one side of the U, then <b>behind both sides</b>.", art: () => knot(BEND, [11, 11], "The second cord wrapping behind both sides") },
      { t: "Come back over the other side and tuck the end <b>under its own strand</b>, not under the U.", art: () => knot(BEND, null, "Finished sheet bend, loose") },
      "Hold the thick cord's two parts together in one hand and pull the thin cord's long part to tighten."],
    tips: ["The two short ends should finish on the same side.", "If there's a big difference in thickness, wrap round a second time before tucking (a double sheet bend)."],
    show: "Join a shoelace to a thick cord and let someone try to pull them apart." });

  add({ id: "bowline", name: "Bowline", level: "Medium", mins: 10, need,
    effect: "A loop that won't slip or jam. Sailors' favourite, and the rabbit story everyone remembers.",
    steps: [
      { t: "Hang the long part from the top. Make a small loop in it, with the side that carries on to your end lying <b>on top</b>. This is the rabbit's hole.", art: () => knot(BOW, [13], "A small loop with the top strand crossing over") },
      { t: "Leave a big loop as large as you want it. The end is the rabbit.", art: () => knot(BOW, [20], "The big loop, with the end coming back towards the hole") },
      { t: "The rabbit comes <b>up out of the hole</b> from underneath…", art: () => knot(BOW, [23], "The end coming up through the small loop") },
      { t: "…runs <b>behind the tree</b> (the long part above the hole)…", art: () => knot(BOW, [28], "The end passing behind the standing part") },
      { t: "…and goes <b>back down the hole</b>, next to where it came up.", art: () => knot(BOW, null, "Finished bowline, loose") },
      "Hold the end together with the side of the big loop beside it, and pull the long part."],
    tips: ["Leave the end at least as long as your hand.", "If it falls apart into a straight rope, your first loop was the wrong way round."],
    show: "Tie it one-take while telling the rabbit story to a child." });

  add({ id: "ian-knot", name: "Tie shoes in two seconds (Ian knot)", level: "Medium", mins: 10, need: "A laced shoe.", safety: "",
    effect: "Both loops at once, and one pull. People ask to see it again in slow motion.",
    steps: [
      "Cross the laces and tie the usual first half knot.",
      "<b>Left hand:</b> pinch the left lace between thumb and first finger so it makes a loop with the tip hanging on <b>your side</b> (front).",
      "<b>Right hand:</b> pinch the right lace the same way, but with the tip hanging on the <b>far side</b> (back).",
      "Bring the hands together so the two loops pass through each other.",
      "With the fingers already inside, each hand grabs the far strand of the <b>other</b> loop.",
      "Pull both hands apart. The bow appears."],
    why: "It makes exactly the same knot as the ordinary bow, only both sides are formed at once.",
    tips: ["If the bow sits crooked, start the first half knot the other way round.", "Go slowly ten times before trying to be fast. Ian Fieggen, who worked it out, has photos on his shoelace site if a step is unclear."],
    show: "“Watch my hands.” Tie one shoe, then offer to do theirs." });

  window.TK_KNOTS = { EIGHT, REEF, BEND, BOW, crossings, knot, clove };
})();
