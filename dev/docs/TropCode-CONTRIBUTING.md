# Contributing to TropCode

Thanks for helping! Exercises live in `tools/data/<language>.py` as plain Python lists of dictionaries. `tools/verify.py` runs every one of them and then generates `site/js/bank.js`, which the website loads.

## Setup

| Language | What verify.py needs |
|---|---|
| Python | Python 3.10+ (the interpreter running the script) |
| JavaScript | Node.js 18+ |
| Java | JDK 17+ (`javac`, `java`) |
| C# | .NET 8 SDK (`dotnet`) |
| C++ | `g++` with C++17 |
| HTML, CSS | `pip install playwright && playwright install chromium` |

```bash
python3 tools/verify.py                 # verify everything and rebuild site/js/bank.js
python3 tools/verify.py --skip cs,java  # check only the languages you have
python3 tools/test_ui.py                # optional: play through the site in a headless browser
```

## Exercise formats

Fields shared by most types: `lvl` (1 Beginner, 2 Intermediate, 3 Expert) and `why`, the explanation shown after answering. Write `why` for someone who got it wrong: say what happens and why.

**Output Oracle**
```python
dict(lvl=1, topic="Numbers", code='print(7 // 2)', opts=["3.5", "3", "4", "3.0"], ans=1, why="...")
```
`opts[ans]` must equal the program's real output (trailing whitespace ignored). For Python, an answer of `"Error: TypeError"` means the code must raise that exception. HTML/CSS items add `q` (the question) and `probe`, a JavaScript expression evaluated in Chromium whose result must equal the answer. Helpers: `$`, `$$`, `colorName(el)`.

**Bug Hunt**
```python
dict(lvl=1, title="...", goal="Should print 6.", lines=[...], bug=2, fix="corrected line", why="...", expect="6")
```
The original must *not* produce `expect`; replacing `lines[bug]` with `fix` must. Python uses `check` (assert statements) instead of `expect`; HTML/CSS use a boolean `probe`.

**Fill the Gap**: `code` contains exactly one `____`; every string in `accept` must make it work (`expect`, `check` or `probe` as above).

**Code Order**: `lines` in the correct order plus `expect` (or `probe`). For Python and JavaScript, verify.py tries every permutation and fails if another order also works.

**Lightning**: `(expression, claimed_value)` tuples for runnable languages; the true/false key is computed. HTML/CSS use `dict(q=..., t=True/False, why=..., html=..., probe=...)`.

**Term Match**: `(term, definition)` tuples. Keep definitions short and unambiguous.

**Lessons**: `dict(title=..., body=[paragraphs], code="example", points=[...])`. Use `backticks` for inline code.

**Code Lab**: Python labs use `tests=[[call, expected_literal], ...]`; JavaScript the same with JSON expected values. HTML/CSS labs use declarative `checks` interpreted by `site/js/checker.js` (`min`, `text`, `attr`/`eq`, `labelled`, `css`/`eq`, `gte`, `changed`, `sameAs`, `box`, `centered`, `sameRow`, `sameWidth`, `varName`). The starter must not pass already.

## Style

- Plain, friendly English; explain *why*, not just *what*.
- Wrong options should be plausible mistakes, not jokes.
- One concept per exercise.
- In Java and C++, snippets without a `main` are wrapped automatically; the site labels them "inside main()".
