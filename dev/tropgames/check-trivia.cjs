/* Checks TropGames/trivia/bank.js: every line is well formed, its four answers differ and no question is there twice.
   node dev/tropgames/check-trivia.cjs */
const path = require("path");
global.window = {}; require(path.join(__dirname, "../../TropGames/trivia/bank.js"));
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[“”"'’.,?!…]/g, "").replace(/\s+/g, " ").trim();
const lines = window.TROP_TRIVIA.trim().split("\n"), seen = new Set(), count = {}; let bad = 0;
lines.forEach((l, i) => {
  const p = l.split("|"), [c, q, ...rest] = p, opts = rest.slice(0, 4), lv = p[6] || "1";
  const why = p.length < 6 || p.length > 7 || p.some((x) => !x.trim()) ? "wrong number of parts" : !/^[123]$/.test(lv) ? "bad level" : new Set(opts.map(norm)).size !== 4 ? "answers repeat" : seen.has(norm(q)) ? "question repeats" : "";
  if (why) { bad++; console.error(`line ${i + 1}: ${why}: ${l}`); }
  seen.add(norm(q)); const k = `${c} ${lv}`; count[k] = (count[k] || 0) + 1;
});
console.log(`${lines.length} questions, ${bad} problems`);
process.exit(bad ? 1 : 0);
