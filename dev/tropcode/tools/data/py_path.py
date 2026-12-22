# Exercises for the Python path: 8 per lesson. Built and checked by ../build_py.py.
# o(code, [three wrong outputs], why)          Output Oracle: the right answer is whatever the code really prints
# k(code with [answer], why, *also_accepted)   Fill the Gap
# b(working code, line number, broken line, why, title)   Bug Hunt
# s(working code, why, title)                  Code Order
def o(c, w, y): return ("o", c, w, y)
def k(c, y, *a): return ("k", c, y, a)
def b(c, i, x, y, t): return ("b", c, i, x, y, t)
def s(c, y, t): return ("s", c, y, t)
L = {}

L["u1l1"] = [
 o('print("Hi")\nprint("there")', ["Hi there", "there\nHi", '"Hi"\n"there"'], "Each print makes its own line, top to bottom. Quotes aren't printed."),
 o('print("2 + 3")\nprint(2 + 3)', ["5\n5", "2 + 3\n2 + 3", "5\n2 + 3"], "In quotes it is just text. Without quotes Python does the maths."),
 o('print("4" + "4", 4 + 4)', ["8 8", "44 44", "8 44"], "Adding strings joins them, adding numbers adds. A comma prints both with a space."),
 k('[print]("Ready")', "print is what shows things on the screen."),
 k('print("Go"[)]', "Every opening bracket needs a closing one."),
 b('# greet\nprint("Hello")', 1, "print(Hello)", "Without quotes, Python looks for a variable called Hello.", "Say hello"),
 b('# a dozen\nprint(6 + 6)', 1, 'print("6 + 6")', "Quotes turn the sum into text, so it isn't worked out.", "Do the maths"),
 s('print(3)\nprint(2)\nprint(1)\nprint("Go")', "Lines run from top to bottom.", "Count down")]
L["u1l2"] = [
 o('cups = 2\ncups = cups + 3\nprint(cups)', ["2", "23", "3"], "The old value plus 3 is stored back in cups."),
 o('a = 4\nb = a\nb += 1\nprint(a, b)', ["5 5", "4 4", "5 4"], "b gets the value of a. Changing b leaves a alone."),
 o('x = 1\ny = x + 1\nx = 10\nprint(y)', ["11", "10", "1"], "y was worked out once, when x was 1."),
 k('score [=] 0\nscore += 7\nprint(score)', "One = stores a value in a name."),
 k('lives = 3\nlives [-=] 1\nprint(lives)', "-= takes away and stores the result."),
 b('total = 5\ntotal += 1\nprint(total)', 1, "total + 1", "total + 1 works out 6 and throws it away.", "Keep counting"),
 b('high_score = 8\nprint(high_score)', 0, "high score = 8", "Names can't contain spaces. Use an underscore.", "Name it properly"),
 s('a = "a"\nb = "b"\nt = a\na = b\nb = t\nprint(a, b)' if False else 'money = 20\nmoney -= 17\nmoney *= 2\nprint(money)', "Each line changes money, so their order matters.", "Spend and double")]
L["u1l3"] = [
 o('print(2 + 3 * 4)', ["20", "24", "9"], "Multiplication happens before addition."),
 o('print(17 // 5, 17 % 5)', ["3.4 2", "2 3", "4 2"], "17 holds 3 whole fives with 2 left over."),
 o('print(2 ** 3, 10 / 2)', ["6 5", "8 5", "9 5.0"], "** is a power and / always gives a float."),
 k('print(7 [//] 2)', "// divides and drops the remainder."),
 k('print([round](7.6))', "round goes to the nearest whole number.", ),
 b('sweets = 20\nkids = 5\nprint(sweets // kids)', 2, "print(sweets * kids)", "Sharing is division.", "Fair shares"),
 b('a = 10\nb = 20\nprint((a + b) // 2)', 2, "print(a + b // 2)", "Without brackets only b is halved.", "Average of two"),
 s('n = 3\nn **= 2\nn += 1\nprint(n)', "Square first, then add one.", "Square plus one")]
L["u1l4"] = [
 o('w = "cat"\nprint(len(w), w[0])', ["3 a", "2 c", "4 c"], "Three letters, and position 0 is the first."),
 o('s = "hi"\ns.upper()\nprint(s)', ["HI", "Hi", "None"], "String methods return a new string. s itself is unchanged."),
 o('print("python"[-1] + "python"[1])', ["nn", "op", "ph"], "-1 is the last letter and 1 is the second."),
 k('name = "ada"\nprint(name.[title]())', "title() capitalises each word."),
 k('print("  ok  ".[strip]() + "!")', "strip removes spaces at both ends."),
 b('word = "Hi"\nprint(word.lower())', 1, "print(word.lower)", "Without () the method isn't run.", "Quiet please"),
 b('w = "sun"\nprint(w[2])', 1, "print(w[3])", "Positions run 0, 1, 2. There is no position 3.", "Last letter"),
 s('w = " bob "\nw = w.strip()\nw = w + "by"\nprint(w.title())', "Each line builds on the last value of w.", "Clean a name")]
L["u1l5"] = [
 o('n = 2\nprint(f"{n} + {n} = {n + n}")', ["n + n = 4", "2 + 2 = 22", "{n} + {n} = {n + n}"], "Inside an f-string, {} is replaced by its value."),
 o('x = 5\nprint("{x}")', ["5", "x", "f5"], "Without the f, the braces are ordinary text."),
 o('print(f"{2.5:.2f}")', ["2.5", "2.5:.2f", "3.00"], ".2f always shows two decimals."),
 k('who = "Sam"\nprint([f]"Hi {who}")', "The f before the quote switches on {}."),
 k('price = 4\nprint(f"{price[:.2f]}")', ":.2f formats with two decimals."),
 b('age = 9\nprint(f"Age {age}")', 1, 'print("Age {age}")', "The f is missing.", "Show the age"),
 b('n = 3\nprint("n is " + str(n))', 1, 'print("n is " + n)', "Text and numbers can't be added. Use str() or an f-string.", "Join them"),
 s('item = "tea"\nqty = len(item)\nline = f"{qty} x {item}"\nprint(line)', "The names must exist before the f-string uses them.", "Receipt line")]
L["u1l6"] = [
 o('a = "2"\nb = "3"\nprint(a + b)', ["5", "6", "a + b"], "input gives strings like these, and + joins strings."),
 o('a = "7"\nprint(int(a) + 1, a + "1")', ["8 8", "71 71", "71 8"], "int makes a number; without it + joins text."),
 o('print(float("2.5") * 2)', ["2.52.5", "5", "4.0"], "float turns the text into a decimal number."),
 k('text = "41"\nprint([int](text) + 1)', "int() turns digits in a string into a whole number."),
 k('n = 5\nprint("Room " + [str](n))', "str() turns a number into text."),
 b('age = "20"\nprint(int(age) + 1)', 1, "print(age + 1)", "Convert the text before doing maths.", "Next birthday"),
 b('p = "1.5"\nprint(float(p) * 4)', 1, "print(int(p) * 4)", "int() can't read a decimal. Use float().", "Read a price"),
 s('raw = "12"\nnumber = int(raw)\ndouble = number * 2\nprint(double)', "Convert first, then calculate.", "Double it")]
L["u1l7"] = [
 o('print(5 == "5")', ["True", "5", "None"], "A number and a string are never equal."),
 o('x = 10\nprint(x > 9, x != 10)', ["True True", "False False", "False True"], "10 is bigger than 9, and it is not different from 10."),
 o('print("a" in "cat", "A" in "cat")', ["True True", "False False", "False True"], "in is case sensitive."),
 k('age = 18\nprint(age [>=] 18)', ">= includes 18 itself."),
 k('print(3 [!=] 4)', "!= means not equal."),
 b('x = 4\nprint(x == 4)', 1, "print(x = 4)", "One = stores, two compare.", "Compare it"),
 b('mail = "a@b.c"\nprint("@" in mail)', 1, 'print(mail in "@")', "Look for the @ inside the address, not the other way round.", "Find the at"),
 s('a = 6\nb = a * 2\nbig = b > 10\nprint(big)', "Each name is needed by the next line.", "Is it big?")]
L["u1l8"] = [
 o('n = 7\nif n > 10:\n    print("big")\nelif n > 5:\n    print("medium")\nelse:\n    print("small")', ["big", "small", "medium\nsmall"], "The first True condition wins, and the rest are skipped."),
 o('n = 3\nif n > 5:\n    print("a")\nprint("b")', ["a\nb", "a", "nothing"], "Only the indented line belongs to the if."),
 o('s = 95\nif s > 50:\n    print("pass")\nelif s > 90:\n    print("top")', ["top", "pass\ntop", "nothing"], "The 50 test comes first and is already True."),
 k('x = 2\n[if] x < 5:\n    print("low")', "if starts the decision."),
 k('x = 9\nif x < 5:\n    print("low")\n[else]:\n    print("high")', "else catches everything left."),
 b('t = 3\nif t == 3:\n    print("yes")', 1, "if t == 3", "The line needs a colon at the end.", "Missing piece"),
 b('v = 100\nif v >= 100:\n    print("full")\nelif v >= 50:\n    print("half")', 1, "if v > 100:", "> 100 leaves out 100 itself.", "Full tank"),
 s('temp = 30\nif temp > 25:\n    print("hot")\nelse:\n    print("fine")', "if comes before else, each with its own indented line.", "Weather word")]
L["u1l9"] = [
 o('print(True and False, True or False)', ["True False", "False False", "True True"], "and needs both, or needs one."),
 o('print(not 3 > 5)', ["False", "3", "None"], "3 > 5 is False, and not flips it."),
 o('x = 15\nprint(10 <= x <= 20, x < 10 or x > 20)', ["True True", "False False", "False True"], "15 is inside the range."),
 k('a = True\nb = True\nprint(a [and] b)', "Both are True.", "or"),
 k('wet = False\nprint([not] wet)', "not turns False into True."),
 b('d = "sun"\nprint(d == "sat" or d == "sun")', 1, 'print(d == "sat" and d == "sun")', "A day can't be both, so use or.", "Weekend?"),
 b('n = 15\nprint(0 < n < 10)', 1, "print(n > 0 or n > 10)", "The chain 0 < n < 10 checks both ends.", "In range"),
 s('age = 20\nadult = age > 17\nok = adult and age < 65\nprint(ok)', "Both values must exist before combining them.", "Entry check")]
L["u1l10"] = [
 o('n = 4\nprint("n = " + str(n))', ["n = n", "n = str(4)", "n =4"], "str lets a number be joined to text."),
 o('count = 2\nCount = 5\nprint(count)', ["5", "7", "Count"], "Names are case sensitive: these are two variables."),
 o('x = "3"\nprint(x * 3)', ["9", "3 3 3", "x * 3"], "A string times a number repeats it."),
 k('total = 9\nprint("Total: " + [str](total))', "Text + number is a TypeError."),
 k('for_sale = True\nif for_sale[:]\n    print("yes")', "if lines end with a colon."),
 b('name = "Bo"\nprint(name)', 1, "print(nam)", "NameError: the spelling must match.", "Find the name"),
 b('print(len("abc"))', 0, 'print(len("abc")', "A bracket was never closed.", "Count brackets"),
 s('x = "8"\nx = int(x)\nx = x + 2\nprint(x)', "Adding before converting would be a TypeError.", "Fix the types")]

L["u2l1"] = [
 o('for i in range(3):\n    print(i)', ["1\n2\n3", "0\n1\n2\n3", "3"], "range(3) starts at 0 and stops before 3."),
 o('for i in range(2, 8, 3):\n    print(i, end=" ")', ["2 5 8", "2 3 4 5 6 7", "3 6"], "Start at 2, step 3, stop before 8."),
 o('for i in range(3, 0, -1):\n    print(i, end="")', ["123", "3210", "210"], "A step of -1 counts down and stops before 0."),
 k('for i in [range](2):\n    print("hip")', "range(2) gives two turns."),
 k('for n [in] range(1, 4):\n    print(n)', "for name in values:"),
 b('for i in range(1, 6):\n    print(i)', 0, "for i in range(1, 5):", "The end of range is not included.", "Up to five"),
 b('total = 0\nfor i in range(4):\n    total += i\nprint(total)', 2, "    total = i", "= replaces the total each time. += adds to it.", "Add them up"),
 s('total = 1\nfor i in range(1, 5):\n    total *= i\nprint(total)', "Start the total before the loop and print after it.", "Factorial")]
L["u2l2"] = [
 o('n = 1\nwhile n < 10:\n    n *= 3\nprint(n)', ["9", "3", "10"], "1, 3, 9 are under 10, so it triples once more to 27."),
 o('x = 3\nwhile x:\n    print(x, end="")\n    x -= 1', ["3210", "210", "333"], "0 counts as False, so the loop stops there."),
 o('a = 0\nwhile a < 7:\n    a += 3\nprint(a)', ["7", "6", "10"], "a goes 3, 6, 9 and only then fails the test."),
 k('n = 3\n[while] n > 0:\n    n -= 1\nprint(n)', "while repeats as long as the condition holds."),
 k('i = 0\nwhile i < 3:\n    i [+=] 1\nprint(i)', "The counter must change or the loop never ends."),
 b('n = 0\nwhile n < 5:\n    n += 1\nprint(n)', 1, "while n <= 5:", "<= 5 runs one time too many.", "Stop at five"),
 b('c = 3\nwhile c > 0:\n    c -= 1\nprint(c)', 1, "while c < 0:", "The condition was False from the start.", "Get going"),
 s('money = 5\nwhile money < 40:\n    money *= 2\nprint(money)', "Set up, loop, then print.", "Keep doubling")]
L["u2l3"] = [
 o('for i in range(6):\n    if i == 3:\n        break\n    print(i, end="")', ["0123", "012345", "01245"], "break leaves the loop before 3 is printed."),
 o('for i in range(5):\n    if i == 2:\n        continue\n    print(i, end="")', ["01", "012", "0134 2"], "continue skips only that turn."),
 o('n = 0\nwhile True:\n    n += 2\n    if n > 5:\n        break\nprint(n)', ["5", "4", "8"], "n becomes 6, which is the first value over 5."),
 k('for c in "abc":\n    if c == "b":\n        [continue]\n    print(c)', "continue jumps to the next letter."),
 k('n = 0\nwhile True:\n    n += 1\n    if n == 4:\n        [break]\nprint(n)', "break ends an endless loop."),
 b('for n in range(10):\n    if n == 3:\n        break\nprint(n)', 2, "        continue", "continue keeps looping to 9. break stops at 3.", "Stop at three"),
 b('for n in range(5):\n    if n % 2 == 1:\n        continue\n    print(n)', 1, "    if n % 2 == 0:", "This skipped the even numbers instead of the odd ones.", "Evens only"),
 s('for n in range(1, 9):\n    if n % 3 == 0:\n        print(n)\n        break', "Print inside the if, then leave.", "First multiple")]
L["u2l4"] = [
 o('a = [5, 6, 7]\nprint(a[0], a[-1])', ["6 7", "5 6", "7 5"], "0 is the first item and -1 the last."),
 o('a = [1, 2, 3]\na[1] = 9\nprint(a)', ["[9, 2, 3]", "[1, 2, 9]", "[1, 9, 2, 3]"], "Position 1 is the second item, and it is replaced."),
 o('a = ["x", "y"]\nprint(len(a), "z" in a)', ["2 True", "1 False", "3 False"], "Two items, and z isn't one of them."),
 k('pets = ["cat", "dog"]\nprint(pets[[1]])', "Positions start at 0."),
 k('n = [4, 8]\nprint([len](n))', "len counts the items."),
 b('c = ["red", "blue"]\nprint(c[1])', 1, "print(c[2])", "With two items the positions are 0 and 1.", "Second colour"),
 b('a = [1, 2]\nprint(a)', 0, "a = (1, 2)", "Square brackets make a list.", "Make a list"),
 s('q = [3, 4]\nq[0] = q[1] * 2\ntotal = q[0] + q[1]\nprint(total)', "The first item changes before the total.", "Update and add")]
L["u2l5"] = [
 o('a = [1]\na.append(2)\na.append(3)\nprint(a)', ["[3, 2, 1]", "[1, 3]", "[1, 2]"], "append adds at the end."),
 o('a = [3, 1, 2]\nb = sorted(a)\nprint(a, b)', ["[1, 2, 3] [1, 2, 3]", "[1, 2, 3] [3, 1, 2]", "[3, 1, 2] None"], "sorted gives a copy and leaves a alone."),
 o('a = [5, 6, 7]\nx = a.pop()\nprint(x, a)', ["5 [6, 7]", "7 [5, 6, 7]", "None [5, 6]"], "pop removes the last item and returns it."),
 k('a = ["b"]\na.[insert](0, "a")\nprint(a)', "insert(0, x) puts x at the front."),
 k('a = [1, 2, 3]\na.[remove](2)\nprint(a)', "remove deletes the first matching value."),
 b('a = [2, 1]\na.sort()\nprint(a)', 1, "a = a.sort()", "sort changes the list and returns None.", "Sort it"),
 b('a = [1]\na.append(2)\nprint(a)', 1, "a.add(2)", "Lists use append, not add.", "Add one more"),
 s('a = [4, 2]\na.append(3)\na.sort()\nfirst = a.pop(0)\nprint(first, a)', "Add, sort, then take the smallest.", "Take the smallest")]
L["u2l6"] = [
 o('for f in ["a", "b"]:\n    print(f * 2, end="")', ["abab", "ab2", "aabb ab"], "Each item is visited once and doubled."),
 o('for i, c in enumerate("xy"):\n    print(i, c)', ["x 0\ny 1", "1 x\n2 y", "0 xy"], "enumerate gives position and value, from 0."),
 o('t = 0\nfor n in [2, 3, 4]:\n    if n != 3:\n        t += n\nprint(t)', ["9", "3", "5"], "Only 2 and 4 are added."),
 k('for i, x in [enumerate](["a"], start=1):\n    print(i, x)', "enumerate numbers the items."),
 k('for x [in] [1, 2]:\n    print(x)', "for item in list:"),
 b('names = ["Al", "Bo"]\nfor n in names:\n    print(n)', 2, "    print(names)", "Print the single item, not the whole list.", "One per line"),
 b('for i, v in enumerate([7, 8], start=1):\n    print(i, v)', 0, "for i, v in [7, 8]:", "Plain numbers can't be unpacked into two names.", "Number them"),
 s('best = 0\nfor n in [3, 9, 4]:\n    if n > best:\n        best = n\nprint(best)', "Compare, then remember the bigger one.", "Find the best")]
L["u2l7"] = [
 o('a = [1, 2, 3, 4, 5]\nprint(a[1:4])', ["[1, 2, 3]", "[2, 3, 4, 5]", "[1, 2, 3, 4]"], "From position 1 up to but not including 4."),
 o('s = "python"\nprint(s[:2], s[-2:])', ["py no", "p n", "yt on"], "The first two and the last two letters."),
 o('print([1, 2, 3][::-1])', ["[1, 2, 3]", "[3]", "[-3, -2, -1]"], "A step of -1 reverses."),
 k('a = [9, 8, 7]\nprint(a[[:2]])', ":2 takes the first two.", "0:2"),
 k('w = "stop"\nprint(w[[::-1]])', "::-1 walks backwards."),
 b('a = [1, 2, 3, 4]\nprint(a[-2:])', 1, "print(a[:-2])", ":-2 is everything except the last two.", "Last two"),
 b('s = "hello"\nprint(s[0:3])', 1, "print(s[0:2])", "The end position is not included.", "Three letters"),
 s('a = [6, 2, 8, 4]\na.sort()\ntop = a[-2:]\nprint(top)', "Sort before taking the end.", "Two biggest")]
L["u2l8"] = [
 o('print("a b c".split())', ["a b c", "['a b c']", "['a', ' ', 'b', ' ', 'c']"], "split cuts at spaces."),
 o('print("-".join(["x", "y", "z"]))', ["-x-y-z-", "x y z", "['x', 'y', 'z']-"], "The joiner goes only between items."),
 o('p = "1,2".split(",")\nprint(p[0] + p[1])', ["3", "1,2", "['1', '2']"], "The pieces are strings, so + joins them."),
 k('d = "2026-01-05".[split]("-")\nprint(d[0])', "split cuts at the text you give."),
 k('print(" ".[join](["hi", "you"]))', "join glues a list together."),
 b('w = "a,b".split(",")\nprint(w)', 0, 'w = "a,b".split()', "Without an argument it cuts only at spaces.", "Cut at commas"),
 b('print("+".join(["1", "2"]))', 0, 'print("+".join([1, 2]))', "join only accepts strings.", "Join numbers"),
 s('line = "to be"\nwords = line.split()\nwords.append("!")\nprint("_".join(words))', "Split, change the list, join.", "Rebuild it")]
L["u2l9"] = [
 o('a = [4, 9, 2]\nprint(sum(a), max(a), min(a))', ["15 2 9", "9 15 2", "15 9 4"], "Total, biggest, smallest."),
 o('c = 0\nfor x in "banana":\n    if x == "a":\n        c += 1\nprint(c)', ["2", "6", "1"], "banana has three a's."),
 o('a = [1, 2, 3, 4]\nprint(sum(a) / len(a))', ["2", "10", "2.0"], "The average is 10 divided by 4."),
 k('print([sum]([1, 2, 3]))', "sum adds a list up."),
 k('print([max]([3, 11, 7]))', "max finds the biggest."),
 b('t = 0\nfor n in [1, 2]:\n    t += n\nprint(t)', 0, "t = 1", "A total starts at 0.", "Right total"),
 b('t = 0\nfor n in [1, 2, 3]:\n    t += n\nprint(t)', 3, "    print(t)", "Indented, it prints on every turn.", "Print once"),
 s('low = 100\nfor n in [50, 20, 70]:\n    if n < low:\n        low = n\nprint(low)', "Start high and keep the smaller value.", "Find the lowest")]
L["u2l10"] = [
 o('for a in "ab":\n    for b in "12":\n        print(a + b, end=" ")', ["a1 b2", "a b 1 2", "1a 2a 1b 2b"], "The inner loop runs fully for each outer value."),
 o('n = 0\nfor i in range(3):\n    for j in range(4):\n        n += 1\nprint(n)', ["7", "3", "4"], "3 times 4 turns."),
 o('for r in range(1, 4):\n    print("*" * r)', ["***\n**\n*", "*\n*\n*", "123"], "Each row repeats the star r times."),
 k('for r in range(2):\n    for c in range(3):\n        print("#", [end]="")\n    print()', "end replaces the new line."),
 k('print("=" [*] 5)', "* repeats a string."),
 b('for r in range(2):\n    for c in range(2):\n        print(r, c)', 2, "    print(r, c)", "It must be inside the inner loop.", "Every pair"),
 b('for r in range(1, 4):\n    print("#" * r)', 0, "for r in range(3):", "range(3) starts at 0, giving an empty first row.", "Three steps"),
 s('for r in range(2):\n    line = ""\n    for c in range(3):\n        line += str(c)\n    print(line)', "Reset the line for each row and print after the inner loop.", "Two rows")]

L["u3l1"] = [
 o('def hi():\n    print("hi")\nprint("a")\nhi()\nhi()', ["hi\nhi\na", "a\nhi", "a"], "A function runs only when called."),
 o('def f(x):\n    print(x * 2)\nf("ab")', ["ab2", "x * 2", "abx2"], "x receives the value passed in."),
 o('def f():\n    print("in")\nprint("out")', ["in\nout", "out\nin", "in"], "It was defined but never called."),
 k('[def] wave():\n    print("o/")\nwave()', "def starts a function."),
 k('def shout(word):\n    print(word.upper())\nshout([("hey")])' if False else 'def show(n):\n    print(n)\n[show](5)', "Call it by its name."),
 b('def go():\n    print("go")\ngo()', 2, "go", "Without () nothing runs.", "Run it"),
 b('def twice(t):\n    print(t + t)\ntwice("yo")', 0, "def twice():", "The function needs a parameter to receive the value.", "Pass it in"),
 s('def line():\n    print("--")\nline()\nprint("menu")\nline()', "Define first, then call around the text.", "Framed word")]
L["u3l2"] = [
 o('def f(a):\n    return a + 1\nprint(f(f(1)))', ["2", "1", "4"], "The inner call gives 2, the outer one 3."),
 o('def f():\n    print("x")\nr = f()\nprint(r)', ["x\nx", "None", "x"], "With no return the result is None."),
 o('def f(n):\n    if n > 0:\n        return "pos"\n    return "other"\nprint(f(-1), f(2))', ["pos other", "other other", "pos pos"], "return ends the function at once."),
 k('def sq(n):\n    [return] n * n\nprint(sq(4))', "return hands the value back."),
 k('def add(a, b):\n    return a [+] b\nprint(add(2, 5))', "Add the two parameters."),
 b('def half(n):\n    return n / 2\nprint(half(8))', 1, "    print(n / 2)", "Printing isn't returning, so None is printed too.", "Give it back"),
 b('def big(a, b):\n    if a > b:\n        return a\n    return b\nprint(big(3, 9))', 1, "    if a < b:", "This returned the smaller one.", "The bigger one"),
 s('def area(w, h):\n    a = w * h\n    return a\nsize = area(3, 4)\nprint(size)', "Define, call, then print the result.", "Area")]
L["u3l3"] = [
 o('def f(a, b=10):\n    return a + b\nprint(f(1), f(1, 2))', ["3 3", "11 11", "1 3"], "The default is used only when b is left out."),
 o('def f(x, y):\n    return x - y\nprint(f(y=1, x=5))', ["-4", "1", "5"], "Named arguments can go in any order."),
 o('def tag(t, mark="*"):\n    return mark + t + mark\nprint(tag("a", mark="-"))', ["*a*", "a-", "-a"], "The named value replaces the default."),
 k('def greet(name[=]"friend"):\n    print("Hi " + name)\ngreet()', "= gives a parameter a default."),
 k('def p(n, step=1):\n    return n + step\nprint(p(5, [step]=3))', "Name the argument you want to set."),
 b('def f(a, b=2):\n    return a * b\nprint(f(4))', 0, "def f(b=2, a):", "Parameters with defaults go last.", "Order matters"),
 b('def cost(q, price=3):\n    return q * price\nprint(cost(2))', 0, "def cost(q, price):", "Without a default, price must be given.", "Optional price"),
 s('def box(word, ch="#"):\n    edge = ch * 3\n    return edge + word + edge\nprint(box("ok"))', "edge must exist before it is used.", "Box it")]
L["u3l4"] = [
 o('x = 1\ndef f():\n    x = 2\nf()\nprint(x)', ["2", "3", "None"], "The x inside the function is a different, local one."),
 o('n = 5\ndef f():\n    return n + 1\nprint(f())', ["5", "1", "None"], "A function can read an outside variable."),
 o('def f(a):\n    a += 1\n    return a\nv = 3\nprint(f(v), v)', ["4 4", "3 3", "3 4"], "Changing the parameter leaves v alone."),
 k('t = 0\ndef add(t, n):\n    [return] t + n\nt = add(t, 4)\nprint(t)', "Send the result back and store it."),
 k('c = 2\ndef double(n):\n    return n * 2\nc = double([c])\nprint(c)', "Pass the value in as an argument."),
 b('s = 0\ndef up(s):\n    return s + 1\ns = up(s)\nprint(s)', 3, "up(s)", "The returned value has to be stored.", "Keep the result"),
 b('def f():\n    y = 7\n    return y\nprint(f())', 3, "print(y)", "y only exists inside f.", "Out of reach"),
 s('def plus(a, b):\n    return a + b\ntotal = plus(1, 1)\ntotal = plus(total, 8)\nprint(total)', "The function must exist before the call.", "Running total")]
L["u3l5"] = [
 o('p = (3, 4)\nx, y = p\nprint(y, x)', ["3 4", "(4, 3)", "4 4"], "Unpacking gives x=3 and y=4."),
 o('a, b = 1, 2\na, b = b, a\nprint(a, b)', ["1 2", "2 2", "1 1"], "The two values swap."),
 o('def f():\n    return 1, 2\nprint(f())', ["1 2", "[1, 2]", "1"], "Returning two values makes a tuple."),
 k('low, [high] = (2, 9)\nprint(high)', "One name for each value."),
 k('point = (5, 6)\nprint(point[[1]])', "Tuples are indexed like lists."),
 b('t = (1, 2)\nprint(t[0] + t[1])', 1, "print(t[1] + t[2])", "A pair has positions 0 and 1.", "Add the pair"),
 b('a, b, c = (1, 2, 3)\nprint(c)', 0, "a, c = (1, 2, 3)", "The number of names must match.", "Unpack all"),
 s('def mm(v):\n    return min(v), max(v)\nlo, hi = mm([4, 8, 2])\nprint(hi - lo)', "Define, unpack, then subtract.", "Range of values")]
L["u3l6"] = [
 o('d = {"a": 1}\nd["b"] = 2\nprint(d)', ["{'a': 2}", "{'a': 1}", "{'b': 2}"], "A new key is added."),
 o('d = {"x": 5}\nprint(d.get("y", 0), d.get("x", 0))', ["None 5", "0 0", "y x"], "get uses the fallback only for missing keys."),
 o('d = {"a": 1, "b": 2}\ndel d["a"]\nprint(len(d), "a" in d)', ["2 True", "1 True", "2 False"], "del removes the pair."),
 k('ages = {"Al": 9}\nprint(ages[["Al"]])', "Look up by key, in square brackets.", "'Al'"),
 k('d = {}\nprint(d.[get]("k", "none"))', "get avoids a KeyError."),
 b('d = {"cat": 2}\nprint(d["cat"])', 1, "print(d[cat])", "The key is a string, so it needs quotes.", "Find the cat"),
 b('d = {"n": 1}\nd["n"] = 5\nprint(d["n"])', 0, 'd = ["n", 1]', "A dictionary uses {key: value}.", "Make a dictionary"),
 s('stock = {"pen": 1}\nstock["cap"] = stock["pen"] + 1\nstock["pen"] += 4\nprint(stock)', "The new key is added after the old one is updated.", "Restock")]
L["u3l7"] = [
 o('for k in {"a": 1, "b": 2}:\n    print(k, end="")', ["12", "a1b2", "1a2b"], "Looping a dictionary gives its keys."),
 o('for k, v in {"x": 3}.items():\n    print(v, k)', ["x 3", "3 3", "x x"], "items gives key and value."),
 o('c = {}\nfor l in "aab":\n    c[l] = c.get(l, 0) + 1\nprint(c)', ["{'a': 1, 'b': 1}", "{'a': 1, 'b': 2}", "{'b': 1, 'a': 2}"], "Each letter's count goes up by one."),
 k('p = {"a": 2, "b": 3}\nprint(sum(p.[values]()))', "values gives just the values."),
 k('for name, n in {"u": 1}.[items]():\n    print(name, n)', "items gives pairs."),
 b('d = {"a": 1}\nfor k, v in d.items():\n    print(k, v)', 1, "for k, v in d:", "Looping d alone gives only keys.", "Both parts"),
 b('c = {}\nfor x in "oo":\n    c[x] = c.get(x, 0) + 1\nprint(c)', 2, "    c[x] += 1", "The first time, the key doesn't exist yet.", "Count safely"),
 s('p = {"tea": 2, "pie": 5}\ntotal = sum(p.values())\ntotal *= 2\nprint(total)', "Start the total before the loop.", "Add the prices")]
L["u3l8"] = [
 o('print(len({1, 1, 2, 2, 3}))', ["5", "2", "4"], "A set keeps each value once."),
 o('a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a & b))', ["[1, 2, 3, 4]", "[1]", "[4]"], "& keeps what both have."),
 o('a = {"x", "y"}\nb = {"y"}\nprint(a - b, "y" in a)', ["{'y'} True", "{'x'} False", "{'x', 'y'} True"], "- removes b's items from a copy of a."),
 k('a = [2, 2, 3]\nprint(len([set](a)))', "set removes repeats."),
 k('print(sorted({1} [|] {2}))', "| combines both sets."),
 b('s = set()\ns.add(1)\nprint(s)', 0, "s = {}", "{} is an empty dictionary. Use set().", "Empty set"),
 b('a = {1, 2}\nb = {2, 5}\nprint(sorted(a - b))', 2, "print(sorted(b - a))", "The order of - matters.", "Only in a"),
 s('seen = set()\nfor n in [4, 4, 6]:\n    seen.add(n)\nprint(sorted(seen))', "Create the set before filling it.", "Unique numbers")]
L["u3l9"] = [
 o('print([n * 2 for n in [1, 2, 3]])', ["[1, 2, 3, 1, 2, 3]", "[1, 4, 9]", "[2, 3, 4]"], "Each value is doubled."),
 o('print([n for n in range(6) if n % 2 == 0])', ["[1, 3, 5]", "[2, 4, 6]", "[0, 1, 2]"], "Only the even ones are kept."),
 o('print([w[0] for w in ["up", "at"]])', ["['up', 'at']", "['p', 't']", "ua"], "The first letter of each word."),
 k('print([x + 1 [for] x in [1, 2]])', "expression for item in items."),
 k('print([x for x in [5, 12] [if] x > 9])', "if filters the items."),
 b('a = [1, 2]\nprint([x * x for x in a])', 1, "print(x * x for x in a)", "Without square brackets it is not a list.", "Squares"),
 b('print([c.upper() for c in "ab"])', 0, 'print([c.upper() for c in ["ab"]])', "That loops over one whole word, not its letters.", "Letter by letter"),
 s('nums = [3, -1, 4]\ngood = [n for n in nums if n > 0]\ntotal = sum(good)\nprint(total)', "Filter before adding up.", "Positives only")]
L["u3l10"] = [
 o('print(sorted([3, 1, 2], reverse=True))', ["[1, 2, 3]", "[2, 1, 3]", "[3, 1, 2]"], "reverse=True puts the biggest first."),
 o('print(sorted(["ccc", "a", "bb"], key=len))', ["['a', 'ccc', 'bb']", "['ccc', 'bb', 'a']", "[1, 2, 3]"], "They are ordered by length."),
 o('p = [("b", 2), ("a", 9)]\nprint(sorted(p, key=lambda x: x[1])[0][0])', ["a", "2", "9"], "Sorted by the number, b comes first."),
 k('print(sorted(["bb", "a"], [key]=len))', "key says what to sort by."),
 k('f = [lambda] n: n * 3\nprint(f(4))', "lambda makes a small function."),
 b('a = [2, 1]\nprint(sorted(a))', 1, "print(a.sort())", "sort() returns None.", "Show them sorted"),
 b('print(max(["aa", "b"], key=len))', 0, 'print(max(["aa", "b"]))', "Without a key it compares alphabetically.", "Longest word"),
 s('scores = [40, 90, 70]\nranked = sorted(scores, reverse=True)\nbest = ranked[:2]\nprint(best)', "Sort, then slice.", "Podium")]

L["u4l1"] = [
 o('try:\n    int("x")\n    print("a")\nexcept ValueError:\n    print("b")', ["a", "a\nb", "x"], "The error jumps straight to except."),
 o('try:\n    print(int("4"))\nexcept ValueError:\n    print("bad")\nprint("end")', ["4\nbad\nend", "bad\nend", "4"], "No error, so except is skipped."),
 o('def f(x):\n    try:\n        return 10 // x\n    except ZeroDivisionError:\n        return -1\nprint(f(0), f(5))', ["0 2", "-1 -1", "inf 2"], "Dividing by zero raises, and -1 is returned."),
 k('try:\n    print(1 // 0)\n[except] ZeroDivisionError:\n    print("no")', "except handles the error."),
 k('try:\n    int("?")\nexcept [ValueError]:\n    print("bad number")', "Text that isn't a number raises ValueError."),
 b('try:\n    print(int("z"))\nexcept ValueError:\n    print("oops")', 2, "except KeyError:", "It is a ValueError, so KeyError doesn't catch it.", "Catch the right one"),
 b('a = [1]\ntry:\n    print(a[5])\nexcept IndexError:\n    print("none")', 1, "if True:", "except needs a try above it.", "Guard the lookup"),
 s('try:\n    n = int("8")\n    print(n + 1)\nexcept ValueError:\n    print("bad")', "The risky lines go inside try.", "Safe add")]
L["u4l2"] = [
 o('def f(n):\n    if n < 0:\n        raise ValueError("neg")\n    return n\ntry:\n    f(-1)\nexcept ValueError as e:\n    print(e)', ["ValueError", "-1", "n"], "The message travels with the error."),
 o('try:\n    raise KeyError("k")\n    print("a")\nexcept KeyError:\n    print("b")', ["a\nb", "a", "k"], "Nothing after raise runs."),
 o('def f(n):\n    if n == 0:\n        raise ValueError\n    return 1 / n\nprint(f(4))', ["0", "4", "ValueError"], "4 is allowed, so no error is raised."),
 k('try:\n    [raise] ValueError("no")\nexcept ValueError as e:\n    print(e)', "raise creates the error."),
 k('try:\n    raise ValueError("low")\nexcept ValueError [as] e:\n    print(e)', "as gives the error a name."),
 b('def age(a):\n    if a < 0:\n        raise ValueError("bad")\n    return a\nprint(age(3))', 1, "    if a > 0:", "This rejected every valid age.", "Check the age"),
 b('try:\n    raise ValueError("x")\nexcept ValueError:\n    print("caught")', 1, '    return ValueError("x")', "Errors are raised, and return only works in a function.", "Throw it"),
 s('def check(x):\n    if x < 0:\n        x = 0\n    return x\nprint(check(-4))', "Check before doing the work.", "Check then pay")]
L["u4l3"] = [
 o('with open("a.txt", "w") as f:\n    f.write("x")\nwith open("a.txt", "w") as f:\n    f.write("y")\nprint(open("a.txt").read())', ["xy", "x", "yx"], '"w" replaces the whole file.'),
 o('with open("b.txt", "w") as f:\n    f.write("1")\nwith open("b.txt", "a") as f:\n    f.write("2")\nprint(open("b.txt").read())', ["2", "1", "3"], '"a" adds to the end.'),
 o('with open("c.txt", "w") as f:\n    f.write("ab")\n    f.write("cd")\nprint(open("c.txt").read())', ["ab\ncd", "cd", "ab cd"], "write adds no new line."),
 k('with open("d.txt", "[w]") as f:\n    f.write("hi")\nprint(open("d.txt").read())', "w opens for writing."),
 k('with [open]("e.txt", "w") as f:\n    f.write("ok")\nprint(open("e.txt").read())', "open gives you the file."),
 b('with open("f.txt", "w") as f:\n    f.write("7")\nprint(open("f.txt").read())', 1, "    f.write(7)", "write only takes text.", "Write a number"),
 b('with open("g.txt", "w") as f:\n    f.write("a\\nb")\nprint(open("g.txt").read())', 1, '    f.write("ab")', "\\n is what starts a new line.", "Two lines"),
 s('with open("h.txt", "w") as f:\n    for w in ["a", "b"]:\n        f.write(w)\nprint(open("h.txt").read())', "Open, loop, write, then read.", "Write a list")]
L["u4l4"] = [
 o('with open("a.txt", "w") as f:\n    f.write("p\\nq\\n")\nfor line in open("a.txt"):\n    print(line.strip(), end=".")', ["pq.", "p\n.q\n.", "p.q"], "strip removes the new line from each line."),
 o('with open("b.txt", "w") as f:\n    f.write("1\\n2\\n3\\n")\nprint(len(open("b.txt").readlines()))', ["6", "1", "4"], "readlines gives one item per line."),
 o('with open("c.txt", "w") as f:\n    f.write("5\\n6\\n")\nprint(sum(int(x) for x in open("c.txt")))', ["56", "5", "2"], "int ignores the trailing new line."),
 k('with open("d.txt", "w") as f:\n    f.write("yo")\nwith open("d.txt") as f:\n    print(f.[read]())', "read gives the whole file."),
 k('try:\n    open("missing.txt")\nexcept [FileNotFoundError]:\n    print("no file")', "That is the error for a missing file.", "OSError"),
 b('with open("e.txt", "w") as f:\n    f.write("a b")\nprint(open("e.txt").read().split())', 2, 'print(open("e.txt").read)', "Without () nothing is read.", "Read the words"),
 b('with open("f.txt", "w") as f:\n    f.write("3")\nprint(int(open("f.txt").read()) * 2)', 2, 'print(open("f.txt").read() * 2)', "The file gives text. Convert it.", "Double the number"),
 s('with open("g.txt", "w") as f:\n    f.write("m n")\nwords = open("g.txt").read().split()\nprint(len(words))', "Write before you read.", "Count the words")]
L["u4l5"] = [
 o('import json\nprint(json.dumps({"a": True}))', ["{'a': True}", '{"a": True}', "{a: true}"], "JSON uses double quotes and lowercase true."),
 o('import json\nd = json.loads("[1, 2, 3]")\nprint(d[0] + d[2])', ["13", "[1, 3]", "3"], "loads turns the text into a real list."),
 o('import json\nprint(json.dumps(None), json.dumps("hi"))', ["None hi", 'None "hi"', "null hi"], "None becomes null and strings keep quotes."),
 k('import json\nprint(json.[dumps]([1]))', "dumps makes text."),
 k('import json\nprint(json.[loads](\'{"n": 5}\')["n"])', "loads reads text."),
 b('import json\nprint(json.dumps([1, 2]))', 0, "import JSON", "Module names are case sensitive.", "Import it"),
 b('import json\nwith open("a.json", "w") as f:\n    json.dump([3], f)\nprint(open("a.json").read())', 3, "    json.dumps([3], f)", "dump writes to a file; dumps only makes a string.", "Save it"),
 s('import json\ntext = json.dumps({"hp": 3})\ncopy = json.loads(text)\ncopy["hp"] += 1\nprint(copy["hp"])', "Make the text, then read it back.", "Round trip")]
L["u4l6"] = [
 o('import random\nprint(random.randint(4, 4))', ["0", "8", "3"], "Both ends are included, so only 4 is possible."),
 o('import random\nprint(random.choice(["z"]))', ["['z']", "0", "None"], "choice picks one item from the list."),
 o('import random\nrandom.seed(2)\na = random.random()\nrandom.seed(2)\nprint(a == random.random())', ["False", "None", "0.5"], "The same seed repeats the same numbers."),
 k('[import] random\nprint(random.randint(1, 1))', "import brings the module in."),
 k('import random\nn = random.[randint](7, 7)\nprint(n)', "randint gives a whole number."),
 b('import random\nprint(random.choice("aaa"))', 1, "print(choice(\"aaa\"))", "The function lives inside the random module.", "Pick one"),
 b('import random\ncards = [1]\nrandom.shuffle(cards)\nprint(cards)', 2, "cards = random.shuffle(cards)", "shuffle changes the list and returns None.", "Shuffle"),
 s('import random\nbag = [1, 2, 3]\nrandom.shuffle(bag)\nbag.sort()\nprint(bag)' if False else 'import random\nx = random.randint(3, 3)\ny = x * 2\nprint(y)', "Import before use.", "Use the die")]
L["u4l7"] = [
 o('from datetime import date\nprint(date(2026, 3, 5))', ["5/3/2026", "2026, 3, 5", "05-03-2026"], "Dates print as year-month-day."),
 o('from datetime import date\nd = date(2026, 1, 10) - date(2026, 1, 1)\nprint(d.days)', ["10", "8", "11"], "Nine days lie between them."),
 o('from datetime import date, timedelta\nprint(date(2026, 1, 31) + timedelta(days=1))', ["2026-01-32", "2026-02-02", "2026-01-31"], "It rolls over into February."),
 k('from datetime import [date]\nprint(date(2026, 1, 1).year)', "Import the date type."),
 k('from datetime import date\nprint(date(2026, 7, 4).[month])', "month is a part of the date."),
 b('from datetime import date\nprint(date(2026, 12, 25).day)', 1, "print(date(25, 12, 2026).day)", "The order is year, month, day.", "Right order"),
 b('from datetime import date\nprint(date.fromisoformat("2026-05-01").month)', 1, 'print("2026-05-01".month)', "Text has no month until it becomes a date.", "Read a date"),
 s('from datetime import date, timedelta\nstart = date(2026, 1, 1)\ndue = start + timedelta(days=14)\nprint(due)', "Each line uses the one before.", "Due date")]
L["u4l8"] = [
 o('from collections import Counter\nprint(Counter("aab")["a"])', ["1", "3", "aa"], "a appears twice."),
 o('import math\nprint(math.ceil(4.1), math.floor(4.9))', ["4 5", "4 4", "5 5"], "ceil goes up, floor goes down."),
 o('from collections import Counter\nprint(Counter(["x", "y", "y"]).most_common(1))', ["y", "['y']", "[('x', 1)]"], "You get a list of (item, count) pairs."),
 k('import math\nprint(math.[sqrt](81))', "sqrt is the square root."),
 k('from collections import [Counter]\nprint(Counter("zz")["z"])', "Counter counts things."),
 b('import math\nprint(math.floor(9.7))', 1, "print(floor(9.7))", "floor is inside math.", "Round down"),
 b('from collections import Counter\nprint(Counter("abb").most_common(1)[0][0])', 1, 'print(Counter("abb").most_common(1)[0])', "That gives the pair, not just the letter.", "Most common"),
 s('from collections import Counter\ntally = Counter("xyy")\ntop = tally.most_common(1)[0]\nprint(top)', "Import, then count.", "Tally")]
L["u4l9"] = [
 o('print(list(zip([1, 2], "ab")))', ["[1, 2, 'a', 'b']", "[('a', 1), ('b', 2)]", "[(1, 2), ('a', 'b')]"], "zip pairs items by position."),
 o('print(any([False, True]), all([False, True]))', ["False True", "True True", "False False"], "any needs one, all needs every one."),
 o('print(dict(zip("ab", [1, 2])))', ["{1: 'a', 2: 'b'}", "[('a', 1), ('b', 2)]", "{'ab': [1, 2]}"], "Keys come from the first, values from the second."),
 k('for a, b in [zip]([1], [2]):\n    print(a + b)', "zip walks two lists together."),
 k('print([all](n > 0 for n in [1, 2]))', "all of them are above 0.", "any"),
 b('print(any(c.isdigit() for c in "a1"))', 0, 'print(all(c.isdigit() for c in "a1"))', "Only one needs to be a digit.", "Any digit"),
 b('n = ["a", "b"]\nfor x, y in zip(n, [1, 2]):\n    print(x, y)', 1, "for x, y in n, [1, 2]:", "zip is what pairs them.", "Pair up"),
 s('names = ["Al", "Bo"]\nages = [len(n) + 5 for n in names]\nbook = dict(zip(names, ages))\nprint(book["Bo"])', "Both lists must exist first.", "Build a dictionary")]
L["u4l10"] = [
 o('def a():\n    return 2\ndef main():\n    print(a() * 5)\nmain()', ["2", "7", "a() * 5"], "main uses the small function."),
 o('if __name__ == "__main__":\n    print("run")\nelse:\n    print("imported")', ["imported", "run\nimported", "__main__"], "Run directly, the name is __main__."),
 o('def clean(s):\n    return s.strip().lower()\nprint(clean(" HI ") + "!")', ["HI!", "hi !", "HI !"], "Strip first, then lower."),
 k('def main():\n    print("go")\nif [__name__] == "__main__":\n    main()', "__name__ tells how the file is being run."),
 k('def add(a, b):\n    return a + b\ndef main():\n    print([add](1, 2))\nmain()', "Call the helper from main."),
 b('def main():\n    print("hi")\nmain()', 2, "main", "main is only run when it has ().", "Start it"),
 b('def parse(t):\n    return int(t)\nprint(parse("2") + 1)', 1, "    int(t)", "The value must be returned.", "Parse it"),
 s('def main():\n    v = [2, 3]\n    v.append(4)\n    print(sum(v))\nmain()', "Helpers first, then main, then the call.", "Put it together")]

L["u5l1"] = [
 o('class A:\n    def __init__(self, n):\n        self.n = n\nx = A(3)\ny = A(8)\nprint(x.n, y.n)', ["8 8", "3 3", "n n"], "Each object keeps its own data."),
 o('class A:\n    def __init__(self):\n        print("made")\nA()\nA()', ["made", "nothing", "A\nA"], "__init__ runs for every new object."),
 o('class P:\n    def __init__(self, a, b=1):\n        self.total = a + b\nprint(P(4).total)', ["4", "1", "41"], "b takes its default."),
 k('[class] Cat:\n    pass\nc = Cat()\nprint("ok")', "class defines a new type."),
 k('class C:\n    def [__init__](self):\n        self.v = 2\nprint(C().v)', "__init__ sets the object up."),
 b('class D:\n    def __init__(self, name):\n        self.name = name\nprint(D("Bo").name)', 2, "        name = name", "Without self. it is thrown away.", "Keep the name"),
 b('class E:\n    def __init__(self, v):\n        self.v = v\nprint(E(5).v)', 1, "    def __init__(v):", "The first parameter is always self.", "Don't forget self"),
 s('class Car:\n    def __init__(self, c):\n        self.colour = c\ncar = Car("red")\nprint(car.colour)', "Define the class before making an object.", "Build a car")]
L["u5l2"] = [
 o('class C:\n    def __init__(self):\n        self.v = 0\n    def up(self):\n        self.v += 1\nc = C()\nc.up()\nc.up()\nprint(c.v)', ["1", "0", "None"], "Each call changes the same object."),
 o('class G:\n    def hi(self, who):\n        return "hi " + who\nprint(G().hi("you"))', ["hi who", "you", "hi "], "self is filled in for you."),
 o('class B:\n    def __init__(self):\n        self.items = []\n    def add(self, x):\n        self.items.append(x)\n        return len(self.items)\nb = B()\nb.add("a")\nprint(b.add("b"))', ["1", "b", "None"], "After two adds there are two items."),
 k('class M:\n    def two([self]):\n        return 2\nprint(M().two())', "Methods take self first."),
 k('class N:\n    x = 4\n    def get(self):\n        return [self].x\nprint(N().get())', "self. reaches the object's data."),
 b('class Q:\n    def go(self):\n        return "go"\nprint(Q().go())', 3, "print(Q().go)", "The method needs () to run.", "Call it"),
 b('class R:\n    def __init__(self):\n        self.n = 1\n    def show(self):\n        print(self.n)\nR().show()', 4, "        print(n)", "The value lives on self.", "Show the number"),
 s('class Bank:\n    def __init__(self):\n        self.money = 1\nb = Bank()\nb.money += 7\nprint(b.money)', "Make the object, call, then read.", "Pay in")]
L["u5l3"] = [
 o('class A:\n    def __str__(self):\n        return "I am A"\nprint(A())', ["A", "A()", "__str__"], "print uses __str__."),
 o('class B:\n    def __len__(self):\n        return 7\nprint(len(B()))', ["0", "1", "B"], "len calls __len__."),
 o('class P:\n    def __init__(self, n):\n        self.n = n\n    def __eq__(self, o):\n        return self.n == o.n\nprint(P(1) == P(1))', ["False", "1", "None"], "__eq__ compares the numbers."),
 k('class T:\n    def [__str__](self):\n        return "T!"\nprint(T())', "__str__ gives the printed text."),
 k('class U:\n    def [__len__](self):\n        return 3\nprint(len(U()))', "__len__ makes len work."),
 b('class V:\n    def __str__(self):\n        return "v"\nprint(V())', 2, '        print("v")', "__str__ must return the text.", "Return the text"),
 b('class W:\n    def __str__(self):\n        return "w" + str(2)\nprint(W())', 2, '        return "w" + 2', "Join only text to text.", "Label it"),
 s('class Tag:\n    def __str__(self):\n        return "#py"\nt = Tag()\nprint(t)', "Define, create, print.", "Print a tag")]
L["u5l4"] = [
 o('class I:\n    def __init__(self, p):\n        self.p = p\na = [I(2), I(5)]\nprint(sum(i.p for i in a))', ["25", "2", "5"], "The prices are added."),
 o('class I:\n    def __init__(self, n):\n        self.n = n\na = [I("x"), I("y")]\nprint([i.n for i in a])', ["['I', 'I']", "xy", "[x, y]"], "The comprehension collects each name."),
 o('class S:\n    def __init__(self, v):\n        self.v = v\nprint(max([S(3), S(9)], key=lambda s: s.v).v)', ["3", "12", "9.0"], "max compares by v."),
 k('class I:\n    def __init__(self, v):\n        self.v = v\nfor i in [I(1)]:\n    print(i[.v])', "A dot reads the attribute."),
 k('class J:\n    done = True\nprint(len([j for j in [J(), J()] [if] j.done]))', "if filters the objects."),
 b('class K:\n    def __init__(self, n):\n        self.n = n\nk = [K(4)]\nprint(k[0].n)', 4, "print(k.n)", "k is a list. Pick an item first.", "First object"),
 b('class Z:\n    def __init__(self, n):\n        self.n = n\nprint(sum(z.n for z in [Z(1), Z(2)]))', 3, "print(sum([Z(1), Z(2)]))", "Objects can't be added; add their numbers.", "Total them"),
 s('class Pet:\n    def __init__(self, n):\n        self.n = n\npets = [Pet("Bo")]\npets.append(Pet("Mo"))\nprint(pets[-1].n)', "Create the list before appending.", "Newest pet")]
L["u5l5"] = [
 o('class A:\n    def f(self):\n        return "a"\nclass B(A):\n    pass\nprint(B().f())', ["b", "None", "B"], "B inherits f from A."),
 o('class A:\n    def f(self):\n        return "a"\nclass B(A):\n    def f(self):\n        return "b" + super().f()\nprint(B().f())', ["a", "b", "ab"], "super() calls the parent's version."),
 o('class A:\n    pass\nclass B(A):\n    pass\nprint(isinstance(B(), A), isinstance(A(), B))', ["True True", "False True", "False False"], "A B is an A, but not the other way round."),
 k('class A:\n    v = 1\nclass B([A]):\n    pass\nprint(B.v)', "The parent goes in the brackets."),
 k('class A:\n    def __init__(self):\n        self.x = 5\nclass B(A):\n    def __init__(self):\n        [super]().__init__()\nprint(B().x)', "super() reaches the parent."),
 b('class A:\n    def s(self):\n        return "A"\nclass B(A):\n    def s(self):\n        return "B"\nprint(B().s())', 4, "    def t(self):", "Use the same name to replace a method.", "Override it"),
 b('class A:\n    def __init__(self, n):\n        self.n = n\nclass B(A):\n    pass\nprint(B(3).n)', 3, "class B:", "Without (A), B has none of A's setup.", "Inherit it"),
 s('class Shape:\n    sides = 4\nclass Sq(Shape):\n    total = Shape.sides * 2\nprint(Sq.total)', "The parent must be defined first.", "Child class")]
DC = 'from dataclasses import dataclass\n@dataclass\nclass '
L["u5l6"] = [
 o(DC + 'P:\n    x: int\n    y: int = 0\nprint(P(3))', ["P(3, 0)", "3 0", "P"], "The printed form names each field."),
 o(DC + 'Q:\n    n: str\nprint(Q("a") == Q("a"))', ["False", "a", "None"], "Dataclasses compare their fields."),
 o(DC + 'R:\n    hp: int = 10\na = R()\na.hp -= 4\nprint(a.hp, R().hp)', ["6 6", "10 10", "4 10"], "Each object has its own value."),
 k(DC.replace("@dataclass", "@[dataclass]") + 'S:\n    v: int\nprint(S(2).v)', "@dataclass writes __init__ for you."),
 k('from dataclasses import [dataclass]\n@dataclass\nclass T:\n    v: int = 8\nprint(T().v)', "Import the decorator first."),
 b(DC + 'U:\n    name: str\n    age: int = 1\nprint(U("Al").age)', 4, "    name: str = \"\"\n    age: int", "A field without a default can't follow one with a default.", "Field order") if False else b(DC + 'U:\n    age: int = 1\nprint(U().age)', 3, "    age = 1", "Without a type it isn't a field, so nothing changes here but...", "Field") if False else b(DC + 'U:\n    age: int\nprint(U(4).age)', 3, "    age = 0", "A field needs a type, or it can't be passed in.", "Add the type"),
 b(DC + 'V:\n    w: int\nprint(V(5).w)', 1, "", "Without the decorator there is no __init__ taking w.", "Decorate it"),
 s(DC + 'Box:\n    size: int\nb = Box(4)\nprint(b.size * 2)', "Import, decorate, define, use.", "Make a box")]
L["u5l7"] = [
 o('class S:\n    def __init__(self):\n        self.side = 2\n    @property\n    def area(self):\n        return self.side ** 2\ns = S()\ns.side = 5\nprint(s.area)', ["4", "10", "2"], "It is worked out when you read it."),
 o('class N:\n    first, last = "A", "B"\n    @property\n    def full(self):\n        return self.first + self.last\nprint(N().full)', ["A B", "full", "A"], "No brackets are needed."),
 o('class B:\n    money = 3\n    @property\n    def rich(self):\n        return self.money > 100\nprint(B().rich)', ["True", "3", "rich"], "3 is not over 100."),
 k('class C:\n    @[property]\n    def two(self):\n        return 2\nprint(C().two)', "property reads like a value."),
 k('class D:\n    w = 3\n    @property\n    def double(self):\n        return self.w * 2\nprint(D().[double])', "Read it without brackets."),
 b('class E:\n    @property\n    def v(self):\n        return 9\nprint(E().v)', 4, "print(E().v())", "A property is not called.", "Just read it"),
 b('class F:\n    n = 4\n    @property\n    def half(self):\n        return self.n / 2\nprint(F().half)', 2, "    # half", "Without @property you get the method itself.", "Make it a property") if False else b('class F:\n    n = 4\n    @property\n    def half(self):\n        return self.n / 2\nprint(F().half)', 4, "        return n / 2", "The value is on self.", "Half of it"),
 s('class Sq:\n    @property\n    def edge(self):\n        return 12\nsq = Sq()\nprint(sq.edge + 1)', "The decorator sits right above the method.", "Perimeter")]
L["u5l8"] = [
 o('def g():\n    yield 1\n    yield 2\nfor x in g():\n    print(x, end="")', ["1", "21", "[1, 2]"], "Each yield hands out one value."),
 o('def g():\n    print("a")\n    yield 1\n    print("b")\n    yield 2\nx = g()\nnext(x)', ["a\nb", "1", "nothing"], "It runs only up to the first yield."),
 o('def g(n):\n    for i in range(n):\n        yield i * i\nprint(list(g(4)))', ["[1, 4, 9, 16]", "[0, 1, 2, 3]", "[9]"], "list collects every yielded value."),
 k('def g():\n    [yield] 7\nprint(next(g()))', "yield makes a generator."),
 k('def g():\n    yield 3\nit = g()\nprint([next](it))', "next takes one value."),
 b('def g():\n    yield 1\n    yield 2\nprint(sum(g()))', 1, "    return 1", "return ends at once, so there is nothing to add up.", "Two values"),
 b('def g():\n    n = 3\n    while n:\n        yield n\n        n -= 1\nprint(list(g()))', 4, "        n -= 2", "3 then 1 then -1 never reaches 0 exactly, so count down by one.", "Countdown") if False else b('def g():\n    for n in [3, 2]:\n        yield n\nprint(list(g()))', 2, "        print(n)", "Printing doesn't hand the value out.", "Hand them out"),
 s('def letters():\n    yield "a"\n    yield "b"\nout = "".join(letters())\nprint(out)', "Define the generator, then use it.", "Join letters")]
L["u5l9"] = [
 o('assert 1 + 1 == 2\nprint("ok")', ["2", "True", "nothing"], "A true assert does nothing."),
 o('try:\n    assert 2 > 3, "no"\n    print("a")\nexcept AssertionError as e:\n    print(e)', ["a", "False", "AssertionError"], "The message is shown."),
 o('def d(n):\n    return n + n\nassert d(3) == 6\nprint(d("x"))', ["x2", "6", "x + x"], "Adding strings joins them."),
 k('[assert] len("ab") == 2\nprint("pass")', "assert checks something is true."),
 k('def sq(n):\n    return n * n\nassert sq(3) [==] 9\nprint("ok")', "== compares."),
 b('def inc(n):\n    return n + 1\nassert inc(1) == 2\nprint("ok")', 1, "    return n", "The test catches that nothing was added.", "Pass the test"),
 b('def neg(n):\n    return -n\nassert neg(2) == -2\nprint("ok")', 2, "assert neg(2) == 2", "The test itself expected the wrong thing.", "Fix the test"),
 s('v = [1, 2]\nv.append(3)\nassert len(v) == 3\nv.pop(0)\nprint(sum(v))', "Change, check, then use.", "Check then add")]
L["u5l10"] = [
 o('import csv, io\nr = list(csv.reader(io.StringIO("a,b\\n1,2\\n")))\nprint(r[1])', ["[1, 2]", "['a', 'b']", "1,2"], "Every value is read as text."),
 o('import csv, io\nfor row in csv.DictReader(io.StringIO("n,age\\nAl,9\\n")):\n    print(row["n"], row["age"])', ["n age", "Al age", "n 9"], "The first line gives the keys."),
 o('import csv, io\nrows = csv.DictReader(io.StringIO("x\\n4\\n5\\n"))\nprint(sum(int(r["x"]) for r in rows))', ["45", "2", "4"], "Convert each value, then add."),
 k('import csv, io\nfor r in csv.[reader](io.StringIO("q,w")):\n    print(r)', "reader gives each row as a list."),
 k('import csv, io\nfor r in csv.[DictReader](io.StringIO("k\\nv")):\n    print(r["k"])', "DictReader uses the header as keys."),
 b('import csv, io\nfor r in csv.DictReader(io.StringIO("p\\n3")):\n    print(int(r["p"]) * 2)', 2, '    print(r["p"] * 2)', "The value is text, so it was repeated.", "Double it"),
 b('import csv, io\nfor r in csv.reader(io.StringIO("a,b")):\n    print(r[1])', 2, '    print(r["b"])', "A plain reader gives lists: use a position.", "Second column"),
 s('import csv, io\ndata = io.StringIO("n\\nBo")\nrows = list(csv.DictReader(data))\nprint(rows[0]["n"])', "Each line uses the one before.", "Read a table")]
