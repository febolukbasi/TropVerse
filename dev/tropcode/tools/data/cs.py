# C# content. Programs use top-level statements (C# 10+, .NET 6+). Verified with the .NET 8 SDK.

ORACLE = [
dict(lvl=1, topic="Numbers", code='Console.WriteLine(7 / 2);', opts=["3.5", "3", "4", "3.0"], ans=1,
     why="int / int is integer division in C#: the fraction is dropped."),
dict(lvl=1, topic="Numbers", code='Console.WriteLine(7 / 2.0);', opts=["3", "3.5", "4", "3.50"], ans=1,
     why="2.0 is a double, so the division is done in double and keeps the .5."),
dict(lvl=1, topic="Strings", code='string s = "CSharp";\nConsole.WriteLine(s.Length);', opts=["5", "6", "7", "An error"], ans=1,
     why="Length is a property (no parentheses) giving the number of characters."),
dict(lvl=1, topic="Strings", code='Console.WriteLine("1" + 2 + 3);', opts=["6", "123", "15", "An error"], ans=1,
     why="Evaluated left to right: \"1\" + 2 is \"12\", then + 3 gives \"123\"."),
dict(lvl=1, topic="Operators", code='int x = 5;\nx += 3;\nConsole.WriteLine(x);', opts=["5", "8", "53", "3"], ans=1,
     why="x += 3 is shorthand for x = x + 3."),
dict(lvl=1, topic="Booleans", code='Console.WriteLine(10 > 3);', opts=["true", "True", "1", "TRUE"], ans=1,
     why="C# prints booleans with a capital letter: True and False."),
dict(lvl=1, topic="Strings", code='var name = "Ada";\nConsole.WriteLine($"Hi {name.ToUpper()}");', opts=["Hi Ada", "Hi ADA", "Hi {name.ToUpper()}", "An error"], ans=1,
     why="The $ prefix makes an interpolated string; any expression can go inside the braces."),
dict(lvl=2, topic="Null", code='string? s = null;\nConsole.WriteLine(s ?? "empty");', opts=["null", "empty", "", "An error"], ans=1,
     why="?? returns the right side when the left side is null."),
dict(lvl=2, topic="Strings", code="string a = \"hi\";\nstring b = new string(new[] { 'h', 'i' });\nConsole.WriteLine(a == b);", opts=["True", "False", "An error", "hi"], ans=0,
     why="Unlike Java, C#'s == on strings compares the text, not the object identity."),
dict(lvl=2, topic="Arrays", code='int[] nums = { 3, 1, 2 };\nArray.Sort(nums);\nConsole.WriteLine(string.Join(",", nums));', opts=["3,1,2", "1,2,3", "3,2,1", "System.Int32[]"], ans=1,
     why="Array.Sort sorts in place; string.Join turns the items into one string."),
dict(lvl=2, topic="LINQ", code='var list = new List<int> { 1, 2, 3, 4 };\nConsole.WriteLine(list.Where(n => n % 2 == 0).Sum());', opts=["10", "6", "4", "2"], ans=1,
     why="Where keeps 2 and 4; Sum adds them."),
dict(lvl=2, topic="Numbers", code='Console.WriteLine(Math.Round(2.5));', opts=["3", "2", "2.5", "An error"], ans=1,
     why="Math.Round uses banker's rounding by default: halves go to the nearest even number. Pass MidpointRounding.AwayFromZero for school rounding."),
dict(lvl=2, topic="Nullable", code='int? n = null;\nConsole.WriteLine(n.HasValue);', opts=["True", "False", "null", "An error"], ans=1,
     why="int? is Nullable<int>. HasValue is false when it holds null."),
dict(lvl=2, topic="Tuples", code='var t = (Name: "Bo", Age: 9);\nConsole.WriteLine(t.Age + 1);', opts=["91", "10", "Bo10", "An error"], ans=1,
     why="Named tuples let you read fields by name; Age is an int."),
dict(lvl=2, topic="Numbers", code='Console.WriteLine(0.1 + 0.2 == 0.3);', opts=["True", "False", "An error", "0.3"], ans=1,
     why="double can't store 0.1 exactly. Use decimal for money: 0.1m + 0.2m == 0.3m is True."),
dict(lvl=3, topic="Structs", code='var p1 = new P { X = 1 };\nvar p2 = p1;\np2.X = 5;\nConsole.WriteLine(p1.X);\n\nstruct P { public int X; }', opts=["5", "1", "0", "An error"], ans=1,
     why="Structs are value types: p2 = p1 copies the whole value. With a class, both would share one object and print 5."),
dict(lvl=3, topic="LINQ", code='var nums = new List<int> { 1, 2, 3 };\nvar big = nums.Where(n => n > 1);\nnums.Add(4);\nConsole.WriteLine(big.Count());', opts=["2", "3", "4", "An error"], ans=1,
     why="LINQ queries are lazy: Where runs when Count() is called, after 4 was added. Call ToList() to take a snapshot."),
dict(lvl=3, topic="Overflow", code='int i = int.MaxValue;\ni++;\nConsole.WriteLine(i);', opts=["2147483648", "-2147483648", "An error", "0"], ans=1,
     why="By default arithmetic is unchecked and wraps around. Inside checked { } it throws OverflowException."),
dict(lvl=3, topic="Exceptions", code='try { Console.Write("A"); throw new Exception(); }\ncatch { Console.Write("B"); }\nfinally { Console.Write("C"); }', opts=["A", "AB", "ABC", "AC"], ans=2,
     why="try runs until the throw, catch handles it, and finally always runs last."),
dict(lvl=3, topic="Indexing", code='string s = "abc";\nConsole.WriteLine(s[^1]);', opts=["a", "c", "b", "An error"], ans=1,
     why="^1 means 'one from the end' (C# 8 index syntax)."),
dict(lvl=3, topic="Pattern matching", code='object o = 42;\nConsole.WriteLine(o is int n && n > 40 ? "big int" : "other");', opts=["other", "big int", "42", "An error"], ans=1,
     why="o is int n tests the type and, if it matches, puts the value in n in one step."),
]

BUGS = [
dict(lvl=1, title="Missing semicolon", goal="Should print 10.", lines=["int score = 10", "Console.WriteLine(score);"], bug=0, fix="int score = 10;", why="Statements end with a semicolon.", expect="10"),
dict(lvl=1, title="Case matters", goal="Should print Hi.", lines=['console.WriteLine("Hi");'], bug=0, fix='Console.WriteLine("Hi");', why="C# is case-sensitive: the class is Console with a capital C.", expect="Hi"),
dict(lvl=1, title="Average", goal="Should print 3.5.", lines=["int total = 7;", "int count = 2;", "double avg = total / count;", "Console.WriteLine(avg);"],
     bug=2, fix="double avg = (double)total / count;", why="total / count is integer division (3) before it's stored. Cast one side to double.", expect="3.5"),
dict(lvl=2, title="Off by one", goal="Should print 246.", lines=["int[] nums = { 2, 4, 6 };", "for (int i = 0; i <= nums.Length; i++)", "{", "    Console.Write(nums[i]);", "}"],
     bug=1, fix="for (int i = 0; i < nums.Length; i++)", why="The last index is Length - 1; nums[3] throws IndexOutOfRangeException.", expect="246"),
dict(lvl=2, title="Interpolation", goal="Should print Hello Ada.", lines=['string name = "Ada";', 'Console.WriteLine("Hello {name}");'],
     bug=1, fix='Console.WriteLine($"Hello {name}");', why="Without the $ prefix, braces are printed literally.", expect="Hello Ada"),
dict(lvl=2, title="Text to number", goal="Should print 43.", lines=['string input = "42";', "int n = input;", "Console.WriteLine(n + 1);"],
     bug=1, fix="int n = int.Parse(input);", why="A string can't be assigned to an int. Parse it (or use int.TryParse for user input).", expect="43"),
dict(lvl=3, title="Null reference", goal="Should print 0 when name is null.", lines=["string? name = null;", "Console.WriteLine(name.Length);"],
     bug=1, fix="Console.WriteLine(name?.Length ?? 0);", why="Accessing a member of null throws NullReferenceException. ?. short-circuits to null and ?? supplies a default.", expect="0"),
dict(lvl=3, title="Struct in a list", goal="Should print 5.", lines=["var pts = new List<P> { new P() };", "pts[0].X = 5;", "Console.WriteLine(pts[0].X);", "", "struct P { public int X; }"],
     bug=1, fix="pts[0] = new P { X = 5 };", why="The indexer returns a copy of the struct, so changing its field would be lost; the compiler refuses. Replace the whole value.", expect="5"),
dict(lvl=3, title="No fall-through", goal='Should print only "Mon".', lines=["int day = 1;", "switch (day)", "{", "    case 1:", '        Console.WriteLine("Mon");', "    case 2:", '        Console.WriteLine("Tue");', "        break;", "}"],
     bug=4, fix='        Console.WriteLine("Mon"); break;', why="C# doesn't allow falling from one case into the next: each section must end with break, return or goto.", expect="Mon"),
]

BLANKS = [
dict(lvl=1, prompt="Print a line.", code='Console.____("Hello");', accept=["WriteLine", "Write"], why="WriteLine prints and ends the line; Write doesn't add a newline.", expect="Hello"),
dict(lvl=1, prompt="Declare the variable.", code="____ age = 30;\nConsole.WriteLine(age);", accept=["int", "var", "long"], why="int is a 32-bit whole number; var lets the compiler infer it.", expect="30"),
dict(lvl=1, prompt="Get the number of characters.", code='string name = "Ada";\nConsole.WriteLine(name.____);', accept=["Length"], why="Length is a property, so no parentheses.", expect="3"),
dict(lvl=1, prompt="Turn on interpolation.", code='string name = "Bo";\nConsole.WriteLine(____"Hi {name}");', accept=["$"], why="A $ before the quote makes {expressions} work.", expect="Hi Bo"),
dict(lvl=2, prompt="Add to the list.", code="var nums = new List<int>();\nnums.____(7);\nConsole.WriteLine(nums.Count);", accept=["Add"], why="List<T>.Add appends; Count is the number of items.", expect="1"),
dict(lvl=2, prompt="Loop over every item.", code="int[] nums = { 1, 2, 3 };\n____ (int n in nums)\n{\n    Console.Write(n);\n}", accept=["foreach"], why="foreach walks any IEnumerable without an index.", expect="123"),
dict(lvl=2, prompt="Convert text to int.", code='int n = int.____("12");\nConsole.WriteLine(n * 2);', accept=["Parse"], why="int.Parse throws on bad input; int.TryParse is safer for user input.", expect="24"),
dict(lvl=2, prompt="Provide a fallback for null.", code='string? s = null;\nConsole.WriteLine(s ____ "none");', accept=["??"], why="The null-coalescing operator ?? uses the right side when the left is null.", expect="none"),
dict(lvl=3, prompt="Keep only even numbers.", code='var nums = new[] { 1, 2, 3, 4 };\nvar evens = nums.____(n => n % 2 == 0);\nConsole.WriteLine(string.Join(",", evens));', accept=["Where"], why="LINQ Where filters a sequence with a predicate.", expect="2,4"),
dict(lvl=3, prompt="Wait for the task.", code="int v = ____ GetAsync();\nConsole.WriteLine(v);\n\nstatic async Task<int> GetAsync() { await Task.Delay(1); return 5; }", accept=["await"], why="await unwraps a Task<int> into its int when it completes.", expect="5"),
dict(lvl=3, prompt="Allow setting the property.", code='var p = new Person { Name = "Kai" };\nConsole.WriteLine(p.Name);\n\nclass Person { public string Name { get; ____; } = ""; }', accept=["set", "init"], why="set allows writing any time; init allows it only during object creation.", expect="Kai"),
dict(lvl=3, prompt="Implement the interface.", code="IShape s = new Sq();\nConsole.WriteLine(s.Area());\n\ninterface IShape { double Area(); }\nclass Sq ____ IShape { public double Area() => 4; }", accept=[":"], why="C# uses a colon for both inheritance and implementing interfaces.", expect="4"),
]

ORDER = [
dict(lvl=1, title="Add up", goal="Print 10", lines=["int a = 4;", "int b = a + 6;", "Console.WriteLine(b);"], expect="10"),
dict(lvl=1, title="Tens", goal="Print 10, 20, 30", lines=["for (int i = 1; i <= 3; i++)", "{", "    Console.WriteLine(i * 10);", "}"], expect="10\n20\n30"),
dict(lvl=2, title="Sorted names", goal="Print the names in alphabetical order", lines=['var names = new List<string> { "Zoe", "Al", "Mo" };', "names.Sort();", 'Console.WriteLine(string.Join(" ", names));'], expect="Al Mo Zoe"),
dict(lvl=2, title="Reverse a word", goal="Print hello backwards", lines=['string word = "hello";', "char[] arr = word.ToCharArray();", "Array.Reverse(arr);", "Console.WriteLine(new string(arr));"], expect="olleh"),
dict(lvl=3, title="Out of range", goal="Print Out of range!", lines=["try", "{", "    int[] a = new int[2];", "    a[5] = 1;", "}", "catch (IndexOutOfRangeException)", "{", '    Console.WriteLine("Out of range!");', "}"], expect="Out of range!"),
]

LIGHTNING = [
("5 / 2", "2"), ("5 / 2.0", "2.5"), ("-7 % 3", "2"), ("'a' + 1", "98"), ("(char)('a' + 1)", "b"), ('"abc"[1]', "a"), ('"C#".Length', "2"),
("Math.Max(3, 9)", "9"), ('"5" + 5', "55"), ('5 + 5 + "5"', "105"), ("1 << 4", "8"), ("Math.Round(2.5)", "3"), ("Math.Round(3.5)", "4"),
('"Hi" == "hi"', "False"), ('string.Equals("Hi", "hi", StringComparison.OrdinalIgnoreCase)', "True"), ('int.Parse("7") * 2', "77"), ("10 == 10.0", "True"),
('"a,b,c".Split(\',\').Length', "3"), ('"hello".ToUpper()', "HELLO"), ('"abc".IndexOf(\'z\')', "-1"), ("new[] { 3, 1, 2 }.Max()", "3"),
("new[] { 1, 2, 3 }.Sum()", "5"), ("Math.Sqrt(16)", "4"), ("0.1 + 0.2 == 0.3", "True"), ("(int)3.9", "4"), ('"abc".Contains("bc")', "True"),
("typeof(int).Name", "int"), ('"x".PadLeft(3, \'-\')', "--x"), ('$"{1 + 1}"', "2"), ("default(int)", "null"), ("10 / 3 * 3", "10"),
]

TERMS = [
(".NET", "The platform and runtime C# programs run on"), ("CLR", "The runtime that executes compiled .NET code"),
("Namespace", "A named group that organises types"), ("Property", "A field-like member with get/set accessors"),
("LINQ", "Query syntax for collections: Where, Select, OrderBy"), ("Struct", "A value type copied on assignment"),
("Interface", "A contract of members a type must implement"), ("Nullable", "A value type that can also be null: int?"),
("async/await", "Keywords for writing non-blocking code with Tasks"), ("Delegate", "A type-safe reference to a method"),
("Generics", "Types with parameters like List<T>"), ("Garbage collector", "Frees objects that are no longer used"),
("record", "A type with value-based equality, handy for data"), ("var", "Lets the compiler infer a local variable's type"),
]

LESSONS = [
dict(title="Programs and top-level statements", body=[
 "Modern C# (10 and later) lets you write statements directly in Program.cs, with no class or Main method. The compiler generates them for you. That's the style used in TropCode.",
 "Create a project with dotnet new console, run it with dotnet run. Common namespaces like System and System.Linq are imported automatically through implicit usings.",
 "Types you declare (classes, structs, records) go after the top-level statements in the same file, or in their own files."],
 code='// Program.cs\nConsole.WriteLine("Hello, TropCode!");\nvar dog = new Dog("Rex");\nConsole.WriteLine(dog.Speak());\n\nrecord Dog(string Name)\n{\n    public string Speak() => $"{Name}: Woof";\n}',
 points=["dotnet new console, then dotnet run", "Top-level statements replace static void Main", "Type declarations come after the statements", "C# is case-sensitive"]),
dict(title="Value types and reference types", body=[
 "Value types (int, double, bool, char, struct) hold their data directly and are copied on assignment. Reference types (class, string, arrays, List<T>) hold a reference, so two variables can share one object.",
 "Nullable value types add null: int? count = null. With nullable reference types enabled, string? marks a string that may be null and the compiler warns you before you dereference it."],
 code='int a = 1;\nint b = a;   // copy\nb = 2;       // a is still 1\n\nvar list1 = new List<int> { 1 };\nvar list2 = list1;  // same list\nlist2.Add(2);       // list1 has 2 items too\n\nint? maybe = null;\nConsole.WriteLine(maybe ?? 0);',
 points=["struct = copied, class = shared", "string is a reference type but behaves like a value", "T? allows null", "?? and ?. help handle null safely"]),
dict(title="Strings and formatting", body=[
 "Strings are immutable. Use interpolation ($\"...{x}...\") to build text, with format specifiers like {price:F2} or {n:N0}.",
 "== compares string contents in C#. For case-insensitive checks, use string.Equals(a, b, StringComparison.OrdinalIgnoreCase). Use StringBuilder for many appends in a loop."],
 code='decimal price = 3.5m;\nstring name = "Mango";\nConsole.WriteLine($"{name}: {price:F2}");\nConsole.WriteLine(name.ToUpper());\nConsole.WriteLine(name.Contains("go"));\nConsole.WriteLine(string.Join(", ", new[] { "a", "b" }));',
 points=["$\"...\" for interpolation", "== compares text", "decimal for money", "Length is a property"]),
dict(title="Control flow and loops", body=[
 "if/else, while, for and foreach work as you'd expect. foreach is the usual way to walk a collection.",
 "switch statements must not fall through: every section ends with break or return. Switch expressions (x switch { ... }) are a compact way to map values."],
 code='int score = 72;\nstring grade = score switch\n{\n    >= 90 => "A",\n    >= 70 => "B",\n    _ => "C"\n};\nforeach (var n in new[] { 1, 2, 3 })\n    Console.Write(n);',
 points=["No implicit fall-through in switch", "Switch expressions return a value", "foreach for collections", "Pattern matching: is, and, or, not"]),
dict(title="Collections and LINQ", body=[
 "List<T> is a growable list, Dictionary<TKey, TValue> maps keys to values and HashSet<T> keeps unique items.",
 "LINQ gives you a set of methods for querying any collection: Where, Select, OrderBy, GroupBy, Sum, Any, First. Queries are lazy until you enumerate them or call ToList()."],
 code='var people = new List<(string Name, int Age)>\n{\n    ("Ada", 36), ("Bo", 9), ("Cy", 15)\n};\nvar teens = people\n    .Where(p => p.Age >= 13)\n    .OrderBy(p => p.Name)\n    .Select(p => p.Name)\n    .ToList();\nConsole.WriteLine(string.Join(", ", teens));',
 points=["List, Dictionary, HashSet", "LINQ is lazy until enumerated", "ToList() takes a snapshot", "Use TryGetValue to read a Dictionary safely"]),
dict(title="Classes, properties and interfaces", body=[
 "Classes bundle state and behaviour. Properties ({ get; set; }) expose data with control over reading and writing. Constructors initialise objects.",
 "Interfaces define a contract; a class implements one with a colon. Records are compact types with value-based equality, ideal for data."],
 code='IShape s = new Circle { Radius = 2 };\nConsole.WriteLine(s.Area().ToString("F1"));\n\ninterface IShape { double Area(); }\nclass Circle : IShape\n{\n    public double Radius { get; init; }\n    public double Area() => Math.PI * Radius * Radius;\n}\nrecord Point(int X, int Y);',
 points=["Properties instead of public fields", "init allows setting only at creation", ": for inheritance and interfaces", "virtual/override for polymorphism"]),
]

DATA = dict(oracle=ORACLE, bugs=BUGS, blanks=BLANKS, order=ORDER, lightning=LIGHTNING, terms=TERMS, lessons=LESSONS)
