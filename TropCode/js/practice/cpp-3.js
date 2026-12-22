/* Exercises for C++ path unit 3. Format: see cpp-1.js. */
(function () {
"use strict";
const { o, k, b, s, cpp: add } = window.TropPractice;
const DOG = "struct Dog { string name; int age; };\n// in main:\n";

add("u3l1", "Structs", [
o(1, DOG + 'Dog d{"Rex", 3};\ncout << d.name << d.age;', ["Rex3", "3Rex", "Dog", "An error"], "The values fill the members in order."),
o(2, DOG + 'Dog a{"Bo", 1};\nDog b = a;\nb.age = 9;\ncout << a.age;', ["1", "9", "0", "An error"], "b is a full copy, so changing it leaves a alone."),
o(3, DOG + 'Dog d{"Pip", 2};\nd.age++;\ncout << d.age;', ["3", "2", "21", "An error"], "Members change just like ordinary variables."),
k(1, DOG + 'Dog d{"Max", 4};\ncout << d____name;', ".", "Max", "A dot reaches a member."),
k(2, '____ Cat { string name = "Tom"; };\n// in main:\nCat c;\ncout << c.name;', ["struct"], "Tom", "struct makes a new type with open members."),
b(2, "Missing semicolon", "Print 5", 'struct P { int x = 5; }\n// in main:\nP p;\ncout << p.x;', 0, 'struct P { int x = 5; };', "5", "A struct needs ; after its closing brace."),
b(1, "Wrong member", "Print 7", DOG + 'Dog d{"Ada", 7};\ncout << d.years;', 3, 'cout << d.age;', "7", "The member is called age."),
s(2, "Make and change", "Print 6", 'pair<int, int> p{1, 2};\np.first = 4;\ncout << p.first + p.second;', "6", "Create the object before changing a member."),
]);
add("u3l2", "Constructors", [
o(1, 'struct A { int n; A() : n(5) {} };\n// in main:\nA a;\ncout << a.n;', ["5", "0", "A", "An error"], "The constructor runs when the object is made."),
o(2, 'struct A { A() { cout << "made "; } };\n// in main:\nA x;\nA y;', ["made made ", "made ", "nothing", "An error"], "It runs once for every object."),
o(3, 'struct B { int n; B(int v) : n(v * 2) {} };\n// in main:\nB b(4);\ncout << b.n;', ["8", "4", "2", "An error"], "The list after : can work out a value."),
k(1, 'struct C { int n; C(int v) : n(____) {} };\n// in main:\ncout << C(3).n;', "v", "3", "The member n is filled from the input v."),
k(2, 'struct D { string s; ____(string t) : s(t) {} };\n// in main:\ncout << D("hi").s;', "D", "hi", "A constructor has the same name as its type."),
b(2, "Return type", "Print 1", 'struct E { int n; void E() { n = 1; } };\n// in main:\nE e;\ncout << e.n;', 0, 'struct E { int n; E() { n = 1; } };', "1", "A constructor has no return type, not even void."),
b(2, "Missing value", "Print 9", 'struct F { int n; F(int v) : n(v) {} };\n// in main:\nF f;\ncout << f.n;', 2, 'F f(9);', "9", "This constructor needs a number."),
s(2, "Copy then join", "Print 11", 'string first(1, \'1\');\nstring second = first;\ncout << first + second;', "11", "The second object is built from the first."),
]);
add("u3l3", "Member functions", [
o(1, 'struct S { int w = 3; int twice() const { return w * 2; } };\n// in main:\nS s;\ncout << s.twice();', ["6", "3", "32", "An error"], "The function uses the object's own w."),
o(2, 'struct C { int n = 0; void up() { n++; } };\n// in main:\nC c;\nc.up();\nc.up();\ncout << c.n;', ["2", "1", "0", "An error"], "Each call changes the same object."),
o(3, 'struct C { int n = 0; void up() const { n++; } };\n// in main:\nC c;\nc.up();\ncout << c.n;', ["An error", "1", "0", "2"], "A const function may not change members."),
k(1, 'struct B { int a = 4; int get() ____ { return a; } };\n// in main:\nconst B b;\ncout << b.get();', "const", "4", "Only const functions can be called on a const object."),
k(2, 'struct T { void hi() { cout << "hi"; } };\n// in main:\nT t;\nt____hi();', ".", "hi", "Call a member function with a dot."),
b(2, "Missing brackets", "Print 8", 'struct S { int side = 2; int cube() { return side * side * side; } };\n// in main:\nS s;\ncout << s.cube;', 3, 'cout << s.cube();', "8", "Calling a function needs ()."),
b(2, "Wrong formula", "Print 10", 'struct R { int w = 2, h = 3; int round() const { return w + h; } };\n// in main:\ncout << R().round();', 0, 'struct R { int w = 2, h = 3; int round() const { return 2 * (w + h); } };', "10", "All four sides are counted."),
s(2, "Grow and read", "Print 1", 'vector<int> v;\nv.push_back(1);\ncout << v.back();', "1", "Each call works on the object made above."),
]);
add("u3l4", "Private data", [
o(1, 'class A { int n = 3; public: int get() const { return n; } };\n// in main:\nA a;\ncout << a.get();', ["3", "0", "n", "An error"], "A public function may read private data."),
o(2, 'class A { int n = 3; };\n// in main:\nA a;\ncout << a.n;', ["An error", "3", "0", "n"], "Members of a class are private unless you say otherwise."),
o(3, 'class P { int m = 0; public: void add(int x) { if (x > 0) m += x; } int get() const { return m; } };\n// in main:\nP p;\np.add(5);\np.add(-9);\ncout << p.get();', ["5", "-4", "0", "14"], "The check rejects the negative amount."),
k(1, 'class B { ____: int n = 7; };\n// in main:\nB b;\ncout << b.n;', "public", "7", "public opens the members to outside code."),
k(2, '____ C { public: int n = 2; };\n// in main:\ncout << C().n;', ["class", "struct"], "2", "class and struct differ only in the default access."),
b(2, "Locked out", "Print 4", 'class D { int v = 4; public: int value() const { return v; } };\n// in main:\ncout << D().v;', 2, 'cout << D().value();', "4", "Use the public function instead of the private member."),
b(2, "All private", "Print ok", 'class E { void go() { cout << "ok"; } };\n// in main:\nE e;\ne.go();', 0, 'class E { public: void go() { cout << "ok"; } };', "ok", "go must be public to be called from main."),
s(2, "Fill it", "Print 30", 'int level = 0;\nint amount = level + 30;\nif (amount > 0) level += amount;\ncout << level;', "30", "Make the values, check, then add."),
]);
add("u3l5", "operator<<", [
o(2, 'struct P { int x; };\nostream& operator<<(ostream& o, const P& p) { return o << "P" << p.x; }\n// in main:\ncout << P{4};', ["P4", "4", "P", "An error"], "cout now uses your function to print a P."),
o(2, 'struct P { int x; };\n// in main:\ncout << P{4};', ["An error", "4", "P4", "0"], "Without operator<<, cout doesn't know this type."),
o(3, 'struct N { int v; };\nostream& operator<<(ostream& o, const N& n) { return o << "[" << n.v << "]"; }\n// in main:\ncout << N{1} << N{2};', ["[1][2]", "12", "[12]", "An error"], "Returning the stream lets << be chained."),
k(3, 'struct T { int v = 8; };\nostream& operator<<(ostream& o, const T& t) { ____ o << t.v; }\n// in main:\ncout << T() << "";', "return", "8", "The stream has to be handed back."),
k(3, 'struct T { int v = 8; };\n____& operator<<(ostream& o, const T& t) { return o << t.v; }\n// in main:\ncout << T();', "ostream", "8", "cout is an ostream, so that's what comes back."),
b(3, "Writes elsewhere", "Print Z", 'struct Z {};\nostream& operator<<(ostream& o, const Z&) { cout << ""; return o; }\n// in main:\ncout << Z();', 1, 'ostream& operator<<(ostream& o, const Z&) { return o << "Z"; }', "Z", "Write into the stream you were given."),
b(3, "Forgot the value", "Print 5 kg", 'struct W { int kg; };\nostream& operator<<(ostream& o, const W& w) { return o << "kg"; }\n// in main:\ncout << W{5};', 1, 'ostream& operator<<(ostream& o, const W& w) { return o << w.kg << " kg"; }', "5 kg", "The number has to be sent too."),
s(2, "Chain it", "Print a-b", 'ostringstream out;\nout << "a-" << "b";\ncout << out.str();', "a-b", "Make the stream, write to it, then read it."),
]);
add("u3l6", "static", [
o(2, 'struct S { inline static int n = 0; S() { n++; } };\n// in main:\nS a;\nS b;\nS c;\ncout << S::n;', ["3", "1", "0", "An error"], "All objects share one n, and each constructor adds 1."),
o(2, 'struct S { inline static int n = 5; };\n// in main:\nS a;\nS b;\na.n = 9;\ncout << b.n;', ["9", "5", "0", "An error"], "There is only one shared copy."),
o(3, 'struct S { inline static int n = 0; int id; S() : id(++n) {} };\n// in main:\nS a;\nS b;\ncout << a.id << b.id;', ["12", "22", "11", "01"], "Each object keeps the number it got when made."),
k(1, 'struct M { inline ____ int hits = 4; };\n// in main:\ncout << M::hits;', "static", "4", "static makes it belong to the type."),
k(2, 'struct M { inline static int hits = 4; };\n// in main:\ncout << M____hits;', "::", "4", ":: reaches something that belongs to a type."),
b(2, "Not shared", "Print 2", 'struct T { int n = 0; T() { n++; } };\n// in main:\nT a;\nT b;\ncout << b.n;', 0, 'struct T { inline static int n = 0; T() { n++; } };', "2", "Without static each object has its own counter."),
b(2, "Wrong symbol", "Print 1", 'struct U { inline static int v = 1; };\n// in main:\ncout << U.v;', 2, 'cout << U::v;', "1", "Use :: after a type name. The dot is for objects."),
s(2, "Number them", "Print 100 101", 'int next = 100;\nint a = next++;\nint b = next++;\ncout << a << " " << b;', "100 101", "Each takes the current number, then moves it on."),
]);
add("u3l7", "References", [
o(1, 'int a = 1;\nint& r = a;\nr = 8;\ncout << a;', ["8", "1", "9", "An error"], "r is another name for a."),
o(2, 'void f(int x) { x = x * 0; }\nvoid g(int& x) { x += 1; }\n// in main:\nint n = 5;\nf(n);\ng(n);\ncout << n;', ["6", "0", "1", "5"], "Only g works on the original."),
o(3, 'void f(const int& x) { x = 2; }\n// in main:\nint n = 1;\nf(n);\ncout << n;', ["An error", "2", "1", "0"], "A const reference can be read, not changed."),
k(1, 'int score = 3;\nint____ best = score;\nbest = 10;\ncout << score;', "&", "10", "& makes best a second name for score."),
k(2, 'void up(int& v) { v++; }\n// in main:\nint n = 1;\nup(____);\ncout << n;', "n", "2", "A plain reference needs a real variable."),
b(2, "A copy", "Print 11", 'struct W { int pay; };\nvoid raise(W w) { w.pay++; }\n// in main:\nW w{10};\nraise(w);\ncout << w.pay;', 1, 'void raise(W& w) { w.pay++; }', "11", "Pass by reference to change the original."),
b(3, "Swap fails", "Print 21", 'void sw(int a, int b) { int t = a; a = b; b = t; }\n// in main:\nint x = 1, y = 2;\nsw(x, y);\ncout << x << y;', 0, 'void sw(int& a, int& b) { int t = a; a = b; b = t; }', "21", "Both inputs must be references to swap."),
s(2, "Rename it", "Print 4", 'int apples = 3;\nint& more = apples;\nmore++;\ncout << apples;', "4", "The variable first, then the reference to it."),
]);
add("u3l8", "Vectors of objects", [
o(1, DOG + 'vector<Dog> v = {{"A", 1}, {"B", 2}};\ncout << v[1].name;', ["B", "A", "2", "An error"], "v[1] is the second dog."),
o(2, DOG + 'vector<Dog> v;\nv.push_back({"A", 1});\ncout << v.size() << v[0].age;', ["11", "10", "01", "An error"], "One dog, aged 1."),
o(3, DOG + 'vector<Dog> v = {{"A", 1}};\nfor (auto d : v) d.age = 9;\ncout << v[0].age + 0;', ["1", "9", "0", "An error"], "auto d is a copy. Use auto& to change the list."),
k(2, DOG + 'vector<Dog> v = {{"A", 1}};\nfor (auto____ d : v) d.age = 9;\ncout << v[0].age;', "&", "9", "A reference changes the dog inside the list."),
k(1, DOG + 'vector<Dog> v = {{"Ko", 2}};\nfor (const ____& d : v) cout << d.name;', ["auto", "Dog"], "Ko", "auto lets C++ work out the type."),
b(2, "Missing position", "Print Bo", DOG + 'vector<Dog> v = {{"Bo", 4}};\ncout << v.name;', 3, 'cout << v[0].name;', "Bo", "Pick one dog from the list first."),
b(2, "Wrong test", "Print A", DOG + 'vector<Dog> v = {{"A", 5}, {"B", 2}};\nfor (const auto& d : v) if (d.age < 3) cout << d.name;', 3, 'for (const auto& d : v) if (d.age > 3) cout << d.name;', "A", "Only A is older than 3."),
s(2, "Fill then read", "Print x", 'vector<pair<string, int>> v;\nv.push_back({"x", 1});\ncout << v[0].first;', "x", "An item must be added before it's read."),
]);
add("u3l9", "Equality", [
o(2, 'struct C { int v; };\n// in main:\nC a{1}, b{1};\ncout << (a == b);', ["An error", "1", "0", "true"], "C++ doesn't know how to compare your type by itself."),
o(2, 'struct C { int v; };\nbool operator==(const C& a, const C& b) { return a.v == b.v; }\n// in main:\ncout << (C{2} == C{2}) << (C{2} == C{3});', ["10", "11", "00", "01"], "true prints as 1 and false as 0."),
o(3, 'struct C { int v, id; };\nbool operator==(const C& a, const C& b) { return a.v == b.v; }\n// in main:\ncout << (C{2, 1} == C{2, 9});', ["1", "0", "2", "An error"], "Only the members you compare matter."),
k(2, 'struct C { int v; };\nbool operator____(const C& a, const C& b) { return a.v == b.v; }\n// in main:\ncout << (C{1} == C{1});', "==", "1", "The function's name includes the sign it defines."),
k(2, 'struct C { int v; };\n____ operator==(const C& a, const C& b) { return a.v == b.v; }\n// in main:\ncout << boolalpha << (C{1} == C{2});', ["bool", "auto"], "false", "A comparison answers true or false."),
b(3, "Half a check", "Print 0", 'struct K { int r; char s; };\nbool operator==(const K& a, const K& b) { return a.r == b.r || a.s == b.s; }\n// in main:\ncout << (K{7, \'h\'} == K{7, \'s\'});', 1, 'bool operator==(const K& a, const K& b) { return a.r == b.r && a.s == b.s; }', "0", "Both members must match."),
b(3, "Compares itself", "Print 0", 'struct K { int r; };\nbool operator==(const K& a, const K& b) { return a.r == a.r && b.r > 0; }\n// in main:\ncout << (K{1} == K{2});', 1, 'bool operator==(const K& a, const K& b) { return a.r == b.r; }', "0", "Compare a with b, not a with itself."),
s(2, "Compare words", "Print same", 'string a = "go";\nstring b = a;\nif (a == b) cout << "same";', "same", "b copies a, so they're equal."),
]);
add("u3l10", "Objects together", [
o(2, 'struct P { int pts; };\nstruct T { vector<P> v; int total() const { int s = 0; for (auto& p : v) s += p.pts; return s; } };\n// in main:\nT t;\nt.v = {{3}, {4}};\ncout << t.total();', ["7", "34", "4", "0"], "The team adds up every player's points."),
o(2, 'struct T { vector<string> v; void add(const string& n) { v.push_back(n); } };\n// in main:\nT t;\nt.add("a");\nT u = t;\nu.add("b");\ncout << t.v.size() << u.v.size();', ["12", "22", "11", "21"], "Copying an object copies its vector too."),
o(3, 'struct E { int hp = 10; };\nstruct G { E e; void hit() { e.hp -= 3; } };\n// in main:\nG g;\ng.hit();\ng.hit();\ncout << g.e.hp;', ["4", "7", "10", "-6"], "The same enemy is hit twice."),
k(2, 'struct E { int w = 5; };\nstruct C { E engine; };\n// in main:\nC c;\ncout << c.engine____w;', ".", "5", "Dots can be chained to reach inside."),
k(2, 'struct T { vector<int> v; void add(int n) { v.____(n); } };\n// in main:\nT t;\nt.add(2);\ncout << t.v[0];', ["push_back", "emplace_back"], "2", "The method passes the value on to the vector."),
b(3, "Total forgets", "Print 9", 'struct Cart { vector<int> v{4, 5}; int total() const { int s = 0; for (int p : v) s = p; return s; } };\n// in main:\ncout << Cart().total();', 0, 'struct Cart { vector<int> v{4, 5}; int total() const { int s = 0; for (int p : v) s += p; return s; } };', "9", "Add each price with +=."),
b(3, "Const in the way", "Print 1", 'struct Box { vector<int> v; void add() const { v.push_back(1); } };\n// in main:\nBox b;\nb.add();\ncout << b.v.size();', 0, 'struct Box { vector<int> v; void add() { v.push_back(1); } };', "1", "A function that changes members can't be const."),
s(2, "Stack them", "Print 2", 'vector<vector<int>> rows;\nrows.push_back({1, 2});\ncout << rows[0].size();', "2", "The outer list holds inner lists."),
]);
})();
