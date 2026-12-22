(function () {
const { o, k, b, s } = TropPractice, add = (...a) => TropPractice.add(...a);

add("u5l1", "setInterval", [
o(1, "let n = 0;\nconst id = setInterval(() => {\n  console.log(++n);\n  if (n === 3) clearInterval(id);\n}, 10);", ["1\n2\n3", "0\n1\n2", "3", "1\n2\n3\n4"], "++n adds before printing, and the interval stops at 3."),
o(2, "let n = 0;\nconst id = setInterval(() => n++, 10);\nclearInterval(id);\nconsole.log(n);", ["0", "1", "10", "an error"], "It was cancelled before the first 10 ms passed, and the log runs straight away anyway."),
o(3, "let c = 2;\nconst t = setInterval(() => {\n  if (c === 0) { clearInterval(t); console.log(\"end\"); }\n  else console.log(c--);\n}, 10);\nconsole.log(\"go\");", ["go\n2\n1\nend", "2\n1\ngo\nend", "go\n2\n1\n0\nend", "go\nend"], "go prints first. c-- shows the value before lowering it, and at 0 it stops."),
k(1, "let n = 0;\nconst id = ____(() => {\n  console.log(++n);\n  if (n === 2) clearInterval(id);\n}, 10);", "setInterval", "1\n2", "setInterval repeats. setTimeout would only print 1."),
k(2, "const id = setInterval(() => {\n  console.log(\"once\");\n  ____(id);\n}, 10);", "clearInterval", "once", "clearInterval stops the repeating timer."),
b(1, "Stop it", "Print tick twice", ["let n = 0;", "const id = setInterval(() => {", "  console.log(\"tick\");", "  if (++n === 3) clearInterval(id);", "}, 10);"], 3, "  if (++n === 2) clearInterval(id);", "tick\ntick", "Stop when the count reaches 2."),
b(3, "Keep the count", "Print 1 then 2", ["let n = 0, ticks = 0;", "const id = setInterval(() => {", "  n = 1;", "  console.log(n);", "  if (++ticks === 2) clearInterval(id);", "}, 10);"], 2, "  n++;", "1\n2", "n = 1 sets the same value on every tick. n++ counts up."),
s(2, "Tick once", "Print 2", ["let n = 1;", "n += 1;", "const id = setInterval(console.log, 10, n);", "setTimeout(clearInterval, 15, id);"], "2", "The interval needs the finished value, and it must exist before something can cancel it."),
]);

add("u5l2", "Random numbers", [
o(1, "console.log(Math.floor(0.99 * 6) + 1);", ["6", "5", "7", "5.94"], "0.99 * 6 is 5.94, floor gives 5, then add 1. This is the top of a dice roll."),
o(2, "const r = () => 0;\nconsole.log(Math.floor(r() * 6) + 1);", ["1", "0", "6", "7"], "The lowest random value gives the lowest roll, 1."),
o(3, "const x = Math.random();\nconsole.log(x >= 0 && x < 1, x === 1);", ["true false", "true true", "false false", "false true"], "Math.random is at least 0 and always below 1."),
k(1, "const x = Math.____();\nconsole.log(x < 1);", "random", "true", "Math.random gives a value from 0 up to 1."),
k(2, "const list = [\"a\"];\nconsole.log(list[Math.____(Math.random() * list.length)]);", ["floor", "trunc"], "a", "floor turns the number into a valid position. ceil or round could point past the end."),
b(1, "Whole numbers", "Print true", ["const n = Math.random() * 10 + 0.5;", "console.log(Number.isInteger(n));"], 0, "const n = Math.floor(Math.random() * 10);", "true", "Without floor you get decimals."),
b(3, "Include the top", "Print 3", ["const min = 1, max = 3;", "const high = () => 0.999;", "console.log(Math.floor(high() * (max - min)) + min);"], 2, "console.log(Math.floor(high() * (max - min + 1)) + min);", "3", "Without + 1 the highest number can never appear."),
s(2, "Pick one", "Print blue", ["const list = [\"red\", \"blue\"];", "const at = list.length - 1;", "const picked = list[at];", "console.log(picked);"], "blue", "The position is worked out from the list, then used to read it."),
]);

add("u5l3", "Staying in bounds", [
o(1, "console.log(Math.min(4, 9), Math.max(4, 9));", ["4 9", "9 4", "4 4", "13 0"], "min picks the smallest and max the largest."),
o(2, "const x = -5;\nconsole.log(Math.max(0, x));", ["0", "-5", "5", "-0"], "The larger of 0 and -5 is 0, so this stops values going below 0."),
o(3, "const clamp = v => Math.max(10, Math.min(v, 20));\nconsole.log(clamp(5), clamp(15), clamp(25));", ["10 15 20", "5 15 25", "20 15 10", "10 10 10"], "Low values are raised to 10, high ones capped at 20."),
k(1, "console.log(Math.____(3, 100, 7));", "max", "100", "max returns the largest."),
k(2, "const x = 350;\nconsole.log(Math.____(x, 300));", "min", "300", "Taking the smaller value caps x at 300."),
b(1, "Never below zero", "Print 0", ["const lives = -2;", "console.log(Math.min(0, lives));"], 1, "console.log(Math.max(0, lives));", "0", "min picks -2. For a floor you need max."),
b(3, "Cap the score", "Print 100", ["const score = 120;", "console.log(Math.max(score, 100));"], 1, "console.log(Math.min(score, 100));", "100", "For a ceiling take the smaller of the two."),
s(2, "Step and stop", "Print 270", ["let x = 260;", "x += 20;", "x = Math.min(x, 270);", "console.log(x);"], "270", "Move first, then pull it back inside the edge."),
]);

add("u5l4", "Classes", [
o(1, "class P { constructor(n) { this.n = n; } }\nconsole.log(new P(\"Eve\").n);", ["Eve", "n", "undefined", "P"], "The constructor stores the argument on the new object."),
o(2, "class C {\n  constructor() { this.v = 0; }\n  up() { this.v++; }\n}\nconst a = new C(), b = new C();\na.up(); a.up(); b.up();\nconsole.log(a.v, b.v);", ["2 1", "3 3", "2 2", "1 1"], "Each object has its own v."),
o(3, "class T { n = 1; twice() { this.n *= 2; return this; } }\nconsole.log(new T().twice().twice().n);", ["4", "2", "1", "8"], "Returning this lets calls chain, doubling twice."),
k(1, "class Dog {}\nconst d = ____ Dog();\nconsole.log(d instanceof Dog);", "new", "true", "new creates an object from the class."),
k(2, "class A {\n  ____(x) { this.x = x; }\n}\nconsole.log(new A(3).x);", "constructor", "3", "The constructor runs when the object is made."),
b(1, "Use this", "Print Bo", ["class U {", "  constructor(n) { let name = n; }", "}", "console.log(new U(\"Bo\").name);"], 1, "  constructor(n) { this.name = n; }", "Bo", "Without this, the value is never stored on the object."),
b(3, "A method, not a value", "Print 5", ["class Box {", "  size = 5;", "  getSize() { return size; }", "}", "console.log(new Box().getSize());"], 2, "  getSize() { return this.size; }", "5", "Properties are reached through this."),
s(2, "Make and use", "Print 2", ["class K { n = 1; add() { this.n++; } }", "const k = new K();", "k.add();", "console.log(k.n);"], "2", "A class must be defined before new, and the method needs the object."),
]);

add("u5l5", "Extending classes", [
o(1, "class A { hi() { return \"A\"; } }\nclass B extends A {}\nconsole.log(new B().hi());", ["A", "B", "undefined", "an error"], "B inherits every method of A."),
o(2, "class A { hi() { return \"A\"; } }\nclass B extends A { hi() { return \"B\"; } }\nconsole.log(new B().hi(), new A().hi());", ["B A", "B B", "A A", "A B"], "B replaces the method for its own objects only."),
o(3, "class A { hi() { return \"A\"; } }\nclass B extends A { hi() { return super.hi() + \"B\"; } }\nconsole.log(new B().hi());", ["AB", "BA", "B", "A"], "super.hi() runs the parent's version first, then B is added."),
k(1, "class A { n = 1; }\nclass B ____ A {}\nconsole.log(new B().n);", "extends", "1", "extends builds one class on another."),
k(2, "class A { constructor(n) { this.n = n; } }\nclass B extends A { constructor() { ____(9); } }\nconsole.log(new B().n);", "super", "9", "super calls the parent's constructor."),
b(1, "Call the parent first", "Print 4", ["class S { constructor(n) { this.n = n; } }", "class Q extends S { constructor() { this.side = 4; super(); } }", "console.log(new Q().side);"], 1, "class Q extends S { constructor() { super(); this.side = 4; } }", "4", "A child must call super before using this."),
b(3, "Override the name", "Print meow", ["class Pet { speak() { return \"...\"; } say() { return this.speak(); } }", "class Cat extends Pet { speek() { return \"meow\"; } }", "console.log(new Cat().say());"], 1, "class Cat extends Pet { speak() { return \"meow\"; } }", "meow", "The method name was misspelled, so the parent's version ran."),
s(2, "Parent, child, use", "Print 16", ["class Shape { area() { return 0; } }", "class Sq extends Shape { area() { return 16; } }", "const s = new Sq();", "console.log(s.area());"], "16", "The parent must exist before a class can extend it."),
]);

add("u5l6", "Held keys", [
o(1, "const s = new Set();\ns.add(\"a\"); s.add(\"a\"); s.add(\"b\");\nconsole.log(s.size);", ["2", "3", "1", "0"], "A Set keeps each value once."),
o(2, "const s = new Set([\"x\"]);\ns.delete(\"x\");\ns.delete(\"y\");\nconsole.log(s.size, s.has(\"x\"));", ["0 false", "0 true", "-1 false", "1 true"], "Deleting something that isn't there does nothing."),
o(3, "const h = new Set([\"ArrowLeft\", \"ArrowRight\"]);\nconsole.log((h.has(\"ArrowRight\") ? 1 : 0) - (h.has(\"ArrowLeft\") ? 1 : 0));", ["0", "1", "-1", "2"], "Both held cancel each other out."),
k(1, "const s = new Set();\ns.____(\"up\");\nconsole.log(s.has(\"up\"));", "add", "true", "add puts a value in the Set."),
k(2, "const s = new Set([\"up\"]);\ns.____(\"up\");\nconsole.log(s.size);", "delete", "0", "delete takes a value out."),
b(1, "Ask the set", "Print true", ["const s = new Set([\"w\"]);", "console.log(s.includes(\"w\"));"], 1, "console.log(s.has(\"w\"));", "true", "Sets use has. includes belongs to arrays and strings."),
b(3, "Release the key", "Print 0", ["const held = new Set();", "const down = k => held.add(k), up = k => held.add(k);", "down(\"a\"); up(\"a\");", "console.log(held.size);"], 1, "const down = k => held.add(k), up = k => held.delete(k);", "0", "Releasing a key must remove it, or it stays held for ever."),
s(2, "Press and release", "Print 1", ["const held = new Set();", "held.add(\"a\").add(\"b\");", "held.delete(\"a\");", "console.log(held.size);"], "1", "Add the keys, release one, then count."),
]);

add("u5l7", "Collisions", [
o(1, "const a = { x: 0, w: 10 }, b = { x: 5, w: 10 };\nconsole.log(a.x < b.x + b.w && b.x < a.x + a.w);", ["true", "false", "5", "15"], "Each starts before the other ends, so they overlap."),
o(2, "const a = { x: 0, w: 10 }, b = { x: 10, w: 5 };\nconsole.log(a.x < b.x + b.w && b.x < a.x + a.w);", ["false", "true", "10", "an error"], "b starts exactly where a ends. 10 < 10 is false, so touching doesn't count."),
o(3, "const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);\nconsole.log(d({ x: 0, y: 0 }, { x: 3, y: 4 }));", ["5", "7", "25", "1"], "hypot gives the straight-line distance, which is how circles are compared."),
k(1, "const gap = Math.____(140 - 150);\nconsole.log(gap);", "abs", "10", "abs gives the size of the difference, whichever side it's on."),
k(2, "const x = 5;\nconsole.log(x > 0 ____ x < 10);", "&&", "true", "Inside means past the left edge and before the right one."),
b(1, "Near enough?", "Print false", ["const drop = 100, player = 200;", "console.log(drop - player <= 35);"], 1, "console.log(Math.abs(drop - player) <= 35);", "false", "-100 is less than 35. Use abs so that both sides count."),
b(3, "Both directions", "Print false", ["const a = { x: 0, y: 0, w: 5, h: 5 }, b = { x: 2, y: 50, w: 5, h: 5 };", "console.log(a.x < b.x + b.w && b.x < a.x + a.w);"], 1, "console.log(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h);", "false", "Lining up across isn't enough. They must also overlap up and down."),
s(2, "Check a catch", "Print caught", ["const player = 150;", "const drop = player + 20;", "const gap = Math.abs(drop - player);", "console.log(gap <= 35 ? \"caught\" : \"missed\");"], "caught", "Positions first, then the distance, then the verdict."),
]);

add("u5l8", "Update and draw", [
o(1, "const b = { y: 0 };\nconst update = () => b.y += 5;\nupdate(); update(); update();\nconsole.log(b.y);", ["15", "5", "10", "0"], "Each tick adds 5."),
o(2, "const b = { x: 8, v: 4 };\nb.x += b.v;\nif (b.x >= 10) b.v = -b.v;\nb.x += b.v;\nconsole.log(b.x, b.v);", ["8 -4", "16 4", "12 -4", "8 4"], "It reaches 12, the speed flips, and the next tick comes back to 8."),
o(3, "let drops = [{ y: 9 }, { y: 1 }];\ndrops = drops.filter(d => (d.y += 2) < 10);\nconsole.log(drops.length, drops[0].y);", ["1 3", "2 11", "1 1", "0 undefined"], "Both move first. The one now at 11 is removed."),
k(1, "const b = { x: 1, v: 2 };\nb.x ____ b.v;\nconsole.log(b.x);", "+=", "3", "Moving means adding the speed to the position."),
k(2, "const b = { v: 3 };\nb.v = ____b.v;\nconsole.log(b.v);", "-", "-3", "Flipping the sign turns it around."),
b(1, "Fall down", "Print 10", ["const d = { y: 0 };", "const tick = () => d.y -= 5;", "tick(); tick();", "console.log(d.y);"], 1, "const tick = () => d.y += 5;", "10", "On a canvas, down means y gets bigger."),
b(3, "Remove the fallen", "Print 1", ["let a = [{ y: 500 }, { y: 5 }];", "a.filter(d => d.y < 370);", "console.log(a.length);"], 1, "a = a.filter(d => d.y < 370);", "1", "filter returns a new array. It has to be stored."),
s(2, "Speed up", "Print 8", ["let x = 2, v = 5;", "v += 1;", "x += v;", "console.log(x);"], "8", "The speed has to change before it is added to the position."),
]);

add("u5l9", "Canvas", [
o(1, "const c = document.querySelector(\"canvas\");\nconsole.log(c.width, c.height);", ["100 50", "50 100", "300 150", "undefined undefined"], "The size comes from the canvas attributes."),
o(2, "const g = document.querySelector(\"canvas\").getContext(\"2d\");\ng.fillStyle = \"red\";\nconsole.log(g.fillStyle);", ["#ff0000", "red", "rgb(255, 0, 0)", "undefined"], "The canvas reports colours in hex form."),
o(3, "const g = document.querySelector(\"canvas\").getContext(\"2d\");\ng.fillRect(0, 0, 10, 10);\ng.clearRect(0, 0, 5, 10);\nconsole.log(g.getImageData(2, 2, 1, 1).data[3], g.getImageData(7, 2, 1, 1).data[3]);", ["0 255", "255 0", "0 0", "255 255"], "The left half was cleared (see-through), the right half is still filled."),
k(1, "const g = document.querySelector(\"canvas\").getContext(\"____\");\nconsole.log(g !== null);", "2d", "true", "2d gives the flat drawing tool."),
k(2, "const g = document.querySelector(\"canvas\").getContext(\"2d\");\ng.____(0, 0, 4, 4);\nconsole.log(g.getImageData(1, 1, 1, 1).data[3]);", "fillRect", "255", "fillRect paints the rectangle. strokeRect only draws its outline."),
b(1, "Fill it in", "Print 255", ["const g = document.querySelector(\"canvas\").getContext(\"2d\");", "g.strokeRect(0, 0, 40, 40);", "console.log(g.getImageData(20, 20, 1, 1).data[3]);"], 1, "g.fillRect(0, 0, 40, 40);", "255", "strokeRect draws only the edge, so the middle stays empty."),
b(3, "Start a new path", "Print 0", ["const g = document.querySelector(\"canvas\").getContext(\"2d\");", "g.rect(0, 0, 10, 10); g.fill(); g.clearRect(0, 0, 100, 50);", "g.rect(20, 0, 10, 10); g.fill();", "console.log(g.getImageData(5, 5, 1, 1).data[3]);"], 2, "g.beginPath(); g.rect(20, 0, 10, 10); g.fill();", "0", "Without beginPath the old shape is still in the path and is painted again."),
s(2, "Paint and read", "Print 255", ["const c = document.querySelector(\"canvas\");", "const g = c.getContext(\"2d\");", "g.fillRect(0, 0, c.width, c.height);", "console.log(g.getImageData(1, 1, 1, 1).data[3]);"], "255", "Get the canvas, then its tool, draw, then read."),
], "<canvas width=\"100\" height=\"50\"></canvas>");

add("u5l10", "Game states", [
o(1, "let mode = \"ready\";\nif (mode === \"ready\") mode = \"playing\";\nif (mode === \"ready\") mode = \"over\";\nconsole.log(mode);", ["playing", "over", "ready", "true"], "After the first change the mode is no longer ready."),
o(2, "const g = { mode: \"over\", score: 3, hit() { if (this.mode === \"playing\") this.score++; } };\ng.hit();\nconsole.log(g.score);", ["3", "4", "0", "undefined"], "Hits only count while playing."),
o(3, "const next = { ready: \"playing\", playing: \"over\", over: \"ready\" };\nlet m = \"ready\";\nfor (let i = 0; i < 4; i++) m = next[m];\nconsole.log(m);", ["playing", "ready", "over", "undefined"], "Three steps come full circle, and the fourth goes to playing."),
k(1, "let mode = \"playing\";\nconsole.log(mode ____ \"playing\");", ["===", "=="], "true", "=== compares. A single = would change the mode."),
k(2, "const g = { score: 9, start() { ____.score = 0; } };\ng.start();\nconsole.log(g.score);", ["this", "g"], "0", "this is the object the method belongs to."),
b(1, "Compare, don't set", "Print ready", ["let mode = \"ready\";", "if (mode = \"over\") console.log(\"over\");", "else console.log(\"ready\");"], 1, "if (mode === \"over\") console.log(\"over\");", "ready", "A single = stores the value and is truthy."),
b(3, "Reset on restart", "Print 0", ["const g = { score: 5, mode: \"over\" };", "function start() { g.mode = \"playing\"; }", "start();", "console.log(g.score);"], 1, "function start() { g.mode = \"playing\"; g.score = 0; }", "0", "A new round must reset everything it changed."),
s(2, "One round", "Print over 1", ["let mode = \"playing\", score = 0;", "if (mode === \"playing\") score++;", "mode = \"over\";", "console.log(mode, score);"], "over 1", "Score while playing, then end the game."),
]);
})();
