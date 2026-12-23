#!/usr/bin/env python3
"""Turns dev/i18n/*.txt into assets/i18n/<lang>.js and checks that nothing is missing.

A .txt file is blocks of 7 lines separated by an empty line:
English, Dutch, Turkish, German, Spanish, Mandarin (Simplified), Russian.
{n}, {n1} = a number; {x}, {x1} = any text; <1>…</1> = a link or bold word inside a sentence.
"a|b" = plural forms of the first number (Russian: one|few|many).
A # line on its own, or on top of a block, is a comment.
lessons/<name>.txt holds long texts: it becomes <name>.<lang>.js, loaded only by a page whose
tropverse.js tag says data-lessons="<name>".

    python3 dev/i18n/build.py          build
    python3 dev/i18n/build.py --check  only check, fail if the built files are out of date
"""
import json, os, re, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "assets", "i18n")
LANGS = ["nl", "tr", "de", "es", "zh", "ru"]
problems, stale, total = [], [], 0


def read(paths):
    entries, where = {}, {}
    for path in paths:
        text = open(path, encoding="utf-8").read()
        for block in re.split(r"\n\s*\n", text):
            lines = [l.strip() for l in block.strip().split("\n")]
            # lessons about # ids have entries starting with #, so only extra lines on top of a block are comments
            while len(lines) > 7 and lines[0].startswith("#"):
                del lines[0]
            if lines == [""] or all(l.startswith("#") for l in lines) and len(lines) != 7:
                continue
            key = lines[0]
            name = os.path.basename(path)
            if len(lines) != 7:
                problems.append(f"{name}: {key!r} has {len(lines) - 1} translations, not 6")
                continue
            if key in entries:
                if entries[key] != lines[1:]:
                    problems.append(f"{name}: {key!r} is already in {where[key]} with another translation")
                continue
            holes = lambda s: sorted(set(re.findall(r"\{[nx]\d?\}|</?\d>", s)))
            for lang, value in zip(LANGS, lines[1:]):
                forms = value.split("|") if "{n" in key else [value]
                if holes(forms[-1]) != holes(key):
                    problems.append(f"{name}: {lang} of {key!r}: placeholders differ: {value!r}")
            entries[key], where[key] = lines[1:], name
    return entries


# the shared dictionary, then one per file in lessons/: long texts that only their own page loads
groups = [("", read(sorted(glob.glob(os.path.join(HERE, "*.txt")))))]
for path in sorted(glob.glob(os.path.join(HERE, "lessons", "*.txt"))):
    groups.append((os.path.basename(path)[:-4] + ".", read([path])))
if problems:
    sys.exit("\n".join(problems))
os.makedirs(OUT, exist_ok=True)
for prefix, entries in groups:
    total += len(entries)
    for i, lang in enumerate(LANGS):
        table = {k: v[i] for k, v in entries.items()}
        js = "TropI18n.load(" + json.dumps(table, ensure_ascii=False, separators=(",", ":")) + ");\n"
        path = os.path.join(OUT, prefix + lang + ".js")
        old = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
        if old != js:
            stale.append(prefix + lang)
            if "--check" not in sys.argv:
                open(path, "w", encoding="utf-8").write(js)
if "--check" in sys.argv and stale:
    sys.exit("out of date: " + " ".join(stale) + " (run python3 dev/i18n/build.py)")
print(f"{total} entries, {len(LANGS)} languages, nothing missing")
