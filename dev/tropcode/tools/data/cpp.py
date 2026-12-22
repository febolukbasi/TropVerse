# C++ content. Snippets without "int main" run inside main() with <bits/stdc++.h> and using namespace std. Verified with g++ -std=c++17.

ORACLE = [
dict(lvl=1, topic="Numbers", code='cout << 7 / 2;', opts=["3.5", "3", "4", "3.0"], ans=1,
     why="Both operands are int, so the result is an int and the fraction is discarded."),
dict(lvl=1, topic="Numbers", code='cout << 5 / 2.0;', opts=["2", "2.5", "2.50", "3"], ans=1,
     why="2.0 is a double, so the division is done in floating point."),
dict(lvl=1, topic="Numbers", code='cout << 7 % 3;', opts=["1", "2", "0", "2.33"], ans=0,
     why="% gives the remainder of integer division: 7 = 2 * 3 + 1."),
dict(lvl=1, topic="Variables", code='int x = 5;\nx *= 2;\ncout << x;', opts=["5", "10", "7", "52"], ans=1,
     why="x *= 2 means x = x * 2."),
dict(lvl=1, topic="Strings", code='string s = "code";\ncout << s.size();', opts=["3", "4", "5", "An error"], ans=1,
     why="size() (or length()) returns the number of characters."),
dict(lvl=1, topic="Booleans", code='cout << (3 > 2);', opts=["true", "1", "True", "0"], ans=1,
     why="cout prints bool as 1 or 0 unless you enable cout << boolalpha."),
dict(lvl=1, topic="Loops", code='for (int i = 0; i < 3; i++) cout << i;', opts=["123", "012", "0123", "3"], ans=1,
     why="The loop runs for i = 0, 1, 2 and stops when i < 3 is false."),
dict(lvl=2, topic="References", code='int a = 5;\nint& r = a;\nr = 9;\ncout << a;', opts=["5", "9", "An error", "0"], ans=1,
     why="A reference is another name for the same variable, so writing r writes a."),
dict(lvl=2, topic="Arrays", code='int arr[] = {1, 2, 3};\ncout << sizeof(arr) / sizeof(arr[0]);', opts=["12", "3", "4", "1"], ans=1,
     why="sizeof(arr) is the size of the whole array in bytes; dividing by one element's size gives the count. (std::size(arr) does this for you.)"),
dict(lvl=2, topic="Chars", code="cout << 'A' + 1;", opts=["B", "66", "A1", "An error"], ans=1,
     why="Arithmetic promotes the char to int, so cout prints the number 66 rather than a character."),
dict(lvl=2, topic="Chars", code="char c = 'A' + 1;\ncout << c;", opts=["B", "66", "A1", "An error"], ans=0,
     why="Storing the result back in a char makes cout print it as a character."),
dict(lvl=2, topic="Vectors", code='vector<int> v = {3, 1, 2};\nsort(v.begin(), v.end());\ncout << v[0] << v[2];', opts=["32", "13", "12", "31"], ans=1,
     why="sort orders the vector ascending: 1, 2, 3. v[0] is 1 and v[2] is 3."),
dict(lvl=2, topic="Numbers", code='double d = 7 / 2;\ncout << d;', opts=["3.5", "3", "4", "3.0"], ans=1,
     why="7 / 2 is integer division (3) before it's converted to double. Write 7.0 / 2 to get 3.5."),
dict(lvl=2, topic="Strings", code="string s = \"hi\";\ns += '!';\ncout << s;", opts=["hi", "hi!", "hi33", "An error"], ans=1,
     why="std::string supports += with characters and strings."),
dict(lvl=3, topic="Pointers", code='int x = 10;\nint* p = &x;\n*p += 5;\ncout << x;', opts=["10", "15", "An address", "An error"], ans=1,
     why="p holds x's address; *p accesses x itself."),
dict(lvl=3, topic="Functions", code='#include <iostream>\nusing namespace std;\nvoid addOne(int n) { n++; }\nvoid addOneRef(int& n) { n++; }\nint main() {\n    int a = 1, b = 1;\n    addOne(a);\n    addOneRef(b);\n    cout << a << " " << b;\n}', opts=["2 2", "1 2", "1 1", "2 1"], ans=1,
     why="Parameters are copies by default. Only the reference parameter changes the caller's variable."),
dict(lvl=3, topic="Unsigned", code='unsigned int u = 0;\nu--;\ncout << (u > 0);', opts=["0", "1", "An error", "-1"], ans=1,
     why="Unsigned integers wrap around: 0 - 1 becomes the largest unsigned value, which is greater than 0."),
dict(lvl=3, topic="Polymorphism", code='#include <iostream>\n#include <string>\nusing namespace std;\nstruct A { string name() { return "A"; } };\nstruct B : A { string name() { return "B"; } };\nint main() {\n    B b;\n    A& ref = b;\n    cout << ref.name();\n}', opts=["B", "A", "An error", "AB"], ans=1,
     why="Without virtual, the call is decided by the reference's static type (A). Unlike Java, C++ methods aren't virtual by default."),
dict(lvl=3, topic="Polymorphism", code='#include <iostream>\n#include <string>\nusing namespace std;\nstruct A { virtual string name() { return "A"; } };\nstruct B : A { string name() override { return "B"; } };\nint main() {\n    B b;\n    A& ref = b;\n    cout << ref.name();\n}', opts=["A", "B", "An error", "AB"], ans=1,
     why="With virtual, the call is dispatched on the object's real type at runtime, so B's version runs."),
dict(lvl=3, topic="Lambdas", code='int k = 3;\nauto f = [k]() { return k * 2; };\nk = 10;\ncout << f();', opts=["20", "6", "3", "An error"], ans=1,
     why="[k] captures a copy of k when the lambda is created. Capture by reference with [&k] to see later changes."),
dict(lvl=3, topic="Maps", code='map<string, int> m;\nm["a"]++;\nm["a"]++;\ncout << m["a"] << m.size();', opts=["21", "22", "11", "An error"], ans=0,
     why="operator[] creates a missing key with value 0, so two increments give 2, and there's 1 key."),
]

BUGS = [
dict(lvl=1, title="Missing semicolon", goal="Should print 5.", lines=["int x = 5", "cout << x;"], bug=0, fix="int x = 5;", why="Statements must end with a semicolon.", expect="5"),
dict(lvl=1, title="Assignment in if", goal='Should print "not five".', lines=["int n = 3;", "if (n = 5) {", '    cout << "five";', "} else {", '    cout << "not five";', "}"],
     bug=1, fix="if (n == 5) {", why="= assigns 5 to n (which is truthy). == compares. Compilers warn about this; read your warnings!", expect="not five"),
dict(lvl=1, title="Average", goal="Should print 3.5.", lines=["int total = 7, count = 2;", "double avg = total / count;", "cout << avg;"],
     bug=1, fix="double avg = (double)total / count;", why="Integer division happens first. Convert one operand to double before dividing.", expect="3.5"),
dict(lvl=1, title="Quotes", goal="Should print Hi.", lines=["string greeting = 'Hi';", "cout << greeting;"],
     bug=0, fix='string greeting = "Hi";', why="Single quotes are for one char. Text needs double quotes.", expect="Hi"),
dict(lvl=2, title="Off by one", goal="Should print 6.", lines=["vector<int> v = {1, 2, 3};", "int sum = 0;", "for (size_t i = 0; i <= v.size(); i++) sum += v.at(i);", "cout << sum;"],
     bug=2, fix="for (size_t i = 0; i < v.size(); i++) sum += v.at(i);", why="The last index is size() - 1. at() throws out_of_range; plain [] would silently read garbage.", expect="6"),
dict(lvl=2, title="Pass by value", goal="reset should set score to 0.", lines=["#include <iostream>", "using namespace std;", "void reset(int n) { n = 0; }", "int main() {", "    int score = 10;", "    reset(score);", "    cout << score;", "}"],
     bug=2, fix="void reset(int& n) { n = 0; }", why="The function changes its own copy. Take a reference (int&) to modify the caller's variable.", expect="0"),
dict(lvl=3, title="Missing virtual", goal="Should print Woof.", lines=["#include <iostream>", "#include <string>", "using namespace std;", 'struct Animal { string sound() { return "..."; } };', 'struct Dog : Animal { string sound() { return "Woof"; } };', "int main() {", "    Dog d;", "    Animal& a = d;", "    cout << a.sound();", "}"],
     bug=3, fix='struct Animal { virtual string sound() { return "..."; } };', why="Only virtual functions are chosen by the object's real type. Without it, Animal& calls Animal::sound.", expect="Woof"),
dict(lvl=3, title="accumulate's type", goal="Should print 2.", lines=["vector<double> v = {0.5, 0.5, 1.0};", "double total = accumulate(v.begin(), v.end(), 0);", "cout << total;"],
     bug=1, fix="double total = accumulate(v.begin(), v.end(), 0.0);", why="accumulate uses the type of the initial value. 0 is an int, so each step truncates. Start with 0.0.", expect="2"),
dict(lvl=3, title="Copy in range-for", goal="Should print 12.", lines=["vector<int> v = {1, 2, 3};", "for (int x : v) x *= 2;", "cout << v[0] + v[1] + v[2];"],
     bug=1, fix="for (int& x : v) x *= 2;", why="int x is a copy of each element. Use int& to modify the elements in place.", expect="12"),
]

BLANKS = [
dict(lvl=1, prompt="Print to the console.", code='____ << "Hello";', accept=["cout"], why="cout is the standard output stream (std::cout).", expect="Hello"),
dict(lvl=1, prompt="Send the value to the stream.", code="int age = 20;\ncout << age ____ endl;", accept=["<<"], why="<< inserts values into an output stream and can be chained.", expect="20"),
dict(lvl=1, prompt="Declare a text variable.", code='____ name = "Ada";\ncout << name;', accept=["string", "auto"], why="std::string holds text. auto would also work (as a const char*).", expect="Ada"),
dict(lvl=1, prompt="Complete the loop condition.", code="for (int i = 0; i ____ 3; i++) {\n    cout << i;\n}", accept=["<", "!="], why="The loop continues while the condition is true: i < 3.", expect="012"),
dict(lvl=2, prompt="Add an element to the vector.", code="vector<int> v;\nv.____(4);\ncout << v.size();", accept=["push_back", "emplace_back"], why="push_back appends an element to the end.", expect="1"),
dict(lvl=2, prompt="Make r an alias of a.", code="int a = 7;\nint____ r = a;\nr = 1;\ncout << a;", accept=["&"], why="int& declares a reference: another name for a.", expect="1"),
dict(lvl=2, prompt="Get the length.", code='string s = "hello";\ncout << s.____();', accept=["size", "length"], why="size() and length() are the same for std::string.", expect="5"),
dict(lvl=2, prompt="Sort the vector.", code="vector<int> v = {3, 1, 2};\n____(v.begin(), v.end());\ncout << v[0];", accept=["sort"], why="std::sort takes a range defined by two iterators.", expect="1"),
dict(lvl=3, prompt="Take x's address.", code="int x = 4;\nint* p = ____x;\ncout << *p;", accept=["&"], why="&x is the address of x; *p dereferences it.", expect="4"),
dict(lvl=3, prompt="Finish the lambda.", code="auto add = [](int a, int b) { ____ a + b; };\ncout << add(2, 3);", accept=["return"], why="A lambda body with braces needs return.", expect="5"),
dict(lvl=3, prompt="Allow overriding.", code="struct Shape { ____ double area() { return 0; } };\nstruct Sq : Shape { double area() override { return 4; } };\nint main() { Sq s; Shape& r = s; cout << r.area(); }", accept=["virtual"], why="override only compiles if the base function is virtual.", expect="4"),
dict(lvl=3, prompt="Check if the key exists.", code='map<string, int> m;\nm["a"] = 1;\ncout << m.____("a");', accept=["count", "at"], why="count returns 1 if the key is present (and doesn't insert like [] does).", expect="1"),
]

ORDER = [
dict(lvl=1, title="Square it", goal="Print 9", lines=["int a = 3;", "int b = a * a;", "cout << b;"], expect="9"),
dict(lvl=1, title="Liftoff", goal="Print 3 2 1 Liftoff!", lines=["for (int i = 3; i >= 1; i--) {", '    cout << i << " ";', "}", 'cout << "Liftoff!";'], expect="3 2 1 Liftoff!"),
dict(lvl=2, title="Smallest and largest", goal="Print 2 8", lines=["vector<int> v = {5, 2, 8};", "sort(v.begin(), v.end());", 'cout << v.front() << " " << v.back();'], expect="2 8"),
dict(lvl=2, title="Reverse", goal="Print desserts", lines=['string s = "stressed";', "reverse(s.begin(), s.end());", "cout << s;"], expect="desserts"),
dict(lvl=3, title="Through a pointer", goal="Print 20", lines=["int x = 10;", "int* p = &x;", "*p = 20;", "cout << x;"], expect="20"),
]

LIGHTNING = [
("7 / 2", "3"), ("7 / 2.0", "3.5"), ("-7 / 2", "-4"), ("-7 % 3", "-1"), ("'a' + 1", "98"), ("char('a' + 1)", "b"), ("sizeof(char)", "8"),
("10 == 10.0", "true"), ("3 > 2 && 2 > 1", "true"), ("5 & 3", "3"), ("5 | 3", "7"), ("1 << 5", "32"), ('string("ab") + "c"', "abc"),
('string("abc").size()', "4"), ("max(4, 9)", "9"), ("abs(-5)", "5"), ("(int)3.99", "4"), ("10 % 4", "3"), ("5 / 2 * 2", "5"),
("sqrt(25.0)", "5"), ("pow(2, 3)", "8"), ('string("hi") == "hi"', "true"), ("'Z' < 'a'", "true"), ("!0", "true"), ("7 ^ 2", "49"),
("string(\"hello\").find('z') == string::npos", "true"), ("3 / 2 + 0.5", "2"), ("int('0')", "0"), ('to_string(42) + "!"', "42!"),
]

TERMS = [
("Pointer", "A variable that stores a memory address"), ("Reference", "An alias for an existing variable (int&)"),
("Header file", "A .h/.hpp file with declarations to #include"), ("Compiler", "Turns source code into machine code"),
("STL", "The standard library's containers and algorithms"), ("Vector", "A dynamic array that grows automatically"),
("Iterator", "An object that points into a container"), ("virtual", "Lets a call use the object's real type at runtime"),
("Constructor", "Runs when an object is created"), ("Destructor", "Runs when an object is destroyed (~Name)"),
("RAII", "Tie resource lifetime to an object's lifetime"), ("Template", "Code that works for any type: template<typename T>"),
("nullptr", "The null pointer literal"), ("Undefined behaviour", "Code whose result the standard doesn't define"),
]

LESSONS = [
dict(title="Program structure and compiling", body=[
 "A C++ program starts in int main(). #include pulls in libraries like <iostream> for input and output. The standard library lives in the std namespace, so you write std::cout or add using namespace std; in small programs.",
 "C++ is compiled ahead of time: g++ -std=c++17 main.cpp -o main produces a native executable. Compiler warnings (-Wall) catch many bugs early.",
 "In TropCode, short snippets are shown as if they were inside main() with the standard headers included."],
 code='#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, TropCode!" << endl;\n    return 0;\n}',
 points=["Execution starts at main()", "#include brings in libraries", "Compile with g++ -std=c++17 -Wall", "endl ends the line and flushes"]),
dict(title="Types and arithmetic", body=[
 "Built-in types include int, long long, double, char and bool. Integer division truncates, and signed overflow is undefined behaviour, so pick types that fit your values.",
 "Use auto to let the compiler deduce a type from its initialiser. Casting with static_cast<double>(x) is clearer and safer than C-style (double)x."],
 code='int a = 7, b = 2;\ncout << a / b << "\\n";                       // 3\ncout << static_cast<double>(a) / b << "\\n";   // 3.5\nauto big = 3000000000LL;                       // long long\nchar c = \'A\' + 2;                             // \'C\'\nbool ok = (a > b);',
 points=["int / int truncates", "static_cast for conversions", "auto deduces the type", "cout prints bool as 1/0 by default"]),
dict(title="Strings and vectors", body=[
 "std::string is a safe, growable text type with size(), substr(), find() and +. std::vector<T> is the go-to growable array.",
 "Index with [] (fast, no checks) or at() (throws on bad index). Algorithms in <algorithm> such as sort, reverse and find work on any range given by begin() and end()."],
 code='vector<int> v = {5, 2, 8};\nv.push_back(1);\nsort(v.begin(), v.end());\nfor (int x : v) cout << x << " ";   // 1 2 5 8\n\nstring s = "tropical";\ncout << s.substr(0, 4) << s.size();  // trop8',
 points=["vector grows with push_back", "[] is unchecked, at() is checked", "Algorithms take iterator ranges", "Range-for: for (auto& x : v)"]),
dict(title="References and pointers", body=[
 "A reference (int& r = x) is another name for an existing variable. Pass large objects by const reference to avoid copies, and by reference when the function must change them.",
 "A pointer (int* p = &x) stores an address. *p reads or writes the value it points to. Pointers can be null (nullptr) and reassigned; references can't.",
 "Prefer smart pointers like std::unique_ptr over raw new/delete so memory is freed automatically."],
 code='void triple(int& n) { n *= 3; }\n\nint main() {\n    int x = 2;\n    triple(x);          // x is 6\n    int* p = &x;\n    *p = 10;            // x is 10\n    auto box = make_unique<int>(42);\n    cout << *box;\n}',
 points=["Pass by value copies", "int& to modify the caller's variable", "const T& for big read-only arguments", "unique_ptr frees memory for you"]),
dict(title="Functions, lambdas and the STL", body=[
 "Functions must be declared before use. Overloading lets several functions share a name with different parameters.",
 "Lambdas ([capture](params) { body }) are small inline functions, perfect for sort comparators and algorithms. The capture list decides whether outside variables are copied ([x]) or referenced ([&x])."],
 code='vector<string> words = {"kiwi", "fig", "banana"};\nsort(words.begin(), words.end(),\n     [](const string& a, const string& b) { return a.size() < b.size(); });\nint threshold = 3;\nauto longer = count_if(words.begin(), words.end(),\n     [threshold](const string& w) { return w.size() > threshold; });',
 points=["Declare before use", "Lambdas capture by copy or reference", "map, set, unordered_map in the STL", "Prefer algorithms over hand-written loops"]),
dict(title="Classes and polymorphism", body=[
 "struct and class are almost identical; members of a class are private by default. Constructors initialise members, ideally with an initialiser list.",
 "Functions are not virtual by default. Mark base-class methods virtual and use override in derived classes so calls through a base reference or pointer pick the right version. Give polymorphic base classes a virtual destructor."],
 code='class Shape {\npublic:\n    virtual ~Shape() = default;\n    virtual double area() const = 0;   // pure virtual\n};\nclass Square : public Shape {\n    double side;\npublic:\n    Square(double s) : side(s) {}\n    double area() const override { return side * side; }\n};',
 points=["class members default to private", "virtual + override for polymorphism", "= 0 makes an abstract method", "Virtual destructor in base classes"]),
]

DATA = dict(oracle=ORACLE, bugs=BUGS, blanks=BLANKS, order=ORDER, lightning=LIGHTNING, terms=TERMS, lessons=LESSONS)
