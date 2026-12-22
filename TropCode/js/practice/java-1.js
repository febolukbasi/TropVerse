/* Exercises for the Java path: 8 per lesson, added to the normal games. In each oracle the first option is the right one.
   Snippets run inside main(); anything above "// in main:" sits outside it. Check with: node dev/tropcode/tools/verify_java_practice.mjs */
(function () {
"use strict";
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const P = window.TropPractice;
P.java = (lesson, topic, list) => {
  const bank = window.TROP_BANK.java, seen = P.lessons["java-" + lesson] = [];
  list.forEach((x, i) => {
    const item = Object.assign({ id: "java-x" + lesson + "-" + (i + 1), topic, lesson }, x);
    const kind = item.kind; delete item.kind;
    if (typeof item.lines === "string") item.lines = item.lines.split("\n");
    if (kind === "oracle") {
      const right = item.opts[0];
      item.opts = item.opts.map((o, n) => [hash(item.id + n), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      item.ans = item.opts.indexOf(right);
    }
    if (kind === "blanks") item.prompt = "Fill the gap so it prints: " + item.expect.replace(/\n/g, " ⏎ ");
    if (!/class Main\b/.test(item.code || (item.lines || []).join("\n"))) item.ctx = "inside main()";
    bank[kind].push(item); seen.push({ kind, id: item.id });
  });
};
const { o, k, b, s, java: add } = P;

add("u1l1", "Printing", [
o(1, 'System.out.println("Hi");\nSystem.out.println("there");', ["Hi\nthere", "Hi there", "there\nHi", "An error"], "Each println makes its own line, in order."),
o(2, 'System.out.println("2 + 3");\nSystem.out.println(2 + 3);', ["2 + 3\n5", "5\n5", "2 + 3\n2 + 3", "23\n5"], "In quotes it is text. Without quotes Java does the maths."),
o(3, 'System.out.print("A");\nSystem.out.print("B");\nSystem.out.println("C");', ["ABC", "A\nB\nC", "AB\nC", "A B C"], "print stays on the same line; only println ends it."),
k(1, 'System.out.____("Ready");', ["println", "print"], "Ready", "println prints a line of text."),
k(2, 'System.out.println("Go")____', ";", "Go", "Every statement ends with a semicolon."),
b(1, "Say hello", "Print Hello", '// greet\nSystem.out.println(Hello);', 1, 'System.out.println("Hello");', "Hello", "Without quotes Java looks for a variable called Hello."),
b(3, "Capital matters", "Print 12", 'int dozen = 12;\nsystem.out.println(dozen);', 1, 'System.out.println(dozen);', "12", "Java is case-sensitive: the class is System."),
s(2, "Count down", "Print 3 2 1", 'System.out.println(3);\nSystem.out.println(2);\nSystem.out.println(1);', "3\n2\n1", "Lines run from top to bottom."),
]);
add("u1l2", "Variables", [
o(1, 'int cups = 2;\ncups = cups + 3;\nSystem.out.println(cups);', ["5", "2", "23", "An error"], "The old value plus 3 is stored back in cups."),
o(2, 'int a = 4;\nint b = a;\nb = b + 1;\nSystem.out.println(a + " " + b);', ["4 5", "5 5", "4 4", "5 4"], "b gets a copy of the number, so a stays 4."),
o(3, 'int n = 5;\nn = "five";\nSystem.out.println(n);', ["An error", "five", "5", "0"], "An int variable can't hold text. The compiler refuses."),
k(1, '____ age = 30;\nSystem.out.println(age);', ["int", "var", "long"], "30", "int holds whole numbers."),
k(2, '____ name = "Ida";\nSystem.out.println(name);', ["String", "var"], "Ida", "Text is stored in a String."),
b(1, "Decimal price", "Print 2.5", 'int price = 2.5;\nSystem.out.println(price);', 0, 'double price = 2.5;', "2.5", "Decimals need double, not int."),
b(3, "Declared twice", "Print 8", 'int total = 5;\nint total = total + 3;\nSystem.out.println(total);', 1, 'total = total + 3;', "8", "Write the type only when you first make the variable."),
s(2, "Swap values", "Print b a", 'String x = "a", y = "b";\nString temp = x;\nx = y;\ny = temp;\nSystem.out.println(x + " " + y);', "b a", "Save one value in temp before overwriting it."),
]);
add("u1l3", "Maths", [
o(1, 'System.out.println(2 + 3 * 4);', ["14", "20", "24", "9"], "Multiplication happens before addition."),
o(2, 'System.out.println(17 / 5);\nSystem.out.println(17 % 5);', ["3\n2", "3.4\n2", "2\n3", "3.4\n0"], "int division drops decimals; % gives the remainder."),
o(3, 'double r = 7 / 2;\nSystem.out.println(r);', ["3.0", "3.5", "3", "4.0"], "7 / 2 is worked out as ints first (3), then stored as 3.0."),
k(1, 'System.out.println(10 ____ 3);', "%", "1", "% gives what is left over after dividing."),
k(2, 'int x = 10;\nx ____ 5;\nSystem.out.println(x);', "-=", "5", "-= takes away and stores the result."),
b(1, "Fair share", "Print 2.5", 'int slices = 10;\nSystem.out.println(slices / 4);', 1, 'System.out.println(slices / 4.0);', "2.5", "Divide by a decimal to keep the decimals."),
b(3, "Average", "Print 15.0", 'int a = 10, c = 20;\ndouble avg = a + c / 2;\nSystem.out.println(avg);', 1, 'double avg = (a + c) / 2;', "15.0", "Without brackets only c is halved."),
s(2, "Spend and double", "Print 6", 'int money = 20;\nmoney -= 17;\nmoney *= 2;\nSystem.out.println(money);', "6", "The order of the steps changes the result."),
]);
add("u1l4", "Text", [
o(1, 'String w = "cat";\nSystem.out.println(w.length());', ["3", "2", "4", "cat"], "cat has three letters."),
o(2, 'System.out.println("Sum: " + 2 + 3);', ["Sum: 23", "Sum: 5", "Sum: 2 3", "An error"], "Joining runs left to right, so 2 then 3 are added as text."),
o(3, 'String s = "hi";\ns.toUpperCase();\nSystem.out.println(s);', ["hi", "HI", "Hi", "An error"], "Strings never change. The capitals were thrown away."),
k(1, 'String w = "Java";\nSystem.out.println(w.____());', "length", "4", "length() counts the characters."),
k(2, 'String w = "go";\nSystem.out.println(w.____());', "toUpperCase", "GO", "toUpperCase() makes a capital copy."),
b(1, "Join it", "Print Hi Sam", 'String who = "Sam";\nSystem.out.println("Hi who");', 1, 'System.out.println("Hi " + who);', "Hi Sam", "A variable inside quotes is just text. Join it with +."),
b(3, "Maths first", "Print Total 7", 'int a = 3, c = 4;\nSystem.out.println("Total " + a + c);', 1, 'System.out.println("Total " + (a + c));', "Total 7", "Brackets make the numbers add before joining."),
s(2, "Shout the city", "Print LIMA city", 'String city = "lima";\ncity = city.toUpperCase();\ncity = city + " city";\nSystem.out.println(city);', "LIMA city", "Capitalise before adding, or the whole text turns into capitals."),
]);
add("u1l5", "Comparing", [
o(1, 'System.out.println(5 > 3);', ["true", "false", "5", "An error"], "A comparison gives a boolean."),
o(2, 'int age = 18;\nSystem.out.println(age != 18);\nSystem.out.println(age >= 18);', ["false\ntrue", "true\ntrue", "false\nfalse", "true\nfalse"], "!= means not equal; >= includes equal."),
o(3, 'String a = "Yes";\nSystem.out.println(a.equals("yes"));', ["false", "true", "Yes", "An error"], "equals cares about capital letters."),
k(1, 'int n = 4;\nSystem.out.println(n ____ 4);', ["==", "<=", ">="], "true", "== asks whether two numbers are equal."),
k(2, 'String w = "sun";\nSystem.out.println(w.____("sun"));', ["equals", "contains", "equalsIgnoreCase", "startsWith", "endsWith"], "true", "Compare text with equals."),
b(1, "Is it ten", "Print true", 'int n = 10;\nSystem.out.println(n = 9);', 1, 'System.out.println(n == 10);', "true", "One = stores a value; == compares."),
b(3, "Same word", "Print true", 'String typed = new String("ok");\nSystem.out.println(typed == "ok");', 1, 'System.out.println(typed.equals("ok"));', "true", "== on text checks for the same object, not the same letters."),
s(2, "Old enough", "Print true", 'int age = 12;\nage += 6;\nboolean adult = age >= 18;\nSystem.out.println(adult);', "true", "Work out the boolean after the age has changed."),
]);
add("u1l6", "if and else", [
o(1, 'int t = 30;\nif (t > 25) {\n    System.out.println("hot");\n} else {\n    System.out.println("mild");\n}', ["hot", "mild", "hot\nmild", "An error"], "30 is above 25, so only the first block runs."),
o(2, 'int n = 50;\nif (n > 10) System.out.println("A");\nelse if (n > 20) System.out.println("B");\nelse System.out.println("C");', ["A", "B", "A\nB", "C"], "Java stops at the first true condition."),
o(3, 'int n = 1;\nif (n > 5)\n    System.out.println("x");\n    System.out.println("y");', ["y", "x\ny", "x", "An error"], "Without braces only the first line belongs to the if."),
k(1, 'int n = 3;\nif (n > 1) {\n    System.out.println("yes");\n} ____ {\n    System.out.println("no");\n}', "else", "yes", "else covers every other case."),
k(2, 'int score = 70;\nif (score ____ 50) System.out.println("pass");', [">", ">=", "!="], "pass", "The condition must be true for 70."),
b(1, "Stray semicolon", "Print nothing but done", 'int n = 1;\nif (n > 5); {\n    System.out.println("big");\n}\nSystem.out.println("done");', 1, 'if (n > 5) {', "done", "A ; after the condition ends the if early."),
b(3, "Order of checks", "Print gold", 'int points = 95;\nif (points > 50) System.out.println("silver");\nelse if (points > 90) System.out.println("gold");', 1, 'if (points > 50 && points <= 90) System.out.println("silver");', "gold", "The wider test caught 95 first."),
s(2, "Grade it", "Print B", 'int m = 75;\nif (m >= 90) System.out.println("A");\nelse if (m >= 70) System.out.println("B");\nelse System.out.println("C");', "B", "if comes first, else if next, else last."),
]);
add("u1l7", "Logic", [
o(1, 'System.out.println(true && false);', ["false", "true", "An error", "0"], "&& needs both sides true."),
o(2, 'System.out.println(!(3 > 5) || false);', ["true", "false", "An error", "3"], "3 > 5 is false, ! flips it to true."),
o(3, 'System.out.println(true || false && false);', ["true", "false", "An error", "truefalse"], "&& is worked out before ||."),
k(1, 'int a = 20;\nSystem.out.println(a > 13 ____ a < 30);', ["&&", "||"], "true", "&& means both must be true."),
k(2, 'boolean rain = false;\nSystem.out.println(____rain);', "!", "true", "! flips false to true."),
b(1, "Either day", "Print rest", 'String d = "sun";\nif (d.equals("sat") && d.equals("sun")) System.out.println("rest");', 1, 'if (d.equals("sat") || d.equals("sun")) System.out.println("rest");', "rest", "A day can't be both, so use ||."),
b(3, "In range", "Print false", 'int n = 200;\nboolean ok = n > 0 || n < 100;\nSystem.out.println(ok);', 1, 'boolean ok = n > 0 && n < 100;', "false", "Being in a range needs both tests."),
s(2, "Ticket check", "Print in", 'int age = 9;\nboolean tiny = age < 5;\nboolean allowed = !tiny && age > 8;\nif (allowed) System.out.println("in");', "in", "Each value has to exist before the next line uses it."),
]);
add("u1l8", "for loops", [
o(1, 'for (int i = 0; i < 3; i++) {\n    System.out.println(i);\n}', ["0\n1\n2", "1\n2\n3", "0\n1\n2\n3", "3"], "i starts at 0 and stops before 3."),
o(2, 'int sum = 0;\nfor (int i = 1; i <= 4; i++) sum += i;\nSystem.out.println(sum);', ["10", "4", "6", "15"], "1 + 2 + 3 + 4 is 10."),
o(3, 'for (int i = 10; i > 0; i -= 4) {\n    System.out.print(i + " ");\n}', ["10 6 2 ", "10 6 2 -2 ", "10 6 ", "6 2 "], "It stops once i is no longer above 0."),
k(1, 'for (int i = 1; i <= 3; ____) {\n    System.out.print(i);\n}', ["i++", "++i", "i += 1"], "123", "i++ adds one after each round."),
k(2, 'for (int i = 1; i ____ 4; i++) System.out.print(i);', "<=", "1234", "<= includes 4."),
b(1, "Three cheers", "Print hip three times", 'for (int i = 0; i <= 3; i++) {\n    System.out.println("hip");\n}', 0, 'for (int i = 0; i < 3; i++) {', "hip\nhip\nhip", "0 to 3 inclusive is four rounds."),
b(3, "Keep the total", "Print 6", 'int total = 0;\nfor (int i = 1; i <= 3; i++) {\n    total = i;\n}\nSystem.out.println(total);', 2, '    total += i;', "6", "= replaces the total each round; += adds to it."),
s(2, "Sum of evens", "Print 12", 'int sum = 0;\nfor (int i = 2; i <= 6; i += 2) {\n    sum += i;\n}\nSystem.out.println(sum);', "12", "Start the total before the loop and print after it."),
]);
add("u1l9", "while loops", [
o(1, 'int n = 3;\nwhile (n > 0) {\n    System.out.println(n);\n    n--;\n}', ["3\n2\n1", "3\n2\n1\n0", "2\n1\n0", "3"], "The loop ends when n reaches 0."),
o(2, 'int x = 1;\nwhile (x < 20) x *= 3;\nSystem.out.println(x);', ["27", "9", "20", "81"], "1, 3, 9, 27: it stops once x is not below 20."),
o(3, 'int n = 5;\ndo {\n    System.out.println(n);\n    n++;\n} while (n < 3);', ["5", "An error", "5\n6", "3"], "do-while always runs once before testing."),
k(1, 'int i = 0;\n____ (i < 2) {\n    System.out.print("x");\n    i++;\n}', "while", "xx", "while repeats as long as the condition holds."),
k(2, 'int n = 8;\nwhile (n > 1) n ____ 2;\nSystem.out.println(n);', "/=", "1", "Halving moves n towards the end of the loop."),
b(1, "Count up", "Print 1 2 3", 'int i = 1;\nwhile (i < 3) {\n    System.out.println(i);\n    i++;\n}', 1, 'while (i <= 3) {', "1\n2\n3", "< stops before 3."),
b(3, "Wrong way", "Print 0", 'int n = 4;\nwhile (n > 0) n++;\nSystem.out.println(n);', 1, 'while (n > 0) n--;', "0", "Counting up overflows to a negative number instead of reaching 0."),
s(2, "Grow then trim", "Print 100", 'int n = 1;\nwhile (n < 50) n *= 5;\nn -= 25;\nSystem.out.println(n);', "100", "The loop finishes first, then 25 is taken away."),
]);
add("u1l10", "Methods", [
o(1, 'static int twice(int n) {\n    return n * 2;\n}\n// in main:\nSystem.out.println(twice(4));', ["8", "4", "16", "n * 2"], "The call hands 4 to n and gets 8 back."),
o(2, 'static void hi(String name) {\n    System.out.println("Hi " + name);\n}\n// in main:\nhi("Bo");\nhi("Cy");', ["Hi Bo\nHi Cy", "Hi Bo", "Hi name\nHi name", "An error"], "Each call runs the method with its own input."),
o(3, 'static void change(int n) {\n    n = 99;\n}\n// in main:\nint a = 1;\nchange(a);\nSystem.out.println(a);', ["1", "99", "0", "An error"], "A method gets a copy of the number."),
k(1, 'static int add(int a, int b) {\n    ____ a + b;\n}\n// in main:\nSystem.out.println(add(2, 2));', "return", "4", "return hands the answer back."),
k(2, 'static ____ wave() {\n    System.out.println("wave");\n}\n// in main:\nwave();', "void", "wave", "void means nothing is returned."),
b(1, "Forgot to return", "Print 9", 'static void square(int n) {\n    return n * n;\n}\n// in main:\nSystem.out.println(square(3));', 0, 'static int square(int n) {', "9", "A method that returns a number must say int."),
b(3, "Use the result", "Print 11", 'static int plusOne(int n) {\n    return n + 1;\n}\n// in main:\nint x = 10;\nplusOne(x);\nSystem.out.println(x);', 5, 'x = plusOne(x);', "11", "The returned value was thrown away."),
s(2, "Call chain", "Print 14", 'int a = 3;\na += 4;\nint b = Math.max(a, 5);\nSystem.out.println(b * 2);', "14", "Each result feeds the next line."),
]);
})();
