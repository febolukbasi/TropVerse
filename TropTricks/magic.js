/* TropTricks: classic magic. Every method here is old and widely taught; the maths ones are checked in dev/troptricks/check.js. */
(() => {
  "use strict";
  const T = (window.TRICKS = window.TRICKS || []);
  const S = (...t) => t.map((x) => (typeof x === "string" ? { t: x } : x));
  const add = (o) => T.push(Object.assign({ cat: "Magic" }, o));

  add({ id: "key-card", name: "I'll find your card", level: "Easy", mins: 5,
    effect: "They pick a card, lose it in the deck and cut it. You still find it.",
    need: "An ordinary deck of cards.",
    steps: S("Let them shuffle. As you square the deck, sneak one look at the <b>bottom card</b>. That is your “key card”. Remember it.",
      "Fan the cards face down. They take any card, look at it and remember it.",
      "Cut about half the deck onto the table. Ask them to put their card on top of that half.",
      "Put the other half on top. Their card is now directly under your key card.",
      "They may cut the deck, then complete the cut (bottom part goes on top). Once or twice is fine.",
      "Take the deck face down and turn cards over one at a time from the top, looking for your key card. The <b>very next card</b> is theirs.",
      "Don't name it straight away. Touch a few cards, “read their mind”, then push theirs out."),
    why: "Cutting never changes which card sits next to which; it only changes where the circle starts. In the one rare case where your key card ends up at the very bottom of the deck, theirs is the top card.",
    tips: ["Glance at the bottom card while tapping the deck on the table, when nobody is watching you.", "Never let them shuffle after their card goes back. Cuts only.", "Don't repeat it for the same person straight away."],
    show: "Find one person's card. If they ask for it again, do a different trick." });

  add({ id: "twenty-one", name: "The 21-card trick", level: "Easy", mins: 8,
    effect: "They only think of a card. After three deals, you know which one.",
    need: "Any 21 cards.",
    steps: S("Deal the 21 cards face up into <b>three columns</b>: one card to each column in turn, left to right, seven rows.",
      "They think of any card they see and tell you only <b>which column</b> it's in.",
      "Gather the columns one by one, putting <b>their column in the middle</b> (second). Don't change the order inside a column.",
      "Turn the pile face down, then deal it out face up again the same way: one to each column in turn, from the top.",
      "Ask which column, and gather with that column in the middle again.",
      "Deal and gather a third time, their column in the middle.",
      "Now count from the top of the face-down pile. The <b>11th card</b> is theirs. Spell a magic word, or have them name their card and turn the 11th over."),
    why: "Each round squeezes the possible places for their card closer to the middle. After three rounds only one place is left: the 11th, the exact centre of 21.",
    tips: ["Gather by sliding each column into a neat pile in the same direction every time.", "Hide the count: spell an 11-letter word such as ABRACADABRA, one card per letter."],
    show: "Do it once and end on ABRACADABRA." });

  add({ id: "twenty-seven", name: "Their number, their card", level: "Medium", mins: 10,
    effect: "They name a number from 1 to 27. After three deals, their card is exactly at that number.",
    need: "27 cards.",
    steps: S("They name a number from 1 to 27. Take away 1 in your head.",
      "Split that number into nines, threes and ones, in this order: <b>how many ones, how many threes, how many nines</b>. Example: they say 20, so 19 = 1 one, 0 threes, 2 nines.",
      "Each of those three numbers tells you where their pile goes in one gather: <b>0 = top, 1 = middle, 2 = bottom</b> (of the face-down pack). For 20: middle, then top, then bottom.",
      "Deal the 27 cards face up into three columns, one to each in turn. They think of a card and point to its column.",
      "Pick up each column, keeping its order, and turn that pile <b>face down</b>. Stack the three with theirs in your first position (top, middle or bottom).",
      "Deal the same way again, ask again, and gather with theirs in your second position. Then a third time, using your third position.",
      "Count down the face-down pack to their number. That card is theirs."),
    why: "Every deal and gather locks in one more part of the card's final position, like setting the digits of a number in base three.",
    tips: ["Practise the sum first with the trainer below until it takes two seconds.", "Keep each pile's order. Pick up whole columns, don't scoop."],
    show: "Ask for their lucky number before you deal anything." ,
    drill: (box, { el, btn }) => {
      const P = ["top", "middle", "bottom"];
      box.innerHTML = `<h3>Trainer: where does the pile go?</h3>`;
      const q = el("p", "tk-big"), out = el("p"); out.setAttribute("role", "status");
      let n = 0;
      const next = () => { n = 1 + Math.floor(Math.random() * 27); q.textContent = n; out.textContent = "Say the three positions, then check."; };
      const row = el("div", "tv-row");
      row.append(btn("Check", "tv-btn--primary", () => { const k = n - 1; out.textContent = `${k} = ${k % 3} ones, ${Math.floor(k / 3) % 3} threes, ${Math.floor(k / 9)} nines → ${P[k % 3]}, ${P[Math.floor(k / 3) % 3]}, ${P[Math.floor(k / 9)]}`; }), btn("New number", "", next));
      box.append(q, out, row); next();
    } });

  add({ id: "four-robbers", name: "The four robbers", level: "Easy", mins: 6,
    effect: "Four jacks break into different floors of a house, then all meet again on the roof.",
    need: "A deck of cards.",
    steps: S("Before you start, in secret: take the four jacks and <b>three other cards</b>.",
      "Hold the jacks face up in a fan with the three others hidden, squared up, <b>behind the last jack</b>. It must look like exactly four jacks.",
      "Say “four robbers”, close the fan and put all seven face down on top of the deck. The three other cards are now on top, with the jacks under them.",
      "“The deck is their house.” Take the top card without showing it and slide it in near the bottom: “robber one takes the cellar.”",
      "Put the next card into the middle, and the next one a good way below the top: “robbers two and three.”",
      "Turn over the top card. It's a jack: “the fourth keeps watch on the roof.” Turn it face down again.",
      "“The police are coming!” Knock on the deck, then turn over the top four cards one by one: all four jacks."),
    why: "The three cards you hid are the “robbers” that went into the house. The real jacks never left the top.",
    tips: ["Keep the fan tight at the back and tilt it slightly toward you so no extra edges show.", "Tell it as a story. The story is what stops people asking to see the cards."],
    show: "Tell it to a child, or to the most suspicious adult you know." });

  add({ id: "french-drop", name: "Vanish a coin (French drop)", level: "Medium", mins: 10,
    effect: "You take a coin from one hand with the other, and it's gone.",
    need: "One large coin.",
    safety: "Keep coins away from small children.",
    steps: S("Hold the coin in your <b>left</b> hand by its edges, between thumb and first two fingers, palm up, so they can see its whole face.",
      "Bring your right hand over to take it: right thumb goes <b>under</b> the coin, right fingers go <b>over</b> and in front of it, hiding it for a moment.",
      "Behind that screen, relax your left thumb. The coin drops onto the base of your left fingers.",
      "Without pausing, close your right hand as if it has the coin and move it away, up and to the side.",
      "<b>Watch your right hand</b> yourself. Let the left hand curl loosely, coin inside, and lower it naturally.",
      "Squeeze the right fist, rub the fingers, and open it slowly: empty.",
      "Reach behind their ear or your knee with the left hand and bring the coin back."),
    why: "Eyes follow your eyes and the hand that moves with purpose. The other hand stops being interesting.",
    tips: ["Practise really taking the coin ten times, then fake it so it looks exactly the same.", "Use a mirror or your phone camera.", "Don't stare at or clench the hand with the coin."],
    show: "Vanish a coin and find it behind someone's ear." });

  add({ id: "jumping-band", name: "Jumping rubber band", level: "Easy", mins: 3,
    effect: "A band around two fingers jumps to the other two in a blink.",
    need: "A loose rubber band.",
    safety: "Never aim or flick a band at anyone's face, and take it off if your fingers change colour. Keep bands away from small children.",
    steps: S("Put the band around your <b>first and middle fingers</b>, down at their base. Show the back of your hand.",
      "With your other hand, pull the band out on the palm side, away from your hand.",
      "Curl all four fingers and slip <b>all four fingertips inside</b> the pulled-out loop, then let go. From the back it still looks like the band is only on two fingers.",
      "Say the magic word and straighten your fingers. The band jumps to your ring and little fingers.",
      "Jump it back: curl and load all four again, this time starting from the other pair."),
    why: "Once all four tips are inside, opening your hand makes the band roll over your nails onto the last two fingers. You do nothing else.",
    tips: ["Hold the back of your hand toward them the whole time.", "Load the band while you're talking, not while they stare."],
    show: "Do it, then let them try to copy it without telling them how." });

  add({ id: "linking-clips", name: "Paper clips link themselves", level: "Easy", mins: 5,
    effect: "Two clips on a banknote fly into the air and land hooked together.",
    need: "A banknote (or a strip of paper about that size) and two paper clips.",
    safety: "The clips jump: pull away from faces. Keep clips away from small children.",
    steps: S({ t: "Hold the note long side toward you and fold it into a loose <b>S shape</b>, so from above you see three layers: front, middle and back.", art: () => clips(false) },
      { t: "Clip the <b>front layer to the middle layer</b>, near one end, clip pushed down from the top.", art: () => clips(1) },
      { t: "Clip the <b>middle layer to the back layer</b>, near the other end. The two clips don't touch each other, and no clip holds all three layers.", art: () => clips(2) },
      "Take one end of the note in each hand and pull the ends apart, smoothly but briskly.",
      "The note straightens, the clips jump off, and they land linked."),
    why: "As the folds open, each clip is slid along the paper toward the other until one hooks into the other.",
    tips: ["Let someone else check the clips are separate before you pull.", "Try it over a table so the clips are easy to find."],
    show: "Borrow the note from them. It makes the trick feel impossible." });

  // looking down on the top edge of the S-folded note
  function clips(n) {
    const clip = (x, y, name) => `<rect x="${x}" y="${y}" width="14" height="46" rx="7" fill="none" stroke="var(--tv-accent)" stroke-width="4"/><text x="${x + 7}" y="${y > 40 ? y + 64 : y - 8}" text-anchor="middle">${name}</text>`;
    return `<svg class="tk-art" viewBox="0 0 320 180" role="img" aria-label="The note seen from above, folded in an S shape${n ? ", with " + (n > 1 ? "two clips" : "one clip") : ""}"><path d="M20 130 H250 Q270 130 270 110 Q270 90 250 90 H70 Q50 90 50 70 Q50 50 70 50 H300" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><text x="24" y="150">front</text><text x="150" y="82">middle</text><text x="260" y="40">back</text>${n ? clip(95, 87, "clip 1") : ""}${n > 1 ? clip(215, 47, "clip 2") : ""}</svg>`;
  }

  add({ id: "1089", name: "The number in the envelope", level: "Easy", mins: 5,
    effect: "They make up a number and do some sums. You wrote the answer before they started.",
    need: "Pen, paper and an envelope (or your phone's notes app, face down). A calculator helps them.",
    steps: S("In secret, write <b>1089</b> on paper and seal it away. Give it to them to hold.",
      "They write any three-digit number whose <b>first digit is at least 2 bigger than the last</b>. Example: 732.",
      "They reverse it and subtract the smaller from the bigger: 732 − 237 = 495.",
      "They reverse that answer and <b>add</b>: 495 + 594 = 1089.",
      "They open the envelope."),
    why: "The subtraction always gives a multiple of 99 with 9 in the middle and outer digits adding to 9. Adding its reverse then always makes 900 + 180 + 9 = 1089.",
    tips: ["Look away while they write, to make it clear you can't see.", "Never do it twice for the same person: the answer is always the same."],
    show: "Hand someone the envelope before you ask for any number." });

  add({ id: "symbols", name: "Mind-reading symbol chart", level: "Easy", mins: 3,
    effect: "They think of a number, find its symbol on a chart, and you read the symbol from their mind.",
    need: "This page: the chart is below.",
    steps: S("They think of any two-digit number, say 47.",
      "They add its two digits (4 + 7 = 11) and take that away from the number (47 − 11 = 36).",
      "They find the answer on the chart and stare at its symbol. You never see the number.",
      "Act it out, then name the symbol that's next to 9, 18, 27 and so on.",
      "Press “New chart” before doing it again, so the symbol changes."),
    why: "The sum always lands on a multiple of 9 (9 to 81), and all of those carry the same symbol on each chart.",
    tips: ["Peek at the symbol next to 9 before you hand over the phone.", "Twice with two different symbols is convincing. Three times gives people time to spot it."],
    show: "Hand them your phone and turn your back.",
    drill: (box, { el, btn }) => {
      const SY = ["★", "♣", "♦", "♥", "♠", "●", "▲", "■", "◆", "☀", "☾", "✿", "⚑", "♫", "✚"];
      box.innerHTML = `<h3>The chart</h3>`;
      const grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:4px;margin-bottom:10px";
      const deal = () => {
        const secret = SY[Math.floor(Math.random() * SY.length)];
        grid.replaceChildren(...Array.from({ length: 90 }, (_, i) => {
          const rest = SY.filter((x) => x !== secret);
          return el("div", "tv-small", `${i + 1} <b style="font-size:18px;color:var(--tv-text)">${(i + 1) % 9 === 0 && i < 81 ? secret : rest[Math.floor(Math.random() * rest.length)]}</b>`);
        }));
      };
      box.append(grid, btn("New chart", "", deal)); deal();
    } });

  add({ id: "impossible-knot", name: "The impossible knot", level: "Easy", mins: 2,
    effect: "You tie a knot without ever letting go of the ends.",
    need: "A scarf, a shoelace or a short piece of soft rope, about the length of your arm or longer.",
    safety: "Keep cords away from necks and from small children.",
    steps: S("Lay the rope on the table in front of you.",
      "Challenge them: hold one end in each hand and tie a knot without letting go. Let them struggle.",
      "Your turn. <b>Cross your arms first</b>: tuck one hand under the other upper arm and lay the other hand over the forearm.",
      "Keeping your arms crossed, bend down and pick up one end in each hand.",
      "Now simply <b>uncross your arms</b> without letting go. A knot appears in the middle."),
    why: "Your crossed arms already are a knot. Uncrossing them moves it from your arms into the rope.",
    tips: ["Cross your arms casually while they're still complaining that it can't be done."],
    show: "Bet someone they can't do it, then do it in three seconds." });
})();
