/* TropTrivia — General knowledge quiz. Data stays in this browser (localStorage "troptrivia.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troptrivia.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const CATS = { geo: "🌍 Geography", sci: "🔬 Science", his: "🏛️ History", nat: "🐾 Nature", space: "🚀 Space", sport: "⚽ Sport", food: "🍜 Food", lang: "🗣️ Words & language", tech: "💻 Technology", art: "🎨 Art & culture" };
  // category|question|right answer|wrong|wrong|wrong
  const RAW = `geo|What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
geo|Which is the longest river in South America?|Amazon|Paraná|Orinoco|São Francisco
geo|Which country has the most natural lakes?|Canada|Russia|Finland|United States
geo|What is the smallest country in the world by area?|Vatican City|Monaco|San Marino|Liechtenstein
geo|Mount Kilimanjaro is in which country?|Tanzania|Kenya|Uganda|Ethiopia
geo|What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver
geo|Which desert is the largest hot desert in the world?|Sahara|Gobi|Kalahari|Arabian
geo|Through which city does the Bosphorus strait run?|Istanbul|Athens|Cairo|Odesa
geo|What is the capital of Turkey?|Ankara|Istanbul|Izmir|Antalya
geo|Which ocean is the largest?|Pacific|Atlantic|Indian|Arctic
geo|Which country has the largest population in Africa?|Nigeria|Egypt|Ethiopia|South Africa
geo|In which country is the city of Marrakesh?|Morocco|Tunisia|Algeria|Egypt
geo|The Netherlands' parliament and government sit in which city?|The Hague|Amsterdam|Rotterdam|Utrecht
geo|Which European country is shaped like a boot?|Italy|Greece|Portugal|Croatia
geo|If the Caucasus counts as Europe, what is Europe's highest mountain?|Mount Elbrus|Mont Blanc|Matterhorn|Mount Olympus
geo|Which two countries share the longest international border?|Canada and the United States|Russia and Kazakhstan|Argentina and Chile|China and Mongolia
geo|What is the capital of New Zealand?|Wellington|Auckland|Christchurch|Queenstown
geo|Which country is home to the ancient city of Petra?|Jordan|Egypt|Israel|Lebanon
geo|Which river flows through Budapest, Vienna and Bratislava?|Danube|Rhine|Elbe|Vltava
geo|How many US states are there?|50|48|51|52
geo|What is the capital of South Korea?|Seoul|Busan|Incheon|Daegu
geo|What is the official language of Brazil?|Portuguese|Spanish|Brazilian|French
geo|Which country has the most time zones (including overseas territories)?|France|Russia|United States|China
geo|Iceland's capital is…|Reykjavík|Akureyri|Oslo|Nuuk
sci|What is the chemical symbol for gold?|Au|Ag|Gd|Go
sci|What gas do plants mainly take in for photosynthesis?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen
sci|What is the hardest natural substance?|Diamond|Quartz|Titanium|Granite
sci|How many bones does an adult human have?|206|201|212|186
sci|What is the most abundant gas in Earth's atmosphere?|Nitrogen|Oxygen|Carbon dioxide|Argon
sci|At sea level, water boils at what temperature in Fahrenheit?|212 °F|200 °F|180 °F|100 °F
sci|What part of the cell contains most of its DNA?|Nucleus|Mitochondria|Ribosome|Cell membrane
sci|What is H₂O₂ better known as?|Hydrogen peroxide|Water|Heavy water|Hydrochloric acid
sci|Which scientist proposed the three laws of motion?|Isaac Newton|Albert Einstein|Galileo Galilei|Niels Bohr
sci|What is the speed of light in a vacuum, roughly?|300,000 km per second|30,000 km per second|3,000 km per second|3 million km per second
sci|Which organ produces insulin?|Pancreas|Liver|Kidneys|Stomach
sci|What is the pH of pure water at 25 °C?|7|0|1|14
sci|Which element has atomic number 1?|Hydrogen|Helium|Oxygen|Carbon
sci|What is the largest organ of the human body?|Skin|Liver|Lungs|Brain
sci|Which blood type is known as the universal donor for red blood cells?|O negative|AB positive|A negative|B positive
sci|What unit is used to measure electrical resistance?|Ohm|Volt|Ampere|Watt
sci|Which vitamin does your skin make in sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
sci|Who discovered penicillin?|Alexander Fleming|Louis Pasteur|Marie Curie|Joseph Lister
sci|What is the chemical formula of table salt?|NaCl|KCl|NaOH|CaCO₃
sci|Sound travels fastest through…|Solids|Liquids|Gases|A vacuum
sci|How many chromosomes do humans normally have?|46|23|44|48
sci|What does DNA stand for?|Deoxyribonucleic acid|Dinitrogen acid|Deoxyribose nitrate|Double nucleic acid
his|In which year did World War II end?|1945|1944|1946|1939
his|Who was the first person to walk on the Moon?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|Michael Collins
his|The Berlin Wall fell in which year?|1989|1991|1987|1985
his|Which ancient civilisation built Machu Picchu?|The Inca|The Maya|The Aztecs|The Olmecs
his|Who founded the Republic of Turkey in 1923?|Mustafa Kemal Atatürk|İsmet İnönü|Suleiman the Magnificent|Mehmed II
his|In which year did Constantinople fall to the Ottomans?|1453|1492|1204|1571
his|Who painted the ceiling of the Sistine Chapel?|Michelangelo|Leonardo da Vinci|Raphael|Donatello
his|Which country gifted the Statue of Liberty to the USA?|France|United Kingdom|Spain|Netherlands
his|The ship Titanic sank in which year?|1912|1905|1915|1921
his|Who was the first emperor of Rome?|Augustus|Julius Caesar|Nero|Constantine
his|What was the name of the Dutch trading company founded in 1602?|VOC (Dutch East India Company)|WIC|Hanseatic League|East India Trading Co.
his|Which wall was built across northern England by the Romans?|Hadrian's Wall|Antonine Wall|Offa's Dyke|Severan Wall
his|Who was the British prime minister for most of World War II?|Winston Churchill|Neville Chamberlain|Clement Attlee|Anthony Eden
his|The French Revolution began in which year?|1789|1776|1799|1815
his|Which empire was ruled by Genghis Khan?|Mongol Empire|Ottoman Empire|Persian Empire|Mughal Empire
his|Christopher Columbus first reached the Americas in…|1492|1498|1501|1488
his|Who wrote the Diary that was hidden in an Amsterdam annex during WWII?|Anne Frank|Etty Hillesum|Corrie ten Boom|Miep Gies
his|The Great Pyramid of Giza was built for which pharaoh?|Khufu|Tutankhamun|Ramesses II|Cleopatra
his|Which country was the first to give women the right to vote nationally (1893)?|New Zealand|Finland|Norway|Australia
his|What year did the Soviet Union dissolve?|1991|1989|1993|1985
nat|What is the largest mammal on Earth?|Blue whale|African elephant|Sperm whale|Giraffe
nat|How many legs does a spider have?|8|6|10|12
nat|What is a group of crows called?|A murder|A flock|A pack|A parliament
nat|Which bird is known for being able to fly backwards?|Hummingbird|Swift|Kingfisher|Sparrow
nat|What is the fastest land animal?|Cheetah|Lion|Pronghorn|Greyhound
nat|What do pandas mostly eat?|Bamboo|Eucalyptus|Fish|Berries
nat|Which animal has the longest gestation period?|Elephant|Blue whale|Giraffe|Rhinoceros
nat|A baby kangaroo is called a…|Joey|Kit|Cub|Calf
nat|Which tree produces acorns?|Oak|Beech|Chestnut|Maple
nat|How many hearts does an octopus have?|3|1|2|4
nat|What is the only mammal that can truly fly?|Bat|Flying squirrel|Sugar glider|Colugo
nat|Which is the tallest animal?|Giraffe|Elephant|Ostrich|Moose
nat|What is the largest species of shark?|Whale shark|Great white shark|Basking shark|Tiger shark
nat|Bees make honey from…|Nectar|Pollen|Sap|Water
nat|Which flower is the national symbol of the Netherlands?|Tulip|Rose|Sunflower|Daisy
nat|What colour is a polar bear's skin?|Black|White|Pink|Grey
nat|Which big cat is the largest?|Tiger|Lion|Jaguar|Leopard
nat|What is the largest living bird?|Ostrich|Emu|Albatross|Condor
space|Which planet is known as the Red Planet?|Mars|Jupiter|Venus|Mercury
space|What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
space|How long does light from the Sun take to reach Earth, roughly?|8 minutes|8 seconds|1 hour|1 day
space|Which planet has the most famous ring system?|Saturn|Uranus|Jupiter|Neptune
space|What is the closest star to Earth?|The Sun|Proxima Centauri|Sirius|Alpha Centauri A
space|What galaxy do we live in?|The Milky Way|Andromeda|Triangulum|Whirlpool
space|Which planet is closest to the Sun?|Mercury|Venus|Mars|Earth
space|Who was the first human in space?|Yuri Gagarin|Neil Armstrong|Alan Shepard|John Glenn
space|What is the hottest planet in our solar system?|Venus|Mercury|Mars|Jupiter
space|How many planets are in our solar system?|8|9|7|10
space|What force keeps the planets in orbit around the Sun?|Gravity|Magnetism|Friction|Inertia
space|Which planet rotates on its side?|Uranus|Neptune|Saturn|Venus
space|What is a light-year a measure of?|Distance|Time|Brightness|Speed
space|The Moon's gravity mainly causes what on Earth?|Tides|Earthquakes|Wind|Seasons
space|What causes the seasons on Earth?|The tilt of Earth's axis|The distance to the Sun|The Moon|Solar flares
space|Which space telescope launched in 2021 sees mainly in infrared?|James Webb|Hubble|Kepler|Spitzer
sport|How many players are on the pitch for one football (soccer) team?|11|10|9|12
sport|In which sport do you perform a slam dunk?|Basketball|Volleyball|Tennis|Handball
sport|How often are the Summer Olympics normally held?|Every 4 years|Every 2 years|Every 3 years|Every 5 years
sport|What is the maximum score in a single game of ten-pin bowling?|300|200|250|500
sport|In tennis, what is a score of zero called?|Love|Nil|Duck|Zero
sport|Which country has won the most FIFA men's World Cups?|Brazil|Germany|Italy|Argentina
sport|How long is a marathon?|42.195 km|40 km|42 km|45 km
sport|In chess, which piece can only move diagonally?|Bishop|Rook|Knight|Queen
sport|Which sport uses the terms birdie, eagle and bogey?|Golf|Badminton|Cricket|Archery
sport|How many rings are on the Olympic flag?|5|4|6|7
sport|In which city were the first modern Olympic Games held (1896)?|Athens|Paris|London|Rome
sport|How many points is a touchdown worth in American football?|6|7|3|5
sport|In darts, what is the highest score with three darts?|180|150|160|200
sport|Which Formula 1 team's cars are traditionally red?|Ferrari|McLaren|Red Bull|Mercedes
food|Which country is the origin of sushi?|Japan|China|Korea|Thailand
food|Guacamole is mainly made from which fruit?|Avocado|Lime|Tomato|Green pepper
food|What is the main ingredient in hummus?|Chickpeas|Lentils|Fava beans|Peas
food|Which spice is the most expensive by weight?|Saffron|Vanilla|Cardamom|Cinnamon
food|Mozzarella is traditionally made from the milk of which animal?|Water buffalo|Goat|Sheep|Camel
food|What kind of pastry is used for baklava?|Filo (phyllo)|Puff pastry|Shortcrust|Choux
food|Which grain is used to make traditional Japanese sake?|Rice|Barley|Wheat|Millet
food|Gouda cheese comes from which country?|The Netherlands|Belgium|Switzerland|Denmark
food|Kimchi is a fermented dish from which country?|Korea|Japan|China|Vietnam
food|Which nut is used to make marzipan?|Almond|Hazelnut|Walnut|Cashew
food|What is the main ingredient in the Spanish dish paella?|Rice|Pasta|Potatoes|Couscous
food|A stroopwafel has what in the middle?|Syrup (caramel)|Chocolate|Jam|Cream
food|Tofu is made from which beans?|Soybeans|Black beans|Mung beans|Kidney beans
food|Which fruit is known as the "king of fruits" in Southeast Asia?|Durian|Mango|Jackfruit|Lychee
food|Which country does the dish pho come from?|Vietnam|Thailand|China|Cambodia
lang|What is the most spoken native language in the world?|Mandarin Chinese|English|Spanish|Hindi
lang|How many letters are in the English alphabet?|26|24|28|25
lang|After the Norman Conquest of 1066, English took thousands of words from which language?|French|Latin|German|Danish
lang|What is the Japanese writing system used mainly for foreign words?|Katakana|Hiragana|Kanji|Hangul
lang|The Korean alphabet is called…|Hangul|Kana|Pinyin|Hanja
lang|What does "bonjour" mean?|Hello / good day|Good night|Thank you|Goodbye
lang|Which word is a palindrome (reads the same backwards)?|Racecar|Rocket|Banana|Kitten
lang|How many tones does standard Mandarin have (not counting the neutral tone)?|4|5|3|6
lang|Which is a correct plural of “cactus”?|Cacti|Cactae|Cactes|Cactice
lang|A word that sounds like what it describes (like "buzz") is called…|Onomatopoeia|Alliteration|Oxymoron|Metaphor
lang|Which language is spoken in Brazil?|Portuguese|Spanish|French|Italian
lang|"Danke" means thank you in which language?|German|Dutch|Danish|Swedish
lang|Which language uses the Cyrillic alphabet?|Russian|Greek|Turkish|Hungarian
lang|In Turkish, what does "teşekkürler" mean?|Thanks|Hello|Please|Sorry
lang|"Gezellig" is a famous hard-to-translate word from which language?|Dutch|Danish|German|Swedish
tech|What does "CPU" stand for?|Central Processing Unit|Computer Power Unit|Central Program Utility|Core Processing Utility
tech|Which company created the iPhone?|Apple|Samsung|Google|Nokia
tech|What does "HTML" stand for?|HyperText Markup Language|HighText Machine Language|Hyperlink Text Mode Language|Home Tool Markup Language
tech|How many bits are in a byte?|8|4|16|10
tech|What does "www" stand for?|World Wide Web|Wide World Web|Web World Wide|World Web Window
tech|Who is known as the father of the World Wide Web?|Tim Berners-Lee|Bill Gates|Steve Jobs|Vint Cerf
tech|What does "USB" stand for?|Universal Serial Bus|United System Bus|Universal Signal Board|Unified Serial Block
tech|Which programming language is mainly used to style web pages?|CSS|Python|SQL|C++
tech|What was the first widely used graphical web browser (1993)?|Mosaic|Netscape|Internet Explorer|Opera
tech|In computing, what does "RAM" stand for?|Random Access Memory|Read Access Memory|Rapid Action Memory|Run All Memory
tech|Which number system do computers use at their lowest level?|Binary|Decimal|Hexadecimal|Octal
tech|Python, the programming language, is named after…|Monty Python|A snake|Its inventor|A Greek god
tech|What does "GPS" stand for?|Global Positioning System|General Position Service|Global Path Sensor|Geo Positioning Satellite
tech|What is the name of the Dutch-born programmer who created Python?|Guido van Rossum|Linus Torvalds|Dennis Ritchie|Bjarne Stroustrup
art|Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Raphael|Titian
art|Who painted "The Starry Night"?|Vincent van Gogh|Claude Monet|Paul Gauguin|Edvard Munch
art|Rembrandt's "The Night Watch" hangs in which museum?|Rijksmuseum|Louvre|Prado|Uffizi
art|Who wrote "Romeo and Juliet"?|William Shakespeare|Charles Dickens|Jane Austen|Christopher Marlowe
art|Which composer became deaf but kept composing?|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Frédéric Chopin
art|Who painted "Girl with a Pearl Earring"?|Johannes Vermeer|Rembrandt|Frans Hals|Jan Steen
art|How many keys does a standard piano have?|88|76|92|64
art|Which art movement is Salvador Dalí famous for?|Surrealism|Cubism|Impressionism|Pop art
art|Who wrote "Don Quixote"?|Miguel de Cervantes|Gabriel García Márquez|Lope de Vega|Jorge Luis Borges
art|Who is the author of "1984"?|George Orwell|Aldous Huxley|Ray Bradbury|H. G. Wells
art|Piet Mondrian is famous for paintings with…|Primary colours and black grid lines|Water lilies|Melting clocks|Soup cans
art|The Louvre museum is in which city?|Paris|Rome|Madrid|Brussels
art|Which instrument has 47 strings and pedals in a concert version?|Harp|Cello|Piano|Lute
art|Who composed "The Four Seasons"?|Antonio Vivaldi|Johann Sebastian Bach|Joseph Haydn|George Frideric Handel
art|What is the name of the Turkish shadow-puppet theatre?|Karagöz|Kabuki|Wayang|Punch and Judy
art|Which Greek poet is credited with the Iliad and the Odyssey?|Homer|Sophocles|Virgil|Plato
geo|What is the capital of Japan?|Tokyo|Kyoto|Osaka|Yokohama
geo|Which continent has the most countries?|Africa|Asia|Europe|South America
geo|What is the deepest known point in the ocean?|Challenger Deep|Puerto Rico Trench|Java Trench|Tonga Trench
sci|What is the freezing point of water in Kelvin, roughly?|273 K|0 K|100 K|373 K
sci|Which particle in an atom carries a negative charge?|Electron|Proton|Neutron|Nucleus
sci|What is the powerhouse of the cell?|Mitochondria|Nucleus|Golgi apparatus|Chloroplast
nat|Which animal is called the “ship of the desert”?|Camel|Horse|Donkey|Llama
space|Which dwarf planet was reclassified from planet in 2006?|Pluto|Ceres|Eris|Haumea
sport|In basketball, how many points is a shot from behind the arc?|3|2|4|1
food|Poutine (fries, cheese curds and gravy) comes from which country?|Canada|United States|Belgium|Ireland
lang|Which is the most widely spoken language in South America?|Spanish|Portuguese|English|Quechua
tech|What does "AI" stand for?|Artificial Intelligence|Automated Interface|Advanced Internet|Analog Input
art|Which famous Norwegian painting shows a figure holding its face?|The Scream|The Kiss|Guernica|The Sick Child
geo|Which country has the city of Kyoto?|Japan|China|South Korea|Taiwan
geo|What is the capital of Spain?|Madrid|Barcelona|Seville|Valencia
sci|What do bees collect to feed their larvae besides nectar?|Pollen|Wax|Resin|Sap
sci|Which metal is liquid at room temperature?|Mercury|Lead|Tin|Aluminium
his|Which ancient wonder stood in the harbour of Rhodes?|The Colossus|The Lighthouse|The Mausoleum|The Hanging Gardens
his|Who was the first woman to win a Nobel Prize?|Marie Curie|Rosalind Franklin|Ada Lovelace|Florence Nightingale
nat|How many legs does an insect have?|6|8|4|10
nat|What do caterpillars turn into?|Butterflies or moths|Beetles|Dragonflies|Bees
space|What is the name of Earth's natural satellite?|The Moon|Phobos|Titan|Europa
sport|In which sport would you use a shuttlecock?|Badminton|Squash|Table tennis|Volleyball
sport|How many squares are on a chessboard?|64|81|49|100
food|What is the main ingredient of traditional Turkish ayran?|Yoghurt|Milk|Lemon|Cucumber
lang|What is the opposite of "ancient"?|Modern|Old|Antique|Historic
tech|Which company makes the Android operating system?|Google|Apple|Microsoft|Samsung
art|Which instrument did Jimi Hendrix famously play?|Electric guitar|Drums|Saxophone|Piano`;
  const BANK = RAW.trim().split("\n").map((l, i) => { const [c, q, a, ...w] = l.split("|"); return { id: "b" + i, c, q, a, w }; });
  let state = TV.load(KEY, null) || {};
  state = { cats: Object.keys(CATS), online: false, stats: {}, seen: [], best: {}, ...state };
  const save = () => TV.save(KEY, state);
  const MODES = { classic: ["🎯", "Classic", "10 questions, no rush."], timed: ["⏱️", "Against the clock", "15 questions, 15 seconds each. Faster = more points."], survival: ["❤️", "Survival", "Keep going until you get 3 wrong."], daily: ["📅", "Daily challenge", "Same 10 questions for everyone today."] };
  const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  function menu() {
    stopClock();
    $("menu").hidden = false; $("play").hidden = true;
    $("modes").innerHTML = Object.entries(MODES).map(([k, [ic, n, d]]) => `<button class="mode" type="button" data-mode="${k}"><span class="ic">${ic}</span><b>${n}</b><span>${d}</span>${state.best[k] != null ? `<span style="color:var(--tv-accent);font-weight:700">Best: ${state.best[k]}${k === "daily" && state.dailyDone === dayKey(new Date()) ? " · done today ✓" : ""}</span>` : ""}</button>`).join("");
    $("cats").innerHTML = Object.entries(CATS).map(([k, n]) => `<button type="button" class="tv-chip" data-cat="${k}" aria-pressed="${state.cats.includes(k)}">${n}</button>`).join("") + `<button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" id="allCats">All</button>`;
    $("online").checked = state.online;
    const rows = Object.entries(CATS).map(([k, n]) => { const s = state.stats[k] || [0, 0]; return `<div class="row"><span>${n}</span><div class="tv-progress" style="--p:${s[1] ? (s[0] / s[1]) * 100 : 0}%"><i></i></div><b style="font-family:var(--tv-mono);text-align:right">${s[1] ? Math.round((s[0] / s[1]) * 100) + "%" : "–"}</b></div>`; });
    $("catstats").innerHTML = rows.join("");
    const t = Object.values(state.stats).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
    $("tot").textContent = t[1] ? `${t[0]} of ${t[1]} right` : "";
  }
  $("cats").addEventListener("click", (e) => {
    if (e.target.closest("#allCats")) { state.cats = Object.keys(CATS); save(); menu(); return; }
    const b = e.target.closest("[data-cat]"); if (!b) return;
    const k = b.dataset.cat; state.cats = state.cats.includes(k) ? state.cats.filter((x) => x !== k) : [...state.cats, k];
    if (!state.cats.length) state.cats = [k];
    save(); menu();
  });
  $("online").addEventListener("change", () => { state.online = $("online").checked; save(); });
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) start(b.dataset.mode); });
  // online questions (Open Trivia DB). Their categories mapped to ours.
  const decode = (s) => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
  async function fetchOnline(n) {
    try {
      const res = await fetch(`https://opentdb.com/api.php?amount=${n}&type=multiple`, { signal: AbortSignal.timeout(6000) });
      const j = await res.json();
      if (j.response_code !== 0) return [];
      return j.results.map((r, i) => ({ id: "o" + Date.now() + i, c: guessCat(r.category), q: decode(r.question), a: decode(r.correct_answer), w: r.incorrect_answers.map(decode), online: true }));
    } catch { return []; }
  }
  function guessCat(c) { c = c.toLowerCase(); return /geograph/.test(c) ? "geo" : /science: comp|gadget/.test(c) ? "tech" : /math|nature|science/.test(c) ? "sci" : /histor|politic/.test(c) ? "his" : /animal/.test(c) ? "nat" : /sport/.test(c) ? "sport" : /art|book|music|film|television|theatre|celebr|myth/.test(c) ? "art" : /vehicle|video game|board game|comic|cartoon|anime/.test(c) ? "tech" : "lang"; }
  let G = null, clockRaf = 0;
  async function start(mode) {
    let pool = BANK.filter((q) => state.cats.includes(q.c));
    const n = mode === "timed" ? 15 : mode === "survival" ? 200 : 10;
    let qs;
    if (mode === "daily") { const rnd = seeded(+dayKey(new Date()).replace(/-/g, "")); qs = shuffle(BANK, rnd).slice(0, 10).map((q) => ({ ...q, opts: shuffle([q.a, ...q.w], rnd) })); }
    else {
      // prefer questions you haven't seen recently
      const seen = new Set(state.seen);
      qs = [...shuffle(pool.filter((q) => !seen.has(q.id))), ...shuffle(pool.filter((q) => seen.has(q.id)))].slice(0, n);
      if (state.online && mode !== "daily") {
        $("menu").hidden = true; $("play").hidden = false; $("qbox").innerHTML = `<p class="tv-muted" style="text-align:center">Fetching questions…</p>`;
        const extra = await fetchOnline(Math.min(50, n));
        if (extra.length) qs = shuffle([...qs.slice(0, Math.ceil(n / 2)), ...extra]).slice(0, n);
        else TV.toast("Couldn't reach the online questions — using built-in ones");
      }
      qs = qs.map((q) => ({ ...q, opts: shuffle([q.a, ...q.w]) }));
    }
    G = { mode, qs, i: 0, score: 0, right: 0, lives: 3, log: [] };
    $("menu").hidden = true; $("play").hidden = false;
    show();
  }
  function stopClock() { cancelAnimationFrame(clockRaf); }
  function show() {
    const q = G.qs[G.i];
    if (!q) return end();
    G.answered = false;
    const total = G.mode === "survival" ? "" : ` / ${G.qs.length}`;
    $("qbox").innerHTML = `<div class="qhead"><span>${CATS[q.c] || ""}</span><span>Question ${G.i + 1}${total}</span><span>${G.mode === "survival" ? "❤️".repeat(G.lives) + "🤍".repeat(3 - G.lives) : "Score " + G.score}</span></div>${G.mode === "timed" ? `<div class="clock" id="clock"><i style="width:100%"></i></div>` : ""}
      <div class="q">${esc(q.q)}</div><div class="opts">${q.opts.map((o, k) => `<button class="opt" type="button" data-o="${k}"><kbd>${k + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="fb" id="fb"></div><div class="tv-row" style="justify-content:space-between;margin-top:10px"><button class="tv-btn" type="button" id="quit">Quit</button><button class="tv-btn tv-btn--primary" type="button" id="next" hidden>Next →</button></div>`;
    if (G.mode === "timed") {
      const t0 = performance.now(), dur = 15000;
      const step = () => { const left = Math.max(0, 1 - (performance.now() - t0) / dur); const c = $("clock"); if (!c || G.answered) return; c.firstElementChild.style.width = left * 100 + "%"; c.classList.toggle("low", left < 0.3); G.left = left; if (left <= 0) answer(-1); else clockRaf = requestAnimationFrame(step); };
      clockRaf = requestAnimationFrame(step);
    }
  }
  function answer(k) {
    if (G.answered) return;
    G.answered = true; stopClock();
    const q = G.qs[G.i], ok = k >= 0 && q.opts[k] === q.a;
    if (ok) { G.right++; G.score += G.mode === "timed" ? 50 + Math.round(50 * (G.left || 0)) : 1; } else if (G.mode === "survival") G.lives--;
    const s = (state.stats[q.c] = state.stats[q.c] || [0, 0]); s[1]++; if (ok) s[0]++;
    if (!q.online) state.seen = [...state.seen.filter((x) => x !== q.id), q.id].slice(-120);
    G.log.push({ q: q.q, a: q.a, ok });
    save();
    $("qbox").querySelectorAll(".opt").forEach((b) => { b.disabled = true; const o = q.opts[+b.dataset.o]; if (o === q.a) b.classList.add("right"); else if (+b.dataset.o === k) b.classList.add("wrong"); });
    $("fb").innerHTML = ok ? `<span style="color:var(--tv-ok)">✓ Correct!</span>` : `<span style="color:var(--tv-danger)">${k < 0 ? "⏱ Time's up." : "✗ Not quite."}</span> The answer is <b>${esc(q.a)}</b>.`;
    $("next").hidden = false; $("next").focus();
    if (G.mode === "survival" && G.lives <= 0) $("next").textContent = "See result →";
  }
  function end() {
    stopClock();
    const score = G.mode === "survival" ? G.right : G.score;
    const total = G.mode === "survival" ? null : G.mode === "timed" ? G.qs.length * 100 : G.qs.length;
    const prev = state.best[G.mode];
    if (prev == null || score > prev) state.best[G.mode] = score;
    if (G.mode === "daily") state.dailyDone = dayKey(new Date());
    save();
    TV.log("troptrivia", MODES[G.mode][1], total ? `${score}/${total}` : `${score} in a row`);
    const pct = total ? score / total : null;
    $("qbox").innerHTML = `<div class="end"><p class="tv-muted">${MODES[G.mode][1]}</p><h2>${score}${total ? ` / ${total}` : ""}</h2><p>${G.mode === "survival" ? `${score} right before 3 mistakes` : `${G.right} of ${G.log.length} right`}${prev == null || score > prev ? " · 🏆 new best!" : ""}</p><p class="tv-muted">${pct == null ? "" : pct === 1 ? "Perfect score!" : pct >= 0.8 ? "Excellent!" : pct >= 0.5 ? "Nice work." : "Keep going — you'll remember these next time."}</p>
      <div class="tv-row" style="justify-content:center;margin-top:12px"><button class="tv-btn tv-btn--primary" type="button" id="again">Play again</button><button class="tv-btn" type="button" id="toMenu">Menu</button></div>
      <div class="review">${G.log.map((l) => `<div>${l.ok ? "✅" : "❌"} ${esc(l.q)} <b>${esc(l.a)}</b></div>`).join("")}</div></div>`;
    $("again").focus();
  }
  $("qbox").addEventListener("click", (e) => {
    const o = e.target.closest("[data-o]"); if (o) return answer(+o.dataset.o);
    if (e.target.closest("#next")) { if (G.mode === "survival" && G.lives <= 0) return end(); G.i++; return show(); }
    if (e.target.closest("#quit")) { if (G.log.length && confirm("Stop this quiz?")) end(); else if (!G.log.length) menu(); return; }
    if (e.target.closest("#again")) return start(G.mode);
    if (e.target.closest("#toMenu")) return menu();
  });
  document.addEventListener("keydown", (e) => {
    if ($("play").hidden || !G || e.target.closest("input,textarea,select")) return;
    if (/^[1-4]$/.test(e.key) && !G.answered && $("qbox").querySelector(".opt")) { answer(+e.key - 1); }
    else if (e.key === "Escape") menu();
  });
  window.TropTrivia = { BANK, CATS, start, answer, game: () => G };
  menu();
})();
