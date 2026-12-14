/* TropCapitals — Countries and capitals quiz. Data stays in this browser (localStorage "tropcapitals.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropcapitals.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const DATA = `Europe: Albania|Tirana; Andorra|Andorra la Vella; Austria|Vienna; Belarus|Minsk; Belgium|Brussels; Bosnia and Herzegovina|Sarajevo; Bulgaria|Sofia; Croatia|Zagreb; Cyprus|Nicosia; Czechia|Prague; Denmark|Copenhagen; Estonia|Tallinn; Finland|Helsinki; France|Paris; Germany|Berlin; Greece|Athens; Hungary|Budapest; Iceland|Reykjavík; Ireland|Dublin; Italy|Rome; Latvia|Riga; Liechtenstein|Vaduz; Lithuania|Vilnius; Luxembourg|Luxembourg; Malta|Valletta; Moldova|Chișinău; Monaco|Monaco; Montenegro|Podgorica; Netherlands|Amsterdam; North Macedonia|Skopje; Norway|Oslo; Poland|Warsaw; Portugal|Lisbon; Romania|Bucharest; Russia|Moscow; San Marino|San Marino; Serbia|Belgrade; Slovakia|Bratislava; Slovenia|Ljubljana; Spain|Madrid; Sweden|Stockholm; Switzerland|Bern; Ukraine|Kyiv; United Kingdom|London
Asia: Afghanistan|Kabul; Armenia|Yerevan; Azerbaijan|Baku; Bahrain|Manama; Bangladesh|Dhaka; Bhutan|Thimphu; Brunei|Bandar Seri Begawan; Cambodia|Phnom Penh; China|Beijing; Georgia|Tbilisi; India|New Delhi; Indonesia|Jakarta; Iran|Tehran; Iraq|Baghdad; Israel|Jerusalem; Japan|Tokyo; Jordan|Amman; Kazakhstan|Astana; Kuwait|Kuwait City; Kyrgyzstan|Bishkek; Laos|Vientiane; Lebanon|Beirut; Malaysia|Kuala Lumpur; Maldives|Malé; Mongolia|Ulaanbaatar; Myanmar|Naypyidaw; Nepal|Kathmandu; North Korea|Pyongyang; Oman|Muscat; Pakistan|Islamabad; Philippines|Manila; Qatar|Doha; Saudi Arabia|Riyadh; Singapore|Singapore; South Korea|Seoul; Sri Lanka|Sri Jayawardenepura Kotte/Colombo; Syria|Damascus; Tajikistan|Dushanbe; Thailand|Bangkok; Timor-Leste|Dili; Turkey|Ankara; Turkmenistan|Ashgabat; United Arab Emirates|Abu Dhabi; Uzbekistan|Tashkent; Vietnam|Hanoi; Yemen|Sana'a
Africa: Algeria|Algiers; Angola|Luanda; Benin|Porto-Novo; Botswana|Gaborone; Burkina Faso|Ouagadougou; Burundi|Gitega; Cabo Verde|Praia; Cameroon|Yaoundé; Central African Republic|Bangui; Chad|N'Djamena; Comoros|Moroni; Congo (Republic)|Brazzaville; Congo (DR)|Kinshasa; Côte d'Ivoire|Yamoussoukro; Djibouti|Djibouti; Egypt|Cairo; Equatorial Guinea|Malabo; Eritrea|Asmara; Eswatini|Mbabane; Ethiopia|Addis Ababa; Gabon|Libreville; Gambia|Banjul; Ghana|Accra; Guinea|Conakry; Guinea-Bissau|Bissau; Kenya|Nairobi; Lesotho|Maseru; Liberia|Monrovia; Libya|Tripoli; Madagascar|Antananarivo; Malawi|Lilongwe; Mali|Bamako; Mauritania|Nouakchott; Mauritius|Port Louis; Morocco|Rabat; Mozambique|Maputo; Namibia|Windhoek; Niger|Niamey; Nigeria|Abuja; Rwanda|Kigali; São Tomé and Príncipe|São Tomé; Senegal|Dakar; Seychelles|Victoria; Sierra Leone|Freetown; Somalia|Mogadishu; South Africa|Pretoria/Cape Town/Bloemfontein; South Sudan|Juba; Sudan|Khartoum; Tanzania|Dodoma; Togo|Lomé; Tunisia|Tunis; Uganda|Kampala; Zambia|Lusaka; Zimbabwe|Harare
North America: Antigua and Barbuda|St. John's; Bahamas|Nassau; Barbados|Bridgetown; Belize|Belmopan; Canada|Ottawa; Costa Rica|San José; Cuba|Havana; Dominica|Roseau; Dominican Republic|Santo Domingo; El Salvador|San Salvador; Grenada|St. George's; Guatemala|Guatemala City; Haiti|Port-au-Prince; Honduras|Tegucigalpa; Jamaica|Kingston; Mexico|Mexico City; Nicaragua|Managua; Panama|Panama City; Saint Kitts and Nevis|Basseterre; Saint Lucia|Castries; Saint Vincent and the Grenadines|Kingstown; Trinidad and Tobago|Port of Spain; United States|Washington, D.C.
South America: Argentina|Buenos Aires; Bolivia|Sucre/La Paz; Brazil|Brasília; Chile|Santiago; Colombia|Bogotá; Ecuador|Quito; Guyana|Georgetown; Paraguay|Asunción; Peru|Lima; Suriname|Paramaribo; Uruguay|Montevideo; Venezuela|Caracas
Oceania: Australia|Canberra; Fiji|Suva; Kiribati|Tarawa; Marshall Islands|Majuro; Micronesia|Palikir; Nauru|Yaren; New Zealand|Wellington; Palau|Ngerulmud; Papua New Guinea|Port Moresby; Samoa|Apia; Solomon Islands|Honiara; Tonga|Nukuʻalofa; Tuvalu|Funafuti; Vanuatu|Port Vila`;
  const C = [];
  DATA.split("\n").forEach((line) => { const [cont, rest] = line.split(": "); rest.split("; ").forEach((x) => { const [n, c] = x.split("|"); C.push({ n, c: c.split("/"), cont }); }); });
  const CONTS = ["All", "Europe", "Asia", "Africa", "North America", "South America", "Oceania"];
  let state = TV.load(KEY, null) || {};
  state = { cont: "Europe", dir: "cap", how: "pick", st: {}, ...state };
  const save = () => TV.save(KEY, state);
  const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "").replace(/^the/, "");
  let cur = null, done = false, streak = 0;
  const pool = () => C.filter((x) => state.cont === "All" || x.cont === state.cont);
  const known = (x) => { const s = state.st[x.n]; return s && s.ok >= 2 && s.ok / s.n >= 0.75; };
  function next() {
    const p = pool();
    const w = (x) => { const s = state.st[x.n]; return !s ? 3 : known(x) ? 0.4 : 1 + ((s.n - s.ok) * 3) / s.n; };
    let r = Math.random() * p.reduce((a, x) => a + w(x), 0);
    let pick = p.find((x) => (r -= w(x)) <= 0) || p[0];
    if (cur && pick === cur && p.length > 1) pick = p[(p.indexOf(pick) + 1) % p.length];
    cur = pick; done = false;
    const capQ = state.dir === "cap";
    $("qlabel").textContent = capQ ? "What is the capital of" : "Which country has the capital";
    $("q").textContent = capQ ? cur.n : cur.c[0];
    $("fb").textContent = "";
    if (state.how === "type") { $("ans").hidden = false; $("opts").innerHTML = ""; $("ans").value = ""; $("ans").className = "tv-input ans"; $("ans").focus(); }
    else {
      $("ans").hidden = true;
      const same = C.filter((x) => x !== cur && x.cont === cur.cont).sort(() => Math.random() - 0.5).slice(0, 3);
      const opts = [cur, ...same].sort(() => Math.random() - 0.5);
      $("opts").innerHTML = opts.map((o) => `<button type="button" data-n="${esc(o.n)}">${esc(capQ ? o.c[0] : o.n)}</button>`).join("");
    }
    score();
  }
  function record(ok) {
    const s = state.st[cur.n] || { n: 0, ok: 0 };
    s.n++; if (ok) s.ok++; state.st[cur.n] = s; save();
    streak = ok ? streak + 1 : 0; done = true;
    const full = `${cur.n}: ${cur.c.join(" / ")}`;
    $("fb").innerHTML = ok ? `✓ ${esc(full)}` : `✗ ${esc(full)}`;
    score(); prog();
    if (ok) setTimeout(() => { if (done) next(); }, 900);
  }
  $("opts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-n]");
    if (!b || done) return;
    const ok = b.dataset.n === cur.n;
    $("opts").querySelectorAll("button").forEach((x) => { if (x.dataset.n === cur.n) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    record(ok);
  });
  $("ans").addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (done) return next();
    const v = fold($("ans").value);
    if (!v) return;
    const targets = state.dir === "cap" ? cur.c : [cur.n, cur.n.replace(/ \(.+\)/, "")];
    const ok = targets.some((t) => fold(t) === v || (v.length >= 5 && fold(t).length >= 5 && lev(fold(t), v) <= 1));
    $("ans").classList.add(ok ? "right" : "wrong");
    record(ok);
  });
  function lev(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
  $("skip").addEventListener("click", () => { if (!done) record(false); });
  $("next").addEventListener("click", next);
  function score() { const p = pool(); $("score").textContent = `streak ${streak} · ${p.filter(known).length} of ${p.length} known in ${state.cont === "All" ? "the world" : state.cont}`; }
  function prog() {
    $("prog").innerHTML = CONTS.slice(1).map((c) => { const p = C.filter((x) => x.cont === c), k = p.filter(known).length; return `<div>${c}<b style="float:right">${k}/${p.length}</b><div class="tv-progress" style="--p:${(k / p.length) * 100}%"><i></i></div></div>`; }).join("");
  }
  function table() {
    const q = fold($("search").value);
    $("tbody").innerHTML = C.filter((x) => !q || fold(x.n + x.c.join("")).includes(q)).sort((a, b) => a.n.localeCompare(b.n)).map((x) => `<tr class="${known(x) ? "known" : ""}"><td>${esc(x.n)}</td><td>${esc(x.c.join(" / "))}</td><td>${x.cont}</td></tr>`).join("");
  }
  $("search").addEventListener("input", table);
  $("cont").innerHTML = CONTS.map((c) => `<button type="button" data-v="${c}">${c}</button>`).join("");
  const segs = () => { [["cont", state.cont], ["dir", state.dir], ["how", state.how]].forEach(([id, v]) => $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v))); };
  ["cont", "dir", "how"].forEach((id) => $(id).addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; state[id] = b.dataset.v; save(); segs(); next(); }));
  $("toCards").addEventListener("click", () => {
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    const lib = "tropcapitals-" + state.cont;
    if (tc.decks.some((d) => d.lib === lib)) return TV.toast("That deck is already in TropCards");
    const p = pool();
    tc.decks.push({ id: uid(), name: `Capitals: ${state.cont === "All" ? "the world" : state.cont}`, icon: "🏛", lang: "", dir: "fb", newPerDay: 15, lib, cards: p.map((x) => ({ id: uid(), f: x.n, r: "", b: x.c.join(" / "), s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc); TV.toast(`Added ${p.length} cards to TropCards`);
  });
  window.TropCapitals = { C };
  segs(); prog(); table(); next();
})();
