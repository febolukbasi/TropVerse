/* Python path, unit 4: programs that don't break and remember things. */
(function () {
const R = String.raw;
TropPath.unit("py", {
n: 4, title: "Real programs", blurb: "Errors, files, JSON and Python's built-in toolbox.",
lessons: [
{ t: "try and except",
  body: ["Code under `try:` runs normally. If it raises an error, Python jumps to the matching `except` block instead of stopping.",
    "Name the error you expect, such as `except ValueError:`. A bare `except:` hides real bugs."],
  ex: R`for text in ["12", "twelve"]:
    try:
        print(int(text) * 2)
    except ValueError:
        print(f"{text} is not a number")`,
  task: "Write `to_number(text)` that returns `int(text)`, or `0` when the text is not a whole number.",
  sol: R`def to_number(text):
    try:
        return int(text)
    except ValueError:
        return 0`,
  hint: "Return inside `try`, and return 0 inside `except ValueError`.",
  checks: [["'42' becomes 42", R`call("to_number", ("42",), 42)`], ["'abc' becomes 0", R`call("to_number", ("abc",), 0)`], ["An empty string becomes 0", R`call("to_number", ("",), 0)`]] },
{ t: "Raising your own errors",
  body: ["`raise ValueError(\"message\")` stops a function when it gets something that makes no sense.",
    "It is better to fail loudly than to return a wrong answer. The caller can catch it with `except ValueError as e:`."],
  ex: R`def set_age(age):
    if age < 0:
        raise ValueError("Age can't be negative")
    return age

try:
    set_age(-4)
except ValueError as e:
    print("Problem:", e)`,
  task: "Write `withdraw(balance, amount)` that returns the new balance, but raises `ValueError` if the amount is over the balance or not above 0.",
  sol: R`def withdraw(balance, amount):
    if amount <= 0 or amount > balance:
        raise ValueError("Not possible")
    return balance - amount`,
  hint: "Check the bad cases first with `if`, `raise`, then return the difference.",
  checks: [["Normal withdrawal", R`call("withdraw", (100, 30), 70)`], ["Taking everything is fine", R`call("withdraw", (100, 100), 0)`],
    ["Bad amounts raise ValueError", R`f = fn("withdraw")
for bad in (101, 0, -5):
    try:
        f(100, bad)
    except ValueError:
        continue
    need(False, "withdraw(100, %d) should raise ValueError." % bad)`]] },
{ t: "Writing files",
  body: ["`with open(\"notes.txt\", \"w\") as f:` opens a file for writing and closes it for you. `\"w\"` replaces what was there, `\"a\"` adds to the end.",
    "`f.write(text)` does not add a new line, so write `\\n` yourself. In your browser the file lives in memory and is gone on the next run."],
  ex: R`with open("notes.txt", "w") as f:
    f.write("Buy milk\n")
with open("notes.txt", "a") as f:
    f.write("Call Sam\n")
with open("notes.txt") as f:
    print(f.read())`,
  task: "Write each name in `names` to `guests.txt`, one per line.",
  start: R`names = ["Ana", "Ben", "Cy"]
`,
  sol: R`names = ["Ana", "Ben", "Cy"]
with open("guests.txt", "w") as f:
    for name in names:
        f.write(name + "\n")`,
  hint: "Open with `\"w\"`, loop, and write `name + \"\\n\"`.",
  checks: [["guests.txt has one name per line", R`import os
need(os.path.exists("guests.txt"), "Create guests.txt.")
with open("guests.txt") as f:
    same(f.read().split("\n")[:3], ["Ana", "Ben", "Cy"], "The lines of guests.txt")`]] },
{ t: "Reading files",
  body: ["`f.read()` gives the whole file as one string. Looping `for line in f:` gives one line at a time, with its `\\n` still attached.",
    "Use `.strip()` to remove it. Opening a file that doesn't exist raises `FileNotFoundError`."],
  ex: R`with open("temps.txt", "w") as f:
    f.write("18\n21\n19\n")

with open("temps.txt") as f:
    temps = [int(line.strip()) for line in f]
print(temps, max(temps))`,
  task: "Write `total_of(path)` that adds up the numbers in a file (one per line). Return `0` if the file doesn't exist.",
  sol: R`def total_of(path):
    try:
        with open(path) as f:
            return sum(int(line) for line in f if line.strip())
    except FileNotFoundError:
        return 0`,
  hint: "`try:` to open it, `except FileNotFoundError:` return 0.",
  checks: [["Adds a file of numbers", R`with open("_t.txt", "w") as f:
    f.write("5\n10\n2\n")
call("total_of", ("_t.txt",), 17)`], ["A missing file gives 0", R`call("total_of", ("_nothing.txt",), 0)`]] },
{ t: "Saving data as JSON",
  body: ["JSON is a text format for lists and dictionaries that almost every program understands. `import json` first.",
    "`json.dumps(data)` turns data into text and `json.loads(text)` turns it back. `json.dump(data, f)` and `json.load(f)` work with files."],
  ex: R`import json

pet = {"name": "Bo", "tricks": ["sit"]}
text = json.dumps(pet)
print(text)
back = json.loads(text)
print(back["tricks"][0])`,
  task: "Write `save(data, path)` and `load(path)` using JSON files. `load` returns an empty list if the file is missing.",
  start: R`import json
`,
  sol: R`import json

def save(data, path):
    with open(path, "w") as f:
        json.dump(data, f)

def load(path):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError:
        return []`,
  hint: "`json.dump(data, f)` to save, `json.load(f)` to read.",
  checks: [["What you save comes back", R`fn("save")([{"n": 1}], "_s.json")
same(fn("load")("_s.json"), [{"n": 1}], "load()")`], ["The file is real JSON", R`import json
fn("save")({"a": [1, 2]}, "_j.json")
with open("_j.json") as f:
    same(json.load(f), {"a": [1, 2]}, "The file")`], ["A missing file gives []", R`call("load", ("_none.json",), [])`]] },
{ t: "Modules and random",
  body: ["A module is a ready-made toolbox. `import random` lets you use `random.randint(1, 6)` (both ends included), `random.choice(list)` and `random.shuffle(list)`.",
    "`random.seed(1)` makes the results repeatable, which helps when testing."],
  ex: R`import random

print(random.randint(1, 6))
print(random.choice(["heads", "tails"]))
cards = [1, 2, 3, 4]
random.shuffle(cards)
print(cards)`,
  task: "Write `roll_dice(count)` that returns a list of `count` random numbers from 1 to 6.",
  start: R`import random
`,
  sol: R`import random

def roll_dice(count):
    return [random.randint(1, 6) for _ in range(count)]`,
  hint: "A list comprehension with `random.randint(1, 6)`.",
  checks: [["Gives the right number of dice", R`f = fn("roll_dice")
need(len(f(3)) == 3 and f(0) == [], "roll_dice(3) should give three numbers.")`],
    ["Every value from 1 to 6 comes up", R`rolls = fn("roll_dice")(600)
need(set(rolls) == {1, 2, 3, 4, 5, 6}, "Values should be random whole numbers from 1 to 6.")`]] },
{ t: "Dates with datetime",
  body: ["`from datetime import date` gives you dates. `date(2026, 3, 1)` makes one and `date.today()` is today.",
    "Subtracting two dates gives a time span with `.days`. `timedelta(days=7)` moves a date forwards."],
  ex: R`from datetime import date, timedelta

start = date(2026, 1, 30)
print(start + timedelta(days=3))
print((date(2026, 12, 25) - start).days)
print(start.strftime("%d/%m/%Y"))`,
  task: "Write `days_until(from_day, to_day)` that takes two dates as text like `2026-03-01` and returns the number of days between them.",
  start: R`from datetime import date
`,
  sol: R`from datetime import date

def days_until(from_day, to_day):
    return (date.fromisoformat(to_day) - date.fromisoformat(from_day)).days`,
  hint: "`date.fromisoformat(text)` turns the text into a date.",
  checks: [["One week", R`call("days_until", ("2026-03-01", "2026-03-08"), 7)`], ["Over a leap day", R`call("days_until", ("2028-02-28", "2028-03-01"), 2)`], ["Going back is negative", R`call("days_until", ("2026-01-02", "2026-01-01"), -1)`]] },
{ t: "Counter and other helpers",
  body: ["`from collections import Counter` counts things for you. `Counter(words).most_common(2)` gives the two most frequent with their counts.",
    "The `math` module has `math.sqrt`, `math.ceil`, `math.floor` and `math.pi`."],
  ex: R`from collections import Counter
import math

votes = ["red", "blue", "red", "red", "blue"]
print(Counter(votes).most_common(1))
print(math.ceil(7 / 3), math.sqrt(49))`,
  task: "Write `favourite(votes)` that returns the most common item, and `boxes(items, size)` that returns how many boxes of `size` you need.",
  sol: R`from collections import Counter
import math

def favourite(votes):
    return Counter(votes).most_common(1)[0][0]

def boxes(items, size):
    return math.ceil(items / size)`,
  hint: "`most_common(1)[0][0]` is the item itself. Round up with `math.ceil`.",
  checks: [["favourite", R`call("favourite", (["a", "b", "b", "c"],), "b")`], ["13 items in boxes of 6 need 3", R`call("boxes", (13, 6), 3)`], ["12 items need exactly 2", R`call("boxes", (12, 6), 2)`]] },
{ t: "zip, any and all",
  body: ["`zip(a, b)` walks through two lists together, giving pairs. `dict(zip(keys, values))` builds a dictionary.",
    "`any(...)` is True if at least one item is True, `all(...)` only if every one is."],
  ex: R`names = ["Ana", "Ben"]
marks = [91, 48]
for name, mark in zip(names, marks):
    print(name, mark)
print(any(m < 50 for m in marks), all(m > 40 for m in marks))`,
  task: "Write `strong(password)` that returns True when it has at least 8 characters, at least one digit and at least one capital letter.",
  sol: R`def strong(password):
    return (len(password) >= 8 and any(c.isdigit() for c in password)
            and any(c.isupper() for c in password))`,
  hint: "`any(c.isdigit() for c in password)` checks for a digit; `isupper()` for capitals.",
  checks: [["A good password", R`call("strong", ("Sunshine42",), True)`], ["Too short", R`call("strong", ("Ab1",), False)`], ["No digit", R`call("strong", ("Sunshine",), False)`], ["No capital", R`call("strong", ("sunshine42",), False)`]] },
{ t: "Organising a program",
  body: ["Split a program into small functions that each do one job, then let a `main()` function put them together.",
    "`if __name__ == \"__main__\":` is True when the file is run directly, not when another file imports it."],
  ex: R`def read_scores():
    return [70, 85, 90]

def average(values):
    return sum(values) / len(values)

def main():
    print(f"Average: {average(read_scores()):.1f}")

if __name__ == "__main__":
    main()`,
  task: "Write `parse(line)` turning `\"Ana:82\"` into `(\"Ana\", 82)`, `best(lines)` returning the name with the top score, and print `best(data)` from `main()`.",
  start: R`data = ["Ana:82", "Ben:91", "Cy:77"]
`,
  sol: R`data = ["Ana:82", "Ben:91", "Cy:77"]

def parse(line):
    name, score = line.split(":")
    return name, int(score)

def best(lines):
    return max((parse(line) for line in lines), key=lambda p: p[1])[0]

def main():
    print(best(data))

if __name__ == "__main__":
    main()`,
  hint: "`best` can use `max(..., key=lambda p: p[1])` on the parsed lines.",
  checks: [["parse", R`call("parse", ("Zed:5",), ("Zed", 5))`], ["best", R`call("best", (["A:1", "B:100", "C:9"],), "B")`], ["Prints Ben", R`printed("Ben"); fn("main")`]] },
]});
})();
