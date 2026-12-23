/* More TropSecret detective cases. All people and places are made up. Loaded before cases.js, which plays them.
   A code with a `key` carries what is needed to read it, so dev/tropsecret/check.js can decode every clue. */
(() => {
  "use strict";
  const C = typeof module !== "undefined" && module.exports ? require("./codes.js") : window.CODES;
  const coded = (kind, plain, show, lesson, hint, key) => ({ kind, plain, show, lesson, hint, key });
  const morse = (t, h) => coded("Morse code", t, C.toMorse(t), "morse", h || "Use the Morse chart or translator.");
  const nato = (t, h) => coded("NATO alphabet", t, C.toNato(t), "nato", h || "Take the first letter of each word. The / is a space.");
  const binary = (t, h) => coded("Binary", t, C.toBinary(t), "binary", h || "Each group of eight is one letter.");
  const braille = (t, h) => coded("Braille", t, C.toBraille(t.toLowerCase()), "braille", h || "Match each cell with the braille chart.");
  const atbash = (t) => coded("Atbash", t, C.atbash(t), "atbash", "Mirror the alphabet: A is Z, B is Y.");
  const caesar = (t, n, h) => coded("Caesar shift", t, C.caesar(t, n), "caesar", h, n);
  const vig = (t, k, h) => coded("Vigenère", t, C.vigenere(t, k), "vigenere", h, k);
  const rail = (t, n) => coded("Rail fence", t, C.rail(t, n), "rail", `Set the rail fence translator to ${n} rails and paste it into the coded box.`, n);
  const roman = (nums, h) => coded("Roman numerals", nums.join(" "), nums.map((n) => C.toRoman(n)).join(" · "), "roman", h || "Turn each numeral into a number.");
  const enigma = (t, rotors, start, h) => coded("Enigma", t.replace(/ /g, ""), C.enigma(t, { rotors, start, reflector: "B" }), "enigma", h, { rotors, start });
  const flags = (word) => coded("Flag semaphore", word, word, "semaphore", "Match each picture with the semaphore chart.");

  const CASES = [
    { id: "atlas", name: "The torn atlas", level: "Easy", mins: 5,
      intro: "At the town library, the old atlas was whole at 15:00. At 16:00 the librarian found that its finest map page had been cut out. It was a hot, sunny day, like every day that week.",
      clues: [
        { id: "scrap", title: "Raised dots on a scrap of card", text: "Found under the atlas table.", code: braille("in the umbrella") },
        { id: "stand", title: "Umbrella stand", text: "One umbrella all week: Mr Bell's long black one, which he took home with him at 15:40." },
        { id: "login", title: "Computer room log", text: "Jo Park was logged in from 14:50 to 16:10, at the desk right beside the librarian." },
        { id: "bus", title: "Bus card record", text: "Mrs Duarte, the cleaner, got off the bus outside the library at <b>16:30</b>." },
      ],
      suspects: [
        { id: "bell", name: "Mr Bell", role: "Local historian", says: "I looked at the atlas with my eyes only, and I left empty handed.", ask: [["Did you bring anything with you?", "My umbrella. One can't be too careful."], ["What do you collect?", "Old maps. Is that a crime?"]] },
        { id: "jo", name: "Jo Park", role: "Student", says: "I was typing my essay the whole time.", ask: [["Did you see anyone?", "An old gentleman tapping his umbrella."]], wrong: "Jo sat beside the librarian from before the page was last seen until after it was gone." },
        { id: "duarte", name: "Mrs Duarte", role: "Cleaner", says: "I start at half past four.", ask: [["Do you use the atlas room?", "I dust it. Carefully."]], wrong: "Mrs Duarte arrived at 16:30, half an hour after the page was already missing." },
      ],
      culprit: "bell", proof: ["stand", "scrap"],
      ending: "Nobody needs an umbrella in a week of sunshine unless it is for carrying something. Mr Bell rolled the page inside it." },

    { id: "cake", name: "The salted sponge", level: "Easy", mins: 5,
      intro: "At the village fair someone swapped the sugar on Rosa's stall for salt, and her prize sponge was ruined. The sugar was fine at 10:30. Judging was at noon.",
      clues: [
        { id: "note", title: "Note in a baking tin", text: "Two numbers: a stall, then an hour.", code: roman([14, 11]) },
        { id: "plan", title: "Stall plan", text: "Stall 13: Tom · <b>Stall 14: Rosa</b> · Stall 15: Dee · Stall 16: Mina" },
        { id: "stage", title: "Pie eating contest photos", text: "Tom is on stage with a face full of pie from 10:50 to 11:20." },
        { id: "aid", title: "First aid tent book", text: "“Mina, wasp sting. In at 10:55, out at 11:15.”" },
        { id: "pony", title: "Sign at the pony rides", text: "“Sorry! A pony has a sore foot. Rides closed from <b>10:45</b> today.”" },
      ],
      suspects: [
        { id: "tom", name: "Tom", role: "Pie maker", says: "I was busy winning the pie eating contest.", ask: [["Did you see Rosa's stall?", "I saw nothing but pie."]], wrong: "Tom was on stage, in photo after photo, at eleven o'clock." },
        { id: "dee", name: "Dee", role: "Cake maker", says: "I took my nephew on the pony rides from half past ten until noon.", ask: [["Did you like Rosa's sponge?", "She wins every single year."], ["Was it fun?", "Oh, round and round we went."]] },
        { id: "mina", name: "Mina", role: "Jam maker", says: "I got stung and sat in the first aid tent.", ask: [["Do you use salt?", "In chutney, yes."]], wrong: "The first aid book puts Mina in the tent from 10:55 to 11:15." },
      ],
      culprit: "dee", proof: ["pony"],
      ending: "The pony rides shut at 10:45, so Dee couldn't have been on them until noon. At eleven Dee was at stall 14 with a bag of salt." },

    { id: "lighthouse", name: "The dark lighthouse", level: "Medium", mins: 10,
      intro: "Gull Rock is cut off when the tide is high. Last night the causeway was under water from midnight to 04:00, and at 02:10 the lighthouse went dark: someone had pulled the main fuse. A ship nearly ran aground.",
      clues: [
        { id: "harbour", title: "Harbour watch lamp signal", text: "Flashed to the coastguard and written down.", code: morse("KITTIWAKE OUT 0140") },
        { id: "boats", title: "Boat register", text: "Kittiwake: Moira Keel · Sandpiper: harbour office · Gull Rock has no boat of its own." },
        { id: "letter", title: "Letter in the lamp room", text: "Printed in capitals, no name.", code: atbash("NO LIGHT MEANS SALVAGE MONEY") },
        { id: "radio", title: "Coastguard radio recording", text: "01:55 to 02:20, from the keeper's cottage: Nils reports the weather while Karim argues about the generator beside him." },
        { id: "hide", title: "Bird hide camera", text: "Ada, at the far end of the island, photographed with a time stamp of 02:09, twenty minutes' walk from the lighthouse." },
      ],
      suspects: [
        { id: "nils", name: "Nils", role: "Lighthouse keeper", says: "I was on the radio in the cottage.", ask: [["Who knows where the fuse is?", "Anyone who has had my tour."]], wrong: "Nils is on the coastguard's recording, in the cottage, when the light went out." },
        { id: "karim", name: "Karim", role: "Engineer", says: "I was nagging Nils about that old generator.", ask: [["Could the fuse blow by itself?", "Not and then walk out of its holder."]], wrong: "Karim can be heard on the same recording, next to Nils." },
        { id: "ada", name: "Ada", role: "Birdwatcher", says: "I was in the hide waiting for owls.", ask: [["Did you hear a boat?", "An engine, I think, after half past one."]], wrong: "Ada was photographed twenty minutes' walk away one minute before the light went out." },
        { id: "moira", name: "Moira Keel", role: "Salvage boat owner", says: "My boat was tied up in the harbour all night and so was I.", ask: [["Would a wreck be good for business?", "Someone has to tow them off."], ["Could you have walked over?", "At that tide? Don't be daft."]] },
      ],
      culprit: "moira", proof: ["harbour", "boats"],
      ending: "The Kittiwake left harbour at 01:40. Moira crossed by boat while the causeway was under water, pulled the fuse and waited to be paid for towing a wreck." },

    { id: "gallery", name: "The wet painting", level: "Medium", mins: 10,
      intro: "The Hollis Gallery's little harbour painting came off the wall at 13:00 on Thursday to be photographed. At 14:00 it went back up. That evening a visitor touched it, and the paint was still tacky: it was a copy.",
      clues: [
        { id: "note", title: "Note on the back of a ticket", text: "Three rails were drawn in the margin.", code: rail("SWAP AT LUNCH", 3) },
        { id: "locker", title: "Cloakroom key tag", text: "A key dropped behind the easel. Its tag shows two Greek letters, <span class=\"ts-mono\">β γ</span>. The lockers use a letter's place in the Greek alphabet for each figure." },
        { id: "list", title: "Locker list", text: "12: director · 13: framer · <b>23: Lou</b> · 32: courier" },
        { id: "sketch", title: "Inside the open locker", text: "A sketchbook full of careful practice copies of the harbour painting, and a tube of white paint." },
        { id: "bill", title: "Restaurant bill", text: "The director at lunch with the mayor, 12:55 to 14:10." },
        { id: "parcel", title: "Delivery signature", text: "The framer signs for wood at a supplier across town, 13:20." },
        { id: "warden", title: "Traffic warden's photos", text: "13:05 and 13:45: the courier, outside, arguing about a parking ticket. Still arguing." },
      ],
      suspects: [
        { id: "ines", name: "Ines", role: "Director", says: "I was at lunch with the mayor.", ask: [["Is the painting insured?", "Of course."]], wrong: "The director's lunch with the mayor ran past two o'clock." },
        { id: "rafa", name: "Rafa", role: "Framer", says: "I went to buy wood.", ask: [["Could you tell it was a copy?", "Not from across the room."]], wrong: "Rafa signed for a delivery across town at 13:20." },
        { id: "pat", name: "Pat", role: "Courier", says: "I spent an hour fighting a parking ticket.", ask: [["Did you go inside?", "And leave my van to that warden?"]], wrong: "The warden photographed Pat outside at both ends of the hour." },
        { id: "lou", name: "Lou", role: "Art history student", says: "I can't paint at all. I only read about pictures.", ask: [["Where were you at lunchtime?", "Reading in the back room, alone."], ["Do you have a locker?", "Everyone has one."]] },
      ],
      culprit: "lou", proof: ["sketch"],
      ending: "Lou says they can't paint, yet locker 23 holds page after page of practice copies. At lunch Lou swapped the finished one for the original." },

    { id: "orchid", name: "The greenhouse ghost", level: "Hard", mins: 15,
      intro: "Somebody turned the heat full up in the orchid house and killed a season's work. The control panel recorded the change at 21:17. Only five people have a panel key.",
      clues: [
        { id: "panel", title: "Panel log", text: "Heat set to maximum: <b>21:17</b>, panel time." },
        { id: "clock", title: "Engineer's sticky note", text: "Inside the panel door, written last week.", code: binary("FAST 20", "The space and the two figures are bytes too.") },
        { id: "label", title: "Plant label with scribbles", text: "Under it: “key: the orchid on this label”. The label reads <b>VANDA</b>.", code: vig("MAKE IT TROPICAL", "VANDA", "The key is the name on the label.") },
        { id: "pub", title: "Pub card slip", text: "Gus buys rounds at 20:45, 20:55 and 21:00, across the village." },
        { id: "choir", title: "Choir register", text: "Hana sang from 20:30 to 21:05, in the front row." },
        { id: "game", title: "Online chess record", text: "Ivo played one unbroken game from home, 20:40 to 21:25, a move every few seconds, filmed by his own stream." },
        { id: "show", title: "Radio phone-in", text: "Julia was live on air from the studio in town, 20:50 to 21:30." },
        { id: "dinner", title: "Restaurant photo", text: "Kofi at a table in town, stamped 21:15. Kofi arrived at 21:10." },
      ],
      suspects: [
        { id: "gus", name: "Gus", role: "Groundsman", says: "I was in the pub until about nine, then walked home.", ask: [["Alone?", "Me and the fox."]], wrong: "The panel is twenty minutes fast, so the heat went up at 20:57, while Gus was buying drinks." },
        { id: "hana", name: "Hana", role: "Botanist", says: "Choir practice. I left just after nine.", ask: [["Were the orchids yours?", "Two years of crossing them."]], wrong: "At 20:57 Hana was still singing." },
        { id: "ivo", name: "Ivo", role: "Apprentice", says: "I was streaming chess from my room.", ask: [["Did you win?", "Don't ask."]], wrong: "Ivo was on camera from 20:40 to 21:25." },
        { id: "julia", name: "Julia", role: "Garden manager", says: "I was on the radio talking about compost.", ask: [["Who inherits the orchid prize now?", "The next best grower, I suppose."]], wrong: "Julia was live in town from 20:50." },
        { id: "kofi", name: "Kofi", role: "Rival grower, key holder", says: "At quarter past nine I was at dinner in town. There's even a photo.", ask: [["And before dinner?", "Driving. Looking for a parking space."], ["Do you want the prize?", "I've come second five years running."]] },
      ],
      culprit: "kofi", proof: ["clock"],
      ending: "The panel clock is 20 minutes fast, so the heat really went up at 20:57. Kofi's careful alibi only starts at 21:10. Everyone else is covered at 20:57." },

    { id: "ice", name: "Deleted at the ice station", level: "Hard", mins: 15,
      intro: "At a polar research station, five people wintered over. At 03:00 someone deleted a year of climate readings from the lab computer. No one could have arrived from outside.",
      clues: [
        { id: "mouse", title: "Lab desk", text: "The mouse has been moved to the left of the keyboard and its buttons swapped for a left hand. It was set for the right hand at 18:00." },
        { id: "hands", title: "Medical file, in dots", text: "The doctor keeps notes in braille. This line lists who is left-handed, by first letters.", code: braille("sol tam uri") },
        { id: "gen", title: "Generator log", text: "Sol, in the far shed, pressed the hourly watch button every ten minutes from 02:30 to 03:30." },
        { id: "sat", title: "Satellite phone record", text: "Tamar's call home from the radio room ran from 02:45 to 03:20." },
        { id: "radio", title: "Message on the printer", text: "Enigma I, reflector <b>B</b>, rings <b>AAA</b>, no plugs. “Wheels one, three, five. Start I C E.”", code: enigma("DELETE IT BEFORE THE REPORT", ["I", "III", "V"], "ICE", "Set wheels I, III, V and start I C E, then type the message into the machine.") },
        { id: "mug", title: "Coffee mug", text: "Beside the computer at 03:10: a half full mug, still warm, with <b>URI</b> painted on it." },
      ],
      suspects: [
        { id: "nadia", name: "Nadia", role: "Doctor", says: "I was asleep. My door squeaks, ask anyone.", ask: [["Are you left-handed?", "No."]], wrong: "Nadia is not on the left-handed list, and the mouse was set up for a left hand." },
        { id: "ben", name: "Ben", role: "Cook", says: "I'm asleep by ten. Bread starts at five.", ask: [["Do you use the lab?", "Only to complain about the cold."]], wrong: "Ben is right-handed, and the deleter was not." },
        { id: "sol", name: "Sol", role: "Mechanic", says: "I was nursing the generator.", ask: [["All night?", "Until half three."]], wrong: "Sol was in the far shed pressing the watch button all through the deletion." },
        { id: "tamar", name: "Tamar", role: "Glaciologist", says: "I was on the phone to my parents.", ask: [["Were they your readings?", "Half of them. I'm heartbroken."]], wrong: "Tamar's call from the radio room covered the whole time." },
        { id: "uri", name: "Uri", role: "Data officer", says: "I haven't set foot in the lab since Friday.", ask: [["Which hand do you write with?", "Does it matter?"], ["Did you sleep well?", "Like a seal."]] },
      ],
      culprit: "uri", proof: ["mug"],
      ending: "Uri claims not to have been in the lab since Friday, but Uri's own coffee was still warm beside the computer at 03:10." },

    /* ---- The long case: five chapters, played in order ---- */
    { id: "glass-1", story: "glass", chapter: 1, name: "Lights out at the gala", level: "Very hard", mins: 10,
      intro: "Veldhaven Museum's winter gala. The Glass Key, a crystal key four hundred years old, stands in its case. At 21:00 every light dies for three minutes. A storm is raging. Who turned off the lights?",
      clues: [
        { id: "fuse", title: "Fuse room", text: "In the basement, reached by the service stairs. Main switch off at 21:00, on again at 21:03, by hand." },
        { id: "napkin", title: "Folded napkin", text: "Short and long pen marks along the edge.", code: morse("BASEMENT AT NINE") },
        { id: "stairs", title: "Service stairs door", text: "Opened with a staff wristband at 20:59 and 21:02. The bands don't record whose." },
        { id: "piano", title: "Forty guests agree", text: "Celeste never stopped playing, even in the dark." },
        { id: "car", title: "Car park camera", text: "Dario sits in the director's car under a street lamp, 20:45 to 21:15." },
        { id: "terrace", title: "Caretaker's book", text: "“20:30: storm. Terrace doors locked, nobody out there.”" },
      ],
      suspects: [
        { id: "celeste", name: "Celeste Vail", role: "Pianist", says: "I play from memory. The dark doesn't bother me.", ask: [["Did you see anyone leave?", "I see only the keys."]], wrong: "Forty people heard Celeste play right through the blackout." },
        { id: "dario", name: "Dario Quill", role: "Chauffeur", says: "I waited in the car, as always.", ask: [["Do you have a staff band?", "Yes, for the coffee."]], wrong: "The camera shows Dario in the car the whole time." },
        { id: "emil", name: "Emil Fray", role: "Waiter", says: "I was out on the terrace serving champagne when it went dark.", ask: [["Who hired you?", "An agency. A one night job."], ["Were you wet afterwards?", "I, er, had an umbrella."]] },
      ],
      culprit: "emil", proof: ["terrace"],
      ending: "The terrace had been locked since 20:30. Emil was on the service stairs. But a waiter with a one night job didn't plan this: someone told him when." },

    { id: "glass-2", story: "glass", chapter: 2, name: "The key that isn't", level: "Very hard", mins: 10,
      intro: "After the lights return, an expert looks closely. The key in the case is ordinary glass. The blackout was a show: the real key was swapped earlier. Who swapped it?",
      clues: [
        { id: "expert", title: "Insurance check, 17:00", text: "“Genuine. The tiny old scratch on its bow is present.” Signed by an outside appraiser." },
        { id: "alarm", title: "Case alarm log", text: "The museum's alarm prints times in Roman numerals: hour, then minutes. The only opening between the check and the blackout:", code: Object.assign(roman([18, 2], "Two numbers: the hour and the minutes."), { alt: ["1802"] }) },
        { id: "clean", title: "Diary", text: "18:00: Benedikt Roos cleans the key. Director Stone to watch." },
        { id: "photo", title: "Press photo, 19:00", text: "Fenna's close-up of the key in its closed case. There is no scratch on the bow." },
        { id: "slip", title: "Slip in a coat on the cloakroom peg marked B.R.", text: "", code: atbash("COPY READY BY FRIDAY") },
      ],
      suspects: [
        { id: "fenna", name: "Fenna Dyke", role: "Journalist", says: "I photograph things. I don't touch them.", ask: [["When did you arrive?", "Half past four."]], wrong: "The case was opened only once, at 18:02, and Fenna wasn't the one handling the key." },
        { id: "celeste", name: "Celeste Vail", role: "Pianist", says: "I was tuning until seven, at the far end of the hall.", ask: [["Did you see the cleaning?", "A man with a soft cloth and very quick hands."]], wrong: "Celeste never had the case open." },
        { id: "benedikt", name: "Benedikt Roos", role: "Jeweller", says: "I gave it a gentle polish. The director watched every second.", ask: [["Could you make a copy?", "In a week, with good measurements."], ["Was the scratch there afterwards?", "What scratch?"]] },
      ],
      culprit: "benedikt", proof: ["photo"],
      ending: "The scratch was there at 17:00 and gone at 19:00, and the case was opened only for Benedikt's polish at 18:02. He swapped it. So how did the real key leave the museum?" },

    { id: "glass-3", story: "glass", chapter: 3, name: "Out of the door", level: "Very hard", mins: 10,
      intro: "Everyone still inside was searched after the blackout, and the building too. So the real key left between the swap at 18:02 and 21:00. Who carried it out?",
      clues: [
        { id: "gate", title: "Door book", text: "17:45 Fenna steps out for film · 17:50 Emil takes empty crates to the van and returns · 18:30 Dario drives off · 19:30 Dario returns. Nothing else left before 21:00." },
        { id: "seats", title: "Photo of the hall, 17:30", text: "Every chair already has a printed programme on it." },
        { id: "radio", title: "Heard on the car radio, 19:05", text: "Picked up by the museum's own walkie-talkie.", code: nato("PARCEL LEFT") },
        { id: "locker", title: "Station locker ticket in the car", text: "Two Greek letters, <span class=\"ts-mono\">δ α</span>, each standing for its place in the alphabet. The locker was empty by 22:00." },
      ],
      suspects: [
        { id: "fenna", name: "Fenna Dyke", role: "Journalist", says: "I nipped out for film.", ask: [["How long for?", "Five minutes."]], wrong: "Fenna went out at 17:45, before the key was swapped." },
        { id: "emil", name: "Emil Fray", role: "Waiter", says: "I only carried crates.", ask: [["When?", "Before six. Ask the doorman."]], wrong: "Emil's crates went at 17:50, when the real key was still in its case." },
        { id: "dario", name: "Dario Quill", role: "Chauffeur", says: "I went to the printers to collect the programmes.", ask: [["Who sent you?", "The office."], ["Did you stop on the way?", "Why would I?"]] },
      ],
      culprit: "dario", proof: ["seats"],
      ending: "The programmes were on the chairs an hour before Dario left to “collect” them. He took the key to station locker 41, and someone else has collected it. Where will it change hands?" },

    { id: "glass-4", story: "glass", chapter: 4, name: "The handover", level: "Very hard", mins: 10, question: "Where should the police wait?", choose: "Choose a place", wrongLead: "Wrong place.",
      intro: "Dario's pocket holds scraps for setting a cipher machine, and two messages arrive on the same night. One of them is bait. Find where the key will change hands.",
      clues: [
        { id: "rule", title: "Dario's own reminder", text: "“Flashed messages are for the police to find. Trust only the machine.”" },
        { id: "lamp", title: "Lamp flashes from a window", text: "", code: morse("OLD PIER AT DAWN") },
        { id: "wheels", title: "First scrap", text: "Three rails.", code: rail("WHEELS FIVE TWO ONE", 3) },
        { id: "start", title: "Second scrap", text: "“Start letters.”", code: binary("KEY") },
        { id: "machine", title: "Typed message", text: "Enigma I, reflector <b>B</b>, rings <b>AAA</b>, no plugs.", code: enigma("CLOCK TOWER AT DAWN", ["V", "II", "I"], "KEY", "Set wheels V, II, I and start K E Y, then type the message into the machine.") },
      ],
      suspects: [
        { id: "pier", name: "The Old Pier", role: "Lonely and dark", says: "Named in the flashed message.", ask: [], wrong: "The pier was flashed in Morse, for the police to find. Dario's reminder says it's bait." },
        { id: "station", name: "Central Station", role: "Busy from five", says: "Where the locker was.", ask: [], wrong: "The locker is already empty, and no message points back there." },
        { id: "tower", name: "The Clock Tower", role: "Locked at night", says: "Its door has one spare key, kept at the museum.", ask: [] },
      ],
      culprit: "tower", proof: ["machine", "rule"],
      ending: "At dawn the police climb the Clock Tower and catch a buyer with the Glass Key in a violin case. In the buyer's notebook: a coded ledger. Someone paid for all of this." },

    { id: "glass-5", story: "glass", chapter: 5, name: "The one who planned it", level: "Very hard", mins: 10, question: "Who planned it all?",
      intro: "The key is safe. Emil, Benedikt and Dario are talking, but none of them knows who paid: their orders came typed and unsigned. One person built the whole night.",
      clues: [
        { id: "ledger", title: "The buyer's ledger", text: "“The key is where we met.” (Where did the police wait? Use the last word of its name.)", code: vig("PAY E D AND B FROM THE GALA FUND", "TOWER", "The key word is TOWER, from the Clock Tower.") },
        { id: "bank", title: "Bank letter", text: "The gala fund has one signatory, who alone can pay out of it: the museum's director." },
        { id: "insure", title: "Insurance policy", text: "Raised to ten times its old value last month." },
        { id: "invite", title: "Guest list", text: "Celeste was booked by the guests' committee. Fenna asked to come only that morning." },
        { id: "watch", title: "Your notes from chapter two", text: "Director Stone watched the whole cleaning and reported nothing wrong." },
      ],
      suspects: [
        { id: "celeste", name: "Celeste Vail", role: "Pianist", says: "They asked me for Chopin, not crime.", ask: [["Who hired you?", "The guests' committee."]], wrong: "Celeste can't pay a penny out of the gala fund." },
        { id: "fenna", name: "Fenna Dyke", role: "Journalist", says: "My photo is what caught the jeweller!", ask: [["Why did you come?", "A museum insuring one object for that much is a story."]], wrong: "Fenna has no say over the gala fund, and decided to come only that morning." },
        { id: "benedikt", name: "Benedikt Roos", role: "Jeweller", says: "I was paid to polish, and to look away from my own hands.", ask: [["Who paid you?", "A transfer from the gala fund."]], wrong: "The ledger shows Benedikt being paid. He cannot sign for the fund." },
        { id: "stone", name: "Amara Stone", role: "Museum director", says: "I watched that key like a hawk. I am the victim here.", ask: [["Who can spend the gala fund?", "We have procedures."], ["Why raise the insurance?", "Prudence."]] },
      ],
      culprit: "stone", proof: ["bank"],
      ending: "Only the director could pay the helpers from the gala fund. Amara Stone watched the swap and said nothing, raised the insurance, and meant to be paid twice: once by the insurer and once by the buyer. The Glass Key is back in its case. Outstanding work, agent." },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = CASES;
  else window.MORE_CASES = CASES;
})();
