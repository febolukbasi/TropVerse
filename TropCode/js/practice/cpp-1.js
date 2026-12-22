/* Exercises for the C++ path: 8 per lesson, added to the normal games. In each oracle the first option is the right one.
   Snippets run inside main(); anything above "// in main:" sits outside it. Check with: node dev/tropcode/tools/verify_cpp_practice.mjs */
(function () {
"use strict";
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const P = window.TropPractice;
P.cpp = (lesson, topic, list) => {
  const bank = window.TROP_BANK.cpp, seen = P.lessons["cpp-" + lesson] = [];
  list.forEach((x, i) => {
    const item = Object.assign({ id: "cpp-x" + lesson + "-" + (i + 1), topic, lesson }, x);
    const kind = item.kind; delete item.kind;
    if (typeof item.lines === "string") item.lines = item.lines.split("\n");
    if (kind === "oracle") {
      const right = item.opts[0];
      item.opts = item.opts.map((o, n) => [hash(item.id + n), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      item.ans = item.opts.indexOf(right);
    }
    if (kind === "blanks") item.prompt = "Fill the gap so it prints: " + item.expect.replace(/\n/g, " ⏎ ");
    if (!/int main\(/.test(item.code || (item.lines || []).join("\n"))) item.ctx = "inside main()";
    bank[kind].push(item); seen.push({ kind, id: item.id });
  });
};
const { o, k, b, s, cpp: add } = P;

add("u1l1", "Printing", [
o(1, 'cout << "Hi" << endl;\ncout << "there";', ["Hi\nthere", "Hi there", "Hithere", "An error"], "endl ends the line, so the next text starts below."),
o(2, 'cout << "2 + 3" << endl;\ncout << 2 + 3;', ["2 + 3\n5", "5\n5", "2 + 3\n2 + 3", "23\n5"], "In quotes it is text. Without quotes C++ does the maths."),
o(3, 'cout << "A";\ncout << "B";\ncout << "C";', ["ABC", "A\nB\nC", "A B C", "C"], "cout never adds a new line by itself."),
k(1, '____ << "Ready";', "cout", "Ready", "cout is the screen you send text to."),
k(2, 'cout << "Go"____', ";", "Go", "Every statement ends with a semicolon."),
b(1, "Say hello", "Print Hello", '// greet\ncout << Hello;', 1, 'cout << "Hello";', "Hello", "Without quotes C++ looks for a variable called Hello."),
b(2, "Wrong arrows", "Print 7", '// print seven\ncout >> 7;', 1, 'cout << 7;', "7", "Output uses << arrows. >> is for reading input."),
s(1, "Count down", "Print 3 2 1", 'cout << 3 << " ";\ncout << 2 << " ";\ncout << 1;', "3 2 1", "Lines run from top to bottom."),
]);
add("u1l2", "Variables", [
o(1, 'int cups = 2;\ncups = cups + 3;\ncout << cups;', ["5", "2", "23", "An error"], "The old value plus 3 is stored back in cups."),
o(2, 'int a = 4;\nint b = a;\nb = b + 1;\ncout << a << " " << b;', ["4 5", "5 5", "4 4", "5 4"], "b gets a copy of the number, so a stays 4."),
o(3, 'int n = 5;\nn = "five";\ncout << n;', ["An error", "five", "5", "0"], "An int variable can't hold text. The compiler refuses."),
k(1, '____ age = 30;\ncout << age;', ["int", "auto", "long"], "30", "int holds whole numbers."),
k(2, '____ name = "Ida";\ncout << name;', ["string", "auto"], "Ida", "Text is stored in a string."),
b(1, "Decimal price", "Print 2.5", 'int price = 2.5;\ncout << price;', 0, 'double price = 2.5;', "2.5", "Decimals need double. An int cuts them off."),
b(2, "Declared twice", "Print 8", 'int total = 5;\nint total = total + 3;\ncout << total;', 1, 'total = total + 3;', "8", "Write the type only when you first make the variable."),
s(2, "Change a value", "Print 1 then 9", 'int n = 1;\ncout << n << " ";\nn = 9;\ncout << n;', "1 9", "Each print shows the value n has at that moment."),
]);
add("u1l3", "Maths", [
o(1, 'cout << 2 + 3 * 4;', ["14", "20", "24", "9"], "Multiplication happens before addition."),
o(2, 'cout << 17 / 5 << " " << 17 % 5;', ["3 2", "3.4 2", "2 3", "3.4 0"], "int division drops decimals; % gives the remainder."),
o(2, 'double r = 7 / 2;\ncout << r;', ["3", "3.5", "3.0", "4"], "7 / 2 is worked out as ints first, giving 3, then stored."),
k(1, 'cout << 10 ____ 3;', "%", "1", "% gives what is left over after dividing."),
k(2, 'int x = 10;\nx ____ 5;\ncout << x;', "-=", "5", "-= takes away and stores the result."),
b(1, "Fair share", "Print 2.5", 'int slices = 10;\ncout << slices / 4;', 1, 'cout << slices / 4.0;', "2.5", "Divide by a decimal to keep the decimals."),
b(2, "Add first", "Print 20", '// sum, then double\ncout << 4 + 6 * 2;', 1, 'cout << (4 + 6) * 2;', "20", "Brackets make the addition happen first."),
s(2, "Grow it", "Print 14", 'int v = 2;\nv += 5;\nv *= 2;\ncout << v;', "14", "Add 5 first to get 7, then double it."),
]);
add("u1l4", "Text", [
o(1, 'string a = "sun";\ncout << a + "flower";', ["sunflower", "sun flower", "sun+flower", "An error"], "+ joins two pieces of text with nothing between them."),
o(1, 'string w = "tiger";\ncout << w.size() << " " << w[0];', ["5 t", "4 t", "5 i", "5 r"], "size counts the letters, and position 0 is the first one."),
o(3, 'string s = "7";\ncout << s + s;', ["77", "14", "7 7", "An error"], "These are strings, so + joins them instead of adding."),
k(1, 'string w = "moon";\ncout << w.____;', ["size()", "length()"], "4", "size() and length() both count the letters."),
k(2, 'string w = "code";\ncout << w[____];', "3", "e", "Positions start at 0, so the fourth letter is at 3."),
b(2, "Join them", "Print Hi Sam", 'string name = "Sam";\ncout << "Hi " + " name";', 1, 'cout << "Hi " + name;', "Hi Sam", "Quotes around name turn it into plain text."),
b(1, "Single quotes", "Print Yes", 'string answer = \'Yes\';\ncout << answer;', 0, 'string answer = "Yes";', "Yes", "Text needs double quotes. Single quotes hold one letter."),
s(2, "Build a word", "Print rainbow", 'string w = "rain";\nw = w + "bow";\ncout << w;', "rainbow", "The word must exist before you can add to it."),
]);
add("u1l5", "Comparing", [
o(1, 'cout << boolalpha << (5 > 3);', ["true", "false", "1", "5 > 3"], "boolalpha shows a bool as true or false."),
o(2, 'cout << (4 == 5) << (4 != 5);', ["01", "10", "falsetrue", "00"], "Without boolalpha, false prints 0 and true prints 1."),
o(3, 'int x = 3;\nbool big = x >= 3;\ncout << boolalpha << big;', ["true", "false", "3", "1"], ">= includes the number itself."),
k(1, 'int n = 8;\ncout << boolalpha << (n ____ 8);', ["==", ">=", "<="], "true", "Two equals signs compare two values."),
k(2, 'cout << ____ << (2 < 1);', "boolalpha", "false", "boolalpha switches on the words true and false."),
b(2, "Compare, don't store", "Print false", 'int score = 5;\ncout << boolalpha << (score = 9);', 1, 'cout << boolalpha << (score == 9);', "false", "One = stores a value. Two == compare."),
b(2, "The wrong way round", "Print true", 'int age = 20;\ncout << boolalpha << (age < 18);', 1, 'cout << boolalpha << (age > 18);', "true", "20 is greater than 18, so use >."),
s(1, "Ask a question", "Print true", 'int a = 10;\nbool even = a % 2 == 0;\ncout << boolalpha << even;', "true", "Make the number, test it, then print the answer."),
]);
add("u1l6", "if and else", [
o(1, 'int t = 30;\nif (t > 25) cout << "hot";\nelse cout << "mild";', ["hot", "mild", "hotmild", "nothing"], "30 is greater than 25, so only the first branch runs."),
o(2, 'int n = 15;\nif (n > 10) cout << "A";\nelse if (n > 5) cout << "B";\nelse cout << "C";', ["A", "AB", "B", "ABC"], "C++ stops at the first true condition."),
o(3, 'int n = 2;\nif (n > 5) {\n    cout << "big ";\n}\ncout << "done";', ["done", "big done", "big", "An error"], "Only the code inside the braces depends on the if."),
k(1, 'int h = 8;\nif (h < 12) cout << "am";\n____ cout << "pm";', "else", "am", "else holds what happens when the condition is false."),
k(2, 'int s = 50;\nif (s ____ 50) cout << "pass";\nelse cout << "fail";', [">=", "=="], "pass", ">= accepts 50 itself."),
b(2, "Stray semicolon", "Print nothing but ok", 'int n = 1;\nif (n > 5); cout << "big ";\ncout << "ok";', 1, 'if (n > 5) cout << "big ";', "ok", "A ; right after the condition ends the if early."),
b(1, "Edge case", "Print adult", 'int age = 18;\nif (age > 18) cout << "adult";\nelse cout << "child";', 1, 'if (age >= 18) cout << "adult";', "adult", "> leaves out 18 itself."),
s(2, "Order the choice", "Print warm", 'int t = 18;\nif (t < 10) cout << "cold";\nelse cout << "warm";', "warm", "else must come right after its if."),
]);
add("u1l7", "And, or, not", [
o(1, 'cout << boolalpha << (true && false);', ["false", "true", "1", "0"], "&& needs both sides to be true."),
o(1, 'cout << boolalpha << (true || false);', ["true", "false", "1", "0"], "|| needs only one side to be true."),
o(3, 'int a = 5;\ncout << boolalpha << !(a > 3 && a < 10);', ["false", "true", "5", "An error"], "5 is in the range, and ! flips true to false."),
k(1, 'int n = 7;\nif (n > 0 ____ n < 10) cout << "digit";', "&&", "digit", "Both limits must hold at once."),
k(2, 'bool open = false;\nif (____open) cout << "closed";', "!", "closed", "! means not."),
b(2, "Weekend", "Print rest", 'int day = 7;\nif (day == 6 && day == 7) cout << "rest";\nelse cout << "work";', 1, 'if (day == 6 || day == 7) cout << "rest";', "rest", "One day can't be 6 and 7 at once. Use ||."),
b(2, "Out of range", "Print bad", 'int p = 150;\nif (p < 0 && p > 100) cout << "bad";\nelse cout << "fine";', 1, 'if (p < 0 || p > 100) cout << "bad";', "bad", "Either limit being broken is enough."),
s(1, "Check a ticket", "Print in!", 'bool ticket = true;\nif (ticket) cout << "in";\ncout << "!";', "in!", "Make the value, test it, then carry on."),
]);
add("u1l8", "for loops", [
o(1, 'for (int i = 0; i < 3; i++) cout << i;', ["012", "123", "0123", "3"], "i goes 0, 1, 2 and stops before 3."),
o(2, 'int sum = 0;\nfor (int i = 1; i <= 4; i++) sum += i;\ncout << sum;', ["10", "4", "6", "1234"], "1 + 2 + 3 + 4 is 10."),
o(3, 'for (int i = 10; i > 0; i -= 3) cout << i << ";";', ["10;7;4;1;", "10;7;4;", "9;6;3;", "10;9;8;"], "i drops by 3 while it stays above 0."),
k(1, 'for (int i = 1; i ____ 3; i++) cout << i;', "<=", "123", "<= includes the last number."),
k(2, 'for (int i = 0; i < 6; i ____ 2) cout << i;', "+=", "024", "+= 2 counts in twos."),
b(1, "One short", "Print 12345", '// count to five\nfor (int i = 1; i < 5; i++) cout << i;', 1, 'for (int i = 1; i <= 5; i++) cout << i;', "12345", "i < 5 stops at 4."),
b(3, "Total resets", "Print 6", '// add 1 to 3\nint sum = 0;\nfor (int i = 1; i <= 3; i++) { sum = i; }\ncout << sum;', 2, 'for (int i = 1; i <= 3; i++) { sum += i; }', "6", "= replaces the total. += adds to it."),
s(2, "Loop total", "Print 6", 'int total = 0;\nfor (int i = 0; i < 3; i++)\n    total += 2;\ncout << total;', "6", "Make the total first and print it after the loop."),
]);
add("u1l9", "while loops", [
o(1, 'int n = 3;\nwhile (n > 0) {\n    cout << n;\n    n--;\n}', ["321", "3210", "123", "333"], "n counts down and the loop stops at 0."),
o(2, 'int x = 1;\nwhile (x < 20) x *= 3;\ncout << x;', ["27", "9", "20", "18"], "x goes 1, 3, 9, 27. The check happens before each round."),
o(3, 'int i = 0;\nwhile (true) {\n    if (i == 4) break;\n    i++;\n}\ncout << i;', ["4", "3", "5", "0"], "break leaves the loop as soon as i is 4."),
k(1, 'int n = 0;\n____ (n < 3) n++;\ncout << n;', "while", "3", "while repeats as long as the condition holds."),
k(2, 'int i = 0;\nwhile (true) {\n    if (i == 2) ____;\n    i++;\n}\ncout << i;', "break", "2", "break is how you leave an endless loop."),
b(2, "Going the wrong way", "Print 210", 'int n = 2;\nwhile (n >= 0 && n < 10) { cout << n; n++; }', 1, 'while (n >= 0 && n < 10) { cout << n; n--; }', "210", "Counting down needs n--."),
b(2, "Skips the last", "Print 123", 'int i = 1;\nwhile (i < 3) { cout << i; i++; }', 1, 'while (i <= 3) { cout << i; i++; }', "123", "i < 3 stops before printing 3."),
s(2, "Halve it", "Print 2", 'int n = 16;\nwhile (n > 3)\n    n /= 2;\ncout << n;', "2", "16 becomes 8, 4, then 2."),
]);
add("u1l10", "Functions", [
o(1, 'int twice(int n) { return n * 2; }\n// in main:\ncout << twice(7);', ["14", "7", "72", "An error"], "The function returns its input times 2."),
o(2, 'void hi() { cout << "hi "; }\n// in main:\nhi();\nhi();', ["hi hi ", "hi ", "hihi", "nothing"], "Each call runs the body once."),
o(3, 'void bump(int n) { n++; }\n// in main:\nint a = 4;\nbump(a);\ncout << a;', ["4", "5", "0", "An error"], "The function gets a copy, so a doesn't change."),
k(1, 'int add(int a, int b) { ____ a + b; }\n// in main:\ncout << add(2, 3);', "return", "5", "return hands the answer back to the caller."),
k(2, '____ wave() { cout << "~"; }\n// in main:\nwave();', "void", "~", "void means the function gives nothing back."),
b(2, "Missing inputs", "Print 12", 'int area(int w, int h) { return w * h; }\n// in main:\ncout << area(12);', 2, 'cout << area(3, 4);', "12", "area needs two values, a width and a height."),
b(1, "Wrong sum", "Print 9", 'int square(int n) { return n + n; }\n// in main:\ncout << square(3);', 0, 'int square(int n) { return n * n; }', "9", "A square multiplies the number by itself."),
s(2, "Use the answer", "Print 8", 'int two = 2;\nint big = static_cast<int>(pow(two, 3));\ncout << big;', "8", "Each line needs the value made on the line before."),
]);
})();
