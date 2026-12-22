/* Exercises for the Java path (see java-1.js). */
(function () {
"use strict";
const { o, k, b, s, java: add } = window.TropPractice;


const CAT = 'class Cat {\n    String name = "Tom";\n    int lives = 9;\n}\n// in main:\n';
add("u3l1", "Classes", [
o(1, CAT + 'Cat c = new Cat();\nSystem.out.println(c.name);', ["Tom", "name", "9", "An error"], "The dot reads the object's field."),
o(2, CAT + 'Cat a = new Cat();\nCat z = new Cat();\na.lives = 1;\nSystem.out.println(z.lives);', ["9", "1", "0", "An error"], "Each object has its own fields."),
o(3, CAT + 'Cat a = new Cat();\nCat z = a;\nz.lives = 2;\nSystem.out.println(a.lives);', ["2", "9", "0", "An error"], "Both names point to one object."),
k(1, CAT + 'Cat c = ____ Cat();\nSystem.out.println(c.lives);', "new", "9", "new builds an object from the class."),
k(2, '____ Pen {\n    String ink = "blue";\n}\n// in main:\nSystem.out.println(new Pen().ink);', "class", "blue", "class declares a new type."),
b(1, "Reach the field", "Print Tom", CAT + 'Cat c = new Cat();\nSystem.out.println(Cat.name);', 6, 'System.out.println(c.name);', "Tom", "name belongs to an object, not the class."),
b(3, "Nothing there", "Print 9", CAT + 'Cat c = null;\nSystem.out.println(c.lives);', 5, 'Cat c = new Cat();', "9", "null means no object yet."),
s(2, "Rename", "Print Max", 'class Cat { String name = "Tom"; }\nCat c = new Cat();\nc.name = "Max";\nSystem.out.println(c.name);', "Max", "Declare the class and object before changing and reading it."),
]);
add("u3l2", "Constructors", [
o(1, 'class A {\n    int v;\n    A(int v) {\n        this.v = v;\n    }\n}\n// in main:\nSystem.out.println(new A(5).v);', ["5", "0", "v", "An error"], "The constructor stores the value."),
o(2, 'class A {\n    int v;\n    A(int v) {\n        v = v;\n    }\n}\n// in main:\nSystem.out.println(new A(5).v);', ["0", "5", "v", "An error"], "Without this, the parameter is assigned to itself."),
o(3, 'class A {\n    A() {\n        System.out.println("made");\n    }\n}\n// in main:\nnew A();\nnew A();', ["made\nmade", "made", "A\nA", "An error"], "The constructor runs for every new object."),
k(1, 'class Box {\n    int n;\n    Box(int n) {\n        ____.n = n;\n    }\n}\n// in main:\nSystem.out.println(new Box(3).n);', "this", "3", "this means the object being built."),
k(2, 'class Cup {\n    String s;\n    ____(String s) {\n        this.s = s;\n    }\n}\n// in main:\nSystem.out.println(new Cup("tea").s);', "Cup", "tea", "A constructor has the class's name."),
b(1, "Return type", "Print 4", 'class P {\n    int a;\n    void P(int a) {\n        this.a = a;\n    }\n}\n// in main:\nSystem.out.println(new P(4).a);', 2, '    P(int a) {', "4", "With void it is a method, not a constructor."),
b(3, "Missing input", "Print Bo", 'class Kid {\n    String n;\n    Kid(String n) {\n        this.n = n;\n    }\n}\n// in main:\nSystem.out.println(new Kid().n);', 7, 'System.out.println(new Kid("Bo").n);', "Bo", "Once you write a constructor, you must pass its inputs."),
s(2, "Build then grow", "Print 11", 'class C { int n; C(int n) { this.n = n; } }\nC c = new C(10);\nc.n++;\nSystem.out.println(c.n);', "11", "Construct, change, then print."),
]);
const SQ = 'class Sq {\n    int s = 3;\n    int area() {\n        return s * s;\n    }\n    void grow() {\n        s++;\n    }\n}\n// in main:\n';
add("u3l3", "Instance methods", [
o(1, SQ + 'System.out.println(new Sq().area());', ["9", "3", "6", "An error"], "area uses this object's own s."),
o(2, SQ + 'Sq q = new Sq();\nq.grow();\nSystem.out.println(q.area());', ["16", "9", "4", "An error"], "grow changes s before area reads it."),
o(3, SQ + 'Sq a = new Sq();\nSq z = new Sq();\na.grow();\nSystem.out.println(a.s + z.s);', ["7", "8", "6", "43"], "Only a grew: 4 + 3."),
k(1, SQ + 'Sq q = new Sq();\nSystem.out.println(q.____());', "area", "9", "Call a method through its object."),
k(2, SQ + 'Sq q = new Sq();\nq.____();\nSystem.out.println(q.s);', "grow", "4", "grow adds one to s."),
b(1, "Call on an object", "Print 9", SQ + 'System.out.println(Sq.area());', 10, 'System.out.println(new Sq().area());', "9", "A non-static method needs an object."),
b(3, "Forgot to keep it", "Print 10", 'class W {\n    int n = 5;\n    void twice() {\n        int n = this.n * 2;\n    }\n}\n// in main:\nW w = new W();\nw.twice();\nSystem.out.println(w.n);', 3, '        n = n * 2;', "10", "Declaring a new n hides the field."),
s(2, "Grow then square", "Print 25", 'class Sq { int s = 4; int area() { return s * s; } }\nSq q = new Sq();\nq.s++;\nSystem.out.println(q.area());', "25", "Change the field before reading the area."),
]);
const J = 'class Jar {\n    private int n;\n    void add(int x) {\n        if (x > 0) n += x;\n    }\n    int get() {\n        return n;\n    }\n}\n// in main:\n';
add("u3l4", "Private fields", [
o(1, J + 'Jar j = new Jar();\nj.add(4);\nSystem.out.println(j.get());', ["4", "0", "n", "An error"], "add changes the field and get reads it."),
o(2, J + 'Jar j = new Jar();\nj.add(3);\nj.add(-2);\nSystem.out.println(j.get());', ["3", "1", "5", "An error"], "The if refuses negative amounts."),
o(3, J + 'Jar j = new Jar();\nSystem.out.println(j.get());', ["0", "null", "An error", "n"], "An int field starts at 0."),
k(1, 'class A {\n    ____ int n = 2;\n    int getN() {\n        return n;\n    }\n}\n// in main:\nSystem.out.println(new A().getN());', ["private", "public", "protected", "final"], "2", "private hides a field from other classes."),
k(2, J + 'Jar j = new Jar();\nj.add(8);\nSystem.out.println(j.____());', "get", "8", "Read private data through a method."),
b(1, "Locked out", "Print 5", 'class K {\n    private int v = 5;\n    int getV() { return v; }\n}\n// in main:\nSystem.out.println(new K().v);', 5, 'System.out.println(new K().getV());', "5", "A private field can't be read from outside its class."),
b(3, "Guard the value", "Print 10", 'class T {\n    private int t = 10;\n    void set(int x) {\n        t = x;\n    }\n    int get() { return t; }\n}\n// in main:\nT a = new T();\na.set(-5);\nSystem.out.println(a.get());', 3, '        if (x >= 0) t = x;', "10", "Check the value before storing it."),
s(2, "Fill the jar", "Print 7", 'class Jar { private int n; void add(int x) { n += x; } int get() { return n; } }\nJar j = new Jar();\nj.add(7);\nSystem.out.println(j.get());', "7", "Add before you read."),
]);
const D = 'class D {\n    String n;\n    D(String n) { this.n = n; }\n    @Override\n    public String toString() {\n        return "D:" + n;\n    }\n}\n// in main:\n';
add("u3l5", "toString", [
o(1, D + 'System.out.println(new D("Bo"));', ["D:Bo", "Bo", "D", "An error"], "println calls toString for you."),
o(2, D + 'D d = new D("x");\nString s = "" + d;\nSystem.out.println(s.length());', ["3", "1", "2", "4"], "Joining an object to text uses toString: D:x."),
o(3, D + 'List<D> l = List.of(new D("a"), new D("b"));\nSystem.out.println(l);', ["[D:a, D:b]", "[a, b]", "D:a D:b", "An error"], "A list prints each item's toString."),
k(1, 'class A {\n    @Override\n    public String ____() {\n        return "hi";\n    }\n}\n// in main:\nSystem.out.println(new A());', "toString", "hi", "The method must be named exactly toString."),
k(2, 'class A {\n    @Override\n    public ____ toString() {\n        return "ok";\n    }\n}\n// in main:\nSystem.out.println(new A());', "String", "ok", "toString gives back a String."),
b(1, "Must be public", "Print Sun", 'class S {\n    String toString() {\n        return "Sun";\n    }\n}\n// in main:\nSystem.out.println(new S());', 1, '    public String toString() {', "Sun", "It replaces a public method, so it must stay public."),
b(3, "Typo caught", "Print Map", 'class M {\n    @Override\n    public String tostring() {\n        return "Map";\n    }\n}\n// in main:\nSystem.out.println(new M());', 2, '    public String toString() {', "Map", "@Override reports that nothing is called tostring."),
s(2, "Print twice", "Print D:ZoD:Zo", 'record D(String n) { public String toString() { return "D:" + n; } }\nD d = new D("Zo");\nString a = d.toString();\nSystem.out.println(a + a);', "D:ZoD:Zo", "Each line uses the value made above it."),
]);
const T = 'class T {\n    static int made = 0;\n    int id;\n    T() {\n        made++;\n        id = made;\n    }\n}\n// in main:\n';
add("u3l6", "static", [
o(1, T + 'new T();\nnew T();\nSystem.out.println(T.made);', ["2", "0", "1", "An error"], "made is shared and counts every object."),
o(2, T + 'T a = new T();\nT z = new T();\nSystem.out.println(a.id + " " + z.id);', ["1 2", "2 2", "1 1", "0 1"], "Each keeps the number it was given."),
o(3, T + 'System.out.println(T.made);', ["0", "1", "null", "An error"], "A static field exists before any object."),
k(1, 'class C {\n    ____ int n = 6;\n}\n// in main:\nSystem.out.println(C.n);', "static", "6", "static belongs to the class itself."),
k(2, T + 'new T();\nSystem.out.println(____.made);', "T", "1", "Reach a static field with the class name."),
b(1, "Shared counter", "Print 2", 'class V {\n    int n = 0;\n    V() { n++; }\n}\n// in main:\nnew V();\nV last = new V();\nSystem.out.println(last.n);', 1, '    static int n = 0;', "2", "Without static every object starts its own count."),
b(3, "No object to use", "Print 4", 'class M {\n    int four() { return 4; }\n}\n// in main:\nSystem.out.println(M.four());', 1, '    static int four() { return 4; }', "4", "Calling through the class needs a static method."),
s(2, "Count two", "Print 2", 'class T { static int made = 0; T() { made++; } }\nnew T();\nnew T();\nSystem.out.println(T.made);', "2", "Both objects must be made before reading the counter."),
]);
const R = 'record R(String n, int q) {}\n// in main:\n';
add("u3l7", "Records", [
o(1, R + 'System.out.println(new R("pen", 2).q());', ["2", "pen", "q", "An error"], "A record gives a method for each part."),
o(2, R + 'System.out.println(new R("pen", 2));', ["R[n=pen, q=2]", "pen 2", "R(pen, 2)", "An error"], "Records print their names and values."),
o(3, R + 'System.out.println(new R("a", 1).equals(new R("a", 1)));', ["true", "false", "An error", "a1"], "Records compare by value."),
k(1, '____ P(int x) {}\n// in main:\nSystem.out.println(new P(3).x());', "record", "3", "record declares a small data type."),
k(2, R + 'R r = new R("cup", 5);\nSystem.out.println(r.____());', "n", "cup", "The method has the part's name."),
b(1, "Read a part", "Print ink", R + 'R r = new R("ink", 1);\nSystem.out.println(r.n);', 3, 'System.out.println(r.n());', "ink", "Outside the record, call n() with brackets."),
b(3, "Records don't change", "Print 3", R + 'R r = new R("a", 2);\nr.q = 3;\nSystem.out.println(r.q());', 3, 'r = new R(r.n(), 3);', "3", "Make a new record instead of changing one."),
s(2, "Total cost", "Print 12", 'record I(int price, int qty) {}\nI i = new I(4, 3);\nint total = i.price() * i.qty();\nSystem.out.println(total);', "12", "Create it, work out, then print."),
]);
const I = 'record I(String n, int p) {}\n// in main:\nList<I> l = List.of(new I("a", 3), new I("b", 9));\n';
add("u3l8", "Lists of objects", [
o(1, I + 'System.out.println(l.size());', ["2", "12", "1", "An error"], "size counts the objects."),
o(2, I + 'System.out.println(l.get(1).n());', ["b", "a", "9", "An error"], "Position 1 is the second object."),
o(3, I + 'int t = 0;\nfor (I i : l) if (i.p() > 5) t += i.p();\nSystem.out.println(t);', ["9", "12", "3", "0"], "Only the price above 5 is added."),
k(1, I + 'for (____ i : l) System.out.print(i.n());', ["I", "var"], "ab", "The loop variable has the item's type."),
k(2, I + 'System.out.println(l.____(0).p());', "get", "3", "get reads one object."),
b(1, "Add up prices", "Print 12", I + 'int t = 0;\nfor (I i : l) t += i;\nSystem.out.println(t);', 4, 'for (I i : l) t += i.p();', "12", "Add the price, not the whole object."),
b(3, "Cheapest one", "Print 3", I + 'int low = 0;\nfor (I i : l) low = Math.min(low, i.p());\nSystem.out.println(low);', 3, 'int low = l.get(0).p();', "3", "Start from a real price, not 0."),
s(2, "Grow the list", "Print 2", 'List<String> l = new ArrayList<>();\nl.add("x");\nl.add(l.get(0));\nSystem.out.println(l.size());', "2", "There must be a first item before you can copy it."),
]);
add("u3l9", "Equality", [
o(1, 'String a = new String("x");\nString c = new String("x");\nSystem.out.println(a == c);\nSystem.out.println(a.equals(c));', ["false\ntrue", "true\ntrue", "false\nfalse", "true\nfalse"], "Two objects, same letters."),
o(2, 'class P {}\n// in main:\nP a = new P();\nP c = a;\nSystem.out.println(a == c);', ["true", "false", "An error", "P"], "Both names point to one object."),
o(3, 'class P { int v = 1; }\n// in main:\nSystem.out.println(new P().equals(new P()));', ["false", "true", "An error", "1"], "Without writing equals, a class compares identity."),
k(1, 'String w = "hi";\nSystem.out.println(w.____("HI"));', "equalsIgnoreCase", "true", "This ignores capital letters."),
k(2, 'String w = null;\nSystem.out.println(Objects.____(w, "a"));', "equals", "false", "Objects.equals is safe with null."),
b(1, "Same word", "Print yes", 'String typed = new String("go");\nif (typed == "go") System.out.println("yes");', 1, 'if (typed.equals("go")) System.out.println("yes");', "yes", "Compare text with equals."),
b(3, "Big numbers", "Print true", 'Integer a = 500;\nInteger c = 500;\nSystem.out.println(a == c);', 2, 'System.out.println(a.equals(c));', "true", "Large Integer objects are separate, so == is false."),
s(2, "Check the code", "Print open", 'String code = "ab";\ncode = code + "c";\nboolean ok = code.equals("abc");\nif (ok) System.out.println("open");', "open", "Build the text before comparing it."),
]);
const G = 'class Bag {\n    private final List<String> items = new ArrayList<>();\n    void add(String s) { items.add(s); }\n    int size() { return items.size(); }\n}\n// in main:\n';
add("u3l10", "Objects together", [
o(1, G + 'Bag g = new Bag();\ng.add("a");\nSystem.out.println(g.size());', ["1", "0", "a", "An error"], "The bag passes the item to its list."),
o(2, G + 'Bag g = new Bag();\nBag h = new Bag();\ng.add("a");\nSystem.out.println(h.size());', ["0", "1", "2", "An error"], "Each bag has its own list."),
o(3, 'class Engine { String start() { return "vroom"; } }\nclass Car {\n    Engine e = new Engine();\n}\n// in main:\nSystem.out.println(new Car().e.start());', ["vroom", "start", "Engine", "An error"], "Follow the dots from object to object."),
k(1, G + 'Bag g = new Bag();\ng.____("x");\nSystem.out.println(g.size());', "add", "1", "Use the bag's own method."),
k(2, 'class Team {\n    private final List<String> m = new ____<>();\n    int count() { return m.size(); }\n}\n// in main:\nSystem.out.println(new Team().count());', ["ArrayList", "LinkedList"], "0", "A field must be given a real list."),
b(1, "Go through the bag", "Print 1", G + 'Bag g = new Bag();\ng.add("a");\nSystem.out.println(g.items.size());', 8, 'System.out.println(g.size());', "1", "items is private, so ask the bag for its size."),
b(3, "No list yet", "Print 1", 'class Box {\n    List<String> l;\n    void add(String s) { l.add(s); }\n}\n// in main:\nBox x = new Box();\nx.add("a");\nSystem.out.println(x.l.size());', 1, '    List<String> l = new ArrayList<>();', "1", "Without new the field is null."),
s(2, "Pass it on", "Print 2", 'class Bag { List<String> items = new ArrayList<>(); }\nBag g = new Bag();\nCollections.addAll(g.items, "a", "b");\nSystem.out.println(g.items.size());', "2", "Create the bag, fill it, then count."),
]);
})();
