/* Exercises for C++ path unit 5. Format: see cpp-1.js. */
(function () {
"use strict";
const { o, k, b, s, cpp: add } = window.TropPractice;
const HALF = "optional<int> half(int n) { if (n % 2) return nullopt; return n / 2; }\n// in main:\n";
const BIG = "template <typename T>\nT big(T a, T b) { return a > b ? a : b; }\n// in main:\n";

add("u5l1", "Lambdas", [
o(2, 'auto add = [](int a, int b) { return a + b; };\ncout << add(2, 5);', ["7", "25", "2", "An error"], "A lambda is called like any function."),
o(3, 'int k = 10;\nauto f = [k](int n) { return n + k; };\nk = 0;\ncout << f(1);', ["11", "1", "0", "An error"], "[k] copied the value when the lambda was made."),
o(3, 'int k = 1;\nauto f = [&k]() { k++; };\nf();\nf();\ncout << k;', ["3", "1", "2", "An error"], "[&k] lets the lambda change the original."),
k(2, 'auto sq = ____(int n) { return n * n; };\ncout << sq(4);', ["[]", "[=]", "[&]"], "16", "Square brackets start a lambda."),
k(2, 'int base = 3;\nauto f = [____]() { return base * 2; };\ncout << f();', ["base", "=", "&base", "&"], "6", "The lambda has to capture the variable it uses."),
b(2, "Not captured", "Print 8", 'int extra = 3;\nauto f = [](int n) { return n + extra; };\ncout << f(5);', 1, 'auto f = [extra](int n) { return n + extra; };', "8", "Outside variables must be listed in [ ]."),
b(2, "Never called", "Print 4", 'auto two = []() { return 2; };\ncout << two + 2;', 1, 'cout << two() + 2;', "4", "Add () to run the lambda."),
s(2, "Make and call", "Print 6", 'int n = 3;\nauto twice = [n]() { return n * 2; };\ncout << twice();', "6", "The value, then the lambda, then the call."),
]);
add("u5l2", "Sorting", [
o(2, 'vector<int> v = {2, 9, 4};\nsort(v.begin(), v.end());\nfor (int n : v) cout << n;', ["249", "942", "294", "429"], "sort puts the smallest first."),
o(2, 'vector<int> v = {2, 9, 4};\nsort(v.begin(), v.end(), [](int a, int b) { return a > b; });\nfor (int n : v) cout << n;', ["942", "249", "294", "924"], "The rule says bigger numbers come first."),
o(3, 'string s = "cab";\nsort(s.begin(), s.end());\ncout << s;', ["abc", "cab", "cba", "An error"], "A string can be sorted letter by letter."),
k(2, 'vector<int> v = {3, 1};\nsort(v.begin(), v.____());\ncout << v[0];', "end", "1", "begin and end mark the whole list."),
k(2, 'vector<int> v = {1, 3};\nsort(v.begin(), v.end(), [](int a, int b) { return a ____ b; });\ncout << v[0];', ">", "3", "a > b sorts from high to low."),
b(2, "Wrong direction", "Print 123", 'vector<int> v = {3, 1, 2};\nsort(v.begin(), v.end(), [](int a, int b) { return a > b; });\nfor (int n : v) cout << n;', 1, 'sort(v.begin(), v.end());', "123", "The default order is smallest first."),
b(3, "Sorted too late", "Print 1", 'vector<int> v = {5, 1};\nint first = v[0];\nsort(v.begin(), v.end());\ncout << first;', 3, 'first = v[0]; cout << first;', "1", "first was copied before the sort."),
s(2, "Sort then read", "Print 2", 'vector<int> v = {8, 2};\nsort(v.begin(), v.end());\ncout << v.front();', "2", "Sort before reading the first item."),
]);
add("u5l3", "Finding", [
o(2, 'vector<int> v = {1, 6, 8};\ncout << count_if(v.begin(), v.end(), [](int n) { return n > 5; });', ["2", "3", "1", "14"], "Two items are bigger than 5."),
o(2, 'vector<int> v = {4, 7, 9};\nauto it = find_if(v.begin(), v.end(), [](int n) { return n % 2; });\ncout << *it;', ["7", "4", "9", "1"], "find_if gives the first match."),
o(3, 'vector<int> v = {2, 4};\nauto it = find_if(v.begin(), v.end(), [](int n) { return n > 9; });\ncout << (it == v.end());', ["1", "0", "4", "An error"], "Nothing matches, so it returns end()."),
k(2, 'vector<int> v = {5, 5, 2};\ncout << ____(v.begin(), v.end(), 5);', "count", "2", "count counts items equal to a value."),
k(2, 'vector<int> v = {3, 6};\nauto it = find(v.begin(), v.end(), 6);\nif (it != v.____()) cout << "found";', "end", "found", "end() means not found."),
b(2, "Counts the wrong ones", "Print 1", 'vector<int> v = {-1, 3, 4};\ncout << count_if(v.begin(), v.end(), [](int n) { return n > 0; });', 1, 'cout << count_if(v.begin(), v.end(), [](int n) { return n < 0; });', "1", "Negative means below 0."),
b(3, "Place, not value", "Print 8", 'vector<int> v = {8, 9};\nauto it = find(v.begin(), v.end(), 8);\ncout << it;', 2, 'cout << *it;', "8", "Put * in front to read the value."),
s(2, "Search", "Print yes", 'vector<int> v = {1, 2};\nbool has = find(v.begin(), v.end(), 2) != v.end();\nif (has) cout << "yes";', "yes", "Make the list, search it, then answer."),
]);
add("u5l4", "Totals and biggest", [
o(2, 'vector<int> v = {1, 2, 3};\ncout << accumulate(v.begin(), v.end(), 0);', ["6", "0", "123", "3"], "accumulate adds everything to the start value."),
o(2, 'vector<int> v = {2, 3};\ncout << accumulate(v.begin(), v.end(), 10);', ["15", "5", "10", "1023"], "It starts from 10."),
o(3, 'vector<double> v = {1.5, 1.5};\ncout << accumulate(v.begin(), v.end(), 0);', ["2", "3", "3.0", "1.5"], "Starting at the int 0 cuts off the decimals at each step."),
k(2, 'vector<int> v = {4, 9, 2};\ncout << ____max_element(v.begin(), v.end());', "*", "9", "max_element gives a place; * reads it."),
k(2, 'vector<int> v = {4, 9, 2};\ncout << *____(v.begin(), v.end());', "min_element", "2", "min_element finds the smallest."),
b(3, "Decimals lost", "Print 5", 'vector<double> v = {2.5, 2.5};\ndouble t = accumulate(v.begin(), v.end(), 0);\ncout << t;', 1, 'double t = accumulate(v.begin(), v.end(), 0.0);', "5", "Start at 0.0 for decimals."),
b(2, "Biggest, not first", "Print 7", 'vector<int> v = {3, 7};\ncout << v[0];', 1, 'cout << *max_element(v.begin(), v.end());', "7", "The first item isn't always the biggest."),
s(2, "Total it", "Print 9", 'vector<int> v = {4, 5};\nint sum = accumulate(v.begin(), v.end(), 0);\ncout << sum;', "9", "Make the list, add it up, then print."),
]);
add("u5l5", "optional", [
o(2, HALF + 'cout << half(8).value_or(-1);', ["4", "-1", "8", "An error"], "8 is even, so there is a value."),
o(2, HALF + 'cout << half(3).value_or(-1);', ["-1", "1", "0", "An error"], "3 is odd, so the fallback is used."),
o(3, HALF + 'optional<int> r = half(5);\ncout << (r ? "yes" : "no");', ["no", "yes", "0", "5"], "An empty optional counts as false."),
k(2, HALF + 'cout << half(6).____(0);', "value_or", "3", "value_or gives the value or a fallback."),
k(2, HALF + 'auto r = half(10);\nif (r) cout << ____r;', "*", "5", "* reads the value inside."),
b(2, "Printing the box", "Print 2", HALF + 'auto r = half(4);\ncout << r;', 3, 'cout << *r;', "2", "Read the value with * first."),
b(3, "Wrong empty", "Print none", 'optional<int> find() { return 0; }\n// in main:\nif (!find()) cout << "none"; else cout << "got";', 0, 'optional<int> find() { return nullopt; }', "none", "0 is a value. nullopt means nothing."),
s(2, "Check first", "Print 7", 'optional<int> r;\nr = 7;\nif (r) cout << *r;', "7", "Make it, fill it, then check and read."),
]);
add("u5l6", "Templates", [
o(2, BIG + 'cout << big(3, 8);', ["8", "3", "38", "An error"], "T is int here."),
o(2, BIG + 'cout << big(\'a\', \'z\');', ["z", "a", "az", "122"], "Letters compare by their order."),
o(3, BIG + 'cout << big(1, 2.5);', ["An error", "2.5", "2", "1"], "T can't be both int and double."),
k(2, 'template <____ T>\nT same(T v) { return v; }\n// in main:\ncout << same(4);', ["typename", "class"], "4", "typename says T stands for a type."),
k(3, BIG + 'cout << big<____>(1, 2.5);', "double", "2.5", "You can name the type yourself."),
b(3, "Mixed types", "Print 3", BIG + 'cout << big(3, 1.5);', 3, 'cout << big(3.0, 1.5);', "3", "Both inputs must be the same type."),
b(2, "Smaller instead", "Print 9", 'template <typename T>\nT big(T a, T b) { return a < b ? a : b; }\n// in main:\ncout << big(9, 4);', 1, 'T big(T a, T b) { return a > b ? a : b; }', "9", "Flip the comparison."),
s(2, "Any list", "Print x", 'vector<string> v;\nv.push_back("x");\ncout << v[0];', "x", "vector is a template you've used all along."),
]);
add("u5l7", "Formatting", [
o(2, 'cout << fixed << setprecision(2) << 4.0;', ["4.00", "4", "4.0", "04"], "Two decimals are always shown."),
o(2, 'cout << fixed << setprecision(1) << 2.0 / 3;', ["0.7", "0.6", "0.67", "0"], "The number is rounded to one decimal."),
o(3, 'cout << setw(4) << 7 << "|";', ["   7|", "7   |", "0007|", "7|"], "setw pads on the left by default."),
k(2, 'cout << fixed << ____(3) << 1.5;', "setprecision", "1.500", "setprecision sets the number of decimals."),
k(2, 'cout << ____(3) << 5;', "setw", "  5", "setw sets the width."),
b(2, "Too short", "Print 9.90", 'double p = 9.9;\ncout << p;', 1, 'cout << fixed << setprecision(2) << p;', "9.90", "Ask for two fixed decimals."),
b(3, "Missing fixed", "Print 12.35", 'double p = 12.349;\np += 0.001;\ncout << setprecision(2) << p;', 2, 'cout << fixed << setprecision(2) << p;', "12.35", "Without fixed, the 2 counts all digits."),
s(2, "Halve and print", "Print 0.5", 'double d = 1;\nd /= 2;\ncout << fixed << setprecision(1) << d;', "0.5", "Change the number before printing it."),
]);
add("u5l8", "Files", [
o(2, '{ ofstream out("f.txt"); out << "hi"; }\nifstream in("f.txt");\nstring s;\nin >> s;\ncout << s;', ["hi", "f.txt", "nothing", "An error"], "The text was written, then read back."),
o(3, '{ ofstream out("g.txt"); out << "a"; }\n{ ofstream out("g.txt"); out << "b"; }\nifstream in("g.txt");\nstring s;\nin >> s;\ncout << s;', ["b", "ab", "a", "ba"], "Opening with ofstream starts the file afresh."),
o(2, 'ifstream in("no-such-file.txt");\nif (!in) cout << "missing";\nelse cout << "open";', ["missing", "open", "An error", "nothing"], "A stream that failed to open counts as false."),
k(2, '{ ____ out("h.txt"); out << 5; }\nifstream in("h.txt");\nint n = 0;\nin >> n;\ncout << n;', "ofstream", "5", "ofstream writes to a file."),
k(2, '{ ofstream out("i.txt"); out << "a b"; }\nifstream in("i.txt");\nstring s;\n____(in, s);\ncout << s;', "getline", "a b", "getline reads the whole line."),
b(2, "Only one word", "Print red car", '{ ofstream out("j.txt"); out << "red car"; }\nifstream in("j.txt");\nstring s;\nin >> s;\ncout << s;', 3, 'getline(in, s);', "red car", ">> stops at the space."),
b(3, "Appending", "Print xy", '{ ofstream out("k.txt"); out << "x"; }\n{ ofstream out("k.txt"); out << "y"; }\nifstream in("k.txt");\nstring s;\nin >> s;\ncout << s;', 1, '{ ofstream out("k.txt", ios::app); out << "y"; }', "xy", "ios::app adds to the end instead of replacing."),
s(2, "Round trip", "Print ok", 'ostringstream file;\nfile << "ok";\ncout << file.str();', "ok", "String streams work just like files."),
]);
add("u5l9", "Declarations", [
o(2, 'int f();\nint g() { return f() + 1; }\nint f() { return 4; }\n// in main:\ncout << g();', ["5", "4", "1", "An error"], "The declaration lets g use f before its body."),
o(3, 'int g() { return f() + 1; }\nint f() { return 4; }\n// in main:\ncout << g();', ["An error", "5", "4", "1"], "C++ reads top to bottom, and f is unknown inside g."),
o(2, 'void hi();\n// in main:\nhi();', ["An error", "hi", "nothing", "0"], "Declared but never given a body, so it can't be linked."),
k(2, 'int sq(int n)____\nint use() { return sq(3); }\nint sq(int n) { return n * n; }\n// in main:\ncout << use();', ";", "9", "A declaration ends with a semicolon."),
k(2, '#include ____\nint main() { std::cout << "ok"; }', ["<iostream>"], "ok", "Library headers go in angle brackets."),
b(2, "No declaration", "Print 3", 'int one() { return two() + 1; }\nint two() { return 2; }\n// in main:\ncout << one();', 0, 'int two(); int one() { return two() + 1; }', "3", "Declare two before one uses it."),
b(2, "Body does not match", "Print 6", 'int add(int a, int b);\nint add(int a) { return a + 3; }\n// in main:\ncout << add(3, 3);', 1, 'int add(int a, int b) { return a + b; }', "6", "The body must have the same inputs as the declaration."),
s(2, "Three steps", "Print 2", 'int one = 1;\nint two = one + one;\ncout << two;', "2", "A name must exist before it's used."),
]);
add("u5l10", "Testing", [
o(2, 'assert(2 + 2 == 4);\ncout << "pass";', ["pass", "4", "nothing", "An error"], "A true assert does nothing."),
o(2, 'assert(1 > 2);\ncout << "pass";', ["An error", "pass", "false", "0"], "A false assert stops the program."),
o(3, 'int twice(int n) { return n + 2; }\n// in main:\nassert(twice(2) == 4);\ncout << "ok";', ["ok", "An error", "4", "nothing"], "This test passes by luck: try 3 and it fails."),
k(2, '____(5 > 1);\ncout << "ok";', "assert", "ok", "assert checks that something is true."),
k(2, 'int sq(int n) { return n * n; }\n// in main:\nassert(sq(3) ____ 9);\ncout << "ok";', ["==", ">=", "<="], "ok", "Compare the result with what you expect."),
b(2, "Wrong function", "Print ok", 'int twice(int n) { return n + 2; }\n// in main:\nassert(twice(3) == 6);\ncout << "ok";', 0, 'int twice(int n) { return n * 2; }', "ok", "The test caught a real mistake."),
b(3, "Wrong test", "Print ok", 'int neg(int n) { return -n; }\n// in main:\nassert(neg(0) == 1);\ncout << "ok";', 2, 'assert(neg(0) == 0);', "ok", "Minus zero is still zero."),
s(2, "Work it out", "Print 3", 'int r = 6;\nr /= 2;\ncout << r;', "3", "Make the value, change it, then report."),
]);
})();
