// Proves every C++ exercise with a real compiler.  node dev/tropcode/tools/verify_cpp_practice.mjs
// Oracle: the marked answer is the real output. Fill the Gap: every accepted answer works.
// Bug Hunt: broken before, right after the fix. Code Order: the right order works and no other order does.
// Code that is meant to be right compiles with warnings as errors and runs under the sanitizers.
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFile, execFileSync } from "node:child_process";
import { tmpdir, cpus } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const dir = "TropCode/js/practice/";
const ctx = vm.createContext({ console });
ctx.window = ctx;
const empty = () => ({ oracle: [], bugs: [], blanks: [], order: [] });
ctx.TROP_BANK = { js: empty(), cpp: empty() };
for (const f of ["core.js", ...readdirSync(dir).filter(f => /^cpp-\d\.js$/.test(f)).sort()]) vm.runInContext(readFileSync(dir + f, "utf8"), ctx);
const bank = ctx.TROP_BANK.cpp, P = ctx.TropPractice;

const work = mkdtempSync(join(tmpdir(), "cp-"));
const HEADERS = "algorithm cassert cctype cmath fstream functional iomanip iostream map memory numeric optional sstream stdexcept string vector".split(" ");
writeFileSync(join(work, "all.h"), HEADERS.map(h => `#include <${h}>`).join("\n") + "\n");
const STRICT = ["-std=c++17", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-fsanitize=address,undefined", "-fno-sanitize-recover=all"];
const LOOSE = ["-std=c++17", "-w"];
/* a precompiled header for each set of flags, so thousands of small programs stay quick */
const pch = (name, flags) => { writeFileSync(join(work, name), readFileSync(join(work, "all.h"))); execFileSync("g++", [...flags, "-x", "c++-header", join(work, name), "-o", join(work, name + ".gch")]); };
pch("strict.h", STRICT); pch("loose.h", LOOSE);

/* the same wrapping a learner is told about: snippets run inside main(); anything above "// in main:" sits outside it */
function program(code) {
  if (/int main\(/.test(code)) return "using namespace std;\n" + code;
  const at = code.indexOf("// in main:"), above = at < 0 ? "" : code.slice(0, at).trim(), body = at < 0 ? code : code.slice(at);
  return "using namespace std;\n" + above + "\nint main() {\n" + body + "\n}\n";
}
const jobs = new Map(); // program text -> { strict, ok, out, err }
const add = (code, strict) => { const p = program(code), j = jobs.get(p) || {}; j.strict = j.strict || strict; jobs.set(p, j); return j; };
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const tests = [], bad = [];
const show = r => r.ok ? JSON.stringify(r.out) : "an error (" + r.err + ")";
for (const kind of ["oracle", "blanks", "bugs", "order"]) for (const x of bank[kind]) {
  const id = `${x.lesson} ${kind} ${x.id.split("-").pop()}`;
  if (!x.why || x.why.length < 12) bad.push(id + ": needs a real explanation");
  if (kind === "oracle") {
    if (x.opts.length !== 4 || new Set(x.opts).size !== 4) bad.push(id + ": needs 4 different options");
    const error = x.opts[x.ans] === "An error", r = add(x.code, !error);
    tests.push(() => { const real = r.ok ? r.out : "An error"; if (x.opts[x.ans] !== real) bad.push(`${id}: answer ${JSON.stringify(x.opts[x.ans])} but gives ${show(r)}`); });
  } else if (kind === "blanks") {
    if (x.code.split("____").length !== 2) bad.push(id + ": needs exactly one gap");
    for (const a of x.accept) { const r = add(x.code.replace("____", () => a), true); tests.push(() => { if (!r.ok || r.out !== x.expect) bad.push(`${id}: "${a}" gives ${show(r)}, not ${JSON.stringify(x.expect)}`); }); }
  } else if (kind === "bugs") {
    const before = add(x.lines.join("\n"), false), fixed = x.lines.slice(); fixed[x.bug] = x.fix;
    const after = add(fixed.join("\n"), true);
    tests.push(() => {
      if (before.ok && before.out === x.expect) bad.push(id + ": already works before the fix");
      if (!after.ok || after.out !== x.expect) bad.push(`${id}: fixed gives ${show(after)}, not ${JSON.stringify(x.expect)}`);
    });
  } else {
    if (x.lines.length > 5) { bad.push(id + ": too many lines to order"); continue; }
    const right = x.lines.join("\n"), r = add(right, true);
    const others = [...new Set(perms(x.lines).map(p => p.join("\n")))].filter(c => c !== right).map(c => [c, add(c, false)]);
    tests.push(() => {
      if (!r.ok || r.out !== x.expect) bad.push(`${id}: gives ${show(r)}, not ${JSON.stringify(x.expect)}`);
      const also = others.find(([, m]) => m.ok && m.out === x.expect);
      if (also) bad.push(`${id}: another order also works: ${JSON.stringify(also[0])}`);
    });
  }
}
const sh = (cmd, args) => new Promise(done => execFile(cmd, args, { cwd: work, timeout: 10000, maxBuffer: 1 << 22 }, (e, o, se) => done({ ok: !e, out: o, err: se })));
const list = [...jobs];
let at = 0;
await Promise.all([...Array(cpus().length)].map(async () => {
  while (at < list.length) {
    const n = at++, [code, j] = list[n], src = `p${n}.cpp`, exe = `./p${n}`;
    writeFileSync(join(work, src), code);
    const c = await new Promise(done => execFile("g++", [...(j.strict ? STRICT : LOOSE), "-include", j.strict ? "strict.h" : "loose.h", src, "-o", exe], { cwd: work, timeout: 120000 }, (e, o, se) => done({ ok: !e, err: se })));
    const r = c.ok ? await sh(exe, []) : c;
    j.ok = r.ok; j.out = (r.out || "").replace(/\n$/, ""); j.err = (r.err || "").split("\n").filter(l => /error|runtime/.test(l)).slice(0, 2).join(" | ");
    rmSync(join(work, exe), { force: true });
  }
}));
tests.forEach(t => t());
rmSync(work, { recursive: true, force: true });
const count = {};
for (const [lesson, set] of Object.entries(P.lessons)) if (lesson.startsWith("cpp-") && set.length !== 8) bad.push(`${lesson} has ${set.length} exercises`);
for (const k in bank) count[k] = bank[k].length;
console.log(`${Object.values(count).reduce((a, b) => a + b)} exercises ${JSON.stringify(count)}, ${list.length} programs compiled`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("All good.");
