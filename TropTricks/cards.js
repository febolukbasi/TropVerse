/* TropTricks: card shuffles, cuts and displays. The drawings are simple diagrams:
   packets of cards are bars, fingertips are round marks. */
(() => {
  "use strict";
  const T = (window.TRICKS = window.TRICKS || []);
  const add = (o) => T.push(Object.assign({ cat: "Cards" }, o));
  const need = "A deck of cards. A soft surface such as a tablecloth helps.";

  /* ---- drawing helpers ---- */
  const svg = (label, body, h) => `<svg class="tk-art" viewBox="0 0 320 ${h || 180}" role="img" aria-label="${label}">${body}</svg>`;
  // a packet seen from its end: centre x/y, width, thickness, tilt, second colour
  const pack = (x, y, w, t, turn, alt) => `<g transform="rotate(${turn || 0} ${x} ${y})"><rect x="${x - w / 2}" y="${y - t / 2}" width="${w}" height="${t}" rx="3" fill="${alt ? "#7aa7e8" : "var(--tv-accent)"}" stroke="var(--tv-surface)" stroke-width="2"/></g>`;
  const tip = (x, y, label, lx, ly) => `<circle cx="${x}" cy="${y}" r="10" fill="var(--tv-hover)" stroke="currentColor" stroke-width="2"/><text x="${lx}" y="${ly}" text-anchor="middle">${label}</text>`;
  const arrow = (path, end, turn) => `<path d="${path}" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/><path transform="translate(${end[0]} ${end[1]}) rotate(${turn})" d="M-9 -6L0 0L-9 6" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`;
  const text = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;

  add({ id: "overhand", name: "Overhand shuffle", level: "Easy", mins: 5, need,
    effect: "The everyday shuffle, plus a secret: how to keep the top card on top.",
    steps: [
      { t: "Right hand holds the deck on its long edge from above: thumb at one end, fingers at the other. Left hand waits underneath, cupped.", art: () => svg("The deck held above the cupped left hand", pack(160, 50, 150, 34) + text(160, 22, "deck (right hand)") + pack(160, 140, 150, 6, 0, 1) + text(160, 166, "left hand")) },
      { t: "Lower the deck into the left palm. With your left thumb, hold back a few cards from the top and lift the rest away.", art: () => svg("The left thumb keeps a small packet while the rest lifts", pack(160, 55, 150, 26) + text(160, 30, "rest of the deck lifts") + arrow("M255 90V45", [255, 45], -90) + pack(160, 132, 150, 8, 0, 1) + tip(120, 118, "left thumb", 60, 112)) },
      "Bring the deck down again, drop another small packet on top of the last one, and repeat until the right hand is empty.",
      "<b>Keep the top card on top:</b> at the start, pull off only that one card first, slightly out of line so you can feel it. Shuffle the rest onto it. It's now on the bottom.",
      "Shuffle again, and this time drop single cards at the very end so your card lands last. It's back on top."],
    tips: ["Keep the packets small and the rhythm even.", "Do the control without looking at your hands, chatting as you go."],
    show: "Let someone see the top card, shuffle, and turn it over again." });

  add({ id: "riffle", name: "Riffle shuffle", level: "Medium", mins: 10, need,
    effect: "The dealer's shuffle: two halves flutter into each other.",
    steps: [
      { t: "Cut the deck into two halves and lay them end to end, short ends almost touching.", art: () => svg("Two half packets end to end, seen from the side", pack(90, 110, 120, 24) + pack(230, 110, 120, 24, 0, 1) + text(90, 145, "left half") + text(230, 145, "right half")) },
      { t: "On each half: thumb on the inner end, first finger curled on top, other fingers against the outer end. Lift the inner ends with your thumbs.", art: () => svg("Both inner ends lifted by the thumbs, fingers pressing on top", pack(95, 108, 120, 16, -12) + pack(225, 108, 120, 16, 12, 1) + tip(152, 115, "thumb", 135, 158) + tip(168, 115, "thumb", 190, 158) + tip(80, 90, "finger", 80, 68) + tip(240, 90, "finger", 240, 68)) },
      { t: "Let cards slip off both thumbs a few at a time, so the two halves weave together.", art: () => svg("The inner ends interleaving", [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i % 2 ? pack(205, 140 - i * 7, 110, 5, 0, 1) : pack(115, 140 - i * 7, 110, 5))).join("") + arrow("M20 60Q30 110 52 128", [52, 128], 45) + arrow("M300 60Q290 110 268 128", [268, 128], 135)) },
      "Push the two halves together and square the deck."],
    tips: ["Riffle on a table first. In the hands comes later.", "A little pressure goes a long way: you're bending the cards, not folding them."],
    show: "Shuffle before a game and watch who notices." });

  add({ id: "bridge", name: "The bridge finish", level: "Medium", mins: 8, need,
    effect: "The waterfall that squares the deck after a riffle, with a satisfying purr.",
    steps: [
      "Riffle, but don't push the halves fully together: leave them overlapping by about a third of their length.",
      "Lift the whole deck. Thumbs on top of the overlapped middle, fingers underneath each outer end.",
      { t: "Bend the ends <b>downwards</b> with your fingers while the thumbs hold the middle, making an arch.", art: () => svg("The deck arched, thumbs on top of the middle, fingers curling the ends down", `<path d="M50 130Q160 30 270 130" fill="none" stroke="var(--tv-accent)" stroke-width="20" stroke-linecap="round"/>` + tip(145, 62, "thumbs", 108, 45) + tip(175, 62, "", 175, 45) + tip(62, 140, "fingers", 62, 168) + tip(258, 140, "fingers", 258, 168) + arrow("M20 90V125", [20, 125], 90) + arrow("M300 90V125", [300, 125], 90)) },
      "Keep your thumbs on top and slowly let your fingers go flat. The cards spring together one after another into a squared deck."],
    tips: ["Keep your palms close around the deck so nothing shoots sideways.", "If nothing falls, the overlap is too long. If everything explodes, it's too short."],
    show: "Do two riffles with bridges before dealing." });

  add({ id: "swing-cut", name: "Swing cut", level: "Easy", mins: 5, need,
    effect: "A smooth two-handed cut that looks like you've done this before.",
    steps: [
      "Hold the deck from above in your right hand: thumb on the near short end, middle finger on the far end.",
      { t: "With your right first finger, lift half the deck at the far end and swing it out to the left. It hinges on your thumb.", art: () => svg("Seen from above: the top half swings left around the near corner", `<rect x="150" y="30" width="80" height="120" rx="7" fill="var(--tv-hover)" stroke="currentColor" stroke-width="2"/><g transform="rotate(-40 160 148)"><rect x="150" y="30" width="80" height="120" rx="7" fill="var(--tv-accent)" fill-opacity=".85" stroke="var(--tv-surface)" stroke-width="2"/></g>` + tip(160, 150, "thumb", 160, 176) + arrow("M196 22Q140 0 92 30", [92, 30], 140) + text(268, 92, "bottom half"), 190) },
      "Your left hand takes the swung packet. That's the top half.",
      "Move the right hand's packet over and place it on top of the left's. Square up."],
    tips: ["Make it one flowing movement, not three.", "Chain two swing cuts to look fancy."],
    show: "Use it every time someone says “cut the cards”." });

  // end view of a one-handed cut
  const palm = `<path d="M55 110Q60 165 160 165Q260 165 268 105" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>` + text(160, 182, "left palm, seen from the end of the deck");
  add({ id: "charlier", name: "Charlier cut (one-handed)", level: "Hard", mins: 10, need,
    effect: "Cut the deck with one hand. The classic first flourish.",
    steps: [
      { t: "Hold the deck in your left hand, raised above the palm: <b>thumb</b> on one long edge, <b>middle and ring fingers</b> on the other. First finger hangs curled underneath.", art: () => svg("The deck held above the palm between thumb and fingers", palm + pack(160, 70, 130, 36) + tip(84, 66, "thumb", 45, 50) + tip(236, 66, "fingers", 276, 50) + tip(160, 135, "first finger", 160, 115), 190) },
      { t: "Relax your thumb a little so the <b>bottom half drops</b> into the palm. Keep hold of the top half.", art: () => svg("The bottom half has dropped to the palm on the thumb side", palm + pack(160, 60, 130, 17) + pack(152, 122, 130, 17, -28, 1) + tip(84, 58, "thumb", 45, 42) + tip(236, 58, "fingers", 276, 42) + tip(172, 140, "first finger", 172, 118), 190) },
      { t: "With your first finger, <b>push the dropped half up</b> toward the thumb, until its edge clears the top half.", art: () => svg("The first finger pushes the lower half up past the edge of the top half", palm + pack(166, 66, 130, 17) + pack(92, 98, 116, 17, -82, 1) + tip(84, 30, "thumb", 45, 26) + tip(236, 64, "fingers", 276, 48) + tip(108, 142, "first finger", 172, 138) + arrow("M140 142Q112 128 112 102", [112, 102], -90), 190) },
      { t: "Open your thumb so the top half falls onto your finger. The other half comes down on top. Uncurl the finger and close up.", art: () => svg("The packets have changed places", palm + pack(160, 100, 130, 18, 0, 0) + pack(160, 80, 130, 18, -6, 1) + tip(84, 72, "thumb", 45, 56) + tip(236, 82, "fingers", 276, 66), 190) }],
    tips: ["Practise over a bed: you'll drop it many times.", "A small hand can hold less than a full deck at first. Start with half a deck."],
    show: "Do it while talking, without looking down." });

  add({ id: "ribbon", name: "Ribbon spread and turnover", level: "Medium", mins: 10, need: "A deck of cards and a tablecloth, rug or card mat.",
    effect: "Spread the deck in a perfect line, then flip the whole line like dominoes.",
    steps: [
      { t: "Square the deck face down at your left. First finger rests along the long edge; spread to the right in one smooth, light stroke.", art: () => svg("Cards spread in an even overlapping line", Array.from({ length: 16 }, (_, i) => `<rect x="${20 + i * 15}" y="50" width="50" height="78" rx="6" fill="var(--tv-accent)" stroke="var(--tv-surface)" stroke-width="2"/>`).join("") + arrow("M40 150H260", [260, 150], 0) + text(150, 172, "one smooth stroke")) },
      "Slide your finger under the left end card and tip it up onto its edge.",
      { t: "Keep lifting and guide it to the right: every card follows and flips face up.", art: () => svg("A wave of cards turning over from left to right", Array.from({ length: 7 }, (_, i) => `<rect x="${20 + i * 17}" y="96" width="46" height="14" rx="3" fill="#7aa7e8" stroke="var(--tv-surface)" stroke-width="2"/>`).join("") + Array.from({ length: 9 }, (_, i) => pack(165 + i * 15, 100 - Math.max(0, 3 - i) * 14, 56, 9, -20 - Math.max(0, 3 - i) * 22)).join("") + arrow("M70 60Q130 20 190 40", [190, 40], 20) + text(80, 135, "face up") + text(240, 135, "face down")) },
      "Catch the last card and close the ribbon from one end."],
    tips: ["A shiny table won't work: the cards need a little grip.", "Press with the weight of your hand only."],
    show: "Spread, let them point at a card, then turn the whole deck." });

  add({ id: "fan", name: "One-thumb fan", level: "Medium", mins: 8, need: "A deck of cards. Newer cards slide much better.",
    effect: "Open the deck into a neat circle of cards.",
    steps: [
      "Hold the squared deck upright in your left hand: thumb on the face near the <b>bottom left corner</b>, fingers behind.",
      "Put your right thumb on the top left corner of the deck.",
      { t: "Sweep the right thumb <b>to the right and down</b> in a curve. The left thumb stays still and is the pivot.", art: () => svg("A fan of cards turning around the left thumb", Array.from({ length: 13 }, (_, i) => `<rect x="138" y="40" width="54" height="100" rx="6" transform="rotate(${-60 + i * 10} 150 136)" fill="var(--tv-accent)" stroke="var(--tv-surface)" stroke-width="2"/>`).join("") + tip(150, 134, "left thumb (pivot)", 150, 196) + arrow("M60 45Q150 -15 250 50", [250, 50], 45), 205) },
      "Close it by pushing the right side back with your right hand."],
    tips: ["Start by pressing hard enough to move cards but not to drag them as a block.", "Old, sticky cards are the usual reason a fan clumps."],
    show: "Fan the deck when you ask someone to take a card." });
})();
