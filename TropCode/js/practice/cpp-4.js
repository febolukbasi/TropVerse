/* Exercises for C++ path unit 4. Format: see cpp-1.js. */
(function () {
"use strict";
const { o, k, b, s, cpp: add } = window.TropPractice;
const AB = 'struct A { virtual ~A() = default; virtual void hi() const { cout << "A"; } };\nstruct B : A { void hi() const override { cout << "B"; } };\n// in main:\n';

add("u4l1", "Inheritance", [
o(1, 'struct A { int n = 4; };\nstruct B : A {};\n// in main:\nB b;\ncout << b.n;', ["4", "0", "B", "An error"], "B gets every member of A."),
o(2, 'struct A { void a() const { cout << "a"; } };\nstruct B : A { void b() const { cout << "b"; } };\n// in main:\nB x;\nx.a();\nx.b();', ["ab", "ba", "b", "An error"], "B has its own function and the one from A."),
o(3, 'struct A {};\nstruct B : A { int extra = 1; };\n// in main:\nA a;\ncout << a.extra;', ["An error", "1", "0", "A"], "The base doesn't get the child's members."),
k(1, 'struct A { int n = 2; };\nstruct B ____ A {};\n// in main:\ncout << B().n;', ":", "2", "A colon means 'inherits from'."),
k(2, 'struct A { int n = 3; };\nclass B : ____ A {};\n// in main:\ncout << B().n;', "public", "3", "A class inherits privately unless you say public."),
b(2, "Hidden parent", "Print 6", 'struct A { int n = 6; };\nclass B : A {};\n// in main:\ncout << B().n;', 1, 'class B : public A {};', "6", "Without public the inherited members stay private."),
b(1, "Wrong way", "Print 8", 'struct Car {};\nstruct Vehicle : Car { int wheels = 8; };\n// in main:\nCar c;\ncout << c.wheels;', 3, 'Vehicle c;', "8", "Only the child has wheels here."),
s(2, "Set and show", "Print 5", 'pair<int, int> base{2, 3};\nint sum = base.first + base.second;\ncout << sum;', "5", "Each line uses what the one above made."),
]);
add("u4l2", "virtual", [
o(1, AB + 'B b;\nA& r = b;\nr.hi();', ["B", "A", "AB", "An error"], "hi is virtual, so the real object's version runs."),
o(2, 'struct A { void hi() const { cout << "A"; } };\nstruct B : A { void hi() const { cout << "B"; } };\n// in main:\nB b;\nA& r = b;\nr.hi();', ["A", "B", "AB", "An error"], "Without virtual the reference's type decides."),
o(3, AB + 'B b;\nA copy = b;\ncopy.hi();', ["A", "B", "BA", "An error"], "Copying into an A keeps only the A part."),
k(2, 'struct A { virtual ~A() = default; ____ int n() const { return 1; } };\nstruct B : A { int n() const override { return 2; } };\n// in main:\nB b;\nA& a = b;\ncout << a.n();', "virtual", "2", "virtual lets the child's version take over."),
k(2, 'struct A { virtual ~A() = default; virtual int n() const { return 1; } };\nstruct B : A { int n() const ____ { return 5; } };\n// in main:\ncout << B().n();', ["override", "final"], "5", "override asks the compiler to check you really replace one."),
b(3, "Spelled wrong", "Print 2", 'struct A { virtual ~A() = default; virtual int size() const { return 1; } };\nstruct B : A { int sise() const override { return 2; } };\n// in main:\nB b;\nA& a = b;\ncout << a.size();', 1, 'struct B : A { int size() const override { return 2; } };', "2", "override catches a misspelled name."),
b(2, "Not virtual", "Print dog", 'struct P { void say() const { cout << "pet"; } };\nstruct D : P { void say() const { cout << "dog"; } };\n// in main:\nD d;\nP& p = d;\np.say();', 0, 'struct P { virtual ~P() = default; virtual void say() const { cout << "pet"; } };', "dog", "Mark the base function virtual."),
s(2, "Through a reference", "Print 3", 'int real = 1;\nint& view = real;\nview = 3;\ncout << real;', "3", "A reference must be made before it's used."),
]);
add("u4l3", "Base constructors", [
o(2, 'struct A { A() { cout << "A"; } };\nstruct B : A { B() { cout << "B"; } };\n// in main:\nB b;', ["AB", "BA", "B", "A"], "The base part is built first."),
o(2, 'struct A { int n; A(int v) : n(v) {} };\nstruct B : A { B() : A(9) {} };\n// in main:\ncout << B().n;', ["9", "0", "B", "An error"], "B passes 9 to A's constructor."),
o(3, 'struct A { int n; A(int v) : n(v) {} };\nstruct B : A { B() {} };\n// in main:\nB b;\ncout << b.n;', ["An error", "0", "9", "1"], "A needs a value, and B didn't give one."),
k(2, 'struct A { int n; A(int v) : n(v) {} };\nstruct B : A { B(int v) : ____(v) {} };\n// in main:\ncout << B(6).n;', "A", "6", "Name the base class in the list to call its constructor."),
k(3, 'struct A { int n; A(int v) : n(v) {} };\nstruct B : A { B(int v) : A(v ____ 2) {} };\n// in main:\ncout << B(5).n;', "*", "10", "You can work out the value you pass up."),
b(3, "Base left out", "Print Kim", 'struct W { string n; W(string x) : n(x) {} };\nstruct M : W { M(string x) { cout << x; } };\n// in main:\nM m("Kim");', 1, 'struct M : W { M(string x) : W(x) { cout << n; } };', "Kim", "Call the base constructor in the list."),
b(2, "Swapped", "Print 2x3", 'struct R { int w, h; R(int a, int b) : w(a), h(b) {} };\nstruct S : R { S() : R(3, 2) {} };\n// in main:\nS s;\ncout << s.w << "x" << s.h;', 1, 'struct S : R { S() : R(2, 3) {} };', "2x3", "The values go in the order the constructor lists them."),
s(2, "Build in layers", "Print ab", 'string base = "a";\nstring child = base + "b";\ncout << child;', "ab", "The base exists before anything built on it."),
]);
add("u4l4", "Pointers", [
o(1, 'int x = 5;\nint* p = &x;\ncout << *p;', ["5", "x", "0", "An error"], "*p is the value at the address p holds."),
o(2, 'int x = 5;\nint* p = &x;\n*p = 2;\ncout << x;', ["2", "5", "7", "An error"], "Writing through the pointer changes x."),
o(3, 'int a = 1, c = 2;\nint* p = &a;\np = &c;\n*p = 7;\ncout << a << c;', ["17", "72", "12", "77"], "p was moved to point at c."),
k(1, 'int n = 8;\nint* p = ____n;\ncout << *p;', "&", "8", "& gives the address of a variable."),
k(2, 'int* p = ____;\nif (!p) cout << "empty";', ["nullptr", "0"], "empty", "nullptr points at nothing."),
b(2, "Address, not value", "Print 4", 'int n = 4;\nint* p = &n;\ncout << (p == nullptr ? 0 : 1);', 2, 'cout << *p;', "4", "Put * in front to read the value."),
b(3, "Changes a copy", "Print 11", 'int n = 10;\nint copy = n;\ncopy++;\ncout << n;', 1, 'int& copy = n;', "11", "Without & or a pointer you only change a copy."),
s(2, "Point and change", "Print 6", 'int v = 3;\nint* p = &v;\n*p *= 2;\ncout << v;', "6", "Make v, point at it, change it, print it."),
]);
add("u4l5", "Smart pointers", [
o(2, 'auto p = make_unique<int>(12);\ncout << *p;', ["12", "0", "p", "An error"], "make_unique creates the value and * reads it."),
o(2, 'struct D { int n = 3; };\n// in main:\nauto p = make_unique<D>();\np->n++;\ncout << p->n;', ["4", "3", "0", "An error"], "-> reaches a member through a pointer."),
o(3, 'auto a = make_unique<int>(1);\nauto c = a;\ncout << *c;', ["An error", "1", "0", "2"], "A unique_ptr can't be copied: only one owner."),
k(2, 'auto p = ____<int>(4);\ncout << *p;', "make_unique", "4", "make_unique creates an owned object."),
k(2, 'struct D { string n = "Bo"; };\n// in main:\nauto p = make_unique<D>();\ncout << p____n;', "->", "Bo", "Use -> with pointers."),
b(2, "Dot on a pointer", "Print 7", 'struct R { int b = 7; };\n// in main:\nauto r = make_unique<R>();\ncout << r.b;', 3, 'cout << r->b;', "7", "r is a pointer, so use ->."),
b(3, "Two owners", "Print 5", 'auto a = make_unique<int>(5);\nunique_ptr<int> c = a;\ncout << *c;', 1, 'unique_ptr<int> c = move(a);', "5", "move hands ownership from a to c."),
s(2, "Create and use", "Print 9", 'auto p = make_unique<int>(3);\n*p *= 3;\ncout << *p;', "9", "Create it first, then change and read it."),
]);
add("u4l6", "Abstract classes", [
o(2, 'struct S { virtual ~S() = default; virtual int sides() const = 0; };\nstruct T : S { int sides() const override { return 3; } };\n// in main:\ncout << T().sides();', ["3", "0", "4", "An error"], "T keeps the promise, so it can be created."),
o(2, 'struct S { virtual ~S() = default; virtual int sides() const = 0; };\n// in main:\nS s;\ncout << s.sides();', ["An error", "0", "3", "1"], "An abstract class can't be created by itself."),
o(3, 'struct S { virtual ~S() = default; virtual int n() const = 0; void show() const { cout << "n=" << n(); } };\nstruct T : S { int n() const override { return 2; } };\n// in main:\nT().show();', ["n=2", "n=0", "n=", "An error"], "The base can call the function the child supplies."),
k(2, 'struct S { virtual ~S() = default; virtual int n() const = ____; };\nstruct T : S { int n() const override { return 1; } };\n// in main:\ncout << T().n();', "0", "1", "= 0 means every child must write it."),
k(3, 'struct S { ____ ~S() = default; virtual int n() const = 0; };\nstruct T : S { int n() const override { return 8; } };\n// in main:\ncout << T().n();', "virtual", "8", "A base class used through pointers needs a virtual destructor."),
b(3, "Promise not kept", "Print 4", 'struct S { virtual ~S() = default; virtual int n() const = 0; };\nstruct Q : S { int n() { return 4; } };\n// in main:\ncout << Q().n();', 1, 'struct Q : S { int n() const override { return 4; } };', "4", "const is part of the function, so it must match."),
b(2, "Creating the base", "Print 2", 'struct S { virtual ~S() = default; virtual int n() const = 0; };\nstruct U : S { int n() const override { return 2; } };\n// in main:\nS x;\ncout << x.n();', 3, 'U x;', "2", "Create the child, not the abstract base."),
s(2, "Area steps", "Print 12", 'int w = 4;\nint h = w - 1;\nint area = w * h;\ncout << area;', "12", "Each value depends on the one before."),
]);
add("u4l7", "Many types", [
o(2, AB + 'vector<unique_ptr<A>> v;\nv.push_back(make_unique<B>());\nv.push_back(make_unique<A>());\nfor (auto& x : v) x->hi();', ["BA", "AA", "BB", "AB"], "Each object runs its own version, in list order."),
o(2, AB + 'vector<unique_ptr<A>> v;\nv.push_back(make_unique<B>());\nv[0]->hi();\ncout << v.size();', ["B1", "A1", "B0", "An error"], "The one item is really a B."),
o(3, AB + 'vector<A> v;\nv.push_back(B());\nv[0].hi();', ["A", "B", "BA", "An error"], "A vector of A keeps only the A part. Use pointers."),
k(2, AB + 'vector<unique_ptr<A>> v;\nv.push_back(make_unique<____>());\nv[0]->hi();', "B", "B", "A unique_ptr<A> can hold a B."),
k(3, AB + 'vector<unique_ptr<A>> v;\nv.push_back(make_unique<B>());\nfor (const auto& x : v) x____hi();', "->", "B", "Each x is a pointer."),
b(3, "Sliced", "Print B", AB + 'vector<A> v;\nv.push_back(B());\nv[0].hi();', 3, 'vector<B> v;', "B", "Store the right type, or pointers, to keep the B part."),
b(3, "Copying owners", "Print B", AB + 'vector<unique_ptr<A>> v;\nv.push_back(make_unique<B>());\nfor (auto x : v) x->hi();', 5, 'for (auto& x : v) x->hi();', "B", "A unique_ptr can't be copied, so take a reference."),
s(2, "Fill the zoo", "Print 1", 'vector<unique_ptr<int>> v;\nv.push_back(make_unique<int>(1));\ncout << *v[0];', "1", "The list must exist before you add to it."),
]);
add("u4l8", "enum class", [
o(2, 'enum class C { Red, Blue };\n// in main:\nC c = C::Blue;\ncout << (c == C::Blue);', ["1", "0", "Blue", "An error"], "The comparison is true, which prints as 1."),
o(3, 'enum class C { Red, Blue };\n// in main:\ncout << C::Red;', ["An error", "Red", "0", "1"], "An enum class doesn't turn into text or a number by itself."),
o(2, 'enum class C { Red, Blue };\n// in main:\ncout << static_cast<int>(C::Blue);', ["1", "2", "0", "An error"], "Values count from 0 in the order listed."),
k(1, 'enum ____ C { A, B };\n// in main:\ncout << (C::A == C::A);', "class", "1", "enum class keeps the names inside the type."),
k(2, 'enum class C { A, B };\n// in main:\nC c = C____B;\nif (c == C::B) cout << "b";', "::", "b", "Reach a value with ::."),
b(2, "Missing type name", "Print on", 'enum class S { Off, On };\n// in main:\nS s = On;\nif (s == S::On) cout << "on";', 2, 'S s = S::On;', "on", "Write the type name in front of the value."),
b(2, "Wrong case", "Print stop", 'enum class L { Red, Green };\n// in main:\nL l = L::Green;\nif (l == L::Red) cout << "stop";', 2, 'L l = L::Red;', "stop", "Only Red matches the test."),
s(2, "Pick a size", "Print 2", 'int choice = 2;\nint size = choice;\ncout << size;', "2", "The first value feeds the second."),
]);
add("u4l9", "Catching errors", [
o(2, 'try {\n    cout << "a";\n    throw 1;\n} catch (int) {\n    cout << "b";\n}\ncout << "c";', ["abc", "ab", "ac", "An error"], "throw jumps to catch, then the program carries on."),
o(2, 'try {\n    cout << stoi("x");\n    cout << "ok";\n} catch (const exception&) {\n    cout << "no";\n}', ["no", "ok", "xok", "okno"], "stoi throws, so the rest of the try is skipped."),
o(3, 'try {\n    cout << stoi("5");\n} catch (const exception&) {\n    cout << "no";\n}', ["5", "no", "5no", "An error"], "Nothing is thrown, so catch never runs."),
k(1, '____ {\n    throw 1;\n} catch (int) {\n    cout << "caught";\n}', "try", "caught", "try marks the code that might throw."),
k(2, 'try {\n    throw runtime_error("boom");\n} catch (const exception& e) {\n    cout << e.____;\n}', "what()", "boom", "what() gives the message."),
b(2, "Wrong catch", "Print oops", 'try {\n    throw runtime_error("x");\n} catch (int) {\n    cout << "oops";\n}', 2, '} catch (const exception&) {', "oops", "The catch type must match what was thrown."),
b(3, "Not inside try", "Print bad 0", 'int n = 0;\nn = stoi("z");\ncout << n;', 1, 'try { n = stoi("z"); } catch (const exception&) { cout << "bad "; }', "bad 0", "Only code inside try is protected."),
s(2, "Safe convert", "Print 7", 'string t = "7";\nint n = stoi(t);\ncout << n;', "7", "The text must exist before converting it."),
]);
add("u4l10", "Throwing errors", [
o(2, 'void check(int n) { if (n < 0) throw invalid_argument("neg"); cout << "ok"; }\n// in main:\ntry { check(-1); } catch (const invalid_argument& e) { cout << e.what(); }', ["neg", "ok", "okneg", "-1"], "The throw leaves the function before ok."),
o(2, 'void check(int n) { if (n < 0) throw invalid_argument("neg"); cout << "ok"; }\n// in main:\ncheck(3);', ["ok", "neg", "3", "An error"], "3 is fine, so nothing is thrown."),
o(3, 'void f() { throw runtime_error("r"); }\n// in main:\nf();\ncout << "after";', ["An error", "after", "r", "rafter"], "Nothing catches it, so the program stops."),
k(2, 'try {\n    ____ runtime_error("no");\n} catch (const exception& e) {\n    cout << e.what();\n}', "throw", "no", "throw raises the error."),
k(3, 'try {\n    throw ____("low");\n} catch (const logic_error& e) {\n    cout << e.what();\n}', ["invalid_argument", "logic_error", "out_of_range"], "low", "These are all kinds of logic_error, so the catch matches."),
b(2, "Lets zero through", "Print stop", 'int d = 0;\ntry {\n    if (d < 0) throw invalid_argument("stop");\n    cout << "go";\n} catch (const exception& e) { cout << e.what(); }', 2, '    if (d <= 0) throw invalid_argument("stop");', "stop", "Zero must be rejected too."),
b(3, "Lost message", "Print empty", 'try {\n    throw runtime_error("empty");\n} catch (const exception& e) {\n    cout << "e.what()";\n}', 3, '    cout << e.what();', "empty", "In quotes it is only text."),
s(2, "Guard first", "Print 5", 'int people = 2;\nint each = 10 / people;\ncout << each;', "5", "Each value must be made before it's used."),
]);
})();
