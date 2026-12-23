/* Proves every made-fresh daily puzzle can be solved, for each day from today for the given number of days.
   node dev/tropgames/check-daily.cjs [days=800] */
const path = require("path"), root = path.join(__dirname, "../..");
global.window = { TropVerse: { esc: String }, TD_GEO: { countries: [] } };
global.document = {};
require(path.join(root, "TropGames/daily/kit.js"));
window.TD_GAMES = [];
require(path.join(root, "TropGames/daily/puzzles.js"));
const { TD, TD_PUZZLES: Z, TD_GAMES } = window, days = +process.argv[2] || 800, seen = {};
const fail = (day, what) => { console.error(day, what); process.exit(1); };
for (let i = 0, day = "2026-12-01"; i < days; i++, day = TD.addDays(day, 1)) {
  const p = Z.pipesMake(day);
  if (!Z.watered(p.sol) || Z.watered(p.start)) fail(day, "pipes: bad puzzle");
  if (!p.start.every((m, k) => [0, 1, 2, 3].some((n) => Z.turn(m, n) === p.sol[k]))) fail(day, "pipes: can't be turned to the answer");
  const x = Z.pixelMake(day);
  if (!Z.deduce(x.rows, x.cols).every((v, k) => v === x.g[k])) fail(day, "pixel: not solvable by logic");
  const t = Z.trailMake(day);
  if (t.path.length !== 36 || new Set(t.path).size !== 36 || !Z.trailOk(t, t.path) || Object.keys(t.at).length !== 8 || t.at[t.path[0]] !== 1 || t.at[t.path[35]] !== 8) fail(day, "trail: bad path");
  const c = Z.codeMake(day);
  if (c.c.length !== 4 || c.c.some((v) => !(v >= 0 && v < 6))) fail(day, "code: bad code");
  for (const g of TD_GAMES) { const a = JSON.stringify(g.make(day)); if (a !== JSON.stringify(g.make(day))) fail(day, g.id + ": not the same twice"); (seen[g.id] = seen[g.id] || new Set()).add(a); }
}
console.log(`${days} days fine.`, Object.entries(seen).map(([k, s]) => `${k} ${s.size} different`).join(", "));
