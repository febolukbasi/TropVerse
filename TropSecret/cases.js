/* TropSecret detective cases. All people and places are made up.
   Each case has one culprit that the clues prove; dev/tropsecret/check.js checks every coded clue decodes. */
(() => {
  "use strict";
  const C = typeof module !== "undefined" && module.exports ? require("./codes.js") : window.CODES;

  // a coded clue: what is shown, what it says, and how to work it out
  const coded = (kind, plain, show, lesson, hint) => ({ kind, plain, show, lesson, hint });

  const MORE = typeof module !== "undefined" && module.exports ? require("./cases-more.js") : window.MORE_CASES || [];
  const STORIES = { glass: { name: "The Glass Key", blurb: "One long case in five chapters. Very hard." } };
  const CASES = [
    { id: "trophy", name: "The missing cup", level: "Easy", mins: 5,
      intro: "Prize night at Saltmarsh Sailing Club. Some time after seven the silver cup vanished from the cabinet in the back corridor. It had been dry all day until the rain started at quarter past seven. Only the dinner guests and the caterer were in the building. Who took it?",
      clues: [
        { id: "door", title: "Back door alarm", text: "The back door, next to the cabinet, opened once all evening: at <b>7:20</b>." },
        { id: "floor", title: "The floor", text: "Wet footprints lead from the back door to the cabinet and out again. Whoever took the cup came in from the rain." },
        { id: "photo", title: "Dinner photo, stamped 7:20", text: "Every guest is in their seat in the dining room. Felix is on his feet giving his speech. Ivy is in the front row." },
        { id: "coat", title: "Coat hooks, 7:40", text: "Nora's raincoat is dripping wet. Every other coat in the club is dry." },
        { id: "note", title: "Scrap in the kitchen bin", code: coded("Morse code", "LOCKER SEVEN", C.toMorse("LOCKER SEVEN"), "morse", "Two words. Use the Morse chart or translator.") },
        { id: "lockers", title: "Locker list", text: "Locker 5: F. Brandt · Locker 6: I. Okafor · Locker 7: N. Vale" },
      ],
      suspects: [
        { id: "felix", name: "Felix Brandt", role: "Club treasurer", says: "I gave the prize speech. It ran from quarter past seven until half past.", ask: [["Did you go outside?", "In the middle of my own speech? Hardly."], ["Who had been near the cabinet?", "Anyone could. We never lock it."]],
          wrong: "The 7:20 photo shows Felix speaking in the dining room at the very moment the back door opened." },
        { id: "ivy", name: "Ivy Okafor", role: "Junior sailor", says: "I checked the boats before the rain and was back inside by seven.", ask: [["Did you see anything?", "Only the kitchen light on."], ["Did you want that cup?", "I want to win it. Taking it isn't winning it."]],
          wrong: "Ivy is in the 7:20 photo, in the front row, while the back door was opening." },
        { id: "nora", name: "Nora Vale", role: "Caterer", says: "I was in the kitchen all evening. I never set foot outside.", ask: [["Is that your coat?", "Yes. It's… probably still wet from this morning."], ["Who else was in the kitchen?", "Just me."]] },
      ],
      culprit: "nora", proof: ["coat", "note", "lockers"],
      ending: "Nora slipped out at 7:20 to hide the cup in her locker, number 7. It had been dry all day until 7:15, so her coat couldn't be wet from the morning: she had been outside after all. The cup was in the locker." },

    { id: "map", name: "The star map", level: "Medium", mins: 10,
      intro: "Sunday night at the little Quillon Museum. Somebody switched off the alarm, took an old star map from Room 4 and switched the alarm back on. By morning only the empty frame was left.",
      clues: [
        { id: "alarm", title: "Alarm log", text: "Off at <b>23:40</b> with the staff code. On again at <b>23:47</b>. The staff code is known to Theo, Lena and Priya." },
        { id: "note", title: "Paper dropped by the frame", text: "Pencilled underneath: “the usual, shift by the room number”.", code: coded("Caesar shift", "TEN TO TWELVE BACK GATE", C.caesar("TEN TO TWELVE BACK GATE", 4), "caesar", "The room number is the shift.") },
        { id: "radio", title: "Gatehouse radio log", text: "The radio is bolted to the desk in the gatehouse, five minutes' walk across the park from the museum. The same words were logged at <b>23:41</b> and <b>23:46</b>:", code: coded("NATO alphabet", "ALL QUIET", C.toNato("ALL QUIET"), "nato", "Take the first letter of each word. The / is a space.") },
        { id: "call", title: "Video call record", text: "Lena's call from her own kitchen ran from 23:00 to 00:30 without a break. A colleague saved a picture of her at 23:45." },
        { id: "cafe", title: "Café receipt", text: "All-night café, 2 km away, <b>23:41</b>. Paid and signed by Sam Reed." },
        { id: "bus", title: "Bus stop timetable", text: "Route 12, Sundays: last bus from the museum stop at <b>17:40</b>." },
        { id: "camera", title: "Back gate camera, 23:50", text: "A hooded figure on a bicycle leaves with a long blue tube on their back. The face can't be seen." },
      ],
      suspects: [
        { id: "theo", name: "Theo Marsh", role: "Night guard", says: "I sat in the gatehouse all night and logged my radio checks.", ask: [["Did you hear the gate?", "The camera watches the back gate. I watch the front."], ["Do you know the alarm code?", "Of course. It's my job."]],
          wrong: "The radio is fixed to the gatehouse desk, and Theo logged calls on it at 23:41 and 23:46, five minutes' walk from the thief." },
        { id: "lena", name: "Dr Lena Ortiz", role: "Curator", says: "I was at home on a video call with colleagues in Japan.", ask: [["Who would want the map?", "Any collector. It is one of a kind."], ["Did you give anyone the code?", "Only staff and our volunteer."]],
          wrong: "Lena's call ran unbroken from home, with a picture of her at 23:45." },
        { id: "sam", name: "Sam Reed", role: "Cleaner", says: "I mopped until half past eleven, then cycled off. Nobody ever told me the alarm code.", ask: [["Where did you go?", "For something to eat. I was starving."], ["Is that you on the camera?", "Half the town has a bicycle."]],
          wrong: "Sam doesn't know the code, and was paying at a café 2 km away at 23:41, a minute after the alarm went off." },
        { id: "priya", name: "Priya Nand", role: "Volunteer guide", says: "I left at six on the last bus and stayed home.", ask: [["How did you get here today?", "On my bike, like always."], ["Do you know the alarm code?", "Lena gave it to me for weekend tours."]] },
      ],
      culprit: "priya", proof: ["bus"],
      ending: "There was no six o'clock bus: the last one left at 17:40. Priya stayed behind, switched off the alarm and cycled out of the back gate with the map in a tube at ten to twelve, as the note said." },

    { id: "train", name: "Night train to Orlau", level: "Hard", mins: 15,
      intro: "Professor Kohl boarded the night train with a notebook holding three years of research. She saw it at 22:00 in compartment 4. At 01:00 she opened it and found blank pages in the same cover. Someone swapped it on the way.",
      clues: [
        { id: "ticket", title: "Professor's ticket", text: "Night train 27. The only long stop: <b>ORLAU</b>, 00:15. Dining car open 22:45 to 23:45." },
        { id: "note", title: "Torn note in the corridor", text: "Written on the back: “key: where we wait”.", code: coded("Vigenère", "SWAP IT WHILE SHE DINES", C.vigenere("SWAP IT WHILE SHE DINES", "ORLAU"), "vigenere", "The key is the name of the station where the train waits.") },
        { id: "dining", title: "Professor's memory", text: "“I ate from 23:00 to 23:30. The young student sat at my table the whole time, asking about my work.”" },
        { id: "power", title: "Driver's signal to the next station", text: "Sent the moment it happened. All the train's lights went out for one minute.", code: coded("Morse code", "LIGHTS OUT 2312", C.toMorse("LIGHTS OUT 2312"), "morse", "The last group is a time.") },
        { id: "punch", title: "Ticket punches, car 1", text: "Car 1 is at the far end of the train, five minutes' walk from the sleeping car. Tickets punched there with the conductor's own clipper at 23:04, 23:11, 23:16, 23:22 and 23:28." },
        { id: "record", title: "A phone recording", text: "Forty minutes of violin practice in the lounge car, from 22:55 to 23:35, never stopping longer than a breath. The bartender watched him play." },
        { id: "child", title: "A child's drawing from the platform", text: "“Someone waved flags from a train window at Orlau!” The child drew each pose carefully. It was the window of compartment 6.", code: coded("Flag semaphore", "DONE", "DONE", "semaphore", "Match each picture with the semaphore chart.") },
        { id: "plan", title: "Sleeping car plan", text: "Compartment 4: Professor Kohl · 5: Mika Soren · 6: Greta Lind" },
      ],
      suspects: [
        { id: "bruno", name: "Bruno Hale", role: "Conductor", says: "I was punching tickets up at the front, one passenger after another.", ask: [["Do you have a key to compartment 4?", "I have a key to them all."], ["Did you see anyone in the sleeping car?", "I wasn't near it."]],
          wrong: "Tickets were punched with Bruno's clipper at the far end of the train all through the professor's supper." },
        { id: "mika", name: "Mika Soren", role: "Student, compartment 5", says: "I never went near her compartment. I spent the evening reading.", ask: [["Only reading?", "All right, I followed her to supper. I wanted to ask about her research."], ["Would you like that notebook?", "I'd give anything to read it."]],
          wrong: "Mika sat with the professor from 23:00 to 23:30, the whole time she was away." },
        { id: "olek", name: "Olek Varga", role: "Violinist", says: "I practised in the lounge car until it closed.", ask: [["Did the blackout stop you?", "I play that piece with my eyes shut."], ["Do you know the professor?", "Never heard of her."]],
          wrong: "Olek was recorded and watched playing in the lounge car the whole time." },
        { id: "greta", name: "Greta Lind", role: "Businesswoman, compartment 6", says: "I took a sleeping pill at half past ten and slept until Orlau.", ask: [["Did anything disturb you?", "Only when the lights all went out, a bit after eleven. I had to feel my way back to the door."], ["Do you know the professor?", "I read about her work somewhere."]] },
      ],
      culprit: "greta", proof: ["power"],
      ending: "Greta says she was asleep, yet she knows about the one-minute blackout at 23:12 and had to “feel her way back to the door”. She was up, in compartment 4, swapping the books while the professor ate. At Orlau she flagged her buyer: DONE. The police met the train at the next stop." },

    { id: "lantern", name: "Operation Lantern", level: "Very hard", mins: 25,
      intro: "A spy agency on a small island has a mole. On Tuesday night someone copied the secret Lantern file in the archive room, and a coded radio message left the island. Five agents could be the traitor. Exactly one is.",
      clues: [
        { id: "door", title: "Archive door log", text: "<b>20:58</b> Tuesday: opened with Agent Heron's card. Heron reported that card lost on Monday afternoon." },
        { id: "wheels", title: "Slip hidden in a matchbox", text: "“Machine settings, part one. Three rails.”", code: coded("Rail fence", "WHEELS TWO FOUR ONE", C.rail("WHEELS TWO FOUR ONE", 3), "rail", "Set the rail fence translator to 3 rails and paste it into the coded box.") },
        { id: "start", title: "Scratched under a desk", text: "“Machine settings, part two: start.”", code: coded("Binary", "FOX", C.toBinary("FOX"), "binary", "Three bytes, three letters.") },
        { id: "intercept", title: "Intercepted radio message", text: "Enigma I. Reflector <b>B</b>, rings <b>AAA</b>, no plugs. The wheels (left to right) and start letters are on the other slips.", code: coded("Enigma", "FILECOPIEDLEAVINGONFIRSTFERRY", C.enigma("FILECOPIEDLEAVINGONFIRSTFERRY", { rotors: ["II", "IV", "I"], start: "FOX", reflector: "B" }), "enigma", "Set wheels II, IV, I and start F O X, then type the message into the machine.") },
        { id: "ferry", title: "Ferry clerk's list", text: "First ferry, Wednesday: two people from the agency bought tickets, <b>Wren</b> and <b>Kestrel</b>. The others stayed on the island all day." },
        { id: "class", title: "Training register", text: "Wren taught a night class from 20:30 to 21:30 on Tuesday. All twelve students say Wren never left the room." },
        { id: "phone", title: "Finch's phone log", text: "Tuesday <b>20:55</b> to 21:05: incoming call from <b>extension 204</b>, Agent Kestrel speaking." },
        { id: "directory", title: "Office phone directory", text: "201 Front desk · 202 Canteen · 203 Gym · 204 Archive room · 205 Radio room" },
        { id: "cake", title: "Bakery receipt", text: "Town bakery, Tuesday 20:56: “1 cake, HAPPY BIRTHDAY FINCH”, paid with Swift's card." },
      ],
      suspects: [
        { id: "wren", name: "Agent Wren", role: "Instructor", says: "I'm off to see my mother on the morning ferry. On Tuesday I was teaching.", ask: [["Did you ever hold Heron's card?", "No. Why would I?"], ["Do you know the archive?", "I teach people never to take anything from it."]],
          wrong: "Wren took the ferry, but twelve students had Wren in sight when the archive door opened." },
        { id: "heron", name: "Agent Heron", role: "Archivist", says: "I lost my card on Monday and reported it. I didn't use it.", ask: [["Where were you Wednesday?", "At my desk on the island, filling in forms about a lost card."], ["Who was near you on Monday?", "Everyone. We had lunch together."]],
          wrong: "The mole left on the first ferry. Heron stayed on the island all Wednesday." },
        { id: "finch", name: "Agent Finch", role: "Radio officer", says: "Kestrel rang me on Tuesday evening and we chatted for ten minutes. So Kestrel was nowhere near the archive.", ask: [["Could you hear where Kestrel was?", "Somewhere very quiet. Said it was the gym."], ["Did you send any message?", "Not that one."]],
          wrong: "The mole left on the first ferry, and Finch never left the island." },
        { id: "swift", name: "Agent Swift", role: "Courier", says: "I was, um, in the gym all Tuesday evening.", ask: [["The gym sheet has no Swift on it.", "Fine! I went into town. Don't tell Finch why."], ["Did you take the ferry?", "No, I was here on Wednesday."]],
          wrong: "Swift fibbed, but only to hide a birthday cake: the bakery receipt puts Swift in town at 20:56, and Swift never took the ferry." },
        { id: "kestrel", name: "Agent Kestrel", role: "Field agent", says: "I was on the phone to Finch from the gym the whole time. Ask Finch. I'm only taking the ferry for a dentist.", ask: [["Which phone did you use?", "The one on the gym wall."], ["Did you find a lost card?", "If I had, I'd have handed it in."]] },
      ],
      culprit: "kestrel", proof: ["phone", "directory"],
      ending: "Kestrel said the call came from the gym, but it came from extension 204: the phone in the archive room. Kestrel used Heron's lost card, copied the Lantern file while chatting to Finch to build an alibi, radioed the handler and booked the first ferry. Agents were waiting on the quay." },
  ];

  CASES.push(...MORE);

  if (typeof module !== "undefined" && module.exports) { module.exports = CASES; return; }

  /* ---- playing a case ---- */
  const TS = window.TS, TV = window.TropVerse;
  const { el, btn, card, esc, complete, done } = TS;
  const AREA = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
  const bare = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const session = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(sessionStorage.getItem("tropsecret.case." + k)) || [];
      sessionStorage.setItem("tropsecret.case." + k, JSON.stringify(v));
    } catch (e) { return []; }
  };
  const semaphorePics = (word) => `<div class="ts-flags">${[...word].map((l, i) => `<figure>${TS.flagSvg(C.FLAGS[l], "Flags " + C.FLAGS[l].map((p) => ["down", "low left", "left", "high left", "up", "high right", "right", "low right"][p]).join(" and "))}<figcaption>${i + 1}</figcaption></figure>`).join("")}</div>`;

  function play(box, k) {
    const codes = k.clues.filter((c) => c.code);
    let cracked = done()["c:" + k.id] ? codes.map((c) => c.id) : session(k.id);
    box.append(card(`<p style="margin:0" translate="no">${k.intro}</p>${done()["c:" + k.id] ? '<p style="margin:10px 0 0"><b class="ts-ok">✓ You have solved this case.</b></p>' : ""}`));

    box.append(el("h3", "ts-h", "Evidence"));
    k.clues.forEach((clue) => {
      const c = card(`<div translate="no"><h3>${clue.title}</h3>${clue.text ? `<p>${clue.text}</p>` : ""}</div>`, "ts-clue");
      c.dataset.clue = clue.id;
      if (clue.code) {
        const x = clue.code;
        c.insertAdjacentHTML("beforeend", x.kind === "Flag semaphore" ? semaphorePics(x.show) : x.kind === "Braille" ? `<div class="ts-cells ts-coded" role="img" aria-label="Braille cells">${[...x.show].map((ch) => (ch === " " ? "<i></i>" : TS.cellSvg(ch))).join("")}</div>` : `<p class="ts-mono ts-secret ts-coded">${esc(x.show)}</p>`);
        c.insertAdjacentHTML("beforeend", `<p class="tv-small">Coded with ${x.kind}. <a href="#school/${x.lesson}">Open that lesson</a>, then come back.</p>`);
        const solved = () => `<p class="ts-ok"><b>✓ <span>It says:</span> <span translate="no">${x.plain}</span></b></p>`;
        if (cracked.includes(clue.id)) c.insertAdjacentHTML("beforeend", solved());
        else {
          const f = el("form", "ts-type");
          f.innerHTML = `<input class="tv-input" aria-label="What does it say?" placeholder="What does it say?" ${AREA}><button class="tv-btn tv-btn--primary">Check</button>`;
          const say = el("p", "tv-small"); say.setAttribute("role", "status");
          f.addEventListener("submit", (e) => {
            e.preventDefault();
            if (bare(f.firstChild.value) !== bare(x.plain) && !(x.alt || []).includes(bare(f.firstChild.value))) { say.innerHTML = '<b class="ts-no">Not yet.</b> Check it letter by letter.'; return; }
            cracked = [...cracked, clue.id]; session(k.id, cracked);
            f.remove(); say.remove(); c.querySelector("[data-hint]").remove();
            c.insertAdjacentHTML("beforeend", solved());
            paintAccuse();
          });
          const hint = btn("Hint", "tv-btn--ghost tv-btn--sm", () => { say.textContent = x.hint; });
          hint.dataset.hint = "";
          c.append(f, say, hint);
        }
      }
      box.append(c);
    });

    box.append(el("h3", "ts-h", k.question === "Where should the police wait?" ? "Places" : "Suspects"));
    k.suspects.forEach((s) => {
      const c = card(`<h3>${s.name}</h3><p class="tv-small">${s.role}</p><p>“${s.says}”</p>`, "ts-suspect");
      c.setAttribute("translate", "no");
      s.ask.forEach(([q, a]) => {
        const d = el("details", "ts-ask");
        d.innerHTML = `<summary>${q}</summary><p>“${a}”</p>`;
        c.append(d);
      });
      box.append(c);
    });

    const acc = card("", "ts-quiz ts-accuse");
    box.append(acc);
    function paintAccuse() {
      const left = codes.filter((c) => !cracked.includes(c.id)).length;
      acc.innerHTML = k.choose ? "<h3>Make your call</h3>" : "<h3>Make your accusation</h3>";
      if (left) return void acc.insertAdjacentHTML("beforeend", `<p style="margin:0">Decode all the coded evidence first: ${left} still to go.</p>`);
      const f = el("form");
      f.innerHTML = `<label><span>${k.question || "Who did it?"}</span><select class="tv-input" data-who><option value="">${k.choose || "Choose a suspect"}</option>${k.suspects.map((s) => `<option value="${s.id}" translate="no">${s.name}</option>`).join("")}</select></label>
        <label><span>${k.choose ? "Which piece of evidence tells you?" : "Which piece of evidence catches them out?"}</span><select class="tv-input" data-proof><option value="">Choose the evidence</option>${k.clues.map((c) => `<option value="${c.id}" translate="no">${c.title}</option>`).join("")}</select></label>
        <button class="tv-btn tv-btn--primary">Accuse</button>`;
      const say = el("div"); say.setAttribute("role", "status");
      f.addEventListener("change", () => { say.textContent = ""; });
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const who = f.querySelector("[data-who]").value, proof = f.querySelector("[data-proof]").value;
        const s = k.suspects.find((x) => x.id === who);
        if (!s || !proof) { say.innerHTML = '<p class="ts-no">Choose a suspect and a piece of evidence.</p>'; return; }
        if (who !== k.culprit) { say.innerHTML = `<p><b class="ts-no">${k.wrongLead || "Wrong person."}</b> <span translate="no">${s.wrong}</span></p>`; return; }
        if (!k.proof.includes(proof)) { say.innerHTML = `<p><b class="ts-no">You may be right, but that doesn't prove it.</b> <span>Which clue settles it?</span></p>`; return; }
        say.innerHTML = `<p><b class="ts-ok">✓ Case closed.</b> <span translate="no">${k.ending}</span></p><p>${next(k) ? `<a class="tv-btn tv-btn--primary" href="#cases/${next(k).id}">Next chapter →</a>` : `<a class="tv-btn tv-btn--primary" href="#">Back to TropSecret</a>`}</p>`;
        f.querySelectorAll("select, button").forEach((x) => { x.disabled = true; });
        complete("c:" + k.id, "Solved: " + k.name);
      });
      acc.append(f, say);
    }
    paintAccuse();
  }

  const ORDER = ["Easy", "Medium", "Hard", "Very hard"];
  const chapters = (story) => CASES.filter((k) => k.story === story).sort((a, b) => a.chapter - b.chapter);
  const next = (k) => k.story && chapters(k.story)[k.chapter];
  const locked = (k) => k.chapter > 1 && !done()["c:" + chapters(k.story)[k.chapter - 2].id] && !done()["c:" + k.id];
  const tile = (href, name, sub, extra) => {
    const li = el("li"), a = el("a", "tv-card tv-card--pad tv-card--link", `<h3 translate="no">${name}</h3><p>${sub}</p>${extra}`);
    a.href = href; li.append(a); return li;
  };

  function storyPage(box, id) {
    const d = done(), list = chapters(id);
    box.append(card(`<p style="margin:0">Solve the chapters in order. Each one opens the next.</p>`));
    const ul = el("ul", "ts-grid");
    list.forEach((k) => ul.append(tile("#cases/" + k.id, `${k.chapter}. ${k.name}`, `<span>Chapter ${k.chapter}</span>`, d["c:" + k.id] ? "<b>✓ Solved</b>" : locked(k) ? '<small class="tv-small">🔒 <span>Locked</span></small>' : "")));
    box.append(ul);
  }

  TS.add({
    id: "cases",
    home(v) {
      const d = done(), n = CASES.filter((k) => d["c:" + k.id]).length;
      v.append(el("h2", "ts-h", "Detective cases"), el("p", "tv-small ts-tally", `${n} of ${CASES.length} cases solved`));
      const ul = el("ul", "ts-grid");
      CASES.filter((k) => !k.story).sort((a, b) => ORDER.indexOf(a.level) - ORDER.indexOf(b.level)).forEach((k) => ul.append(tile("#cases/" + k.id, k.name, `<span>${k.level}</span> · <span>about ${k.mins} minutes</span>`, d["c:" + k.id] ? "<b>✓ Solved</b>" : "")));
      Object.entries(STORIES).forEach(([id, s]) => {
        const list = chapters(id), m = list.filter((k) => d["c:" + k.id]).length;
        if (list.length) ul.append(tile("#cases/" + id, s.name, s.blurb, `<b>${m} of ${list.length} chapters solved</b>`));
      });
      v.append(ul);
    },
    page(id) {
      if (STORIES[id]) return { title: STORIES[id].name, kicker: "Detective case · Very hard", render: (box) => storyPage(box, id) };
      const k = CASES.find((x) => x.id === id);
      return k && { title: k.name, kicker: k.story ? `${STORIES[k.story].name} · Chapter ${k.chapter}` : `Detective case · ${k.level}`, render: (box) => {
        if (k.story) box.append(el("p", "", `<a href="#cases/${k.story}">All chapters</a>`));
        if (locked(k)) box.append(card('<p style="margin:0">Solve the chapter before this one first.</p>'));
        else play(box, k);
      } };
    },
  });
})();
