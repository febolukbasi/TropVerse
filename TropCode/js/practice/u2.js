(function () {
const { o, k, b, s } = TropPractice, add = (...a) => TropPractice.add(...a);

add("u2l1", "Changing arrays", [
o(1, "const a = [1, 2];\na.push(3);\nconsole.log(a.join(\"-\"));", ["1-2-3", "3-1-2", "1-2", "1-2-[3]"], "push adds to the end, not the front, and it changes the array itself."),
o(2, "const a = [\"x\", \"y\", \"z\"];\nconst last = a.pop();\nconsole.log(last, a.length);", ["z 2", "x 2", "z 3", "y 2"], "pop removes the last item and hands it back, leaving two."),
o(3, "const a = [5, 6, 7];\nconsole.log(a.indexOf(7), a.indexOf(9));", ["2 -1", "3 -1", "2 0", "7 undefined"], "Positions start at 0, so 7 is at 2. A missing item gives -1, never 0, because 0 is a real position."),
k(1, "const a = [\"tea\"];\na.____(\"jam\");\nconsole.log(a.join());", "push", "tea,jam", "push adds at the end. unshift would put jam first."),
k(2, "const a = [1, 2, 3];\na.____();\nconsole.log(a.join());", "shift", "2,3", "shift removes the first item. pop would remove the 3."),
b(1, "Is it there?", "Print true", ["const bag = [\"map\", \"pen\"];", "console.log(bag.indexOf(\"pen\"));"], 1, "console.log(bag.includes(\"pen\"));", "true", "indexOf gives the position, 1. includes answers yes or no."),
b(3, "Add to the front", "Print 0,1,2", ["const n = [1, 2];", "n.push(0);", "console.log(n.join());"], 1, "n.unshift(0);", "0,1,2", "push puts 0 at the end. unshift puts it at the front."),
s(2, "Queue", "Print Cy,Bo", ["const queue = [\"Bo\"];", "queue.unshift(\"Cy\");", "const copy = queue.join();", "console.log(copy);"], "Cy,Bo", "unshift puts Cy in front, and the text must be made after that."),
]);

add("u2l2", "for...of", [
o(1, "for (const c of [\"a\", \"b\"]) {\n  console.log(c);\n}", ["a\nb", "0\n1", "ab", "a,b"], "for...of gives the items themselves, not their positions."),
o(2, "let s = 0;\nfor (const n of [4, 5, 6]) {\n  if (n % 2 === 0) s += n;\n}\nconsole.log(s);", ["10", "15", "5", "2"], "Only the even numbers 4 and 6 are added."),
o(3, "let out = \"\";\nfor (const ch of \"abc\") out = ch + out;\nconsole.log(out);", ["cba", "abc", "c", "a"], "Each new letter goes in front of what's there, which reverses the word."),
k(1, "for (const n ____ [1, 2]) {\n  console.log(n);\n}", "of", "1\n2", "of walks the values. in would walk the positions 0 and 1."),
k(2, "let total = 0;\nfor (const p of [3, 9]) total ____ p;\nconsole.log(total);", "+=", "12", "+= adds each price. = would keep only the last one."),
b(1, "Values, not positions", "Print x, y", ["for (const v in [\"x\", \"y\"]) {", "  console.log(v);", "}"], 0, "for (const v of [\"x\", \"y\"]) {", "x\ny", "for...in gives positions 0 and 1. for...of gives the items."),
b(3, "Count the yeses", "Print 2", ["let count = 0;", "for (const a of [\"yes\", \"no\", \"yes\"]) {", "  if (a) count++;", "}", "console.log(count);"], 2, "  if (a === \"yes\") count++;", "2", "Any non-empty text is truthy, even \"no\". Compare with \"yes\"."),
s(2, "Biggest", "Print 8", ["let best = 0;", "for (const n of [3, 8, 5]) {", "  if (n > best) best = n;", "}", "console.log(best);"], "8", "Start with a lowest value, update it inside the loop, print after."),
]);

add("u2l3", "map", [
o(1, "const d = [1, 2, 3].map(n => n * 10);\nconsole.log(d.join());", ["10,20,30", "1,2,3", "60", "11,12,13"], "map runs the function on each item and collects the results."),
o(2, "const a = [1, 2];\nconst b = a.map(n => n + 1);\nconsole.log(a.join(), b.join());", ["1,2 2,3", "2,3 2,3", "1,2 1,2", "2,3 1,2"], "map makes a new array. a stays as it was."),
o(3, "const r = [\"7\", \"8\"].map(Number);\nconsole.log(r[0] + r[1]);", ["15", "78", "7,8", "NaN"], "Number turns each text into a number, so + adds them instead of joining."),
k(1, "const w = [\"a\", \"b\"].____(x => x.toUpperCase());\nconsole.log(w.join());", "map", "A,B", "map changes every item. filter only keeps or drops them."),
k(2, "const n = [2, 3].map(x => x ____ x);\nconsole.log(n.join());", "*", "4,9", "Each number times itself. + would give 4,6."),
b(1, "Return the double", "Print 2,4", ["const n = [1, 2];", "const d = n.map(x => { x * 2 });", "console.log(d.join());"], 1, "const d = n.map(x => x * 2);", "2,4", "With braces you must write return, or every item becomes undefined."),
b(3, "Keep the result", "Print 101,102", ["let ids = [1, 2];", "ids.map(i => i + 100);", "console.log(ids.join());"], 1, "ids = ids.map(i => i + 100);", "101,102", "map never changes the original, so its result has to be kept."),
s(2, "Price tags", "Print €2,€5", ["const prices = [2, 5];", "const tags = prices.map(p => \"€\" + p);", "const line = tags.join();", "console.log(line);"], "€2,€5", "Each line uses the value made by the one before."),
]);

add("u2l4", "filter and find", [
o(1, "console.log([1, 8, 3].filter(n => n > 2).join());", ["8,3", "8", "1", "3,8"], "filter keeps every match in the original order. It doesn't sort."),
o(2, "const a = [4, 9, 12];\nconsole.log(a.find(n => n > 5));", ["9", "12", "9,12", "true"], "find stops at the first match and returns the item, not true."),
o(3, "const a = [2, 4];\nconsole.log(a.every(n => n > 3), a.some(n => n > 3));", ["false true", "true true", "false false", "true false"], "2 fails, so not every item passes. 4 passes, so some do."),
k(1, "const big = [5, 50].____(n => n > 10);\nconsole.log(big.join());", "filter", "50", "filter keeps matching items. map would give false,true."),
k(2, "console.log([\"ant\", \"bee\"].____(w => w[0] === \"b\"));", "find", "bee", "find returns the matching item itself."),
b(1, "All the adults", "Print 30,19", ["const ages = [30, 12, 19];", "const adults = ages.find(a => a >= 18);", "console.log(String(adults));"], 1, "const adults = ages.filter(a => a >= 18);", "30,19", "find returns only the first match. filter returns them all."),
b(3, "Keep the odd ones", "Print 1,3", ["const n = [1, 2, 3, 4];", "const odd = n.filter(x => { x % 2 === 1; });", "console.log(odd.join());"], 1, "const odd = n.filter(x => x % 2 === 1);", "1,3", "The braces mean nothing is returned, so every item is dropped."),
s(2, "Short names", "Print Al,Bo", ["const names = [\"Al\", \"Maria\", \"Bo\"];", "const short = names.filter(n => n.length < 3);", "const text = short.join();", "console.log(text);"], "Al,Bo", "Filter first, then join the survivors."),
]);

add("u2l5", "reduce", [
o(1, "console.log([1, 2, 3].reduce((s, n) => s + n, 0));", ["6", "123", "3", "0"], "0 + 1, then + 2, then + 3."),
o(2, "console.log([1, 2].reduce((s, n) => s + n, \"\"));", ["12", "3", "21", "0"], "The start value is text, so + joins instead of adding."),
o(3, "const r = [3, 9, 4].reduce((m, n) => n > m ? n : m, 0);\nconsole.log(r);", ["9", "16", "4", "3"], "The running result keeps whichever is larger, so it ends as the biggest."),
k(1, "const t = [5, 5].reduce((sum, n) => sum ____ n, 0);\nconsole.log(t);", "+", "10", "+ adds each number to the running sum."),
k(2, "const p = [2, 3, 4].reduce((a, n) => a * n, ____);\nconsole.log(p);", "1", "24", "Multiplying has to start at 1. Starting at 0 would always give 0."),
b(1, "Sum from zero", "Print 9", ["const n = [4, 5];", "const t = n.reduce((s, x) => { s + x }, 0);", "console.log(t);"], 1, "const t = n.reduce((s, x) => s + x, 0);", "9", "Without return the running result is lost."),
b(3, "Total quantity", "Print 5", ["const cart = [{ q: 2 }, { q: 3 }];", "const t = cart.reduce((s, i) => s + i, 0);", "console.log(t);"], 1, "const t = cart.reduce((s, i) => s + i.q, 0);", "5", "i is the whole object. Add its q."),
s(2, "Average", "Print 4", ["const n = [2, 6];", "const sum = n.reduce((s, x) => s + x, 0);", "const avg = sum / n.length;", "console.log(avg);"], "4", "You need the sum before you can divide it."),
]);

add("u2l6", "Sorting", [
o(1, "console.log([3, 1, 2].sort().join());", ["1,2,3", "3,1,2", "3,2,1", "1,3,2"], "For single digits, text order and number order are the same."),
o(2, "console.log([10, 9, 1].sort().join());", ["1,10,9", "1,9,10", "10,9,1", "9,10,1"], "Without a compare function, items are sorted as text, so 10 comes before 9."),
o(3, "const a = [2, 3, 1];\nconst b = a.sort((x, y) => y - x);\nconsole.log(a.join(), b === a);", ["3,2,1 true", "2,3,1 false", "3,2,1 false", "1,2,3 true"], "sort changes the array itself and returns that same array."),
k(1, "const n = [30, 4];\nn.sort((a, b) => a ____ b);\nconsole.log(n.join());", "-", "4,30", "a - b puts the smaller first."),
k(2, "console.log([1, 5, 3].sort((a, b) => b - a)[____]);", "0", "5", "After sorting largest first, the biggest is at 0."),
b(1, "Sort numbers", "Print 2,15,100", ["const n = [100, 2, 15];", "n.sort();", "console.log(n.join());"], 1, "n.sort((a, b) => a - b);", "2,15,100", "Plain sort compares as text."),
b(3, "Keep the original", "Print 3,1 then 1,3", ["const a = [3, 1];", "const b = a.sort();", "console.log(a.join());", "console.log(b.join());"], 1, "const b = [...a].sort();", "3,1\n1,3", "sort changes a too. Copy it first."),
s(2, "Lowest price", "Print 4", ["const prices = [9, 4, 7];", "const copy = [...prices];", "copy.sort((a, b) => a - b);", "console.log(copy[0]);"], "4", "Copy, sort the copy, then read the first item."),
]);

add("u2l7", "Objects", [
o(1, "const c = { make: \"VW\", seats: 5 };\nconsole.log(c.make, c[\"seats\"]);", ["VW 5", "make seats", "VW undefined", "undefined 5"], "Dot and bracket notation both read a property."),
o(2, "const p = { n: 1 };\np.n++;\np.extra = 2;\nconsole.log(p.n + p.extra);", ["4", "3", "22", "an error"], "const stops you replacing p, but its properties can change and new ones can be added."),
o(3, "const d = {\n  name: \"Mo\",\n  hi() { return \"I am \" + this.name; }\n};\nd.name = \"Jo\";\nconsole.log(d.hi());", ["I am Jo", "I am Mo", "I am this.name", "I am undefined"], "this.name is read when hi runs, so it sees the newest value."),
k(1, "const cat = { legs: 4 };\nconsole.log(cat____legs);", [".", "?."], "4", "A dot reads a property."),
k(2, "const u = {\n  age: 2,\n  next() { return ____.age + 1; }\n};\nconsole.log(u.next());", ["this", "u"], "3", "this is the object the method was called on. Its name u works here too."),
b(1, "Read the title", "Print Dune", ["const book = { title: \"Dune\" };", "console.log(book.Title);"], 1, "console.log(book.title);", "Dune", "Names are case-sensitive, so Title doesn't exist."),
b(3, "Use a variable as key", "Print 7", ["const prices = { tea: 7 };", "const item = \"tea\";", "console.log(prices.item);"], 2, "console.log(prices[item]);", "7", "prices.item looks for a property literally called item. Brackets use the variable's value."),
s(2, "Fill a profile", "Print Ana (21)", ["const me = { name: \"Ana\" };", "me.age = 20;", "me.age += 1;", "console.log(`${me.name} (${me.age})`);"], "Ana (21)", "The property must be set before it can be increased."),
]);

add("u2l8", "Arrays of objects", [
o(1, "const t = [{ city: \"Oslo\" }, { city: \"Rome\" }];\nconsole.log(t[1].city);", ["Rome", "Oslo", "city", "undefined"], "t[1] is the second object, then .city reads it."),
o(2, "const p = [{ n: \"a\", ok: true }, { n: \"b\", ok: false }];\nconsole.log(p.filter(x => x.ok).map(x => x.n).join());", ["a", "b", "a,b", "true"], "filter keeps those with ok true, then map takes their names."),
o(3, "const a = [{ v: 1 }];\nconst b = a.map(x => x);\nb[0].v = 9;\nconsole.log(a[0].v);", ["9", "1", "undefined", "19"], "The new array holds the same objects, so changing one shows in both."),
k(1, "const d = [{ age: 3 }, { age: 8 }];\nconsole.log(d[0].____);", "age", "3", "Name the property you want to read."),
k(2, "const i = [{ p: 2 }, { p: 3 }];\nconsole.log(i.reduce((s, x) => s + x.____, 0));", "p", "5", "Each item's p is added to the sum."),
b(1, "Names only", "Print Ed,Al", ["const u = [{ name: \"Ed\" }, { name: \"Al\" }];", "console.log(u.map(x => x).join());"], 1, "console.log(u.map(x => x.name).join());", "Ed,Al", "Mapping to x keeps whole objects, which print as [object Object]."),
b(3, "Find the winner", "Print Bo", ["const s = [{ n: \"Al\", pts: 3 }, { n: \"Bo\", pts: 9 }];", "s.sort((a, b) => a.pts - b.pts);", "console.log(s[0].n);"], 1, "s.sort((a, b) => b.pts - a.pts);", "Bo", "a - b puts the lowest score first. For a winner, sort highest first."),
s(2, "Stock count", "Print 2", ["const items = [{ q: 0 }, { q: 4 }];", "items.push({ q: 1 });", "const left = items.filter(i => i.q > 0);", "console.log(left.length);"], "2", "Add the new item before filtering, or it won't be counted."),
]);

add("u2l9", "Destructuring", [
o(1, "const [a, b] = [1, 2];\nconsole.log(b, a);", ["2 1", "1 2", "b a", "2 2"], "a takes the first value and b the second. They're printed the other way round."),
o(2, "const u = { id: 7, name: \"Li\" };\nconst { name } = u;\nconsole.log(name);", ["Li", "7", "name", "undefined"], "The braces pick the property with the matching name."),
o(3, "const a = [1, 2];\nconst b = [...a, 3];\na.push(4);\nconsole.log(b.join());", ["1,2,3", "1,2,4,3", "1,2,3,4", "3"], "Spread made a copy, so a's later push doesn't reach b."),
k(1, "const p = { x: 5 };\nconst ____x} = p;\nconsole.log(x);", "{", "5", "Curly braces unpack object properties. Square brackets are for arrays."),
k(2, "const a = [1];\nconst b = [____a, 2];\nconsole.log(b.join());", "...", "1,2", "Three dots spread the items out. Without them a would be nested inside."),
b(1, "Unpack in order", "Print red", ["const colours = [\"red\", \"blue\"];", "const [first, second] = colours;", "console.log(second);"], 2, "console.log(first);", "red", "first holds the item at position 0."),
b(3, "Override the value", "Print 2", ["const old = { level: 1 };", "const next = { level: 2, ...old };", "console.log(next.level);"], 1, "const next = { ...old, level: 2 };", "2", "Later entries win. Spreading old afterwards puts level 1 back."),
s(2, "Copy and change", "Print 1 2", ["const a = { n: 1 };", "const b = { ...a };", "b.n = 2;", "console.log(a.n, b.n);"], "1 2", "Copy before changing, so the original keeps 1."),
]);

add("u2l10", "Text tools", [
o(1, "console.log(\"a,b,c\".split(\",\").length);", ["3", "5", "2", "1"], "Splitting on commas gives the three pieces a, b and c."),
o(2, "console.log([\"x\", \"y\"].join(\" + \"));", ["x + y", "xy", "x,y", "x + y +"], "join puts the glue between items only, never at the end."),
o(3, "console.log(\"  hi  \".trim().length, \"a b\".split(\"\").length);", ["2 3", "6 3", "2 2", "4 2"], "trim removes the outer spaces. Splitting on an empty string gives every character, including the space."),
k(1, "console.log(\"a-b\".____(\"-\").join(\"+\"));", "split", "a+b", "split cuts the string at each dash."),
k(2, "console.log(\"  ok \".____() + \"!\");", "trim", "ok!", "trim removes spaces at both ends."),
b(1, "Make a list", "Print 2", ["const raw = \"tea;jam\";", "console.log(raw.split(\",\").length);"], 1, "console.log(raw.split(\";\").length);", "2", "The text is separated by semicolons, so split on \";\"."),
b(3, "Title case", "Print Ada", ["const n = \"ada\";", "console.log(n[0].toUpperCase() + n);"], 1, "console.log(n[0].toUpperCase() + n.slice(1));", "Ada", "Adding the whole word repeats the first letter. slice(1) skips it."),
s(2, "Slug", "Print my-trip", ["let t = \"  My Trip \";", "t = t.trim().toLowerCase();", "const parts = t.split(\" \");", "console.log(parts.join(\"-\"));"], "my-trip", "Clean the text before splitting, or the outer spaces become extra pieces."),
]);
})();
