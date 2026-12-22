#!/usr/bin/env python3
"""Runs every Python path example, lesson solution and project step in real Python,
through the same harness the site uses.   python3 dev/tropcode/tools/verify_py.py"""
import json, os, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../TropCode/js/path"))
DUMP = r"""
const fs = require("fs"), dir = process.argv[1], w = { TropPath: {} };
w.window = w;
const load = f => new Function("window", "TropPath", fs.readFileSync(dir + "/" + f, "utf8"))(w, w.TropPath);
const units = [];
w.TropPath.unit = (lang, u) => units.push(u);
load("py-engine.js");
fs.readdirSync(dir).filter(f => /^py-u\d\.js$/.test(f)).sort().forEach(load);
console.log(JSON.stringify({ harness: w.TropPath.py.HARNESS, units }));
"""
D = json.loads(subprocess.check_output(["node", "-e", DUMP, ROOT]))
RUN = "import json,sys\nd=json.load(sys.stdin)\ng={k:d[k] for k in ('_src','_setup','_tests')}\nlines=d['h'].rstrip().split('\\n')\nexec('\\n'.join(lines[:-1]),g)\nprint(eval(lines[-1],g))\n"

def run(code, checks, inputs):
    payload = dict(h=D["harness"], _src=code, _setup=json.dumps({"inputs": inputs or []}), _tests=json.dumps(checks))
    with tempfile.TemporaryDirectory() as tmp:
        p = subprocess.run([sys.executable, "-c", RUN], input=json.dumps(payload), capture_output=True, text=True, timeout=30, cwd=tmp)
    if p.returncode:
        return {"error": p.stderr[-600:], "tests": [["harness", False, p.stderr[-600:]]]}
    return json.loads(p.stdout)

bad, lessons, steps = [], 0, 0
def fails(r):
    return [f"{t[0]}: {t[2]}" for t in r["tests"] if not t[1]]

for u in D["units"]:
    for i, l in enumerate(u["lessons"]):
        lessons += 1
        where = f"u{u['n']}l{i + 1}"
        ex = run(l["ex"], [], l.get("exInputs") or [])
        if ex["error"]:
            bad.append(f"{where} example: {ex['error']}")
        f = fails(run(l["sol"], l["checks"], l.get("inputs")))
        if f:
            bad.append(f"{where} solution: {f}")
        if not fails(run(l.get("start", ""), l["checks"], l.get("inputs"))):
            bad.append(f"{where} starter already passes")
    p = u.get("project")
    if p:
        code, done = p["start"], []
        for k, s in enumerate(p["steps"]):
            steps += 1
            where = f"p{u['n']} step {k + 1}"
            if not fails(run(code, s["checks"], p.get("inputs"))):
                bad.append(f"{where} passes before the step is done")
            code, done = s["sol"], done + s["checks"]
            f = fails(run(code, done, p.get("inputs")))
            if f:
                bad.append(f"{where} solution: {f}")
print(f"{lessons} lessons, {steps} project steps checked")
print("\n".join(bad) if bad else "All good.")
sys.exit(1 if bad else 0)
