/* Exercises for the C# path (see cs-1.js). */
(function () {
"use strict";
const { o, k, b, s, cs: add } = window.TropPractice;
const DOG = '\n\nclass Dog\n{\n    public string Name = "Rex";\n    public int Age = 2;\n}';
add("u3l1", "Classes", [
o(1, 'var d = new Dog();\nConsole.WriteLine(d.Name);' + DOG, ["Rex", "Dog", "Name", "An error"], "The field holds its starting value."),
o(2, 'var a = new Dog();\nvar b = a;\nb.Age = 9;\nConsole.WriteLine(a.Age);' + DOG, ["9", "2", "0", "An error"], "a and b are the same object."),
o(3, 'var a = new Dog();\nvar b = new Dog();\nb.Age = 9;\nConsole.WriteLine(a.Age);' + DOG, ["2", "9", "11", "An error"], "Each new makes a separate object."),
k(1, 'var d = ____ Dog();\nConsole.WriteLine(d.Age);' + DOG, "new", "2", "new creates an object."),
k(2, 'var d = new Dog();\nConsole.WriteLine(d____Name);' + DOG, ".", "Rex", "A dot reaches inside an object."),
b(1, "Which field", "Print 2", 'var d = new Dog();\nConsole.WriteLine(d.age);' + DOG, 1, 'Console.WriteLine(d.Age);', "2", "Names are case-sensitive."),
b(3, "Make it first", "Print Rex", 'Dog d = null!;\nConsole.WriteLine(d.Name);' + DOG, 0, 'Dog d = new Dog();', "Rex", "null has no fields to read."),
s(2, "Rename", "Print Bo!", 'var d = new Dog();\nd.Name = "Bo";\nstring n = d.Name + "!";\nConsole.WriteLine(n);\nclass Dog { public string Name = ""; }', "Bo!", "Name the dog before using the name, and keep the class last."),
]);
const PT = '\n\nclass P\n{\n    public int X;\n    public P(int x) { X = x; }\n}';
add("u3l2", "Constructors", [
o(1, 'var p = new P(4);\nConsole.WriteLine(p.X);' + PT, ["4", "0", "x", "An error"], "The constructor copies 4 into X."),
o(2, 'var p = new P();\nConsole.WriteLine(p.X);' + PT, ["An error", "0", "4", "null"], "This class needs a number to be made."),
o(3, 'var p = new P(2 + 3);\nConsole.WriteLine(p.X * 2);' + PT, ["10", "5", "7", "23"], "5 goes in, and 5 * 2 is printed."),
k(1, 'var p = new P(7);\nConsole.WriteLine(p.X);\n\nclass P\n{\n    public int X;\n    public ____(int x) { X = x; }\n}', "P", "7", "A constructor has the class's name."),
k(2, 'var p = new P(____);\nConsole.WriteLine(p.X);' + PT, "8", "8", "The value you pass in is stored."),
b(1, "No return type", "Print 1", 'var p = new P(1);\nConsole.WriteLine(p.X);\nclass P\n{\n    public int X;\n    public void P(int x) { X = x; }\n}', 5, '    public P(int x) { X = x; }', "1", "A constructor has no return type, not even void."),
b(3, "Shadowed name", "Print 3", 'var p = new P(3);\nConsole.WriteLine(p.x);\nclass P\n{\n    public int x;\n    public P(int x) { x = x; }\n}', 5, '    public P(int x) { this.x = x; }', "3", "this.x is the field; plain x is the input."),
s(2, "Two points", "Print 9", 'var a = new P(4);\nvar b = new P(a.X + 5);\nConsole.WriteLine(b.X);\nclass P { public int X; public P(int x) { X = x; } }', "9", "b needs a to exist first."),
]);
const SQ = '\n\nclass Sq\n{\n    int side;\n    public Sq(int s) { side = s; }\n    public int Area() => side * side;\n    public void Grow() { side++; }\n}';
add("u3l3", "Methods on objects", [
o(1, 'var q = new Sq(3);\nConsole.WriteLine(q.Area());' + SQ, ["9", "6", "3", "An error"], "Area is side times side: 3 times 3."),
o(2, 'var q = new Sq(3);\nq.Grow();\nConsole.WriteLine(q.Area());' + SQ, ["16", "9", "10", "4"], "The side grows to 4 first."),
o(3, 'var q = new Sq(3);\nConsole.WriteLine(q.side);' + SQ, ["An error", "3", "0", "9"], "side is private, so outside code can't read it."),
k(1, 'var q = new Sq(2);\nConsole.WriteLine(q.____());' + SQ, "Area", "4", "Call a method with a dot and brackets."),
k(2, 'var q = new Sq(1);\nq.____();\nConsole.WriteLine(q.Area());' + SQ, "Grow", "4", "Grow changes the object's side."),
b(1, "Missing brackets", "Print 25", 'var q = new Sq(5);\nConsole.WriteLine(q.Area);' + SQ, 1, 'Console.WriteLine(q.Area());', "25", "Area is a method, so it needs ()."),
b(3, "Make it public", "Print hi", 'new G().Hi();\n\nclass G\n{\n    void Hi() { Console.WriteLine("hi"); }\n}', 4, '    public void Hi() { Console.WriteLine("hi"); }', "hi", "Members are private unless you say public."),
s(2, "Grow twice", "Print 9", 'var q = new Sq(1);\nq.Grow();\nq.Grow();\nConsole.WriteLine(q.Area());\nclass Sq { int s; public Sq(int a) { s = a; } public void Grow() { s++; } public int Area() => s * s; }', "9", "Grow before asking for the area."),
]);
const C = '\n\nclass C\n{\n    public int V { get; private set; }\n    public void Up() { V++; }\n}';
add("u3l4", "Properties", [
o(1, 'var c = new C();\nConsole.WriteLine(c.V);' + C, ["0", "1", "null", "An error"], "An int property starts at 0."),
o(2, 'var c = new C();\nc.Up();\nc.Up();\nConsole.WriteLine(c.V);' + C, ["2", "0", "1", "An error"], "Each Up adds one."),
o(3, 'var c = new C();\nc.V = 5;\nConsole.WriteLine(c.V);' + C, ["An error", "5", "0", "6"], "The setter is private."),
k(1, 'var c = new C();\nc.Up();\nConsole.WriteLine(c.V);\n\nclass C\n{\n    public int V { ____; private set; }\n    public void Up() { V++; }\n}', "get", "1", "get lets others read the property."),
k(2, 'var c = new C();\nc.V = 4;\nConsole.WriteLine(c.V);\n\nclass C\n{\n    public int V { get; ____; }\n}', "set", "4", "A public set lets others change it."),
b(1, "Locked setter", "Print 3", 'var c = new C();\nc.V = 3;\nConsole.WriteLine(c.V);\nclass C\n{\n    public int V { get; private set; }\n}', 5, '    public int V { get; set; }', "3", "private set blocks outside changes."),
b(3, "Computed value", "Print 12", 'var r = new R();\nr.W = 6;\nConsole.WriteLine(r.Double);\nclass R\n{\n    public int W { get; set; }\n    public int Double => 2;\n}', 6, '    public int Double => W * 2;', "12", "An arrow property works its value out each time."),
s(2, "Fill and read", "Print 8", 'var b = new Box();\nb.V = 4;\nb.V *= 2;\nConsole.WriteLine(b.V);\nclass Box { public int V { get; set; } }', "8", "Make the box, fill it, double it, then print."),
]);
const CAT = '\n\nclass Cat\n{\n    public string N = "Mo";\n    public override string ToString() => $"Cat {N}";\n}';
add("u3l5", "ToString", [
o(1, 'Console.WriteLine(new Cat());' + CAT, ["Cat Mo", "Cat", "Mo", "An error"], "WriteLine calls ToString for you."),
o(2, 'var c = new Cat();\nc.N = "Jo";\nConsole.WriteLine($"Hi {c}");' + CAT, ["Hi Cat Jo", "Hi Cat Mo", "Hi c", "Hi Jo"], "ToString is used inside $ strings too."),
o(3, 'Console.WriteLine(new Empty());\n\nclass Empty { }', ["Empty", "An error", "null", "{}"], "Without ToString you only get the type's name."),
k(1, 'Console.WriteLine(new A());\n\nclass A\n{\n    public ____ string ToString() => "A!";\n}', "override", "A!", "override replaces the built-in version."),
k(2, 'Console.WriteLine(new A());\n\nclass A\n{\n    public override string ____() => "ok";\n}', "ToString", "ok", "The method must be named exactly ToString."),
b(1, "Needs override", "Print box", 'Console.WriteLine(new Box());\nclass Box\n{\n    public string ToString() => "box";\n}', 3, '    public override string ToString() => "box";', "box", "Without override C# still uses the old one."),
b(3, "Return, don't print", "Print pen", 'Console.WriteLine(new Pen());\nclass Pen\n{\n    public override string ToString() => Console.WriteLine("pen");\n}', 3, '    public override string ToString() => "pen";', "pen", "ToString hands text back instead of printing it."),
s(2, "Label it", "Print Tag 7", 'var t = new Tag();\nt.N = 7;\nConsole.WriteLine(t);\nclass Tag { public int N; public override string ToString() => $"Tag {N}"; }', "Tag 7", "Set the number before printing."),
]);
const N = '\n\nclass T\n{\n    public static int Made;\n    public int Id;\n    public T() { Made++; Id = Made; }\n}';
add("u3l6", "static", [
o(1, 'new T();\nnew T();\nConsole.WriteLine(T.Made);' + N, ["2", "1", "0", "An error"], "One shared counter went up twice."),
o(2, 'var a = new T();\nvar b = new T();\nConsole.WriteLine(a.Id);' + N, ["1", "2", "0", "An error"], "a took its number when only one existed."),
o(3, 'var a = new T();\nConsole.WriteLine(a.Made);' + N, ["An error", "1", "0", "2"], "A static member is reached through the class name."),
k(1, 'new T();\nConsole.WriteLine(____.Made);' + N, "T", "1", "Use the class name for static members."),
k(2, 'M.Hi();\n\nclass M\n{\n    public ____ void Hi() => Console.WriteLine("hi");\n}', "static", "hi", "A static method needs no object."),
b(1, "No object needed", "Print 4", 'Console.WriteLine(M.Sq(2));\nclass M\n{\n    public int Sq(int n) => n * n;\n}', 3, '    public static int Sq(int n) => n * n;', "4", "Calling it on the class needs static."),
b(3, "Shared count", "Print 2", 'new T();\nnew T();\nConsole.WriteLine(T.N);\nclass T\n{\n    public static int N;\n    public T() { N = 1; }\n}', 6, '    public T() { N++; }', "2", "Add to the counter instead of resetting it."),
s(2, "Tally", "Print 15", 'S.Total = 10;\nS.Total += 5;\nint now = S.Total;\nConsole.WriteLine(now);\nclass S { public static int Total; }', "15", "Set it, add to it, then read it."),
]);
const R = '\n\nrecord P(string N, int A);';
add("u3l7", "Records", [
o(1, 'var p = new P("Al", 3);\nConsole.WriteLine(p.A);' + R, ["3", "Al", "A", "An error"], "A is the second value."),
o(2, 'Console.WriteLine(new P("Al", 3));' + R, ["P { N = Al, A = 3 }", "P", "Al 3", "P(Al, 3)"], "Records print their contents."),
o(3, 'var p = new P("Al", 3);\nvar q = p with { A = 4 };\nConsole.WriteLine($"{p.A} {q.A}");' + R, ["3 4", "4 4", "3 3", "An error"], "with makes a changed copy."),
k(1, 'Console.WriteLine(new P("Bo", 1).N);\n\n____ P(string N, int A);', ["record", "record class", "record struct"], "Bo", "record declares a small data type."),
k(2, 'var p = new P("Al", 3);\nConsole.WriteLine(p ____ new P("Al", 3));' + R, "==", "True", "Records compare by their values."),
b(1, "Read only", "Print 5", 'var p = new P("Al", 3);\np.A = 5;\nConsole.WriteLine(p.A);\nrecord P(string N, int A);', 1, 'p = p with { A = 5 };', "5", "Record values can't be changed; make a copy."),
b(3, "Missing value", "Print Al", 'var p = new P("Al");\nConsole.WriteLine(p.N);\nrecord P(string N, int A);', 0, 'var p = new P("Al", 0);', "Al", "Every value of the record must be given."),
s(2, "Copy and change", "Print 9", 'var a = new P(8);\nvar b = a with { X = a.X + 1 };\nConsole.WriteLine(b.X);\nrecord P(int X);', "9", "The record declaration comes after the statements."),
]);
const I = 'var items = new List<I> { new("a", 2), new("b", 5) };\n';
const IR = '\n\nrecord I(string N, int P);';
add("u3l8", "Lists of objects", [
o(1, I + 'Console.WriteLine(items[1].N);' + IR, ["b", "a", "5", "An error"], "Slot 1 is the second object."),
o(2, I + 'int t = 0;\nforeach (var i in items) t += i.P;\nConsole.WriteLine(t);' + IR, ["7", "2", "5", "25"], "The loop adds both prices: 2 plus 5."),
o(3, I + 'items.Add(new("c", 1));\nConsole.WriteLine(items.Count);' + IR, ["3", "2", "8", "1"], "The list now holds three objects."),
k(1, I + 'foreach (var i in items) Console.Write(i.____);' + IR, "N", "ab", "N is the name of each item."),
k(2, 'var l = new List<____>();\nl.Add(new I("z", 1));\nConsole.WriteLine(l[0].N);' + IR, "I", "z", "The type in <> says what the list holds."),
b(1, "Pick the object", "Print 5", I + 'Console.WriteLine(items.P);' + IR, 1, 'Console.WriteLine(items[1].P);', "5", "P belongs to one item, not to the list."),
b(3, "Right type", "Print 1", 'var l = new List<I>();\nl.Add("x");\nConsole.WriteLine(l.Count);\nrecord I(string N, int P);', 1, 'l.Add(new I("x", 0));', "1", "The list only accepts I objects."),
s(2, "Total price", "Print 8", 'var a = new List<int> { 2, 4 };\nint t = a[0];\nforeach (var p in a)\n    t += p;\nConsole.WriteLine(t);', "8", "t starts from the first price, then every price is added."),
]);
const E = '\n\nclass K { public int V; public K(int v) { V = v; } }\nrecord D(int V);';
add("u3l9", "Equality", [
o(1, 'Console.WriteLine(new K(1) == new K(1));' + E, ["False", "True", "1", "An error"], "Two separate class objects are not the same one."),
o(2, 'Console.WriteLine(new D(1) == new D(1));' + E, ["True", "False", "1", "An error"], "Records compare their contents."),
o(3, 'var a = new K(1);\nvar b = a;\nConsole.WriteLine(a == b);' + E, ["True", "False", "1", "An error"], "Both names point at one object."),
k(1, 'Console.WriteLine(new K(2).V ____ new K(2).V);' + E, "==", "True", "Numbers compare by value."),
k(2, 'var a = new D(3);\nConsole.WriteLine(a.____(new D(3)));' + E, "Equals", "True", "Equals follows the same rule as == for records."),
b(1, "Compare contents", "Print True", 'var a = new K(4);\nvar b = new K(4);\nConsole.WriteLine(a == b);\nclass K { public int V; public K(int v) { V = v; } }', 2, 'Console.WriteLine(a.V == b.V);', "True", "Compare the values inside, not the objects."),
b(3, "Make it a record", "Print True", 'Console.WriteLine(new T("x") == new T("x"));\nclass T { public T(string n) { } }', 1, 'record T(string N);', "True", "A record gets value equality for free."),
s(2, "Same after all", "Print True", 'var a = new D(5);\nvar b = a with { V = 4 };\nvar c = b with { V = b.V + 1 };\nConsole.WriteLine(a == c);\nrecord D(int V);', "True", "Each copy is made from the one before it."),
]);
const TM = '\n\nclass Team\n{\n    List<string> m = new();\n    public void Add(string n) => m.Add(n);\n    public int Size => m.Count;\n}';
add("u3l10", "Working together", [
o(1, 'var t = new Team();\nConsole.WriteLine(t.Size);' + TM, ["0", "1", "null", "An error"], "The list starts empty."),
o(2, 'var t = new Team();\nt.Add("a");\nt.Add("a");\nConsole.WriteLine(t.Size);' + TM, ["2", "1", "0", "An error"], "A list can hold the same name twice."),
o(3, 'var t = new Team();\nt.m.Add("a");\nConsole.WriteLine(t.Size);' + TM, ["An error", "1", "0", "a"], "The list is private to Team."),
k(1, 'var t = new Team();\nt.____("Ana");\nConsole.WriteLine(t.Size);' + TM, "Add", "1", "Ask the team to add; it looks after its list."),
k(2, 'var t = new Team();\nt.Add("x");\nConsole.WriteLine(t.____);' + TM, "Size", "1", "Size reports how many are inside."),
b(1, "Ask the team", "Print 1", 'var t = new Team();\nt.Add("Bo");\nConsole.WriteLine(t.Count);' + TM, 2, 'Console.WriteLine(t.Size);', "1", "Team offers Size, not Count."),
b(3, "Make the list", "Print 1", 'var b = new Bag();\nb.Add(3);\nConsole.WriteLine(b.N);\nclass Bag\n{\n    List<int> l = null!;\n    public void Add(int x) => l.Add(x);\n    public int N => l.Count;\n}', 5, '    List<int> l = new();', "1", "The list must be created before use."),
s(2, "Two teams", "Print 2 1", 'var a = new List<string>();\na.Add("x");\nvar b = new List<string>(a);\nb.Add("y");\nConsole.WriteLine($"{b.Count} {a.Count}");', "2 1", "b copies what a holds at that moment, then grows on its own."),
]);
})();
