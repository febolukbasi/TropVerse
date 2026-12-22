/* Exercises for the C# path (see cs-1.js). */
(function () {
"use strict";
const { o, k, b, s, cs: add } = window.TropPractice;
const AD = '\n\nclass A\n{\n    public string Hi() => "hi";\n}\nclass D : A\n{\n    public string Bark() => "woof";\n}';
add("u4l1", "Inheritance", [
o(1, 'Console.WriteLine(new D().Hi());' + AD, ["hi", "woof", "An error", "A"], "D gets Hi from A."),
o(2, 'A a = new D();\nConsole.WriteLine(a.Hi());' + AD, ["hi", "woof", "An error", "D"], "A D is also an A."),
o(3, 'A a = new D();\nConsole.WriteLine(a.Bark());' + AD, ["An error", "woof", "hi", "null"], "Through an A variable only A's members can be used."),
k(1, 'Console.WriteLine(new B().N);\n\nclass A { public int N = 3; }\nclass B ____ A { }', ":", "3", "A colon means builds on."),
k(2, 'Console.WriteLine(new D().____());' + AD, "Hi", "hi", "Hi is inherited from A."),
b(1, "Wrong keyword", "Print 1", 'Console.WriteLine(new B().N);\nclass A { public int N = 1; }\nclass B extends A { }', 2, 'class B : A { }', "1", "C# uses a colon to inherit."),
b(3, "Too private", "Print 2", 'new B().Show();\nclass A { int n = 2; }\nclass B : A\n{\n    public void Show() => Console.WriteLine(n);\n}', 1, 'class A { protected int n = 2; }', "2", "Children can't see private members; protected ones they can."),
s(2, "Both talents", "Print hi woof", 'var d = new D();\nvar text = d.Hi();\ntext += " " + d.Bark();\nConsole.WriteLine(text);\nclass D { public string Hi() => "hi"; public string Bark() => "woof"; }', "hi woof", "Make the object, then build the text step by step."),
]);
const V = '\n\nclass A\n{\n    public virtual string F() => "A";\n}\nclass B : A\n{\n    public override string F() => "B";\n}';
add("u4l2", "Override", [
o(1, 'A x = new B();\nConsole.WriteLine(x.F());' + V, ["B", "A", "AB", "An error"], "The object's own version runs."),
o(2, 'Console.WriteLine(new A().F());' + V, ["A", "B", "An error", "AB"], "A plain A uses its own method."),
o(3, 'Console.WriteLine(new C().F());\n\nclass A\n{\n    public virtual string F() => "A";\n}\nclass C : A\n{\n    public override string F() => base.F() + "C";\n}', ["AC", "C", "A", "CA"], "base.F() gives A, then C is added."),
k(1, 'Console.WriteLine(new B().F());\n\nclass A { public ____ string F() => "A"; }\nclass B : A { public override string F() => "B"; }', "virtual", "B", "virtual allows children to override."),
k(2, 'Console.WriteLine(new B().F());\n\nclass A { public virtual string F() => "A"; }\nclass B : A { public override string F() => ____.F() + "!"; }', "base", "A!", "base reaches the parent's version."),
b(1, "Needs virtual", "Print B", 'A x = new B();\nConsole.WriteLine(x.F());\nclass A { public string F() => "A"; }\nclass B : A { public override string F() => "B"; }', 2, 'class A { public virtual string F() => "A"; }', "B", "Only a virtual method can be overridden."),
b(3, "Say override", "Print B", 'A x = new B();\nConsole.WriteLine(x.F());\nclass A { public virtual string F() => "A"; }\nclass B : A { public new string F() => "B"; }', 3, 'class B : A { public override string F() => "B"; }', "B", "new only hides the method; override replaces it."),
s(2, "Ask each", "Print AB", 'A x = new A();\nstring r = x.F();\nr += new B().F();\nConsole.WriteLine(r);\nclass A { public virtual string F() => "A"; } class B : A { public override string F() => "B"; }', "AB", "r starts with A's answer, then B's is added."),
]);
const BS = '\n\nclass A\n{\n    public int N;\n    public A(int n) { N = n; }\n}\nclass B : A\n{\n    public B() : base(5) { }\n}';
add("u4l3", "base(...)", [
o(1, 'Console.WriteLine(new B().N);' + BS, ["5", "0", "An error", "B"], "B passes 5 up to A."),
o(2, 'new C();\n\nclass A\n{\n    public A() { Console.Write("A"); }\n}\nclass C : A\n{\n    public C() { Console.Write("C"); }\n}', ["AC", "CA", "C", "A"], "The parent's constructor runs first."),
o(3, 'Console.WriteLine(new C().N);\n\nclass A\n{\n    public int N;\n    public A(int n) { N = n; }\n}\nclass C : A { }', ["An error", "0", "5", "null"], "C must say what to pass to A's constructor."),
k(1, 'Console.WriteLine(new C().N);\n\nclass A { public int N; public A(int n) { N = n; } }\nclass C : A { public C() : ____(9) { } }', "base", "9", "base(...) calls the parent's constructor."),
k(2, 'Console.WriteLine(new C(____).N);\n\nclass A { public int N; public A(int n) { N = n; } }\nclass C : A { public C(int x) : base(x * 2) { } }', "4", "8", "4 is doubled on the way up."),
b(1, "Pass it up", "Print Bo", 'Console.WriteLine(new D("Bo").N);\nclass A { public string N; public A(string n) { N = n; } }\nclass D : A { public D(string n) { } }', 2, 'class D : A { public D(string n) : base(n) { } }', "Bo", "The parent needs its value."),
b(3, "Right value", "Print 7", 'Console.WriteLine(new C(7).N);\nclass A { public int N; public A(int n) { N = n; } }\nclass C : A { public C(int x) : base(0) { } }', 2, 'class C : A { public C(int x) : base(x) { } }', "7", "Pass the input on, not a fixed number."),
s(2, "Make a pet", "Print Rex 3", 'var d = new D("Rex");\nstring line = d.N;\nline += " " + line.Length;\nConsole.WriteLine(line);\nclass A { public string N; public A(string n) { N = n; } } class D : A { public D(string n) : base(n) { } }', "Rex 3", "Make the object, read its name, then add to it."),
]);
const AB = '\n\nabstract class Shape\n{\n    public abstract int Sides();\n    public string Info() => $"{Sides()} sides";\n}\nclass Tri : Shape\n{\n    public override int Sides() => 3;\n}';
add("u4l4", "Abstract classes", [
o(1, 'Console.WriteLine(new Tri().Sides());' + AB, ["3", "0", "An error", "Tri"], "Tri supplies the missing method."),
o(2, 'Console.WriteLine(new Tri().Info());' + AB, ["3 sides", "Sides sides", "An error", "3"], "Info calls the child's Sides."),
o(3, 'var s = new Shape();\nConsole.WriteLine(s.Info());' + AB, ["An error", "0 sides", "3 sides", "null"], "An abstract class can't be made directly."),
k(1, 'Console.WriteLine(new B().F());\n\n____ class A { public abstract int F(); }\nclass B : A { public override int F() => 1; }', "abstract", "1", "A class with an abstract method must be abstract."),
k(2, 'Console.WriteLine(new B().F());\n\nabstract class A { public abstract int F(); }\nclass B : A { public ____ int F() => 2; }', "override", "2", "A child fills the gap with override."),
b(1, "Fill the gap", "Print 4", 'Console.WriteLine(new B().F());\nabstract class A { public abstract int F(); }\nclass B : A { public int F() => 4; }', 2, 'class B : A { public override int F() => 4; }', "4", "Without override the abstract method is still missing."),
b(3, "No body", "Print 6", 'Console.WriteLine(new B().F());\nabstract class A { public abstract int F() => 0; }\nclass B : A { public override int F() => 6; }', 1, 'abstract class A { public abstract int F(); }', "6", "An abstract method has no body."),
s(2, "Count sides", "Print 7", 'var a = new Tri();\nint n = a.Sides();\nn += 4;\nConsole.WriteLine(n);\nclass Tri { public int Sides() => 3; }', "7", "Ask the shape first, then add."),
]);
const IF = '\n\ninterface ITalk { string Say(); }\nclass Cat : ITalk { public string Say() => "meow"; }';
add("u4l5", "Interfaces", [
o(1, 'ITalk t = new Cat();\nConsole.WriteLine(t.Say());' + IF, ["meow", "ITalk", "Cat", "An error"], "The variable runs the Cat's method."),
o(2, 'Console.WriteLine(new Cat() is ITalk);' + IF, ["True", "False", "An error", "meow"], "Cat keeps the ITalk promise."),
o(3, 'var t = new ITalk();\nConsole.WriteLine(t.Say());' + IF, ["An error", "meow", "null", "ITalk"], "An interface can't be made by itself."),
k(1, 'Console.WriteLine(new D().Say());\n\n____ ITalk { string Say(); }\nclass D : ITalk { public string Say() => "woof"; }', "interface", "woof", "interface declares a promise."),
k(2, 'Console.WriteLine(new D().Say());\n\ninterface ITalk { string Say(); }\nclass D ____ ITalk { public string Say() => "woof"; }', ":", "woof", "A colon lists the promises a class keeps."),
b(1, "Make it public", "Print 1", 'Console.WriteLine(new A().N());\ninterface I { int N(); }\nclass A : I { int N() => 1; }', 2, 'class A : I { public int N() => 1; }', "1", "Methods that keep a promise must be public."),
b(3, "Keep the promise", "Print 2", 'I x = new A();\nConsole.WriteLine(x.N());\ninterface I { int N(); }\nclass A : I { public int M() => 2; }', 3, 'class A : I { public int N() => 2; }', "2", "The method name must match the interface."),
s(2, "Speak twice", "Print meowmeow", 'ITalk t = new Cat();\nstring r = t.Say();\nr += r;\nConsole.WriteLine(r);\ninterface ITalk { string Say(); } class Cat : ITalk { public string Say() => "meow"; }', "meowmeow", "Get the word, then double it."),
]);
const PY = '\n\nabstract class P { public abstract int V(); }\nclass One : P { public override int V() => 1; }\nclass Two : P { public override int V() => 2; }';
const LS = 'var l = new List<P> { new Two(), new One() };\n';
add("u4l6", "Many shapes", [
o(1, LS + 'foreach (var p in l) Console.Write(p.V());' + PY, ["21", "12", "3", "An error"], "Each object runs its own version, in list order."),
o(2, LS + 'Console.WriteLine(l.Sum(p => p.V()));' + PY, ["3", "21", "2", "12"], "The One gives 1 and the Two gives 2, so the sum is 3."),
o(3, LS + 'Console.WriteLine(l[1] is Two);' + PY, ["False", "True", "An error", "1"], "Slot 1 holds a One."),
k(1, 'var l = new List<____> { new One(), new Two() };\nforeach (var p in l) Console.Write(p.V());' + PY, "P", "12", "The parent type can hold every child."),
k(2, LS + 'foreach (var p in l) Console.Write(p.____());' + PY, "V", "21", "Every P has a V method."),
b(1, "Common type", "Print 2", 'var l = new List<One>();\nl.Add(new Two());\nConsole.WriteLine(l[0].V());' + PY, 0, 'var l = new List<P>();', "2", "A list of One can't hold a Two."),
b(3, "Add them all", "Print 3", LS + 'int t = 0;\nforeach (var p in l) t = p.V();\nConsole.WriteLine(t);' + PY, 2, 'foreach (var p in l) t += p.V();', "3", "Add to the total instead of replacing it."),
s(2, "Grow the list", "Print a5", 'var l = new List<object>();\nl.Add("a");\nl.Add(5);\nConsole.WriteLine($"{l[0]}{l[1]}");', "a5", "Items keep the order they were added in."),
]);
const EN = '\n\nenum C { Red, Green, Blue }';
add("u4l7", "Enums", [
o(1, 'Console.WriteLine(C.Green);' + EN, ["Green", "1", "C.Green", "An error"], "Printing an enum shows its name."),
o(2, 'Console.WriteLine((int)C.Blue);' + EN, ["2", "3", "Blue", "1"], "The values count from 0."),
o(3, 'C c = C.Red;\nConsole.WriteLine(c == C.Red);' + EN, ["True", "False", "Red", "0"], "c holds Red."),
k(1, 'C c = C.____;\nConsole.WriteLine(c);' + EN, "Blue", "Blue", "Pick a value with a dot."),
k(2, 'Console.WriteLine(S.A);\n\n____ S { A, B }', "enum", "A", "enum declares a set of choices."),
b(1, "No such value", "Print Red", 'C c = C.Pink;\nConsole.WriteLine(c);' + EN, 0, 'C c = C.Red;', "Red", "An enum only has the values you listed."),
b(3, "Name the type", "Print Green", 'C c = Green;\nConsole.WriteLine(c);' + EN, 0, 'C c = C.Green;', "Green", "Write the enum's name before the value."),
s(2, "Next colour", "Print Blue", 'C c = C.Green;\nint n = (int)c;\nc = (C)(n + 1);\nConsole.WriteLine(c);\nenum C { Red, Green, Blue }', "Blue", "Turn it into a number, add one and turn it back."),
]);
add("u4l8", "try and catch", [
o(1, 'try\n{\n    int.Parse("x");\n    Console.WriteLine("ok");\n}\ncatch\n{\n    Console.WriteLine("bad");\n}', ["bad", "ok", "An error", "x"], "Parse fails, so the line after it is skipped."),
o(2, 'int z = 0;\ntry\n{\n    Console.WriteLine(1 / z);\n}\ncatch (DivideByZeroException)\n{\n    Console.WriteLine("zero");\n}', ["zero", "0", "1", "An error"], "Dividing an int by zero throws."),
o(3, 'try\n{\n    Console.Write("a");\n}\nfinally\n{\n    Console.Write("b");\n}', ["ab", "a", "b", "An error"], "finally always runs."),
k(1, 'try { int.Parse("?"); }\n____ (FormatException) { Console.WriteLine("caught"); }', "catch", "caught", "catch handles the exception."),
k(2, '____\n{\n    int[] a = new int[1];\n    a[2] = 1;\n}\ncatch\n{\n    Console.WriteLine("oops");\n}', "try", "oops", "try wraps the risky code."),
b(1, "Right type", "Print no", 'try\n{\n    int.Parse("q");\n}\ncatch (DivideByZeroException)\n{\n    Console.WriteLine("no");\n}', 4, 'catch (FormatException)', "no", "Catch the kind of exception that is thrown."),
b(3, "Carry on", "Print done", 'string t = "z";\nint n = int.Parse(t);\nConsole.WriteLine("done");', 1, 'int.TryParse(t, out int n);', "done", "TryParse fails quietly instead of throwing."),
s(2, "Safe divide", "Print 11", 'int d = 5;\nint r = d * 2;\ntry { r /= d - 5; }\ncatch { r += 1; }\nConsole.WriteLine(r);', "11", "Dividing by zero throws, so catch adds 1 to r."),
]);
const TH = 'void Buy(int n)\n{\n    if (n < 1) throw new ArgumentException("none");\n    Console.WriteLine(n);\n}\n\n';
add("u4l9", "throw", [
o(1, TH + 'Buy(2);', ["2", "none", "An error", "0"], "2 is fine, so it is printed."),
o(2, TH + 'try { Buy(0); }\ncatch (ArgumentException e) { Console.WriteLine(e.Message); }', ["none", "0", "An error", "ArgumentException"], "The message travels with the exception."),
o(3, TH + 'Buy(-1);', ["An error", "-1", "none", "0"], "Nobody catches it, so the program stops."),
k(1, 'try { ____ new Exception("boo"); }\ncatch (Exception e) { Console.WriteLine(e.Message); }', "throw", "boo", "throw raises the exception."),
k(2, 'try { throw new Exception("hi"); }\ncatch (Exception e) { Console.WriteLine(e.____); }', "Message", "hi", "Message holds the text."),
b(1, "Make one", "Print x", 'try { throw Exception("x"); }\ncatch (Exception e) { Console.WriteLine(e.Message); }', 0, 'try { throw new Exception("x"); }', "x", "You throw a new object."),
b(3, "Check the limit", "Print 1", 'void F(int n)\n{\n    if (n <= 1) throw new ArgumentException("low");\n    Console.WriteLine(n);\n}\nF(1);', 2, '    if (n < 1) throw new ArgumentException("low");', "1", "1 should be allowed."),
s(2, "Catch and report", "Print stop", 'string msg = "go";\ntry { throw new Exception("stop"); }\ncatch (Exception e) { msg = e.Message; }\nConsole.WriteLine(msg);', "stop", "The variable must exist before the try."),
]);
const EX = '\n\nclass Oops : Exception\n{\n    public Oops(string m) : base(m) { }\n}';
add("u4l10", "Own exceptions", [
o(1, 'try { throw new Oops("uh"); }\ncatch (Oops e) { Console.WriteLine(e.Message); }' + EX, ["uh", "Oops", "An error", "m"], "base(m) stored the message."),
o(2, 'try { throw new Oops("a"); }\ncatch (Exception) { Console.Write("caught"); }' + EX, ["caught", "a", "An error", "Oops"], "An Oops is also an Exception."),
o(3, 'try { throw new Exception("e"); }\ncatch (Oops) { Console.Write("oops"); }' + EX, ["An error", "oops", "e", "Exception"], "A plain Exception is not an Oops."),
k(1, 'try { throw new No(); }\ncatch (No) { Console.WriteLine("no"); }\n\nclass No : ____ { }', ["Exception", "ApplicationException", "SystemException"], "no", "Your type builds on Exception."),
k(2, 'try { throw new No("full"); }\ncatch (No e) { Console.WriteLine(e.Message); }\n\nclass No : Exception { public No(string m) : ____(m) { } }', "base", "full", "base passes the message up."),
b(1, "Not an exception", "Print x", 'try { throw new No(); }\ncatch (No) { Console.WriteLine("x"); }\nclass No { }', 2, 'class No : Exception { }', "x", "Only exceptions can be thrown."),
b(3, "Keep the message", "Print gone", 'try { throw new No("gone"); }\ncatch (No e) { Console.WriteLine(e.Message); }\nclass No : Exception { public No(string m) { } }', 2, 'class No : Exception { public No(string m) : base(m) { } }', "gone", "Without base(m) the message is lost."),
s(2, "Report it", "Print !full", 'string r = "";\ntry { throw new Exception("full"); }\ncatch (Exception e) { r = "!" + e.Message; }\nConsole.WriteLine(r);', "!full", "Declare, try, catch and then print."),
]);
})();
