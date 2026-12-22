// Proves the C# path with a real .NET SDK.  node dev/tropcode/tools/verify_cs.mjs [--write]
// Every example, solution and alternative compiles and runs; every task check passes on the solutions
// and fails on the starting code. --write records the real output into TropCode/js/path/cs-out.js.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import vm from "node:vm";
import { runCs } from "./cs_run.mjs";

const dir = "TropCode/js/path/";
const ctx = vm.createContext({ console });
ctx.window = ctx.globalThis = ctx;
ctx.TropPath = { paths: {}, unit(lang, u) { (this.paths[lang] = this.paths[lang] || []).push(u); }, view() {}, stop() {} };
for (const f of ["static-check.js", "cs-check.js", ...readdirSync(dir).filter(f => /^cs-(u\d+|p)\.js$/.test(f)).sort((a, b) => (a === "cs-p.js") - (b === "cs-p.js") || a.localeCompare(b)), "static.js"]) vm.runInContext(readFileSync(dir + f, "utf8"), ctx);
const P = ctx.TropPath, check = P.staticCheck, bad = [], out = {}, jobs = [], after = [];
const record = (id, key, files, input) => {
  jobs.push({ id, files, input: input || "" });
  after.push(res => { const r = res[id]; if (!r.ok) bad.push(id + ": " + r.err); else if (key) out[key] = r.out; });
};
const failing = res => res.filter(r => !r.ok).map(r => r.label + " (" + r.msg + ")").join("; ");
const passes = (code, checks) => check.run(code, checks, "cs");

for (const u of P.paths.cs) {
  u.lessons.forEach((l, i) => {
    const key = `u${u.n}l${i + 1}`;
    record(key + " example", key + ".ex", { "Program.cs": l.ex }, l.exIn);
    record(key + " solution", key, { "Program.cs": l.sol }, l.input);
    for (const code of [l.sol, ...(l.alt || [])]) { const r = passes(code, l.checks); if (!r.every(x => x.ok)) bad.push(`${key} check rejects a good answer: ${failing(r)}`); }
    (l.alt || []).forEach((code, n) => record(`${key} alternative ${n + 1}`, null, { "Program.cs": code }, l.input));
    if (check.problems(l.ex, "cs")) bad.push(`${key} example flagged: ${check.problems(l.ex, "cs")}`);
    if (passes(l.start, l.checks).every(x => x.ok)) bad.push(key + ": the starting code already passes");
  });
  const p = u.project;
  if (p) p.steps.forEach((s, k) => {
    const files = P.staticSolution(p, k), id = `p${u.n}s${k + 1}`;
    record(id, id, files, s.input);
    const r = passes(Object.values(files).join("\n"), s.checks);
    if (!r.every(x => x.ok)) bad.push(`${id} check rejects the solution: ${failing(r)}`);
    for (const [f, t] of Object.entries(files)) if (check.problems(t, "cs")) bad.push(`${id} ${f} flagged: ${check.problems(t, "cs")}`);
    const before = k ? P.staticSolution(p, k - 1) : p.start;
    if (passes(Object.values(before).join("\n"), s.checks).every(x => x.ok)) bad.push(id + ": passes before the step is done");
  });
}
const results = runCs(jobs);
after.forEach(f => f(results));
const sorted = Object.fromEntries(Object.keys(out).sort().map(k => [k, out[k]]));
const file = "/* Output recorded from real .NET runs by dev/tropcode/tools/verify_cs.mjs --write. Don't edit by hand. */\n(TropPath.recorded = TropPath.recorded || {}).cs = " + JSON.stringify(sorted, null, 1) + ";\n";
if (process.argv[2] === "--write") writeFileSync(dir + "cs-out.js", file);
else if (!bad.length && (!existsSync(dir + "cs-out.js") || readFileSync(dir + "cs-out.js", "utf8") !== file)) bad.push("cs-out.js is out of date: run with --write");
const count = P.paths.cs.reduce((a, u) => a + u.lessons.length, 0);
console.log(`${count} lessons, ${P.paths.cs.filter(u => u.project).length} projects, ${jobs.length} programs compiled and run`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("All good.");
