/* Python path, unit 1: foundations. Checks are Python, run after the learner's code. */
(function () {
const R = String.raw;
TropPath.unit("py", {
n: 1, title: "Foundations", blurb: "Values, text, input and decisions.",
lessons: [
{ t: "Your first program",
  body: ["A program is a list of instructions that run from top to bottom. `print(...)` shows a value on the screen, which is how you see what your code is doing.",
    "Text goes inside quotes and is called a string. Numbers are written without quotes."],
  ex: R`print("Hello!")
print(7)
print(7 + 3)`,
  task: "Print two lines: first the text `TropCode`, then the result of `6 * 7` (let Python do the maths).",
  start: "# write two print lines below\n",
  sol: R`print("TropCode")
print(6 * 7)`,
  hint: "Text needs quotes, maths doesn't: `print(\"TropCode\")`",
  checks: [["The first line is TropCode", R`need(out[:1] == ["TropCode"], "The first line should be TropCode.")`],
    ["The second line is 42", R`need(out[1:2] == ["42"], "The second line should be 42.")`]] },
{ t: "Variables",
  body: ["A variable is a name for a value, so you can use it again. Make one with `=`, like `score = 0`. Python needs no special word in front.",
    "`score = score + 5` means: take the old score, add 5, store the result back. `score += 5` is the short way. Names use letters, numbers and `_`, such as `high_score`."],
  ex: R`player = "Ada"
score = 0
score = score + 10
score += 5
print(player, score)`,
  task: "Make `goal` with the value 100 and `points` with the value 40. Then add 25 to `points` using `+=`.",
  sol: R`goal = 100
points = 40
points += 25`,
  hint: "Three lines: two that create the variables, then `points += 25`.",
  checks: [["goal is 100", R`same(get("goal"), 100, "goal")`], ["points ends up as 65", R`same(get("points"), 65, "points")`]] },
{ t: "Numbers and maths",
  body: ["The maths signs are `+ - * /`. `//` divides and throws away the remainder, `%` gives the remainder, and `**` is a power: `2 ** 3` is 8.",
    "`/` always gives a decimal (a float). `round(x)` rounds to a whole number and `round(x, 2)` keeps two decimals."],
  ex: R`minutes = 135
print(minutes // 60)  # hours
print(minutes % 60)   # minutes left over
print(round(19.99 * 3, 2))`,
  task: "A bill of `84` is split between `3` people, with a 10% tip added first. Store each person's share, rounded to a whole number, in `share`.",
  start: R`bill = 84
people = 3
`,
  sol: R`bill = 84
people = 3
share = round(bill * 1.1 / people)`,
  hint: "Add the tip with `bill * 1.1`, divide by `people`, then wrap it all in `round(...)`.",
  checks: [["share is 31", R`same(get("share"), 31, "share")`]] },
{ t: "Working with text",
  body: ["`len(word)` counts the characters. Characters are numbered from 0, so `word[0]` is the first one and `word[-1]` the last.",
    "Strings have handy methods: `.upper()`, `.lower()`, `.title()` and `.strip()` (removes spaces at both ends). They give you a new string and leave the old one alone."],
  ex: R`city = "  lisbon "
clean = city.strip()
print(len(clean))
print(clean.title())
print(clean[0], clean[-1])`,
  task: "Someone typed their name messily. Make `tidy` from `raw` so it reads `Maya Chen`, and make `initial` the first letter of `tidy`.",
  start: R`raw = "   mAYA cHEN  "
`,
  sol: R`raw = "   mAYA cHEN  "
tidy = raw.strip().title()
initial = tidy[0]`,
  hint: "Chain the methods: `raw.strip().title()`.",
  checks: [["tidy is Maya Chen", R`same(get("tidy"), "Maya Chen", "tidy")`], ["initial is M", R`same(get("initial"), "M", "initial")`]] },
{ t: "f-strings",
  body: ["Put `f` before the opening quote and you can drop values into the text inside `{}`. It is much easier than gluing strings with `+`.",
    "You can also format numbers: `{price:.2f}` always shows two decimals, which is handy for money."],
  ex: R`item = "coffee"
price = 3.5
print(f"One {item} costs {price:.2f}")
print(f"Three cost {price * 3:.2f}")`,
  task: "Using `name` and `total`, print exactly `Maya, you owe 12.50` (two decimals). It must work for other values too.",
  start: R`name = "Maya"
total = 12.5
`,
  sol: R`name = "Maya"
total = 12.5
print(f"{name}, you owe {total:.2f}")`,
  hint: "`print(f\"{name}, you owe {total:.2f}\")`",
  checks: [["Prints the right sentence", R`printed("Maya, you owe 12.50")`], ["Built from the variables", R`need("{name" in src and "{total" in src, "Use {name} and {total:.2f} inside an f-string.")`]] },
{ t: "Asking questions with input",
  body: ["`input(\"Question: \")` waits for the person to type something and gives it back as text. Here you write the answers in the box under the code.",
    "What comes back is always a string. To do maths with it, convert it first: `int(\"7\")` makes a whole number and `float(\"2.5\")` a decimal."],
  ex: R`name = input("Your name: ")
age = int(input("Your age: "))
print(f"Hi {name}, next year you will be {age + 1}.")`,
  exInputs: ["Sam", "20"],
  inputs: ["2", "3"],
  task: "Ask for two whole numbers, one after the other, and print their sum on its own line.",
  sol: R`a = int(input("First: "))
b = int(input("Second: "))
print(a + b)`,
  hint: "Wrap each `input(...)` in `int(...)`, otherwise \"2\" + \"3\" gives \"23\".",
  checks: [["2 and 3 give 5", R`need(run(2, 3).strip().split("\n")[-1] == "5", "With 2 and 3 the last line should be 5.")`],
    ["40 and 2 give 42", R`need(run(40, 2).strip().split("\n")[-1] == "42", "With 40 and 2 the last line should be 42.")`]] },
{ t: "True, False and comparing",
  body: ["A comparison gives a boolean: `True` or `False`. The signs are `==` (equal), `!=` (not equal), `>`, `<`, `>=` and `<=`.",
    "One `=` stores a value, two `==` compare. `in` checks whether something is inside: `\"a\" in \"cat\"` is True."],
  ex: R`age = 15
print(age >= 13)
print(age == "15")  # a number is not text
print("@" in "sam@example.com")`,
  task: "Using `temperature` and `email`, make `is_freezing` (True at 0 or below) and `has_at` (True when the email contains `@`).",
  start: R`temperature = -3
email = "sam.example.com"
`,
  sol: R`temperature = -3
email = "sam.example.com"
is_freezing = temperature <= 0
has_at = "@" in email`,
  hint: "A comparison is already a value: `is_freezing = temperature <= 0`",
  checks: [["is_freezing is True for -3", R`same(get("is_freezing"), True, "is_freezing")`], ["has_at is False here", R`same(get("has_at"), False, "has_at")`]] },
{ t: "Decisions: if, elif, else",
  body: ["`if condition:` runs the indented lines below only when the condition is True. `elif` adds more cases and `else` catches everything left over.",
    "Indentation matters in Python: use 4 spaces. It checks from the top and stops at the first True condition, so put the strictest test first."],
  ex: R`score = 72
if score >= 90:
    print("Excellent")
elif score >= 50:
    print("Passed")
else:
    print("Try again")`,
  task: "Ask for an age with `input`. Print `child` under 13, `teen` from 13 to 17, and `adult` from 18.",
  inputs: ["15"],
  sol: R`age = int(input("Age: "))
if age < 13:
    print("child")
elif age < 18:
    print("teen")
else:
    print("adult")`,
  hint: "Test `age < 13` first, then `elif age < 18`, then `else`.",
  checks: [["12 is a child", R`need(run(12).strip().endswith("child"), "Age 12 should print child.")`],
    ["13 and 17 are teens", R`need(run(13).strip().endswith("teen") and run(17).strip().endswith("teen"), "Ages 13 and 17 should print teen.")`],
    ["18 is an adult", R`need(run(18).strip().endswith("adult"), "Age 18 should print adult.")`]] },
{ t: "and, or, not",
  body: ["`and` is True only when both sides are True. `or` is True when at least one side is. `not` flips True and False.",
    "Use brackets when you mix them, so it is clear what belongs together. A range can be written as `10 <= x <= 20`."],
  ex: R`age = 25
has_ticket = True
print(age >= 18 and has_ticket)
print(age < 12 or age > 65)
print(not has_ticket)`,
  task: "A ride allows people who are at least 120 cm tall **and** either aged 10+ or with an adult. Make `allowed` from `height`, `age` and `with_adult`.",
  start: R`height = 130
age = 8
with_adult = True
`,
  sol: R`height = 130
age = 8
with_adult = True
allowed = height >= 120 and (age >= 10 or with_adult)`,
  hint: "`height >= 120 and (... or ...)`",
  checks: [["allowed is True here", R`same(get("allowed"), True, "allowed")`],
    ["The rule works for other people", R`def t(h, a, w):
    g = {}
    import re
    body = re.sub(r"(?m)^(height|age|with_adult)\s*=.*$", "", src)
    exec(body, {"height": h, "age": a, "with_adult": w}, g)
    return g.get("allowed")
need(t(110, 30, True) is False, "Someone 110 cm tall is not allowed.")
need(t(150, 8, False) is False, "An 8 year old without an adult is not allowed.")
need(t(120, 10, False) is True, "120 cm and aged 10 is allowed.")`]] },
{ t: "Reading error messages",
  body: ["When something goes wrong Python stops and says why. Read the last line: the kind of error, then a short explanation and the line number.",
    "`NameError` is a misspelled or missing name. `TypeError` is mixing types, like text + number. `SyntaxError` is a typing mistake such as a missing bracket or `:`."],
  ex: R`apples = 3
message = "Apples: " + str(apples)  # str() turns a number into text
print(message)`,
  task: "This program has three bugs. Fix them so it prints `Total: 12`.",
  start: R`price = "4"
amount = 3
total = int(price) * amout
if total > 10
    print("Total: " + total)`,
  sol: R`price = "4"
amount = 3
total = int(price) * amount
if total > 10:
    print("Total: " + str(total))`,
  hint: "Run it and fix one error at a time: a spelling, a missing `:`, and text + number.",
  checks: [["It runs and prints Total: 12", R`printed("Total: 12")`], ["total is 12", R`same(get("total"), 12, "total")`]] },
],
project: { title: "Bill splitter", intro: "A program you can really use at a restaurant: ask for the bill, add a tip and split it fairly.", inputs: ["80", "10", "4"],
 start: R`# Bill splitter
`,
 steps: [
 { title: "Ask the questions", task: ["Ask for three things with `input`, in this order: the bill (a decimal, in `bill`), the tip percent (a decimal, in `tip`) and the number of people (a whole number, in `people`)."], hint: "`bill = float(input(\"Bill: \"))`, and `int(...)` for people.",
   sol: R`bill = float(input("Bill: "))
tip = float(input("Tip %: "))
people = int(input("People: "))
`, checks: [["Reads bill, tip and people as numbers", R`same(get("bill"), 80.0, "bill"); same(get("tip"), 10.0, "tip"); same(get("people"), 4, "people")`]] },
 { title: "Work it out", task: ["Make `total` (bill plus tip) and `each` (the total divided by people, rounded to 2 decimals).", "Then print `Each pays 22.00` using your numbers, always with two decimals."], hint: "`total = bill * (1 + tip / 100)` and `print(f\"Each pays {each:.2f}\")`.",
   sol: R`bill = float(input("Bill: "))
tip = float(input("Tip %: "))
people = int(input("People: "))
total = bill * (1 + tip / 100)
each = round(total / people, 2)
print(f"Each pays {each:.2f}")
`, checks: [["80, 10% and 4 people: 22.00 each", R`has("Each pays 22.00")`], ["Other numbers work too", R`need("Each pays 38.33" in run(100, 15, 3), "100 with 15% between 3 should be 38.33 each.")`]] },
 { title: "Handle silly input", task: ["If people is less than 1, print `There must be at least one person` and don't divide."], hint: "Put the calculation in the `else:` of `if people < 1:`.",
   sol: R`bill = float(input("Bill: "))
tip = float(input("Tip %: "))
people = int(input("People: "))
if people < 1:
    print("There must be at least one person")
else:
    total = bill * (1 + tip / 100)
    each = round(total / people, 2)
    print(f"Each pays {each:.2f}")
`, checks: [["0 people doesn't crash", R`need("at least one person" in run(50, 10, 0), "Print: There must be at least one person")`], ["Normal bills still work", R`need("Each pays 25.00" in run(50, 0, 2), "50 with no tip between 2 is 25.00 each.")`]] },
 ] }
});
})();
