# Java content. Snippets without "class Main" run inside main(); java.util.* is imported. Verified with javac/java.

ORACLE = [
dict(lvl=1, topic="Numbers", code='System.out.println(7 / 2);', opts=["3.5", "3", "4", "3.0"], ans=1,
     why="Both operands are int, so Java does integer division and drops the remainder."),
dict(lvl=1, topic="Numbers", code='System.out.println(7 / 2.0);', opts=["3", "3.5", "3.0", "4"], ans=1,
     why="One operand is a double, so the other is widened to double and the result keeps its decimals."),
dict(lvl=1, topic="Strings", code='String s = "Java";\nSystem.out.println(s.length());', opts=["3", "4", "5", "An error"], ans=1,
     why="length() is a method on String (with parentheses). Arrays use .length without them."),
dict(lvl=1, topic="Strings", code='System.out.println("1" + 2 + 3);', opts=["6", "123", "15", "An error"], ans=1,
     why="+ is evaluated left to right. \"1\" + 2 is the string \"12\", then + 3 gives \"123\"."),
dict(lvl=1, topic="Strings", code='System.out.println(1 + 2 + "3");', opts=["123", "33", "6", "An error"], ans=1,
     why="Left to right again: 1 + 2 is the int 3 first, then 3 + \"3\" concatenates to \"33\"."),
dict(lvl=1, topic="Operators", code='int x = 10;\nx++;\nSystem.out.println(x);', opts=["10", "11", "12", "An error"], ans=1,
     why="x++ adds one to x."),
dict(lvl=1, topic="Arrays", code='int[] a = {4, 5, 6};\nSystem.out.println(a[a.length - 1]);', opts=["4", "6", "3", "An error"], ans=1,
     why="Indexes run from 0 to length - 1, so a[a.length - 1] is the last element."),
dict(lvl=2, topic="Strings", code='String a = new String("hi");\nString b = "hi";\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));', opts=["true\ntrue", "false\ntrue", "true\nfalse", "false\nfalse"], ans=1,
     why="== checks whether two references point to the same object. equals() compares the characters. Always use equals() for strings."),
dict(lvl=2, topic="Operators", code='int i = 5;\nSystem.out.println(i++ + ++i);', opts=["11", "12", "10", "13"], ans=1,
     why="i++ yields 5 then makes i 6; ++i makes i 7 and yields 7. 5 + 7 = 12."),
dict(lvl=2, topic="Casting", code='System.out.println((int) 3.99);', opts=["4", "3", "3.99", "An error"], ans=1,
     why="Casting a double to int truncates toward zero; it doesn't round."),
dict(lvl=2, topic="Chars", code="char c = 'A';\nc += 2;\nSystem.out.println(c);", opts=["A2", "C", "67", "An error"], ans=1,
     why="char is a numeric type underneath. += keeps the char type, so 'A' + 2 becomes 'C'."),
dict(lvl=2, topic="Strings", code='StringBuilder sb = new StringBuilder("ab");\nsb.append("c").reverse();\nSystem.out.println(sb);', opts=["abc", "cba", "cab", "ab"], ans=1,
     why="StringBuilder is mutable and its methods return the same builder, so calls can be chained."),
dict(lvl=2, topic="Numbers", code='System.out.println(0.1 + 0.2 == 0.3);', opts=["true", "false", "An error", "0.3"], ans=1,
     why="double is binary floating point; 0.1 + 0.2 is 0.30000000000000004. Use BigDecimal for money."),
dict(lvl=2, topic="Strings", code='String s = null;\nSystem.out.println(s + "!");', opts=["!", "null!", "An error", "NullPointerException"], ans=1,
     why="String concatenation turns null into the text \"null\". Calling a method on s, like s.length(), would throw."),
dict(lvl=3, topic="Wrappers", code='Integer a = 127, b = 127;\nInteger c = 128, d = 128;\nSystem.out.println((a == b) + " " + (c == d));', opts=["true true", "true false", "false false", "false true"], ans=1,
     why="Java caches Integer objects from -128 to 127, so a and b are the same object. 128 creates new objects. Compare wrappers with equals()."),
dict(lvl=3, topic="Overflow", code='System.out.println(Integer.MAX_VALUE + 1);', opts=["2147483648", "-2147483648", "An error", "0"], ans=1,
     why="int arithmetic silently wraps around on overflow. Use long or Math.addExact if overflow is possible."),
dict(lvl=3, topic="Overloading", code='public class Main {\n    static String f(Object o) { return "Object"; }\n    static String f(String s) { return "String"; }\n    public static void main(String[] args) {\n        System.out.println(f(null));\n    }\n}', opts=["Object", "String", "An error", "null"], ans=1,
     why="null fits both overloads, and Java picks the most specific one: String is more specific than Object."),
dict(lvl=3, topic="Exceptions", code='public class Main {\n    static int f() {\n        try { return 1; } finally { System.out.print("F "); }\n    }\n    public static void main(String[] args) {\n        System.out.println(f());\n    }\n}', opts=["1", "F 1", "1 F", "F"], ans=1,
     why="finally runs before the method actually returns, so \"F \" is printed first, then main prints the returned 1."),
dict(lvl=3, topic="Collections", code='List<Integer> list = new ArrayList<>(List.of(1, 2, 3));\nlist.remove(1);\nSystem.out.println(list);', opts=["[2, 3]", "[1, 3]", "[1, 2]", "An error"], ans=1,
     why="remove(int) removes by index, so index 1 (the value 2) goes. To remove the value 1, call remove(Integer.valueOf(1))."),
dict(lvl=3, topic="Inheritance", code='class Animal { String sound() { return "..."; } }\nclass Dog extends Animal { String sound() { return "Woof"; } }\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        System.out.println(a.sound());\n    }\n}', opts=["...", "Woof", "An error", "Animal"], ans=1,
     why="Java methods are virtual by default: the object's real class (Dog) decides which method runs, not the variable's type."),
]

BUGS = [
dict(lvl=1, title="Missing semicolon", goal="Should print 10.", lines=["int score = 10", "System.out.println(score);"], bug=0, fix="int score = 10;",
     why="Every Java statement ends with a semicolon.", expect="10"),
dict(lvl=1, title="Comparing strings", goal='Should print "match".', lines=['String a = new String("yes");', 'if (a == "yes") {', '    System.out.println("match");', '} else {', '    System.out.println("no match");', '}'],
     bug=1, fix='if (a.equals("yes")) {', why="== compares object identity. equals() compares the text.", expect="match"),
dict(lvl=1, title="Average", goal="Should print 3.5.", lines=["int total = 7;", "int count = 2;", "double avg = total / count;", "System.out.println(avg);"],
     bug=2, fix="double avg = (double) total / count;", why="int / int is integer division (3) before it's stored in the double. Cast one side to double first.", expect="3.5"),
dict(lvl=2, title="Off by one", goal="Should print 3 6 9.", lines=["int[] nums = {3, 6, 9};", "for (int i = 0; i <= nums.length; i++) {", '    System.out.print(nums[i] + " ");', "}"],
     bug=1, fix="for (int i = 0; i < nums.length; i++) {", why="nums[nums.length] doesn't exist and throws ArrayIndexOutOfBoundsException.", expect="3 6 9"),
dict(lvl=2, title="Switch fall-through", goal='Should print only "Mon".', lines=["int day = 1;", "switch (day) {", "    case 1:", '        System.out.println("Mon");', "    case 2:", '        System.out.println("Tue");', "        break;", "}"],
     bug=3, fix='        System.out.println("Mon"); break;', why="Without break, execution falls through into the next case. (Arrow-style case 1 -> ... avoids this.)", expect="Mon"),
dict(lvl=2, title="Overflow", goal="Should print 4000000000.", lines=["int big = 2000000000;", "int sum = big + big;", "System.out.println(sum);"],
     bug=1, fix="long sum = (long) big + big;", why="The result doesn't fit in an int and wraps to a negative number. Do the maths in long.", expect="4000000000"),
dict(lvl=3, title="Shadowed field", goal="Should print 5.", lines=["public class Main {", "    int count;", "    Main(int count) {", "        count = count;", "    }", "    public static void main(String[] args) {", "        System.out.println(new Main(5).count);", "    }", "}"],
     bug=3, fix="        this.count = count;", why="The parameter shadows the field, so count = count assigns the parameter to itself. this.count refers to the field.", expect="5"),
dict(lvl=3, title="Boxed comparison", goal='Should print "equal".', lines=["Integer a = 1000;", "Integer b = 1000;", 'System.out.println(a == b ? "equal" : "different");'],
     bug=2, fix='System.out.println(a.equals(b) ? "equal" : "different");', why="Integer values above 127 are separate objects, so == is false. equals() compares the numbers.", expect="equal"),
dict(lvl=3, title="Base case", goal="fact(0) should print 1.", lines=["public class Main {", "    static int fact(int n) {", "        if (n == 1) return 1;", "        return n * fact(n - 1);", "    }", "    public static void main(String[] args) {", "        System.out.println(fact(0));", "    }", "}"],
     bug=2, fix="        if (n <= 1) return 1;", why="fact(0) never reaches n == 1, so the recursion never stops and throws StackOverflowError.", expect="1"),
]

BLANKS = [
dict(lvl=1, prompt="Print a line of text.", code='System.out.____("Hello");', accept=["println", "print"], why="println prints and moves to a new line; print stays on the same line.", expect="Hello"),
dict(lvl=1, prompt="Give the variable a type.", code="____ age = 21;\nSystem.out.println(age);", accept=["int", "var", "long"], why="int holds whole numbers. var lets Java infer the type from the value (Java 10+).", expect="21"),
dict(lvl=1, prompt="Get the number of characters.", code='String name = "Ada";\nSystem.out.println(name.____());', accept=["length"], why="String.length() returns the number of characters.", expect="3"),
dict(lvl=1, prompt="Move the loop forward.", code="for (int i = 0; i < 3; ____) {\n    System.out.print(i);\n}", accept=["i++", "++i", "i+=1", "i=i+1"], why="The third part of a for loop runs after each round; i++ adds one.", expect="012"),
dict(lvl=2, prompt="Create an array.", code="int[] nums = ____ int[3];\nSystem.out.println(nums.length);", accept=["new"], why="new allocates the array; int arrays start filled with zeros.", expect="3"),
dict(lvl=2, prompt="Break the text at commas.", code='String s = "a,b,c";\nString[] parts = s.____(",");\nSystem.out.println(parts.length);', accept=["split"], why="split takes a regular expression and returns an array of the pieces.", expect="3"),
dict(lvl=2, prompt="Put an item in the list.", code='List<String> names = new ArrayList<>();\nnames.____("Bo");\nSystem.out.println(names.size());', accept=["add"], why="List.add appends an element; size() returns how many there are.", expect="1"),
dict(lvl=2, prompt="Make the message print.", code='boolean done = ____;\nif (!done) System.out.println("keep going");', accept=["false"], why="!done is true only when done is false.", expect="keep going"),
dict(lvl=3, prompt="Make Sq fulfil the Shape contract.", code="interface Shape { double area(); }\nclass Sq ____ Shape {\n    public double area() { return 4.0; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Sq().area());\n    }\n}", accept=["implements"], why="Classes implement interfaces and extend classes.", expect="4.0"),
dict(lvl=3, prompt="Handle the exception.", code='try {\n    int x = 5 / 0;\n} ____ (ArithmeticException e) {\n    System.out.println("caught");\n}', accept=["catch"], why="catch handles a specific exception type thrown in the try block.", expect="caught"),
dict(lvl=3, prompt="Write the lambda arrow.", code="List<Integer> nums = List.of(1, 2, 3);\nnums.forEach(n ____ System.out.print(n * 2));", accept=["->"], why="Java lambdas use -> between parameters and body.", expect="246"),
]

ORDER = [
dict(lvl=1, title="Double it", goal="Print 10", lines=["int a = 5;", "int b = a * 2;", "System.out.println(b);"], expect="10"),
dict(lvl=1, title="Countdown", goal="Print 3, 2, 1 then Go!", lines=["for (int i = 3; i > 0; i--) {", "    System.out.println(i);", "}", 'System.out.println("Go!");'], expect="3\n2\n1\nGo!"),
dict(lvl=2, title="Palindrome check", goal="Print whether level is a palindrome", lines=['String word = "level";', "String rev = new StringBuilder(word).reverse().toString();", "boolean pal = word.equals(rev);", "System.out.println(pal);"], expect="true"),
dict(lvl=2, title="Find the maximum", goal="Print the largest number", lines=["int[] nums = {4, 8, 15};", "int max = nums[0];", "for (int n : nums) {", "    if (n > max) max = n;", "}", "System.out.println(max);"], expect="15"),
dict(lvl=3, title="Catch it", goal="Print Out of bounds!", lines=["try {", "    int[] a = new int[2];", "    a[5] = 1;", "} catch (ArrayIndexOutOfBoundsException e) {", '    System.out.println("Out of bounds!");', "}"], expect="Out of bounds!"),
]

# (expression, claimed printed value)
LIGHTNING = [
("5 / 2", "2.5"), ("5 % -3", "-2"), ("-5 % 3", "-2"), ("'a' + 1", "b"), ("(char) ('a' + 1)", "b"), ('"abc".charAt(1)', "a"),
("10 / 4.0", "2.5"), ('"Java".substring(1, 3)', "av"), ("Math.max(3, 7)", "7"), ('"a".compareTo("b")', "-1"), ('Integer.parseInt("12") + 1', "121"),
('"5" + 5', "55"), ('5 + 5 + "5"', "105"), ("1 << 3", "6"), ("7 & 3", "7"), ('"Hi".equals("hi")', "false"), ('"Hi".equalsIgnoreCase("hi")', "true"),
("Math.round(2.5)", "3"), ("Math.round(-2.5)", "-3"), ("(int) 'A'", "A"), ("10 == 10.0", "true"), ('"java".toUpperCase()', "JAVA"), ("String.valueOf(3.0)", "3"),
('"a,b".split(",").length', "2"), ("Integer.MAX_VALUE + 1 < 0", "true"), ("0.1 + 0.2", "0.30000000000000004"), ('"abc".indexOf("d")', "-1"),
("3 > 2 && 2 > 3", "false"), ("Math.sqrt(16)", "4"), ('"x".repeat(3)', "xxx"),
]

TERMS = [
("JVM", "The virtual machine that runs Java bytecode"), ("Bytecode", "What javac compiles your .java files into"),
("Class", "A blueprint for objects"), ("Object", "An instance created from a class with new"),
("Constructor", "Special method that sets up a new object"), ("Interface", "A contract of methods a class promises to implement"),
("Inheritance", "A class reusing another with extends"), ("Polymorphism", "One variable type, many object behaviours"),
("Encapsulation", "Hiding fields behind private + methods"), ("static", "Belongs to the class, not to each object"),
("Garbage collection", "Automatic freeing of unused objects"), ("Exception", "An error object that can be thrown and caught"),
("Generics", "Type parameters like List<String>"), ("final", "Can't be reassigned, overridden or extended"),
]

LESSONS = [
dict(title="Program structure", body=[
 "Every Java program lives in a class. Execution starts at public static void main(String[] args). The file name must match the public class: Main.java holds public class Main.",
 "You compile with javac Main.java, which produces Main.class bytecode, then run it with java Main. The JVM runs the same bytecode on any operating system.",
 "Statements end with semicolons and blocks use curly braces. In TropCode, short snippets are shown without the class wrapper; imagine them inside main."],
 code='public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, TropCode!");\n    }\n}',
 points=["File name = public class name", "main is the entry point", "javac compiles, java runs", "Semicolons end statements"]),
dict(title="Types and variables", body=[
 "Java is statically typed: every variable has a type fixed at compile time. Primitive types hold raw values: int, long, double, boolean, char and a few more.",
 "Everything else is a reference to an object: String, arrays, ArrayList and your own classes. Primitives have wrapper classes (Integer, Double) for use in collections.",
 "Integer maths wraps around on overflow and int / int discards the remainder, two classic sources of bugs."],
 code='int count = 3;\nlong big = 3_000_000_000L;\ndouble price = 2.5;\nboolean ok = true;\nchar grade = \'A\';\nvar name = "Ada";   // inferred as String\nSystem.out.println(count / 2);  // 1',
 points=["int / int is integer division", "Use long for big whole numbers", "var infers the type (Java 10+)", "Wrapper types can be null; primitives can't"]),
dict(title="Strings", body=[
 "Strings are immutable objects. Methods like toUpperCase() return a new string. For building text in loops, use StringBuilder.",
 "Compare strings with equals(), never ==. == checks if two variables point to the same object, which is often false for equal text.",
 "Useful methods: length(), charAt(i), substring(a, b), indexOf, split, trim, replace and String.format or text blocks for longer text."],
 code='String s = "Tropical";\nSystem.out.println(s.length());          // 8\nSystem.out.println(s.substring(0, 4));   // Trop\nSystem.out.println(s.equals("tropical")); // false\nStringBuilder sb = new StringBuilder();\nfor (int i = 0; i < 3; i++) sb.append(i);\nSystem.out.println(sb);                   // 012',
 points=["Use equals() for text comparison", "Strings never change; methods return new ones", "StringBuilder for repeated appends", "substring end index is exclusive"]),
dict(title="Control flow", body=[
 "if/else, while and for work like in C-style languages. The enhanced for loop for (int n : nums) walks arrays and collections.",
 "The classic switch falls through without break. Modern Java has switch expressions with arrows that don't fall through and can return a value."],
 code='int day = 3;\nString name = switch (day) {\n    case 1 -> "Mon";\n    case 2 -> "Tue";\n    default -> "Later";\n};\nfor (int i = 0; i < 3; i++) {\n    if (i == 1) continue;\n    System.out.println(i);\n}',
 points=["Classic switch needs break", "Arrow switch never falls through", "Enhanced for: for (T x : items)", "break exits, continue skips"]),
dict(title="Arrays and collections", body=[
 "Arrays have a fixed size: int[] a = new int[5]; or int[] a = {1, 2, 3}. Use a.length to get the size.",
 "Most code uses the Collections framework instead: ArrayList grows as you add, HashMap stores key-value pairs and HashSet keeps unique items. They hold objects, so ints are boxed to Integer.",
 "Watch the List.remove trap: remove(1) removes index 1, not the value 1."],
 code='List<String> names = new ArrayList<>();\nnames.add("Ada");\nnames.add("Bo");\nMap<String, Integer> ages = new HashMap<>();\nages.put("Ada", 36);\nSystem.out.println(names.size() + " " + ages.get("Ada"));\nfor (String n : names) System.out.println(n);',
 points=["Arrays: fixed size, .length", "ArrayList: growable, .size()", "HashMap: key -> value lookup", "Collections hold objects, not primitives"]),
dict(title="Classes and objects", body=[
 "A class defines fields (data) and methods (behaviour). A constructor sets up each object; this refers to the current object.",
 "Make fields private and expose methods: that's encapsulation. A class can extend one other class and implement many interfaces.",
 "Methods are overridable by default; mark them @Override in subclasses so the compiler checks you got the signature right."],
 code='class Account {\n    private double balance;\n    Account(double start) { this.balance = start; }\n    void deposit(double amount) { balance += amount; }\n    double getBalance() { return balance; }\n}\nclass Savings extends Account {\n    Savings() { super(100); }\n}',
 points=["Constructors share the class name", "private + getters = encapsulation", "extends one class, implements many interfaces", "Use @Override on overriding methods"]),
]

DATA = dict(oracle=ORACLE, bugs=BUGS, blanks=BLANKS, order=ORDER, lightning=LIGHTNING, terms=TERMS, lessons=LESSONS)
