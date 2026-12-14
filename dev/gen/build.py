#!/usr/bin/env python3
"""Assemble /home/claude/gen/<Name>.txt into /home/claude/tropverse/<Name>/index.html + app.js"""
import sys, os, html
import pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[2])
SITES = {
  # name: (id, icon, color, cat, desc)
  "TropHabit":   ("trophabit", "Hb", "#ff8f70", "Organise", "Habits, streaks and a heatmap"),
  "TropTodo":    ("troptodo", "Td", "#8fb4ff", "Organise", "To-dos with dates and priorities"),
  "TropNotes":   ("tropnotes", "Nt", "#ffd479", "Organise", "Quick notes with Markdown"),
  "TropCount":   ("tropcount", "Cd", "#ff7eb6", "Organise", "Countdowns, birthdays and date maths"),
  "TropBudget":  ("tropbudget", "Bg", "#6fdc9c", "Money", "Monthly budget and spending"),
  "TropLoan":    ("troploan", "Ln", "#9fe07a", "Money", "Loans, interest and percentages"),
  "TropSleep":   ("tropsleep", "Zz", "#8e9cff", "Health", "Best times to sleep and wake"),
  "TropBreathe": ("tropbreathe", "Br", "#7fe3d0", "Health", "Guided breathing to calm down"),
  "TropJournal": ("tropjournal", "Jr", "#f7a8c8", "Health", "A daily journal with moods"),
  "TropType":    ("troptype", "Kb", "#64d2ff", "Skills", "Typing speed test and practice"),
  "TropGrade":   ("tropgrade", "Gr", "#ffb38a", "Learn", "Grade averages and what you need"),
  "TropMath":    ("tropmath", "Mx", "#ff9f9f", "Skills", "Mental maths trainer"),
  "TropGeo":     ("tropgeo", "Geo", "#5fd3a5", "Skills", "Get better at GeoGuessr"),
  "TropChess":   ("tropchess", "Cs", "#d9c7a0", "Skills", "Get better at chess"),
  "TropUnits":   ("tropunits", "Un", "#b0c7d6", "Everyday", "Convert any unit"),
  "TropPass":    ("troppass", "Pw", "#e8e070", "Everyday", "Strong passwords and passphrases"),
  "TropPick":    ("troppick", "Rd", "#ffc35c", "Everyday", "Coin, dice, wheel and team maker"),
  "TropTones":   ("troptones", "Tn", "#ff6f91", "Learn", "Hear and learn the Mandarin tones"),
  "TropRead":    ("tropread", "Sr", "#7ab8ff", "Skills", "Speed reading trainer"),
  "TropMemo":    ("tropmemo", "Me", "#c3a6ff", "Skills", "Memory training games"),
  "TropExam":    ("tropexam", "Ex", "#ffcf70", "Learn", "Exam dates and a study plan"),
  "TropBooks":   ("tropbooks", "Bk", "#e0a878", "Learn", "Reading list and yearly goal"),
  "TropGym":     ("tropgym", "Gy", "#ff8a5c", "Health", "Workout log and personal records"),
  "TropTimer":   ("troptimer", "Ti", "#5fd0e0", "Everyday", "Stopwatch, timers and intervals"),
  "TropCalc":    ("tropcalc", "Ca", "#a9b8ff", "Everyday", "Calculator with history"),
  "TropPrice":   ("tropprice", "%", "#7fdc8a", "Money", "Unit prices, discounts, VAT and tips"),
  "TropDecide":  ("tropdecide", "Dc", "#f59ad1", "Everyday", "Weigh options and decide"),
  "TropShop":    ("tropshop", "Sh", "#9be36b", "Organise", "Grocery lists sorted by aisle"),
  "TropSnip":    ("tropsnip", "Sn", "#c8d68a", "Organise", "Text snippets ready to copy"),
  "TropDev":     ("tropdev", "{}", "#8fd3c0", "Files & text", "JSON, regex, Base64 and more"),
  "TropKana":     ("tropkana", "あ", "#ff9eb8", "Learn", "Learn hiragana and katakana"),
  "TropDraw":     ("tropdraw", "Dr", "#7fd6a8", "Design", "Sketch and save drawings"),
  "TropCSS":      ("tropcss", "CSS", "#8fc7ff", "Design", "Gradients, shadows and corners"),
  "TropSudoku":   ("tropsudoku", "9", "#8fb4ff", "Play", "Sudoku with hints"),
  "TropMusic":    ("tropmusic", "♪", "#d98cff", "Skills", "Piano, metronome, tuner and ear training"),
  "TropBench":    ("tropbench", "⚡", "#ffd45c", "Play", "Test your reaction time and memory"),
  "TropTrivia":   ("troptrivia", "?", "#e7a0ff", "Play", "General knowledge quiz"),
}

def build(name):
    src = open(pathlib.Path(__file__).with_name(f"{name}.txt"), encoding="utf8").read()
    meta, rest = src.split("===STYLE===", 1)
    style, rest = rest.split("===BODY===", 1)
    body, script = rest.split("===SCRIPT===", 1)
    title, h1a, h1b, lead, desc = [x.strip() for x in meta.strip().split("|")]
    sid, icon, color, cat, short = SITES[name]
    os.makedirs(f"{ROOT}/{name}", exist_ok=True)
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{name} · {html.escape(title)}</title>
  <meta name="description" content="{html.escape(desc)}">
  <meta name="theme-color" content="#0e1215">
  <link rel="stylesheet" href="../assets/tropverse.css">
  <style>
    [hidden] {{ display: none !important; }}{style.rstrip()}
  </style>
  <script src="../assets/tropverse.js" data-site="{sid}"></script>
</head>
<body>
  <header class="tv-tool-head">
    <div class="tv-container">
      <div class="tv-tool-kicker"><span class="tv-tile" aria-hidden="true">{html.escape(icon)}</span><span class="tv-eyebrow">{html.escape(cat)}</span></div>
      <h1 class="tv-h1">{h1a} <span class="tv-accent">{h1b}</span></h1>
      <p class="tv-lead">{lead}</p>
    </div>
  </header>

  <main class="tv-container tv-tool-main">{body.rstrip()}
  </main>

  <script src="app.js"></script>
</body>
</html>
"""
    js = f"""/* {name} — {short}. Data stays in this browser (localStorage "{sid}.v1"). */
(() => {{
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "{sid}.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${{d.getFullYear()}}-${{pad2(d.getMonth() + 1)}}-${{pad2(d.getDate())}}`;
  const parseDay = (s) => {{ const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }};
{script.rstrip()}
}})();
"""
    open(f"{ROOT}/{name}/index.html", "w", encoding="utf8").write(page)
    open(f"{ROOT}/{name}/app.js", "w", encoding="utf8").write(js)
    print("built", name)

if __name__ == "__main__":
    for n in (sys.argv[1:] or [f[:-4] for f in os.listdir(pathlib.Path(__file__).parent) if f.endswith(".txt")]):
        build(n)
