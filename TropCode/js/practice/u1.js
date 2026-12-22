(function () {
const { o, k, b, s } = TropPractice, add = (...a) => TropPractice.add(...a);

add("u1l1", "Printing", [
o(1, "console.log(\"Hi\");\nconsole.log(\"there\");", ["Hi\nthere", "Hi there", "there\nHi", "\"Hi\"\n\"there\""], "Each console.log makes its own line, top to bottom. Quotes mark text in code but aren't printed."),
o(2, "console.log(\"2 + 3\");\nconsole.log(2 + 3);", ["2 + 3\n5", "5\n5", "2 + 3\n2 + 3", "5\n2 + 3"], "In quotes it's just text, so it prints as written. Without quotes JavaScript does the maths."),
o(3, "console.log(\"4\" + \"4\", 4 + 4);", ["44 8", "8 8", "44 44", "8 44"], "Adding two strings joins them into 44. Adding two numbers gives 8. A comma prints both with a space."),
k(1, "console.____(\"Ready\");", "log", "Ready", "console.log is what prints. Words like print or write aren't part of console."),
k(2, "console.log(\"Go\"____", [");", ")"], "Go", "Every opening bracket needs a closing one. The semicolon after it is good practice."),
b(1, "Say hello", "Print Hello", ["// greet", "console.log(Hello);"], 1, "console.log(\"Hello\");", "Hello", "Without quotes, Hello is treated as a variable that doesn't exist. Line 1 is only a comment."),
b(3, "Do the maths", "Print 12", ["// a dozen", "console.log(\"6 + 6\");"], 1, "console.log(6 + 6);", "12", "The quotes turn the sum into text, so it prints 6 + 6 instead of working it out."),
s(2, "Count down", "Print 3, 2, 1, then Go", ["console.log(3);", "console.log(2);", "console.log(1);", "console.log(\"Go\");"], "3\n2\n1\nGo", "Lines run from top to bottom, so their order is the order of the output."),
]);

add("u1l2", "Variables", [
o(1, "let cups = 2;\ncups = cups + 3;\nconsole.log(cups);", ["5", "2", "23", "cups + 3"], "The old value 2 plus 3 is stored back in cups. 2 would ignore the second line, and numbers don't join into 23."),
o(2, "const a = 4;\nlet b = a;\nb += 1;\nconsole.log(a, b);", ["4 5", "5 5", "4 4", "5 4"], "b gets a copy of the number. Changing b leaves a at 4."),
o(3, "let x = 1;\nlet y = x + 1;\nx = 10;\nconsole.log(y);", ["2", "11", "10", "1"], "y was calculated once, when x was 1. It doesn't update itself when x changes, so it isn't 11."),
k(1, "____ score = 0;\nscore += 7;\nconsole.log(score);", ["let", "var"], "7", "score changes, so it needs let. const would stop with an error."),
k(2, "let lives = 3;\nlives ____ 1;\nconsole.log(lives);", "-=", "2", "-= takes away and stores the result. A plain = would just set lives to 1."),
b(1, "Keep counting", "Print 6", ["const total = 5;", "total += 1;", "console.log(total);"], 0, "let total = 5;", "6", "A const can't be changed, so the += line would crash. The declaration has to be let."),
b(3, "Save the change", "Print 8", ["let price = 5;", "price + 3;", "console.log(price);"], 1, "price += 3;", "8", "price + 3 works out 8 and then throws it away. += stores it back."),
s(2, "Swap two values", "Print b a", ["let first = \"a\", second = \"b\";", "const temp = first;", "first = second;", "second = temp;", "console.log(first, second);"], "b a", "Save one value in temp first, or it's lost when you overwrite it."),
]);

add("u1l3", "Numbers", [
o(1, "console.log(2 + 3 * 4);", ["14", "20", "24", "9"], "Multiplication happens before addition: 3 * 4 is 12, then add 2. 20 would need brackets."),
o(2, "console.log(17 % 5, Math.floor(17 / 5));", ["2 3", "3 2", "3.4 3", "2 4"], "17 is 3 fives with 2 left over. % gives the remainder, floor rounds 3.4 down."),
o(3, "console.log(Math.round(2.5), Math.round(-2.5), Math.floor(-2.5));", ["3 -2 -3", "3 -3 -3", "2 -2 -2", "3 -3 -2"], "round sends halves upwards, so -2.5 becomes -2. floor always goes down, which for negatives means -3."),
k(1, "console.log(Math.____(7.9));", "floor", "7", "floor rounds down. round and ceil would both give 8."),
k(2, "console.log((5).____(2));", "toFixed", "5.00", "toFixed(2) makes text with two decimals."),
b(1, "Fair shares", "Print 4", ["const sweets = 20;", "const kids = 5;", "console.log(sweets * kids);"], 2, "console.log(sweets / kids);", "4", "Sharing is division. Multiplying gives 100."),
b(3, "Average of two", "Print 15", ["const a = 10;", "const b = 20;", "console.log(a + b / 2);"], 2, "console.log((a + b) / 2);", "15", "Without brackets only b is halved, giving 20."),
s(2, "Spend and double", "Print 6", ["let money = 20;", "money -= 17;", "money *= 2;", "console.log(money);"], "6", "Each line changes money, so the order of the steps changes the result."),
]);

add("u1l4", "Strings", [
o(1, "const w = \"cat\";\nconsole.log(w.length, w[0]);", ["3 c", "3 a", "2 c", "4 c"], "cat has 3 letters, and position 0 is the first one, c."),
o(2, "const n = 2;\nconsole.log(`${n} + ${n} = ${n + n}`);", ["2 + 2 = 4", "n + n = 4", "2 + 2 = 22", "${n} + ${n} = ${n + n}"], "Inside backticks, ${...} is replaced by its value, and n + n is worked out as numbers."),
o(3, "let s = \"hi\";\ns.toUpperCase();\nconsole.log(s);", ["hi", "HI", "Hi", "undefined"], "String methods return a new string and never change the old one. The result here was thrown away."),
k(1, "const name = \"Kim\";\nconsole.log(`Hi ____{name}`);", "$", "Hi Kim", "${name} inserts the value. Without $, the braces print as text."),
k(2, "console.log(\"Banana\".____(\"nan\"));", "includes", "true", "includes asks whether one string appears inside another."),
b(1, "Fill the template", "Print Hello, Sam", ["const who = \"Sam\";", "console.log(\"Hello, ${who}\");"], 1, "console.log(`Hello, ${who}`);", "Hello, Sam", "${} only works inside backticks, not ordinary quotes."),
b(3, "Last letter", "Print t", ["const word = \"cat\";", "console.log(word[word.length]);"], 1, "console.log(word[word.length - 1]);", "t", "Positions start at 0, so the last one is length - 1. word[3] doesn't exist."),
s(2, "Shout the city", "Print LIMA is nice", ["let text = \"lima\";", "text = text.toUpperCase();", "text += \" is nice\";", "console.log(text);"], "LIMA is nice", "Capitalise before adding the rest, or the whole sentence turns into capitals."),
]);

add("u1l5", "Comparing", [
o(1, "console.log(5 > 3, 5 === 3);", ["true false", "true true", "false false", "false true"], "5 is bigger than 3, so true. They aren't the same number, so false."),
o(2, "console.log(\"7\" === 7, \"7\" == 7);", ["false true", "true true", "false false", "true false"], "=== also compares types, and text isn't a number. == converts first, which is why it's best avoided."),
o(3, "console.log(\"apple\" < \"banana\", \"10\" < \"9\");", ["true true", "true false", "false true", "false false"], "Strings compare letter by letter. \"1\" comes before \"9\", so \"10\" is less than \"9\" as text."),
k(1, "const age = 13;\nconsole.log(age ____ 13);", [">=", "===", "==", "<="], "true", "13 is equal to 13, so >=, <= and === are all true. > or < would be false."),
k(2, "const a = 4;\nconsole.log(a ____ 5);", ["<", "<=", "!==", "!="], "true", "4 is smaller than 5 and different from it. === would give false."),
b(1, "Check equality", "Print false", ["const code = \"1234\";", "console.log(code == 1234);"], 1, "console.log(code === 1234);", "false", "== turns the text into a number first. === keeps them different."),
b(3, "Numbers as text", "Print true", ["const a = \"20\";", "const b = \"100\";", "console.log(a < b);"], 2, "console.log(Number(a) < Number(b));", "true", "As text, \"20\" is after \"100\" because 2 comes after 1. Convert to numbers first."),
s(2, "Is it hot?", "Print true", ["let temp = 29;", "temp += 2;", "const hot = temp > 30;", "console.log(hot);"], "true", "The comparison is worked out on its own line, so the temperature must be raised before it."),
]);

add("u1l6", "If and else", [
o(1, "const n = 7;\nif (n > 5) console.log(\"big\");\nelse console.log(\"small\");", ["big", "small", "big\nsmall", "7"], "7 > 5 is true, so only the first branch runs. else is skipped."),
o(2, "const s = 95;\nif (s > 50) console.log(\"pass\");\nelse if (s > 90) console.log(\"top\");", ["pass", "top", "pass\ntop", "nothing"], "The first true condition wins, so top is never reached. Put the stricter test first."),
o(3, "const v = \"0\";\nif (v) console.log(\"yes\");\nelse console.log(\"no\");", ["yes", "no", "0", "an error"], "\"0\" is a non-empty string, so it counts as true. Only \"\", 0, null, undefined, NaN and false are falsy."),
k(1, "const rain = false;\nif (rain) console.log(\"coat\");\n____ console.log(\"shorts\");", "else", "shorts", "else runs when the condition is false."),
k(2, "const h = 9;\nif (h < 8) console.log(\"early\");\n____ (h < 12) console.log(\"morning\");", "else if", "morning", "else if adds a second test, only tried when the first fails."),
b(1, "Is it ten?", "Print ten", ["const n = 10;", "if (n = 5) console.log(\"five\");", "else console.log(\"ten\");"], 1, "if (n === 5) console.log(\"five\");", "ten", "A single = stores 5 in n, which crashes on a const. Comparing needs ===."),
b(3, "Grade it", "Print A", ["const score = 92;", "if (score >= 50) console.log(\"C\");", "else if (score >= 90) console.log(\"A\");"], 1, "if (score >= 50 && score < 90) console.log(\"C\");", "A", "92 passes the first test, so A is never checked. The first condition has to leave room for it."),
s(2, "Pick a message", "Print cold", ["const t = 5;", "if (t > 15) {", "  console.log(\"warm\");", "} else {", "  console.log(\"cold\"); }"], "cold", "The else block must come right after the if block closes."),
]);

add("u1l7", "And, or, not", [
o(1, "console.log(true && false, true || false);", ["false true", "true false", "true true", "false false"], "&& needs both to be true. || needs only one."),
o(2, "const age = 10;\nconsole.log(age > 12 ? \"teen\" : \"child\");", ["child", "teen", "true", "false"], "The test is false, so the value after the colon is picked."),
o(3, "console.log(0 || \"\" || \"hey\", 1 && 2);", ["hey 2", "true true", "0 1", "hey 1"], "|| gives the first truthy value and && gives the last one when all are truthy. They don't always give true or false."),
k(1, "const sunny = true, free = true;\nconsole.log(sunny ____ free);", ["&&", "||"], "true", "Both are true, so and (&&) or or (||) give true."),
k(2, "const open = false;\nconsole.log(____open);", "!", "true", "! flips false to true."),
b(1, "Both needed", "Print false", ["const hasKey = true;", "const hasCode = false;", "console.log(hasKey || hasCode);"], 2, "console.log(hasKey && hasCode);", "false", "|| is satisfied by one. To need both, use &&."),
b(3, "In range", "Print false", ["const n = 50;", "console.log(n > 1 || n < 10);"], 1, "console.log(n > 1 && n < 10);", "false", "Every number is above 1 or below 10. Being in a range needs both at once."),
s(2, "Birthday at the door", "Print come in", ["let age = 17;", "age++;", "const ok = age >= 18;", "console.log(ok ? \"come in\" : \"sorry\");"], "come in", "The birthday has to happen before the check, and the check before the message."),
]);

add("u1l8", "Functions", [
o(1, "function twice(n) {\n  return n * 2;\n}\nconsole.log(twice(4));", ["8", "4", "44", "n * 2"], "4 goes in as n, and n * 2 comes back."),
o(2, "function hi() {\n  console.log(\"hi\");\n}\nconsole.log(hi());", ["hi\nundefined", "hi", "undefined", "hi\nhi"], "hi() prints hi, but returns nothing, so the outer console.log prints undefined."),
o(3, "const f = (a, b = 10) => a + b;\nconsole.log(f(1), f(1, 2));", ["11 3", "1 3", "11 13", "NaN 3"], "b is 10 only when you don't pass it. Passing 2 replaces the default."),
k(1, "function add(a, b) {\n  ____ a + b;\n}\nconsole.log(add(2, 3));", "return", "5", "return hands the result back. Without it you'd get undefined."),
k(2, "const half = n ____ n / 2;\nconsole.log(half(10));", "=>", "5", "=> makes an arrow function."),
b(1, "Get the square", "Print 9", ["function square(n) {", "  n * n;", "}", "console.log(square(3));"], 1, "  return n * n;", "9", "The value is worked out but never returned."),
b(3, "Arrow with braces", "Print 6", ["const triple = n => { n * 3 };", "console.log(triple(2));"], 0, "const triple = n => n * 3;", "6", "With braces an arrow needs return. Without braces it returns automatically."),
s(2, "Define and use", "Print 24", ["const area = (w, h) => w * h;", "const size = area(3, 4);", "const doubled = size * 2;", "console.log(doubled);"], "24", "An arrow function stored in a const must exist before it is called."),
]);

add("u1l9", "Loops", [
o(1, "for (let i = 0; i < 3; i++) {\n  console.log(i);\n}", ["0\n1\n2", "1\n2\n3", "0\n1\n2\n3", "3"], "i starts at 0 and the loop stops before 3."),
o(2, "let t = 0;\nfor (let i = 1; i <= 4; i++) t += i;\nconsole.log(t);", ["10", "4", "6", "15"], "1 + 2 + 3 + 4 = 10. <= includes 4 but not 5."),
o(3, "let n = 20, steps = 0;\nwhile (n > 1) {\n  n = Math.floor(n / 2);\n  steps++;\n}\nconsole.log(steps);", ["4", "5", "10", "3"], "20 → 10 → 5 → 2 → 1 is four halvings. Then n > 1 is false."),
k(1, "for (let i = 1; i ____ 3; i++) {\n  console.log(i);\n}", "<=", "1\n2\n3", "<= includes 3. With < the loop would stop at 2."),
k(2, "let n = 3;\n____ (n > 0) {\n  console.log(n);\n  n--;\n}", "while", "3\n2\n1", "while repeats as long as the test is true. if would run only once."),
b(1, "Count to five", "Print 1 to 5", ["for (let i = 1; i < 5; i++) {", "  console.log(i);", "}"], 0, "for (let i = 1; i <= 5; i++) {", "1\n2\n3\n4\n5", "i < 5 stops at 4. The end number needs <=."),
b(3, "Add them up", "Print 6", ["let sum = 0;", "for (let i = 1; i <= 3; i++) {", "  sum = i;", "}", "console.log(sum);"], 2, "  sum += i;", "6", "= replaces sum each round, so only the last number is left. += adds to it."),
s(2, "Stars", "Print *** at the end", ["let row = \"\";", "for (let i = 0; i < 3; i++) {", "  row += \"*\";", "}", "console.log(row);"], "***", "Make the empty string first, add to it in the loop, print after."),
]);

add("u1l10", "Arrays", [
o(1, "const a = [\"x\", \"y\", \"z\"];\nconsole.log(a[1], a.length);", ["y 3", "x 3", "y 2", "z 3"], "Position 1 is the second item, and length counts all three."),
o(2, "const a = [5, 6];\nconsole.log(a[2]);", ["undefined", "6", "0", "an error"], "There's no position 2. Reading past the end gives undefined rather than an error."),
o(3, "const a = [1, 2, 3];\nlet p = 1;\nfor (let i = 0; i < a.length; i++) p *= a[i] + 1;\nconsole.log(p);", ["24", "6", "7", "9"], "Each item plus one gives 2, 3 and 4, and 2 * 3 * 4 is 24."),
k(1, "const pets = [\"cat\", \"dog\"];\nconsole.log(pets[____]);", "1", "dog", "Counting starts at 0, so dog is at 1."),
k(2, "const n = [4, 8, 2];\nconsole.log(n.____);", "length", "3", "length is a property, so no brackets."),
b(1, "First item", "Print red", ["const colours = [\"red\", \"blue\"];", "console.log(colours[1]);"], 1, "console.log(colours[0]);", "red", "The first item is at 0, not 1."),
b(3, "Visit all", "Print a, b, c", ["const list = [\"a\", \"b\", \"c\"];", "for (let i = 0; i <= list.length; i++) {", "  console.log(list[i]);", "}"], 1, "for (let i = 0; i < list.length; i++) {", "a\nb\nc", "<= goes one past the end and prints undefined."),
s(2, "Grow a list", "Print 12", ["const list = [5, 1];", "list[2] = list[0] + list[1];", "list[3] = list[2] * 2;", "console.log(list[3]);"], "12", "Each new item is built from one that must already be there."),
]);
})();
