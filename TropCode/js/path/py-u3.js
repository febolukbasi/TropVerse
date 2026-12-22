/* Python path, unit 3: functions and data. */
(function () {
const R = String.raw;
TropPath.unit("py", {
n: 3, title: "Functions and data", blurb: "Reusable code, dictionaries, sets and sorting.",
lessons: [
{ t: "Writing functions",
  body: ["A function is a named block of code you can run again and again. Define it with `def name():` and run it by writing `name()`.",
    "Values in the brackets are parameters. They receive whatever you pass in when you call the function."],
  ex: R`def greet(name):
    print(f"Hello, {name}!")

greet("Ada")
greet("Linus")`,
  task: "Write `banner(title)` that prints three lines: `=====`, then the title, then `=====`. Call it with `Menu`.",
  sol: R`def banner(title):
    print("=====")
    print(title)
    print("=====")

banner("Menu")`,
  hint: "Three `print` lines inside `def banner(title):`, then call it.",
  checks: [["Prints the Menu banner", R`need(out == ["=====", "Menu", "====="], "Print =====, Menu, =====.")`],
    ["banner works with any title", R`import io, contextlib
f = fn("banner")
b = io.StringIO()
with contextlib.redirect_stdout(b):
    f("Hi")
need(b.getvalue().split() == ["=====", "Hi", "====="], "banner('Hi') should print Hi between the lines.")`]] },
{ t: "Returning a value",
  body: ["`return` hands a result back to whoever called the function, so it can be stored or used. It also ends the function at once.",
    "Printing only shows a value. Returning gives it to your program."],
  ex: R`def area(width, height):
    return width * height

room = area(4, 5)
print(room, area(2, 2) + 1)`,
  task: "Write `total_with_tip(bill, percent)` that returns the bill plus the tip, rounded to 2 decimals.",
  sol: R`def total_with_tip(bill, percent):
    return round(bill * (1 + percent / 100), 2)`,
  hint: "`return round(bill * (1 + percent / 100), 2)`",
  checks: [["50 with 10% is 55.0", R`call("total_with_tip", (50, 10), 55.0)`], ["19.99 with 15% is 22.99", R`call("total_with_tip", (19.99, 15), 22.99)`], ["0% changes nothing", R`call("total_with_tip", (8, 0), 8.0)`]] },
{ t: "Default and named arguments",
  body: ["A parameter can have a default, used when the caller leaves it out: `def greet(name, punctuation=\"!\"):`.",
    "You can name arguments when calling, like `greet(\"Sam\", punctuation=\"?\")`. Parameters with defaults go last."],
  ex: R`def power(base, exponent=2):
    return base ** exponent

print(power(5))
print(power(2, exponent=10))`,
  task: "Write `price(amount, currency=\"EUR\")` that returns text like `12.00 EUR`.",
  sol: R`def price(amount, currency="EUR"):
    return f"{amount:.2f} {currency}"`,
  hint: "Return an f-string with `{amount:.2f}`.",
  checks: [["price(12) is 12.00 EUR", R`call("price", (12,), "12.00 EUR")`], ["price(3.5, 'USD') is 3.50 USD", R`call("price", (3.5, "USD"), "3.50 USD")`]] },
{ t: "Scope",
  body: ["Variables made inside a function are local: they disappear when it ends and the rest of the program can't see them.",
    "A function can read outside variables, but the clean way is to pass values in as arguments and get results back with `return`."],
  ex: R`total = 10

def add(amount, to):
    result = to + amount  # local
    return result

total = add(5, total)
print(total)`,
  task: "This code fails. Fix it so `add_points` takes the score and the points, returns the new score, and `score` ends up as 15.",
  start: R`score = 0

def add_points(points):
    score = score + points

add_points(5)
add_points(10)
print(score)`,
  sol: R`score = 0

def add_points(score, points):
    return score + points

score = add_points(score, 5)
score = add_points(score, 10)
print(score)`,
  hint: "Give the function two parameters, `return` the sum, and store it: `score = add_points(score, 5)`.",
  checks: [["score ends at 15", R`same(get("score"), 15, "score")`], ["add_points returns the new score", R`call("add_points", (100, 1), 101)`]] },
{ t: "Tuples and unpacking",
  body: ["A tuple is like a list that can't change, written with round brackets: `point = (3, 4)`.",
    "You can unpack one into names: `x, y = point`. A function can return several values this way: `return low, high`."],
  ex: R`def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([4, 9, 1])
print(low, high)
low, high = high, low  # swap
print(low, high)`,
  task: "Write `split_time(seconds)` that returns minutes and leftover seconds as a tuple.",
  sol: R`def split_time(seconds):
    return seconds // 60, seconds % 60`,
  hint: "Use `//` for minutes and `%` for what is left.",
  checks: [["125 seconds is (2, 5)", R`call("split_time", (125,), (2, 5))`], ["59 seconds is (0, 59)", R`call("split_time", (59,), (0, 59))`]] },
{ t: "Dictionaries",
  body: ["A dictionary stores pairs of key and value: `ages = {\"Sam\": 30}`. You look things up by key: `ages[\"Sam\"]`.",
    "Add or change with `ages[\"Kim\"] = 25`. `.get(key, fallback)` avoids an error when the key is missing."],
  ex: R`stock = {"apple": 3, "pear": 0}
stock["fig"] = 12
stock["apple"] += 1
print(stock["apple"], stock.get("kiwi", 0))
del stock["pear"]
print(stock)`,
  task: "In the phone book: add `Zoe` with `555-0199`, change `Ben` to `555-0111`, and look up `Max` with `.get` so it gives `unknown`.",
  start: R`book = {"Ana": "555-0101", "Ben": "555-0102"}
`,
  sol: R`book = {"Ana": "555-0101", "Ben": "555-0102"}
book["Zoe"] = "555-0199"
book["Ben"] = "555-0111"
max_number = book.get("Max", "unknown")`,
  hint: "Store the lookup in `max_number`.",
  checks: [["The book is updated", R`same(get("book"), {"Ana": "555-0101", "Ben": "555-0111", "Zoe": "555-0199"}, "book")`], ["max_number is unknown", R`same(get("max_number"), "unknown", "max_number")`]] },
{ t: "Looping over dictionaries",
  body: ["`for key in data:` visits the keys. `for key, value in data.items():` gives both.",
    "A dictionary is great for counting: `counts[word] = counts.get(word, 0) + 1`."],
  ex: R`prices = {"tea": 2, "cake": 4}
for name, price in prices.items():
    print(f"{name}: {price}")
print(sum(prices.values()))`,
  task: "Write `count_letters(word)` that returns a dictionary of how often each letter appears.",
  sol: R`def count_letters(word):
    counts = {}
    for letter in word:
        counts[letter] = counts.get(letter, 0) + 1
    return counts`,
  hint: "Start with `counts = {}` and use `counts.get(letter, 0) + 1`.",
  checks: [["banana", R`call("count_letters", ("banana",), {"b": 1, "a": 3, "n": 2})`], ["An empty word", R`call("count_letters", ("",), {})`]] },
{ t: "Sets",
  body: ["A set is a collection with no repeats and no order: `{1, 2, 3}`. `set(items)` removes duplicates from a list.",
    "Sets compare quickly: `a & b` is what both have, `a | b` is everything, and `a - b` is in `a` only. An empty set is `set()`."],
  ex: R`mine = {"tea", "rice", "eggs"}
yours = {"rice", "milk"}
print(sorted(mine & yours))
print(sorted(mine - yours))
print(len(set([1, 1, 2, 2, 2])))`,
  task: "From two lists of friends, make `both` (friends in both), and `everyone` (all names once), each as a sorted list.",
  start: R`mine = ["Ana", "Ben", "Cy", "Ana"]
yours = ["Cy", "Dee", "Ben"]
`,
  sol: R`mine = ["Ana", "Ben", "Cy", "Ana"]
yours = ["Cy", "Dee", "Ben"]
both = sorted(set(mine) & set(yours))
everyone = sorted(set(mine) | set(yours))`,
  hint: "Turn each list into a set, combine with `&` or `|`, then `sorted(...)`.",
  checks: [["both", R`same(get("both"), ["Ben", "Cy"], "both")`], ["everyone", R`same(get("everyone"), ["Ana", "Ben", "Cy", "Dee"], "everyone")`]] },
{ t: "List comprehensions",
  body: ["A comprehension builds a list in one line: `[n * 2 for n in numbers]`.",
    "Add `if` to keep only some: `[n for n in numbers if n > 0]`."],
  ex: R`nums = [1, 2, 3, 4, 5]
print([n * n for n in nums])
print([n for n in nums if n % 2 == 1])
print([w.upper() for w in ["a", "b"]])`,
  task: "From `prices`, make `cheap` (prices under 10) and `with_tax` (every price times 1.2, rounded to 2 decimals).",
  start: R`prices = [4.5, 12, 8, 30]
`,
  sol: R`prices = [4.5, 12, 8, 30]
cheap = [p for p in prices if p < 10]
with_tax = [round(p * 1.2, 2) for p in prices]`,
  hint: "`[p for p in prices if p < 10]`",
  checks: [["cheap", R`same(get("cheap"), [4.5, 8], "cheap")`], ["with_tax", R`same(get("with_tax"), [5.4, 14.4, 9.6, 36.0], "with_tax")`],
    ["Uses comprehensions", R`need(src.count(" for ") >= 2 and "append" not in src, "Write both as one-line comprehensions.")`]] },
{ t: "Sorting with a key",
  body: ["`sorted(items, key=...)` sorts by whatever the key function returns. `reverse=True` puts the biggest first.",
    "A `lambda` is a tiny one-line function: `lambda p: p[1]` means \"given p, give back its second part\"."],
  ex: R`words = ["banana", "fig", "cherry"]
print(sorted(words, key=len))
players = [("Ana", 70), ("Ben", 95)]
print(sorted(players, key=lambda p: p[1], reverse=True))`,
  task: "Write `top_names(players, n)` that returns the names of the `n` highest scorers. `players` is a list of `(name, score)` tuples.",
  sol: R`def top_names(players, n):
    ranked = sorted(players, key=lambda p: p[1], reverse=True)
    return [name for name, score in ranked[:n]]`,
  hint: "Sort by `p[1]` with `reverse=True`, slice `[:n]`, then collect the names.",
  checks: [["Top two", R`call("top_names", ([["Ana", 70], ["Ben", 95], ["Cy", 80]], 2), ["Ben", "Cy"])`], ["Top one", R`call("top_names", ([["Zed", 1], ["Amy", 3]], 1), ["Amy"])`]] },
],
project: { title: "Quiz game", intro: "A quiz with your own questions, a score and a result message, built from functions and dictionaries.", inputs: ["Paris", "8", "jupiter"],
 start: R`# Quiz game
questions = [
    {"q": "What is the capital of France?", "a": "Paris"},
    {"q": "How many legs does a spider have?", "a": "8"},
    {"q": "Which is the biggest planet?", "a": "Jupiter"},
]
`,
 steps: [
 { title: "Check an answer", task: ["Write `is_right(question, answer)`. `question` is one of the dictionaries. Ignore capitals and extra spaces."], hint: "Compare `answer.strip().lower()` with `question[\"a\"].lower()`.",
   sol: R`questions = [
    {"q": "What is the capital of France?", "a": "Paris"},
    {"q": "How many legs does a spider have?", "a": "8"},
    {"q": "Which is the biggest planet?", "a": "Jupiter"},
]

def is_right(question, answer):
    return answer.strip().lower() == question["a"].lower()
`, checks: [["Ignores capitals and spaces", R`f = fn("is_right"); need(f({"a": "Paris"}, "  paris ") is True, "'  paris ' should count."); need(f({"a": "Paris"}, "Rome") is False, "Rome is wrong.")`]] },
 { title: "Ask them all", task: ["Write `play(questions)` that asks every question with `input`, prints `Right!` or `Wrong`, and returns the number right.", "Then call it: `score = play(questions)`."], hint: "Start `score = 0`, loop, add 1 when `is_right(...)`, `return score` after the loop.",
   sol: R`questions = [
    {"q": "What is the capital of France?", "a": "Paris"},
    {"q": "How many legs does a spider have?", "a": "8"},
    {"q": "Which is the biggest planet?", "a": "Jupiter"},
]

def is_right(question, answer):
    return answer.strip().lower() == question["a"].lower()

def play(questions):
    score = 0
    for question in questions:
        if is_right(question, input(question["q"] + " ")):
            print("Right!")
            score += 1
        else:
            print("Wrong")
    return score

score = play(questions)
`, checks: [["All three right scores 3", R`same(get("score"), 3, "score")`], ["Wrong answers don't count", R`o = run("Rome", "8", "Mars"); need(o.count("Wrong") == 2 and o.count("Right!") == 1, "One right and two wrong here.")`]] },
 { title: "Give a result", task: ["After the game print `You got 3 of 3`, then `Perfect!` for full marks, `Good job` for at least half, otherwise `Keep practising`.", "Now add a question of your own to the list if you like."], hint: "Use `len(questions)` so it still works with more questions.",
   sol: R`questions = [
    {"q": "What is the capital of France?", "a": "Paris"},
    {"q": "How many legs does a spider have?", "a": "8"},
    {"q": "Which is the biggest planet?", "a": "Jupiter"},
]

def is_right(question, answer):
    return answer.strip().lower() == question["a"].lower()

def play(questions):
    score = 0
    for question in questions:
        if is_right(question, input(question["q"] + " ")):
            print("Right!")
            score += 1
        else:
            print("Wrong")
    return score

score = play(questions)
total = len(questions)
print(f"You got {score} of {total}")
if score == total:
    print("Perfect!")
elif score >= total / 2:
    print("Good job")
else:
    print("Keep practising")
`, checks: [["Shows the score and a message", R`has("You got"); need(any(m in out for m in ("Perfect!", "Good job", "Keep practising")), "Print one of the three messages.")`], ["The message fits the score", R`n = len(get("questions")); need("Keep practising" in run(*(["zzz"] * n)), "No right answers should say Keep practising."); need("Perfect!" in run(*[q["a"] for q in get("questions")]), "All right should say Perfect!")`]] },
 ] }
});
})();
