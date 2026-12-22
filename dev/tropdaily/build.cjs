/* Builds TropDaily/geo.js (countries, borders, shapes, road clues) and TropDaily/words.js.
   Only needed when the source data changes:

     mkdir /tmp/td && cd /tmp/td && npm init -y
     npm i world-countries world-atlas topojson-client topojson-simplify wordlist-english an-array-of-english-words
     curl -L https://raw.githubusercontent.com/datasets/population/main/data/population.csv -o pop.csv
     node <repo>/dev/tropdaily/build.cjs /tmp/td

   Sources: world-countries (ODbL), Natural Earth via world-atlas (public domain), World Bank population
   (CC BY 4.0), SCOWL word lists, and the road clues in TropMeta/geo.js. */
const fs = require("fs"), path = require("path");
const dir = path.resolve(process.argv[2]), root = path.resolve(__dirname, "../..");
const need = (m) => require(require.resolve(m, { paths: [dir] }));
const world = need("world-countries"), topo = need("world-atlas/countries-50m.json"), { feature } = need("topojson-client");
const { presimplify, simplify, quantile } = need("topojson-simplify");

/* ---- countries: the 193 UN members plus Vatican City, Palestine, Kosovo and Taiwan ---- */
const extra = ["VAT", "PSE", "UNK", "TWN"];
const RENAME = { TUR: "Turkey", CPV: "Cape Verde", COG: "Republic of the Congo", COD: "DR Congo" };
const CAPITAL = { GNQ: "Ciudad de la Paz", LKA: "Sri Jayawardenepura Kotte", SWZ: "Mbabane", MNG: "Ulaanbaatar", USA: "Washington, D.C.", SMR: "San Marino", BRA: "Brasília", ISL: "Reykjavík" }; // GNQ moved its capital in January 2026
const ALIAS = {
  USA: "usa,us,america,united states of america", GBR: "uk,great britain,britain,england", ARE: "uae,emirates", TUR: "türkiye", CZE: "czech republic", CIV: "cote d'ivoire,côte d'ivoire",
  COD: "drc,democratic republic of the congo,congo kinshasa,congo-kinshasa", COG: "congo,congo brazzaville,congo-brazzaville", CPV: "cabo verde", SWZ: "swaziland", MMR: "burma", TLS: "east timor", MKD: "macedonia",
  VAT: "vatican,holy see", KOR: "korea,republic of korea", PRK: "dprk", NLD: "holland,the netherlands", CAF: "car", BIH: "bosnia", STP: "sao tome and principe,sao tome", KNA: "st kitts and nevis,saint kitts",
  LCA: "st lucia", VCT: "st vincent and the grenadines,saint vincent", TTO: "trinidad", ATG: "antigua", PNG: "papua", SLB: "solomons", MHL: "marshalls", FSM: "federated states of micronesia", BHS: "the bahamas",
  GMB: "the gambia", PHL: "the philippines", MDV: "the maldives", COM: "the comoros", PSE: "state of palestine", IRL: "republic of ireland", LKA: "ceylon", SAU: "saudi", DOM: "dominican rep", BLR: "belorussia", GNB: "guinea bissau", RUS: "russian federation", CHN: "prc"
};
const pop = {};
fs.readFileSync(path.join(dir, "pop.csv"), "utf8").split("\n").forEach((l) => { const m = l.match(/,([A-Z]{3}),(\d{4}),([\d.]+)\s*$/); if (m) pop[m[1]] = [+m[3], +m[2]]; });
pop.UNK = pop.XKX; pop.VAT = [900, 2024]; pop.TWN = [23300000, 2025];
const list = world.filter((c) => c.unMember || extra.includes(c.cca3)).sort((a, b) => (a.cca3 < b.cca3 ? -1 : 1));
const codes = new Set(list.map((c) => c.cca3));
const CONT = (c) => (c.region === "Americas" ? (c.subregion === "South America" ? "South America" : "North America") : c.region);
const countries = list.map((c) => {
  if (!pop[c.cca3]) throw new Error("no population for " + c.cca3);
  return { c: c.cca3, n: RENAME[c.cca3] || c.name.common, f: c.cca2.toLowerCase(), a: ALIAS[c.cca3] || "", k: CAPITAL[c.cca3] || c.capital[0] || "", r: CONT(c), ll: c.latlng.map((x) => Math.round(x * 10) / 10), p: Math.round(pop[c.cca3][0]), s: c.cca3 === "VAT" ? 0.49 : c.area, b: c.borders.filter((x) => codes.has(x)), l: c.landlocked ? 1 : 0 };
});

/* ---- shapes: simplified together, so neighbours still share a border ---- */
const T = simplify(presimplify(topo), 0.004);
const shapes = {}, other = [];
const area = (r) => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(a / 2); };
function pack(ring) { // hundredths of a degree, stored as steps from the point before
  let turn = 0; ring = ring.map(([x, y], i) => { if (i) { const d = x - ring[i - 1][0]; if (d > 180) turn -= 360; else if (d < -180) turn += 360; } return [x + turn, y]; }); // past the date line, just keep counting
  const out = []; let px = null, py = null;
  ring.forEach(([x, y]) => { x = Math.round(x * 100); y = Math.round(y * 100); if (px === null) out.push(x, y); else if (x !== px || y !== py) out.push(x - px, y - py); else return; px = x; py = y; });
  return out;
}
const byNum = {}; list.forEach((c) => (byNum[c.ccn3] = c.cca3));
feature(T, topo.objects.countries).features.forEach((f) => {
  const code = byNum[f.id] || (f.properties.name === "Kosovo" ? "UNK" : null);
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  let rings = polys.map((p) => p[0]).sort((a, b) => area(b) - area(a));
  rings = rings.filter((r, i) => i === 0 || area(r) > 0.03).slice(0, 60).map(pack).filter((r, i) => i === 0 || r.length >= 8);
  if (f.properties.name === "Antarctica") return; // below the edge of the map
  if (!code) other.push(...rings.filter((r) => r.length >= 8)); else shapes[code] = (shapes[code] || []).concat(rings.filter((r) => r.length >= 8)); // two features can share a code (Australia and its reefs)
});

/* ---- road clues from TropMeta ---- */
const geo = fs.readFileSync(path.join(root, "TropMeta/geo.js"), "utf8");
const META = eval(geo.match(/const META = (\[[\s\S]*?\n  \]);/)[1]);
const NAME = { "Czech Republic": "CZE" }, byName = {}; countries.forEach((c) => (byName[c.n] = c.c));
const road = [];
META.forEach(([n, , side, clues]) => { const c = NAME[n] || byName[n]; if (c && clues.length >= 2) road.push([c, side, clues]); else console.log("no road clues for", n); });
fs.writeFileSync(path.join(root, "TropGames/daily/geo.js"), "/* Generated by dev/tropdaily/build.cjs: countries, map shapes (Natural Earth) and TropMeta's road clues */\nwindow.TD_GEO = " + JSON.stringify({ countries, shapes, other, road }) + ";\n");

/* ---- hard chess puzzles for the boss, from TropChess (Lichess, CC0): two moves or more, and never a mate, which can have more than one answer ---- */
const chess = fs.readFileSync(path.join(root, "TropMeta/chess.js"), "utf8"), PUZ = eval(chess.match(/const PUZ = (\[\[[\s\S]*?\]\]);/)[1]);
const hard = PUZ.filter((p) => p[3] >= 1250 && p[3] <= 1900 && p[2].split(" ").length >= 4 && p[2].split(" ").length <= 6 && !p[4].some((t) => /mate/i.test(t))).map((p) => p.slice(0, 4));
fs.writeFileSync(path.join(root, "TropGames/daily/boss-chess.js"), "/* Generated by dev/tropdaily/build.cjs: hard puzzles from TropMeta chess (Lichess, CC0) */\nwindow.TD_CHESS = " + JSON.stringify(hard) + ";\n");
console.log(hard.length, "boss puzzles");

/* ---- words ---- */
const W = need("wordlist-english"), all = need("an-array-of-english-words");
const easy = new Set([...W["english/10"], ...W["english/20"], ...W["english/american/10"], ...W["english/american/20"]]);
const mid = new Set([...easy, ...W["english/35"], ...W["english/american/35"]]);
const BAD = /^(rape[sd]?|raper|slut|whore|bitch|penis|vagin|fag|fags|cunt|fuck|shit|dick|cock|tits|anus|homo|nazi|negro|spic|dyke|wank|piss|crap|arse|porn|semen|pussy|horny|erect|sperm|kills?|killed|bigot|slave|turd|jews?|gays?)$/;
const SKIP = new Set("hided flied payed waked waded opted spoof coded halve freed raced rated paged cased unset color favor honor humor labor rumor fiber liter meter lager ashes boxes buses fixes mixes taxes sexes flies fries dries cries sized wiped keyed kneed".split(" ")); // odd, American-only or plain plurals: fine as a guess, not as an answer
const ok = (n) => (w) => w.length === n && /^[a-z]+$/.test(w) && !BAD.test(w);
const valid5 = all.filter(ok(5)), v5 = new Set(valid5), valid4 = all.filter(ok(4)), v4 = new Set(valid4);
const a5 = [...easy].filter(ok(5)).filter((w) => v5.has(w) && !SKIP.has(w) && !(w.endsWith("s") && !w.endsWith("ss") && all.includes(w.slice(0, -1)))).sort();
const e4 = [...easy].filter(ok(4)).filter((w) => v4.has(w)).sort();
const c4 = [...mid].filter(ok(4)).filter((w) => v4.has(w)).sort();
fs.writeFileSync(path.join(root, "TropGames/daily/words.js"), "/* Generated by dev/tropdaily/build.cjs: answers and accepted guesses for the word games */\nwindow.TD_WORDS = " + JSON.stringify({ a5: a5.join(""), v5: valid5.join(""), e4: e4.join(""), c4: c4.join(""), v4: valid4.join("") }) + ";\n");
console.log(countries.length, "countries,", road.length, "with road clues,", a5.length, "answers,", valid5.length, "five-letter words,", c4.length, "/", valid4.length, "four-letter words");
console.log("no shape:", countries.filter((c) => !shapes[c.c] || !shapes[c.c].length).map((c) => c.n).join(", "));
console.log(["geo.js", "words.js"].map((f) => f + " " + Math.round(fs.statSync(path.join(root, "TropGames/daily", f)).size / 1024) + " KB").join(", "));
