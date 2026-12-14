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
  "TropRadicals": ("tropradicals", "部", "#e88f6a", "Learn", "Chinese character building blocks"),
  "TropVerbs":    ("tropverbs", "Vb", "#7cc4ff", "Learn", "English irregular verbs"),
  "TropCapitals": ("tropcapitals", "Cp", "#5dd39e", "Learn", "Countries and capitals quiz"),
  "TropPeriodic": ("tropperiodic", "Pt", "#a2d96b", "Learn", "Periodic table and molar mass"),
  "TropSpell":    ("tropspell", "Sp", "#f5b971", "Learn", "Dictation and spelling practice"),
  "TropPhrase":   ("tropphrase", "Ph", "#6ec9c4", "Travel", "Travel phrases that speak"),
  "TropCite":     ("tropcite", "“”", "#c9b6f2", "Learn", "APA and MLA citations"),
  "TropGraph":    ("tropgraph", "y=", "#7aa7ff", "Maths", "Plot functions and graphs"),
  "TropStats":    ("tropstats", "σ", "#5fc7d9", "Maths", "Mean, median and more"),
  "TropFraction": ("tropfraction", "½", "#f3a3c4", "Maths", "Fractions with steps"),
  "TropEquation": ("tropequation", "x=", "#ffc06e", "Maths", "Solve equations step by step"),
  "TropGeometry": ("tropgeometry", "△", "#8ad48a", "Maths", "Area, volume and angles"),
  "TropNumbers":  ("tropnumbers", "№", "#d0a8ff", "Maths", "Roman numerals, primes, words"),
  "TropMorse":    ("tropmorse", "·−", "#b5c96a", "Skills", "Morse code translator and trainer"),
  "TropKeys":     ("tropkeys", "♪", "#ff8fa3", "Skills", "Piano, scales and chords"),
  "TropBeat":     ("tropbeat", "Bt", "#d98cff", "Skills", "Metronome and tuner"),
  "TropReact":    ("tropreact", "⚡", "#ffd45c", "Play", "Reaction time and aim trainer"),
  "TropKanban":   ("tropkanban", "Kb", "#7fb0ff", "Organise", "Boards with columns and cards"),
  "TropWeek":     ("tropweek", "Wk", "#9fd8ff", "Organise", "Plan your week in time blocks"),
  "TropMeals":    ("tropmeals", "Ml", "#ffb27a", "Organise", "Weekly meal planner"),
  "TropChores":   ("tropchores", "Cr", "#9ee0b5", "Organise", "Share chores fairly"),
  "TropPlants":   ("tropplants", "Pl", "#7fd67f", "Organise", "Watering reminders for plants"),
  "TropExpiry":   ("tropexpiry", "Xp", "#ff9c8a", "Organise", "Passport, insurance and warranty dates"),
  "TropTally":    ("troptally", "+1", "#9ab8ff", "Everyday", "Counters for anything"),
  "TropScore":    ("tropscore", "Sc", "#ffcf5c", "Play", "Scoreboard for games"),
  "TropFX":       ("tropfx", "€$", "#7ee0a8", "Money", "Currency converter with live rates"),
  "TropDebt":     ("tropdebt", "Db", "#ff9f80", "Money", "Plan to pay off debt"),
  "TropInvoice":  ("tropinvoice", "Iv", "#a9c1ff", "Money", "Make and print invoices"),
  "TropWater":    ("tropwater", "H₂O", "#6ccff6", "Health", "Drink enough water"),
  "TropRun":      ("troprun", "Rn", "#ff8a65", "Health", "Running pace and race times"),
  "TropNoise":    ("tropnoise", "Nz", "#9aa8ff", "Health", "Focus and sleep sounds"),
  "TropSpeak":    ("tropspeak", "Sk", "#7fd3c0", "Everyday", "Read any text aloud"),
  "TropDictate":  ("tropdictate", "Dt", "#f59ad1", "Everyday", "Speak and it types"),
  "TropRecorder": ("troprecorder", "Rc", "#ff7a7a", "Everyday", "Record audio in the browser"),
  "TropPrompt":   ("tropprompt", "Tp", "#c7d27a", "Everyday", "Teleprompter for talks and videos"),
  "TropSign":     ("tropsign", "Sg", "#b0b8ff", "Everyday", "Draw your signature"),
  "TropDraw":     ("tropdraw", "Dr", "#7fd6a8", "Design", "Sketch and save drawings"),
  "TropChar":     ("tropchar", "☺", "#ffd86b", "Files & text", "Emoji and special characters"),
  "TropCSS":      ("tropcss", "CSS", "#8fc7ff", "Design", "Gradients, shadows and corners"),
  "TropCSV":      ("tropcsv", "CSV", "#9fdcb0", "Files & text", "View, clean and convert CSV"),
  "TropCron":     ("tropcron", "⏰", "#c4b0ff", "Files & text", "Cron expressions explained"),
  "TropCheat":    ("tropcheat", "Cs", "#e0c28a", "Files & text", "Cheat sheets for Git, Markdown and more"),
  "TropSudoku":   ("tropsudoku", "9", "#8fb4ff", "Play", "Sudoku with hints"),
  "TropWords":    ("tropwords", "W", "#7fdc8a", "Play", "Guess the five-letter word"),
  "TropMines":    ("tropmines", "💣", "#ff9a8a", "Play", "Minesweeper"),
  "Trop2048":     ("trop2048", "2048", "#ffc66e", "Play", "Slide and merge to 2048"),
  "TropSnake":    ("tropsnake", "Sn", "#9be36b", "Play", "Classic snake"),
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
