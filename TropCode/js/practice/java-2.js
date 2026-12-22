/* Exercises for the Java path (see java-1.js). */
(function () {
"use strict";
const { o, k, b, s, java: add } = window.TropPractice;


add("u2l1", "Arrays", [
o(1, 'int[] a = {4, 7, 9};\nSystem.out.println(a[1]);', ["7", "4", "9", "An error"], "Positions start at 0, so 1 is the second item."),
o(2, 'int[] a = new int[3];\na[0] = 5;\nSystem.out.println(a[0] + a[1] + " " + a.length);', ["5 3", "50 3", "5 1", "An error"], "New int arrays are filled with zeros."),
o(3, 'int[] a = {1, 2, 3};\nint[] c = a;\nc[0] = 9;\nSystem.out.println(a[0]);', ["9", "1", "0", "An error"], "Both names point to the same array."),
k(1, 'int[] a = {2, 4, 6};\nSystem.out.println(a.____);', "length", "3", "Arrays use length with no brackets."),
k(2, 'int[] a = ____ int[4];\nSystem.out.println(a.length);', "new", "4", "new creates an array of that size."),
b(1, "Past the end", "Print 30", 'int[] a = {10, 20, 30};\nSystem.out.println(a[3]);', 1, 'System.out.println(a[2]);', "30", "The last position is length - 1."),
b(3, "Wrong brackets", "Print 8", 'int[] a = (5, 8);\nSystem.out.println(a[1]);', 0, 'int[] a = {5, 8};', "8", "Array values go in curly braces."),
s(2, "Change then read", "Print 12", 'int[] a = {5, 6};\na[0] = a[1];\na[1] = a[0] * 2;\nSystem.out.println(a[1]);', "12", "The second line must copy before the third doubles."),
]);
add("u2l2", "Array loops", [
o(1, 'int[] a = {3, 1, 2};\nfor (int n : a) System.out.print(n);', ["312", "123", "6", "213"], "for-each visits items in their stored order."),
o(2, 'int[] a = {2, 5, 8};\nint sum = 0;\nfor (int n : a) sum += n;\nSystem.out.println(sum);', ["15", "8", "3", "258"], "Every value is added to sum."),
o(3, 'int[] a = {1, 2};\nfor (int n : a) n = n * 10;\nSystem.out.println(a[0] + a[1]);', ["3", "30", "1020", "An error"], "n is only a copy; the array doesn't change."),
k(1, 'int[] a = {1, 2, 3};\nfor (int n ____ a) System.out.print(n);', ":", "123", "The colon reads as 'in'."),
k(2, 'int[] a = {9, 8};\nfor (int i = 0; i < a.____; i++) System.out.print(a[i]);', "length", "98", "Loop while i is below the length."),
b(1, "One too far", "Print 456", 'int[] a = {4, 5, 6};\nfor (int i = 0; i <= a.length; i++) System.out.print(a[i]);', 1, 'for (int i = 0; i < a.length; i++) System.out.print(a[i]);', "456", "<= runs past the last position."),
b(3, "Count the big ones", "Print 2", 'int[] a = {3, 12, 15};\nint big = 0;\nfor (int n : a) {\n    if (n > 10) big = 1;\n}\nSystem.out.println(big);', 3, '    if (n > 10) big++;', "2", "Setting to 1 never counts past one."),
s(2, "Start from the first", "Print 10", 'int[] a = {3, 4};\nint t = a[0];\nfor (int n : a) t += n;\nSystem.out.println(t);', "10", "t needs the array first, then the loop adds to it."),
]);
add("u2l3", "Array methods", [
o(1, 'static int first(int[] a) {\n    return a[0];\n}\n// in main:\nSystem.out.println(first(new int[] {8, 9}));', ["8", "9", "0", "An error"], "The method returns the first item."),
o(2, 'static void zero(int[] a) {\n    a[0] = 0;\n}\n// in main:\nint[] n = {5, 6};\nzero(n);\nSystem.out.println(n[0]);', ["0", "5", "6", "An error"], "The method gets the same array, so changes stay."),
o(3, 'static int low(int[] a) {\n    int m = 0;\n    for (int n : a) if (n < m) m = n;\n    return m;\n}\n// in main:\nSystem.out.println(low(new int[] {4, 2, 7}));', ["0", "2", "4", "7"], "Starting at 0 is a bug: no item is smaller."),
k(1, 'static int size(int[] a) {\n    return a.____;\n}\n// in main:\nSystem.out.println(size(new int[] {1, 1}));', "length", "2", "length gives the number of items."),
k(2, 'System.out.println(Math.____(3, 11));', "max", "11", "Math.max picks the bigger number."),
b(1, "Sum them", "Print 6", 'static int sum(int[] a) {\n    int t = 0;\n    for (int n : a) t = n;\n    return t;\n}\n// in main:\nSystem.out.println(sum(new int[] {1, 2, 3}));', 2, '    for (int n : a) t += n;', "6", "t = n forgets everything before."),
b(3, "Biggest of negatives", "Print -2", 'static int max(int[] a) {\n    int m = 0;\n    for (int n : a) if (n > m) m = n;\n    return m;\n}\n// in main:\nSystem.out.println(max(new int[] {-5, -2}));', 1, '    int m = a[0];', "-2", "Start with a real item, not 0."),
s(2, "Sort and take", "Print 9", 'int[] a = {4, 9, 1};\nArrays.sort(a);\nint top = a[a.length - 1];\nSystem.out.println(top);', "9", "After sorting, the biggest is last."),
]);
add("u2l4", "String methods", [
o(1, 'String s = "tropic";\nSystem.out.println(s.charAt(0));', ["t", "r", "c", "tropic"], "charAt(0) is the first character."),
o(2, 'String s = "holiday";\nSystem.out.println(s.substring(0, 4));', ["holi", "holid", "olid", "day"], "The end position is not included."),
o(3, 'String s = "banana";\nSystem.out.println(s.indexOf("a") + " " + s.indexOf("z"));', ["1 -1", "2 0", "1 0", "An error"], "indexOf gives the first position, or -1."),
k(1, 'System.out.println("map".____(2));', "charAt", "p", "charAt reads one character."),
k(2, 'System.out.println("sunset".____(3));', "substring", "set", "substring(3) keeps everything from position 3."),
b(1, "Contains check", "Print true", 'String s = "beach day";\nSystem.out.println(s.equals("day"));', 1, 'System.out.println(s.contains("day"));', "true", "equals needs the whole text to match."),
b(3, "Last letter", "Print k", 'String s = "book";\nSystem.out.println(s.charAt(s.length()));', 1, 'System.out.println(s.charAt(s.length() - 1));', "k", "Positions stop at length - 1."),
s(2, "Trim then cut", "Print DA", 'String s = "  ada  ";\ns = s.trim();\ns = s.substring(1);\nSystem.out.println(s.toUpperCase());', "DA", "Cutting before trimming would remove a space instead."),
]);
add("u2l5", "StringBuilder", [
o(1, 'StringBuilder sb = new StringBuilder("ab");\nsb.append("c");\nSystem.out.println(sb);', ["abc", "ab", "c", "cab"], "append adds to the end of the same builder."),
o(2, 'StringBuilder sb = new StringBuilder("tip");\nSystem.out.println(sb.reverse());', ["pit", "tip", "pti", "An error"], "reverse flips the characters."),
o(3, 'StringBuilder sb = new StringBuilder("ac");\nsb.insert(1, "b").append(1).append(2);\nSystem.out.println(sb);', ["abc12", "abc3", "bac12", "ac12"], "Calls chain, and numbers are added as text."),
k(1, 'StringBuilder sb = new StringBuilder();\nsb.____("hi");\nSystem.out.println(sb);', "append", "hi", "append adds text."),
k(2, 'StringBuilder sb = new StringBuilder("won");\nSystem.out.println(sb.____());', "reverse", "now", "reverse reads it backwards."),
b(1, "Make a builder", "Print go", 'StringBuilder sb = "go";\nSystem.out.println(sb);', 0, 'StringBuilder sb = new StringBuilder("go");', "go", "A String is not a StringBuilder."),
b(3, "Comparing builders", "Print true", 'StringBuilder sb = new StringBuilder("x");\nSystem.out.println(sb.equals("x"));', 1, 'System.out.println(sb.toString().equals("x"));', "true", "Turn it into a String before comparing."),
s(2, "Build and flip", "Print 321", 'StringBuilder sb = new StringBuilder();\nfor (int i = 1; i <= 3; i++) sb.append(i);\nsb.reverse();\nSystem.out.println(sb);', "321", "Fill the builder before reversing it."),
]);
add("u2l6", "ArrayList", [
o(1, 'List<String> l = new ArrayList<>();\nl.add("a");\nl.add("b");\nSystem.out.println(l);', ["[a, b]", "ab", "[b, a]", "{a, b}"], "Lists print in square brackets, in order."),
o(2, 'List<String> l = new ArrayList<>(List.of("x", "y", "z"));\nl.remove(0);\nSystem.out.println(l.get(0) + l.size());', ["y2", "x2", "y3", "z1"], "After removing, the others move down."),
o(3, 'List<Integer> l = new ArrayList<>(List.of(10, 20, 30));\nl.remove(1);\nSystem.out.println(l);', ["[10, 30]", "[20, 30]", "[10, 20, 30]", "An error"], "remove(1) removes position 1, not the value 1."),
k(1, 'List<String> l = new ArrayList<>();\nl.add("hat");\nSystem.out.println(l.____());', "size", "1", "size() counts the items."),
k(2, 'List<String> l = List.of("a", "b");\nSystem.out.println(l.____(1));', "get", "b", "get reads a position."),
b(1, "Right type", "Print [5]", 'List<int> l = new ArrayList<>();\nl.add(5);\nSystem.out.println(l);', 0, 'List<Integer> l = new ArrayList<>();', "[5]", "Lists hold Integer, not int."),
b(3, "Fixed list", "Print [a, b]", 'List<String> l = List.of("a");\nl.add("b");\nSystem.out.println(l);', 0, 'List<String> l = new ArrayList<>(List.of("a"));', "[a, b]", "List.of makes a list that can't change."),
s(2, "Swap the first", "Print [c, b]", 'List<String> l = new ArrayList<>(List.of("a", "b"));\nString first = l.get(0);\nl.set(0, first.replace("a", "c"));\nSystem.out.println(l);', "[c, b]", "Read the item before you replace it."),
]);
add("u2l7", "HashMap", [
o(1, 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nSystem.out.println(m.get("a"));', ["1", "a", "null", "0"], "get returns the value for that key."),
o(2, 'Map<String, Integer> m = new HashMap<>();\nm.put("a", 1);\nm.put("a", 2);\nSystem.out.println(m.size() + " " + m.get("a"));', ["1 2", "2 1", "2 2", "1 1"], "The same key is replaced, not added twice."),
o(3, 'Map<String, Integer> m = new HashMap<>();\nSystem.out.println(m.get("z"));', ["null", "0", "An error", "z"], "A missing key gives null."),
k(1, 'Map<String, Integer> m = new HashMap<>();\nm.____("k", 9);\nSystem.out.println(m.get("k"));', "put", "9", "put stores a key with its value."),
k(2, 'Map<String, Integer> m = new HashMap<>();\nSystem.out.println(m.____("q", 7));', "getOrDefault", "7", "getOrDefault gives a fallback value."),
b(1, "Has the key", "Print true", 'Map<String, Integer> m = new HashMap<>();\nm.put("tea", 3);\nSystem.out.println(m.containsValue("tea"));', 2, 'System.out.println(m.containsKey("tea"));', "true", "tea is a key, not a value."),
b(3, "First count", "Print 1", 'Map<String, Integer> m = new HashMap<>();\nm.put("x", m.get("x") + 1);\nSystem.out.println(m.get("x"));', 1, 'm.put("x", m.getOrDefault("x", 0) + 1);', "1", "null + 1 fails, so supply a starting 0."),
s(2, "Stock update", "Print 4", 'Map<String, Integer> stock = new HashMap<>();\nstock.put("pen", 5);\nstock.put("pen", stock.get("pen") - 1);\nSystem.out.println(stock.get("pen"));', "4", "Put a value in before you change it."),
]);
add("u2l8", "switch", [
o(1, 'int d = 2;\nswitch (d) {\n    case 1 -> System.out.println("Mon");\n    case 2 -> System.out.println("Tue");\n    default -> System.out.println("?");\n}', ["Tue", "Mon", "?", "Tue\n?"], "Only the matching arrow case runs."),
o(2, 'String c = "red";\nswitch (c) {\n    case "green" -> System.out.println("go");\n    default -> System.out.println("wait");\n}', ["wait", "go", "red", "An error"], "Nothing matches red, so default runs."),
o(3, 'int n = 1;\nswitch (n) {\n    case 1:\n        System.out.println("one");\n    case 2:\n        System.out.println("two");\n        break;\n}', ["one\ntwo", "one", "two", "An error"], "The old colon form falls through without break."),
k(1, 'int n = 9;\nswitch (n) {\n    case 1 -> System.out.println("a");\n    ____ -> System.out.println("b");\n}', "default", "b", "default catches everything else."),
k(2, 'int n = 7;\nswitch (n) {\n    ____ 6, 7 -> System.out.println("late");\n    default -> System.out.println("early");\n}', "case", "late", "One case may list several values."),
b(1, "Weekend", "Print rest", 'String d = "sun";\nswitch (d) {\n    case "sat" -> System.out.println("rest");\n    default -> System.out.println("work");\n}', 2, '    case "sat", "sun" -> System.out.println("rest");', "rest", "sun needs to be listed in the case."),
b(3, "Stop falling", "Print A", 'char g = \'A\';\nswitch (g) {\n    case \'A\': System.out.println("A");\n    case \'B\': System.out.println("B");\n}', 2, '    case \'A\': System.out.println("A"); break;', "A", "break stops the fall into the next case."),
s(2, "Pick a price", "Print 10", 'String size = "L";\nint price = switch (size) { case "L" -> 8; default -> 5; };\nprice += 2;\nSystem.out.println(price);', "10", "A switch can hand back a value, which you then change."),
]);
add("u2l9", "Parsing and Math", [
o(1, 'System.out.println(Integer.parseInt("7") + 3);', ["10", "73", "7", "An error"], "parseInt makes a number, so it adds."),
o(2, 'System.out.println("7" + 3);', ["73", "10", "7", "An error"], "With a String, + joins."),
o(3, 'System.out.println(Math.round(4.5) + " " + Math.abs(-6));', ["5 6", "4 6", "5 -6", "4.5 6"], "round takes .5 upwards; abs removes the minus."),
k(1, 'System.out.println(Integer.____("40") + 2);', ["parseInt", "valueOf"], "42", "Turn the text into a number first."),
k(2, 'System.out.println(Math.____(3, 8));', "min", "3", "min picks the smaller number."),
b(1, "Add the text", "Print 5", 'String a = "2", c = "3";\nSystem.out.println(a + c);', 1, 'System.out.println(Integer.parseInt(a) + Integer.parseInt(c));', "5", "Strings join; parse them to add."),
b(3, "Decimal text", "Print 5.0", 'String t = "2.5";\nSystem.out.println(Integer.parseInt(t) * 2);', 1, 'System.out.println(Double.parseDouble(t) * 2);', "5.0", "parseInt can't read decimals."),
s(2, "Root of a sum", "Print 5.0", 'int a = 9, c = 16;\nint sum = a + c;\ndouble root = Math.sqrt(sum);\nSystem.out.println(root);', "5.0", "Add first, then take the square root."),
]);
add("u2l10", "Scanner", [
o(1, 'Scanner in = new Scanner("Ada\\n");\nSystem.out.println("Hi " + in.nextLine());', ["Hi Ada", "Hi ", "Ada", "An error"], "A Scanner can read from text as well as the keyboard."),
o(2, 'Scanner in = new Scanner("4 6");\nint a = in.nextInt();\nint c = in.nextInt();\nSystem.out.println(a + c);', ["10", "46", "4", "An error"], "nextInt reads one whole number at a time."),
o(3, 'Scanner in = new Scanner("5\\nBo");\nint n = in.nextInt();\nString name = in.nextLine();\nSystem.out.println("[" + name + "]");', ["[]", "[Bo]", "[5]", "An error"], "nextInt leaves the line end behind, so nextLine reads nothing."),
k(1, 'Scanner in = new Scanner("sea");\nSystem.out.println(in.____());', ["nextLine", "next"], "sea", "nextLine reads a line."),
k(2, 'Scanner in = new Scanner("12");\nSystem.out.println(in.____() + 1);', "nextInt", "13", "nextInt reads a number."),
b(1, "Number input", "Print 8", 'Scanner in = new Scanner("7");\nSystem.out.println(in.nextLine() + 1);', 1, 'System.out.println(in.nextInt() + 1);', "8", "nextLine gives text, so + joins."),
b(3, "Skip the line end", "Print Bo", 'Scanner in = new Scanner("5\\nBo");\nint n = in.nextInt();\nSystem.out.println(in.nextLine());', 2, 'in.nextLine(); System.out.println(in.nextLine());', "Bo", "Read the rest of the number line first."),
s(2, "Two lines", "Print tea x2", 'Scanner in = new Scanner("tea\\n2");\nString item = in.nextLine();\nint qty = in.nextInt();\nSystem.out.println(item + " x" + qty);', "tea x2", "Read in the same order as the input arrives."),
]);
})();
