// Runs the whole learning path through the real sandbox in Chromium.
//   node dev/tropcode/tools/verify_path.mjs      (needs playwright; run from the repo root)
// Every example must run cleanly, every solution must pass, no starter may pass,
// the alternative answers in path_cases.mjs must pass and the wrong ones must fail.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { cases } from "./path_cases.mjs";

const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const dir = "TropCode/js/path/";
const only = process.argv[2]; // e.g. u3 or u4l6

const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.route("http://tp.test/**", r => r.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><body></body>" }));
await page.goto("http://tp.test/");
for (const f of ["acorn.min.js", "engine.js", "js-u1.js", "js-u2.js", "js-u3.js", "js-u4.js", "js-u5.js", "guided.js", "finals.js"]) await page.addScriptTag({ content: readFileSync(dir + f, "utf8") });

const failures = await page.evaluate(async ({ cases, only }) => {
  const P = window.TropPath, bad = [];
  const passes = async (item, code, checks) => { const r = await P.runChecks(item, code, checks); return { ok: r.length === checks.length && r.every(x => x.ok), why: r.filter(x => !x.ok).map(x => x.label + ": " + x.msg).join(" | ") }; };
  const runExample = item => new Promise(res => {
    const d = P.buildDoc({ html: item.html, css: item.css, js: item.ex }), f = document.createElement("iframe"), errs = [], logs = [];
    f.setAttribute("sandbox", "allow-scripts");
    const on = e => { if (e.source === f.contentWindow && e.data.tp === d.id && e.data.log != null) (e.data.err ? errs : logs).push(e.data.log); };
    addEventListener("message", on);
    f.srcdoc = d.doc; document.body.append(f);
    setTimeout(() => { removeEventListener("message", on); f.remove(); res({ errs, logs, syntax: d.syntax }); }, 700);
  });
  let lessons = 0, steps = 0;
  const jobs = [];
  for (const u of P.units("js")) {
    u.lessons.forEach((l, i) => jobs.push(async () => {
      const id = `u${u.n}l${i + 1}`; if (only && !id.startsWith(only)) return; lessons++;
      const ex = await runExample(l);
      // the network example fails to load here (the sandbox has no internet); it must handle that itself
      if (ex.syntax || ex.errs.length) bad.push(id + " example: " + (ex.syntax || ex.errs.join(" | ")));
      const sol = await passes(l, l.sol, l.checks); if (!sol.ok) bad.push(id + " solution fails: " + sol.why);
      if ((await passes(l, l.start, l.checks)).ok) bad.push(id + " starter already passes");
      const c = cases[id] || {};
      if (!c.alt || !c.wrong) bad.push(id + " has no alternative/wrong case");
      for (const [n, a] of (c.alt || []).entries()) { const r = await passes(l, a, l.checks); if (!r.ok) bad.push(`${id} alternative ${n + 1} rejected: ${r.why}`); }
      for (const [n, w] of (c.wrong || []).entries()) if ((await passes(l, w, l.checks)).ok) bad.push(`${id} wrong answer ${n + 1} accepted`);
    }));
    const p = u.project;
    if (p && (!only || only === "p" + u.n)) jobs.push(async () => {
      for (const [k, s] of p.steps.entries()) {
        steps++;
        const id = `p${u.n} step ${k + 1}`, all = p.steps.slice(0, k + 1).flatMap(x => x.checks);
        const sol = await passes(p, s.sol, all); if (!sol.ok) bad.push(id + " solution fails: " + sol.why);
        const before = k ? p.steps[k - 1].sol : P.projectStart("js", u);
        if ((await passes(p, before, s.checks)).ok) bad.push(id + " passes before the step is done");
      }
      for (const [n, [k, from, to]] of ((cases["p" + u.n] || {}).alt || []).entries()) {
        const code = p.steps[k - 1].sol; if (!code.includes(from)) { bad.push(`p${u.n} alt ${n + 1}: text not found`); continue; }
        const r = await passes(p, code.replace(from, to), p.steps.slice(0, k).flatMap(x => x.checks)); if (!r.ok) bad.push(`p${u.n} alternative ${n + 1} rejected: ${r.why}`);
      }
      for (const [n, [k, from, to]] of ((cases["p" + u.n] || {}).wrong || []).entries()) {
        const code = p.steps[k - 1].sol; if (!code.includes(from)) { bad.push(`p${u.n} wrong ${n + 1}: text not found`); continue; }
        if ((await passes(p, code.replace(from, to), p.steps.slice(0, k).flatMap(x => x.checks))).ok) bad.push(`p${u.n} wrong answer ${n + 1} accepted`);
      }
    });
  }
  // the two Page Lab projects: all three files together
  for (const g of P.guided) if (!only || only === g.key) jobs.push(async () => {
    const files = { html: g.html, css: g.css, js: g.start };
    for (const [k, s] of g.steps.entries()) {
      steps++;
      const before = Object.assign({}, files);
      Object.assign(files, s.files, { js: s.sol });
      const item = f => ({ html: f.html, css: f.css });
      const sol = await passes(item(files), files.js, g.steps.slice(0, k + 1).flatMap(x => x.checks));
      if (!sol.ok) bad.push(`${g.key} step ${k + 1} solution fails: ${sol.why}`);
      if ((await passes(item(before), before.js, s.checks)).ok) bad.push(`${g.key} step ${k + 1} passes before it is done`);
    }
  });
  for (const lang of ["html", "css"]) for (const [n, g] of P.finals[lang].entries()) if (!only || only === "finals") jobs.push(async () => {
    const id = `${lang}-final${n + 1}`;
    let html = g.html, css = g.css; const done = [];
    for (const [k, s] of g.steps.entries()) {
      // the code from before this step must not already pass it
      const before = await P.runChecks({ html, css }, g.start, s.checks);
      if (before.every(r => r.ok)) bad.push(`${id} step ${k + 1} passes before any work`);
      html = (s.files || {}).html || html; css = (s.files || {}).css || css; done.push(...s.checks);
      const after = await P.runChecks({ html, css }, g.start, done);
      for (const r of after) if (!r.ok) bad.push(`${id} step ${k + 1} solution fails: ${r.label}: ${r.msg}`);
    }
  });
  for (const j of jobs) await j();
  if (!only) {
    // safety: the sandbox can't read the site's storage, and endless loops are stopped
    localStorage.setItem("secret", "1");
    const probe = async (code, test) => (await P.runChecks({}, code, [["x", test]]))[0];
    let r = await probe("let seen; try { seen = parent.localStorage.getItem('secret'); } catch (e) { seen = 'blocked'; }", "async t => t.is(t.get('seen'), 'blocked')");
    if (!r.ok) bad.push("sandbox can reach the site: " + r.msg);
    r = await probe("localStorage.setItem('secret', '2');", "async t => t.is(t.store.secret, '2')");
    if (!r.ok || localStorage.getItem("secret") !== "1") bad.push("sandbox storage leaks into the site");
    // a form still works with only allow-scripts: by button, by Enter and by requestSubmit
    r = (await P.runChecks({ html: '<form><input><button>Go</button></form>' }, "let n = 0; document.querySelector('form').addEventListener('submit', e => { e.preventDefault(); n++; });", [["x", "async t => { t.click('button'); document.querySelector('form').requestSubmit(); t.is(t.get('n'), 2); }"]]))[0];
    if (!r.ok) bad.push("forms: " + r.msg);
    // loops typed into the HTML are stopped too
    r = (await P.runChecks({ html: '<script>while(true){}<\/script>' }, "", [["x", "async t => t.ok(!t.errors.length, t.errors[0])"]]))[0];
    if (r.ok || !/ran too long/.test(r.msg)) bad.push("html loop not stopped");
    for (const loop of ["while (true) {}", "for (;;);", "do ; while (1)", "let i=0; while(true) i++", "function f(){ while(true){ try { f2() } catch(e) {} } } function f2(){} f()", "(async () => { while (true) await 0; })()", "const f = n => n < 2 ? 1 : f(n - 1) + f(n - 2); f(60)"]) {
      const t0 = Date.now();
      r = await probe(loop, "async t => { await t.sleep(10); t.ok(!t.errors.length, t.errors[0]); }");
      if (r.ok || !/ran too long/.test(r.msg) || Date.now() - t0 > 5000) bad.push("loop not stopped: " + loop + " → " + JSON.stringify(r));
    }
  }
  return { bad, lessons, steps };
}, { cases, only });

await browser.close();
console.log(`${failures.lessons} lessons, ${failures.steps} project steps checked`);
if (failures.bad.length) { console.log(failures.bad.join("\n")); process.exit(1); }
console.log("All good.");
