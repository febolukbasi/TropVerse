// Runs every path exercise in Chromium.  node dev/tropcode/tools/verify_practice.mjs [u1l3]
// Oracle: the marked answer is the real output and the other options aren't.
// Fill the Gap: every accepted answer works. Bug Hunt: broken before, right after the fix.
// Code Order: the right order works and no other order does.
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";

const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const dir = "TropCode/js/practice/";
const only = process.argv[2];
const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.route("http://tp.test/**", r => r.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><body></body>" }));
await page.goto("http://tp.test/");
await page.addScriptTag({ content: "window.TROP_BANK={js:{oracle:[],bugs:[],blanks:[],order:[]}}" });
for (const f of ["core.js", ...readdirSync(dir).filter(f => f !== "core.js").sort()]) await page.addScriptTag({ content: readFileSync(dir + f, "utf8") });

const res = await page.evaluate(async only => {
  const bank = window.TROP_BANK.js, bad = [];
  const fmt = v => typeof v === "string" ? v : v === undefined ? "undefined" : typeof v === "object" && v ? JSON.stringify(v) : String(v);
  const run = (code, html) => new Promise(done => {
    const f = document.createElement("iframe"); document.body.append(f);
    const w = f.contentWindow, out = []; let failed = null;
    w.localStorage.clear();
    w.document.body.innerHTML = html || "";
    w.console.log = (...a) => out.push(a.map(fmt).join(" "));
    w.onerror = m => { failed = String(m); return true; };
    w.onunhandledrejection = e => { failed = String(e.reason); e.preventDefault(); };
    // a runaway loop must not hang the check
    let n = 0; w.__g = () => { if (++n > 20000) throw new Error("loop"); };
    const s = w.document.createElement("script");
    s.textContent = code.replace(/(\b(?:for|while)\s*\([^\n]*\)\s*\{)/g, "$1__g();"); w.document.body.append(s);
    setTimeout(() => { f.remove(); done({ out: out.join("\n"), failed }); }, /setTimeout|setInterval|then|await/.test(code) ? 250 : 0);
  });
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  const all = ["oracle", "blanks", "bugs", "order"].flatMap(k => bank[k].map(x => [k, x])).filter(([, x]) => !only || x.lesson.startsWith(only));
  for (const [kind, x] of all) {
    const id = `${x.lesson} ${kind} ${x.id.split("-").pop()}`, fail = m => bad.push(id + ": " + m);
    if (!x.why || x.why.length < 12) fail("needs a real explanation");
    if (kind === "oracle") {
      const r = await run(x.code, x.page), real = r.failed ? "an error" : r.out;
      if (new Set(x.opts).size !== x.opts.length || x.opts.length !== 4) fail("needs 4 different options");
      if (x.opts[x.ans] !== real && !(real === "" && x.opts[x.ans] === "nothing")) fail(`answer ${JSON.stringify(x.opts[x.ans])} but prints ${JSON.stringify(real)} ${r.failed || ""}`);
    } else if (kind === "blanks") {
      if (x.code.split("____").length !== 2) fail("needs exactly one gap");
      for (const a of x.accept) { const r = await run(x.code.replace("____", () => a), x.page); if (r.failed || r.out !== x.expect) fail(`"${a}" prints ${JSON.stringify(r.out)} ${r.failed || ""}, not ${JSON.stringify(x.expect)}`); }
    } else if (kind === "bugs") {
      const broken = await run(x.lines.join("\n"), x.page);
      if (!broken.failed && broken.out === x.expect) fail("already works before the fix");
      const fixed = x.lines.slice(); fixed[x.bug] = x.fix;
      const r = await run(fixed.join("\n"), x.page); if (r.failed || r.out !== x.expect) fail(`fixed prints ${JSON.stringify(r.out)} ${r.failed || ""}, not ${JSON.stringify(x.expect)}`);
    } else {
      const r = await run(x.lines.join("\n"), x.page);
      if (r.failed || r.out !== x.expect) { fail(`prints ${JSON.stringify(r.out)} ${r.failed || ""}, not ${JSON.stringify(x.expect)}`); continue; }
      const other = new Set(perms(x.lines).map(p => p.join("\n"))); other.delete(x.lines.join("\n"));
      const rs = await Promise.all([...other].map(async c => [c, await run(c, x.page)]));
      const also = rs.find(([, r]) => !r.failed && r.out === x.expect);
      if (also) fail("another order also works: " + JSON.stringify(also[0]));
    }
  }
  const counts = {}; all.forEach(([, x]) => counts[x.lesson] = (counts[x.lesson] || 0) + 1);
  const short = Object.entries(counts).filter(([, n]) => n < 8).map(([l, n]) => `${l} has ${n}`);
  return { bad: bad.concat(short), total: all.length, lessons: Object.keys(counts).length };
}, only);
await browser.close();
console.log(`${res.total} exercises over ${res.lessons} lessons`);
if (res.bad.length) { console.log(res.bad.join("\n")); process.exit(1); }
console.log("All good.");
