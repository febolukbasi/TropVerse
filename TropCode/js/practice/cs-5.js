/* Exercises for the C# path (see cs-1.js). */
(function () {
"use strict";
const { o, k, b, s, cs: add } = window.TropPractice;
const L = 'var l = new List<int> { 1, 2, 3, 4 };\n';
const J = 'Console.WriteLine(string.Join(",", l));';
add("u5l1", "Lambdas", [
o(1, L + 'l.RemoveAll(n => n > 2);\n' + J, ["1,2", "3,4", "1,2,3,4", "An error"], "RemoveAll drops the items where the lambda is true."),
o(2, L + 'l.ForEach(n => Console.Write(n * 2));', ["2468", "1234", "20", "8"], "ForEach runs the lambda on each item."),
o(3, 'Func<int, int> sq = x => x * x;\nConsole.WriteLine(sq(4));', ["16", "8", "4", "x * x"], "4 goes in and 4 times 4 comes out."),
k(1, L + 'l.ForEach(n ____ Console.Write(n));', "=>", "1234", "The arrow joins input and action."),
k(2, L + 'l.____(n => n % 2 == 0);\n' + J, "RemoveAll", "1,3", "RemoveAll removes the even numbers."),
b(1, "Arrow shape", "Print 4", 'Func<int, int> f = x -> x + 1;\nConsole.WriteLine(f(3));', 0, 'Func<int, int> f = x => x + 1;', "4", "C#'s arrow is =>."),
b(3, "Keep the big ones", "Print 3,4", L + 'l.RemoveAll(n => n > 2);\n' + J, 1, 'l.RemoveAll(n => n <= 2);', "3,4", "The lambda picks what to remove."),
s(2, "Double then drop", "Print 4", 'var l = new List<int> { 1, 2 };\nl = l.ConvertAll(n => n * 2);\nl.RemoveAll(n => n < 3);\n' + J, "4", "Doubling first changes which items are removed."),
]);
const W = 'var l = new List<string> { "pear", "fig", "apple" };\n';
add("u5l2", "Sorting", [
o(1, W + 'l.Sort();\nConsole.WriteLine(l[0]);', ["apple", "fig", "pear", "3"], "Text sorts alphabetically."),
o(2, W + 'Console.WriteLine(l.OrderBy(w => w.Length).First());', ["fig", "apple", "pear", "3"], "The shortest word comes first."),
o(3, W + 'l.OrderBy(w => w);\nConsole.WriteLine(l[0]);', ["pear", "apple", "fig", "An error"], "OrderBy makes a new sequence and leaves the list alone."),
k(1, W + 'l.____();\nConsole.WriteLine(l[0]);', "Sort", "apple", "Sort puts the list itself in order."),
k(2, W + 'Console.WriteLine(l.____(w => w.Length).First());', "OrderByDescending", "apple", "Descending puts the longest first."),
b(1, "Biggest first", "Print 9", 'var n = new[] { 4, 9, 2 };\nConsole.WriteLine(n.OrderBy(x => x).First());', 1, 'Console.WriteLine(n.OrderByDescending(x => x).First());', "9", "OrderBy goes from small to big."),
b(3, "Ties", "Print ab", 'var n = new[] { "b", "cc", "a" };\nvar r = n.OrderBy(x => x.Length);\nConsole.WriteLine(string.Concat(r.Take(2)));', 1, 'var r = n.OrderBy(x => x.Length).ThenBy(x => x);', "ab", "ThenBy decides between equal lengths."),
s(2, "Sort then take", "Print 7", 'var n = new List<int> { 7, 2 };\nn.Sort();\nint top = n[n.Count - 1];\nConsole.WriteLine(top);', "7", "Sort before reading the last item."),
]);
const N = 'int[] n = { 1, 2, 3, 4 };\n';
const P = x => 'Console.WriteLine(string.Join(",", ' + x + '));';
add("u5l3", "Where and Select", [
o(1, N + P('n.Where(x => x > 2)'), ["3,4", "1,2", "True,True", "An error"], "Where keeps what matches."),
o(2, N + P('n.Select(x => x * 10)'), ["10,20,30,40", "1,2,3,4", "100", "10"], "Select changes every item."),
o(3, N + 'n.Select(x => x + 1);\n' + P('n'), ["1,2,3,4", "2,3,4,5", "An error", "5"], "LINQ never changes the original."),
k(1, N + P('n.____(x => x % 2 == 0)'), "Where", "2,4", "Where keeps the evens."),
k(2, N + P('n.____(x => "#" + x)'), "Select", "#1,#2,#3,#4", "Select turns each number into text."),
b(1, "Right method", "Print 4", N + P('n.Select(x => x > 3)'), 1, P('n.Where(x => x > 3)'), "4", "Filtering is Where; Select would give True and False."),
b(3, "Order of steps", "Print 6,8", N + P('n.Where(x => x > 4).Select(x => x * 2)'), 1, P('n.Select(x => x * 2).Where(x => x > 4)'), "6,8", "Here the doubling has to happen first."),
s(2, "Pipeline", "Print 20", 'var a = new[] { 1, 2 };\nvar big = a.Where(x => x > 1);\nvar ten = big.Select(x => x * 10);\nConsole.WriteLine(ten.First());', "20", "Each step uses the one before."),
]);
add("u5l4", "Totals and groups", [
o(1, N + 'Console.WriteLine(n.Sum());', ["10", "4", "1234", "2.5"], "Sum adds them all."),
o(2, N + 'Console.WriteLine(n.Average());', ["2.5", "2", "3", "10"], "Average gives a double."),
o(3, 'var w = new[] { "a", "bb", "c" };\nforeach (var g in w.GroupBy(x => x.Length))\n    Console.Write($"{g.Key}:{g.Count()} ");', ["1:2 2:1 ", "1:1 2:2 ", "2:1 1:2 ", "3:3 "], "Two words have length 1 and one has length 2."),
k(1, N + 'Console.WriteLine(n.____());', "Max", "4", "Max finds the biggest."),
k(2, N + 'Console.WriteLine(n.____(x => x > 1));', "Count", "3", "Count can take a test."),
b(1, "Brackets", "Print 10", N + 'Console.WriteLine(n.Sum);', 1, 'Console.WriteLine(n.Sum());', "10", "Sum is a method, so it needs ()."),
b(3, "Sum of squares", "Print 30", N + 'Console.WriteLine(n.Sum() * n.Sum());', 1, 'Console.WriteLine(n.Sum(x => x * x));', "30", "Square each one before adding."),
s(2, "Big total", "Print 7", 'var a = new[] { 1, 3, 4 };\nvar big = a.Where(x => x > 2);\nint total = big.Sum();\nConsole.WriteLine(total);', "7", "Filter first, then add."),
]);
add("u5l5", "null", [
o(1, 'string? s = null;\nConsole.WriteLine(s ?? "none");', ["none", "null", "An error", "??"], "?? gives the right side when the left is null."),
o(2, 'string? s = null;\nConsole.WriteLine(s?.Length ?? 0);', ["0", "null", "An error", "4"], "?. stops at null, and ?? supplies 0."),
o(3, 'string? s = null;\nConsole.WriteLine(s!.Length);', ["An error", "0", "null", "-1"], "Reading from nothing throws."),
k(1, 'string? s = null;\nConsole.WriteLine(s ____ "empty");', "??", "empty", "?? is the fallback operator."),
k(2, 'string? s = ____;\nConsole.WriteLine(s == null);', "null", "True", "null means no value."),
b(1, "Guard it", "Print 0", 'string? s = null;\nConsole.WriteLine(s.Length);', 1, 'Console.WriteLine(s?.Length ?? 0);', "0", "?. avoids reading from null."),
b(3, "First match", "Print none", 'var l = new[] { "a" };\nstring r = l.First(x => x == "z");\nConsole.WriteLine(r);', 1, 'string r = l.FirstOrDefault(x => x == "z") ?? "none";', "none", "First throws when nothing matches."),
s(2, "Fill the blank", "Print guest", 'string? name = null;\nname ??= "guest";\nstring shown = name;\nConsole.WriteLine(shown);', "guest", "??= fills a value only when it is null."),
]);
add("u5l6", "Generics", [
o(1, 'T Same<T>(T x) => x;\n\nConsole.WriteLine(Same(5) + 1);', ["6", "51", "5", "An error"], "T becomes int, so this is maths."),
o(2, 'T Same<T>(T x) => x;\n\nConsole.WriteLine(Same("5") + 1);', ["51", "6", "5", "An error"], "T becomes string, so 1 is joined on."),
o(3, 'var b = new Box<int>();\nb.V = 3;\nConsole.WriteLine(b.V);\n\nclass Box<T> { public T? V; }', ["3", "0", "T", "An error"], "T is int for this box."),
k(1, 'T First<T>(List<____> l) => l[0];\n\nConsole.WriteLine(First(new List<int> { 4 }));', "T", "4", "The list holds whatever T is."),
k(2, 'var b = new Box<____>();\nb.V = "hi";\nConsole.WriteLine(b.V);\n\nclass Box<T> { public T? V; }', ["string", "object"], "hi", "Fill in the type the box should hold."),
b(1, "Declare T", "Print 2", 'T Last(T[] a) => a[a.Length - 1];\n\nConsole.WriteLine(Last(new[] { 1, 2 }));', 0, 'T Last<T>(T[] a) => a[a.Length - 1];', "2", "<T> after the name declares the stand-in."),
b(3, "Wrong box", "Print 8", 'var b = new Box<string>();\nb.V = 8;\nConsole.WriteLine(b.V);\nclass Box<T> { public T? V; }', 0, 'var b = new Box<int>();', "8", "A Box of string can't take a number."),
s(2, "Two boxes", "Print 9", 'var a = new List<int>();\na.Add(4);\na.Add(a[0] + 1);\nConsole.WriteLine(a.Sum());', "9", "The second value is made from the first."),
]);
add("u5l7", "Format", [
o(1, 'Console.WriteLine($"{2.5:F2}");', ["2.50", "2.5", "3", "2,50"], "F2 means two decimals."),
o(2, 'Console.WriteLine($"[{7,3}]");', ["[  7]", "[7  ]", "[007]", "[7,3]"], "A positive width lines up on the right."),
o(3, 'Console.WriteLine($"[{"a",-3}]");', ["[a  ]", "[  a]", "[a-3]", "[aaa]"], "A negative width lines up on the left."),
k(1, 'double p = 3;\nConsole.WriteLine($"{p:____}");', ["F1", "0.0", "N1"], "3.0", "One decimal place."),
k(2, 'int n = 5;\nConsole.WriteLine($"{n:____}");', ["D3", "000"], "005", "D3 pads a whole number with zeros."),
b(1, "Two places", "Print 1.20", 'double p = 1.2;\nConsole.WriteLine($"{p}:F2");', 1, 'Console.WriteLine($"{p:F2}");', "1.20", "The format goes inside the braces."),
b(3, "Round it", "Print 0.67", 'double r = 2 / 3;\nConsole.WriteLine($"{r:F2}");', 0, 'double r = 2.0 / 3;', "0.67", "int division gave 0 before formatting."),
s(2, "Receipt", "Print Tea 3.00", 'double price = 1.5;\nprice *= 2;\nstring line = $"Tea {price:F2}";\nConsole.WriteLine(line);', "Tea 3.00", "Finish the maths before building the line."),
]);
const D = 'var d = new DateOnly(2026, 1, 30);\n';
const F = '.ToString("yyyy-MM-dd")';
add("u5l8", "Dates", [
o(1, D + 'Console.WriteLine(d.AddDays(3)' + F + ');', ["2026-02-02", "2026-01-33", "2026-02-03", "2026-01-27"], "It rolls over into February."),
o(2, D + 'd.AddDays(1);\nConsole.WriteLine(d.Day);', ["30", "31", "1", "An error"], "AddDays returns a new date and leaves d alone."),
o(3, D + 'Console.WriteLine(d.AddMonths(1).Day);', ["28", "30", "2", "31"], "February 2026 ends on the 28th."),
k(1, D + 'Console.WriteLine(d.____);', "Year", "2026", "Year reads the year."),
k(2, D + 'Console.WriteLine(d.____(1).Day);', "AddDays", "31", "AddDays moves forward in the calendar."),
b(1, "Month first", "Print 2026-03-05", 'var d = new DateOnly(2026, 5, 3);\nConsole.WriteLine(d' + F + ');', 0, 'var d = new DateOnly(2026, 3, 5);', "2026-03-05", "The order is year, month, day."),
b(3, "Keep the result", "Print 31", D + 'd.AddDays(1);\nConsole.WriteLine(d.Day);', 1, 'd = d.AddDays(1);', "31", "Store the new date."),
s(2, "One week on", "Print 8", 'var d = new DateOnly(2026, 6, 1);\nvar later = d.AddDays(7);\nint day = later.Day;\nConsole.WriteLine(day);', "8", "Each line uses the one before."),
]);
const WF = 'File.WriteAllLines("a.txt", new[] { "x", "y" });\n';
add("u5l9", "Files", [
o(1, WF + 'Console.WriteLine(File.ReadAllLines("a.txt").Length);', ["2", "1", "4", "An error"], "Two lines were written."),
o(2, 'Console.WriteLine(File.Exists("nothing.txt"));', ["False", "True", "An error", "null"], "No file of that name has been made."),
o(3, WF + 'File.WriteAllText("a.txt", "z");\nConsole.WriteLine(File.ReadAllText("a.txt"));', ["z", "x", "xyz", "An error"], "Writing again replaces the file."),
k(1, WF + 'Console.WriteLine(File.____("a.txt")[1]);', "ReadAllLines", "y", "ReadAllLines gives an array of lines."),
k(2, 'File.WriteAllText("b.txt", "hi");\nConsole.WriteLine(File.____("b.txt"));', "Exists", "True", "Exists checks for the file."),
b(1, "Name it right", "Print hi", 'File.WriteAllText("b.txt", "hi");\nConsole.WriteLine(File.ReadAllText("c.txt"));', 1, 'Console.WriteLine(File.ReadAllText("b.txt"));', "hi", "Read the same file you wrote."),
b(3, "Add, don't replace", "Print ab", 'File.WriteAllText("c.txt", "a");\nFile.WriteAllText("c.txt", "b");\nConsole.WriteLine(File.ReadAllText("c.txt"));', 1, 'File.AppendAllText("c.txt", "b");', "ab", "AppendAllText adds to the end."),
s(2, "Round trip", "Print cat!", 'File.WriteAllText("d.txt", "cat");\nstring t = File.ReadAllText("d.txt");\nt += "!";\nConsole.WriteLine(t);', "cat!", "Write before you read."),
]);
const CK = 'void Check(int want, int got) => Console.WriteLine(want == got ? "ok" : "FAIL");\n\n';
add("u5l10", "Testing", [
o(1, CK + 'Check(4, 2 + 2);', ["ok", "FAIL", "4", "An error"], "Expected and actual match."),
o(2, CK + 'Check(3, 7 / 2);', ["ok", "FAIL", "3.5", "An error"], "7 / 2 is 3 with whole numbers."),
o(3, CK + 'int Half(int n) => n % 2;\n\nCheck(4, Half(8));', ["FAIL", "ok", "0", "An error"], "Half uses % instead of /, so the test catches it."),
k(1, CK + 'Check(____, Math.Abs(-6));', "6", "ok", "The expected value of Abs(-6) is 6."),
k(2, 'int a = 3;\nConsole.WriteLine(a ____ 3 ? "ok" : "FAIL");', ["==", "<=", ">="], "ok", "== compares expected with actual."),
b(1, "Fix the maths", "Print ok", CK + 'int Triple(int n) => n + 3;\n\nCheck(12, Triple(4));', 2, 'int Triple(int n) => n * 3;', "ok", "Triple means times three."),
b(3, "Off by one", "Print ok", CK + 'int Last(int[] a) => a[a.Length - 2];\n\nCheck(9, Last(new[] { 1, 5, 9 }));', 2, 'int Last(int[] a) => a[a.Length - 1];', "ok", "The last slot is Length - 1."),
s(2, "Count passes", "Print 4 passed", 'int passed = Math.Max(1, 2);\npassed += passed;\nstring r = passed + " passed";\nConsole.WriteLine(r);', "4 passed", "Work out the number before building the report."),
]);
})();
