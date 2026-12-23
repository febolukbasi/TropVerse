// Checks the maths behind TropTricks' methods by running them. node dev/troptricks/check.js
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } };
const range = (n) => Array.from({ length: n }, (_, i) => i);

// three columns, gathered with the chosen column at position `at` (0 top, 1 middle, 2 bottom) of the face-down pack
function round(deck, card, at) {
  const cols = [[], [], []];
  deck.forEach((c, i) => cols[i % 3].push(c)); // dealt face up from the top
  const mine = cols.findIndex((c) => c.includes(card));
  const others = [0, 1, 2].filter((i) => i !== mine);
  others.splice(at, 0, mine);
  return others.flatMap((i) => cols[i]);
}
// 21-card trick: middle three times → 11th card
for (const card of range(21)) { let d = range(21); for (let r = 0; r < 3; r++) d = round(d, card, 1); ok(d[10] === card, "21 card " + card); }
// 27-card trick: every card to every number
for (const card of range(27)) for (let n = 1; n <= 27; n++) {
  let d = range(27); const k = n - 1;
  for (const at of [k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9)]) d = round(d, card, at);
  ok(d[n - 1] === card, `27 card ${card} number ${n}`);
}
// 1089
for (let n = 100; n < 1000; n++) {
  const s = String(n); if (+s[0] - +s[2] < 2) continue;
  const rev = (x) => +String(x).padStart(3, "0").split("").reverse().join("");
  const d = n - rev(n); ok(d + rev(d) === 1089, "1089 " + n);
}
// symbol chart: always a multiple of 9 up to 81
for (let n = 10; n < 100; n++) { const r = n - Math.floor(n / 10) - (n % 10); ok(r % 9 === 0 && r >= 9 && r <= 81, "symbol " + n); }
// key card: any cuts keep their card right after the key card (in the circle)
for (let t = 0; t < 2000; t++) {
  let d = range(52); const key = d[51], pick = d.splice(Math.floor(Math.random() * 51), 1)[0];
  const h = 1 + Math.floor(Math.random() * 50);
  const lower = d.slice(h), upper = d.slice(0, h); // upper half goes to the table, card on top of it, the rest back on top
  d = [...lower, pick, ...upper]; // lower still ends with the key card
  for (let c = 0; c < 2; c++) { const x = Math.floor(Math.random() * 52); d = [...d.slice(x), ...d.slice(0, x)]; }
  ok(d[(d.indexOf(key) + 1) % 52] === pick, "key card");
}
// knot drawings: every crossing has exactly one strand over and one under, and each rope lists the right number
{
  const window = {}; global.window = window;
  require("../../TropTricks/knots.js");
  const K = window.TK_KNOTS;
  for (const name of ["EIGHT", "REEF", "BEND", "BOW"]) {
    const k = K[name], r = K.crossings(k.ropes);
    r.along.forEach((l, i) => ok(l.length === k.ropes[i].cross.replace(/\s/g, "").length, `${name} rope ${i}: ${l.length} crossings drawn, ${k.ropes[i].cross.replace(/\s/g, "").length} listed`));
    r.found.forEach((c, i) => ok((c.ao === "o") !== (c.bo === "o"), `${name} crossing ${i} (${c.a} x ${c.b}) is ${c.ao}${c.bo}`));
  }
}
// weekday: the method as taught on the page, against the calendar, for every date 1900-2099
for (let t = Date.UTC(1900, 0, 1); t <= Date.UTC(2099, 11, 31); t += 864e5) {
  const d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth(), yy = y % 100, leap = y % 4 === 0 && y !== 1900;
  const dooms = ((y < 2000 ? 3 : 2) + yy + Math.floor(yy / 4)) % 7;
  const anchor = [leap ? 4 : 3, leap ? 29 : 28, 14, 4, 9, 6, 11, 8, 5, 10, 7, 12][m];
  ok((((dooms + d.getUTCDate() - anchor) % 7) + 7) % 7 === d.getUTCDay(), "weekday " + d.toISOString());
}
// pi digits on the page (Machin's formula)
{
  const one = 10n ** 45n, atan = (x) => { let s = 0n, p = one / x; for (let k = 1n, g = 1n; p; k += 2n, g = -g) { s += g * (p / k); p /= x * x; } return s; };
  const pi = String(16n * atan(5n) - 4n * atan(239n)).slice(1, 31);
  const src = require("fs").readFileSync(__dirname + "/../../TropTricks/memory.js", "utf8");
  ok(src.includes(`const PI = "${pi}"`), "pi constant");
  ok([...src.matchAll(/<b>(\d{5}) · (\d{5})<\/b>/g)].map((m) => m[1] + m[2]).join("") === pi, "pi groups");
}
// head maths
for (let n = 5; n < 1000; n += 10) { const a = (n - 5) / 10; ok(+(String(a * (a + 1)) + "25") === n * n, "square " + n); }
console.log(bad ? bad + " failed" : "all TropTricks maths checks passed");
process.exit(bad ? 1 : 0);
