// Runs the HTML and CSS paths through the real sandbox in Chromium.
//   node dev/tropcode/tools/verify_web.mjs [html|css] [u2|p3]      (needs playwright; run from the repo root)
// Every example must run without errors, every solution must pass, no starter may pass,
// the alternative answers in web_cases.mjs must pass and the wrong ones must fail.
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { cases } from "./web_cases.mjs";

const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const dir = "TropCode/js/path/";
const [lang = "", only = ""] = process.argv.slice(2);
const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.route("http://tp.test/**", r => r.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><body></body>" }));
await page.route(/^https:/, r => r.abort());
await page.goto("http://tp.test/");
const files = ["acorn.min.js", "engine.js", ...["html", "css"].flatMap(l => [1, 2, 3, 4, 5].map(n => `${l}-u${n}.js`)), "capstone.js"];
for (const f of files) if (existsSync(dir + f)) await page.addScriptTag({ content: readFileSync(dir + f, "utf8") });

const res = await page.evaluate(async ({ cases, lang, only }) => {
  const P = window.TropPath, bad = [];
  const run = async (item, code, checks) => { const r = await P.runChecks(item, code, checks); return { ok: r.length === checks.length && r.every(x => x.ok), why: r.filter(x => !x.ok).map(x => x.label + ": " + x.msg).join(" | ") }; };
  const quiet = [["no errors", "async t => { await t.sleep(30); t.ok(!t.errors.length, t.errors[0]); }"]];
  let lessons = 0, steps = 0;
  const jobs = [];
  for (const l of ["html", "css"].filter(x => !lang || x === lang)) for (const u of P.units(l)) {
    u.lessons.forEach((x, i) => jobs.push(async () => {
      const id = `${l}-u${u.n}l${i + 1}`; if (only && !`u${u.n}l${i + 1}`.startsWith(only)) return; lessons++;
      for (const k of ["t", "task", "hint", "sol", "ex"]) if (!x[k]) bad.push(id + " has no " + k);
      const ex = await run(x, x.ex, quiet); if (!ex.ok) bad.push(id + " example: " + ex.why);
      const sol = await run(x, x.sol, x.checks); if (!sol.ok) bad.push(id + " solution fails: " + sol.why);
      if ((await run(x, x.start, x.checks)).ok) bad.push(id + " starter already passes");
      const c = cases[id];
      if (!c) return bad.push(id + " has no alternative/wrong case");
      const a = await run(x, c[0], x.checks); if (!a.ok) bad.push(`${id} alternative rejected: ${a.why}`);
      if ((await run(x, c[1], x.checks)).ok) bad.push(`${id} wrong answer accepted`);
    }));
    if (u.project && (!only || only === "p" + u.n)) jobs.push(project(l, u.n, u.project));
  }
  if (P.capstone && (!lang || lang === "css") && (!only || only === "final")) jobs.push(project("css", "final", P.capstone));
  function project(l, n, p) { return async () => {
      let now = p.carry ? P.carried(p.carry) : { html: p.html || "", css: p.css || "", js: p.start || "" };
      const done = [];
      for (const [k, s] of p.steps.entries()) {
        steps++;
        const id = `${l}-p${n} step ${k + 1}`, item = f => ({ html: f.html, css: f.css, file: "js" });
        if ((await run(item(now), now.js, s.checks)).ok) bad.push(id + " passes before the step is done");
        now = Object.assign({}, now, s.files, s.sol == null ? {} : { js: s.sol }); done.push(...s.checks);
        const sol = await run(item(now), now.js, done); if (!sol.ok) bad.push(id + " solution fails: " + sol.why);
      }
  }; }
  // a few at a time: each check has its own hidden frame
  let at = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (at < jobs.length) await jobs[at++](); }));
  return { bad: bad.sort(), lessons, steps };
}, { cases, lang, only });
await browser.close();
console.log(`${res.lessons} lessons, ${res.steps} project steps checked`);
if (res.bad.length) { console.log(res.bad.join("\n")); process.exit(1); }
console.log("All good.");
