// Proves every Java exercise with a real JDK.  node dev/tropcode/tools/verify_java_practice.mjs
// Oracle: the marked answer is the real output. Fill the Gap: every accepted answer works.
// Bug Hunt: broken before, right after the fix. Code Order: the right order works and no other order does.
import { readFileSync, readdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const dir = "TropCode/js/practice/";
const ctx = vm.createContext({ console });
ctx.window = ctx;
ctx.TROP_BANK = { js: { oracle: [], bugs: [], blanks: [], order: [] }, java: { oracle: [], bugs: [], blanks: [], order: [] } };
for (const f of ["core.js", ...readdirSync(dir).filter(f => /^java-\d\.js$/.test(f)).sort()]) vm.runInContext(readFileSync(dir + f, "utf8"), ctx);
const bank = ctx.TROP_BANK.java, P = ctx.TropPractice;

/* the same wrapping a learner is told about: snippets run inside main(); anything above "// in main:" sits outside it */
function program(code) {
  if (/class Main\b/.test(code)) return code;
  const at = code.indexOf("// in main:"), above = at < 0 ? "" : code.slice(0, at).trim(), body = at < 0 ? code : code.slice(at);
  const types = /^(abstract |final )?(class|record|enum|interface)\b/.test(above);
  return "import java.util.*;\nimport java.util.stream.*;\nimport java.time.*;\n" + (types ? above + "\n" : "") + "public class Main {\n" + (types ? "" : above + "\n") + "public static void main(String[] args) throws Exception {\n" + body + "\n}\n}\n";
}
const programs = [], results = {};
const add = code => { programs.push(program(code)); return programs.length - 1; };
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const tests = [], bad = [];
for (const kind of ["oracle", "blanks", "bugs", "order"]) for (const x of bank[kind]) {
  const id = `${x.lesson} ${kind} ${x.id.split("-").pop()}`;
  if (!x.why || x.why.length < 12) bad.push(id + ": needs a real explanation");
  if (kind === "oracle") {
    if (x.opts.length !== 4 || new Set(x.opts).size !== 4) bad.push(id + ": needs 4 different options");
    const n = add(x.code);
    tests.push(() => { const r = results[n], real = r.ok ? r.out : "An error"; if (x.opts[x.ans] !== real) bad.push(`${id}: answer ${JSON.stringify(x.opts[x.ans])} but prints ${JSON.stringify(real)}`); });
  } else if (kind === "blanks") {
    if (x.code.split("____").length !== 2) bad.push(id + ": needs exactly one gap");
    for (const a of x.accept) { const n = add(x.code.replace("____", () => a)); tests.push(() => { const r = results[n]; if (!r.ok || r.out !== x.expect) bad.push(`${id}: "${a}" gives ${r.ok ? JSON.stringify(r.out) : "an error"}, not ${JSON.stringify(x.expect)}`); }); }
  } else if (kind === "bugs") {
    const before = add(x.lines.join("\n")), fixed = x.lines.slice(); fixed[x.bug] = x.fix;
    const after = add(fixed.join("\n"));
    tests.push(() => {
      if (results[before].ok && results[before].out === x.expect) bad.push(id + ": already works before the fix");
      const r = results[after]; if (!r.ok || r.out !== x.expect) bad.push(`${id}: fixed gives ${r.ok ? JSON.stringify(r.out) : "an error"}, not ${JSON.stringify(x.expect)}`);
    });
  } else {
    if (x.lines.length > 5) { bad.push(id + ": too many lines to order"); continue; }
    const right = x.lines.join("\n"), n = add(right);
    const others = [...new Set(perms(x.lines).map(p => p.join("\n")))].filter(c => c !== right).map(c => [c, add(c)]);
    tests.push(() => {
      const r = results[n]; if (!r.ok || r.out !== x.expect) bad.push(`${id}: gives ${r.ok ? JSON.stringify(r.out) : "an error"}, not ${JSON.stringify(x.expect)}`);
      const also = others.find(([, m]) => results[m].ok && results[m].out === x.expect);
      if (also) bad.push(`${id}: another order also works: ${JSON.stringify(also[0])}`);
    });
  }
}
const work = mkdtempSync(join(tmpdir(), "jp-"));
execFileSync("javac", ["-d", work, "dev/tropcode/tools/CheckJava.java"], { stdio: "pipe" });
writeFileSync(join(work, "in"), programs.map((p, i) => i + "\u0002" + p).join("\u0001"));
const out = execFileSync("java", ["-cp", work, "CheckJava", join(work, "in")], { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] }).toString();
for (const line of out.trim().split("\n")) { const [n, ok, b] = line.split(" "); results[n] = { ok: ok === "ok", out: Buffer.from(b || "", "base64").toString().replace(/\n$/, "") }; }
tests.forEach(t => t());
const count = {};
for (const [lesson, set] of Object.entries(P.lessons)) if (lesson.startsWith("java-") && set.length !== 8) bad.push(`${lesson} has ${set.length} exercises`);
for (const k in bank) count[k] = bank[k].length;
console.log(`${Object.values(count).reduce((a, b) => a + b)} exercises ${JSON.stringify(count)}, ${programs.length} programs run`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("All good.");
