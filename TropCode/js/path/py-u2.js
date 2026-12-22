/* Python path, unit 2: loops and lists. */
(function () {
const R = String.raw;
TropPath.unit("py", {
n: 2, title: "Loops and lists", blurb: "Repeat things and work with many values at once.",
lessons: [
{ t: "for loops and range",
  body: ["A `for` loop repeats the indented lines once for each value. `range(5)` gives 0, 1, 2, 3, 4.",
    "`range(1, 6)` starts at 1 and stops before 6. A third number is the step: `range(10, 0, -1)` counts down."],
  ex: R`for i in range(1, 4):
    print(f"Lap {i}")
print("Done")`,
  task: "Print the 7 times table from `7 x 1 = 7` to `7 x 10 = 70`, one line each.",
  sol: R`for i in range(1, 11):
    print(f"7 x {i} = {7 * i}")`,
  hint: "Use `range(1, 11)` and an f-string.",
  checks: [["Ten lines, right all the way", R`need(out == ["7 x %d = %d" % (i, 7 * i) for i in range(1, 11)], "Print exactly ten lines like 7 x 3 = 21.")`],
    ["Uses a loop", R`need("for " in src or "while " in src, "Let a loop do the repeating.")`]] },
{ t: "while loops",
  body: ["A `while` loop keeps going as long as its condition is True. Something inside must change, or it never ends.",
    "Use `while` when you don't know in advance how many turns you need."],
  ex: R`money = 100
years = 0
while money < 200:
    money *= 1.1
    years += 1
print(years)`,
  task: "Start with `n = 1` and keep doubling it until it is over 1000. Count the doublings in `steps`.",
  start: R`n = 1
steps = 0
`,
  sol: R`n = 1
steps = 0
while n <= 1000:
    n *= 2
    steps += 1`,
  hint: "Loop while `n <= 1000`, doubling `n` and adding 1 to `steps`.",
  checks: [["n is 1024", R`same(get("n"), 1024, "n")`], ["steps is 10", R`same(get("steps"), 10, "steps")`], ["Uses while", R`need("while " in src, "Use a while loop.")`]] },
{ t: "break and continue",
  body: ["`break` leaves the loop at once. `continue` skips to the next turn.",
    "`while True:` with a `break` inside is a common way to keep asking until the answer is good."],
  ex: R`for n in range(1, 10):
    if n % 2 == 0:
        continue  # skip even numbers
    if n > 7:
        break
    print(n)`,
  task: "Keep asking for a password with `input` until it is `python`. Then print `Welcome`.",
  inputs: ["java", "python"],
  sol: R`while True:
    word = input("Password: ")
    if word == "python":
        break
print("Welcome")`,
  hint: "`while True:`, read the input, `break` when it matches. Print after the loop.",
  checks: [["Right first time", R`need(run("python").strip().endswith("Welcome"), "Typing python should print Welcome.")`],
    ["Asks again after wrong words", R`o = run("a", "b", "c", "python")
need(o.count("Welcome") == 1 and o.strip().endswith("Welcome"), "Print Welcome once, after the right word.")`]] },
{ t: "Lists",
  body: ["A list holds several values in order, in square brackets. Positions start at 0 and `-1` is the last one.",
    "`len(items)` counts them, `items[1] = ...` replaces one, and `in` checks whether a value is there."],
  ex: R`fruit = ["apple", "pear", "fig"]
print(fruit[0], fruit[-1])
fruit[1] = "plum"
print(fruit, len(fruit))
print("fig" in fruit)`,
  task: "Change the second song to `Waves`, then store the first song in `first`, the last in `last` and the number of songs in `count`.",
  start: R`songs = ["Sunrise", "Static", "Harbour", "Lights"]
`,
  sol: R`songs = ["Sunrise", "Static", "Harbour", "Lights"]
songs[1] = "Waves"
first = songs[0]
last = songs[-1]
count = len(songs)`,
  hint: "The second song is `songs[1]`.",
  checks: [["The second song is Waves", R`same(get("songs"), ["Sunrise", "Waves", "Harbour", "Lights"], "songs")`],
    ["first and last are right", R`same(get("first"), "Sunrise", "first"); same(get("last"), "Lights", "last")`], ["count is 4", R`same(get("count"), 4, "count")`]] },
{ t: "Changing lists",
  body: ["`.append(x)` adds to the end, `.insert(i, x)` adds at a position, `.remove(x)` removes the first match and `.pop()` takes the last one out and gives it to you.",
    "`.sort()` orders the list itself. `sorted(items)` leaves it alone and gives you a sorted copy."],
  ex: R`queue = ["Ana", "Ben"]
queue.append("Cy")
served = queue.pop(0)
print(served, queue)
print(sorted([3, 1, 2]))`,
  task: "Update the shopping list: add `eggs`, remove `soda`, then sort it alphabetically.",
  start: R`shopping = ["milk", "soda", "bread"]
`,
  sol: R`shopping = ["milk", "soda", "bread"]
shopping.append("eggs")
shopping.remove("soda")
shopping.sort()`,
  hint: "Three methods: `append`, `remove`, `sort`.",
  checks: [["The list is right and sorted", R`same(get("shopping"), ["bread", "eggs", "milk"], "shopping")`]] },
{ t: "Looping over lists",
  body: ["`for item in items:` visits each value in turn.",
    "When you also need the position, use `for number, item in enumerate(items, start=1):`."],
  ex: R`todo = ["wash", "cook", "read"]
for number, task in enumerate(todo, start=1):
    print(f"{number}. {task}")`,
  task: "Print a numbered menu from `menu`, like `1. Soup`. It must still work if the list changes.",
  start: R`menu = ["Soup", "Salad", "Pasta"]
`,
  sol: R`menu = ["Soup", "Salad", "Pasta"]
for number, dish in enumerate(menu, start=1):
    print(f"{number}. {dish}")`,
  hint: "`enumerate(menu, start=1)` gives the number and the dish.",
  checks: [["The menu is numbered", R`need(out == ["1. Soup", "2. Salad", "3. Pasta"], "Print lines like 1. Soup.")`],
    ["Works for any list", R`need("for " in src and "Pasta" not in src.split("]", 1)[1], "Loop over menu instead of typing each dish.")`]] },
{ t: "Slicing",
  body: ["A slice takes part of a list or string: `items[1:4]` gives positions 1, 2 and 3. The end is not included.",
    "Leave a side empty to go to the edge: `items[:3]` is the first three, `items[-3:]` the last three, and `items[::-1]` is reversed."],
  ex: R`days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
print(days[:2])
print(days[-2:])
print(days[::-1])
print("Python"[0:3])`,
  task: "From `scores` make `first_three`, `last_two` and `backwards` using slices.",
  start: R`scores = [50, 80, 65, 90, 70, 85]
`,
  sol: R`scores = [50, 80, 65, 90, 70, 85]
first_three = scores[:3]
last_two = scores[-2:]
backwards = scores[::-1]`,
  hint: "`[:3]`, `[-2:]` and `[::-1]`.",
  checks: [["first_three", R`same(get("first_three"), [50, 80, 65], "first_three")`], ["last_two", R`same(get("last_two"), [70, 85], "last_two")`],
    ["backwards", R`same(get("backwards"), [85, 70, 90, 65, 80, 50], "backwards")`]] },
{ t: "split and join",
  body: ["`text.split()` cuts a string into a list of words. `text.split(\",\")` cuts at commas.",
    "`\"-\".join(words)` does the opposite: it glues a list of strings together with the text in front between them."],
  ex: R`line = "red,green,blue"
colours = line.split(",")
print(colours)
print(" / ".join(colours))`,
  task: "From `sentence`, make `words` (a list), `word_count`, and `slug`: the words in lower case joined with `-`.",
  start: R`sentence = "Learn Python By Building Things"
`,
  sol: R`sentence = "Learn Python By Building Things"
words = sentence.split()
word_count = len(words)
slug = "-".join(words).lower()`,
  hint: "`words = sentence.split()` then `\"-\".join(words).lower()`.",
  checks: [["words and word_count", R`same(get("words"), ["Learn", "Python", "By", "Building", "Things"], "words"); same(get("word_count"), 5, "word_count")`],
    ["slug is right", R`same(get("slug"), "learn-python-by-building-things", "slug")`]] },
{ t: "Totals, counts and biggest",
  body: ["Many programs walk through a list while keeping a running result: start it before the loop, update it inside.",
    "Python also has shortcuts: `sum(items)`, `max(items)`, `min(items)` and `len(items)`."],
  ex: R`temps = [12, 19, 15, 22]
warm = 0
for t in temps:
    if t > 14:
        warm += 1
print(warm, max(temps), sum(temps) / len(temps))`,
  task: "For `expenses`, make `total`, `biggest`, and `big_count`: how many are over 20.",
  start: R`expenses = [12, 45, 8, 30, 19]
`,
  sol: R`expenses = [12, 45, 8, 30, 19]
total = sum(expenses)
biggest = max(expenses)
big_count = 0
for e in expenses:
    if e > 20:
        big_count += 1`,
  hint: "`sum` and `max` do two of them. Count the third with a loop and an `if`.",
  checks: [["total", R`same(get("total"), 114, "total")`], ["biggest", R`same(get("biggest"), 45, "biggest")`], ["big_count", R`same(get("big_count"), 2, "big_count")`]] },
{ t: "Loops inside loops",
  body: ["A loop can contain another loop. The inner one runs completely for every turn of the outer one, which is perfect for grids.",
    "`print(x, end=\"\")` stays on the same line. `\"#\" * 3` repeats text."],
  ex: R`for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end=" ")
    print()`,
  task: "Draw a staircase 5 steps high: `#` on the first line, `##` on the second, up to `#####`.",
  sol: R`for row in range(1, 6):
    print("#" * row)`,
  hint: "Either repeat text with `\"#\" * row`, or use an inner loop with `end=\"\"`.",
  checks: [["The staircase is right", R`need(out == ["#" * i for i in range(1, 6)], "Print 5 lines: #, ##, ###, ####, #####.")`]] },
],
project: { title: "Shopping list app", intro: "A list you control by typing commands: add, remove, show and quit.", inputs: ["add milk", "add bread", "show", "remove milk", "show", "quit"],
 start: R`# Shopping list
items = []
`,
 steps: [
 { title: "Add things", task: ["Make a `while True:` loop that reads a command with `input`. `add milk` puts `milk` in `items`. `quit` ends the loop."], hint: "`if command == \"quit\": break`, `elif command.startswith(\"add \"):` and `items.append(command[4:])`.",
   sol: R`items = []
while True:
    command = input("> ")
    if command == "quit":
        break
    elif command.startswith("add "):
        items.append(command[4:])
`, checks: [["quit stops the program", R`run("quit")`], ["milk and bread are added", R`need("bread" in get("items"), "items should contain bread.")`]] },
 { title: "Show the list", task: ["When the command is `show`, print each item numbered, like `1. milk`. If the list is empty, print `The list is empty`."], hint: "`for n, item in enumerate(items, start=1):`",
   sol: R`items = []
while True:
    command = input("> ")
    if command == "quit":
        break
    elif command.startswith("add "):
        items.append(command[4:])
    elif command == "show":
        if not items:
            print("The list is empty")
        for n, item in enumerate(items, start=1):
            print(f"{n}. {item}")
`, checks: [["show numbers the items", R`o = run("add tea", "add jam", "show", "quit"); need("1. tea" in o and "2. jam" in o, "show should print 1. tea and 2. jam.")`], ["An empty list says so", R`need("The list is empty" in run("show", "quit"), "Print: The list is empty")`]] },
 { title: "Remove things", task: ["`remove milk` takes `milk` out. If it isn't there, print `Not on the list` instead of crashing."], hint: "Check `if name in items:` before `items.remove(name)`.",
   sol: R`items = []
while True:
    command = input("> ")
    if command == "quit":
        break
    elif command.startswith("add "):
        items.append(command[4:])
    elif command.startswith("remove "):
        name = command[7:]
        if name in items:
            items.remove(name)
        else:
            print("Not on the list")
    elif command == "show":
        if not items:
            print("The list is empty")
        for n, item in enumerate(items, start=1):
            print(f"{n}. {item}")
`, checks: [["remove takes it out", R`same(get("items"), ["bread"], "items after the sample commands")`], ["Removing something missing is fine", R`need("Not on the list" in run("remove fish", "quit"), "Print: Not on the list")`]] },
 ] }
});
})();
