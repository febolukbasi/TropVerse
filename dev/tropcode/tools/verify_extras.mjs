// Proves the extra projects (path/<lang>-x.js). Java, C++ and C# solutions are compiled and run, and their output
// recorded into path/extra-out.js with --write. Python, JavaScript, HTML and CSS steps run through the real
// checks in Chromium (Python checks run with the local python3).
//   node dev/tropcode/tools/verify_extras.mjs [--write]     (needs javac, g++, dotnet, python3, playwright)
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { execFileSync, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const dir = "TropCode/js/path/", bad = [], out = {};

/* ---------- compiled languages ---------- */
const ctx = vm.createContext({ console });
ctx.window = ctx.globalThis = ctx;
ctx.TropPath = { paths: {}, extras: {}, unit(lang, u) { (this.paths[lang] = this.paths[lang] || []).push(u); }, view() {}, stop() {}, extra(lang, list) { this.extras[lang] = list; } };
for (const f of ["static-check", "cpp-check", "cs-check", "java-u1", "cs-u1", "cpp-u1", "static", "java-x", "cs-x", "cpp-x"]) vm.runInContext(readFileSync(dir + f + ".js", "utf8"), ctx, { filename: f });
const P = ctx.TropPath;
const run = (cmd, args, cwd, input) => execFileSync(cmd, args, { cwd, input: input || "", stdio: "pipe", timeout: 180000, env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" } }).toString();
const csDir = mkdtempSync(join(tmpdir(), "xcs-"));
run("dotnet", ["new", "console", "-o", "app"], csDir);
const build = {
  java(files, input) { const d = mkdtempSync(join(tmpdir(), "xj-")); try { for (const [f, t] of Object.entries(files)) writeFileSync(join(d, f), t); run("javac", ["-Xlint:all", "-Werror", ...Object.keys(files)], d); return run("java", ["Main"], d, input); } finally { rmSync(d, { recursive: true, force: true }); } },
  cpp(files, input) { const d = mkdtempSync(join(tmpdir(), "xc-")); try { for (const [f, t] of Object.entries(files)) writeFileSync(join(d, f), t); run("g++", ["-std=c++17", "-Wall", "-Wextra", "-Wpedantic", "-Werror", "-fsanitize=address,undefined", "-fno-sanitize-recover=all", ...Object.keys(files).filter(f => f.endsWith(".cpp")), "-o", "app"], d); return run("./app", [], d, input); } finally { rmSync(d, { recursive: true, force: true }); } },
  cs(files, input) { const d = join(csDir, "app"); for (const [f, t] of Object.entries(files)) writeFileSync(join(d, f), t); run("dotnet", ["build", "-warnaserror", "-o", "bin/x"], d); return run("dotnet", ["bin/x/app.dll"], d, input); },
};
let programs = 0;
for (const lang of ["java", "cpp", "cs"]) {
  P.extras[lang].forEach((p, x) => p.steps.forEach((s, k) => {
    const files = P.staticSolution(p, k), id = `${lang} px${x + 1}s${k + 1}`;
    try { (out[lang] = out[lang] || {})[`px${x + 1}s${k + 1}`] = build[lang](files, s.input).replace(/\r/g, ""); programs++; }
    catch (e) { bad.push(id + ": " + String(e.stdout || "") + String(e.stderr || e.message).slice(0, 600)); }
    const failing = P.staticCheck.run(Object.values(files).join("\n"), s.checks, lang).filter(r => !r.ok);
    if (failing.length) bad.push(id + " check rejects the solution: " + failing.map(r => r.label + " " + r.msg).join("; "));
    for (const [f, t] of Object.entries(files)) if (P.staticCheck.problems(t, lang)) bad.push(`${id} ${f} flagged: ${P.staticCheck.problems(t, lang)}`);
    const before = k ? P.staticSolution(p, k - 1) : p.start;
    if (P.staticCheck.run(Object.values(before).join("\n"), s.checks, lang).every(r => r.ok)) bad.push(id + ": passes before the step is done");
  }));
}
rmSync(csDir, { recursive: true, force: true });
const file = "/* Output of the extra projects, recorded from real runs by dev/tropcode/tools/verify_extras.mjs --write. Don't edit by hand. */\n" +
  Object.entries(out).map(([l, o]) => `Object.assign((TropPath.recorded = TropPath.recorded || {}).${l} = TropPath.recorded.${l} || {}, ${JSON.stringify(o, null, 1)});\n`).join("");
if (process.argv[2] === "--write") writeFileSync(dir + "extra-out.js", file);
else if (!bad.length && readFileSync(dir + "extra-out.js", "utf8") !== file) bad.push("extra-out.js is out of date: run with --write");

/* ---------- Python, JavaScript, HTML, CSS in the browser ---------- */
const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.exposeFunction("runPython", (code, tests, setup, harness) => {
  const script = "import sys, json\nd = json.load(sys.stdin)\nns = {'_src': d[0], '_tests': json.dumps(d[1]), '_setup': d[2]}\nbody = d[3].rstrip().rsplit('\\n', 1)\nexec(body[0], ns)\nprint(eval(body[1], ns))\n";
  return { result: JSON.parse(run("python3", ["-I", "-c", script], tmpdir(), JSON.stringify([code, tests, setup, harness]))) };
});
await page.route("http://tp.test/**", r => r.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><body></body>" }));
await page.goto("http://tp.test/");
for (const f of ["acorn.min", "engine", "py-engine", "py-x", "js-x", "html-x", "css-x"]) await page.addScriptTag({ content: readFileSync(dir + f + ".js", "utf8") });
const web = await page.evaluate(async () => {
  const P = window.TropPath, bad = [];
  P.runPy = window.runPython;
  let steps = 0;
  for (const lang of ["py", "js", "html", "css"]) for (const u of P.extras[lang]) {
    const p = u.project;
    let files = { html: p.html || "", css: p.css || "", js: p.start || "" };
    for (const [k, s] of p.steps.entries()) {
      const before = { ...files };
      files = { ...files, ...(s.files || {}), ...(s.sol ? { js: s.sol } : {}) };
      const item = f => lang === "py" ? { lang: "py", inputs: p.inputs } : { html: f.html, css: f.css };
      const all = p.steps.slice(0, k + 1).flatMap(x => x.checks);
      const res = await P.runChecks(item(files), files.js, all);
      const failed = res.filter(r => !r.ok);
      if (failed.length || res.length !== all.length) bad.push(`${lang} ${u.n}s${k + 1}: ` + failed.map(r => r.label + ": " + r.msg).join(" | "));
      if ((await P.runChecks(item(before), before.js, s.checks)).every(r => r.ok)) bad.push(`${lang} ${u.n}s${k + 1}: passes before the step is done`);
      steps++;
    }
  }
  return { bad, steps };
});
await browser.close();
bad.push(...web.bad);
console.log(`${programs} programs compiled and run, ${web.steps} browser and Python steps`);
console.log(bad.join("\n") || "All good.");
process.exit(bad.length ? 1 : 0);
