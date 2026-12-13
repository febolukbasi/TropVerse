#!/usr/bin/env python3
"""Verify every TropCode exercise by actually running it, then build site/js/bank.js.

Runtimes used (skip a language with --skip js,java,...):
  Python 3.10+ (this interpreter), Node.js, javac/java (JDK 17+), the .NET 8 SDK (csc), g++ (C++17),
  and Playwright + Chromium for HTML/CSS (pip install playwright && playwright install chromium).

Usage:  python3 tools/verify.py            # verify all and write site/js/bank.js
        python3 tools/verify.py --no-build # verify only
"""
import argparse, contextlib, io, itertools, json, os, re, shutil, subprocess, sys, tempfile, glob
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools", "data"))
LANGS = ["py", "js", "java", "cs", "cpp", "html", "css"]
DATA = {l: __import__(l).DATA for l in LANGS}
errors = []

def err(lang, msg):
    errors.append(f"[{lang}] {msg}")

def norm(s):
    return "\n".join(line.rstrip() for line in s.replace("\r\n", "\n").strip("\n").split("\n")).rstrip()

# ---------------- runners ----------------
def run_py(code):
    ns, buf = {"__name__": "__main__"}, io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(code, "<ex>", "exec"), ns)
        return True, buf.getvalue(), ns, None
    except BaseException as e:
        return False, buf.getvalue(), ns, e

def sh(cmd, cwd, timeout=20, inp=None):
    try:
        p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout, input=inp)
        return p.returncode, p.stdout, p.stderr
    except subprocess.TimeoutExpired:
        return -9, "", "timeout"

def run_js(code):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "m.js"), "w").write(code)
        rc, out, e = sh(["node", "m.js"], d, 10)
        return rc == 0, out, e

def java_src(code):
    if "class Main" in code:
        return "import java.util.*;\n" + code
    return "import java.util.*;\npublic class Main {\npublic static void main(String[] args) throws Exception {\n" + code + "\n}\n}\n"

def run_java(code):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "Main.java"), "w").write(java_src(code))
        rc, out, e = sh(["javac", "-nowarn", "Main.java"], d, 60)
        if rc != 0:
            return False, "", e
        rc, out, e = sh(["java", "-Xss8m", "Main"], d, 20)
        return rc == 0, out, e

def _dotnet_paths():
    """Find csc.dll, the .NET 8 reference assemblies and the runtime version from `dotnet --list-sdks`."""
    csc = ref = runtime = None
    try:
        sdks = subprocess.run(["dotnet", "--list-sdks"], capture_output=True, text=True).stdout.split("\n")
        rts = subprocess.run(["dotnet", "--list-runtimes"], capture_output=True, text=True).stdout.split("\n")
    except FileNotFoundError:
        return None, None, None
    for line in sdks:
        m = re.match(r"(8\.\S+) \[(.+)\]", line.strip())
        if m:
            cand = os.path.join(m.group(2), m.group(1), "Roslyn", "bincore", "csc.dll")
            if os.path.exists(cand):
                csc = cand
                refs = sorted(glob.glob(os.path.join(os.path.dirname(m.group(2)), "packs", "Microsoft.NETCore.App.Ref", "8.*", "ref", "net8.0")))
                if refs: ref = refs[-1]
    for line in rts:
        m = re.match(r"Microsoft\.NETCore\.App (8\.\S+)", line.strip())
        if m: runtime = m.group(1)
    return csc, ref, runtime

CSC, REFDIR, RUNTIME = _dotnet_paths()
GLOBAL_USINGS = "global using System;\nglobal using System.Linq;\nglobal using System.Collections.Generic;\nglobal using System.Threading.Tasks;\n"

def run_cs(code):
    ver = RUNTIME
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "g.cs"), "w").write(GLOBAL_USINGS)
        open(os.path.join(d, "p.cs"), "w").write(code)
        open(os.path.join(d, "a.runtimeconfig.json"), "w").write(json.dumps({"runtimeOptions": {"tfm": "net8.0", "framework": {"name": "Microsoft.NETCore.App", "version": ver}}}))
        refs = [f"-r:{f}" for f in glob.glob(REFDIR + "/*.dll")]
        rc, out, e = sh(["dotnet", CSC, "-nologo", "-nullable:enable", "-langversion:latest", "-out:a.dll", *refs, "g.cs", "p.cs"], d, 90)
        if rc != 0:
            return False, "", out + e
        rc, out, e = sh(["dotnet", "a.dll"], d, 20)
        return rc == 0, out, e

def cpp_src(code):
    if "int main" in code:
        return code if "#include" in code else "#include <bits/stdc++.h>\nusing namespace std;\n" + code
    return "#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n" + code + "\nreturn 0;\n}\n"

def run_cpp(code):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "m.cpp"), "w").write(cpp_src(code))
        rc, out, e = sh(["g++", "-std=c++17", "-O0", "-o", "m", "m.cpp"], d, 90)
        if rc != 0:
            return False, "", e
        rc, out, e = sh(["./m"], d, 10)
        return rc == 0, out, e

RUN = {"js": run_js, "java": run_java, "cs": run_cs, "cpp": run_cpp}

# ---------------- Python ----------------
def verify_py(D):
    for i, q in enumerate(D["oracle"]):
        want = q["opts"][q["ans"]]
        if len(set(q["opts"])) != len(q["opts"]): err("py", f"oracle {i}: duplicate options")
        ok, out, _, e = run_py(q["code"])
        if ok:
            got = norm(out)
            if got != want: err("py", f"oracle {i}: expected {want!r} got {got!r}")
        elif want != f"Error: {type(e).__name__}":
            err("py", f"oracle {i}: raised {type(e).__name__}, answer {want!r}")
    for i, b in enumerate(D["bugs"]):
        fixed = list(b["lines"]); fixed[b["bug"]] = b["fix"]
        if run_py("\n".join(b["lines"]) + "\n" + b["check"])[0]: err("py", f"bug {i}: original passes")
        ok, _, _, e = run_py("\n".join(fixed) + "\n" + b["check"])
        if not ok: err("py", f"bug {i}: fix fails {e!r}")
    for i, f in enumerate(D["blanks"]):
        for a in f["accept"]:
            ok, out, ns, e = run_py(f["code"].replace("____", a))
            ns["OUT"] = out
            try:
                if not ok: raise e
                exec(f["check"], ns)
            except BaseException as ex:
                err("py", f"blank {i} {a!r}: {ex!r}")
    for i, l in enumerate(D["labs"]):
        ok, _, ns, e = run_py(l["solution"] + "\n" + l.get("setup", ""))
        if not ok: err("py", f"lab {i}: {e!r}"); continue
        for call, exp in l["tests"]:
            if eval(call, ns) != eval(exp, ns): err("py", f"lab {i}: {call}")
    for i, o in enumerate(D["order"]):
        order_unique("py", i, o, lambda src: norm(run_py(src)[1]) if run_py(src)[0] else None)
    light = []
    for e, v in D["lightning"]:
        try:
            r = repr(eval(e)); light.append({"e": e, "v": v, "t": r == v, "r": r})
        except Exception as ex:
            err("py", f"lightning {e}: {ex}")
    return light

def order_unique(lang, i, o, run):
    lines = o["lines"]
    if run("\n".join(lines)) != norm(o["expect"]):
        err(lang, f"order {i}: canonical order doesn't print {o['expect']!r}"); return
    if len(lines) > 7: return
    for perm in set(itertools.permutations(lines)):
        if list(perm) == lines: continue
        if run("\n".join(perm)) == norm(o["expect"]):
            err(lang, f"order {i}: alternative order also works: {perm}"); return

# ---------------- compiled / node languages ----------------
def verify_runtime(lang, D):
    run = RUN[lang]
    jobs = []
    for i, q in enumerate(D["oracle"]):
        jobs.append(("oracle", i, q["code"]))
    for i, b in enumerate(D["bugs"]):
        fixed = list(b["lines"]); fixed[b["bug"]] = b["fix"]
        jobs.append(("bug-orig", i, "\n".join(b["lines"])))
        jobs.append(("bug-fix", i, "\n".join(fixed)))
    for i, f in enumerate(D["blanks"]):
        for a in f["accept"]:
            jobs.append(("blank:" + a, i, f["code"].replace("____", a)))
    for i, o in enumerate(D["order"]):
        jobs.append(("order", i, "\n".join(o["lines"])))
    with ThreadPoolExecutor(max_workers=6) as ex:
        results = list(ex.map(lambda j: (j, run(j[2])), jobs))
    for (kind, i, code), (ok, out, e) in results:
        got = norm(out)
        if kind == "oracle":
            q = D["oracle"][i]; want = q["opts"][q["ans"]]
            if len(set(q["opts"])) != len(q["opts"]): err(lang, f"oracle {i}: duplicate options")
            if not ok: err(lang, f"oracle {i}: failed: {e[:300]}")
            elif got != norm(want): err(lang, f"oracle {i}: expected {want!r} got {got!r}")
        elif kind == "bug-orig":
            if ok and got == norm(D["bugs"][i]["expect"]): err(lang, f"bug {i}: original already prints the expected output")
        elif kind == "bug-fix":
            if not ok or got != norm(D["bugs"][i]["expect"]): err(lang, f"bug {i}: fix gives {got!r} ok={ok} {e[:300]}")
        elif kind.startswith("blank:"):
            if not ok or got != norm(D["blanks"][i]["expect"]): err(lang, f"blank {i} {kind[6:]!r}: got {got!r} {e[:300]}")
        elif kind == "order":
            if not ok or got != norm(D["order"][i]["expect"]): err(lang, f"order {i}: got {got!r} {e[:300]}")
    if lang == "js":
        for i, o in enumerate(D["order"]):
            order_unique("js", i, o, lambda src: (lambda r: norm(r[1]) if r[0] else None)(run_js(src)))
    return lightning_runtime(lang, D["lightning"])

def lightning_runtime(lang, items):
    exprs = [e for e, _ in items]
    if lang == "js":
        code = "const repr = x => typeof x === 'string' ? JSON.stringify(x) : Array.isArray(x) ? '[' + x.map(repr).join(', ') + ']' : String(x);\n"
        code += "\n".join(f"console.log(repr({e}));" for e in exprs)
        ok, out, e = run_js(code)
    elif lang == "java":
        ok, out, e = run_java("\n".join(f"System.out.println({x});" for x in exprs))
    elif lang == "cs":
        ok, out, e = run_cs("\n".join(f"Console.WriteLine({x});" for x in exprs))
    elif lang == "cpp":
        ok, out, e = run_cpp("cout << boolalpha;\n" + "\n".join(f"cout << ({x}) << '\\n';" for x in exprs))
    if not ok:
        err(lang, f"lightning program failed: {e[:500]}"); return []
    outs = out.rstrip("\n").split("\n")
    if len(outs) != len(items):
        err(lang, "lightning: output count mismatch"); return []
    return [{"e": e, "v": v, "t": r.strip() == v, "r": r.strip()} for (e, v), r in zip(items, outs)]

def verify_js_labs(D):
    script = """
const labs = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bad = [];
labs.forEach((l, i) => {
  const fn = new Function(l.solution + '\\nreturn (call) => eval(call);');
  const ev = fn();
  for (const [call, exp] of l.tests) { const got = ev(call); if (!eq(got, JSON.parse(exp))) bad.push(i + ': ' + call + ' -> ' + JSON.stringify(got)); }
  const st = new Function(l.starter + '\\nreturn (call) => eval(call);')();
  let pass = 0; for (const [call, exp] of l.tests) { try { if (eq(st(call), JSON.parse(exp))) pass++; } catch (e) {} }
  if (pass === l.tests.length) bad.push(i + ': starter already passes');
});
console.log(JSON.stringify(bad));
"""
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "t.js"), "w").write(script)
        rc, out, e = sh(["node", "t.js"], d, 30, json.dumps(D["labs"]))
    if rc != 0: err("js", "labs: " + e[:400]); return
    for b in json.loads(out): err("js", "lab " + b)

# ---------------- HTML / CSS in Chromium ----------------
HELPERS = """
window.$ = s => document.querySelector(s);
window.$$ = s => Array.from(document.querySelectorAll(s));
window.colorName = el => ({'rgb(255, 0, 0)':'red','rgb(0, 0, 255)':'blue','rgb(0, 128, 0)':'green','rgb(255, 165, 0)':'orange',
  'rgb(128, 0, 128)':'purple','rgb(0, 0, 0)':'black','rgb(255, 99, 71)':'tomato'})[getComputedStyle(el).color] || getComputedStyle(el).color;
"""

def verify_web(lights):
    from playwright.sync_api import sync_playwright
    checker = open(os.path.join(ROOT, "site", "js", "checker.js")).read()
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        def probe(html, expr):
            pg.set_content(f"<!DOCTYPE html><html><head><style>body{{margin:8px}}</style></head><body>{html}</body></html>")
            pg.evaluate("(() => {" + HELPERS + "})()")
            return pg.evaluate(f"(() => {{ try {{ return ({expr}); }} catch (e) {{ return 'ERR ' + e.message; }} }})()")
        for lang in ["html", "css"]:
            D = DATA[lang]
            for i, q in enumerate(D["oracle"]):
                got = probe(q["code"], q["probe"])
                if str(got) != q["opts"][q["ans"]]: err(lang, f"oracle {i}: probe gave {got!r}, answer {q['opts'][q['ans']]!r}")
                if len(set(q["opts"])) != len(q["opts"]): err(lang, f"oracle {i}: duplicate options")
            for i, bg in enumerate(D["bugs"]):
                fixed = list(bg["lines"]); fixed[bg["bug"]] = bg["fix"]
                if probe("\n".join(bg["lines"]), bg["probe"]) is True: err(lang, f"bug {i}: original passes")
                if probe("\n".join(fixed), bg["probe"]) is not True: err(lang, f"bug {i}: fix fails")
            for i, f in enumerate(D["blanks"]):
                for a in f["accept"]:
                    if probe(f["code"].replace("____", a), f["probe"]) is not True: err(lang, f"blank {i} {a!r} fails")
            for i, o in enumerate(D["order"]):
                if probe("\n".join(o["lines"]), o["probe"]) is not True: err(lang, f"order {i}: canonical fails")
            for i, q in enumerate(D["lightning"]):
                if "probe" in q and probe(q["html"], q["probe"]) is not q["t"]: err(lang, f"lightning {i} {q['q']!r}: probe disagrees with t={q['t']}")
            lights[lang] = [{"q": q["q"], "t": q["t"], "why": q["why"]} for q in D["lightning"]]
            for i, l in enumerate(D.get("labs", [])):
                for which in ["solution", "starter"]:
                    src = l[which]
                    markup = f"<style>{src}</style>{l['html']}" if lang == "css" else src
                    pg.set_content("<!DOCTYPE html><html><body><div id='host'></div></body></html>")
                    res = pg.evaluate("""([markup, checker, checks]) => {
                        eval(checker);
                        const host = document.getElementById('host');
                        const root = host.attachShadow({mode: 'open'});
                        root.innerHTML = markup;
                        return TropCheck.run(root, checks);
                    }""", [markup, checker, l["checks"]])
                    passed = all(r["ok"] for r in res)
                    if which == "solution" and not passed: err(lang, f"lab {i}: solution fails {[r['label'] for r in res if not r['ok']]}")
                    if which == "starter" and passed: err(lang, f"lab {i}: starter already passes")
        b.close()

# ---------------- build ----------------
def export(lights):
    bank = {}
    for lang in LANGS:
        D = DATA[lang]
        def ids(prefix, items, drop=()):
            out = []
            for n, it in enumerate(items):
                it = {k: v for k, v in it.items() if k not in drop}
                it["id"] = f"{lang}-{prefix}{n+1}"
                if lang in ("java", "cpp") and "code" in it:
                    it["ctx"] = "" if ("class Main" in it["code"] or "int main" in it["code"]) else "inside main()"
                out.append(it)
            return out
        entry = {
            "oracle": ids("o", D["oracle"], ("probe",)),
            "bugs": ids("b", D["bugs"], ("check", "probe", "expect")),
            "blanks": ids("f", D["blanks"], ("check", "probe", "expect")),
            "order": ids("r", D["order"], ("probe",)),
            "lightning": lights[lang],
            "terms": D["terms"],
            "lessons": ids("n", D["lessons"]),
        }
        for b in entry["bugs"]:
            if lang in ("java", "cpp"):
                b["ctx"] = "" if any("class Main" in l or "int main" in l for l in b["lines"]) else "inside main()"
        for o in entry["order"]:
            if lang in ("java", "cpp"): o["ctx"] = "inside main()"
        if "labs" in D: entry["labs"] = ids("l", D["labs"])
        bank[lang] = entry
    js = "/* Generated by tools/verify.py. Do not edit by hand: edit tools/data/*.py and re-run. */\nwindow.TROP_BANK = " + json.dumps(bank, ensure_ascii=False).replace("<", "\\u003c") + ";\n"
    open(os.path.join(ROOT, "site", "js", "bank.js"), "w").write(js)
    counts = {l: {k: len(v) for k, v in bank[l].items()} for l in LANGS}
    return counts

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip", default="")
    ap.add_argument("--no-build", action="store_true")
    a = ap.parse_args()
    skip = set(filter(None, a.skip.split(",")))
    lights = {}
    for lang in LANGS:
        if lang in ("html", "css"): continue
        if lang in skip:
            lights[lang] = []; print("skipped", lang); continue
        print("verifying", lang, flush=True)
        if lang == "py":
            lights["py"] = verify_py(DATA["py"])
        else:
            lights[lang] = verify_runtime(lang, DATA[lang])
            if lang == "js": verify_js_labs(DATA["js"])
    if not ({"html", "css"} & skip):
        print("verifying html, css", flush=True)
        verify_web(lights)
    if errors:
        print("\n".join(errors)); print(f"{len(errors)} problem(s)"); sys.exit(1)
    print("All exercises verified.")
    if skip and not a.no_build:
        print("Not building bank.js because some languages were skipped."); sys.exit(0)
    if not a.no_build:
        for l, c in export(lights).items():
            print(l, c)
