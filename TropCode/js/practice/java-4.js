/* Exercises for the Java path (see java-1.js). */
(function () {
"use strict";
const { o, k, b, s, java: add } = window.TropPractice;
const M = "// in main:\n";


const A = 'class A {\n    String hi() { return "hi"; }\n}\nclass B extends A {\n    String bye() { return "bye"; }\n}\n' + M;
add("u4l1", "Inheritance", [
o(1, A + 'System.out.println(new B().hi());', ["hi", "bye", "A", "An error"], "B inherits hi from A."),
o(2, A + 'System.out.println(new A().bye());', ["An error", "bye", "hi", "null"], "The parent doesn't get the child's methods."),
o(3, A + 'A x = new B();\nSystem.out.println(x instanceof B);', ["true", "false", "B", "An error"], "The object is really a B."),
k(1, 'class A { int v = 4; }\nclass B ____ A {}\n' + M + 'System.out.println(new B().v);', "extends", "4", "extends makes a subclass."),
k(2, A + 'B x = new B();\nSystem.out.println(x.hi() + x.____());', "bye", "hibye", "A child has its own methods as well."),
b(1, "Make it a child", "Print 2", 'class P { int legs = 2; }\nclass Q {}\n' + M + 'System.out.println(new Q().legs);', 1, 'class Q extends P {}', "2", "Without extends, Q has no legs field."),
b(3, "Private stays home", "Print 9", 'class P { private int n = 9; }\nclass Q extends P {\n    int show() { return n; }\n}\n' + M + 'System.out.println(new Q().show());', 0, 'class P { protected int n = 9; }', "9", "protected lets subclasses use a field."),
s(2, "Use both", "Print hibye", 'class A { String hi() { return "hi"; } }\nclass B extends A { String bye() { return "bye"; } }\nB x = new B();\nSystem.out.println(x.hi() + x.bye());', "hibye", "A parent class must be declared before its child here."),
]);
const O = 'class A {\n    String say() { return "A"; }\n}\nclass B extends A {\n    @Override\n    String say() { return "B" + super.say(); }\n}\n' + M;
add("u4l2", "Overriding", [
o(1, O + 'System.out.println(new B().say());', ["BA", "B", "A", "AB"], "B adds its letter before the parent's."),
o(2, O + 'A x = new B();\nSystem.out.println(x.say());', ["BA", "A", "B", "An error"], "The real object's method runs."),
o(3, O + 'System.out.println(new A().say());', ["A", "BA", "B", "An error"], "A plain A is not affected by B."),
k(1, 'class A { String s() { return "a"; } }\nclass B extends A {\n    @Override\n    String s() { return ____.s() + "b"; }\n}\n' + M + 'System.out.println(new B().s());', "super", "ab", "super calls the parent's version."),
k(2, 'class A { String s() { return "a"; } }\nclass B extends A {\n    @Override\n    String ____() { return "z"; }\n}\n' + M + 'System.out.println(new B().s());', "s", "z", "An override keeps the same name."),
b(1, "Wrong name", "Print Moo", 'class A { String call() { return "..."; } }\nclass Cow extends A {\n    String cal() { return "Moo"; }\n}\n' + M + 'System.out.println(new Cow().call());', 2, '    String call() { return "Moo"; }', "Moo", "A different name makes a new method."),
b(3, "Calls itself", "Print ab", 'class A { String s() { return "a"; } }\nclass B extends A {\n    String s() { return s() + "b"; }\n}\n' + M + 'System.out.println(new B().s());', 2, '    String s() { return super.s() + "b"; }', "ab", "Without super it calls itself for ever."),
s(2, "Through the parent", "Print Woof", 'class Pet { String say() { return "..."; } }\nclass Dog extends Pet { String say() { return "Woof"; } }\nPet p = new Dog();\nSystem.out.println(p.say());', "Woof", "Declare the parent, then the child, then use them."),
]);
const C = 'class A {\n    String n;\n    A(String n) { this.n = n; }\n}\nclass B extends A {\n    B() { super("bee"); }\n}\n' + M;
add("u4l3", "super(...)", [
o(1, C + 'System.out.println(new B().n);', ["bee", "n", "null", "An error"], "B passes bee up to A's constructor."),
o(2, 'class A { A() { System.out.print("A"); } }\nclass B extends A { B() { System.out.print("B"); } }\n' + M + 'new B();', ["AB", "B", "BA", "A"], "The parent is always built first."),
o(3, C + 'A x = new B();\nSystem.out.println(x.n.length());', ["3", "1", "0", "An error"], "bee has three letters."),
k(1, 'class A { int v; A(int v) { this.v = v; } }\nclass B extends A {\n    B() { ____(7); }\n}\n' + M + 'System.out.println(new B().v);', "super", "7", "super(...) calls the parent's constructor."),
k(2, 'class A { String s; A(String s) { this.s = s; } }\nclass B extends A {\n    B(String s) { super(____); }\n}\n' + M + 'System.out.println(new B("ok").s);', "s", "ok", "Pass your own input up to the parent."),
b(1, "Parent needs input", "Print 1", 'class A { int v; A(int v) { this.v = v; } }\nclass B extends A {\n    B() { }\n}\n' + M + 'System.out.println(new B().v);', 2, '    B() { super(1); }', "1", "A has no empty constructor, so call super with a value."),
b(3, "super goes first", "Print 5", 'class A { int v; A(int v) { this.v = v; } }\nclass B extends A {\n    B() { v = 0; super(5); }\n}\n' + M + 'System.out.println(new B().v);', 2, '    B() { super(5); }', "5", "Nothing may touch fields before super."),
s(2, "Build a child", "Print Rex", 'class P { String n; P(String n) { this.n = n; } }\nclass D extends P { D() { super("Rex"); } }\nD d = new D();\nSystem.out.println(d.n);', "Rex", "Each type must exist before the line that uses it."),
]);
const S = 'abstract class S {\n    abstract int sides();\n    String info() { return "sides " + sides(); }\n}\nclass Tri extends S {\n    int sides() { return 3; }\n}\n' + M;
add("u4l4", "Abstract classes", [
o(1, S + 'System.out.println(new Tri().info());', ["sides 3", "sides 0", "3", "An error"], "The parent calls the child's method."),
o(2, S + 'System.out.println(new S());', ["An error", "S", "sides 0", "null"], "An abstract class can't be made directly."),
o(3, S + 'S x = new Tri();\nSystem.out.println(x.sides() + 1);', ["4", "31", "3", "An error"], "sides gives a number, so it adds."),
k(1, '____ class S {\n    abstract int n();\n}\nclass T extends S {\n    int n() { return 2; }\n}\n' + M + 'System.out.println(new T().n());', "abstract", "2", "A class with abstract methods must be abstract."),
k(2, S + 'S x = new ____();\nSystem.out.println(x.sides());', "Tri", "3", "Make a finished subclass instead."),
b(1, "No body allowed", "Print 1", 'abstract class S {\n    abstract int n() { return 0; }\n}\nclass T extends S {\n    int n() { return 1; }\n}\n' + M + 'System.out.println(new T().n());', 1, '    abstract int n();', "1", "An abstract method ends with ; and has no body."),
b(3, "Missing method", "Print 6", 'abstract class S { abstract int n(); }\nclass T extends S {\n}\n' + M + 'System.out.println(new T().n());', 2, 'int n() { return 6; } }', "6", "A subclass must write the abstract method."),
s(2, "Fill the plan", "Print 4", 'abstract class S { abstract int n(); }\nclass Q extends S { int n() { return 4; } }\nS x = new Q();\nSystem.out.println(x.n());', "4", "The abstract parent comes before the class that finishes it."),
]);
const F = 'interface F {\n    int f();\n}\nclass Two implements F {\n    public int f() { return 2; }\n}\n' + M;
add("u4l5", "Interfaces", [
o(1, F + 'F x = new Two();\nSystem.out.println(x.f());', ["2", "0", "f", "An error"], "The class supplies the method."),
o(2, F + 'System.out.println(new Two() instanceof F);', ["true", "false", "F", "An error"], "A Two is an F."),
o(3, F + 'System.out.println(new F().f());', ["An error", "0", "2", "null"], "An interface can't be made with new."),
k(1, 'interface F { int f(); }\nclass T ____ F {\n    public int f() { return 8; }\n}\n' + M + 'System.out.println(new T().f());', "implements", "8", "implements keeps the promise."),
k(2, 'interface F { String f(); }\nclass T implements F {\n    ____ String f() { return "ok"; }\n}\n' + M + 'System.out.println(new T().f());', "public", "ok", "Interface methods are public."),
b(1, "Right keyword", "Print 3", 'interface F { int f(); }\nclass T extends F {\n    public int f() { return 3; }\n}\n' + M + 'System.out.println(new T().f());', 1, 'class T implements F {', "3", "A class implements an interface."),
b(3, "Too private", "Print 5", 'interface F { int f(); }\nclass T implements F {\n    int f() { return 5; }\n}\n' + M + 'System.out.println(new T().f());', 2, '    public int f() { return 5; }', "5", "The method must be public."),
s(2, "Keep the promise", "Print hi", 'interface G { String g(); }\nclass H implements G { public String g() { return "hi"; } }\nG x = new H();\nSystem.out.println(x.g());', "hi", "Interface first, then the class that implements it."),
]);
const Z = 'interface Z { String z(); }\nclass D implements Z { public String z() { return "d"; } }\nclass E implements Z { public String z() { return "e"; } }\n' + M;
add("u4l6", "Polymorphism", [
o(1, Z + 'Z x = new D();\nx = new E();\nSystem.out.println(x.z());', ["e", "d", "de", "An error"], "x now holds an E."),
o(2, Z + 'for (Z x : List.of(new E(), new D())) System.out.print(x.z());', ["ed", "de", "zz", "An error"], "Each object answers in its own way."),
o(3, Z + 'Z[] a = new Z[2];\na[0] = new D();\nSystem.out.println(a[1]);', ["null", "d", "e", "An error"], "Nothing was put in the second slot."),
k(1, Z + '____ x = new D();\nSystem.out.println(x.z());', ["Z", "D", "var"], "d", "The variable may use the interface type."),
k(2, Z + 'Z x = new ____();\nSystem.out.println(x.z());', "E", "e", "Pick the class that answers e."),
b(1, "One loop for all", "Print de", Z + 'List<D> all = List.of(new D(), new E());\nfor (Z x : all) System.out.print(x.z());', 4, 'List<Z> all = List.of(new D(), new E());', "de", "A List<D> can't hold an E."),
b(3, "Which type", "Print d", 'interface Z { String z(); }\nclass D implements Z {\n    public String z() { return "d"; }\n    public String big() { return "D"; }\n}\n' + M + 'Z x = new D();\nSystem.out.println(x.big());', 7, 'System.out.println(x.z());', "d", "Only methods the variable's type declares can be called."),
s(2, "Swap the object", "Print e", 'interface Z { String z(); }\nZ x = () -> "d";\nx = () -> "e";\nSystem.out.println(x.z());', "e", "The last object stored is the one that answers."),
]);
const N = 'enum C { RED, BLUE }\n' + M;
add("u4l7", "Enums", [
o(1, N + 'System.out.println(C.BLUE);', ["BLUE", "1", "C.BLUE", "An error"], "An enum value prints its name."),
o(2, N + 'System.out.println(C.values().length);', ["2", "1", "0", "An error"], "values() gives every choice."),
o(3, N + 'System.out.println(C.BLUE.ordinal() + " " + C.valueOf("RED"));', ["1 RED", "2 RED", "1 0", "An error"], "ordinal counts from 0; valueOf finds by name."),
k(1, '____ D { UP, DOWN }\n' + M + 'System.out.println(D.UP);', "enum", "UP", "enum declares a fixed set."),
k(2, N + 'C x = C.RED;\nSystem.out.println(x ____ C.RED);', "==", "true", "Enum values can be compared with ==."),
b(1, "Name the type", "Print RED", N + 'C x = RED;\nSystem.out.println(x);', 2, 'C x = C.RED;', "RED", "Say which enum the value comes from."),
b(3, "Case in a switch", "Print stop", N + 'C x = C.RED;\nswitch (x) {\n    case "RED" -> System.out.println("stop");\n    default -> System.out.println("go");\n}', 4, '    case RED -> System.out.println("stop");', "stop", "Enum cases use the bare name, not text."),
s(2, "Loop the choices", "Print REDBLUEend", 'enum C { RED, BLUE }\nfor (C x : C.values())\n    System.out.print(x);\nSystem.out.println("end");', "REDBLUEend", "The loop body follows the for line."),
]);
add("u4l8", "try and catch", [
o(1, 'try {\n    System.out.println(1 / 0);\n} catch (ArithmeticException e) {\n    System.out.println("oops");\n}', ["oops", "0", "1", "An error"], "Dividing an int by zero throws."),
o(2, 'try {\n    System.out.println("a");\n    Integer.parseInt("x");\n    System.out.println("b");\n} catch (NumberFormatException e) {\n    System.out.println("c");\n}', ["a\nc", "a\nb\nc", "c", "a"], "It jumps to catch as soon as something fails."),
o(3, 'try {\n    System.out.println("t");\n} catch (Exception e) {\n    System.out.println("c");\n} finally {\n    System.out.println("f");\n}', ["t\nf", "t\nc\nf", "t", "f"], "finally runs whether or not anything failed."),
k(1, '____ {\n    int[] a = new int[1];\n    a[2] = 1;\n} catch (Exception e) {\n    System.out.println("safe");\n}', "try", "safe", "try wraps the risky code."),
k(2, 'try {\n    String s = null;\n    s.length();\n} ____ (NullPointerException e) {\n    System.out.println("none");\n}', "catch", "none", "catch handles the error."),
b(1, "Wrong exception", "Print bad", 'try {\n    Integer.parseInt("q");\n} catch (ArithmeticException e) {\n    System.out.println("bad");\n}', 2, '} catch (NumberFormatException e) {', "bad", "Catch the exception that is really thrown."),
b(3, "Too broad first", "Print math", 'try {\n    int x = 1 / 0;\n} catch (Exception e) {\n    System.out.println("any");\n} catch (ArithmeticException e) {\n    System.out.println("math");\n}', 2, '} catch (ClassCastException e) {', "math", "A broad catch first hides the specific one."),
s(2, "Recover and go on", "Print 0", 'int n = 5;\ntry { n = Integer.parseInt("?"); }\ncatch (NumberFormatException e) { n = 0; }\nSystem.out.println(n);', "0", "catch must come right after try."),
]);
const X = 'static void need(int n) {\n    if (n < 0) throw new IllegalArgumentException("negative");\n    System.out.println(n);\n}\n' + M;
add("u4l9", "throw", [
o(1, X + 'need(3);', ["3", "negative", "0", "An error"], "3 is allowed, so it prints."),
o(2, X + 'try {\n    need(-1);\n} catch (IllegalArgumentException e) {\n    System.out.println(e.getMessage());\n}', ["negative", "-1", "An error", "null"], "getMessage returns the reason."),
o(3, X + 'need(-2);\nSystem.out.println("after");', ["An error", "after", "-2\nafter", "negative"], "Nobody catches it, so the program stops."),
k(1, 'try {\n    ____ new RuntimeException("x");\n} catch (RuntimeException e) {\n    System.out.println(e.getMessage());\n}', "throw", "x", "throw raises the exception."),
k(2, 'try {\n    throw new IllegalStateException("shut");\n} catch (IllegalStateException e) {\n    System.out.println(e.____());\n}', "getMessage", "shut", "getMessage reads the text."),
b(1, "Make one first", "Print no", 'try {\n    throw RuntimeException("no");\n} catch (RuntimeException e) {\n    System.out.println(e.getMessage());\n}', 1, '    throw new RuntimeException("no");', "no", "An exception is an object, made with new."),
b(3, "Check the edge", "Print 0", 'static void need(int n) {\n    if (n <= 0) throw new IllegalArgumentException();\n    System.out.println(n);\n}\n' + M + 'need(0);', 1, '    if (n < 0) throw new IllegalArgumentException();', "0", "Zero is not negative."),
s(2, "Report it", "Print full", 'try {\n    throw new IllegalStateException("full");\n} catch (IllegalStateException e) {\n    System.out.println(e.getMessage()); }', "full", "throw goes inside try."),
]);
const E = 'class Oops extends RuntimeException {\n    Oops(String m) { super(m); }\n}\n' + M;
add("u4l10", "Custom exceptions", [
o(1, E + 'try {\n    throw new Oops("lost");\n} catch (Oops e) {\n    System.out.println(e.getMessage());\n}', ["lost", "Oops", "null", "An error"], "super stored the message."),
o(2, E + 'try {\n    throw new Oops("x");\n} catch (RuntimeException e) {\n    System.out.println("caught");\n}', ["caught", "x", "An error", "Oops"], "Oops is a kind of RuntimeException."),
o(3, E + 'System.out.println(new Oops("hm").getMessage().length());', ["2", "4", "0", "An error"], "Making one doesn't throw it."),
k(1, 'class No ____ RuntimeException {}\n' + M + 'try { throw new No(); } catch (No e) { System.out.println("no"); }', "extends", "no", "Exceptions are classes that extend another."),
k(2, 'class No extends RuntimeException {\n    No(String m) { ____(m); }\n}\n' + M + 'System.out.println(new No("why").getMessage());', "super", "why", "Pass the message to the parent."),
b(1, "Make it throwable", "Print x", 'class Bad {}\n' + M + 'try { throw new Bad(); } catch (Bad e) { System.out.println("x"); }', 0, 'class Bad extends RuntimeException {}', "x", "Only exceptions can be thrown."),
b(3, "Lost message", "Print gone", 'class G extends RuntimeException {\n    G(String m) { }\n}\n' + M + 'System.out.println(new G("gone").getMessage());', 1, '    G(String m) { super(m); }', "gone", "Without super the message is never stored."),
s(2, "Catch your own", "Print stop", 'class Halt extends RuntimeException {}\ntry { throw new Halt(); }\ncatch (Halt e) {\n    System.out.println("stop"); }', "stop", "The class, then try, then catch."),
]);
})();
