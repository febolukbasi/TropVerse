/* Exercises for the Java path (see java-1.js). */
(function () {
"use strict";
const { o, k, b, s, java: add } = window.TropPractice;


const L = 'List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));\n';
add("u5l1", "Lambdas", [
o(1, L + 'l.removeIf(n -> n > 2);\nSystem.out.println(l);', ["[1, 2]", "[3, 4]", "[1, 2, 3, 4]", "An error"], "removeIf drops the items where the lambda is true."),
o(2, L + 'l.forEach(n -> System.out.print(n * 2));', ["2468", "1234", "20", "[2, 4, 6, 8]"], "forEach runs the lambda on each item."),
o(3, L + 'l.replaceAll(n -> n * n);\nSystem.out.println(l.get(3));', ["16", "4", "9", "An error"], "Every item is squared in place."),
k(1, L + 'l.forEach(n ____ System.out.print(n));', "->", "1234", "The arrow joins input and action."),
k(2, L + 'l.____(n -> n % 2 == 0);\nSystem.out.println(l);', "removeIf", "[1, 3]", "removeIf removes the even numbers."),
b(1, "Arrow shape", "Print ab", 'List.of("a", "b").forEach(x => System.out.print(x));', 0, 'List.of("a", "b").forEach(x -> System.out.print(x));', "ab", "Java's arrow is ->."),
b(3, "Keep the big ones", "Print [3, 4]", L + 'l.removeIf(n -> n > 2);\nSystem.out.println(l);', 1, 'l.removeIf(n -> n <= 2);', "[3, 4]", "The lambda picks what to remove."),
s(2, "Double then drop", "Print [4]", 'List<Integer> l = new ArrayList<>(List.of(1, 2));\nl.replaceAll(n -> n * 2);\nl.removeIf(n -> n < 3);\nSystem.out.println(l);', "[4]", "Doubling first changes which items are removed."),
]);
const D = 'List<String> l = new ArrayList<>(List.of("pear", "fig", "apple"));\n';
add("u5l2", "Sorting", [
o(1, D + 'Collections.sort(l);\nSystem.out.println(l);', ["[apple, fig, pear]", "[fig, pear, apple]", "[pear, fig, apple]", "An error"], "Text sorts alphabetically."),
o(2, D + 'l.sort(Comparator.comparing(String::length));\nSystem.out.println(l.get(0));', ["fig", "apple", "pear", "3"], "The shortest word comes first."),
o(3, D + 'l.sort(Comparator.reverseOrder());\nSystem.out.println(l);', ["[pear, fig, apple]", "[apple, fig, pear]", "[apple, pear, fig]", "An error"], "reverseOrder goes from z to a."),
k(1, D + 'Collections.____(l);\nSystem.out.println(l.get(0));', "sort", "apple", "sort puts the list in order."),
k(2, D + 'l.sort(Comparator.comparing(String::length).____());\nSystem.out.println(l.get(0));', "reversed", "apple", "reversed puts the longest first."),
b(1, "Fixed lists", "Print [1, 2]", 'List<Integer> n = List.of(2, 1);\nCollections.sort(n);\nSystem.out.println(n);', 0, 'List<Integer> n = new ArrayList<>(List.of(2, 1));', "[1, 2]", "A List.of list can't be reordered."),
b(3, "Biggest first", "Print [9, 4]", 'List<Integer> n = new ArrayList<>(List.of(4, 9));\nn.sort((a, c) -> a - c);\nSystem.out.println(n);', 1, 'n.sort((a, c) -> c - a);', "[9, 4]", "Swap the two to reverse the order."),
s(2, "Sort then take", "Print 7", 'List<Integer> n = new ArrayList<>(List.of(7, 2));\nCollections.sort(n);\nint top = n.get(n.size() - 1);\nSystem.out.println(top);', "7", "Sort before reading the last item."),
]);
const N = 'List<Integer> l = List.of(1, 2, 3, 4);\n';
add("u5l3", "filter and map", [
o(1, N + 'System.out.println(l.stream().filter(n -> n > 2).toList());', ["[3, 4]", "[1, 2]", "[true, true]", "An error"], "filter keeps what matches."),
o(2, N + 'System.out.println(l.stream().map(n -> n * 10).toList());', ["[10, 20, 30, 40]", "[1, 2, 3, 4]", "100", "[10]"], "map changes every item."),
o(3, N + 'l.stream().map(n -> n + 1).toList();\nSystem.out.println(l);', ["[1, 2, 3, 4]", "[2, 3, 4, 5]", "[]", "An error"], "Streams never change the original."),
k(1, N + 'System.out.println(l.stream().____(n -> n % 2 == 0).toList());', "filter", "[2, 4]", "filter keeps the evens."),
k(2, N + 'System.out.println(l.stream().____(n -> "#" + n).toList());', "map", "[#1, #2, #3, #4]", "map turns each number into text."),
b(1, "Start a stream", "Print [4]", N + 'System.out.println(l.filter(n -> n > 3).toList());', 1, 'System.out.println(l.stream().filter(n -> n > 3).toList());', "[4]", "filter belongs to the stream, not the list."),
b(3, "Order of steps", "Print [6, 8]", N + 'System.out.println(l.stream().filter(n -> n > 4).map(n -> n * 2).toList());', 1, 'System.out.println(l.stream().map(n -> n * 2).filter(n -> n > 4).toList());', "[6, 8]", "Here the doubling has to happen first."),
s(2, "Pipeline", "Print [20]", 'var st = List.of(1, 2).stream()\n    .filter(n -> n > 1)\n    .map(n -> n * 10);\nSystem.out.println(st.toList());', "[20]", "A stream is built step by step, then collected."),
]);
add("u5l4", "Stream totals", [
o(1, N + 'System.out.println(l.stream().mapToInt(n -> n).sum());', ["10", "4", "1234", "An error"], "sum adds them all."),
o(2, N + 'System.out.println(l.stream().filter(n -> n > 1).count());', ["3", "9", "4", "2"], "count says how many are left."),
o(3, 'System.out.println(Stream.of("a", "b").collect(Collectors.joining("-")));', ["a-b", "ab", "-a-b", "[a, b]"], "joining puts the separator between items."),
k(1, N + 'System.out.println(l.stream().mapToInt(n -> n).____());', "sum", "10", "sum adds numbers."),
k(2, N + 'System.out.println(l.stream().____());', "count", "4", "count counts the items."),
b(1, "Numbers first", "Print 10", N + 'System.out.println(l.stream().sum());', 1, 'System.out.println(l.stream().mapToInt(n -> n).sum());', "10", "sum needs a stream of ints."),
b(3, "Biggest value", "Print 4", N + 'System.out.println(l.stream().mapToInt(n -> n).max());', 1, 'System.out.println(l.stream().mapToInt(n -> n).max().getAsInt());', "4", "max gives an Optional, so take the number out."),
s(2, "Join the names", "Print A+B", 'Stream<String> t = Stream.of("a", "b");\nt = t.map(String::toUpperCase);\nString r = t.collect(Collectors.joining("+"));\nSystem.out.println(r);', "A+B", "Make the stream, change it, then collect."),
]);
add("u5l5", "Optional", [
o(1, 'Optional<String> x = Optional.of("a");\nSystem.out.println(x.isPresent());', ["true", "false", "a", "An error"], "There is a value inside."),
o(2, 'Optional<String> x = Optional.empty();\nSystem.out.println(x.orElse("none"));', ["none", "null", "Optional.empty", "An error"], "orElse supplies the fallback."),
o(3, 'System.out.println(Optional.of(5).map(n -> n + 1));', ["Optional[6]", "6", "Optional[5]", "An error"], "map works inside the box."),
k(1, 'Optional<String> x = Optional.empty();\nSystem.out.println(x.____("zz"));', "orElse", "zz", "orElse is used when it is empty."),
k(2, 'Optional<Integer> x = Optional.of(3);\nSystem.out.println(x.____());', ["get", "orElseThrow"], "3", "Take the value out when you know it is there."),
b(1, "Unwrap it", "Print 3", 'Optional<Integer> x = Optional.of(3);\nint n = x;\nSystem.out.println(n);', 1, 'int n = x.get();', "3", "The box is not the number."),
b(3, "Empty box", "Print 0", 'Optional<Integer> x = Optional.empty();\nSystem.out.println(x.get());', 1, 'System.out.println(x.orElse(0));', "0", "get on an empty box fails."),
s(2, "Find first", "Print bo", 'var names = List.of("al", "bo");\nvar hit = names.stream().filter(n -> n.startsWith("b")).findFirst();\nString r = hit.orElse("-");\nSystem.out.println(r);', "bo", "Search, unwrap, then print."),
]);
const B = 'class Box<T> {\n    T v;\n    Box(T v) { this.v = v; }\n}\n// in main:\n';
add("u5l6", "Generics", [
o(1, B + 'System.out.println(new Box<>("map").v);', ["map", "T", "Box", "An error"], "T becomes String here."),
o(2, B + 'Box<Integer> x = new Box<>(2);\nSystem.out.println(x.v + 3);', ["5", "23", "2", "An error"], "The value is an Integer, so it adds."),
o(3, B + 'Box<Integer> x = new Box<>("2");\nSystem.out.println(x.v);', ["An error", "2", "null", "0"], "A Box<Integer> won't take text."),
k(1, 'class Box<____> {\n    T v;\n}\n// in main:\nSystem.out.println(new Box<String>().v);', "T", "null", "T is the stand-in type."),
k(2, B + 'Box<____> x = new Box<>(9);\nSystem.out.println(x.v);', ["Integer", "Object", "Number"], "9", "Type arguments must be classes."),
b(1, "No int here", "Print 4", B + 'Box<int> x = new Box<>(4);\nSystem.out.println(x.v);', 5, 'Box<Integer> x = new Box<>(4);', "4", "Use Integer inside angle brackets."),
b(3, "Keep the type", "Print 2", B + 'Box x = new Box<>("ab");\nString t = x.v;\nSystem.out.println(t.length());', 5, 'Box<String> x = new Box<>("ab");', "2", "Without <String> the value is just an Object."),
s(2, "Box to box", "Print a1", 'record Box<T>(T v) {}\nBox<String> a = new Box<>("a");\nBox<String> c = new Box<>(a.v() + 1);\nSystem.out.println(c.v());', "a1", "The second box is built from the first."),
]);
add("u5l7", "Formatting", [
o(1, 'System.out.printf("%.2f", 3.14159);', ["3.14", "3.1", "3.14159", "3"], "%.2f keeps two decimals."),
o(2, 'System.out.printf("%s is %d", "Al", 30);', ["Al is 30", "%s is %d", "30 is Al", "An error"], "Values fill the gaps in order."),
o(3, 'System.out.println(String.format("[%4d]", 7));', ["[   7]", "[7]", "[7   ]", "[0007]"], "%4d pads to four characters."),
k(1, 'System.out.printf("%____", 12);', "d", "12", "%d is for whole numbers."),
k(2, 'System.out.printf("%.____f", 2.5);', "3", "2.500", "The digit sets the decimal places."),
b(1, "Right letter", "Print 9", 'System.out.printf("%d", "9");', 0, 'System.out.printf("%s", "9");', "9", "%d needs a number; %s takes text."),
b(3, "Money", "Print 5.00", 'int price = 5;\nSystem.out.printf("%.2f", price);', 1, 'System.out.printf("%.2f", (double) price);', "5.00", "%f needs a double, not an int."),
s(2, "Build a line", "Print Tea: 2.50", 'String n = "Tea";\nString label = n + ":";\nString line = String.format("%s %.2f", label, 2.5);\nSystem.out.println(line);', "Tea: 2.50", "Values come first, then the text, then print."),
]);
const T = 'LocalDate d = LocalDate.of(2026, 1, 30);\n';
add("u5l8", "Dates", [
o(1, T + 'System.out.println(d);', ["2026-01-30", "30/01/2026", "2026, 1, 30", "An error"], "Dates print as year-month-day."),
o(2, T + 'System.out.println(d.plusDays(3));', ["2026-02-02", "2026-01-33", "2026-01-30", "2026-04-30"], "It rolls into February."),
o(3, T + 'System.out.println(d.plusMonths(1));', ["2026-02-28", "2026-02-30", "2026-03-02", "An error"], "February has no 30th, so it uses the last day."),
k(1, T + 'System.out.println(d.get____());', "Year", "2026", "getYear reads the year."),
k(2, T + 'System.out.println(d.____(1));', "plusDays", "2026-01-31", "plusDays moves forward."),
b(1, "Keep the new date", "Print 2026-01-31", T + 'd.plusDays(1);\nSystem.out.println(d);', 1, 'd = d.plusDays(1);', "2026-01-31", "Dates never change; store the result."),
b(3, "No such day", "Print 2026-02-28", 'LocalDate d = LocalDate.of(2026, 2, 29);\nSystem.out.println(d);', 0, 'LocalDate d = LocalDate.of(2026, 2, 28);', "2026-02-28", "2026 is not a leap year."),
s(2, "A week later", "Print false", 'LocalDate a = LocalDate.of(2026, 5, 1);\nLocalDate c = a.plusWeeks(1);\nboolean early = c.isBefore(a);\nSystem.out.println(early);', "false", "Each value depends on the one above."),
]);
const Fi = 'java.nio.file.Path p = java.nio.file.Files.createTempFile("t", ".txt");\n';
add("u5l9", "Files", [
o(1, Fi + 'java.nio.file.Files.writeString(p, "hi");\nSystem.out.println(java.nio.file.Files.readString(p));', ["hi", "t.txt", "An error", "null"], "Read back what was written."),
o(2, Fi + 'java.nio.file.Files.write(p, List.of("a", "b"));\nSystem.out.println(java.nio.file.Files.readAllLines(p).size());', ["2", "1", "4", "0"], "Each list item is written as a line."),
o(3, Fi + 'java.nio.file.Files.writeString(p, "one");\njava.nio.file.Files.writeString(p, "two");\nSystem.out.println(java.nio.file.Files.readString(p));', ["two", "onetwo", "one", "An error"], "writeString replaces the file's contents."),
k(1, Fi + 'java.nio.file.Files.____(p, "ok");\nSystem.out.println(java.nio.file.Files.readString(p));', "writeString", "ok", "writeString saves text."),
k(2, Fi + 'java.nio.file.Files.writeString(p, "x");\nSystem.out.println(java.nio.file.Files.____(p));', "exists", "true", "exists asks whether the file is there."),
b(1, "Read it all", "Print yo", Fi + 'java.nio.file.Files.writeString(p, "yo");\nSystem.out.println(p);', 2, 'System.out.println(java.nio.file.Files.readString(p));', "yo", "Printing the path shows its name, not its text."),
b(3, "Add, don\'t replace", "Print ab", Fi + 'java.nio.file.Files.writeString(p, "a");\njava.nio.file.Files.writeString(p, "b");\nSystem.out.println(java.nio.file.Files.readString(p));', 2, 'java.nio.file.Files.writeString(p, "b", java.nio.file.StandardOpenOption.APPEND);', "ab", "APPEND adds to the end."),
s(2, "Save and load", "Print 3", Fi + 'java.nio.file.Files.writeString(p, "abc");\nString t = java.nio.file.Files.readString(p);\nSystem.out.println(t.length());', "3", "Make the file, write, read, then use."),
]);
const Q = 'static int twice(int n) {\n    return n + n;\n}\n// in main:\n';
add("u5l10", "Testing", [
o(1, Q + 'System.out.println(twice(4) == 8 ? "ok" : "FAIL");', ["ok", "FAIL", "8", "An error"], "The result matches what we expect."),
o(2, Q + 'System.out.println(twice(3) == 9 ? "ok" : "FAIL");', ["FAIL", "ok", "6", "9"], "twice(3) is 6, so this test is wrong or the method is."),
o(3, Q + 'int passed = 0;\nif (twice(0) == 0) passed++;\nif (twice(-1) == -2) passed++;\nSystem.out.println(passed);', ["2", "1", "0", "An error"], "Test zero and negatives too."),
k(1, Q + 'System.out.println(twice(5) ____ 10);', "==", "true", "A test compares got with want."),
k(2, Q + 'System.out.println(twice(____));', "6", "12", "Choose the input that gives the expected answer."),
b(1, "Fix the method", "Print ok", 'static int half(int n) {\n    return n * 2;\n}\n// in main:\nSystem.out.println(half(8) == 4 ? "ok" : "FAIL");', 1, '    return n / 2;', "ok", "The test showed that half was doubling."),
b(3, "Fix the test", "Print ok", Q + 'System.out.println(twice(7) == 15 ? "ok" : "FAIL");', 4, 'System.out.println(twice(7) == 14 ? "ok" : "FAIL");', "ok", "Sometimes the expected value is the mistake."),
s(2, "Arrange, act, check", "Print true", 'int input = 4;\nint got = input * input;\nboolean pass = got == 16;\nSystem.out.println(pass);', "true", "Set up, run, compare, report."),
]);
})();
