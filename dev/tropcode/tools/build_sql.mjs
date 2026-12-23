// Builds TropCode/js/practice/sql-<n>.js from tools/sql/u<n>.mjs, running every exercise in real SQLite,
// so no expected answer is typed by hand.  Run from the repo root: node dev/tropcode/tools/build_sql.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const root = new URL("../../../TropCode/js/", import.meta.url).pathname;
const initSqlJs = require(root + "path/sql/sql-wasm.js");
new Function(readFileSync(root + "path/sql/run.js", "utf8"))();
new Function(readFileSync(root + "practice/sql-core.js", "utf8"))();
const SQL = await initSqlJs({ wasmBinary: readFileSync(root + "path/sql/sql-wasm.wasm") });
const { dbs, setup } = globalThis.TropSql;

const show = v => v === null ? "NULL" : typeof v === "number" ? String(Math.round(v * 1e6) / 1e6) : String(v);
/* what a script prints: rows one per line, columns split by | */
function output(db, sql) {
  const r = globalThis.runSql(SQL, db ? setup(db) : "", sql);
  if (r.error) return { error: r.error };
  const last = r.sets.at(-1);
  return { text: !last ? "(nothing)" : last.rows.length ? last.rows.map(row => row.map(show).join(" | ")).join("\n") : "(no rows)" };
}
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const bad = [];
let total = 0;
for (const n of [1, 2, 3, 4, 5]) {
  const src = new URL(`sql/u${n}.mjs`, import.meta.url);
  if (!existsSync(src)) continue;
  const { sets } = await import(src);
  const out = [];
  for (const [lesson, topic, list] of sets) {
    const items = list.map((x, i) => {
      const id = `sql-x${lesson}-${i + 1}`, [kind, lvl, db] = x, fail = m => bad.push(id + ": " + m);
      if (db && !dbs[db]) fail("no database " + db);
      const base = { id, topic, lesson, lvl, db };
      total++;
      if (kind === "o") {
        const [, , , code, wrong, why] = x, right = output(db, code);
        if (right.error) fail(right.error);
        if (wrong.length !== 3 || new Set([right.text, ...wrong]).size !== 4) fail("options clash with the answer " + JSON.stringify(right.text));
        const opts = [right.text, ...wrong].map((o, k) => [hash(id + k), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
        return ["oracle", { ...base, q: "What does this query return?", code, opts, ans: opts.indexOf(right.text), why }];
      }
      if (kind === "k") {
        const [, , , code, accept, why] = x, list = [].concat(accept);
        if (code.split("____").length !== 2) fail("needs exactly one gap");
        const got = list.map(a => output(db, code.replace("____", () => a)));
        got.forEach((g, k) => { if (g.error) fail(list[k] + " → " + g.error); else if (g.text !== got[0].text) fail(list[k] + " gives another answer"); });
        const expect = got[0].text || "";
        return ["blanks", { ...base, code, accept: list, expect, prompt: "Fill the gap so the result is: " + expect.replace(/\n/g, " ⏎ "), why }];
      }
      if (kind === "b") {
        const [, , , title, goal, code, line, fix, why] = x, lines = code.split("\n"), fixed = lines.slice();
        fixed[line] = fix;
        const good = output(db, fixed.join("\n")), broken = output(db, code);
        if (good.error) fail("the fix fails: " + good.error);
        if (!broken.error && broken.text === good.text) fail("the broken version gives the same result");
        return ["bugs", { ...base, title, goal, lines, bug: line, fix, expect: good.text, why }];
      }
      const [, , , title, goal, code, why] = x, got = output(db, code);
      if (got.error) fail(got.error);
      return ["order", { ...base, title, goal, lines: code.split("\n"), expect: got.text, why }];
    });
    out.push([lesson, items]);
  }
  writeFileSync(root + `practice/sql-${n}.js`, `/* Exercises for the SQL path, unit ${n}. Built by dev/tropcode/tools/build_sql.mjs; don't edit by hand. */
(function () {
const P = window.TropPractice, bank = window.TROP_BANK.sql;
for (const [lesson, list] of ${JSON.stringify(out)}) {
  P.lessons["sql-" + lesson] = list.map(([kind, item]) => { bank[kind].push(item); return { kind, id: item.id }; });
}
})();
`);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(total + " SQL exercises built and run.");
