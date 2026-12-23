// Runs the whole SQL path in the real browser code: every example must run, every solution must pass,
// no starter may pass, and each project step must pass with its own solution and fail with the previous one.
//   node dev/tropcode/tools/verify_sql.mjs      (needs playwright; run from the repo root)
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const root = "TropCode/js/";
const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.route("http://tp.test/**", r => {
  const p = new URL(r.request().url()).pathname.slice(1);
  if (!p) return r.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><body></body>" });
  const type = p.endsWith(".wasm") ? "application/wasm" : "text/javascript";
  return r.fulfill({ contentType: type, body: readFileSync("TropCode/" + p) });
});
await page.goto("http://tp.test/");
const files = ["path/acorn.min.js", "path/engine.js", "practice/sql-core.js", "path/sql-engine.js", ...[1, 2, 3, 4, 5].map(n => `path/sql-u${n}.js`)];
for (const f of files) if (existsSync(root + f)) await page.addScriptTag({ content: readFileSync(root + f, "utf8") });
const out = await page.evaluate(async () => {
  const P = window.TropPath, bad = [];
  let lessons = 0, steps = 0;
  const failed = r => r.filter(x => !x.ok).map(x => x.label + ": " + x.msg).join(" | ");
  for (const u of P.units("sql")) {
    for (const [i, l] of u.lessons.entries()) {
      const id = `u${u.n}l${i + 1}`; lessons++;
      const [ex] = await P.sql.run([{ setup: l.db ? TropSql.setup(l.db) : "", sql: l.ex }]);
      if (ex.error) bad.push(id + " example: " + ex.error);
      const s = await P.runChecks(l, l.sol, l.checks);
      if (failed(s)) bad.push(id + " solution: " + failed(s));
      if (!failed(await P.runChecks(l, l.start, l.checks))) bad.push(id + " starter passes");
      if (!failed(await P.runChecks(l, l.ex, l.checks))) bad.push(id + " the example already passes");
    }
    const p = u.project;
    if (!p) { bad.push("unit " + u.n + " has no project"); continue; }
    let before = p.start;
    for (const [i, st] of p.steps.entries()) {
      const item = { lang: "sql", db: p.db };
      const all = p.steps.slice(0, i + 1).flatMap(x => x.checks);
      const s = await P.runChecks(item, st.sol, all);
      if (failed(s)) bad.push(`p${u.n} step ${i + 1}: ` + failed(s));
      if (!failed(await P.runChecks(item, before, st.checks))) bad.push(`p${u.n} step ${i + 1} passes without doing it`);
      before = st.sol; steps++;
    }
  }
  return { bad, lessons, steps };
});
await browser.close();
console.log(out.bad.join("\n") || "all good", `\n${out.lessons} lessons, ${out.steps} project steps`);
process.exit(out.bad.length ? 1 : 0);
