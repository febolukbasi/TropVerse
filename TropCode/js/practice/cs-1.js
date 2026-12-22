/* Exercises for the C# path: 8 per lesson, added to the normal games. In each oracle the first option is the right one.
   Each snippet is a whole Program.cs. Check with: node dev/tropcode/tools/verify_cs_practice.mjs */
(function () {
"use strict";
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const P = window.TropPractice;
P.cs = (lesson, topic, list) => {
  const bank = window.TROP_BANK.cs, seen = P.lessons["cs-" + lesson] = [];
  list.forEach((x, i) => {
    const item = Object.assign({ id: "cs-x" + lesson + "-" + (i + 1), topic, lesson }, x);
    const kind = item.kind; delete item.kind;
    if (typeof item.lines === "string") item.lines = item.lines.split("\n");
    if (kind === "oracle") {
      const right = item.opts[0];
      item.opts = item.opts.map((o, n) => [hash(item.id + n), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      item.ans = item.opts.indexOf(right);
    }
    if (kind === "blanks") item.prompt = "Fill the gap so it prints: " + item.expect.replace(/\n/g, " ⏎ ");
    bank[kind].push(item); seen.push({ kind, id: item.id });
  });
};
const { o, k, b, s, cs: add } = P;

add("u1l1", "Printing", [
o(1, 'Console.WriteLine("Hi");\nConsole.WriteLine("there");', ["Hi\nthere", "Hi there", "there\nHi", "An error"], "Each WriteLine makes its own line, in order."),
o(2, 'Console.WriteLine("2 + 3");\nConsole.WriteLine(2 + 3);', ["2 + 3\n5", "5\n5", "2 + 3\n2 + 3", "23\n5"], "In quotes it is text. Without quotes C# does the maths."),
o(3, 'Console.Write("A");\nConsole.Write("B");\nConsole.WriteLine("C");', ["ABC", "A\nB\nC", "AB\nC", "A B C"], "Write stays on the same line; WriteLine ends it."),
k(1, 'Console.____("Ready");', ["WriteLine", "Write"], "Ready", "WriteLine prints a line of text."),
k(2, 'Console.WriteLine("Go")____', ";", "Go", "Every statement ends with a semicolon."),
b(1, "Say hello", "Print Hello", '// greet\nConsole.WriteLine(Hello);', 1, 'Console.WriteLine("Hello");', "Hello", "Without quotes C# looks for a variable called Hello."),
b(3, "Capital matters", "Print 12", 'int dozen = 12;\nconsole.WriteLine(dozen);', 1, 'Console.WriteLine(dozen);', "12", "C# is case-sensitive: the class is Console."),
s(2, "Count down", "Print 3 2 1", 'Console.WriteLine(3);\nConsole.WriteLine(2);\nConsole.WriteLine(1);', "3\n2\n1", "Lines run from top to bottom."),
]);
add("u1l2", "Variables", [
o(1, 'int cups = 2;\ncups = cups + 3;\nConsole.WriteLine(cups);', ["5", "2", "23", "An error"], "The old value plus 3 is stored back in cups."),
o(2, 'int a = 4;\nint b = a;\nb = b + 1;\nConsole.WriteLine($"{a} {b}");', ["4 5", "5 5", "4 4", "5 4"], "b gets a copy of the number, so a stays 4."),
o(3, 'int n = 5;\nn = "five";\nConsole.WriteLine(n);', ["An error", "five", "5", "0"], "An int variable can't hold text. The compiler refuses."),
k(1, '____ age = 30;\nConsole.WriteLine(age);', ["int", "var", "long"], "30", "int holds whole numbers."),
k(2, '____ name = "Ida";\nConsole.WriteLine(name);', ["string", "var"], "Ida", "Text is stored in a string."),
b(1, "Decimal price", "Print 2.5", 'int price = 2.5;\nConsole.WriteLine(price);', 0, 'double price = 2.5;', "2.5", "Decimals need double, not int."),
b(3, "Declared twice", "Print 8", 'int total = 5;\nint total = total + 3;\nConsole.WriteLine(total);', 1, 'total = total + 3;', "8", "Write the type only when you first make the variable."),
s(2, "Swap values", "Print b a", 'string x = "a", y = "b";\nstring temp = x;\nx = y;\ny = temp;\nConsole.WriteLine($"{x} {y}");', "b a", "Save one value in temp before overwriting it."),
]);
add("u1l3", "Maths", [
o(1, 'Console.WriteLine(2 + 3 * 4);', ["14", "20", "24", "9"], "Multiplication happens before addition."),
o(2, 'Console.WriteLine(17 / 5);\nConsole.WriteLine(17 % 5);', ["3\n2", "3.4\n2", "2\n3", "3.4\n0"], "int division drops decimals; % gives the remainder."),
o(3, 'double r = 7 / 2;\nConsole.WriteLine(r);', ["3", "3.5", "3.0", "4"], "7 / 2 is worked out as ints (3) before being stored. C# prints a whole double without .0."),
k(1, 'Console.WriteLine(10 ____ 3);', "%", "1", "% gives what is left over after dividing."),
k(2, 'int x = 10;\nx ____ 5;\nConsole.WriteLine(x);', "-=", "5", "-= takes away and stores the result."),
b(1, "Fair share", "Print 2.5", 'int slices = 10;\nConsole.WriteLine(slices / 4);', 1, 'Console.WriteLine(slices / 4.0);', "2.5", "Divide by a decimal to keep the decimals."),
b(3, "Average", "Print 15", 'int a = 10, c = 20;\ndouble avg = a + c / 2;\nConsole.WriteLine(avg);', 1, 'double avg = (a + c) / 2;', "15", "Without brackets only c is halved."),
s(2, "Spend and double", "Print 6", 'int money = 20;\nmoney -= 17;\nmoney *= 2;\nConsole.WriteLine(money);', "6", "The order of the steps changes the result."),
]);
add("u1l4", "Text", [
o(1, 'string w = "cat";\nConsole.WriteLine(w.Length);', ["3", "2", "4", "cat"], "cat has three letters."),
o(2, 'Console.WriteLine("Sum: " + 2 + 3);', ["Sum: 23", "Sum: 5", "Sum: 2 3", "An error"], "Joining runs left to right, so 2 then 3 are added as text."),
o(3, 'string s = "hi";\ns.ToUpper();\nConsole.WriteLine(s);', ["hi", "HI", "Hi", "An error"], "Strings never change. The capitals were thrown away."),
k(1, 'string w = "Code";\nConsole.WriteLine(w.____);', "Length", "4", "Length counts the characters. It has no brackets."),
k(2, 'string w = "go";\nConsole.WriteLine(w.____());', "ToUpper", "GO", "ToUpper() makes a capital copy."),
b(1, "Fill it in", "Print Hi Sam", 'string who = "Sam";\nConsole.WriteLine("Hi {who}");', 1, 'Console.WriteLine($"Hi {who}");', "Hi Sam", "Braces only work when the string starts with $."),
b(3, "Maths first", "Print Total 7", 'int a = 3, c = 4;\nConsole.WriteLine("Total " + a + c);', 1, 'Console.WriteLine("Total " + (a + c));', "Total 7", "Brackets make the numbers add before joining."),
s(2, "Shout the city", "Print LIMA city", 'string city = "lima";\ncity = city.ToUpper();\ncity = city + " city";\nConsole.WriteLine(city);', "LIMA city", "Capitalise before adding, or the whole text turns into capitals."),
]);
add("u1l5", "Comparing", [
o(1, 'Console.WriteLine(5 > 3);', ["True", "true", "5", "An error"], "A comparison gives a bool, and C# prints it with a capital letter."),
o(2, 'int age = 18;\nConsole.WriteLine(age != 18);\nConsole.WriteLine(age >= 18);', ["False\nTrue", "True\nTrue", "False\nFalse", "True\nFalse"], "!= means not equal; >= includes equal."),
o(3, 'string a = "Yes";\nConsole.WriteLine(a == "yes");', ["False", "True", "Yes", "An error"], "Comparing text cares about capital letters."),
k(1, 'int n = 4;\nConsole.WriteLine(n ____ 4);', ["==", "<=", ">="], "True", "== asks whether two numbers are equal."),
k(2, 'string w = "sun";\nConsole.WriteLine(w.____("sun"));', ["Equals", "Contains", "StartsWith", "EndsWith"], "True", "Equals compares two pieces of text."),
b(1, "Is it ten", "Print True", 'int n = 10;\nConsole.WriteLine(n = 9);', 1, 'Console.WriteLine(n == 10);', "True", "One = stores a value; == compares."),
b(3, "Ignore capitals", "Print True", 'string typed = "OK";\nConsole.WriteLine(typed == "ok");', 1, 'Console.WriteLine(typed.ToLower() == "ok");', "True", "Lower the text first so capitals don't matter."),
s(2, "Old enough", "Print True", 'int age = 12;\nage += 6;\nbool adult = age >= 18;\nConsole.WriteLine(adult);', "True", "Work out the bool after the age has changed."),
]);
add("u1l6", "if and else", [
o(1, 'int t = 30;\nif (t > 25)\n{\n    Console.WriteLine("hot");\n}\nelse\n{\n    Console.WriteLine("mild");\n}', ["hot", "mild", "hot\nmild", "An error"], "30 is above 25, so only the first block runs."),
o(2, 'int n = 50;\nif (n > 10) Console.WriteLine("A");\nelse if (n > 20) Console.WriteLine("B");\nelse Console.WriteLine("C");', ["A", "B", "A\nB", "C"], "C# stops at the first true condition."),
o(3, 'int n = 1;\nif (n > 5)\n    Console.WriteLine("x");\n    Console.WriteLine("y");', ["y", "x\ny", "x", "An error"], "Without braces only the first line belongs to the if."),
k(1, 'int n = 3;\nif (n > 1)\n{\n    Console.WriteLine("yes");\n}\n____\n{\n    Console.WriteLine("no");\n}', "else", "yes", "else covers every other case."),
k(2, 'int score = 70;\nif (score ____ 50) Console.WriteLine("pass");', [">", ">=", "!="], "pass", "The condition must be true for 70."),
b(1, "Stray semicolon", "Print only done", 'int n = 1;\nif (n > 5);\n    Console.WriteLine("big");\nConsole.WriteLine("done");', 1, 'if (n > 5)', "done", "A ; after the condition ends the if early."),
b(3, "Order of checks", "Print gold", 'int points = 95;\nif (points > 50) Console.WriteLine("silver");\nelse if (points > 90) Console.WriteLine("gold");', 1, 'if (points > 50 && points <= 90) Console.WriteLine("silver");', "gold", "The wider test caught 95 first."),
s(2, "Grade it", "Print B", 'int m = 75;\nif (m >= 90) Console.WriteLine("A");\nelse if (m >= 70) Console.WriteLine("B");\nelse Console.WriteLine("C");', "B", "if comes first, else if next, else last."),
]);
add("u1l7", "Logic", [
o(1, 'Console.WriteLine(true && false);', ["False", "True", "An error", "0"], "&& needs both sides true."),
o(2, 'Console.WriteLine(!(3 > 5) || false);', ["True", "False", "An error", "3"], "3 > 5 is false, and ! flips it to true."),
o(3, 'Console.WriteLine(true || false && false);', ["True", "False", "An error", "TrueFalse"], "&& is worked out before ||."),
k(1, 'int a = 20;\nConsole.WriteLine(a > 13 ____ a < 30);', ["&&", "||"], "True", "&& means both must be true."),
k(2, 'bool rain = false;\nConsole.WriteLine(____rain);', "!", "True", "! flips false to true."),
b(1, "Either day", "Print rest", 'string d = "sun";\nif (d == "sat" && d == "sun") Console.WriteLine("rest");', 1, 'if (d == "sat" || d == "sun") Console.WriteLine("rest");', "rest", "A day can't be both, so use ||."),
b(3, "In range", "Print False", 'int n = 200;\nbool ok = n > 0 || n < 100;\nConsole.WriteLine(ok);', 1, 'bool ok = n > 0 && n < 100;', "False", "Being in a range needs both tests."),
s(2, "Ticket check", "Print in", 'int age = 9;\nbool tiny = age < 5;\nbool allowed = !tiny && age > 8;\nif (allowed) Console.WriteLine("in");', "in", "Each value has to exist before the next line uses it."),
]);
add("u1l8", "for loops", [
o(1, 'for (int i = 0; i < 3; i++)\n{\n    Console.WriteLine(i);\n}', ["0\n1\n2", "1\n2\n3", "0\n1\n2\n3", "3"], "i starts at 0 and stops before 3."),
o(2, 'int sum = 0;\nfor (int i = 1; i <= 4; i++) sum += i;\nConsole.WriteLine(sum);', ["10", "4", "6", "15"], "1 + 2 + 3 + 4 is 10."),
o(3, 'for (int i = 10; i > 0; i -= 4)\n{\n    Console.Write(i + " ");\n}', ["10 6 2 ", "10 6 2 -2 ", "10 6 ", "6 2 "], "It stops once i is no longer above 0."),
k(1, 'for (int i = 1; i <= 3; ____)\n{\n    Console.Write(i);\n}', ["i++", "++i", "i += 1"], "123", "i++ adds one after each round."),
k(2, 'for (int i = 1; i ____ 4; i++) Console.Write(i);', "<=", "1234", "<= includes 4."),
b(1, "Three cheers", "Print hip three times", 'for (int i = 0; i <= 3; i++)\n{\n    Console.WriteLine("hip");\n}', 0, 'for (int i = 0; i < 3; i++)', "hip\nhip\nhip", "0 to 3 inclusive is four rounds."),
b(3, "Keep the total", "Print 6", 'int total = 0;\nfor (int i = 1; i <= 3; i++)\n{\n    total = i;\n}\nConsole.WriteLine(total);', 3, '    total += i;', "6", "= replaces the total each round; += adds to it."),
s(2, "Sum of evens", "Print 12", 'int sum = 0;\nfor (int i = 2; i <= 6; i += 2)\n    sum += i;\nConsole.WriteLine(sum);', "12", "Start the total before the loop and print after it."),
]);
add("u1l9", "while loops", [
o(1, 'int n = 3;\nwhile (n > 0)\n{\n    Console.WriteLine(n);\n    n--;\n}', ["3\n2\n1", "3\n2\n1\n0", "2\n1\n0", "3"], "The loop ends when n reaches 0."),
o(2, 'int x = 1;\nwhile (x < 20) x *= 3;\nConsole.WriteLine(x);', ["27", "9", "20", "81"], "1, 3, 9, 27: it stops once x is not below 20."),
o(3, 'int n = 5;\ndo\n{\n    Console.WriteLine(n);\n    n++;\n} while (n < 3);', ["5", "An error", "5\n6", "3"], "do-while always runs once before testing."),
k(1, 'int i = 0;\n____ (i < 2)\n{\n    Console.Write("x");\n    i++;\n}', "while", "xx", "while repeats as long as the condition holds."),
k(2, 'int n = 8;\nwhile (n > 1) n ____ 2;\nConsole.WriteLine(n);', "/=", "1", "Halving moves n towards the end of the loop."),
b(1, "Count up", "Print 1 2 3", 'int i = 1;\nwhile (i < 3)\n{\n    Console.WriteLine(i);\n    i++;\n}', 1, 'while (i <= 3)', "1\n2\n3", "< stops before 3."),
b(3, "Wrong way", "Print 0", 'int n = 4;\nwhile (n > 0) n++;\nConsole.WriteLine(n);', 1, 'while (n > 0) n--;', "0", "Counting up overflows to a negative number instead of reaching 0."),
s(2, "Grow then trim", "Print 100", 'int n = 1;\nwhile (n < 50) n *= 5;\nn -= 25;\nConsole.WriteLine(n);', "100", "The loop finishes first, then 25 is taken away."),
]);
add("u1l10", "Methods", [
o(1, 'int Twice(int n)\n{\n    return n * 2;\n}\n\nConsole.WriteLine(Twice(4));', ["8", "4", "16", "n * 2"], "The call hands 4 to n and gets 8 back."),
o(2, 'void Hi(string name)\n{\n    Console.WriteLine($"Hi {name}");\n}\n\nHi("Bo");\nHi("Cy");', ["Hi Bo\nHi Cy", "Hi Bo", "Hi name\nHi name", "An error"], "Each call runs the method with its own input."),
o(3, 'void Change(int n)\n{\n    n = 99;\n}\n\nint a = 1;\nChange(a);\nConsole.WriteLine(a);', ["1", "99", "0", "An error"], "A method gets a copy of the number."),
k(1, 'int Add(int a, int b)\n{\n    ____ a + b;\n}\n\nConsole.WriteLine(Add(2, 2));', "return", "4", "return hands the answer back."),
k(2, '____ Wave()\n{\n    Console.WriteLine("wave");\n}\n\nWave();', "void", "wave", "void means nothing is returned."),
b(1, "Forgot the type", "Print 9", 'void Square(int n)\n{\n    return n * n;\n}\n\nConsole.WriteLine(Square(3));', 0, 'int Square(int n)', "9", "A method that returns a number must say int."),
b(3, "Use the result", "Print 11", 'int PlusOne(int n) => n + 1;\n\nint x = 10;\nPlusOne(x);\nConsole.WriteLine(x);', 3, 'x = PlusOne(x);', "11", "The returned value was thrown away."),
s(2, "Call chain", "Print 14", 'int a = 3;\na += 4;\nint b = Math.Max(a, 5);\nConsole.WriteLine(b * 2);', "14", "Each result feeds the next line."),
]);
})();
