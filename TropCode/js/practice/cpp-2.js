/* Exercises for C++ path unit 2. Format: see cpp-1.js. */
(function () {
"use strict";
const { o, k, b, s, cpp: add } = window.TropPractice;

add("u2l1", "Vectors", [
o(1, 'vector<int> v = {4, 8, 15};\ncout << v[1];', ["8", "4", "15", "1"], "Positions start at 0, so v[1] is the second item."),
o(2, 'vector<int> v = {4, 8, 15};\ncout << v.size();', ["3", "2", "27", "15"], "size counts the items."),
o(3, 'vector<int> v = {1, 2};\nv[0] = v[1] + 5;\ncout << v[0] << v[1];', ["72", "12", "62", "77"], "v[0] is overwritten with 2 + 5; v[1] stays 2."),
k(1, '____<int> v = {9, 3};\ncout << v[0];', "vector", "9", "vector is the list type."),
k(2, 'vector<string> v = {"a", "b", "c"};\ncout << v.____;', ["back()", "at(2)"], "c", "back() is the last item."),
b(2, "One too far", "Print 30", 'vector<int> v = {10, 20, 30};\ncout << v.at(3);', 1, 'cout << v.at(2);', "30", "Three items are at positions 0, 1 and 2."),
b(1, "Wrong item type", "Print hi", 'vector<int> v = {"hi"};\ncout << v[0];', 0, 'vector<string> v = {"hi"};', "hi", "A vector of int can't hold text."),
s(2, "Add to the list", "Print 2", 'vector<int> v = {5};\nv.push_back(6);\ncout << v.size();', "2", "Make the list, grow it, then count."),
]);
add("u2l2", "Looping vectors", [
o(1, 'vector<int> v = {1, 2, 3};\nfor (int n : v) cout << n * 2;', ["246", "123", "12", "222"], "Each item is visited in order and doubled."),
o(2, 'vector<int> v = {5, 10, 1};\nint sum = 0;\nfor (int n : v) sum += n;\ncout << sum;', ["16", "3", "1", "5101"], "The loop adds every item to sum."),
o(3, 'vector<int> v = {1, 2};\nfor (int n : v) { n += 10; cout << ""; }\ncout << v[0] + v[1];', ["3", "23", "20", "An error"], "n is a copy of each item, so v is unchanged."),
k(1, 'vector<string> v = {"a", "b"};\nfor (string s ____ v) cout << s;', ":", "ab", "The colon reads as 'in'."),
k(2, 'vector<int> v = {7, 8};\nfor (____ i = 0; i < v.size(); i++) cout << v[i];', ["size_t"], "78", "size_t matches the type that size() returns."),
b(2, "Change them all", "Print 2030", 'vector<int> v = {10, 20};\nfor (int n : v) n += 10;\nfor (int n : v) cout << n;', 1, 'for (int& n : v) n += 10;', "2030", "Without & the loop changes copies only."),
b(1, "Prints positions", "Print 49", 'vector<int> v = {4, 9};\nfor (size_t i = 0; i < v.size(); i++) cout << i;', 1, 'for (size_t i = 0; i < v.size(); i++) cout << v[i];', "49", "i is the position; v[i] is the item."),
s(2, "Count matches", "Print 2", 'int hits = 0;\nfor (int n : {3, 8, 3})\n    if (n == 3) hits++;\ncout << hits;', "2", "Set the counter before the loop, print after."),
]);
add("u2l3", "Passing vectors", [
o(1, 'int first(const vector<int>& v) { return v[0]; }\n// in main:\ncout << first({6, 7});', ["6", "7", "67", "An error"], "The function reads position 0."),
o(2, 'void add(vector<int> v) { v.push_back(1); }\n// in main:\nvector<int> a;\nadd(a);\ncout << a.size();', ["0", "1", "An error", "2"], "Without &, the function changes its own copy."),
o(3, 'void add(const vector<int>& v) { v.push_back(1); }\n// in main:\nvector<int> a;\nadd(a);\ncout << a.size();', ["An error", "1", "0", "2"], "const promises not to change v, so push_back is refused."),
k(2, 'void add(vector<int>____ v) { v.push_back(1); }\n// in main:\nvector<int> a;\nadd(a);\ncout << a.size();', "&", "1", "& makes the function work on the original."),
k(2, 'int count(____ vector<int>& v) { return static_cast<int>(v.size()); }\n// in main:\ncout << count({1, 2, 3});', "const", "3", "const lets the function accept a temporary list and promises not to change it."),
b(2, "Lost changes", "Print 0", 'void reset(vector<int> v) { v[0] = 0; }\n// in main:\nvector<int> a = {9};\nreset(a);\ncout << a[0];', 0, 'void reset(vector<int>& v) { v[0] = 0; }', "0", "Pass by reference to change the caller's list."),
b(3, "Starting too high", "Print -2", 'int largest(const vector<int>& v) {\n    int best = 0;\n    for (int n : v) if (n > best) best = n;\n    return best;\n}\n// in main:\ncout << largest({-5, -2});', 1, '    int best = v[0];', "-2", "Starting at 0 beats every negative number."),
s(2, "Use the helper", "Print 2", 'vector<int> v = {1};\nv.push_back(2);\ncout << v.back();', "2", "back() reads whatever was added last."),
]);
add("u2l4", "Inside text", [
o(1, 'string w = "planet";\ncout << w.substr(0, 4);', ["plan", "plane", "lane", "net"], "substr(0, 4) takes 4 letters from the start."),
o(2, 'string w = "planet";\ncout << w.find("net");', ["3", "4", "net", "1"], "n is at position 3, counting from 0."),
o(3, 'string w = "tea";\ncout << boolalpha << (w.find("z") == string::npos);', ["true", "false", "-1", "0"], "npos is what find gives when there is no match."),
k(1, 'string w = "keyboard";\ncout << w.____(3, 5);', "substr", "board", "substr cuts out a piece of text."),
k(2, 'int n = 0;\nfor (char c : string("level")) if (c == ____) n++;\ncout << n;', "'l'", "2", "A single char goes in single quotes."),
b(2, "Wrong start", "Print cat", 'string w = "bobcat";\ncout << w.substr(2, 3);', 1, 'cout << w.substr(3, 3);', "cat", "c is at position 3."),
b(2, "Text or letter", "Print 1", 'string w = "hat";\nfor (char c : w) if (c == "a") cout << 1;', 1, "for (char c : w) if (c == 'a') cout << 1;", "1", "c is one char, so compare it with 'a'."),
s(2, "Find then cut", "Print blue", 'string s = "sky:blue";\nsize_t at = s.find(\':\');\ncout << s.substr(at + 1);', "blue", "Find the mark first, then cut after it."),
]);
add("u2l5", "Building text", [
o(1, 'string s = "ab";\ns += "cd";\ncout << s;', ["abcd", "cdab", "ab", "cd"], "+= adds to the end."),
o(2, 'string s;\nfor (int i = 1; i <= 3; i++) s += to_string(i);\ncout << s;', ["123", "6", "321", "111"], "Each number becomes text and is joined on."),
o(3, 'string s = "n=" + to_string(4 + 4);\ncout << s;', ["n=8", "n=44", "n=4 + 4", "An error"], "The maths happens first, then 8 becomes text."),
k(1, 'string s = "a";\ns ____ "!";\ncout << s;', "+=", "a!", "+= appends to the string."),
k(2, 'int age = 9;\ncout << "Age " + ____(age);', "to_string", "Age 9", "A number must become text before + can join it."),
b(2, "Number as text", "Print v2", 'int n = 2;\nstring s = "v" + n;\ncout << s;', 1, 'string s = "v" + to_string(n);', "v2", "to_string turns the number into text."),
b(2, "Backwards order", "Print abc", 'string s;\nfor (char c : string("abc")) s = c + s;\ncout << s;', 1, "for (char c : string(\"abc\")) s += c;", "abc", "Adding in front reverses. += adds at the end."),
s(2, "Make a row", "Print -- ok", 'string bar(2, \'-\');\nbar += " ok";\ncout << bar;', "-- ok", "The string must be made before you add to it."),
]);
add("u2l6", "map", [
o(1, 'map<string, int> m;\nm["a"] = 2;\nm["a"] = 5;\ncout << m["a"];', ["5", "2", "7", "An error"], "A key holds one value; the second replaces the first."),
o(2, 'map<string, int> m;\nm["x"]++;\nm["x"]++;\ncout << m["x"];', ["2", "0", "1", "An error"], "A new key starts at 0, so ++ works straight away."),
o(3, 'map<string, int> m;\nint v = m["ghost"];\ncout << v << " " << m.size();', ["0 1", "0 0", "1 1", "An error"], "Reading with [] adds the missing key with value 0."),
k(1, 'map<string, int> m;\nm["b"] = 1;\ncout << m.____("b");', ["count", "at"], "1", "count gives 1 if the key exists; at reads its value."),
k(2, 'map<string, int> m = {{"b", 2}, {"a", 1}};\nfor (auto& p : m) cout << p.____;', "first", "ab", "first is the key. A map keeps keys in order."),
b(2, "Key or value", "Print 36", 'map<string, int> m = {{"Ada", 36}};\nfor (auto& p : m) cout << p.first;', 1, 'for (auto& p : m) cout << p.second;', "36", "second is the value."),
b(2, "Adds by accident", "Print 0", 'map<string, int> m;\nif (m["z"] == 1) cout << "yes";\ncout << m.size();', 1, 'if (m.count("z") == 1) cout << "yes";', "0", "count only looks. [] would add the key."),
s(2, "Tally", "Print 2", 'map<char, int> m;\nfor (char c : string("aa")) m[c]++;\ncout << m[\'a\'];', "2", "Make the map, fill it, then read it."),
]);
add("u2l7", "switch", [
o(1, 'int n = 2;\nswitch (n) {\n    case 1: cout << "one"; break;\n    case 2: cout << "two"; break;\n    default: cout << "many";\n}', ["two", "one", "many", "twomany"], "switch jumps to the matching case and break stops it."),
o(3, 'int n = 1;\nswitch (n) {\n    case 1:\n    case 2: cout << "low"; break;\n    default: cout << "high";\n}', ["low", "high", "lowhigh", "nothing"], "An empty case falls into the next one, so 1 and 2 share it."),
o(2, 'char c = \'x\';\nswitch (c) {\n    case \'y\': cout << "yes"; break;\n    default: cout << "no";\n}', ["no", "yes", "yesno", "x"], "Nothing matches x, so default runs."),
k(1, 'int d = 9;\nswitch (d) {\n    case 1: cout << "a"; break;\n    ____: cout << "b";\n}', "default", "b", "default catches every other value."),
k(2, 'int n = 1;\nswitch (n) {\n    case 1: cout << "x"; ____;\n    default: cout << "y";\n}', ["break", "return 0"], "x", "break stops it running into the next case."),
b(2, "Falls through", "Print red", 'int n = 1;\nswitch (n) {\n    case 1: cout << "red";\n    default: cout << "blue";\n}', 2, '    case 1: cout << "red"; break;', "red", "Without break it carries on into default."),
b(2, "Wrong label", "Print B", 'char g = \'b\';\nswitch (g) {\n    case \'B\': cout << "B"; break;\n    default: cout << "?";\n}', 0, "char g = 'B';", "B", "Capital and small letters are different values."),
s(2, "Pick a day", "Print Mon", 'int day = 1;\nswitch (day) {\ncase 1: cout << "Mon"; break;\n}', "Mon", "The value comes first, then the switch and its cases."),
]);
add("u2l8", "Numbers and cmath", [
o(1, 'cout << stoi("12") + 3;', ["15", "123", "12", "An error"], "stoi turns the text into the number 12."),
o(2, 'cout << round(2.6) << " " << floor(2.6);', ["3 2", "2 2", "3 3", "2.6 2"], "round goes to the nearest; floor goes down."),
o(3, 'cout << stoi("abc");', ["An error", "0", "abc", "-1"], "stoi throws an exception on text that isn't a number."),
k(1, 'cout << ____(16.0);', "sqrt", "4", "sqrt is the square root."),
k(2, 'cout << ____(2.0, 3);', "pow", "8", "pow raises a number to a power."),
b(1, "Text plus one", "Print 43", 'string s = "42";\ncout << s + "1";', 1, 'cout << stoi(s) + 1;', "43", "Convert the text before doing maths."),
b(2, "Decimals lost", "Print 3", 'string s = "1.5";\ncout << stoi(s) * 2;', 1, 'cout << stod(s) * 2;', "3", "stoi stops at the decimal point. stod keeps it."),
s(2, "Convert and use", "Print 9", 'string s = "3";\nint n = stoi(s);\ncout << n * n;', "9", "Text first, then the number, then the maths."),
]);
add("u2l9", "Input", [
o(2, 'istringstream in("7 8");\nint a = 0, b = 0;\nin >> a >> b;\ncout << a + b;', ["15", "78", "7", "0"], "A stream reads one number at a time, split by spaces. cin works the same way."),
o(2, 'istringstream in("Ada Lovelace");\nstring s;\nin >> s;\ncout << s;', ["Ada", "Ada Lovelace", "Lovelace", "An error"], ">> stops at the first space."),
o(3, 'istringstream in("Ada Lovelace");\nstring s;\ngetline(in, s);\ncout << s;', ["Ada Lovelace", "Ada", "Lovelace", "An error"], "getline takes the whole line."),
k(1, 'istringstream in("5");\nint n = 0;\nin ____ n;\ncout << n;', ">>", "5", ">> reads from a stream into a variable."),
k(2, 'istringstream in("1 2 3");\nint n = 0, sum = 0;\n____ (in >> n) sum += n;\ncout << sum;', "while", "6", "The loop stops when nothing is left to read."),
b(2, "Only one read", "Print 9", 'istringstream in("4 5");\nint n = 0, sum = 0;\nif (in >> n) sum += n;\ncout << sum;', 2, 'while (in >> n) sum += n;', "9", "if reads once. while keeps reading."),
b(2, "Half a name", "Print Sam Lee", 'istringstream in("Sam Lee");\nstring name;\nin >> name;\ncout << name;', 2, 'getline(in, name);', "Sam Lee", "getline keeps the spaces."),
s(2, "First word", "Print hi", 'string text = "hi all";\nistringstream in(text);\nin >> text;\ncout << text;', "hi", "Make the text, then the stream, then read from it."),
]);
add("u2l10", "Putting it together", [
o(1, 'vector<string> v;\nv.push_back("a");\nv.push_back("b");\ncout << v.size() << v[0];', ["2a", "1a", "2b", "0"], "Two items were added and the first stays first."),
o(2, 'vector<int> v;\ncout << boolalpha << v.empty();', ["true", "false", "0", "An error"], "A new vector has no items."),
o(3, 'vector<int> m = {7, 8};\ndouble t = 0;\nfor (int n : m) t += n;\ncout << t / m.size();', ["7.5", "7", "8", "15"], "A double total keeps the decimals when divided."),
k(1, 'vector<int> v;\nv.____(3);\ncout << v[0];', ["push_back", "emplace_back"], "3", "push_back adds to the end."),
k(2, 'vector<int> v;\nif (v.____) cout << "none";', "empty()", "none", "Check for an empty list before dividing by its size."),
b(3, "Total starts wrong", "Print 2.5", 'vector<int> m = {2, 3};\ndouble t = 1;\nfor (int n : m) t += n;\ncout << t / m.size();', 1, 'double t = 0;', "2.5", "A total must start at 0."),
b(2, "Stops too soon", "Print 2", 'vector<string> v;\nfor (string w : {"a", "b"}) { v.push_back(w); break; }\ncout << v.size();', 1, 'for (string w : {"a", "b"}) { v.push_back(w); }', "2", "break ends the loop after the first item."),
s(2, "Grow and count", "Print 1", 'vector<int> v;\nv.push_back(9);\ncout << v.size();', "1", "Make the list, add to it, then count."),
]);
})();
