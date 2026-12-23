/* TropMeta: the GeoGuessr guide. This was the tool TropGeo first, so its data is still in localStorage "tropgeo.v1". */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropgeo.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SCRIPTS = [["Ελληνικά · οδός", "Greek: Greece, Cyprus"], ["רחוב", "Hebrew: Israel"], ["شارع", "Arabic: Middle East, North Africa"], ["ถนน", "Thai: Thailand (loops on the letters)"], ["ផ្លូវ", "Khmer: Cambodia"], ["ຖະໜົນ", "Lao: Laos (rounder than Thai)"], ["길 · 도로", "Hangul: South Korea (circles and lines)"], ["ひらがな · 道路", "Japanese: kana mixed with kanji"], ["道路 · 街", "Traditional Chinese characters, no kana: Taiwan, Hong Kong, Macau"], ["मार्ग", "Devanagari (line on top): India, Nepal"], ["সড়ক", "Bengali: Bangladesh, eastern India"], ["මාර්ගය", "Sinhala (very round): Sri Lanka"], ["சாலை", "Tamil: southern India, Sri Lanka"], ["ქუჩა", "Georgian: Georgia"], ["Улица", "Cyrillic: see below"]];
  const CYR = [["і ї є ґ", "Ukrainian (no ы, э)"], ["ы э ъ", "Russian"], ["ъ used a lot, no ы or э", "Bulgarian"], ["ј љ њ ћ ђ", "Serbian"], ["ѓ ќ ѕ ј", "North Macedonian"], ["ә ғ қ ң ө ұ", "Kazakh"], ["ң ө ү (no ә)", "Kyrgyz"], ["ө ү with long words", "Mongolian"]];
  const LAT = [["ł ą ę ś ź ż", "Polish"], ["ř ů ě", "Czech"], ["ľ ĺ ŕ ô", "Slovak"], ["ő ű", "Hungarian"], ["ș ț ă", "Romanian"], ["ğ ş ı İ", "Turkish"], ["ð þ", "Icelandic (ð also Faroese)"], ["æ ø å", "Danish or Norwegian"], ["å ä ö (no æ ø)", "Swedish or Finnish"], ["õ ä ö ü", "Estonian"], ["ā ē ī ķ ļ ņ ģ", "Latvian"], ["ė į ų ū", "Lithuanian"], ["ß · straße", "German"], ["ñ", "Spanish"], ["ã õ ç", "Portuguese (Portugal, Brazil)"], ["ë ç", "Albanian"], ["ħ ċ ġ ż", "Maltese"], ["đ ư ơ ạ ế", "Vietnamese (stacked accents)"], ["č ć đ š ž", "Croatian, Bosnian, Serbian (Latin)"], ["č š ž (no ć, đ)", "Slovenian"], ["ij · straat", "Dutch"], ["ŵ ŷ · ll · dd", "Welsh"]];
  const STREETS = [["straat · weg", "Netherlands, Belgium (Flanders)"], ["Straße · Str.", "Germany, Austria"], ["rue", "France, Belgium (Wallonia)"], ["via · viale", "Italy"], ["calle · avenida", "Spain, Latin America"], ["rua · avenida", "Portugal, Brazil"], ["ulica · ul.", "Poland (also Croatia, Slovakia…)"], ["ulice", "Czechia"], ["utca", "Hungary"], ["strada", "Romania"], ["sokak · cadde", "Turkey"], ["gatan · vägen", "Sweden"], ["vej · gade", "Denmark"], ["vei · gate", "Norway"], ["tie · katu", "Finland"], ["tänav · maantee", "Estonia"], ["iela", "Latvia"], ["gatvė", "Lithuania"], ["jalan · Jl.", "Indonesia, Malaysia"], ["ถนน thanon", "Thailand"]];
  const LEFT = ["United Kingdom", "Ireland", "Isle of Man", "Jersey", "Malta", "Cyprus", "South Africa", "Lesotho", "Eswatini", "Botswana", "Namibia", "Kenya", "Uganda", "Tanzania", "Mozambique", "Zambia", "Zimbabwe", "Japan", "Thailand", "Malaysia", "Singapore", "Indonesia", "India", "Sri Lanka", "Bangladesh", "Bhutan", "Nepal", "Hong Kong", "Macau", "Australia", "New Zealand", "Christmas Island", "US Virgin Islands"];
  const RIGHT = ["Netherlands", "Germany", "France", "Spain", "Portugal", "Italy", "Poland", "Sweden", "Norway", "Finland", "Turkey", "Greece", "Russia", "USA", "Canada", "Mexico", "Brazil", "Argentina", "Chile", "Colombia", "Peru", "South Korea", "Taiwan", "Philippines", "Vietnam", "Cambodia", "Israel", "Ghana", "Senegal", "Nigeria", "Mongolia", "Kazakhstan", "Ukraine", "Romania", "Hungary", "Czechia"];

  /* country meta: [country, region, side, [clues]] */
  const META = [
    ["Netherlands", "Europe", "R", ["Yellow plates front and back, long EU style", "Red-brick or red asphalt cycle paths everywhere", "Totally flat, canals, “straat / weg / laan”"]],
    ["Belgium", "Europe", "R", ["Plates: red letters on white", "Many old concrete roads with seams", "Dutch in the north, French in the south – often both"]],
    ["Luxembourg", "Europe", "R", ["Yellow plates like the Netherlands, but hilly and wooded", "French street names, German-looking villages"]],
    ["Germany", "Europe", "R", ["Much of it is old, blurry 2008–2010 coverage (newer imagery since 2023)", "“Straße”, yellow town-name signs", "Plates: EU strip, round stickers in the middle"]],
    ["Austria", "Europe", "R", ["Plates with red-white-red bands top and bottom", "Alps, “Straße”, onion-domed churches"]],
    ["Switzerland", "Europe", "R", ["Plates: white with a canton coat of arms", "German, French or Italian – sometimes all three"]],
    ["France", "Europe", "R", ["Plates with blue strips on both ends (department number on the right)", "“rue”, “route”, long straight tree-lined roads"]],
    ["Italy", "Europe", "R", ["Plates with blue strips on both ends", "“via”, cypress trees, terracotta roofs"]],
    ["Spain", "Europe", "R", ["Plates: 4 digits then 3 letters (1234 BCD)", "“calle”, Catalan “carrer” in Catalonia", "Dry, dusty plateau in the interior"]],
    ["Portugal", "Europe", "R", ["Yellow strip on the right of most plates", "“rua”, tiled house fronts, ã and õ", "Eucalyptus forests"]],
    ["United Kingdom", "Europe", "L", ["White front plate, yellow rear plate", "Drives left, hedgerows, double yellow lines", "Give way markings: white triangles"]],
    ["Ireland", "Europe", "L", ["Plates start with the year and a county code (e.g. 191-D-…)", "Bilingual Irish/English signs", "Yellow broken lines at the road edge"]],
    ["Denmark", "Europe", "R", ["White plates with a thin red border", "“vej / gade”, æ ø å, flat farmland"]],
    ["Norway", "Europe", "R", ["Yellow centre lines (Sweden uses white)", "Fjords, steep mountains, “vei / gate”"]],
    ["Sweden", "Europe", "R", ["White road lines, red wooden houses", "“gatan / vägen”, å ä ö", "Birch and pine forests"]],
    ["Finland", "Europe", "R", ["Yellow centre lines", "Double vowels and long words (“Haapajärvi”, “Kuusamo”), “katu / tie”, ä ö", "Lakes and forests everywhere"]],
    ["Iceland", "Europe", "R", ["No trees, moss and lava fields", "ð and þ in place names"]],
    ["Poland", "Europe", "R", ["Letters ł ą ę ś ź ż", "“ulica (ul.)”, flat land with birch"]],
    ["Czech Republic", "Europe", "R", ["Letters ř ů ě", "“ulice”, rolling hills"]],
    ["Hungary", "Europe", "R", ["Letters ő ű, very long words", "“utca”, flat plains"]],
    ["Romania", "Europe", "R", ["Letters ș ț ă î â", "“strada”, horse carts in villages, Carpathian mountains"]],
    ["Bulgaria", "Europe", "R", ["Cyrillic with lots of ъ (no ы or э)", "Plates with EU strip but Cyrillic signs"]],
    ["Serbia", "Europe", "R", ["Cyrillic and Latin mixed, ј љ њ ћ ђ", "“ulica”, hilly farmland"]],
    ["Greece", "Europe", "R", ["Greek alphabet (Ω, Σ, Δ)", "Dry hills, olive groves, white chapels"]],
    ["Turkey", "Europe", "R", ["Plate strip says “TR”", "Letters ğ ş ı İ, “sokak / cadde”", "Mosques with thin minarets"]],
    ["Ukraine", "Europe", "R", ["Cyrillic with і ї є ґ (no ы, э)", "Flat farmland, blue-yellow plate flag"]],
    ["Russia", "Europe", "R", ["Cyrillic with ы and э", "Plates with a little flag and region number", "Birch forests, huge distances"]],
    ["Estonia / Latvia / Lithuania", "Europe", "R", ["Estonian õ ä ö ü · Latvian ā ē ī ū ķ ļ ņ · Lithuanian ė į ų ū", "Flat, forests, wooden houses"]],
    ["United States", "Americas", "R", ["Yellow centre lines, white edge lines", "Plates vary by state, some states have no front plate", "Wide roads, big pickups, wooden utility poles"]],
    ["Canada", "Americas", "R", ["Yellow centre lines like the US", "Bilingual or French signs in Quebec and New Brunswick", "Kilometres instead of miles"]],
    ["Mexico", "Americas", "R", ["OXXO shops and speed bumps (“topes”)", "Plates differ by state", "Cactus and agave in the north"]],
    ["Guatemala", "Americas", "R", ["Volcanoes and steep green hills", "Spanish, colourful “chicken buses”"]],
    ["Colombia", "Americas", "R", ["Yellow plates front and back", "Very green, steep Andes, lots of motorbikes"]],
    ["Ecuador", "Americas", "R", ["Andes with volcanoes; Spanish", "Right on the equator: the sun is almost straight overhead"]],
    ["Peru", "Americas", "R", ["Plates: white with a blue “PERÚ” band", "Dry desert coast, Andes inland", "Many three-wheeled mototaxis"]],
    ["Bolivia", "Americas", "R", ["High, dry Altiplano with almost no trees", "Spanish, adobe houses"]],
    ["Chile", "Americas", "R", ["Plain white plates", "Long and thin: desert north, green south, Andes always to the east"]],
    ["Argentina", "Americas", "R", ["Mercosur plates or old black ones", "“Ruta”, flat Pampas, Patagonian steppe in the south"]],
    ["Uruguay", "Americas", "R", ["Mercosur plates, gently rolling grassland", "Eucalyptus everywhere"]],
    ["Brazil", "Americas", "R", ["Portuguese (“rua”, ã, ç), Mercosur or grey plates", "Red soil, eucalyptus and sugar cane"]],
    ["Japan", "Asia", "L", ["Small white plates (yellow kei cars, green commercial)", "Vending machines, dense power lines, kana signs"]],
    ["South Korea", "Asia", "R", ["Hangul (circles and squares in syllable blocks)", "Apartment towers, green mountains"]],
    ["Taiwan", "Asia", "R", ["Traditional Chinese characters", "Scooters everywhere, tropical green hills"]],
    ["Hong Kong", "Asia", "L", ["White front, yellow rear plates", "Traditional Chinese with English, dense high-rises"]],
    ["Macau", "Asia", "L", ["Black plates with white letters", "Portuguese street names (Rua, Avenida, Travessa) next to Chinese – it's Portuguese, not Spanish"]],
    ["Thailand", "Asia", "L", ["Thai script, white plates with Thai writing", "Golden temples, “Soi” side streets"]],
    ["Malaysia", "Asia", "L", ["Black plates with white letters", "“Jalan”, oil palm plantations, English mixed in"]],
    ["Singapore", "Asia", "L", ["Black plates, or white front/yellow rear", "Very tidy, high-rise public housing"]],
    ["Indonesia", "Asia", "L", ["Drives LEFT; black plates (newer ones white)", "“Jalan / Jl.”, “Gang” for alleys, mosques, rice paddies"]],
    ["Philippines", "Asia", "R", ["Drives RIGHT, unlike Indonesia", "Jeepneys and motorbike tricycles", "Spanish-sounding names and churches everywhere; “Barangay” signs"]],
    ["Cambodia", "Asia", "R", ["Khmer script (curly, with hooks on top)", "Flat rice fields, red dirt roads"]],
    ["Laos", "Asia", "R", ["Lao script (rounder than Thai, fewer loops)", "Hilly, few cars"]],
    ["Vietnam", "Asia", "R", ["Latin letters with many accents (ư ơ ă ê đ)", "Scooters everywhere, narrow tube houses"]],
    ["India", "Asia", "L", ["Plates: white private, yellow commercial", "Hindi or regional scripts, auto-rickshaws, cows on roads"]],
    ["Sri Lanka", "Asia", "L", ["Sinhala script (very round) and Tamil", "Tea hills and palms"]],
    ["Bangladesh", "Asia", "L", ["Bengali script (letters hang from a top line)", "Flat, wet, cycle rickshaws"]],
    ["Bhutan", "Asia", "L", ["Dzongkha script, mountain roads", "Traditional painted buildings"]],
    ["Mongolia", "Asia", "R", ["Cyrillic with ө and ү", "Treeless steppe, white gers"]],
    ["Kyrgyzstan", "Asia", "R", ["Cyrillic, huge mountains", "Yurts and herds in summer pastures"]],
    ["Israel", "Asia", "R", ["Yellow plates, Hebrew script (right to left, square letters)", "Dry hills, stone buildings"]],
    ["Jordan", "Asia", "R", ["Arabic script, desert and limestone towns"]],
    ["United Arab Emirates", "Asia", "R", ["Arabic + English signs, desert, wide motorways"]],
    ["South Africa", "Africa", "L", ["Drives left, plates vary by province", "Wide roads with yellow edge lines, dry grassland"]],
    ["Kenya", "Africa", "L", ["White front, yellow rear plates", "Red soil, matatu minibuses"]],
    ["Uganda", "Africa", "L", ["Very green, red soil, boda-boda motorbikes"]],
    ["Rwanda", "Africa", "R", ["Drives RIGHT (unlike Kenya and Uganda)", "Steep green hills, terraced farms"]],
    ["Botswana", "Africa", "L", ["White front, yellow rear plates", "Flat, dry savanna"]],
    ["Lesotho", "Africa", "L", ["High mountains, few trees, round stone huts"]],
    ["Eswatini", "Africa", "L", ["Green hills, sugar cane, drives left"]],
    ["Nigeria", "Africa", "R", ["Red soil, busy roadside markets", "Yellow minibuses and keke tricycles in cities"]],
    ["Ghana", "Africa", "R", ["Drives right, red soil, English signs"]],
    ["Senegal", "Africa", "R", ["French signs, baobab trees, sandy roadsides"]],
    ["Tunisia", "Africa", "R", ["Arabic + French, white houses with blue doors, olive groves"]],
    ["Madagascar", "Africa", "R", ["French/Malagasy, red soil, rice paddies"]],
    ["Australia", "Oceania", "L", ["Eucalyptus, red soil inland", "Yellow diamond warning signs"]],
    ["New Zealand", "Oceania", "L", ["Very green sheep country, ferns", "Maori place names (wh-, ng-, lots of vowels)"]]
  ];
  const ALIKE = [
    ["Philippines vs Indonesia", "Both tropical islands with mosques/churches and rice. The <b>Philippines drives on the right</b>, has jeepneys and tricycles, English signs and Spanish-sounding names (it was a Spanish colony). <b>Indonesia drives on the left</b>, writes in Indonesian (“Jalan”, “Gang”) and has mostly mosques."],
    ["Hong Kong vs Macau", "Both drive left with Chinese signs. <b>Macau</b> has black plates and <b>Portuguese</b> street names (Rua, Avenida, Travessa). <b>Hong Kong</b> has white-front/yellow-rear plates and English."],
    ["Malaysia vs Indonesia", "Both drive left and say “Jalan”. Malaysia has black plates, more English and many oil palm estates; Indonesia uses “Jl.” and “Gang”, and plates are black or new white ones."],
    ["Portugal vs Spain vs Brazil", "Portugal: ã/õ, “rua”, yellow strip on plates. Spain: ñ, “calle”, 4 digits + 3 letters. Brazil: Portuguese too, but red soil and Mercosur plates."],
    ["Norway vs Sweden vs Finland", "Norway and Finland: yellow centre lines. Sweden: white. Finnish has lots of double vowels (“Kuusamo”, “Haapajärvi”) and “katu / tie”; Norwegian has ø and “vei”."],
    ["Russia vs Ukraine vs Bulgaria", "Russian has ы and э. Ukrainian has і, ї, є. Bulgarian uses lots of ъ and has EU plates."],
    ["Colombia vs Ecuador vs Peru", "Colombia: yellow plates and steep, very green hills. Peru: blue “PERÚ” band on plates and dry coastal desert. Ecuador: volcanoes, and the sun stands almost straight overhead."],
    ["Kenya vs Uganda vs Rwanda", "Kenya and Uganda drive on the left; Rwanda drives on the right. Kenya's plates are yellow at the back."],
    ["Argentina vs Uruguay", "Both have Mercosur plates and flat grassland. Uruguay is smaller, greener and full of eucalyptus; Argentina says “Ruta”, and the far south is dry Patagonian steppe."],
    ["Netherlands vs Belgium", "Both flat. Dutch plates are yellow; Belgian plates are white with red letters, and many Belgian roads are concrete."]
  ];
  const COV = { "Europe": "Albania, Andorra, Austria, Belgium, Bulgaria, Croatia, Czech Republic, Denmark, Estonia, Faroe Islands, Finland, France, Germany, Gibraltar, Greece, Hungary, Iceland, Ireland, Isle of Man, Italy, Jersey, Latvia, Lithuania, Luxembourg, Malta, Monaco, Montenegro, Netherlands, North Macedonia, Norway, Poland, Portugal, Romania, Russia, San Marino, Serbia, Slovakia, Slovenia, Spain, Sweden, Switzerland, Turkey, Ukraine, United Kingdom",
    "Asia": "Bangladesh, Bhutan, Cambodia, Christmas Island, Hong Kong, India, Indonesia, Israel, Japan, Jordan, Kyrgyzstan, Laos, Macau, Malaysia, Mongolia, Philippines, Qatar, Singapore, South Korea, Sri Lanka, Taiwan, Thailand, United Arab Emirates, Vietnam",
    "Africa": "Botswana, Eswatini, Ghana, Kenya, Lesotho, Madagascar, Nigeria, Rwanda, Senegal, South Africa, Tunisia, Uganda",
    "Americas": "Argentina, Bolivia, Brazil, Canada, Chile, Colombia, Curaçao, Dominican Republic, Ecuador, Greenland, Guatemala, Mexico, Peru, Puerto Rico, United States, US Virgin Islands, Uruguay",
    "Oceania": "American Samoa, Australia, Guam, New Zealand, Northern Mariana Islands" };
  const NOCOV = ["China", "Egypt", "Saudi Arabia", "Iran", "Pakistan", "Afghanistan", "Algeria", "Morocco", "Ethiopia", "Venezuela", "Paraguay", "Belarus", "North Korea", "Democratic Republic of the Congo", "Angola", "Sudan"];
  const PLATES = [["Yellow, front and back, long EU plate", "Netherlands"], ["Yellow, front and back, short American-size plate", "Colombia"], ["White front, yellow rear, drives left in Europe", "United Kingdom"], ["Red letters on a white plate", "Belgium"], ["White plate with a thin red border", "Denmark"], ["Yellow strip on the right of an EU plate", "Portugal"], ["Blue strips on both ends of the plate", "Italy"], ["Red-white-red bands on the plate", "Austria"], ["Black plate, Portuguese street names", "Macau"], ["Black plate, “Jalan”, lots of English", "Malaysia"], ["White plate with a blue “PERÚ” band", "Peru"], ["White front, yellow rear, red soil in East Africa", "Kenya"], ["Yellow plates with Hebrew signs", "Israel"], ["Blue band on top (Mercosur), Portuguese signs", "Brazil"], ["Plate strip says “TR”", "Turkey"], ["Tiny yellow plate on a tiny car", "Japan"]];
  const CODES = [["+31", "Netherlands", ".nl"], ["+32", "Belgium", ".be"], ["+33", "France", ".fr"], ["+34", "Spain", ".es"], ["+39", "Italy", ".it"], ["+44", "United Kingdom", ".uk"], ["+353", "Ireland", ".ie"], ["+49", "Germany", ".de"], ["+43", "Austria", ".at"], ["+41", "Switzerland", ".ch"], ["+45", "Denmark", ".dk"], ["+46", "Sweden", ".se"], ["+47", "Norway", ".no"], ["+358", "Finland", ".fi"], ["+48", "Poland", ".pl"], ["+420", "Czechia", ".cz"], ["+36", "Hungary", ".hu"], ["+40", "Romania", ".ro"], ["+30", "Greece", ".gr"], ["+90", "Turkey", ".tr"], ["+351", "Portugal", ".pt"], ["+7", "Russia, Kazakhstan", ".ru / .kz"], ["+380", "Ukraine", ".ua"], ["+1", "USA, Canada", ".us / .ca"], ["+52", "Mexico", ".mx"], ["+55", "Brazil", ".br"], ["+54", "Argentina", ".ar"], ["+56", "Chile", ".cl"], ["+57", "Colombia", ".co"], ["+51", "Peru", ".pe"], ["+27", "South Africa", ".za"], ["+254", "Kenya", ".ke"], ["+61", "Australia", ".au"], ["+64", "New Zealand", ".nz"], ["+81", "Japan", ".jp"], ["+82", "South Korea", ".kr"], ["+886", "Taiwan", ".tw"], ["+66", "Thailand", ".th"], ["+60", "Malaysia", ".my"], ["+62", "Indonesia", ".id"], ["+63", "Philippines", ".ph"], ["+91", "India", ".in"], ["+972", "Israel", ".il"]];
  let state = TV.load(KEY, null) || {};
  state = { learned: {}, best: {}, drill: "letters", ...state };
  const save = () => TV.save(KEY, state);
  const card = ([s, t]) => `<div class="clue"><div class="sample">${esc(s)}</div><span>${esc(t)}</span></div>`;
  $("scriptGrid").innerHTML = SCRIPTS.map(card).join("");
  $("cyrGrid").innerHTML = CYR.map(card).join("");
  $("latGrid").innerHTML = LAT.map(card).join("");
  $("streetGrid").innerHTML = STREETS.map(card).join("");
  $("leftGrid").innerHTML = [["Europe", "United Kingdom, Ireland, Isle of Man, Jersey, Malta, Cyprus"], ["Africa", "South Africa, Lesotho, Eswatini, Botswana, Namibia, Kenya, Uganda, Tanzania, Mozambique, Zambia, Zimbabwe"], ["Asia", "Japan, Thailand, Malaysia, Singapore, Indonesia, India, Sri Lanka, Bangladesh, Bhutan, Nepal, Hong Kong, Macau"], ["Oceania", "Australia, New Zealand, Christmas Island"], ["Americas", "Almost all drive on the right. Exceptions are small Caribbean islands like the US Virgin Islands."]].map(([r, l]) => `<div class="clue"><div class="sample" style="font-size:18px">⬅ ${r}</div><span>${l}</span></div>`).join("");
  $("codeTable").innerHTML = CODES.map(([c, n, d]) => `<tr><td>${c}</td><td>${n}</td><td>${d}</td></tr>`).join("");
  function renderMeta() {
    const q = ($("metaQ").value || "").toLowerCase(), r = $("metaR").value;
    const list = META.filter(([c, reg, side, cl]) => (!r || reg === r) && (!q || [c, ...cl, side === "L" ? "left" : "right"].map((x) => x + " " + TV.t(x)).join(" ").toLowerCase().includes(q)));
    $("metaList").innerHTML = list.map(([c, reg, side, cl]) => `<div class="metac"><span class="tag">${reg} · ${side === "L" ? "⬅ drives left" : "drives right ➡"}</span><b>${esc(c)}</b><ul>${cl.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("") || `<p class="tv-small">No country matches.</p>`;
  }
  $("metaQ").addEventListener("input", renderMeta); $("metaR").addEventListener("change", renderMeta); renderMeta();
  $("alikeList").innerHTML = ALIKE.map(([t, d]) => `<div class="alike"><b>${t}</b><p>${d}</p></div>`).join("");
  $("covList").innerHTML = Object.entries(COV).map(([k, v]) => `<p class="cov"><b>${k}</b> ${v}</p>`).join("") + `<p class="cov"><b>No coverage</b> ${NOCOV.join(", ")} <span>(at most a few tourist spots)</span></p>`;
  const COVALL = Object.values(COV).join(", ").split(", ");


  /* table of contents + progress */
  const lessons = [...document.querySelectorAll(".lesson")];
  function renderToc() {
    const done = lessons.filter((l) => state.learned[l.id]).length;
    $("toc").innerHTML = `<b style="padding:0 10px">Your progress</b><div class="tv-progress" style="--p:${(done / lessons.length) * 100}%"><i></i></div><span class="tv-small" style="padding:0 10px 6px">${done} of ${lessons.length} lessons</span>` + lessons.map((l) => `<a href="#${l.id}" class="${state.learned[l.id] ? "done" : ""}">${esc(l.dataset.title)}</a>`).join("");
    document.querySelectorAll("[data-learn]").forEach((c) => { c.checked = !!state.learned[c.dataset.learn]; });
  }
  document.addEventListener("change", (e) => {
    const k = e.target.dataset.learn;
    if (!k) return;
    state.learned[k] = e.target.checked; save(); renderToc();
    if (e.target.checked) TV.log("tropmeta", "Learned", document.getElementById(k).dataset.title.replace(/^\d+\.\s*/, ""));
  });

  /* drills */
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let q = null, streak = 0, answered = false;
  function makeQ() {
    let d = state.drill;
    if (d === "mixed") d = pick(["letters", "side", "codes", "streets", "plates", "meta", "alike", "cov"]);
    if (d === "plates") { const it = pick(PLATES); const wrong = shuffle(PLATES.filter((x) => x[1] !== it[1])).slice(0, 3).map((x) => x[1]); return { prompt: it[0], answer: it[1], opts: shuffle([it[1], ...wrong]) }; }
    if (d === "meta") { const it = pick(META); const clue = pick(it[3]); const wrong = shuffle(META.filter((x) => x[0] !== it[0] && x[1] === it[1])).slice(0, 3).map((x) => x[0]); return { prompt: clue, answer: it[0], opts: shuffle([it[0], ...wrong]) }; }
    if (d === "alike") { const P = [["Drives on the right, jeepneys, churches", "Philippines", "Indonesia"], ["Drives on the left, “Jalan / Gang”, mosques", "Indonesia", "Philippines"], ["Black plates, Portuguese street names", "Macau", "Hong Kong"], ["White front/yellow rear plates, English and Chinese", "Hong Kong", "Macau"], ["Yellow centre lines, “vei”, fjords", "Norway", "Sweden"], ["White centre lines, red houses, “vägen”", "Sweden", "Norway"], ["Cyrillic with ы and э", "Russia", "Ukraine"], ["Cyrillic with і, ї and є", "Ukraine", "Russia"], ["Drives right, steep green hills in East Africa", "Rwanda", "Uganda"], ["Yellow plates, Dutch signs", "Netherlands", "Belgium"], ["Red letters on white plates, concrete roads", "Belgium", "Netherlands"], ["Yellow plates, steep Andes", "Colombia", "Ecuador"]]; const it = pick(P); return { prompt: it[0], answer: it[1], opts: shuffle([it[1], it[2]]) }; }
    if (d === "cov") { const yes = Math.random() < 0.5; const c = yes ? pick(COVALL) : pick(NOCOV); return { prompt: `Official Street View in ${c}?`, answer: yes ? "✅ Yes" : "❌ No", opts: ["✅ Yes", "❌ No"] }; }
    if (d === "streets") {
      const it = pick(STREETS);
      const wrong = shuffle(STREETS.filter((x) => x[1] !== it[1])).slice(0, 3).map((x) => x[1]);
      return { prompt: `“${it[0]}” on a street sign`, answer: it[1], opts: shuffle([it[1], ...wrong]) };
    }
    if (d === "letters") {
      const pool = [...LAT, ...CYR, ...SCRIPTS.slice(0, 14)];
      const it = pick(pool);
      const wrong = shuffle(pool.filter((x) => x[1] !== it[1])).slice(0, 3).map((x) => x[1]);
      return { prompt: it[0], answer: it[1], opts: shuffle([it[1], ...wrong]) };
    }
    if (d === "side") {
      const left = Math.random() < 0.5;
      const c = pick(left ? LEFT : RIGHT);
      return { prompt: c, answer: left ? "⬅ Left" : "Right ➡", opts: ["⬅ Left", "Right ➡"] };
    }
    const it = pick(CODES);
    const wrong = shuffle(CODES.filter((x) => x !== it)).slice(0, 3).map((x) => x[1]);
    return { prompt: `${it[0]}  ·  ${it[2]}`, answer: it[1], opts: shuffle([it[1], ...wrong]) };
  }
  function renderQ() {
    q = makeQ(); answered = false;
    const best = state.best[state.drill] || 0;
    const a = (state.acc || {})[state.drill];
    $("quiz").innerHTML = `<div class="score">streak ${streak} · best ${best}${a && a[1] ? ` · ${Math.round((a[0] / a[1]) * 100)}% right of ${a[1]}` : ""}</div><div class="q">${esc(q.prompt)}</div><div class="opts ${q.opts.length === 2 ? "lr" : ""}">${q.opts.map((o) => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  }
  $("quiz").addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]");
    if (!b || answered) return;
    answered = true;
    const ok = b.dataset.o === q.answer;
    $("quiz").querySelectorAll("[data-o]").forEach((x) => { if (x.dataset.o === q.answer) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    const acc = (state.acc = state.acc || {}); const a = (acc[state.drill] = acc[state.drill] || [0, 0]); a[1]++; if (ok) a[0]++;
    if (!ok) { state.missed = state.missed || {}; state.missed[q.prompt] = (state.missed[q.prompt] || 0) + 1; }
    save();
    if (ok) { streak++; if (streak > (state.best[state.drill] || 0)) { state.best[state.drill] = streak; save(); } }
    else streak = 0;
    setTimeout(renderQ, ok ? 600 : 1500);
  });
  $("drillPick").addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b) return; state.drill = b.dataset.d; save(); streak = 0; $("drillPick").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); renderQ(); });
  $("drillPick").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.d === state.drill));

  /* decks for TropCards */
  const DECKS = {
    letters: { name: "GeoGuessr: letters & scripts", icon: "🔤", cards: [...LAT, ...CYR, ...SCRIPTS.slice(0, 14), ...STREETS].map(([f, b]) => ({ f, r: "", b })) },
    codes: { name: "GeoGuessr: phone codes & domains", icon: "☎️", cards: CODES.flatMap(([c, n, d]) => [{ f: c, r: "", b: n }, { f: d, r: "", b: n }]) },
    side: { name: "GeoGuessr: drive on the left", icon: "⬅", cards: [...LEFT.map((c) => ({ f: c, r: "", b: "Left" })), ...RIGHT.map((c) => ({ f: c, r: "", b: "Right" }))] },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-deck]");
    if (!b) return;
    const d = DECKS[b.dataset.deck];
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    const lib = "tropgeo-" + b.dataset.deck;
    if (tc.decks.some((x) => x.lib === lib)) return TV.toast("That deck is already in TropCards");
    tc.decks.push({ id: uid(), name: d.name, icon: d.icon, lang: "", dir: "fb", newPerDay: 15, lib, cards: d.cards.map((c) => ({ id: uid(), ...c, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc);
    TV.toast(`Added ${d.cards.length} cards to TropCards`);
  });
  window.TropGeo = { CODES, LEFT };
  renderToc(); renderQ();
})();
