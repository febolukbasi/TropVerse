// Proves the Java path with a real JDK.  node dev/tropcode/tools/verify_java.mjs [--write]
// Every example, solution and alternative compiles and runs; every task check passes on the solutions
// and fails on the starting code. --write records the real output into TropCode/js/path/java-out.js.
import { readFileSync, writeFileSync, readdirSync, mkdtempSync } from "node:fs";
import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const dir = "TropCode/js/path/";
const ctx = vm.createContext({ console });
ctx.window = ctx.globalThis = ctx;
ctx.TropPath = { paths: {}, unit(lang, u) { (this.paths[lang] = this.paths[lang] || []).push(u); }, view() {}, stop() {} };
for (const f of ["static-check.js", ...readdirSync(dir).filter(f => /^java-(u\d+|p)\.js$/.test(f)).sort((a, b) => (a === "java-p.js") - (b === "java-p.js") || a.localeCompare(b))]) vm.runInContext(readFileSync(dir + f, "utf8"), ctx);
vm.runInContext(readFileSync(dir + "static.js", "utf8"), ctx);
const P = ctx.TropPath, check = P.staticCheck, bad = [], out = {};

const sh = (cmd, args, cwd, input) => new Promise(done => {
  const c = execFile(cmd, args, { cwd, timeout: 60000 }, (e, o, se) => done({ ok: !e, out: o, err: se }));
  c.stdin.end(input || "");
});
export async function java(files, input) {
  const d = mkdtempSync(join(tmpdir(), "jv-"));
  for (const [f, text] of Object.entries(files)) writeFileSync(join(d, f), text);
  const c = await sh("javac", ["-J-XX:TieredStopAtLevel=1", ...Object.keys(files).filter(f => f.endsWith(".java"))], d);
  if (!c.ok) return { ok: false, err: c.err };
  return sh("java", ["-XX:TieredStopAtLevel=1", "Main"], d, input);
}
const jobs = [];
const each = (fn) => jobs.push(fn);
const record = (id, key, files, input) => each(async () => {
  const r = await java(files, input);
  if (!r.ok) bad.push(id + ": " + r.err.split("\n").filter(l => !l.startsWith("Picked up")).slice(0, 4).join(" | "));
  else if (key) out[key] = r.out.replace(/\r/g, "");
});
const failing = res => res.filter(r => !r.ok).map(r => r.label + " (" + r.msg + ")").join("; ");

for (const u of P.paths.java) {
  u.lessons.forEach((l, i) => {
    const key = `u${u.n}l${i + 1}`;
    record(key + " example", key + ".ex", { "Main.java": l.ex }, l.exIn);
    record(key + " solution", key, { "Main.java": l.sol }, l.input);
    for (const code of [l.sol, ...(l.alt || [])]) { const r = check.run(code, l.checks); if (!r.every(x => x.ok)) bad.push(`${key} check rejects a good answer: ${failing(r)}`); }
    (l.alt || []).forEach((code, n) => record(`${key} alternative ${n + 1}`, null, { "Main.java": code }, l.input));
    if (check.problems(l.ex)) bad.push(`${key} example flagged: ${check.problems(l.ex)}`);
    if (check.run(l.start, l.checks).every(x => x.ok)) bad.push(key + ": the starting code already passes");
  });
  const p = u.project;
  if (p) p.steps.forEach((s, k) => {
    const files = P.staticSolution(p, k), id = `p${u.n}s${k + 1}`;
    record(id, id, files, s.input);
    const r = check.run(Object.values(files).join("\n"), s.checks);
    if (!r.every(x => x.ok)) bad.push(`${id} check rejects the solution: ${failing(r)}`);
    for (const [f, t] of Object.entries(files)) if (check.problems(t)) bad.push(`${id} ${f} flagged: ${check.problems(t)}`);
    const before = k ? P.staticSolution(p, k - 1) : p.start;
    if (check.run(Object.values(before).join("\n"), s.checks).every(x => x.ok)) bad.push(id + ": passes before the step is done");
  });
}
let at = 0;
await Promise.all([...Array(4)].map(async () => { while (at < jobs.length) await jobs[at++](); }));
const sorted = Object.fromEntries(Object.keys(out).sort().map(k => [k, out[k]]));
const file = "/* Output recorded from real JDK runs by dev/tropcode/tools/verify_java.mjs --write. Don't edit by hand. */\n(TropPath.recorded = TropPath.recorded || {}).java = " + JSON.stringify(sorted, null, 1) + ";\n";
if (process.argv[2] === "--write") writeFileSync(dir + "java-out.js", file);
else if (!bad.length && readFileSync(dir + "java-out.js", "utf8") !== file) bad.push("java-out.js is out of date: run with --write");
const count = P.paths.java.reduce((a, u) => a + u.lessons.length, 0);
console.log(`${count} lessons, ${P.paths.java.filter(u => u.project).length} projects, ${jobs.length} programs compiled and run`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("All good.");
