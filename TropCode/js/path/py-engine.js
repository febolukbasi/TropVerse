/* Python for the learning path. Code runs in the same Pyodide worker as the Code Lab, which is
   stopped after 8 seconds so an endless loop can't freeze the page. Each check is [label, Python]. */
(function () {
"use strict";
const P = window.TropPath = window.TropPath || {};
const HARNESS = String.raw`
import json, traceback, contextlib, os, tempfile
os.chdir(tempfile.mkdtemp())  # a fresh folder, so files from an earlier run can't count

class _Miss(Exception):
    pass

class _Out:
    def __init__(self):
        self.parts, self.size = [], 0
    def write(self, s):
        self.size += len(s)
        if self.size > 40000:
            raise RuntimeError("Your program printed far too much. Is there an endless loop?")
        self.parts.append(s)
        return len(s)
    def flush(self):
        pass
    def value(self):
        return "".join(self.parts)

def _explain(e):
    line = None
    if isinstance(e, SyntaxError) and e.filename == "main.py":
        line, text = e.lineno, type(e).__name__ + ": " + str(e.msg)
    else:
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == "main.py":
                line = f.lineno
        text = "".join(traceback.format_exception_only(type(e), e)).strip()
    return text + (" (line %d)" % line if line else "")

def _run(src, inputs):
    feed, buf = [str(x) for x in inputs], _Out()
    def _input(prompt=""):
        print(prompt, end="")
        if not feed:
            raise EOFError("The program asked for more input than it was given.")
        value = feed.pop(0)
        print(value)
        return value
    ns = {"__name__": "__main__", "input": _input}
    error = None
    with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
        try:
            exec(compile(src, "main.py", "exec"), ns)
        except BaseException as e:
            error = _explain(e)
    return ns, buf.value(), error

def _lines(text):
    return [x.strip() for x in text.strip().split("\n")] if text.strip() else []

def _helpers(ns, text, src, inputs):
    def need(ok, msg="Not quite."):
        if not ok:
            raise _Miss(msg)
    def get(name):
        need(name in ns, "Make a variable called %s." % name)
        return ns[name]
    def same(got, want, what):
        ok = got == want and type(got) is type(want)
        if isinstance(want, float) and isinstance(got, (int, float)):
            ok = abs(got - want) < 1e-9
        need(ok, "%s should be %r, but it is %r." % (what, want, got))
    def fn(name):
        need(callable(ns.get(name)), "Write a function or class called %s." % name)
        return ns[name]
    def call(name, args, want):
        f = fn(name)
        shown = "%s(%s)" % (name, ", ".join(repr(a) for a in args))
        try:
            with contextlib.redirect_stdout(_Out()):
                got = f(*json.loads(json.dumps(args)))
        except Exception as e:
            raise _Miss("%s crashed: %s: %s" % (shown, type(e).__name__, e))
        same(got, want, shown)
    def printed(want, msg=None):
        need(str(want) in _lines(text), msg or "The program should print the line: %s" % want)
    def has(want, msg=None):
        need(str(want) in text, msg or "The output should include: %s" % want)
    def run(*answers):
        _, out, error = _run(src, answers)
        need(error is None, "With the answers %s your program stopped: %s" % (", ".join(map(repr, map(str, answers))), error))
        return out
    return dict(need=need, get=get, same=same, fn=fn, call=call, printed=printed, has=has, run=run,
                out=_lines(text), text=text, src=src, ns=ns)

_cfg = json.loads(_setup)
_ns, _text, _error = _run(_src, _cfg.get("inputs", []))
_res = {"error": _error, "out": _text, "tests": []}
for _label, _check in json.loads(_tests):
    if _error:
        _res["tests"].append([_label, False, _error])
        continue
    _env = dict(_ns)
    _env.update(_helpers(_ns, _text, _src, _cfg.get("inputs", [])))
    try:
        with contextlib.redirect_stdout(_Out()):
            exec(_check, _env)
        _res["tests"].append([_label, True, ""])
    except _Miss as e:
        _res["tests"].append([_label, False, str(e)])
    except BaseException as e:
        _res["tests"].append([_label, False, type(e).__name__ + ": " + str(e)])
json.dumps(_res)
`;

const run = (code, checks, inputs) => (P.runPy || P.api.runPy)(code, checks, JSON.stringify({ inputs: inputs || [] }), HARNESS);

async function runChecks(item, code, checks) {
  const r = (await run(code, checks.map(c => [c[0], c[1]]), item.inputs)).result || {};
  if (!r.tests || !r.tests.length) return checks.map(c => ({ label: c[0], ok: false, msg: r.error || "Python didn't answer. Try again." }));
  return r.tests.map(([label, ok, msg]) => ({ label, ok, msg }));
}

/* Run and show the output. Programs that call input() get a box for the answers. */
let turn = 0;
async function live(item, code, frameBox, consoleBox) {
  const mine = ++turn;
  let box = null;
  frameBox.innerHTML = ""; frameBox.classList.add("hidden");
  const old = consoleBox.previousElementSibling;
  if (/\binput\s*\(/.test(code)) {
    if (old && old.classList.contains("tp-inputs")) box = old.querySelector("textarea");
    else {
      const wrap = document.createElement("label");
      wrap.className = "tp-inputs";
      wrap.innerHTML = 'Answers for input(), one per line. Change them and run again.<textarea class="editor" rows="3" spellcheck="false" autocapitalize="off" autocorrect="off"></textarea>';
      box = wrap.querySelector("textarea"); box.value = (item.inputs || []).join("\n");
      consoleBox.before(wrap);
    }
  } else if (old && old.classList.contains("tp-inputs")) old.remove();
  const show = (text, error) => {
    consoleBox.textContent = ""; consoleBox.classList.remove("hidden");
    for (const [t, err] of [[text, false], [error, true]]) {
      if (!t) continue;
      const d = document.createElement("div"); d.textContent = t; d.style.whiteSpace = "pre-wrap"; if (err) d.className = "err"; consoleBox.appendChild(d);
    }
  };
  show("Running… (the first run loads Python, which takes a few seconds)");
  const answers = box ? box.value.replace(/\n$/, "").split("\n") : item.inputs;
  const res = await run(code, [], answers), r = res.result || {};
  if (mine !== turn && !consoleBox.isConnected) return;
  const text = (r.out != null ? r.out : res.out || "").replace(/\n$/, "");
  show(text || (r.error ? "" : "(nothing was printed)"), r.error);
}

P.py = { runChecks, live, HARNESS };
})();
