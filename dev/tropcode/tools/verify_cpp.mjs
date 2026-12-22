// Proves the C++ path with a real compiler.  node dev/tropcode/tools/verify_cpp.mjs [--write]
// Every example, solution and alternative compiles with warnings as errors and runs under AddressSanitizer and
// UndefinedBehaviorSanitizer; every task check passes on the solutions and fails on the starting code.
// --write records the real output into TropCode/js/path/cpp-out.js.
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { tmpdir, cpus } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const dir = "TropCode/js/path/";
const ctx = vm.createContext({ console });
ctx.window = ctx.globalThis = ctx;
ctx.TropPath = { paths: {}, unit(lang, u) { (this.paths[lang] = this.paths[lang] || []).push(u); }, view() {}, stop() {} };
for (const f of ["static-check.js", "cpp-check.js", ...readdirSync(dir).filter(f => /^cpp-u\d+\.js$/.test(f)).sort(), ...(existsSync(dir + "cpp-p.js") ? ["cpp-p.js"] : []), "static.js"]) vm.runInContext(readFileSync(dir + f, "utf8"), ctx);
const P = ctx.TropPath, check = P.staticCheck, bad = [], out = {};
const FLAGS = ["-std=c++17", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"];

const sh = (cmd, args, cwd, input) => new Promise(done => {
  const c = execFile(cmd, args, { cwd, timeout: 120000 }, (e, o, se) => done({ ok: !e, out: o, err: se }));
  c.stdin.end(input || "");
});
async function cpp(files, input) {
  const d = mkdtempSync(join(tmpdir(), "cv-"));
  try {
    for (const [f, text] of Object.entries(files)) writeFileSync(join(d, f), text);
    const c = await sh("g++", [...FLAGS, ...Object.keys(files).filter(f => f.endsWith(".cpp")), "-o", "app"], d);
    if (!c.ok) return { ok: false, err: c.err };
    return await sh("./app", [], d, input);
  } finally { rmSync(d, { recursive: true, force: true }); }
}
const jobs = [];
const record = (id, key, files, input) => jobs.push(async () => {
  const r = await cpp(files, input);
  if (!r.ok) bad.push(id + ": " + r.err.split("\n").filter(l => /error|warning|runtime|Sanitizer/.test(l)).slice(0, 4).join(" | "));
  else if (key) out[key] = r.out.replace(/\r/g, "");
});
const failing = res => res.filter(r => !r.ok).map(r => r.label + " (" + r.msg + ")").join("; ");
const run = (code, checks) => check.run(code, checks, "cpp");

for (const u of P.paths.cpp) {
  if (u.lessons.length !== 10) bad.push(`unit ${u.n} has ${u.lessons.length} lessons`);
  u.lessons.forEach((l, i) => {
    const key = `u${u.n}l${i + 1}`;
    record(key + " example", key + ".ex", { "main.cpp": l.ex }, l.exIn);
    record(key + " solution", key, { "main.cpp": l.sol }, l.input);
    for (const code of [l.sol, ...(l.alt || [])]) { const r = run(code, l.checks); if (!r.every(x => x.ok)) bad.push(`${key} check rejects a good answer: ${failing(r)}`); }
    (l.alt || []).forEach((code, n) => record(`${key} alternative ${n + 1}`, null, { "main.cpp": code }, l.input));
    if (check.problems(l.ex, "cpp")) bad.push(`${key} example flagged: ${check.problems(l.ex, "cpp")}`);
    if (run(l.start, l.checks).every(x => x.ok)) bad.push(key + ": the starting code already passes");
  });
  const p = u.project;
  if (p) p.steps.forEach((s, k) => {
    const files = P.staticSolution(p, k), id = `p${u.n}s${k + 1}`;
    record(id, id, files, s.input);
    const r = run(Object.values(files).join("\n"), s.checks);
    if (!r.every(x => x.ok)) bad.push(`${id} check rejects the solution: ${failing(r)}`);
    for (const [f, t] of Object.entries(files)) if (check.problems(t, "cpp")) bad.push(`${id} ${f} flagged: ${check.problems(t, "cpp")}`);
    const before = k ? P.staticSolution(p, k - 1) : p.start;
    if (run(Object.values(before).join("\n"), s.checks).every(x => x.ok)) bad.push(id + ": passes before the step is done");
  });
}
let at = 0;
await Promise.all([...Array(cpus().length)].map(async () => { while (at < jobs.length) await jobs[at++](); }));
const sorted = Object.fromEntries(Object.keys(out).sort().map(k => [k, out[k]]));
const file = "/* Output recorded from real g++ runs by dev/tropcode/tools/verify_cpp.mjs --write. Don't edit by hand. */\n(TropPath.recorded = TropPath.recorded || {}).cpp = " + JSON.stringify(sorted, null, 1) + ";\n";
if (process.argv[2] === "--write") writeFileSync(dir + "cpp-out.js", file);
else if (!bad.length && readFileSync(dir + "cpp-out.js", "utf8") !== file) bad.push("cpp-out.js is out of date: run with --write");
const count = P.paths.cpp.reduce((a, u) => a + u.lessons.length, 0);
console.log(`${count} lessons, ${P.paths.cpp.filter(u => u.project).length} projects, ${jobs.length} programs compiled and run`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("All good.");
