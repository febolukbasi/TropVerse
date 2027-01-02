/* TropGames: type race and the map quizzes. Both send friend battles through assets/battle.js:
   the link carries your score and what you played, so your friend gets exactly the same. */
(() => {
  "use strict";
  const TG = window.TG, { TV, esc, state, save, rnd, shuffle, rng, sound, mmss } = TG, W = window.TG_WORDS;
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const after = (t, s, x) => { const vs = TG.B.finish(t, s); return vs || (s > 0 ? TG.B.offer({ t, s, x }) : ""); };

  /* ---- type race: you against a ghost car ---- */
  const tidy = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ");
  TG.add({
    id: "race", name: "Type Race", group: "Race and explore", n: 1, duo: true, wide: true, blurb: "Race your own ghost, or a friend's",
    icon: '<path d="M5 21V4"/><path d="M5 5h13l-2.5 4L18 13H5"/>',
    score: () => (state.bests.race ? state.bests.race + " wpm" : ""),
    battle: { describe: (t) => (t === "race" ? { name: "Type race", unit: "wpm" } : null), valid: (t, x) => Number.isInteger(x) && x >= 0 && x < W.race.length },
    open(host, api) {
      const b = api.battle && !api.battle.again ? api.battle : null;
      let id = b ? b.x : rnd(W.race.length), stop = () => {};
      api.onLeave(() => stop());
      const ready = () => {
        stop();
        const text = W.race[id], mine = state.bests.race, ghost = b ? { name: b.n, wpm: Math.max(5, b.s) } : { name: mine ? "Your best" : "The ghost", wpm: mine || 30 };
        const car = (n, k) => `<div class="lane"><span>${esc(n)}</span><div class="road"><i class="${k}"></i></div></div>`;
        host.innerHTML = `<p class="g-how">Type the text exactly. ${esc(ghost.name)} drives at ${ghost.wpm} words a minute.</p><div class="lanes">${car("You", "me")}${car(ghost.name, "gh")}</div><p class="rtext" aria-live="off"></p><textarea class="tv-input rin" rows="3" aria-label="Type the text here" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Tap Start, then type here" readonly></textarea><div id="rres"></div><div class="tv-row mid"><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Start</button>${b ? "" : '<button class="tv-btn" type="button" data-new>Another text</button>'}</div>`;
        const p = host.querySelector(".rtext"), inp = host.querySelector(".rin"), go = host.querySelector("[data-go]"), me = host.querySelector(".me"), gh = host.querySelector(".gh");
        let t0 = 0, over = false, live = false;
        const good = () => { const v = tidy(inp.value); let i = 0; while (i < v.length && v[i] === text[i]) i++; return [i, v.length]; };
        const paint = () => { const [i, n] = good(); p.innerHTML = `<span class="ok">${esc(text.slice(0, i))}</span><span class="bad">${esc(text.slice(i, n))}</span><span class="cur">${esc(text.slice(Math.max(i, n), Math.max(i, n) + 1))}</span>${esc(text.slice(Math.max(i, n) + 1))}`; me.style.left = `calc(${i / text.length} * (100% - 22px))`; };
        paint();
        ["paste", "drop"].forEach((e) => inp.addEventListener(e, (x) => x.preventDefault()));
        inp.addEventListener("input", () => {
          if (!live || over) { inp.value = ""; return; } sound("tick"); paint();
          const [i] = good(); if (i < text.length) return;
          over = true; stop(); inp.readOnly = true; inp.blur();
          const secs = (performance.now() - t0) / 1000, wpm = Math.max(1, Math.round(text.length / 5 / (secs / 60))), won = wpm >= ghost.wpm;
          const best = TG.record("race", "Finished a type race", wpm, { detail: wpm + " wpm" }); sound(won ? "win" : "ok");
          host.querySelector("#rres").innerHTML = `<div class="stage"><h2>${won ? `You beat ${esc(ghost.name)}!` : `${esc(ghost.name)} got there first`}</h2><div class="word">${wpm} wpm</div><p>${mmss(secs)}${best ? ". A new best!" : ""}</p><div class="tv-row mid">${after("race", wpm, id)}</div></div>`;
          host.querySelector("#rres").scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
        go.addEventListener("click", () => {
          go.hidden = true; const n = host.querySelector("[data-new]"); if (n) n.hidden = true;
          inp.readOnly = false; inp.focus(); let k = 3; inp.placeholder = "Ready… 3";
          const count = setInterval(() => {
            if (--k) { inp.placeholder = "Ready… " + k; sound("tick"); return; }
            clearInterval(count); inp.value = ""; inp.placeholder = "Go!"; sound("go"); live = true; t0 = performance.now();
            const move = setInterval(() => { gh.style.left = `calc(${Math.min(1, (((performance.now() - t0) / 60000) * ghost.wpm * 5) / text.length)} * (100% - 22px))`; }, 100);
            stop = () => clearInterval(move);
          }, 800);
          stop = () => clearInterval(count);
        });
        on(host, "[data-new]", () => { id = (id + 1 + rnd(W.race.length - 1)) % W.race.length; ready(); });
      };
      ready();
    }
  });

  /* ---- map quizzes ---- */
  const AREAS = { world: ["World", null, null], eu: ["Europe", ["Europe"], [[36, -12], [68, 42]]], af: ["Africa", ["Africa"], [[37, -18], [-35, 50]]], as: ["Asia", ["Asia"], [[55, 30], [-9, 140]]], am: ["Americas", ["North America", "South America"], [[65, -125], [-55, -36]]], oc: ["Oceania", ["Oceania"], [[2, 112], [-46, 178]]] };
  /* the keys are what saved bests and friend links use: never rename one */
  const KINDS = { map: ["Find the country", "Tap it on the map"], flag: ["Find the flag", "Pick its flag out of four"], capital: ["Name the capital", "Pick it out of four"], outline: ["Country outline", "Name it from its shape"], where: ["On the map", "Name the marked country"], whatflag: ["Name the flag", "Name the country from its flag"], facts: ["Country facts", "Borders, size, people, money and language"], mix: ["Mixed", "A bit of everything"] };
  const ROUNDS = 10, LIMIT = 15, TYPED_LIMIT = 25, X = /^([a-z]+):([a-z0-9]{4,8})$/;
  const okX = (x) => typeof x === "string" && X.test(x) && Object.hasOwn(AREAS, x.split(":")[0]);
  const NAMED = ["outline", "where", "whatflag"]; /* "what country is this?": these can be typed */
  /* money: world-countries, checked against Wikipedia; countries with several currencies are not asked */
  const CUR = pairs("AFG:AFN AGO:AOA ALB:ALL AND:EUR ARE:AED ARG:ARS ARM:AMD ATG:XCD AUS:AUD AUT:EUR AZE:AZN BDI:BIF BEL:EUR BEN:XOF BFA:XOF BGD:BDT BGR:EUR BHR:BHD BIH:BAM BLR:BYN BLZ:BZD BOL:BOB BRA:BRL BRB:BBD BWA:BWP CAF:XAF CAN:CAD CHE:CHF CHL:CLP CHN:CNY CIV:XOF CMR:XAF COD:CDF COG:XAF COL:COP COM:KMF CPV:CVE CRI:CRC CUB:CUP CYP:EUR CZE:CZK DEU:EUR DJI:DJF DMA:XCD DNK:DKK DOM:DOP DZA:DZD ECU:USD EGY:EGP ERI:ERN ESP:EUR EST:EUR ETH:ETB FIN:EUR FJI:FJD FRA:EUR FSM:USD GAB:XAF GBR:GBP GEO:GEL GHA:GHS GIN:GNF GMB:GMD GNB:XOF GNQ:XAF GRC:EUR GRD:XCD GTM:GTQ GUY:GYD HND:HNL HRV:EUR HTI:HTG HUN:HUF IDN:IDR IND:INR IRL:EUR IRN:IRR IRQ:IQD ISL:ISK ISR:ILS ITA:EUR JAM:JMD JOR:JOD JPN:JPY KAZ:KZT KEN:KES KGZ:KGS KNA:XCD KOR:KRW KWT:KWD LAO:LAK LBN:LBP LBR:LRD LBY:LYD LCA:XCD LIE:CHF LKA:LKR LTU:EUR LUX:EUR LVA:EUR MAR:MAD MCO:EUR MDA:MDL MDG:MGA MDV:MVR MEX:MXN MHL:USD MKD:MKD MLI:XOF MLT:EUR MMR:MMK MNE:EUR MNG:MNT MOZ:MZN MRT:MRU MUS:MUR MWI:MWK MYS:MYR NER:XOF NGA:NGN NIC:NIO NLD:EUR NOR:NOK NPL:NPR NRU:AUD NZL:NZD OMN:OMR PAK:PKR PER:PEN PHL:PHP PLW:USD PNG:PGK POL:PLN PRK:KPW PRT:EUR PRY:PYG QAT:QAR ROU:RON RUS:RUB RWA:RWF SAU:SAR SDN:SDG SEN:XOF SGP:SGD SLB:SBD SLE:SLE SLV:USD SMR:EUR SOM:SOS SRB:RSD SSD:SSP STP:STN SUR:SRD SVK:EUR SVN:EUR SWE:SEK SYC:SCR SYR:SYP TCD:XAF TGO:XOF THA:THB TJK:TJS TKM:TMT TLS:USD TON:TOP TTO:TTD TUN:TND TUR:TRY TZA:TZS UGA:UGX UKR:UAH URY:UYU USA:USD UZB:UZS VAT:EUR VCT:XCD VEN:VES VNM:VND VUT:VUV WSM:WST YEM:YER ZAF:ZAR ZMB:ZMW");
  /* main languages, and others common enough that they must never be a "wrong" answer */
  const LANG = pairs("AFG:ps,fa ALB:sq DZA:ar AND:ca AGO:pt ATG:en ARG:es ARM:hy AUS:en AUT:de AZE:az BHS:en BHR:ar BGD:bn BRB:en BLR:ru,be BEL:nl,fr,de BLZ:en,es BEN:fr BTN:dz BOL:es,qu,ay BIH:bs,hr,sr BWA:en,tn BRA:pt BRN:ms BGR:bg BDI:rn,fr CPV:pt KHM:km CMR:fr,en CAN:en,fr CAF:fr,sg TCD:fr,ar CHL:es CHN:zh COL:es COM:ar,fr COG:fr,ln COD:fr,ln,sw CRI:es CIV:fr HRV:hr CUB:es CYP:el,tr CZE:cs DNK:da DJI:fr,ar DMA:en DOM:es ECU:es EGY:ar SLV:es GNQ:es,fr,pt ERI:ti,ar EST:et SWZ:en,ss ETH:am,om FJI:en,fj,hi FIN:fi,sv FRA:fr GAB:fr GMB:en GEO:ka DEU:de GHA:en GRC:el GRD:en GTM:es GIN:fr GNB:pt GUY:en HTI:ht,fr HND:es HUN:hu ISL:is IND:hi,en IDN:id IRN:fa IRQ:ar,ku IRL:en,ga ISR:he,ar ITA:it JAM:en JPN:ja JOR:ar KAZ:kk,ru KEN:sw,en KIR:en PRK:ko KOR:ko KWT:ar KGZ:ky,ru LAO:lo LVA:lv LBN:ar LSO:st,en LBR:en LBY:ar LIE:de LTU:lt LUX:lb,fr,de MDG:mg,fr MWI:en,ny MYS:ms MDV:dv MLT:mt,en MHL:en MRT:ar MUS:en,fr MEX:es FSM:en MDA:ro MCO:fr MNG:mn MNE:sr MAR:ar MOZ:pt MMR:my NAM:en,af NRU:en NPL:ne NLD:nl NZL:en,mi NIC:es NGA:en MKD:mk NOR:no OMN:ar PAK:ur,en PLW:en PAN:es PNG:en PRY:es,gn PER:es,qu PHL:fil,en POL:pl PRT:pt QAT:ar ROU:ro RUS:ru RWA:rw,en,fr KNA:en LCA:en VCT:en WSM:sm,en SMR:it STP:pt SAU:ar SEN:fr SRB:sr SYC:fr,en SLE:en SGP:en,zh,ms,ta SVK:sk SVN:sl SLB:en SOM:so,ar ZAF:en,zu,xh,af SSD:en ESP:es LKA:si,ta SDN:ar,en SUR:nl SWE:sv CHE:de,fr,it SYR:ar TJK:tg TZA:sw,en THA:th TLS:pt TGO:fr TON:to,en TTO:en TUN:ar TUR:tr TKM:tk TUV:en UGA:en,sw UKR:uk ARE:ar GBR:en USA:en URY:es UZB:uz VUT:bi,en,fr VAT:it VEN:es VNM:vi YEM:ar ZMB:en ZWE:en,sn PSE:ar");
  const ALSO = pairs("MUS:hi SUR:hi,id TTO:hi GUY:hi MYS:zh,ta USA:es ARE:hi,fa QAT:hi BRN:zh PHL:es TLS:id DZA:fr MAR:fr,es TUN:fr LBN:fr ISR:ru PRY:pt URY:pt BFA:fr MLI:fr NER:fr AND:es,fr,pt EST:ru LVA:ru LTU:ru UKR:ru MDA:ru UZB:ru TJK:ru TKM:ru");
  const OTHERS = "es pt fr ar de ru sw th vi ja ko el tr pl it nl sv hu zh hi bn fa he id ms uk ro cs fi da am so km ne".split(" ");
  function pairs(t) { return Object.fromEntries(t.split(" ").map((p) => { const [k, v] = p.split(":"); return [k, v.split(",")]; })); }
  /* two lands on more than one continent, so "which continent?" has no single answer */
  const SPLIT = "RUS TUR KAZ AZE GEO ARM CYP EGY IDN TTO PAN TLS PNG".split(" ");
  const CONT = { af: "Africa", as: "Asia", eu: "Europe", na: "North America", sa: "South America", oc: "Oceania" };
  /* neighbours through territories far from home, which the border list leaves out */
  const FAR = { FRA: ["BRA", "SUR", "NLD"], BRA: ["FRA"], SUR: ["FRA"], NLD: ["FRA"], GBR: ["ESP", "CYP"], ESP: ["GBR"], CYP: ["GBR"], CAN: ["DNK"], DNK: ["CAN"] };
  /* flags nobody can tell apart at a glance */
  const TWINS = [["IDN", "MCO"], ["TCD", "ROU"]], twin = (a, b) => a === b || TWINS.some((t) => t.includes(a) && t.includes(b));
  let TD = null, MM = null, L = 0, byC = {};
  const load = async () => {
    for (const f of ["daily/geo.js", "daily/kit.js", "flags.js", "mapmaster-data.js"]) await TG.need(f);
    TD = window.TD; MM = window.TG_MAP; L = Math.max(0, MM.langs.indexOf(window.TropLang || "en")); MM.countries.forEach((c) => (byC[c.c] = c));
  };
  const nameOf = (c) => byC[c.c].n[L][0];
  const intl = (type, code) => { const s = new Intl.DisplayNames([window.TropLang || "en"], { type }).of(code); return s.charAt(0).toUpperCase() + s.slice(1); };

  /* the country's own shape: its biggest piece and whatever lies near it (no far-off territories) */
  function outline(code) {
    const W = MM.w, rings = (byC[code].d.match(/M[^Z]+Z/g) || []).map((d) => { const p = d.slice(1, -1).split("L").map((q) => q.split(" ").map(Number)), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return { p, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; });
    const size = (r) => (r.x1 - r.x0) * (r.y1 - r.y0), big = rings.sort((a, b) => size(b) - size(a))[0];
    if (!big || byC[code].dot) return null;
    const reach = Math.max(big.x1 - big.x0, big.y1 - big.y0); if (reach < 9) return null; /* too small to read */
    let d = "", x0 = big.x0, x1 = big.x1, y0 = big.y0, y1 = big.y1;
    for (const r of rings) {
      const move = W * Math.round((big.x0 - r.x0) / W), gap = Math.hypot(Math.max(0, r.x0 + move - big.x1, big.x0 - r.x1 - move), Math.max(0, r.y0 - big.y1, big.y0 - r.y1));
      if (gap > reach * 0.6) continue;
      d += "M" + r.p.map(([x, y]) => (x + move).toFixed(1) + " " + y).join("L") + "Z";
      x0 = Math.min(x0, r.x0 + move); x1 = Math.max(x1, r.x1 + move); y0 = Math.min(y0, r.y0); y1 = Math.max(y1, r.y1);
    }
    const pad = Math.max(x1 - x0, y1 - y0) * 0.04;
    return `<svg class="qshape" role="img" aria-label="Country outline" viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}"><path d="${d}"/></svg>`;
  }

  const flag = (c, cls = "") => `<img class="${cls}" alt="" src="data:image/svg+xml,${encodeURIComponent(window.TG_FLAGS[c.c])}">`;
  const keep = (s) => `<span translate="no">${esc(s)}</span>`;

  /* one question: { kind, c, head, opts: [{ h, ok, label }], answer (html), typed, mark } */
  function fact(c, pool, world, r) {
    const pick = (list, n) => shuffle(list, r).slice(0, n);
    const make = (title, subject, right, wrong, h) => wrong.length < 3 ? null : ({ kind: "facts", c, head: `<h2 class="qq"><span>${title}</span>${subject ? ` <b translate="no">${esc(subject)}</b>` : ""}</h2>`, opts: shuffle([right, ...pick(wrong, 3)], r).map((x) => ({ h: h(x), ok: x === right })), answer: h(right) });
    const country = (x) => keep(nameOf(x)), near = (x) => [...x.b, ...(FAR[x.c] || [])];
    const types = {
      borders: () => {
        const ns = c.b.filter((k) => byC[k]); if (!ns.length) return null;
        const shown = pick(ns, 3).map((k) => TD.BY[k]);
        /* a wrong answer borders none of the ones shown */
        return make("Which country borders all of these?", shown.map(nameOf).join(", "), c, pool.filter((o) => o !== c && !shown.some((s) => s === o || near(s).includes(o.c) || near(o).includes(s.c))), country);
      },
      big: (key, title) => { const four = pick(pool, 4).sort((a, b) => b[key] - a[key]); return four.length === 4 && four[0][key] > four[1][key] * 1.4 ? make(title, "", four[0], four.slice(1), country) : null; },
      area: () => types.big("s", "Which of these is the biggest?"),
      people: () => types.big("p", "Which of these has the most people?"),
      continent: () => SPLIT.includes(c.c) ? null : make("Which continent is this in?", nameOf(c), byC[c.c].a, Object.keys(CONT).filter((k) => k !== byC[c.c].a), (k) => CONT[k]),
      money: () => {
        const own = (CUR[c.c] || [])[0]; if (!own) return null;
        const wrong = [...new Set(world.map((o) => (CUR[o.c] || [])[0]))].filter((k) => k && k !== own && k !== "USD"); /* dollars are taken in many places */
        return make("Which money is used here?", nameOf(c), own, wrong, (k) => keep(intl("currency", k)));
      },
      language: () => {
        if (!LANG[c.c]) return null;
        const heard = [c.c, ...near(c)].flatMap((k) => [...(LANG[k] || []), ...(ALSO[k] || [])]);
        return make("Which language is widely spoken here?", nameOf(c), pick(LANG[c.c], 1)[0], OTHERS.filter((k) => !heard.includes(k)), (k) => keep(intl("language", k)));
      }
    };
    for (const t of shuffle(["borders", "area", "people", "continent", "money", "language"], r)) { const q = types[t](); if (q) return q; }
    return null;
  }

  function ask(kind, c, pool, world, r) {
    if (kind === "facts") return fact(c, pool, world, r);
    if (kind === "map") return c.s > (pool.every((o) => o.r === "Oceania") ? 400 : 5000) ? { kind, c, head: `<h2 class="qq">Where is ${esc(c.n)}?</h2>`, opts: [], answer: "" } : null;
    const others = shuffle(pool.filter((o) => o.c !== c.c && o.k !== c.k && !(kind === "whatflag" && twin(o.c, c.c))), r).slice(0, 3);
    const opts = (h, label) => shuffle([c, ...others], r).map((x) => ({ h: h(x), ok: x === c, label, of: x }));
    if (kind === "flag") return { kind, c, head: `<h2 class="qq">Which flag is ${esc(c.n)}?</h2>`, opts: opts((x) => flag(x), "Flag"), answer: "" };
    if (kind === "capital") return { kind, c, head: `<h2 class="qq">${flag(c)} Capital of ${esc(c.n)}?</h2>`, opts: opts((x) => esc(x.k)), answer: esc(c.k) };
    if (!byC[c.c]) return null;
    const shape = kind === "outline" ? outline(c.c) : "";
    if (shape === null || (kind === "where" && c.s <= (c.r === "Oceania" ? 400 : 5000))) return null;
    return { kind, c, head: `<h2 class="qq">What country is this?</h2>${kind === "whatflag" ? flag(c, "qflag") : shape}`, opts: opts((x) => keep(nameOf(x))), answer: keep(nameOf(c)), typed: true, mark: kind === "where" };
  }

  const questions = (kind, area, seed) => {
    const r = rng(kind + area + seed), regions = AREAS[area][1];
    const world = TD.C.filter((c) => byC[c.c]), pool = (kind === "facts" || kind === "mix" || NAMED.includes(kind) ? world : TD.C).filter((c) => !regions || regions.includes(c.r));
    const kinds = kind === "mix" ? shuffle(Object.keys(KINDS).filter((k) => k !== "mix"), r) : [kind];
    const out = [];
    for (const c of shuffle(pool, r)) {
      const q = ask(kinds[out.length % kinds.length], c, pool, world, r); if (q) out.push(q);
      if (out.length === ROUNDS) break;
    }
    return out;
  };
  const inside = (ring, x, y) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit; } return hit; };
  const countryAt = (la, lo) => window.TD_GEO.countries.find((c) => (window.TD_GEO.shapes[c.c] || []).some((packed) => { const ring = TD.unpack(packed); return inside(ring, lo, la) || inside(ring, lo + 360, la) || inside(ring, lo - 360, la); }));

  TG.add({
    id: "maps", name: "Map Quiz", group: "Geography", n: 1, duo: true, wide: true, blurb: "Outlines, flags, capitals and facts against the clock",
    icon: '<path d="M9 4L3 6.5v13.500L9 17.500l6 2.500 6-2.500V4L15 6.500 9 4z"/><path d="M9 4v13.500"/><path d="M15 6.500V20"/>',
    score: () => { const v = Math.max(0, ...Object.keys(KINDS).map((k) => state.bests["maps-" + k] || 0)); return v ? v + " pts" : ""; },
    battle: { describe: (t) => (Object.hasOwn(KINDS, t) ? { name: KINDS[t][0], unit: "points" } : null), valid: (t, x) => okX(x) },
    async open(host, api) {
      host.innerHTML = `<p class="tv-small">Loading the map…</p>`;
      try { await load(); } catch (e) { host.innerHTML = `<p class="g-how">The map couldn't load. Check your connection, then open this game again.</p>`; return; }
      if (!host.isConnected) return;
      let stop = () => {}, map = null; const end = () => { stop(); if (map) map.stop(); stop = () => {}; map = null; }; api.onLeave(end);
      const o = (state.opt.maps = state.opt.maps || {}); o.kind = Object.hasOwn(KINDS, o.kind) ? o.kind : "map"; o.area = Object.hasOwn(AREAS, o.area) ? o.area : "world"; o.input = o.input === "type" ? "type" : "pick";
      const menu = () => {
        end();
        host.innerHTML = `<p class="g-how">Ten questions against the clock. Faster answers score more.</p><section class="tv-card tv-card--pad"><div class="opts kinds">${Object.entries(KINDS).map(([k, [n, d]]) => `<button type="button" class="opt ${o.kind === k ? "sel" : ""}" data-kind="${k}" aria-pressed="${o.kind === k}">${n}<small>${d}${state.bests["maps-" + k] ? " · best " + state.bests["maps-" + k] : ""}</small></button>`).join("")}</div><div class="mix" style="margin-top:14px">${Object.entries(AREAS).map(([k, [n]]) => `<button type="button" class="tv-chip" data-area="${k}" aria-pressed="${o.area === k}">${n}</button>`).join("")}</div>${NAMED.includes(o.kind) || o.kind === "mix" ? `<div class="mix" style="margin-top:10px">${[["pick", "Pick from four"], ["type", "Type it"]].map(([k, n]) => `<button type="button" class="tv-chip" data-input="${k}" aria-pressed="${o.input === k}">${n}</button>`).join("")}</div>` : ""}</section><button class="tv-btn tv-btn--primary tv-btn--lg wide" type="button" data-go>Start</button>`;
        on(host, "[data-kind]", (x) => { o.kind = x.dataset.kind; save(); menu(); }); on(host, "[data-area]", (x) => { o.area = x.dataset.area; save(); menu(); }); on(host, "[data-input]", (x) => { o.input = x.dataset.input; save(); menu(); });
        on(host, "[data-go]", () => quiz(o.kind, o.area, Math.random().toString(36).slice(2, 8).padEnd(6, "0")));
      };
      const quiz = (kind, area, seed) => {
        end(); const qs = questions(kind, area, seed); let i = 0, score = 0, right = 0;
        host.innerHTML = `<div class="qhead"><span id="qn"></span><b id="qs"></b></div><div id="qq"></div><div class="tv-progress" style="--p:100%"><i></i></div><div id="qm"></div><div id="qa"></div>`;
        const $ = (s) => host.querySelector(s), css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), good = () => css("--tv-ok"), bad = () => css("--tv-danger");
        let paint = {}, answer = () => {};
        const needMap = () => {
          $("#qm").hidden = false;
          if (!map) map = TD.worldMap($("#qm"), { label: "World map", fill: (c) => paint[c] || "", tap: (la, lo) => answer(la, lo) });
        };
        const home = () => (area === "world" ? map.zoom(0.001) : map.fit(AREAS[area][2]));
        const next = () => {
          if (i >= qs.length) return done();
          window.scrollTo(0, 0); const q = qs[i], { c, opts } = q, tap = q.kind === "map", typing = q.typed && o.input === "type", limit = typing ? TYPED_LIMIT : LIMIT; paint = {};
          $("#qn").textContent = `${i + 1} of ${qs.length}`; $("#qs").textContent = score + " points";
          $("#qq").innerHTML = q.head;
          if (tap || q.mark) { needMap(); if (tap) home(); else { paint[c.c] = css("--tv-warn") || "#e8a33d"; map.redraw(); map.fit([c.ll], Math.max(30, Math.sqrt(c.s) / 20)); } } else $("#qm").hidden = true;
          $("#qa").innerHTML = tap ? "" : typing ? `<form class="qtype" autocomplete="off"><input class="tv-input" aria-label="Your answer" placeholder="Type your answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button class="tv-btn tv-btn--primary" type="submit">Check</button><p class="mm-say" aria-live="polite"></p></form>` : `<div class="opts ${q.kind === "flag" ? "flags" : ""}">${opts.map((x, k) => `<button type="button" class="opt" data-o="${k}" ${x.label ? `aria-label="${x.label} ${k + 1}"` : ""}>${x.h}</button>`).join("")}</div>`;
          const t0 = Date.now(); let over = false;
          const settle = (ok, note) => {
            over = true; stop(); const secs = (Date.now() - t0) / 1000; if (ok) { right++; score += 100 + Math.round(100 * Math.max(0, 1 - secs / limit)); } sound(ok ? "ok" : "no"); $("#qs").textContent = score + " points";
            if (tap) { paint[c.c] = good(); map.redraw(); if (!ok) map.fit([c.ll], 50); }
            else host.querySelectorAll("[data-o]").forEach((x) => { x.disabled = true; if (opts[+x.dataset.o].ok) x.classList.add("yes"); });
            host.querySelectorAll(".qtype input, .qtype button").forEach((x) => (x.disabled = true));
            const n = document.createElement("div"); n.className = "after"; n.innerHTML = `<p><b>${note}</b></p><button class="tv-btn tv-btn--primary" type="button">${i + 1 < qs.length ? "Next" : "See your score"}</button>`; $("#qa").appendChild(n); n.querySelector("button").addEventListener("click", () => { i++; next(); });
          };
          const theAnswer = (lead) => (q.answer ? `<span>${lead}</span> ${q.answer}` : lead);
          answer = (la, lo) => {
            if (over || !tap) return; const [x, y] = map.at(la, lo), [cx, cy] = map.at(...c.ll), hit = countryAt(la, lo);
            if ((hit && hit.c === c.c) || Math.hypot(x - cx, y - cy) < 14) return settle(true, "Yes, that's " + esc(c.n));
            if (!hit) return; // the sea is not an answer
            paint[hit.c] = bad(); settle(false, `That's ${esc(hit.n)}`);
          };
          on($("#qa"), "[data-o]", (x) => {
            if (over) return; const picked = opts[+x.dataset.o]; if (!picked.ok) x.classList.add("no");
            settle(picked.ok, picked.ok ? "Correct!" : q.kind === "flag" ? `That's the flag of ${esc(picked.of.n)}` : theAnswer("The answer is"));
          });
          const form = $(".qtype");
          if (form) {
            const inp = form.querySelector("input"), list = MM.countries.map((m) => ({ c: m.c, keys: [...new Set([...m.n[L], ...m.n[0]])].flatMap(TG.spell.keys) }));
            form.addEventListener("submit", (e) => {
              e.preventDefault(); if (over || !inp.value.trim()) return;
              if (TG.spell.find(inp.value, list).some((g) => (q.kind === "whatflag" ? twin(g.c, c.c) : g.c === c.c))) return settle(true, "Correct!");
              sound("no"); inp.select(); form.querySelector(".mm-say").textContent = "Not quite. Try again.";
            });
            inp.focus({ preventScroll: true });
          }
          const tick = setInterval(() => { const s = limit - (Date.now() - t0) / 1000; const bar = $(".tv-progress"); if (bar) bar.style.setProperty("--p", Math.max(0, (s / limit) * 100) + "%"); if (s <= 0 && !over) settle(false, q.answer ? theAnswer("Time's up. The answer is") : "Time's up"); }, 200);
          stop = () => clearInterval(tick);
        };
        const done = () => {
          end(); const best = TG.record("maps", KINDS[kind][0], score, { key: "maps-" + kind, detail: `${right}/${qs.length} · ${AREAS[area][0]}` }); sound("win");
          host.innerHTML = `<div class="stage"><p class="k">${KINDS[kind][0]} · ${AREAS[area][0]}</p><div class="word">${score} points</div><p>${right} of ${qs.length} right${best ? ". A new best!" : ""}</p><div class="tv-row mid">${after(kind, score, area + ":" + seed)}<button class="tv-btn" type="button" data-menu>Play again</button></div></div>`;
          on(host, "[data-menu]", menu);
        };
        next();
      };
      const b = api.battle;
      if (b && !b.again) { const [area, seed] = b.x.split(":"); quiz(b.t, area, seed); }
      else { if (b) o.kind = b.t; menu(); }
    }
  });
})();
