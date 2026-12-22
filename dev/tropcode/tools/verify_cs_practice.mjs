// Proves every C# exercise with a real .NET SDK.  node dev/tropcode/tools/verify_cs_practice.mjs
// Oracle: the marked answer is the real output. Fill the Gap: every accepted answer works.
// Bug Hunt: broken before, right after the fix. Code Order: the right order works and no other order does.
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { runCs } from "./cs_run.mjs";

const dir = "TropCode/js/practice/";
const ctx = vm.createContext({ console });
ctx.window = ctx;
ctx.TROP_BANK = { js: { oracle: [], bugs: [], blanks: [], order: [] }, cs: { oracle: [], bugs: [], blanks: [], order: [] } };
for (const f of ["core.js", ...readdirSync(dir).filter(f => /^cs-\d\.js$/.test(f)).sort()]) vm.runInContext(readFileSync(dir + f, "utf8"), ctx);
const bank = ctx.TROP_BANK.cs, P = ctx.TropPractice;

const jobs = [], tests = [], bad = [], seen = new Map();
let results;
const add = code => {
  if (!seen.has(code)) { seen.set(code, jobs.length); jobs.push({ id: String(jobs.length), files: { "Program.cs": code }, input: "" }); }
  return String(seen.get(code));
};
const got = n => ({ ok: results[n].ok, out: results[n].out.replace(/\n$/, "") });
const show = r => r.ok ? JSON.stringify(r.out) : "an error";
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
for (const kind of ["oracle", "blanks", "bugs", "order"]) for (const x of bank[kind]) {
  const id = `${x.lesson} ${kind} ${x.id.split("-").pop()}`;
  if (!x.why || x.why.length < 12) bad.push(id + ": needs a real explanation");
  if (kind === "oracle") {
    if (x.opts.length !== 4 || new Set(x.opts).size !== 4) bad.push(id + ": needs 4 different options");
    const n = add(x.code);
    tests.push(() => { const r = got(n), real = r.ok ? r.out : "An error"; if (x.opts[x.ans] !== real) bad.push(`${id}: answer ${JSON.stringify(x.opts[x.ans])} but prints ${JSON.stringify(real)} ${results[n].err}`); });
  } else if (kind === "blanks") {
    if (x.code.split("____").length !== 2) bad.push(id + ": needs exactly one gap");
    for (const a of x.accept) { const n = add(x.code.replace("____", () => a)); tests.push(() => { const r = got(n); if (!r.ok || r.out !== x.expect) bad.push(`${id}: "${a}" gives ${show(r)}, not ${JSON.stringify(x.expect)} ${results[n].err}`); }); }
  } else if (kind === "bugs") {
    const before = add(x.lines.join("\n")), fixed = x.lines.slice(); fixed[x.bug] = x.fix;
    const after = add(fixed.join("\n"));
    tests.push(() => {
      if (got(before).ok && got(before).out === x.expect) bad.push(id + ": already works before the fix");
      const r = got(after); if (!r.ok || r.out !== x.expect) bad.push(`${id}: fixed gives ${show(r)}, not ${JSON.stringify(x.expect)} ${results[after].err}`);
    });
  } else {
    if (x.lines.length > 5) { bad.push(id + ": too many lines to order"); continue; }
    const right = x.lines.join("\n"), n = add(right);
    const others = [...new Set(perms(x.lines).map(p => p.join("\n")))].filter(c => c !== right).map(c => [c, add(c)]);
    tests.push(() => {
      const r = got(n); if (!r.ok || r.out !== x.expect) bad.push(`${id}: gives ${show(r)}, not ${JSON.stringify(x.expect)} ${results[n].err}`);
      const also = others.find(([, m]) => got(m).ok && got(m).out === x.expect);
      if (also) bad.push(`${id}: another order also works: ${JSON.stringify(also[0])}`);
    });
  }
}
results = runCs(jobs);
tests.forEach(t => t());
const count = {};
for (const [lesson, set] of Object.entries(P.lessons)) if (lesson.startsWith("cs-") && set.length !== 8) bad.push(`${lesson} has ${set.length} exercises`);
for (const k in bank) count[k] = bank[k].length;
console.log(`${Object.values(count).reduce((a, b) => a + b)} exercises ${JSON.stringify(count)}, ${jobs.length} programs run`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("All good.");
