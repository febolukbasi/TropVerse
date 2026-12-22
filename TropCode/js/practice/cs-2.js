/* Exercises for the C# path (see cs-1.js). */
(function () {
"use strict";
const { o, k, b, s, cs: add } = window.TropPractice;
const A = 'int[] a = { 5, 8, 2 };\n';
add("u2l1", "Arrays", [
o(1, A + 'Console.WriteLine(a[1]);', ["8", "5", "2", "An error"], "Slots count from 0, so a[1] is the second."),
o(2, A + 'Console.WriteLine(a.Length);', ["3", "2", "15", "An error"], "Length is the number of slots."),
o(3, A + 'Console.WriteLine(a[3]);', ["An error", "2", "0", "3"], "The last slot is a[2]. Slot 3 doesn't exist."),
k(1, A + 'Console.WriteLine(a[____]);', "0", "5", "The first slot is number 0."),
k(2, A + 'Console.WriteLine(a.____);', "Length", "3", "Arrays use Length for their size."),
b(1, "Last one", "Print 2", A + 'Console.WriteLine(a[3]);', 1, 'Console.WriteLine(a[2]);', "2", "The last index is Length - 1."),
b(3, "Change a slot", "Print 9", A + 'a[0] = 9;\nConsole.WriteLine(a[1]);', 2, 'Console.WriteLine(a[0]);', "9", "Read the same slot that was changed."),
s(2, "Copy across", "Print 7", 'int[] n = { 1, 2 };\nn[0] = 7;\nn[1] = n[0];\nConsole.WriteLine(n[1]);', "7", "Slot 0 must hold 7 before it is copied."),
]);
add("u2l2", "foreach", [
o(1, A + 'foreach (var x in a) Console.Write(x);', ["582", "15", "852", "258"], "foreach visits the slots in order."),
o(2, A + 'int sum = 0;\nforeach (var x in a) sum += x;\nConsole.WriteLine(sum);', ["15", "582", "2", "8"], "Each value is added to sum."),
o(3, A + 'foreach (var x in a)\n{\n    if (x > 4) Console.WriteLine(x);\n}', ["5\n8", "8", "2", "5\n8\n2"], "Only values above 4 are printed."),
k(1, A + 'foreach (var x ____ a) Console.Write(x);', "in", "582", "foreach reads each item in the array."),
k(2, A + '____ (var x in a) Console.Write(x);', "foreach", "582", "foreach loops over every item."),
b(1, "Total them", "Print 15", A + 'int sum = 0;\nforeach (var x in a) sum = x;\nConsole.WriteLine(sum);', 2, 'foreach (var x in a) sum += x;', "15", "Use += to keep a running total."),
b(3, "Smallest", "Print 2", A + 'int min = 0;\nforeach (var x in a)\n    if (x < min) min = x;\nConsole.WriteLine(min);', 1, 'int min = a[0];', "2", "Start from a real value, not 0."),
s(2, "Count up", "Print 7", 'int[] a = { 1, 2, 3 };\nint n = a[0];\nforeach (var x in a)\n    n += x;\nConsole.WriteLine(n);', "7", "The array comes first, then the start value, then the loop."),
]);
add("u2l3", "Array methods", [
o(1, 'int First(int[] n) => n[0];\n\n' + A + 'Console.WriteLine(First(a));', ["5", "8", "2", "An error"], "The method returns slot 0."),
o(2, 'void Zero(int[] n) { n[0] = 0; }\n\n' + A + 'Zero(a);\nConsole.WriteLine(a[0]);', ["0", "5", "An error", "8"], "A method gets the same array, so its change is kept."),
o(3, 'int Size(int[] n) => n.Length;\n\nConsole.WriteLine(Size(new[] { 1, 1, 1, 1 }));', ["4", "1", "3", "An error"], "The new array has four slots."),
k(1, 'int Size(____ n) => n.Length;\n\nConsole.WriteLine(Size(new[] { 1, 2 }));', ["int[]", "Array"], "2", "int[] means an array of whole numbers."),
k(2, 'int Last(int[] n) => n[n.Length - ____];\n\nConsole.WriteLine(Last(new[] { 4, 6 }));', "1", "6", "The last slot is Length - 1."),
b(1, "Return type", "Print 5", 'void Top(int[] n) => n[0];\n\nConsole.WriteLine(Top(new[] { 5 }));', 0, 'int Top(int[] n) => n[0];', "5", "A method that gives a number back must say int."),
b(3, "Return too soon", "Print 6", 'int Sum(int[] n)\n{\n    int t = 0;\n    foreach (var x in n) { t += x; return t; }\n    return t;\n}\n\nConsole.WriteLine(Sum(new[] { 1, 2, 3 }));', 3, '    foreach (var x in n) { t += x; }', "6", "Returning inside the loop stops after one round."),
s(2, "Make and measure", "Print 11", 'int[] n = new int[2];\nn[0] = 9;\nint total = n[0] + n.Length;\nConsole.WriteLine(total);', "11", "Fill the slot before adding it up."),
]);
const W = 'string w = "planet";\n';
add("u2l4", "Searching text", [
o(1, W + 'Console.WriteLine(w[0]);', ["p", "l", "planet", "0"], "w[0] is the first character."),
o(2, W + 'Console.WriteLine(w.Substring(2, 3));', ["ane", "lan", "net", "an"], "Start at position 2 and take 3 characters."),
o(3, W + 'Console.WriteLine(w.IndexOf("z"));', ["-1", "0", "An error", "False"], "IndexOf gives -1 when it finds nothing."),
k(1, W + 'Console.WriteLine(w.____("pla"));', ["StartsWith", "Contains"], "True", "StartsWith checks the beginning."),
k(2, W + 'Console.WriteLine(w.____("net"));', ["IndexOf", "LastIndexOf"], "3", "IndexOf gives the position where it starts."),
b(1, "One letter", "Print True", W + "Console.WriteLine(w.Contains('pl'));", 1, 'Console.WriteLine(w.Contains("pl"));', "True", "Single quotes hold exactly one character."),
b(3, "The ending", "Print net", W + 'Console.WriteLine(w.Substring(3, 6));', 1, 'Console.WriteLine(w.Substring(3, 3));', "net", "The second number is how many characters, not where to stop."),
s(2, "Cut and shout", "Print PLAN", W + 'string cut = w.Substring(0, 4);\nstring loud = cut.ToUpper();\nConsole.WriteLine(loud);', "PLAN", "Each string is made from the one before."),
]);
const SB = 'using System.Text;\n\nvar sb = new StringBuilder();\n';
add("u2l5", "StringBuilder", [
o(1, SB + 'sb.Append("a");\nsb.Append("b");\nConsole.WriteLine(sb);', ["ab", "ba", "a b", "b"], "Append adds to the end."),
o(2, SB + 'for (int i = 0; i < 3; i++) sb.Append(i);\nConsole.WriteLine(sb.ToString());', ["012", "123", "3", "0 1 2"], "Each number is appended as text."),
o(3, SB + 'sb.Append("abc");\nConsole.WriteLine(sb.Length);', ["3", "1", "0", "An error"], "Length counts the characters collected so far."),
k(1, SB + 'sb.____("Hi");\nConsole.WriteLine(sb);', "Append", "Hi", "Append adds text to the builder."),
k(2, 'using System.Text;\n\nvar sb = ____ StringBuilder();\nsb.Append(5);\nConsole.WriteLine(sb);', "new", "5", "new makes the object."),
b(1, "Wrong name", "Print xy", SB + 'sb.Add("xy");\nConsole.WriteLine(sb);', 3, 'sb.Append("xy");', "xy", "StringBuilder uses Append."),
b(3, "Missing using", "Print ok", '// build it\nvar sb = new StringBuilder();\nsb.Append("ok");\nConsole.WriteLine(sb);', 0, 'using System.Text;', "ok", "StringBuilder lives in System.Text."),
s(2, "Build a word", "Print acb", 'var sb = new System.Text.StringBuilder();\nsb.Append("ab");\nsb.Replace("a", "c");\nsb.Insert(0, "a");\nConsole.WriteLine(sb);', "acb", "Each change works on the text left by the one before."),
]);
const L = 'var l = new List<string> { "a", "b" };\n';
add("u2l6", "Lists", [
o(1, L + 'l.Add("c");\nConsole.WriteLine(l.Count);', ["3", "2", "4", "c"], "Add makes the list one longer."),
o(2, L + 'l.Remove("a");\nConsole.WriteLine(l[0]);', ["b", "a", "An error", "0"], "After removing a, b moves to slot 0."),
o(3, L + 'l.Insert(0, "z");\nConsole.WriteLine(string.Join("", l));', ["zab", "abz", "azb", "zb"], "Insert puts the item at that position."),
k(1, L + 'l.____("c");\nConsole.WriteLine(string.Join("", l));', "Add", "abc", "Add puts an item on the end."),
k(2, L + 'Console.WriteLine(l.____);', "Count", "2", "A list uses Count, not Length."),
b(1, "Size of a list", "Print 2", L + 'Console.WriteLine(l.Length);', 1, 'Console.WriteLine(l.Count);', "2", "Lists have Count. Arrays have Length."),
b(3, "Is it there", "Print True", L + 'Console.WriteLine(l.Contains("B"));', 1, 'Console.WriteLine(l.Contains("b"));', "True", "Capital and small letters are different."),
s(2, "Shopping", "Print eggs0", 'var bag = new List<string> { "milk" };\nbag.Add("eggs");\nstring last = bag[1];\nbag.Clear();\nConsole.WriteLine(last + bag.Count);', "eggs0", "Copy the item out before clearing the list."),
]);
const D = 'var d = new Dictionary<string, int> { ["a"] = 1, ["b"] = 2 };\n';
add("u2l7", "Dictionaries", [
o(1, D + 'Console.WriteLine(d["b"]);', ["2", "1", "b", "An error"], "The key b holds 2."),
o(2, D + 'd["a"] = 5;\nConsole.WriteLine(d.Count);', ["2", "3", "5", "1"], "Setting an existing key changes it and adds nothing."),
o(3, D + 'Console.WriteLine(d["z"]);', ["An error", "0", "z", "-1"], "Reading a missing key throws an exception."),
k(1, D + 'Console.WriteLine(d.____("a"));', "ContainsKey", "True", "ContainsKey checks whether a key is there."),
k(2, D + 'd["c"] ____ 3;\nConsole.WriteLine(d.Count);', "=", "3", "Assigning to a new key adds it."),
b(1, "Key type", "Print 1", D + 'Console.WriteLine(d[a]);', 1, 'Console.WriteLine(d["a"]);', "1", "Text keys need quotes."),
b(3, "Safe count", "Print 1", D + 'd["x"]++;\nConsole.WriteLine(d["x"]);', 1, 'd["x"] = d.GetValueOrDefault("x") + 1;', "1", "You can't add to a key that isn't there yet."),
s(2, "Stock check", "Print 7", 'var stock = new Dictionary<string, int>();\nstock["tea"] = 4;\nstock["tea"] += 3;\nConsole.WriteLine(stock["tea"]);', "7", "Set the key before adding to it."),
]);
add("u2l8", "switch", [
o(1, 'int n = 2;\nvar r = n switch { 1 => "one", 2 => "two", _ => "many" };\nConsole.WriteLine(r);', ["two", "one", "many", "2"], "The case that matches 2 is picked."),
o(2, 'int n = 9;\nvar r = n switch { 1 => "one", 2 => "two", _ => "many" };\nConsole.WriteLine(r);', ["many", "9", "two", "An error"], "_ catches everything else."),
o(3, 'int age = 8;\nvar r = age switch { < 13 => "child", < 20 => "teen", _ => "adult" };\nConsole.WriteLine(r);', ["child", "teen", "adult", "child\nteen"], "The first pattern that fits wins."),
k(1, 'int n = 5;\nConsole.WriteLine(n switch { 5 ____ "five", _ => "?" });', "=>", "five", "=> joins a case to its value."),
k(2, 'int n = 7;\nConsole.WriteLine(n switch { 6 ____ 7 => "weekend", _ => "week" });', "or", "weekend", "or lets one case match several values."),
b(1, "Catch the rest", "Print other", 'int n = 4;\nvar r = n switch { 1 => "one", default => "other" };\nConsole.WriteLine(r);', 1, 'var r = n switch { 1 => "one", _ => "other" };', "other", "A switch expression uses _ for the rest."),
b(3, "Narrow first", "Print small", 'int n = 3;\nvar r = n switch { > 0 => "positive", 3 => "small", _ => "none" };\nConsole.WriteLine(r);', 1, 'var r = n switch { 3 => "small", > 0 => "positive", _ => "none" };', "small", "A wider case above hides the one below, and C# refuses it."),
s(2, "Pick a price", "Print 5", 'string size = "S";\nsize = size.ToLower();\nint price = size switch { "s" => 3, _ => 9 };\nprice += 2;\nConsole.WriteLine(price);', "5", "Lower the text before matching it."),
]);
add("u2l9", "Parsing and Math", [
o(1, 'Console.WriteLine(int.Parse("7") + 1);', ["8", "71", "7", "An error"], "Parse gives a real number."),
o(2, 'Console.WriteLine("7" + 1);', ["71", "8", "An error", "7 1"], "Text plus a number joins them."),
o(3, 'Console.WriteLine(int.TryParse("abc", out int n));\nConsole.WriteLine(n);', ["False\n0", "True\n0", "An error", "False\nabc"], "TryParse says False and leaves 0 instead of crashing."),
k(1, 'Console.WriteLine(Math.____(4, 9));', "Max", "9", "Max picks the bigger one."),
k(2, 'Console.WriteLine(int.____("12") * 2);', "Parse", "24", "int.Parse turns text into a number."),
b(1, "Text number", "Print 15", 'string t = "10";\nConsole.WriteLine(t + 5);', 1, 'Console.WriteLine(int.Parse(t) + 5);', "15", "Turn the text into a number first."),
b(3, "Square root", "Print 4", 'int n = 16;\nint r = Math.Sqrt(n);\nConsole.WriteLine(r);', 1, 'double r = Math.Sqrt(n);', "4", "Math.Sqrt gives a double."),
s(2, "Distance", "Print 3", 'int a = int.Parse("4");\nint b = a + 3;\nint gap = Math.Abs(a - b);\nConsole.WriteLine(gap);', "3", "Abs drops the minus sign."),
]);
add("u2l10", "ReadLine", [
o(1, 'string? s = Console.ReadLine();\nConsole.WriteLine(s == null);', ["True", "False", "An error", "null"], "With nothing to read, ReadLine gives null."),
o(2, 'string s = Console.ReadLine() ?? "none";\nConsole.WriteLine(s);', ["none", "An error", "??", "null"], "?? supplies a value when there is no input."),
o(3, 'int n = int.Parse(Console.ReadLine() ?? "3");\nConsole.WriteLine(n * n);', ["9", "33", "3", "An error"], "The fallback text 3 is parsed and squared."),
k(1, 'string s = Console.____() ?? "empty";\nConsole.WriteLine(s);', "ReadLine", "empty", "ReadLine reads a typed line."),
k(2, 'string s = Console.ReadLine() ____ "guest";\nConsole.WriteLine(s);', "??", "guest", "?? gives the right side when the left is null."),
b(1, "Brackets", "Print hi", 'string s = Console.ReadLine ?? "hi";\nConsole.WriteLine(s);', 0, 'string s = Console.ReadLine() ?? "hi";', "hi", "A method call needs ()."),
b(3, "Read a number", "Print 6", 'int n = Console.ReadLine() ?? "5";\nConsole.WriteLine(n + 1);', 0, 'int n = int.Parse(Console.ReadLine() ?? "5");', "6", "ReadLine gives text, so parse it."),
s(2, "Greet", "Print Hello guest!", 'string name = Console.ReadLine() ?? "guest";\nstring line = "Hello " + name;\nline += "!";\nConsole.WriteLine(line);', "Hello guest!", "Read the name, build the line, then finish it."),
]);
})();
