#!/usr/bin/env python3
"""Runs every Python path exercise in real Python, then writes TropCode/js/practice/py.js.
   python3 dev/tropcode/tools/build_py.py"""
import contextlib, hashlib, io, itertools, json, os, re, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "data"))
sys.dont_write_bytecode = True
from py_path import L

def run(code):
    buf, old = io.StringIO(), os.getcwd()
    steps = [0]
    def guard(frame, event, arg):  # stops wrong line orders that never end
        if frame.f_code.co_filename != "<x>":
            return None
        steps[0] += 1
        if steps[0] > 5000:
            raise TimeoutError
        return guard
    with tempfile.TemporaryDirectory() as tmp:
        os.chdir(tmp)
        try:
            with contextlib.redirect_stdout(buf):
                c = compile(code, "<x>", "exec")
                sys.settrace(guard)
                exec(c, {"__name__": "__main__"})
        except BaseException as e:
            return None
        finally:
            sys.settrace(None)
            os.chdir(old)
    return buf.getvalue().rstrip("\n")

# lesson titles become the topic
src = "".join(open(os.path.join(HERE, "../../../TropCode/js/path/py-u%d.js" % n)).read() for n in range(1, 6))
titles = re.findall(r'^\{ t: "(.*)",$', src, re.M)
keys = ["u%dl%d" % (u, l) for u in range(1, 6) for l in range(1, 11)]
assert len(titles) == 50

bank, lessons, bad = {k: [] for k in ("oracle", "blanks", "bugs", "order")}, {}, []
for key, topic in zip(keys, titles):
    items = L.get(key, [])
    if len(items) != 8:
        bad.append("%s has %d" % (key, len(items)))
    seen = lessons["py-" + key] = []
    for i, x in enumerate(items):
        iid = "py-x%s-%d" % (key, i + 1)
        item = {"id": iid, "topic": topic, "lesson": key, "lvl": [1, 2, 3, 1, 2, 1, 2, 3][i]}
        def fail(m):
            bad.append("%s %s: %s" % (key, i + 1, m))
        if x[0] == "o":
            _, code, wrong, why = x
            right = run(code)
            if right is None:
                fail("code fails"); continue
            right = right or "nothing"
            opts = [right] + wrong
            if len(set(o.strip() for o in opts)) != 4:
                fail("options not different: %r" % opts)
            opts.sort(key=lambda o: hashlib.md5((iid + o).encode()).hexdigest())
            item.update(code=code, opts=opts, ans=opts.index(right), why=why); kind = "oracle"
        elif x[0] == "k":
            _, code, why, also = x
            # the gap is marked [like this]: a doubled [[x]] wins, then the first marker that gives working code
            found = None
            marks = list(re.finditer(r"(?=\[((?:[^\[\]\n]|\[[^\[\]\n]*\])+)\])", code))
            marks.sort(key=lambda m: (not (m.start() and code[m.start() - 1] == "[" and "[" not in m.group(1)), "," in m.group(1)))
            for m in marks:
                a, b_ = m.start(), m.start() + len(m.group(1)) + 2
                full = code[:a] + m.group(1) + code[b_:]
                if run(full) is not None:
                    found = (code[:a] + "____" + code[b_:], m.group(1), run(full))
                    break
            if not found:
                fail("no working gap"); continue
            gapped, ans, expect = found
            accept = [ans, *also]
            for a in accept:
                if run(gapped.replace("____", a)) != expect or not expect:
                    fail("%r doesn't print %r" % (a, expect))
            item.update(code=gapped, accept=accept, expect=expect, why=why,
                        prompt="Fill the gap so it prints: " + expect.replace("\n", " ⏎ ")); kind = "blanks"
        elif x[0] == "b":
            _, code, n, broken, why, title = x
            lines = code.split("\n")
            expect, fix = run(code), lines[n]
            lines[n] = broken
            if not expect or run("\n".join(lines)) == expect:
                fail("bug doesn't break it (expect %r)" % expect)
            item.update(title=title, goal="It should print: " + str(expect).replace("\n", " ⏎ "), lines=lines, bug=n, fix=fix, expect=expect, why=why); kind = "bugs"
        else:
            _, code, why, title = x
            lines = code.split("\n")
            expect = run(code)
            if not expect:
                fail("order code prints nothing")
            if len(lines) > 7:
                fail("too many lines")
            other = next((p for p in itertools.permutations(lines) if list(p) != lines and run("\n".join(p)) == expect), None)
            if other:
                fail("another order also works: %r" % (other,))
            item.update(title=title, goal="It should print: " + str(expect).replace("\n", " ⏎ "), lines=lines, expect=expect, why=why); kind = "order"
        bank[kind].append(item)
        seen.append({"kind": kind, "id": iid})

total = sum(map(len, bank.values()))
print("%d exercises over %d lessons" % (total, len(lessons)))
if bad:
    print("\n".join(bad))
    sys.exit(1)
out = os.path.join(HERE, "../../../TropCode/js/practice/py.js")
with open(out, "w") as f:
    f.write("""/* Exercises for the Python path: 8 per lesson, added to the normal games.
   Built from dev/tropcode/tools/data/py_path.py, don't edit by hand. */
(function (bank, lessons) {
  for (const kind in bank) window.TROP_BANK.py[kind].push(...bank[kind]);
  Object.assign(window.TropPractice.lessons, lessons);
})(%s, %s);
""" % (json.dumps(bank, ensure_ascii=False), json.dumps(lessons)))
print("All good. Wrote practice/py.js")
