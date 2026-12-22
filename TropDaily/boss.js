/* TropDaily: the boss of the week. Four rounds (trivia, chess, map, reaction), 15 hits to land, three hearts to lose
   and three tries a week, each with new questions. A new boss moves in every Monday.
   Saved as state.boss["2026-12-21"] = { n: tries used, w: 1 once beaten, p: 1 if beaten without losing a heart, b: most hits, c: the fight going on } */
window.TD_BOSS = (() => {
  "use strict";
  const { esc, rng, int, shuffle, deal, km, num, dayKey, parseDay, addDays, dayNo, worldMap } = window.TD, D = window.TD_DATA;
  const TRIES = 3, HEARTS = 3, SECS = 15, NEAR = 600, LIMITS = [950, 900, 850, 800, 750];
  const QUIZ = `
What is the only letter that isn't in the name of any US state?|Q|X|Z|J
Which planet spins on its side?|Uranus|Neptune|Saturn|Venus
What is the capital of Kazakhstan?|Astana|Almaty|Bishkek|Tashkent
Who painted The Garden of Earthly Delights?|Hieronymus Bosch|Pieter Bruegel the Elder|Jan van Eyck|Albrecht Dürer
Which element has the symbol W?|Tungsten|Vanadium|Titanium|Zirconium
In which year did the Berlin Wall go up?|1961|1949|1955|1968
What is the longest bone in the human body?|Femur|Tibia|Humerus|Fibula
Who wrote One Hundred Years of Solitude?|Gabriel García Márquez|Isabel Allende|Jorge Luis Borges|Mario Vargas Llosa
Which country has the most time zones, overseas areas included?|France|Russia|United States|United Kingdom
What does a cooper make?|Barrels|Copper pots|Chicken coops|Wheels
Which sea has no coastline?|Sargasso Sea|Coral Sea|Tasman Sea|Weddell Sea
Who composed The Rite of Spring?|Igor Stravinsky|Sergei Prokofiev|Dmitri Shostakovich|Sergei Rachmaninoff
What is the smallest prime number with three digits?|101|103|107|111
Which of these languages is not related to the other three?|Hungarian|Persian|Hindi|Lithuanian
What was the first capital of the Ming dynasty?|Nanjing|Beijing|Xi'an|Hangzhou
Which organ makes insulin?|Pancreas|Liver|Spleen|Gallbladder
What is a group of crows called in English?|A murder|A parliament|A gaggle|A colony
Which treaty ended the Thirty Years' War?|Peace of Westphalia|Treaty of Versailles|Treaty of Utrecht|Peace of Augsburg
What is the main metal in bronze?|Copper|Tin|Zinc|Iron
Who was the first woman to win a Nobel Prize?|Marie Curie|Bertha von Suttner|Selma Lagerlöf|Irène Joliot-Curie
Which African country was never a colony, apart from a short Italian occupation?|Ethiopia|Ghana|Angola|Senegal
What is the hardest natural substance in the human body?|Tooth enamel|Bone|Fingernail|Cartilage
Which country's flag is not a rectangle or a square?|Nepal|Bhutan|Switzerland|Qatar
What is the square root of 1,764?|42|38|44|48
Who directed Seven Samurai?|Akira Kurosawa|Yasujiro Ozu|Hayao Miyazaki|Takeshi Kitano
Which gas makes up most of the air on Venus?|Carbon dioxide|Nitrogen|Methane|Sulfur dioxide
Which river flows through Baghdad?|Tigris|Euphrates|Jordan|Karun
What is the largest organ of the human body?|Skin|Liver|Lungs|Brain
In which city is the International Court of Justice?|The Hague|Geneva|Strasbourg|Brussels
What do you call a word that is its own opposite, like cleave?|Contronym|Homophone|Palindrome|Metonym
Which Roman emperor made his horse famous by wanting it as consul, the story goes?|Caligula|Nero|Commodus|Tiberius
What is the deepest lake in Africa?|Lake Tanganyika|Lake Victoria|Lake Malawi|Lake Turkana
Which composer went on writing music after losing his hearing?|Beethoven|Brahms|Schubert|Liszt
What is the most common blood type in the world?|O positive|A positive|B positive|AB negative
What does the Latin phrase caveat emptor mean?|Let the buyer beware|Seize the day|The die is cast|Beware of the dog
Which country has the most islands?|Sweden|Indonesia|Philippines|Greece
What is the only mammal that can truly fly?|Bat|Flying squirrel|Sugar glider|Colugo
Who formulated the uncertainty principle?|Werner Heisenberg|Niels Bohr|Erwin Schrödinger|Max Planck
In which country is the ancient city of Ephesus?|Turkey|Greece|Italy|Lebanon
What is the binary number 101101 in decimal?|45|37|43|53
Which Shakespeare play has the line "All the world's a stage"?|As You Like It|Hamlet|The Tempest|Macbeth
Which metal is liquid at room temperature besides mercury, on a hot day of 30 °C?|Gallium|Indium|Tin|Lithium
What is the largest desert on Earth?|Antarctica|Sahara|Arabian Desert|Gobi
Which empire was ruled by Suleiman the Magnificent?|Ottoman|Safavid|Mughal|Byzantine
What is the study of fungi called?|Mycology|Phycology|Entomology|Cytology
Which country gave the Statue of Liberty to the United States?|France|United Kingdom|Italy|Netherlands
Who wrote the novel Beloved?|Toni Morrison|Alice Walker|Maya Angelou|Zora Neale Hurston
What is the capital of Burkina Faso?|Ouagadougou|Bamako|Niamey|Lomé
Which is the only even prime number?|2|0|4|There isn't one
Which moon has a thick atmosphere of its own?|Titan|Europa|Io|Ganymede
What is the national animal of Scotland?|Unicorn|Red deer|Lion|Golden eagle
Which ancient script did the Rosetta Stone help to read?|Egyptian hieroglyphs|Linear B|Cuneiform|Mayan glyphs
What does pH measure?|How acidic something is|How salty something is|How dense something is|How pure something is
In music, how many semitones are in an octave?|12|8|7|10
Who painted Girl with a Pearl Earring?|Johannes Vermeer|Rembrandt|Frans Hals|Jan Steen
Which country is home to the most pyramids?|Sudan|Egypt|Mexico|Peru
What is the currency of Vietnam?|Dong|Baht|Kip|Riel
Which part of the cell makes most of its energy?|Mitochondria|Nucleus|Ribosome|Golgi apparatus
In Greek myth, who had to push a rock up a hill for ever?|Sisyphus|Tantalus|Prometheus|Atlas
Which battle in 1815 ended Napoleon's rule for good?|Waterloo|Leipzig|Austerlitz|Trafalgar
What is the rarest natural eye colour of these four?|Green|Brown|Blue|Hazel
What is the longest river in Europe?|Volga|Danube|Rhine|Dnieper
Who invented the World Wide Web?|Tim Berners-Lee|Vint Cerf|Bill Gates|Alan Turing
Which two countries share the longest land border?|Canada and the United States|Russia and Kazakhstan|Argentina and Chile|China and Mongolia
What is the opposite of nocturnal?|Diurnal|Crepuscular|Eternal|Vernal
How many players of one team are on the field in rugby union?|15|13|11|14
Which chemical element is named after the Greek word for the Sun?|Helium|Selenium|Tellurium|Neon
Which city was called Edo until 1868?|Tokyo|Kyoto|Osaka|Seoul
What is the angle between the hands of a clock at 3:30?|75°|90°|60°|105°
Which artist cut off part of his own ear?|Vincent van Gogh|Paul Gauguin|Edvard Munch|Egon Schiele
What is the largest island in the Mediterranean?|Sicily|Sardinia|Cyprus|Crete
Which vitamin does your skin make in sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
Which philosopher drank hemlock?|Socrates|Plato|Aristotle|Diogenes
What is the only country that borders both the Caspian Sea and the Persian Gulf?|Iran|Iraq|Azerbaijan|Turkmenistan
What is 17 times 23?|391|381|401|371
`.trim().split("\n").map((l) => { const [q, a, ...w] = l.split("|"); return { q, a, w }; });

  // name, colour, eyes, horns, and what it says when you win or lose
  const BOSSES = [["Grumblor", 265, 1, 2, "Beginner's luck."], ["Quizzilla", 140, 3, 0, "I knew that one, too."], ["Count Checkmate", 10, 2, 2, "You moved my king!"], ["The Mapmaw", 200, 2, 3, "I was lost anyway."], ["Blinkbeard", 40, 1, 0, "I blinked. It happens."], ["Madame Riddle", 320, 3, 2, "Ask me again next week."], ["Sir Slowpoke", 95, 2, 1, "Wait… is it over?"], ["Professor Gloom", 230, 2, 0, "A fair result, sadly."], ["Boulderbrain", 25, 1, 3, "My head hurts."], ["The Night Clerk", 285, 4, 1, "The office is closed."], ["Snaggletoof", 170, 2, 3, "You knocked my toof out!"], ["Baroness Biscuit", 350, 4, 2, "I'm all crumbs."]];
  const weekOf = (d) => addDays(d, -((parseDay(d).getDay() + 6) % 7)), weekNo = (w) => Math.round(dayNo(w) / 7);
  const boss = (w) => { const [name, hue, eyes, horns, bye] = BOSSES[((weekNo(w) % BOSSES.length) + BOSSES.length) % BOSSES.length]; return { name, hue, eyes, horns, bye }; };
  function face(b, mood) { // mood: "" calm, "hit", "out"
    const n = b.eyes, x = (i) => 50 + (i - (n - 1) / 2) * (n > 3 ? 15 : 19), r = n === 1 ? 12 : n > 3 ? 6.5 : 8, dark = "#14181b", c = (l) => `hsl(${b.hue} 58% ${l}%)`, horn = [[], [50], [28, 72], [24, 50, 76]][b.horns];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${horn.map((h) => `<path d="M${h - 7} 30Q${h} 24 ${h + (h - 50) * 0.35} 6Q${h + 9} 20 ${h + 8} 30Z" fill="#f3e7c4" stroke="${dark}" stroke-width="2"/>`).join("")}<path d="M12 62C8 34 28 20 50 20S92 34 88 62C90 80 84 92 76 88S64 92 58 90 46 92 40 90 28 94 22 88 11 78 12 62Z" fill="${c(62)}" stroke="${dark}" stroke-width="2.5"/>${Array.from({ length: n }, (_, i) => (mood === "out" ? `<path d="M${x(i) - 5} 41l10 10M${x(i) + 5} 41l-10 10" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>` : `<circle cx="${x(i)}" cy="46" r="${r}" fill="#fff" stroke="${dark}" stroke-width="2"/><circle cx="${x(i)}" cy="${mood === "hit" ? 43 : 47}" r="${r * 0.42}" fill="${dark}"/>`)).join("")}${mood === "" ? `<path d="M${x(0) - 11} 31l${n === 1 ? 11 : 13} 6M${x(n - 1) + 11} 31l-${n === 1 ? 11 : 13} 6" stroke="${dark}" stroke-width="3.5" stroke-linecap="round"/>` : ""}${mood ? `<ellipse cx="50" cy="73" rx="9" ry="${mood === "hit" ? 8 : 4}" fill="${dark}"/>` : `<path d="M32 70Q50 80 68 70L64 77 58 74 53 80 47 75 41 78Z" fill="#fff" stroke="${dark}" stroke-width="2" stroke-linejoin="round"/>`}</svg>`;
  }

  /* ---- what one try is made of ---- */
  function make(week, n) {
    const slot = addDays("2026-11-01", weekNo(week) * TRIES + n), r = rng("boss" + week + n);
    return { quiz: deal(QUIZ, 5, slot, "bossq").map((x) => ({ ...x, o: shuffle([x.a, ...x.w], r) })), chess: deal(window.TD_CHESS, 2, slot, "bossc"), pins: deal(D.pins, 3, slot, "bossp"), hits: LIMITS.map((ms) => ({ ms, wait: int(r, 900, 2600), x: int(r, 14, 86), y: int(r, 18, 82) })) };
  }
  const ROUNDS = [["quiz", 5, "Trivia", `Five hard questions, ${SECS} seconds each.`], ["chess", 2, "Chess", "Two puzzles. One wrong move and the boss strikes."], ["pins", 3, "Map", `Three pins. Each has to land within ${NEAR} km.`], ["hits", 5, "Reaction", "Tap the target the moment it shows up. Too early or too slow costs a heart."]], ALL = 15;

  /* ---- a small chess board ---- */
  const F = "abcdefgh", MEN = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  const readFen = (fen) => { const m = {}; fen.split(" ")[0].split("/").forEach((row, r) => { let f = 0; for (const c of row) if (/\d/.test(c)) f += +c; else m[F[f++] + (8 - r)] = c; }); return m; };
  function move(m, u) {
    const a = u.slice(0, 2), b = u.slice(2, 4); let p = m[a]; if (!p) return;
    if (/p/i.test(p) && a[0] !== b[0] && !m[b]) delete m[b[0] + a[1]]; // en passant
    if (/k/i.test(p) && Math.abs(F.indexOf(a[0]) - F.indexOf(b[0])) === 2) { const right = b[0] === "g"; m[(right ? "f" : "d") + a[1]] = m[(right ? "h" : "a") + a[1]]; delete m[(right ? "h" : "a") + a[1]]; } // castling
    if (u[4]) p = p === "P" ? u[4].toUpperCase() : u[4]; delete m[a]; m[b] = p;
  }

  const KM = (d) => `${num(Math.round(d / 10) * 10)} km`;
  function play(el, api) {
    const week = api.week, st = api.entry(), b = boss(week), leave = []; let mood = "";
    const stop = () => leave.splice(0).forEach((f) => f()); api.onLeave(stop);
    const top = (c) => {
      const h = c ? c.hits : st.w ? ALL : 0, left = c ? c.h : HEARTS;
      return `<div class="boss" style="--h:${b.hue}"><div class="boss-f ${mood}">${face(b, mood === "hurt" ? "hit" : st.w && !c ? "out" : "")}</div><div class="boss-i"><b>${b.name}</b><div class="boss-hp" role="img" aria-label="The boss has ${ALL - h} of ${ALL} health left"><i style="width:${((ALL - h) / ALL) * 100}%"></i></div>${c ? `<span class="hearts" role="img" aria-label="${left} of ${HEARTS} hearts left">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" class="${i < left ? "" : "off"}"><path d="M12 20.5S3.5 15 3.5 8.900A4.7 4.7 0 0 1 12 6.200a4.7 4.7 0 0 1 8.5 2.700C20.5 15 12 20.5 12 20.500z"/></svg>`).join("")}</span>` : ""}</div></div>`;
    };
    function lobby() {
      stop(); mood = ""; const left = TRIES - (st.n || 0), last = parseDay(addDays(week, 6)).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
      el.innerHTML = `${top()}${st.w ? `<p class="g-q">Beaten! “${b.bye}”</p><p class="g-how">${st.p ? "And without losing a heart. " : ""}A new boss moves in on Monday.</p>` : `<p class="g-how">Four rounds: trivia, chess, the map and your reactions. Land all the hits you can before your three hearts are gone. You win if you're still standing at the end.</p><ol class="clues">${ROUNDS.map((r) => `<li><b>${r[2]}.</b> ${r[3]}</li>`).join("")}</ol>${left > 0 ? `<button class="tv-btn tv-btn--primary tv-btn--lg" type="button" id="go">${st.n ? "Try again" : "Start the fight"}</button><p class="tv-small" style="margin-top:10px">${left} ${left === 1 ? "try" : "tries"} left, until ${esc(last)}. Every try has new questions.${st.b ? ` Your best: ${st.b} of ${ALL} hits.` : ""}</p>` : `<p class="g-q">${b.name} wins this week.</p><p class="g-how">You're out of tries. Your best was ${st.b || 0} of ${ALL} hits. A new boss moves in on Monday.</p>`}`}`;
      const go = el.querySelector("#go"); if (go) go.addEventListener("click", () => { st.n = (st.n || 0) + 1; st.c = { t: st.n - 1, r: 0, i: 0, h: HEARTS, hits: 0 }; api.save(); intro(); window.scrollTo(0, 0); });
    }
    const Q = () => make(week, st.c.t);
    function intro() { stop(); mood = ""; const c = st.c, r = ROUNDS[c.r]; el.innerHTML = `${top(c)}<p class="g-count"><span>Round ${c.r + 1} of 4</span><span>${c.hits} hits</span></p><p class="g-q">${r[2]}</p><p class="g-how">${r[3]}</p><button class="tv-btn tv-btn--primary" type="button" id="go">Ready</button>`; el.querySelector("#go").addEventListener("click", turn); }
    function turn() { stop(); mood = ""; const c = st.c, q = Q(), r = ROUNDS[c.r]; el.innerHTML = `${top(c)}<p class="g-count"><span>${r[2]}, ${c.i + 1} of ${r[1]}</span><span id="s"></span></p><div id="t"></div>`; TURNS[r[0]](el.querySelector("#t"), q[r[0]][c.i], (ok, text) => land(ok, text)); }
    function land(ok, text) { // one hit, for you or for the boss
      const c = st.c, r = ROUNDS[c.r], box = el.querySelector("#t"); stop(); delete c.t0; if (ok) c.hits++; else c.h--; c.i++; const newRound = c.i >= r[1]; if (newRound) { c.r++; c.i = 0; }
      const lost = c.h <= 0, won = !lost && c.r >= 4; st.b = Math.max(st.b || 0, c.hits); if (lost || won) { delete st.c; if (won) { st.w = 1; if (c.h === HEARTS) st.p = 1; } }
      api.save(); mood = ok ? "hurt" : "bite"; el.querySelector(".boss").outerHTML = top(c);
      const n = document.createElement("div"); n.innerHTML = `<p class="g-msg" role="status">${ok ? `<span class="ok">Hit!</span>` : `<span class="no">Ouch, you lose a heart.</span>`} ${text}</p><button class="tv-btn tv-btn--primary" type="button" id="next" style="margin-top:12px">${lost || won ? "See how it ended" : newRound ? "Next round" : "Next"}</button>`; box.append(n);
      const go = n.querySelector("#next"); go.focus({ preventScroll: true }); go.scrollIntoView({ block: "nearest" });
      go.addEventListener("click", () => { if (won) end(true, c); else if (lost) end(false, c); else if (newRound) intro(); else turn(); });
      if (lost || won) api.ended(won, c.hits, ALL, c.h);
    }
    function end(won, c) { mood = ""; if (won) lobby(); else { lobby(); const p = document.createElement("p"); p.className = "g-q"; p.setAttribute("role", "status"); p.textContent = `${b.name} got you after ${c.hits} of ${ALL} hits.`; el.querySelector(".boss").after(p); } window.scrollTo(0, 0); }

    const TURNS = {
      quiz(t, q, done) {
        const c = st.c; if (!c.t0) { c.t0 = Date.now(); api.save(); }
        t.innerHTML = `<div class="clock"><i></i></div><p class="g-q">${esc(q.q)}</p><div class="boss-o">${q.o.map((o, i) => `<button type="button" data-o="${i}">${esc(o)}</button>`).join("")}</div>`; let over = false;
        const pick = (i) => { if (over) return; over = true; t.querySelectorAll("[data-o]").forEach((x, k) => { x.disabled = true; if (q.o[k] === q.a) x.classList.add("right"); else if (k === i) x.classList.add("wrong"); }); done(q.o[i] === q.a, i < 0 ? `Time's up. It's ${esc(q.a)}.` : q.o[i] === q.a ? "" : `It's ${esc(q.a)}.`); };
        const tick = () => { const left = Math.max(0, SECS - (Date.now() - c.t0) / 1000); t.querySelector(".clock i").style.width = (left / SECS) * 100 + "%"; el.querySelector("#s").textContent = Math.ceil(left) + " s"; if (left <= 0) pick(-1); }, id = setInterval(tick, 150); leave.push(() => clearInterval(id)); tick();
        t.addEventListener("click", (e) => { const o = e.target.closest("[data-o]"); if (o) pick(+o.dataset.o); });
      },
      chess(t, [, fen, line], done) {
        const m = readFen(fen), u = line.split(" "), white = fen.split(" ")[1] === "b"; let k = 0, sel = "", last = [], busy = true, over = false, id = 0; leave.push(() => clearTimeout(id));
        t.innerHTML = `<p class="g-q">${white ? "White" : "Black"} to play. Find the best move.</p><div class="bd"></div>`; const bd = t.querySelector(".bd"), mine = (p) => p && (p === p.toUpperCase()) === white;
        const draw = (cls = {}) => { bd.innerHTML = Array.from({ length: 64 }, (_, i) => { const r = Math.floor(i / 8), f = i % 8, s = F[white ? f : 7 - f] + (white ? 8 - r : r + 1), p = m[s], o = (r + f) % 2; return `<button type="button" data-s="${s}" class="${o ? "d" : "l"} ${last.includes(s) ? "hl" : ""} ${s === sel ? "sel" : ""} ${cls[s] || ""}" aria-label="${s}${p ? " " + (p === p.toUpperCase() ? "white " : "black ") + { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" }[p.toLowerCase()] : ""}">${p ? `<span class="${p === p.toUpperCase() ? "pw" : "pb"}">${MEN[p.toLowerCase()]}\uFE0E</span>` : ""}</button>`; }).join(""); };
        const reply = () => { move(m, u[k]); last = [u[k].slice(0, 2), u[k].slice(2, 4)]; k++; busy = false; draw(); }; draw(); id = setTimeout(reply, 700);
        bd.addEventListener("click", (e) => {
          const s = (e.target.closest("[data-s]") || {}).dataset; if (!s || busy || over) return; const to = s.s;
          if (mine(m[to])) { sel = sel === to ? "" : to; return draw(); } if (!sel) return;
          const want = u[k], ok = sel + to === want.slice(0, 4); sel = "";
          if (!ok) { over = true; draw({ [want.slice(0, 2)]: "good", [want.slice(2, 4)]: "good" }); return done(false, `The move was ${want.slice(0, 2)} to ${want.slice(2, 4)}.`); }
          move(m, want); last = [want.slice(0, 2), want.slice(2, 4)]; k++; draw({ [last[0]]: "good", [last[1]]: "good" }); if (k >= u.length) { over = true; return done(true, "Solved."); } busy = true; id = setTimeout(reply, 600);
        });
      },
      pins(t, x, done) {
        t.innerHTML = `<p class="g-q">${esc(x.q)}</p><div id="map"></div><button class="tv-btn tv-btn--primary" type="button" id="lock" disabled>Lock my pin</button>`; let pin = null, over = false; const lock = t.querySelector("#lock"), put = (la, lo) => { if (over) return; pin = [la, lo]; lock.disabled = false; map.redraw(); };
        const map = worldMap(t.querySelector("#map"), { label: "World map. Tap to drop a pin, or use the arrow keys", tap: put, nudge: (la, lo) => { const s = pin || map.center(); put(Math.max(-58, Math.min(84, s[0] + la)), Math.max(-180, Math.min(180, s[1] + lo))); }, marks: () => (pin ? [{ la: pin[0], lo: pin[1], color: "#e2574c", ...(over ? { to: [x.la, x.lo] } : {}) }] : []).concat(over ? [{ la: x.la, lo: x.lo, color: "#3fae74", r: 8 }] : []) }); api.onLeave(map.stop);
        lock.addEventListener("click", () => { over = true; lock.hidden = true; const d = km(pin, [x.la, x.lo]); map.fit([pin, [x.la, x.lo]]); done(d <= NEAR, `${KM(d)} away. It's ${esc(x.a)}.`); });
      },
      hits(t, x, done) {
        t.innerHTML = `<div class="arena"><button class="tv-btn tv-btn--primary" type="button" id="arm">${st.c.i ? "Next target" : "I'm ready"}</button></div>`; const a = t.querySelector(".arena"); let t0 = 0, phase = 0, id = 0; leave.push(() => clearTimeout(id));
        const over = (ok, text) => { phase = 3; clearTimeout(id); done(ok, text); };
        t.querySelector("#arm").addEventListener("click", (e) => { e.stopPropagation(); a.innerHTML = "<p>Wait for it…</p>"; phase = 1; id = setTimeout(() => { a.innerHTML = `<button type="button" class="tgt" aria-label="Target" style="left:${x.x}%;top:${x.y}%"></button>`; phase = 2; requestAnimationFrame(() => { t0 = performance.now(); }); id = setTimeout(() => { a.innerHTML = ""; over(false, `Too slow. You had ${num(x.ms)} ms.`); }, x.ms + 30); }, x.wait); });
        a.addEventListener("pointerdown", (e) => { if (phase === 1) { a.innerHTML = ""; return over(false, "Too early."); } if (phase !== 2) return; const ms = Math.max(1, Math.round(performance.now() - (t0 || performance.now()))), r = a.getBoundingClientRect(), off = Math.hypot(e.clientX - r.left - (r.width * x.x) / 100, e.clientY - r.top - (r.height * x.y) / 100); if (off > 44) return; a.innerHTML = ""; over(true, `${ms} ms.`); });
      }
    };
    if (st.c && st.c.r < 4) { if (st.c.t0) turn(); else intro(); } else lobby();
  }
  return { TRIES, ALL, QUIZ, weekOf, boss, face, make, play };
})();
