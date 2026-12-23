/* TropTricks: memory and head maths stunts, with trainers. */
(() => {
  "use strict";
  const T = (window.TRICKS = window.TRICKS || []);
  const add = (o) => T.push(Object.assign({ cat: "Memory" }, o));
  const rnd = (n) => Math.floor(Math.random() * n);

  const WORDS = "anchor apple arrow balloon banana basket bell bicycle blanket boat book bottle bread bridge broom bucket butter cactus camera candle carrot castle chair cheese cherry clock cloud compass cookie crown cushion diamond dolphin donkey dragon drum eagle engine envelope feather fence flag flute forest fountain fox frog garden giraffe glasses glove guitar hammer harp hat helmet honey horse island jacket jelly kettle key kite ladder lamp lantern leaf lemon lion lizard magnet map mirror monkey moon mountain mushroom needle nest orange owl paddle paint panda parrot peach pencil penguin piano pillow pineapple planet pocket puzzle rabbit radio rainbow ribbon river robot rocket sandal scarf shell shovel snail spider spoon statue suitcase sunflower swan table teapot telescope tiger tomato tower tractor train trumpet tunnel turtle umbrella violin volcano wagon wallet whale wheel whistle window zebra".split(" ");
  const sample = (n) => { const pool = WORDS.slice(); return Array.from({ length: n }, () => pool.splice(rnd(pool.length), 1)[0]); };

  // show something, hide it, type it back
  function recall(id, o) {
    return (box, { el, btn, best }) => {
      let size = o.sizes[0];
      const start = () => {
        box.innerHTML = `<h3>Trainer: ${o.title}</h3><p class="tv-small">Your best: ${best(id)} ${o.unit} in a row from the start.</p>`;
        const row = el("div", "tv-row");
        o.sizes.forEach((n) => row.append(btn(`${n} ${o.unit}`, n === size ? "tv-btn--primary" : "", () => { size = n; show(); })));
        box.append(row);
      };
      const show = () => {
        const items = o.make(size);
        box.innerHTML = `<h3>Memorise these, in order</h3>`;
        box.append(o.view(items, el));
        const go = btn("Hide and test me", "tv-btn--primary", () => ask(items));
        box.append(go); go.focus({ preventScroll: true });
      };
      const ask = (items) => {
        box.innerHTML = `<h3>Now type them back, in order</h3>`;
        const form = el("form"), input = el("textarea", "tv-textarea tv-input");
        input.rows = 4; input.setAttribute("aria-label", o.ask); input.placeholder = o.ask;
        input.autocomplete = "off"; input.autocapitalize = "off"; input.spellcheck = false;
        if (o.numeric) input.inputMode = "numeric";
        const ok = el("button", "tv-btn tv-btn--primary", "Check"); ok.type = "submit";
        form.append(input, ok);
        form.addEventListener("submit", (e) => { e.preventDefault(); mark(items, o.split(input.value)); });
        box.append(form); input.focus({ preventScroll: true });
      };
      const mark = (items, got) => {
        const right = items.filter((x, i) => got[i] === String(x)).length;
        let run = 0; while (run < items.length && got[run] === String(items[run])) run++;
        const top = best(id, run);
        box.innerHTML = `<h3 tabindex="-1">${right} of ${items.length} in the right place</h3><p class="tv-small">${run} in a row from the start. Your best: ${top}.</p>`;
        const list = el("ol");
        items.forEach((x, i) => list.append(el("li", "", got[i] === String(x) ? `✓ ${x}` : `✗ <b>${x}</b>`)));
        box.append(list, btn("Go again", "tv-btn--primary", start));
        box.querySelector("h3").focus({ preventScroll: true });
      };
      start();
    };
  }
  const words = (id, sizes, title) => recall(id, { title, unit: "words", sizes, ask: "The words, separated by spaces", make: sample,
    view: (items, el) => { const l = el("ol"); items.forEach((w) => l.append(el("li", "", w))); return l; },
    split: (v) => v.toLowerCase().split(/[\s,.;]+/).filter(Boolean) });
  const digits = (id) => recall(id, { title: "remember a long number", unit: "digits", sizes: [8, 12, 20], numeric: true, ask: "The digits",
    make: (n) => Array.from({ length: n }, () => rnd(10)),
    view: (items, el) => el("p", "tk-big", items.join("").replace(/(..)/g, "$1 ")),
    split: (v) => v.replace(/\D/g, "").split("") });

  // one question at a time, with a running score
  function quiz(id, o) {
    return (box, { el, btn, best }) => {
      let streak = 0;
      const next = (note) => {
        const q = o.make();
        box.innerHTML = `<h3>Trainer: ${o.title}</h3><p class="tk-big">${q.q}</p>`;
        const form = el("form", "tv-row"), input = el("input", "tv-input");
        input.setAttribute("aria-label", o.ask); input.placeholder = o.ask; input.autocomplete = "off"; input.autocapitalize = "off"; input.spellcheck = false;
        if (o.numeric) input.inputMode = "numeric";
        const ok = el("button", "tv-btn tv-btn--primary", "Check"); ok.type = "submit";
        form.append(input, ok);
        const out = el("p", "", note || `Your best streak: ${best(id)}`); out.setAttribute("role", "status");
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const v = input.value.trim().toLowerCase(); if (!v) return;
          const right = q.ok(v);
          streak = right ? streak + 1 : 0;
          best(id, streak);
          next(right ? `✓ Right. Streak ${streak}, best ${best(id)}.` : `✗ It was ${q.a} (${q.q}). Streak back to 0.`);
          box.querySelector("input").focus({ preventScroll: true });
        });
        box.append(form, out);
      };
      next();
    };
  }

  const PEGS = ["bun", "shoe", "tree", "door", "hive", "sticks", "heaven", "gate", "vine", "hen"];
  const table = (rows) => `<table class="tk-table">${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;

  add({ id: "story", name: "Remember 15 words with a story", level: "Easy", mins: 8, need: "Nothing.",
    effect: "Someone reads you a list once. You say it back in order, and backwards.",
    steps: ["Picture the first word as a real object, big and clear.",
      "Link it to the second with something <b>silly and moving</b>: a giant lemon riding a bicycle.",
      "Link the second to the third the same way. Only ever link neighbours.",
      "To recall, start at the first picture and let each one pull up the next.",
      "Backwards is the same chain, walked the other way."],
    why: "Memory holds vivid, odd scenes far better than bare words, and each scene is the cue for the next.",
    tips: ["Exaggerate: size, noise, movement, smell.", "See it for a full second before moving on."],
    show: "Ask for 15 things in the room, then recite them with your eyes shut.",
    drill: words("story", [7, 10, 15], "a list of words") });

  add({ id: "palace", name: "Memory palace", level: "Medium", mins: 10, need: "A place you know very well, such as your home.",
    effect: "The method memory champions use: walk through your house and read the list off the furniture.",
    steps: ["Pick a route through your home with 10 fixed spots in a set order: front door, coat hook, mirror, sofa…",
      "Walk it in your head twice until the order is automatic.",
      "Put one item on each spot, doing something ridiculous there. A whale stuck in the front door.",
      "To recall, take the walk again and simply look.",
      "Reuse the palace for a new list: the newest pictures win, especially after a day."],
    why: "You already remember places and their order without effort. The method borrows that for anything else.",
    tips: ["Never change the route.", "Make a second palace (school, a friend's flat) when you need more spots."],
    show: "Memorise a shopping list at the shop door and don't look at your phone.",
    drill: words("palace", [10, 15, 20], "walk your palace") });

  add({ id: "pegs", name: "Number rhymes", level: "Easy", mins: 8, need: "Nothing.",
    effect: "“What was number seven?” You answer instantly, in any order.",
    steps: ["Learn ten rhyming pegs:" + table(PEGS.map((p, i) => [i + 1, p])),
      "For each item, picture it smashed together with the peg for its position: item 3 is hanging in a <b>tree</b>.",
      "When asked for a number, say the rhyme to yourself, see the peg, and see what's on it.",
      "Asked for an item's number instead? Picture the item and see which peg it's with."],
    why: "The pegs are a fixed list you already know, so every new item has its own numbered hook.",
    tips: ["Drill the pegs until there's no pause at all.", "Keep each picture about one item only."],
    show: "Have someone number ten words, then quiz you out of order.",
    drill: quiz("pegs", { title: "the pegs", ask: "Peg word or number", make: () => { const i = rnd(10); return Math.random() < 0.5 ? { q: String(i + 1), a: PEGS[i], ok: (v) => v === PEGS[i] } : { q: PEGS[i], a: String(i + 1), ok: (v) => v === String(i + 1) }; } }) });

  const SOUNDS = ["s, z", "t, d", "n", "m", "r", "l", "j, sh, ch", "k, hard g", "f, v", "p, b"];
  add({ id: "major", name: "Turn numbers into words", level: "Hard", mins: 10, need: "Nothing.",
    effect: "Remember a phone number or a PIN-length string of digits as a couple of silly pictures.",
    steps: ["Learn one sound for each digit (the “Major system”):" + table(SOUNDS.map((s, i) => [i, s])),
      "Vowels and the letters w, h and y don't count. Go by sound, not spelling.",
      "Turn each pair of digits into a word: 32 = <b>m</b>oo<b>n</b>, 94 = <b>b</b>ea<b>r</b>, 71 = <b>c</b>a<b>t</b>.",
      "Link the words into a story: a bear balancing on the moon.",
      "To recall, picture the story and read the consonant sounds back into digits."],
    why: "Meaningless digits become things you can see. Seeing is what memory is good at.",
    tips: ["Choose one word per pair and always use it.", "Start with just the sounds. Words come naturally."],
    show: "Memorise a friend's number as they read it out. Then recite it back to them.",
    drill: quiz("major", { title: "digit sounds", ask: "Which digit?", numeric: true, make: () => { const i = rnd(10), all = SOUNDS[i].split(", "), s = all[rnd(all.length)]; return { q: s, a: String(i), ok: (v) => v === String(i) }; } }) });

  add({ id: "digits", name: "Recite a 20-digit number", level: "Medium", mins: 10, need: "Nothing.",
    effect: "A number nobody could remember, said back without a slip.",
    steps: ["Cut it into pairs: ten pairs, not twenty digits.",
      "Give each pair a meaning: an age, a year, a shirt number, or a word from the number sounds (see “Turn numbers into words”).",
      "Place the ten pairs along your memory palace, or chain them into a story.",
      "Say the whole number twice from your pictures straight away, then once a few minutes later."],
    tips: ["Say pairs in a steady rhythm, with a small beat every two pairs.", "Start at 8 digits and work up."],
    show: "Let them write the number down so they can check you.",
    drill: digits("digits") });

  add({ id: "names", name: "Never forget a name", level: "Easy", mins: 5, need: "People.",
    effect: "Meet six people and say goodbye to each of them by name.",
    steps: ["<b>Listen</b> for the name itself. Most forgotten names were never heard.",
      "Say it back straight away: “Nice to meet you, Sam.” Ask again if you missed it.",
      "Pick one thing about them you'd notice next time: their glasses, their laugh.",
      "Tie the name to it with a quick picture: <b>Rose</b> with roses growing out of her glasses.",
      "Run through everyone's names once more a few minutes later, and once before you leave."],
    why: "Paying attention, using the name and recalling it after a gap are what move it into memory.",
    tips: ["Never say your picture out loud.", "Choose a feature that will still be there tomorrow."],
    show: "At the next get-together, do the whole goodbye round by name." });

  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  add({ id: "weekday", name: "What day were you born?", level: "Hard", mins: 10, need: "Nothing.",
    effect: "They say any date from 1900 to 2099. You say which day of the week it was.",
    steps: ["Number the days: Sunday 0, Monday 1, Tuesday 2, Wednesday 3, Thursday 4, Friday 5, Saturday 6.",
      "Each year has one “doomsday” weekday. For years 19__ start with <b>3</b>, for 20__ start with <b>2</b>.",
      "Add the last two digits of the year, then add how many whole 4s fit into them. Take away 7s until under 7. That's the year's doomsday. 1987: 3 + 87 + 21 = 111, which leaves 6: Saturday.",
      "These dates all fall on it:" + table([["Jan", "3 (4 in leap years)"], ["Feb", "28 (29 in leap years)"], ["Mar", "14"], ["Apr · Jun · Aug · Oct · Dec", "4/4, 6/6, 8/8, 10/10, 12/12"], ["May · Sep", "9 May and 5 September"], ["Jul · Nov", "11 July and 7 November"]]),
      "Count from the nearest of those to their date. 20 June 1987: 6 June was a Saturday, so 20 June (14 days later) was too.",
      "Leap years are those that divide by 4, except 1900."],
    why: "Those easy dates are all a whole number of weeks apart, so one weekday unlocks the entire year.",
    tips: ["Remember “9-to-5 at the 7-11” for 9/5, 5/9, 7/11 and 11/7.", "Say the year's day first while you “think”, then count."],
    show: "Work out a birthday, then let them check it on their phone.",
    drill: quiz("weekday", { title: "which day was it?", ask: "Day, e.g. Friday or Fri", make: () => {
      const d = new Date(Date.UTC(1900, 0, 1) + rnd(73049) * 864e5), day = DAYS[d.getUTCDay()];
      return { q: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`, a: day, ok: (v) => v.length >= 3 && day.toLowerCase().startsWith(v) };
    } }) });

  const PI = "141592653589793238462643383279";
  add({ id: "pi", name: "30 digits of pi", level: "Medium", mins: 10, need: "Nothing.",
    effect: "“Three point one four one five nine…” and you just keep going.",
    steps: ["Start with 3 and a point. Then learn it in six groups of five.",
      "Groups 1 and 2: <b>14159 · 26535</b>. Say them like a phone number until smooth.",
      "Groups 3 and 4: <b>89793 · 23846</b>. Then run 1 to 4 together.",
      "Groups 5 and 6: <b>26433 · 83279</b>.",
      "Recite all of it now, again in ten minutes, and once more tonight."],
    tips: ["Keep the same tune every time: the rhythm carries you.", "Don't rush the joins between groups, that's where people slip."],
    show: "Challenge someone: they look it up and follow along with their finger.",
    drill: (box, { el, btn, best }) => {
      box.innerHTML = `<h3>Trainer: type pi</h3><p class="tk-big">3.</p>`;
      const input = el("input", "tv-input"); input.inputMode = "numeric"; input.autocomplete = "off"; input.maxLength = PI.length;
      input.setAttribute("aria-label", "Digits of pi after the point"); input.placeholder = "Type the digits after the point";
      input.style.width = "100%";
      const out = el("p", "", `Your best: ${best("pi")} digits`); out.setAttribute("role", "status");
      input.addEventListener("input", () => {
        const v = input.value.replace(/\D/g, "");
        let n = 0; while (n < v.length && v[n] === PI[n]) n++;
        const top = best("pi", n);
        out.textContent = n < v.length ? `Digit ${n + 1} is wrong. It's ${PI[n]}. Best: ${top}` : n === PI.length ? "All 30. Superb!" : `${n} correct. Best: ${top}`;
      });
      box.append(input, out, btn("Start again", "", () => { input.value = ""; out.textContent = `Your best: ${best("pi")} digits`; input.focus(); }));
    } });

  add({ id: "square-five", name: "Square and multiply in your head", level: "Easy", mins: 5, need: "Nothing.",
    effect: "“85 times 85?” “7225.” “63 times 11?” “693.” Faster than a calculator can be unlocked.",
    steps: ["<b>Squaring a number ending in 5:</b> take the part before the 5, multiply it by the next number up, then write 25 after it. 85: 8 × 9 = 72, so 7225.",
      "Try 35: 3 × 4 = 12, so 1225.",
      "<b>Times 11:</b> split the two digits and put their sum in the middle. 63: 6, then 6 + 3 = 9, then 3: 693.",
      "If the sum is 10 or more, carry the 1: 85 × 11 is 8, 13, 5, which becomes 935."],
    why: "(10a + 5)² is 100 × a × (a + 1) + 25. And 11 × a number is that number plus itself shifted one place.",
    tips: ["Pause for a second. Instant answers look like you memorised them."],
    show: "Let them pick the number and check you on their phone.",
    drill: quiz("maths", { title: "quick sums", ask: "Answer", numeric: true, make: () => {
      if (Math.random() < 0.5) { const n = rnd(9) * 10 + 15; return { q: `${n} × ${n}`, a: String(n * n), ok: (v) => +v === n * n }; }
      const n = 12 + rnd(87); return { q: `${n} × 11`, a: String(n * 11), ok: (v) => +v === n * 11 };
    } }) });
})();
