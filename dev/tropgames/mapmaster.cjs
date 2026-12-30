/* Builds TropGames/mapmaster-data.js (countries, capitals, names in every site language, map shapes).
   Run: npm i world-atlas@2 world-countries i18n-iso-countries topojson-client, then
   NODE_PATH=<that node_modules> node dev/tropgames/mapmaster.cjs   (flags come from TropGames/flags.js) */
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "../..");
const all = require("world-countries"), I = require("i18n-iso-countries"), topo = require("world-atlas/countries-50m.json"), { feature, merge } = require("topojson-client");
const LANGS = ["en", "de", "es", "nl", "ru", "tr", "zh"];
LANGS.forEach((l) => I.registerLocale(require(`i18n-iso-countries/langs/${l}.json`)));
const dict = {};
for (const l of LANGS.slice(1)) vm.runInNewContext(fs.readFileSync(`${root}/assets/i18n/games.${l}.js`, "utf8"), { TropI18n: { load: (o) => (dict[l] = o) } });

/* shown names where the list's own first choice reads badly */
const SHOW = {
  VAT: { en: "Vatican City", nl: "Vaticaanstad" }, PSE: { en: "Palestine", de: "Palästina", es: "Palestina", nl: "Palestina", ru: "Палестина", tr: "Filistin", zh: "巴勒斯坦" },
  COD: { en: "DR Congo", de: "Demokratische Republik Kongo", es: "República Democrática del Congo", nl: "Congo-Kinshasa", ru: "ДР Конго", tr: "Demokratik Kongo Cumhuriyeti", zh: "刚果（金）" },
  COG: { en: "Republic of the Congo", es: "República del Congo", nl: "Congo-Brazzaville", zh: "刚果（布）" }, CIV: { en: "Ivory Coast" }, GMB: { en: "The Gambia" }, CPV: { en: "Cape Verde", tr: "Yeşil Burun Adaları" },
  SYR: { en: "Syria", de: "Syrien", es: "Siria" }, PRK: { es: "Corea del Norte" }, KOR: { es: "Corea del Sur", ru: "Южная Корея" }, LAO: { en: "Laos", es: "Laos" }, IRN: { en: "Iran", es: "Irán" },
  CAF: { ru: "Центральноафриканская Республика", zh: "中非共和国" }, BIH: { zh: "波黑" }, ARE: { ru: "ОАЭ" }, CHN: { en: "China" }, RUS: { en: "Russia", ru: "Россия" }, USA: { en: "United States", de: "USA", ru: "США", tr: "ABD" },
  TZA: { en: "Tanzania", de: "Tansania" }, GBR: { en: "United Kingdom" }, BRN: { en: "Brunei", de: "Brunei", es: "Brunéi" }, CZE: { en: "Czechia", de: "Tschechien", nl: "Tsjechië", es: "Chequia", tr: "Çekya" },
  MMR: { tr: "Myanmar" }, CYP: { tr: "Kıbrıs" }, SWZ: { tr: "Esvatini" }, MKD: { en: "North Macedonia" }, FSM: { en: "Micronesia" }, MDA: { en: "Moldova" }, TUR: { en: "Turkey" }, TLS: { en: "East Timor" }, IDN: { zh: "印度尼西亚" }
};
/* other names people type */
const ALSO = {
  GBR: { en: "UK/Great Britain/Britain/England" }, USA: { en: "USA/US/America/United States of America", de: "Vereinigte Staaten/Amerika", es: "EE UU/EEUU", nl: "VS/Amerika", ru: "Америка/Соединенные Штаты Америки", zh: "美利坚合众国" },
  MMR: { en: "Burma", de: "Birma", es: "Birmania", nl: "Birma", ru: "Бирма" }, SWZ: { en: "Swaziland", de: "Swasiland", es: "Suazilandia", nl: "Swaziland", ru: "Свазиленд" }, NLD: { en: "Holland", de: "Holland", es: "Holanda", nl: "Holland", ru: "Голландия" },
  COD: { en: "Democratic Republic of the Congo/DRC/Congo Kinshasa/Congo" }, COG: { en: "Congo/Congo Brazzaville/Republic of Congo" }, TLS: { en: "Timor Leste" }, CIV: { en: "Cote d'Ivoire" }, CPV: { en: "Cabo Verde" }, CZE: { en: "Czech Republic" },
  ARE: { en: "UAE/Emirates", nl: "VAE" }, VAT: { en: "Vatican/Holy See", de: "Vatikan" }, BIH: { en: "Bosnia", de: "Bosnien", es: "Bosnia", nl: "Bosnië", ru: "Босния", tr: "Bosna", zh: "波斯尼亚和黑塞哥维那/波斯尼亚" }, BLR: { nl: "Belarus" }, KGZ: { ru: "Кыргызстан" }, TKM: { ru: "Туркменистан" }, MDA: { ru: "Молдова" }, BLR_: {},
  PRK: { en: "DPRK" }, KOR: { en: "Korea", zh: "南韩" }, VCT: { en: "Saint Vincent/St Vincent and the Grenadines" }, KNA: { en: "Saint Kitts/St Kitts and Nevis" }, TTO: { en: "Trinidad" }, ATG: { en: "Antigua" }, STP: { en: "Sao Tome" }, DOM: { en: "Dominican Rep" }, SYC: { en: "Seychelles" }, BHS: { en: "The Bahamas" }, MKD: { en: "Macedonia", de: "Mazedonien", es: "Macedonia", nl: "Macedonië", ru: "Македония", tr: "Makedonya", zh: "马其顿" }, SAU: { en: "Saudi" }, CAF: { en: "CAR" }, PNG: { en: "Papua" }
};
const codes = all.filter((c) => c.unMember || c.cca3 === "VAT" || c.cca3 === "PSE");
const cap = {};
for (const line of fs.readFileSync(`${__dirname}/mapmaster-capitals.txt`, "utf8").split("\n")) {
  if (!line || line[0] === "#") continue;
  const [head, ...names] = line.split("|"), [code, role] = head.split(":");
  if (names.length !== LANGS.length) throw new Error("bad line " + head);
  (cap[code] = cap[code] || []).push({ role: role || "", n: names.map((x) => x.split("/")) });
}
const uniq = (a) => [...new Set(a.filter(Boolean))];
function countryNames(c) {
  return LANGS.map((l, i) => {
    const iso = [].concat(I.getName(c.cca2, l, { select: "all" }) || []), d = l !== "en" && dict[l][c.name.common];
    const show = (SHOW[c.cca3] || {})[l] || d || (l === "en" ? c.name.common : l === "nl" ? iso.slice().sort((a, b) => a.length - b.length)[0] : iso[0]);
    const also = ((ALSO[c.cca3] || {})[l] || "").split("/");
    const en = l === "en" ? [c.name.common, c.name.official, ...c.altSpellings.filter((s) => s.length > 3)] : [];
    return uniq([show, d, ...iso, ...also, ...en]);
  });
}
/* map shapes: flat (Miller-like) projection, 2000 wide */
const W = 2000, X = (lon) => (lon + 180) / 360 * W, Y = (lat) => { const r = Math.max(-58, Math.min(84, lat)) * Math.PI / 180; return (W / (2 * Math.PI)) * 1.25 * Math.asinh(Math.tan(0.8 * r)); };
const top = Y(84), H = Math.round(top - Y(-58)), py = (lat) => top - Y(lat);
function shape(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  let d = "", big = null;
  for (const poly of polys) for (const ring of poly) {
    let last = "", part = [], xs = [], ys = [];
    let was = null; for (let [lon, lat] of ring) { if (was !== null) { while (lon - was > 180) lon -= 360; while (was - lon > 180) lon += 360; } was = lon; const p = [X(lon).toFixed(1), py(lat).toFixed(1)], k = p.join(" "); if (k !== last) { part.push(k); xs.push(+p[0]); ys.push(+p[1]); last = k; } }
    if (part.length < 3) continue;
    d += "M" + part.join("L") + "Z";
    const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], a = (b[2] - b[0]) * (b[3] - b[1]);
    if (!big || a > big.a) big = { a, b };
  }
  return { d, big };
}
const geoms = topo.objects.countries.geometries;
const byNum = (id) => geoms.filter((g) => g.id === id);
const EXTRA = { SOM: ["Somaliland"], CYP: ["N. Cyprus"] };
const used = new Set(), countries = codes.map((c) => {
  const mine = [...byNum(c.ccn3), ...geoms.filter((g) => (EXTRA[c.cca3] || []).includes(g.properties.name))];
  mine.forEach((g) => used.add(g));
  const s = mine.length ? shape(mine.length > 1 ? merge(topo, mine) : feature(topo, mine[0]).geometry) : { d: "", big: null };
  const b = s.big && s.big.b, dot = !s.big || s.big.a < 30;
  const at = b && !["FRA", "USA", "KIR", "FJI"].includes(c.cca3) ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : [X(c.latlng[1]), py(c.latlng[0])];
  const cont = c.region === "Americas" ? (c.subregion === "South America" ? "sa" : "na") : { Africa: "af", Asia: "as", Europe: "eu", Oceania: "oc" }[c.region];
  if (!cap[c.cca3]) throw new Error("no capital " + c.cca3);
  return { c: c.cca3, a: cont, p: at.map((v) => Math.round(v * 10) / 10), ...(dot ? { dot: 1 } : {}), d: s.d, n: countryNames(c), cap: cap[c.cca3] };
});
const other = geoms.filter((g) => !used.has(g) && g.properties.name !== "Antarctica").map((g) => shape(feature(topo, g).geometry).d).join("");
fs.writeFileSync(`${root}/TropGames/mapmaster-data.js`, `/* Generated by dev/tropgames/mapmaster.cjs. Map: Natural Earth via world-atlas (public domain). Names: world-countries (ODbL), i18n-iso-countries (MIT). Capitals: dev/tropgames/mapmaster-capitals.txt. */\nwindow.TG_MAP=${JSON.stringify({ w: W, h: H, langs: LANGS, countries, other })};\n`);
console.log(countries.length, "countries", countries.reduce((a, c) => a + c.cap.length, 0), "capitals", "no shape:", countries.filter((c) => !c.d).map((c) => c.c).join(), "dots:", countries.filter((c) => c.dot).length, "H", H);
