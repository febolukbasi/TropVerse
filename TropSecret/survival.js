/* TropSecret field survival. Short lessons from official and well-known rescue sources, linked on each page.
   Checked 23 December 2026. Anything risky or disputed is left out on purpose. */
(() => {
  "use strict";
  const TS = window.TS;
  const { el, btn, card, pick, rand, shuffle, quiz } = TS;
  const add = (box, html, cls) => { const c = card(html, cls); box.append(c); return c; };
  const list = (items, tag = "ul") => `<${tag}>${items.map((x) => `<li>${x}</li>`).join("")}</${tag}>`;
  const SRC = {
    fs: ["US Forest Service: if you get lost", "https://www.fs.usda.gov/visit/know-before-you-go/if-you-get-lost"],
    cro: ["Cave Rescue Organisation: safety", "https://cro.org.uk/safety/"],
    os: ["OS Maps: mountain safety", "https://osmaps.com/discover/guides/mountain-safety/"],
    eu: ["European Union: 112", "https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/"],
    lss: ["UK government: life saving signals (PDF)", "https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/1035412/Life_Saving_Signals.pdf"],
    mdc: ["Missouri Conservation: find north without a compass", "https://mdc.mo.gov/magazines/xplor/2014-02/how-find-north-without-compass"],
    map: ["Ordnance Survey: map reading (PDF)", "https://www.ordnancesurvey.co.uk/documents/resources/map-reading.pdf"],
    cs: ["Met Office: cirrostratus", "https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/high-clouds/cirrostratus"],
    cb: ["Met Office: cumulonimbus", "https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/low-level-clouds/cumulonimbus"],
    light: ["Met Office: thunder and lightning safety", "https://weather.metoffice.gov.uk/warnings-and-advice/seasonal-advice/health-wellbeing/stay-safe-in-thunder-and-lightning"],
    nhs: ["NHS: hypothermia", "https://www.nhs.uk/conditions/hypothermia/"],
  };
  const sources = (box, keys) => add(box, `<h3>Sources</h3>${list(keys.map((k) => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`))}`);
  // bank: [question, right answer, wrong, wrong, …]
  const test = (box, l, bank) => {
    let order = [];
    quiz(add(box, "", "ts-quiz"), { id: "s:" + l.id, what: l.name, n: 5, pass: 4, title: "Check yourself", make: (i) => {
      if (i === 0 || !order.length) order = shuffle(bank);
      const [q, a, ...wrong] = order[i % order.length];
      return { q: `<p>${q}</p>`, a, options: shuffle([a, ...wrong]) };
    } });
  };

  const sunStick = () => `<svg class="ts-art" viewBox="0 0 300 170" role="img" aria-label="A stick in the ground with two marks at the tip of its shadow; the first mark is west, the second east">
    <circle cx="150" cy="95" r="4" fill="currentColor"/><path d="M150 95V25" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
    <path d="M150 95L80 125M150 95L220 125" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>
    <circle cx="80" cy="125" r="8" fill="var(--tv-accent)"/><circle cx="220" cy="125" r="8" fill="var(--tv-accent)"/><path d="M80 125H220" stroke="var(--tv-accent)" stroke-width="3"/>
    <text x="80" y="155" text-anchor="middle">1st mark: West</text><text x="220" y="155" text-anchor="middle">2nd mark: East</text><text x="160" y="35">stick</text></svg>`;

  const LESSONS = [
    { id: "lost", name: "Lost: what to do first", blurb: "Stop, think, look, plan.", render(box, l) {
      add(box, `<h3>STOP</h3>${list(["<b>S</b>top. Stay calm and stay where you are. Panic is the main danger.", "<b>T</b>hink. How did you get here? What landmarks did you pass? Don't move without a clear reason.", "<b>O</b>bserve. Check your map, compass and surroundings. On a path, stay on it.", "<b>P</b>lan. Only move if you're confident of the way. If you're unsure, stay put."])}<p style="margin:0"><b>Stay put</b> if it's getting dark, you're hurt or you're worn out. If you can call for help, call early, and then don't move until the rescuers say so.</p>`);
      add(box, `<h3>Before you go out</h3>${list(["Tell someone your route and when you'll be back.", "Take warm and waterproof layers, food and water, a map and compass, a charged phone, a torch and a whistle."])}`);
      test(box, l, [
        ["You realise you're lost. What first?", "Stop and stay calm", "Walk faster to find the path", "Split up to search"],
        ["You're unsure of the way and it's getting dark.", "Stay where you are", "Take a short cut", "Keep walking all night"],
        ["What does the P in STOP stand for?", "Plan", "Push on", "Panic"],
        ["Before a walk you should…", "Tell someone your route and return time", "Keep the route a secret", "Rely only on your phone"],
        ["You've called mountain rescue. Now…", "Stay where you are until told otherwise", "Walk to meet them", "Turn your phone off"],
        ["You're on a marked path but unsure.", "Stay on the path", "Cut through the trees", "Climb the nearest rocks"],
      ]);
      sources(box, ["fs", "cro"]);
    } },
    { id: "call", name: "Calling for help", blurb: "Which number, and what to say.", render(box, l) {
      add(box, `<h3>The numbers</h3>${list(["<b>112</b> works free in every EU country and many others.", "<b>999</b> (or 112) in the UK. In the mountains or a cave, ask for the <b>Police</b>, then <b>Mountain Rescue</b> or Cave Rescue.", "<b>911</b> in the United States and Canada."])}<p style="margin:0">Other countries can differ: look up the number before you travel. In the UK you can text 999 if you register for emergencySMS first.</p>`);
      add(box, `<h3>What to tell them</h3>${list(["Where you are (a grid reference or your phone's location)", "What has happened and any injuries", "The person's name, sex and age", "How many of you there are", "Your phone number"])}<p style="margin:0">Then stay put and keep your phone free.</p>`);
      test(box, l, [
        ["Which number works in every EU country?", "112", "555", "000"],
        ["The emergency number in the United States is…", "911", "999", "101"],
        ["On a UK mountain, ask for the Police and then…", "Mountain Rescue", "The coastguard", "A taxi"],
        ["What do rescuers most need first?", "Where you are", "Your favourite route", "The weather forecast"],
        ["After the call you should…", "Stay put and keep the phone free", "Post about it online", "Walk home"],
        ["To text 999 in the UK you need to…", "Register for emergencySMS first", "Do nothing, it always works", "Pay a fee"],
      ]);
      sources(box, ["eu", "os"]);
    } },
    { id: "signals", name: "SOS and rescue signals", blurb: "Whistle, torch and marks a helicopter can read.", render(box, l) {
      add(box, `<h3>Whistle or torch</h3><p>UK mountain rescue asks for <b>six long blasts</b> (or flashes) in a minute, then <b>one minute's rest</b>, and repeat. Don't stop when you hear a reply: rescuers use your signal to find you.</p><p style="margin:0"><b>SOS</b> in Morse is <code>... --- ...</code>, sent as one run.</p>`);
      const c = add(box, `<h3>See and hear SOS</h3><div class="ts-play"><span class="ts-lamp" aria-hidden="true"></span></div>`);
      const bar = c.querySelector(".ts-play"), lamp = bar.firstChild;
      bar.prepend(btn("▶ Play", "tv-btn--primary", () => TS.morse.play("...---...", lamp, true)), btn("Stop", "", TS.morse.stop));
      TS.onLeave(TS.morse.stop);
      add(box, `<h3>Marks on the ground</h3><p>Make them big, in colours that stand out from the ground.</p><div class="ts-chart">${[["V", "Need help"], ["X", "Need medical help"], ["Y", "Yes"], ["N", "No"], ["→", "Going this way"]].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div><p class="tv-small">An aircraft that circles you has seen you.</p>`);
      test(box, l, [
        ["How many long whistle blasts in UK mountain rescue's signal?", "Six", "One", "Twelve"],
        ["You hear a reply to your whistle.", "Keep signalling", "Stop, the job is done", "Move away quietly"],
        ["A big V on the ground means…", "Need help", "All well", "Water here"],
        ["A big X on the ground means…", "Need medical help", "Do not land", "Treasure"],
        ["SOS in Morse is…", "... --- ...", "--- ... ---", ".- .- .-"],
        ["An aircraft circles you. It means…", "You have been seen", "You must run", "It is leaving for good"],
      ]);
      sources(box, ["cro", "lss"]);
    } },
    { id: "north", name: "Finding north", blurb: "With the sun, or with the stars.", render(box, l) {
      add(box, `<h3>By day: stick and shadow</h3>${list(["Push a stick upright into flat, sunny ground.", "Mark the tip of its shadow with a stone.", "Wait 30 minutes or more and mark the tip again.", "The first mark is <b>west</b>, the second is <b>east</b>. Stand with the first on your left and the second on your right: you face <b>north</b>."], "ol")}${sunStick()}`);
      add(box, `<h3>By night: the North Star</h3><p style="margin:0">North of the equator, find the Plough (the Big Dipper). Follow the two stars at the front of its “cup” straight on to <b>Polaris</b>, the North Star. The point on the horizon below it is north. You can't use it in most of the southern half of the world.</p>`);
      add(box, `<h3>Don't bet your life on it</h3><p style="margin:0">These give a rough direction. A compass and map are better, and if you're lost, staying put usually beats walking.</p>`);
      test(box, l, [
        ["The first shadow mark points…", "West", "North", "South"],
        ["West on your left and east on your right: you face…", "North", "South", "East"],
        ["Which star marks north?", "Polaris", "Sirius", "Vega"],
        ["Which star pattern points to Polaris?", "The Plough (Big Dipper)", "Orion's belt", "The Southern Cross"],
        ["The North Star is no use…", "In most of the southern half of the world", "In winter", "Near the sea"],
        ["How long between the two shadow marks?", "30 minutes or more", "5 seconds", "A whole day"],
      ]);
      sources(box, ["mdc"]);
    } },
    { id: "map", name: "Reading a map", blurb: "Grid references, scale and hills.", render(box, l) {
      add(box, `<h3>Grid references</h3><p>Read <b>across first, then up</b> (“along the corridor, then up the stairs”). A four-figure reference names a square by the lines at its <b>bottom left corner</b>: two figures across, two up. Six figures narrow it to 100 m on British Ordnance Survey maps.</p><svg class="ts-art" viewBox="0 0 260 260" role="img" aria-label="Example grid: the dot sits in square 21 52">${gridSvg(1, 2)}</svg><p class="tv-small" style="margin:0">The dot is in square <b>21 52</b>.</p>`);
      add(box, `<h3>Scale and hills</h3>${list(["At 1:50,000, 2 cm on the map is 1 km on the ground. At 1:25,000, 4 cm is 1 km.", "<b>Contour lines</b> join places of the same height.", "Lines close together: steep. Far apart: gentle."])}`);
      const fixed = shuffle([
        ["Contour lines very close together mean…", "A steep slope", "Flat ground", "A lake"],
        ["On a 1:50,000 map, 2 cm is…", "1 km", "2 km", "500 m"],
        ["On a 1:25,000 map, 4 cm is…", "1 km", "4 km", "250 m"],
      ]);
      quiz(add(box, "", "ts-quiz"), { id: "s:map", what: l.name, n: 5, pass: 4, title: "Check yourself", make: (i) => {
        if (i > 2) { const [q, a, ...w] = fixed[i - 3]; return { q: `<p>${q}</p>`, a, options: shuffle([a, ...w]) }; }
        const x = rand(4), y = rand(4), a = `${20 + x} ${50 + y}`;
        return { q: `<p>Which square is the dot in? Type four figures.</p><svg class="ts-art" viewBox="0 0 260 260" role="img" aria-label="Grid with a dot between lines ${20 + x} and ${21 + x} across, ${50 + y} and ${51 + y} up">${gridSvg(x, y)}</svg>`, a };
      } });
      sources(box, ["map"]);
    } },
    { id: "weather", name: "Reading the weather", blurb: "Clouds that warn you, and lightning.", render(box, l) {
      add(box, `<h3>Clouds to watch</h3>${list(["A thin milky veil over the sky (<b>cirrostratus</b>), often with a ring round the sun, can mean steady rain is coming within a day.", "A huge dark tower, sometimes flat on top (<b>cumulonimbus</b>), brings heavy rain, hail and lightning."])}<p style="margin:0">Always check the forecast before you go.</p>`);
      add(box, `<h3>Lightning</h3>${list(["If you can hear thunder, you're close enough to be struck. Get inside a building or a car with a hard roof.", "Outside: keep away from water, lone trees, poles and metal. Move to a low, open place.", "Caught in the open: crouch low, hands on knees, head tucked in. Don't lie down."])}`);
      test(box, l, [
        ["Which cloud brings thunder?", "Cumulonimbus", "Cirrostratus", "No cloud does"],
        ["A milky veil with a ring round the sun may mean…", "Rain within a day", "A week of sunshine", "Snow is impossible"],
        ["You hear thunder. You are…", "Close enough to be struck", "Safe until you see lightning", "Safe under a lone tree"],
        ["Best shelter from lightning?", "A building or hard-roofed car", "A tall tree", "A tent"],
        ["Caught in the open, you should…", "Crouch low, head tucked in", "Lie flat", "Hold up an umbrella"],
        ["Which should you keep away from in a storm?", "Water and metal", "Low ground", "Your car"],
      ]);
      sources(box, ["cs", "cb", "light"]);
    } },
    { id: "cold", name: "Dangerous cold", blurb: "Spot hypothermia and act.", render(box, l) {
      add(box, `<h3>Signs</h3><p style="margin:0">Shivering; pale, cold, dry skin; blue or grey lips; slurred speech; slow breathing; tiredness or confusion.</p>`);
      add(box, `<h3>Get help first</h3><p><b>Call 999, 112 or your local number.</b> While you wait:</p>${list(["Get them indoors or into shelter.", "Take off wet clothes and wrap them in blankets or a sleeping bag, head covered.", "If fully awake, give a warm drink without alcohol and something sugary.", "Keep them awake by talking, and stay with them."])}<p style="margin:0"><b>Don't</b> use a hot bath, hot water bottle or heat lamp, don't rub their arms, legs, hands or feet, and don't give alcohol.</p>`);
      test(box, l, [
        ["Someone may have hypothermia. First…", "Call for emergency help", "Give them a brandy", "Put them in a hot bath"],
        ["Their clothes are wet. You…", "Take them off and wrap them warmly", "Leave them to dry", "Add a damp coat"],
        ["Should you rub their hands and feet?", "No", "Yes, hard", "Yes, with snow"],
        ["Which drink, if they're fully awake?", "A warm one without alcohol", "Whisky", "An iced one"],
        ["Which is a sign of hypothermia?", "Slurred speech", "A healthy pink face", "Lots of energy"],
        ["A hot water bottle is…", "Not to be used", "The best first step", "Needed on the hands"],
      ]);
      sources(box, ["nhs"]);
    } },
  ];

  // a 4 by 4 map grid, lines 20-24 across and 50-54 up, with a dot in square (x, y)
  function gridSvg(x, y) {
    let s = "";
    for (let i = 0; i < 5; i++) s += `<path d="M${35 + i * 52} 12V220M35 ${220 - i * 52}H243" stroke="var(--tv-line)" stroke-width="2"/><text x="${35 + i * 52}" y="240" text-anchor="middle">${20 + i}</text><text x="18" y="${225 - i * 52}" text-anchor="middle">${50 + i}</text>`;
    return s + `<circle cx="${61 + x * 52}" cy="${194 - y * 52}" r="9" fill="var(--tv-accent)"/>`;
  }

  TS.add({
    id: "survival",
    home(v) {
      const done = TS.done(), passed = LESSONS.filter((l) => done["s:" + l.id]).length;
      v.append(el("h2", "ts-h", "Field survival"), el("p", "tv-small ts-tally", `${passed} of ${LESSONS.length} skills passed`));
      const ul = el("ul", "ts-grid");
      LESSONS.forEach((l) => {
        const li = el("li"), a = el("a", "tv-card tv-card--pad tv-card--link", `<h3>${l.name}</h3><p>${l.blurb}</p>${done["s:" + l.id] ? "<b>✓ Passed</b>" : ""}`);
        a.href = "#survival/" + l.id; li.append(a); ul.append(li);
      });
      v.append(ul);
    },
    page(id) {
      const l = LESSONS.find((x) => x.id === id);
      return l && { title: l.name, kicker: "Field survival", render: (box) => {
        add(box, "<p style=\"margin:0\"><b>In a real emergency, call first:</b> 112, 999 or 911, depending on where you are. This is a short introduction, not a training course.</p>", "ts-warn");
        l.render(box, l);
      } };
    },
  });
})();
