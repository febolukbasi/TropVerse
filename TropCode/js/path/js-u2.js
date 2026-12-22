/* JavaScript path, unit 2: lists and objects. */
TropPath.unit("js", {
n: 2, title: "Lists and objects", blurb: "Store many things and ask questions about them.",
lessons: [
{ t: "Changing arrays",
  body: ["`push` adds to the end, `pop` removes the last item, `unshift` and `shift` do the same at the front. `includes(x)` says whether an item is there, and `indexOf(x)` gives its position (or -1).",
    "A `const` array can still change inside. `const` only stops you pointing the name at a different array."],
  ex: 'const bag = ["map"];\nbag.push("torch", "rope");\nbag.pop();\nconsole.log(bag, bag.includes("map"), bag.indexOf("torch"));',
  task: "Write `addOnce(list, item)`: add `item` to the end of `list` only if it isn't there already, then return the list.",
  start: "function addOnce(list, item) {\n}\n",
  sol: "function addOnce(list, item) {\n  if (!list.includes(item)) list.push(item);\n  return list;\n}",
  hint: "`if (!list.includes(item))` then `list.push(item)`.",
  checks: [["Adds a new item", async t => t.call("addOnce", [["a", "b"], "c"], ["a", "b", "c"])],
    ["Doesn't add a repeat", async t => { t.call("addOnce", [["a", "b"], "a"], ["a", "b"]); t.call("addOnce", [[], 1], [1]); }]] },
{ t: "Looping with for...of",
  body: ["`for (const item of list)` gives you each item in turn, with no counter to manage. Use it when you don't need the position.",
    "A very common pattern: start with an empty result, loop, and build it up."],
  ex: 'const prices = [3, 8, 5];\nlet total = 0;\nfor (const price of prices) {\n  total += price;\n}\nconsole.log(total);',
  task: "Write `longest(words)` that returns the longest word in a non-empty array. If two are equally long, return the first.",
  start: "function longest(words) {\n}\n",
  sol: "function longest(words) {\n  let best = words[0];\n  for (const word of words) {\n    if (word.length > best.length) best = word;\n  }\n  return best;\n}",
  hint: "Keep `let best = words[0];` and replace it only when a word is strictly longer.",
  checks: [["Finds the longest word", async t => { t.call("longest", [["a", "abcd", "ab"]], "abcd"); t.call("longest", [["sunflower", "rose"]], "sunflower"); }],
    ["A tie keeps the first", async t => t.call("longest", [["cat", "dog"]], "cat")]] },
{ t: "map: change every item",
  body: ["`list.map(fn)` makes a new array by running a function on every item. The original stays the same.",
    "The function is usually a short arrow: `numbers.map(n => n * 2)`."],
  ex: 'const names = ["ana", "bo"];\nconst shout = names.map(n => n.toUpperCase());\nconsole.log(shout, names);',
  task: "Write `addTax(prices)` that returns a new array with 20% added to every price, each rounded with `Math.round`.",
  start: "function addTax(prices) {\n}\n",
  sol: "function addTax(prices) {\n  return prices.map(p => Math.round(p * 1.2));\n}",
  hint: "`return prices.map(p => ...)`",
  checks: [["Adds tax to each price", async t => { t.call("addTax", [[10, 20]], [12, 24]); t.call("addTax", [[9, 0, 100]], [11, 0, 120]); }],
    ["Leaves the original list alone", async t => { const a = [10, 20]; t.fn("addTax")(a); t.is(a, [10, 20], "The original list"); }]] },
{ t: "filter and find",
  body: ["`filter` keeps the items where your function returns true. `find` returns only the first one that matches, or `undefined` if none does.",
    "`some` and `every` answer yes or no: does any item match? Do they all?"],
  ex: "const ages = [12, 30, 17, 45];\nconsole.log(ages.filter(a => a >= 18));\nconsole.log(ages.find(a => a > 20));\nconsole.log(ages.every(a => a > 10), ages.some(a => a > 40));",
  task: "Write `passing(scores)` returning only scores of 50 or more, and `firstFail(scores)` returning the first score below 50 (or `undefined`).",
  start: "",
  sol: "function passing(scores) {\n  return scores.filter(s => s >= 50);\n}\nfunction firstFail(scores) {\n  return scores.find(s => s < 50);\n}",
  hint: "One function uses `filter`, the other `find`.",
  checks: [["passing keeps 50 and above", async t => { t.call("passing", [[10, 50, 99, 49]], [50, 99]); t.call("passing", [[1, 2]], []); }],
    ["firstFail finds the first low score", async t => { t.call("firstFail", [[80, 30, 20]], 30); t.ok(t.fn("firstFail")([60]) === undefined, "With no failing score, firstFail should give undefined."); }]] },
{ t: "reduce: many into one",
  body: ["`reduce` walks through a list carrying a running result. `list.reduce((sum, n) => sum + n, 0)` starts at 0 and adds each number.",
    "The function gets the result so far and the next item, and returns the new result. Always give the starting value."],
  ex: "const nums = [4, 9, 2];\nconsole.log(nums.reduce((sum, n) => sum + n, 0));\nconsole.log(nums.reduce((best, n) => Math.max(best, n), 0));",
  task: "Write `average(nums)` that returns the average, or 0 for an empty array.",
  start: "function average(nums) {\n}\n",
  sol: "function average(nums) {\n  if (nums.length === 0) return 0;\n  return nums.reduce((sum, n) => sum + n, 0) / nums.length;\n}",
  hint: "Handle the empty list first, then divide the total by `nums.length`.",
  checks: [["Works out the average", async t => { t.call("average", [[2, 4, 6]], 4); t.call("average", [[1, 2]], 1.5); t.call("average", [[-4]], -4); }],
    ["An empty list gives 0", async t => t.call("average", [[]], 0)]] },
{ t: "Sorting",
  body: ["`sort` changes the array it is called on, and by default compares items as text, so 10 comes before 9. Pass a compare function for numbers: `(a, b) => a - b` for smallest first, `b - a` for largest first.",
    "Copy before sorting with `[...list]` when you want to keep the original order."],
  ex: "const scores = [9, 100, 25];\nconsole.log([...scores].sort());\nconsole.log([...scores].sort((a, b) => a - b));\nconsole.log(scores);",
  task: "Write `topThree(scores)` that returns the three highest scores, highest first, without changing the input. Use `slice(0, 3)` to take the first three.",
  start: "function topThree(scores) {\n}\n",
  sol: "function topThree(scores) {\n  return [...scores].sort((a, b) => b - a).slice(0, 3);\n}",
  hint: "Copy, sort with `b - a`, then `.slice(0, 3)`.",
  checks: [["Highest three, highest first", async t => { t.call("topThree", [[5, 100, 9, 25, 1]], [100, 25, 9]); t.call("topThree", [[2, 1]], [2, 1]); }],
    ["The input keeps its order", async t => { const a = [1, 3, 2]; t.fn("topThree")(a); t.is(a, [1, 3, 2], "The input"); }]] },
{ t: "Objects",
  body: ["An object groups named values: `const dog = { name: \"Rex\", age: 3 };`. Read them with a dot (`dog.name`) or brackets (`dog[\"name\"]`), and change them the same way.",
    "Functions can live in objects too; then they are called methods. Inside one, `this` means the object."],
  ex: 'const dog = {\n  name: "Rex",\n  age: 3,\n  bark() { return `${this.name} says woof`; },\n};\ndog.age += 1;\nconsole.log(dog.age, dog.bark());',
  task: "Create an object `trip` with `city` set to `\"Porto\"`, `days` set to 3, and a method `label()` that returns `Porto for 3 days` using the object's own values.",
  start: "const trip = {\n};\n",
  sol: 'const trip = {\n  city: "Porto",\n  days: 3,\n  label() {\n    return `${this.city} for ${this.days} days`;\n  },\n};',
  hint: "Inside `label()` use `this.city` and `this.days`.",
  checks: [["city and days are set", async t => { t.is(t.get("trip.city"), "Porto", "trip.city"); t.is(t.get("trip.days"), 3, "trip.days"); }],
    ["label() uses the object's values", async t => { t.is(t.get("trip.label()"), "Porto for 3 days", "trip.label()"); t.get("trip.days = 5"); t.is(t.get("trip.label()"), "Porto for 5 days", "After changing days, trip.label()"); }]] },
{ t: "Arrays of objects",
  body: ["Most real data is a list of objects: products, players, messages. The array methods you know work on them.",
    "`items.filter(i => i.price < 5).map(i => i.name)` reads left to right: keep the cheap ones, then take their names."],
  ex: 'const books = [\n  { title: "Dune", pages: 600 },\n  { title: "Emma", pages: 450 },\n];\nconsole.log(books.map(b => b.title));\nconsole.log(books.filter(b => b.pages > 500));',
  task: "Write `inStock(products)` returning the names of products whose `qty` is above 0, and `stockValue(products)` returning the sum of `price * qty`.",
  start: "",
  sol: "function inStock(products) {\n  return products.filter(p => p.qty > 0).map(p => p.name);\n}\nfunction stockValue(products) {\n  return products.reduce((sum, p) => sum + p.price * p.qty, 0);\n}",
  hint: "`filter` then `map` for the names; `reduce` starting at 0 for the value.",
  checks: [["inStock lists the names", async t => t.call("inStock", [[{ name: "pen", price: 2, qty: 3 }, { name: "ink", price: 5, qty: 0 }, { name: "pad", price: 4, qty: 1 }]], ["pen", "pad"])],
    ["stockValue adds up price × qty", async t => { t.call("stockValue", [[{ name: "pen", price: 2, qty: 3 }, { name: "pad", price: 4, qty: 1 }]], 10); t.call("stockValue", [[]], 0); }]] },
{ t: "Destructuring and spread",
  body: ["Destructuring unpacks values into names: `const { name, age } = user;` or `const [first, second] = list;`.",
    "Spread (`...`) copies: `[...list, 4]` is a new array with one more item, and `{ ...user, age: 37 }` is a new object with one value changed."],
  ex: 'const user = { name: "Ada", age: 36 };\nconst { name, age } = user;\nconst older = { ...user, age: age + 1 };\nconst [a, b] = [10, 20];\nconsole.log(name, older, user.age, a + b);',
  task: "Write `levelUp(player)` that returns a NEW object with `level` one higher and everything else the same. The original must not change.",
  start: "function levelUp(player) {\n}\n",
  sol: "function levelUp(player) {\n  return { ...player, level: player.level + 1 };\n}",
  hint: "`return { ...player, level: ... };`",
  checks: [["Gives back a higher level", async t => t.call("levelUp", [{ name: "Bo", level: 1, coins: 9 }], { name: "Bo", level: 2, coins: 9 })],
    ["The original is unchanged", async t => { const p = { name: "Bo", level: 1 }; const q = t.fn("levelUp")(p); t.is(p.level, 1, "The original level"); t.ok(q !== p, "Return a new object."); }]] },
{ t: "Tools for text",
  body: ["`split` cuts a string into an array, and `join` glues an array back into a string. `trim` removes spaces at both ends.",
    "Together with `map` they can clean up almost any text a person types."],
  ex: 'const raw = "  tokyo, lima ,cairo ";\nconst cities = raw.split(",").map(c => c.trim());\nconsole.log(cities);\nconsole.log(cities.join(" → "));',
  task: "Write `initials(fullName)` that turns `\"ada lovelace\"` into `\"A.L.\"`. Extra spaces around or between words should not matter.",
  start: "function initials(fullName) {\n}\n",
  sol: 'function initials(fullName) {\n  return fullName\n    .split(" ")\n    .filter(word => word !== "")\n    .map(word => word[0].toUpperCase() + ".")\n    .join("");\n}',
  hint: "Split on spaces, filter out empty pieces, take `word[0]` of each, then join.",
  checks: [["Makes initials", async t => { t.call("initials", ["ada lovelace"], "A.L."); t.call("initials", ["Grace Brewster Hopper"], "G.B.H."); }],
    ["Copes with extra spaces", async t => t.call("initials", ["  alan   turing "], "A.T.")]] },
],
project: {
  title: "Quiz 2.0: question bank", blurb: "Upgrade your quiz to multiple choice with topics and a review.",
  intro: "Your quiz grows up: questions become objects, players pick a topic, and at the end they see what they missed. It carries on from your Quiz game.",
  from: 1,
  more: "// ---- Quiz 2.0 starts here ----\n// Step 1: a bank of question objects\n",
  html: `<h2>Quiz 2.0</h2>
<div id="topics"></div>
<p id="progress"></p>
<p id="question" style="font-size:19px;font-weight:700">Add your question bank, then press Run.</p>
<div id="choices"></div>
<div id="review"></div>
<script>
addEventListener("DOMContentLoaded", () => {
  const el = id => document.getElementById(id);
  if (typeof bank === "undefined" || !bank.length) return;
  let list = bank, i = 0, picks = [];
  const button = (parent, text, fn) => { const b = document.createElement("button"); b.textContent = text; b.style.margin = "0 6px 6px 0"; b.onclick = fn; parent.append(b); };
  function show() {
    el("choices").textContent = ""; el("review").textContent = "";
    if (i < list.length) {
      const q = list[i];
      el("progress").textContent = "Question " + (i + 1) + " of " + list.length;
      el("question").textContent = q.text;
      q.choices.forEach((c, n) => button(el("choices"), c, () => { picks.push(n); i++; show(); }));
      return;
    }
    el("progress").textContent = "Finished";
    if (typeof report !== "function") { el("question").textContent = "That's all the questions!"; return; }
    const r = report(list, picks);
    el("question").textContent = "You scored " + r.score + " of " + r.total + ". " + r.message;
    if (r.missed.length) el("review").textContent = "To review: " + r.missed.join(" · ");
    button(el("choices"), "Play again", () => start(list));
  }
  function start(questions) { list = questions; i = 0; picks = []; show(); }
  if (typeof topics === "function" && typeof byTopic === "function")
    ["All", ...topics()].forEach(t => button(el("topics"), t, () => start(byTopic(t))));
  show();
});
</script>`,
  steps: [
  { title: "Build the question bank",
    task: ["Below your earlier code, make `const bank = [...]` with at least 4 objects. Each has `text`, `choices` (at least 3 strings), `answer` (the position of the right choice, starting at 0) and `topic`.", "Use at least two different topics, and facts you are sure of."],
    hint: "`{ text: \"Capital of Japan?\", choices: [\"Kyoto\", \"Tokyo\", \"Osaka\"], answer: 1, topic: \"World\" }`",
    sol: 'function resultMessage(score, total) {\n  if (score === total) return "Perfect!";\n  if (score >= total / 2) return "Good job!";\n  return "Keep practising!";\n}\n\nconst bank = [\n  { text: "What is the capital of Japan?", choices: ["Kyoto", "Tokyo", "Osaka"], answer: 1, topic: "World" },\n  { text: "Which is the largest ocean?", choices: ["Atlantic", "Indian", "Pacific"], answer: 2, topic: "World" },\n  { text: "What do plants take in from the air?", choices: ["Carbon dioxide", "Helium", "Neon"], answer: 0, topic: "Science" },\n  { text: "How many sides has a hexagon?", choices: ["Five", "Six", "Eight"], answer: 1, topic: "Science" },\n];\n',
    checks: [["At least 4 questions with every part", async t => { const b = t.get("bank"); t.ok(Array.isArray(b) && b.length >= 4, "bank should be an array of at least 4 questions."); b.forEach((q, i) => { t.ok(q && typeof q.text === "string" && q.text.trim(), "Question " + (i + 1) + " needs a text."); t.ok(Array.isArray(q.choices) && q.choices.length >= 3, "Question " + (i + 1) + " needs at least 3 choices."); t.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, "Question " + (i + 1) + ": answer must be the position of one of its choices."); t.ok(typeof q.topic === "string" && q.topic, "Question " + (i + 1) + " needs a topic."); }); }],
      ["At least two topics", async t => t.ok(new Set(t.get("bank").map(q => q.topic)).size >= 2, "Use at least two different topics.")]] },
  { title: "Mark the answers",
    task: ["Write `isCorrect(question, choice)`: true when `choice` is the question's answer.", "Write `countScore(list, picks)`: `list` is an array of questions and `picks` the chosen positions in the same order. Return how many are right."],
    hint: "`question.answer === choice`. For the score, `filter` the list using the position: `list.filter((q, i) => isCorrect(q, picks[i])).length`.",
    sol: 'function resultMessage(score, total) {\n  if (score === total) return "Perfect!";\n  if (score >= total / 2) return "Good job!";\n  return "Keep practising!";\n}\n\nconst bank = [\n  { text: "What is the capital of Japan?", choices: ["Kyoto", "Tokyo", "Osaka"], answer: 1, topic: "World" },\n  { text: "Which is the largest ocean?", choices: ["Atlantic", "Indian", "Pacific"], answer: 2, topic: "World" },\n  { text: "What do plants take in from the air?", choices: ["Carbon dioxide", "Helium", "Neon"], answer: 0, topic: "Science" },\n  { text: "How many sides has a hexagon?", choices: ["Five", "Six", "Eight"], answer: 1, topic: "Science" },\n];\n\nfunction isCorrect(question, choice) {\n  return question.answer === choice;\n}\n\nfunction countScore(list, picks) {\n  return list.filter((q, i) => isCorrect(q, picks[i])).length;\n}\n',
    checks: [["isCorrect spots right and wrong", async t => { t.call("isCorrect", [{ answer: 2 }, 2], true); t.call("isCorrect", [{ answer: 2 }, 0], false); }],
      ["countScore counts the right picks", async t => { const l = [{ answer: 0 }, { answer: 1 }, { answer: 2 }]; t.call("countScore", [l, [0, 1, 2]], 3); t.call("countScore", [l, [0, 0, 2]], 2); t.call("countScore", [l, [1, 2, 0]], 0); }]] },
  { title: "Topics",
    task: ["Write `topics()`: an array of the different topic names in `bank`, each once.", "Write `byTopic(name)`: the questions with that topic, or the whole bank when `name` is `\"All\"`. Topic buttons appear when you Run."],
    hint: "`[...new Set(bank.map(q => q.topic))]` removes repeats.",
    sol: 'function resultMessage(score, total) {\n  if (score === total) return "Perfect!";\n  if (score >= total / 2) return "Good job!";\n  return "Keep practising!";\n}\n\nconst bank = [\n  { text: "What is the capital of Japan?", choices: ["Kyoto", "Tokyo", "Osaka"], answer: 1, topic: "World" },\n  { text: "Which is the largest ocean?", choices: ["Atlantic", "Indian", "Pacific"], answer: 2, topic: "World" },\n  { text: "What do plants take in from the air?", choices: ["Carbon dioxide", "Helium", "Neon"], answer: 0, topic: "Science" },\n  { text: "How many sides has a hexagon?", choices: ["Five", "Six", "Eight"], answer: 1, topic: "Science" },\n];\n\nfunction isCorrect(question, choice) {\n  return question.answer === choice;\n}\n\nfunction countScore(list, picks) {\n  return list.filter((q, i) => isCorrect(q, picks[i])).length;\n}\n\nfunction topics() {\n  return [...new Set(bank.map(q => q.topic))];\n}\n\nfunction byTopic(name) {\n  if (name === "All") return bank;\n  return bank.filter(q => q.topic === name);\n}\n',
    checks: [["topics() lists each topic once", async t => { const want = [...new Set(t.get("bank").map(q => q.topic))].sort(); t.is([...t.fn("topics")()].sort(), want, "topics()"); }],
      ["byTopic() filters the bank", async t => { const b = t.get("bank"); b.forEach(q => t.is(t.fn("byTopic")(q.topic), b.filter(x => x.topic === q.topic), "byTopic(\"" + q.topic + "\")")); t.is(t.fn("byTopic")("All"), b, "byTopic(\"All\")"); }]] },
  { title: "The review",
    task: ["Write `report(list, picks)` that returns an object with `score`, `total`, `message` (use your `resultMessage`) and `missed`: the texts of the questions answered wrongly."],
    hint: "Reuse `countScore`. For `missed`, `filter` the wrong ones, then `map` to `q.text`. Return `{ score, total, message, missed }`.",
    sol: 'function resultMessage(score, total) {\n  if (score === total) return "Perfect!";\n  if (score >= total / 2) return "Good job!";\n  return "Keep practising!";\n}\n\nconst bank = [\n  { text: "What is the capital of Japan?", choices: ["Kyoto", "Tokyo", "Osaka"], answer: 1, topic: "World" },\n  { text: "Which is the largest ocean?", choices: ["Atlantic", "Indian", "Pacific"], answer: 2, topic: "World" },\n  { text: "What do plants take in from the air?", choices: ["Carbon dioxide", "Helium", "Neon"], answer: 0, topic: "Science" },\n  { text: "How many sides has a hexagon?", choices: ["Five", "Six", "Eight"], answer: 1, topic: "Science" },\n];\n\nfunction isCorrect(question, choice) {\n  return question.answer === choice;\n}\n\nfunction countScore(list, picks) {\n  return list.filter((q, i) => isCorrect(q, picks[i])).length;\n}\n\nfunction topics() {\n  return [...new Set(bank.map(q => q.topic))];\n}\n\nfunction byTopic(name) {\n  if (name === "All") return bank;\n  return bank.filter(q => q.topic === name);\n}\n\nfunction report(list, picks) {\n  const score = countScore(list, picks);\n  return {\n    score,\n    total: list.length,\n    message: resultMessage(score, list.length),\n    missed: list.filter((q, i) => !isCorrect(q, picks[i])).map(q => q.text),\n  };\n}\n',
    checks: [["A mixed round is summed up correctly", async t => { const l = [{ text: "a", answer: 0 }, { text: "b", answer: 1 }, { text: "c", answer: 2 }]; t.call("report", [l, [0, 0, 2]], { score: 2, total: 3, message: "Good job!", missed: ["b"] }); }],
      ["Perfect and poor rounds", async t => { const l = [{ text: "a", answer: 0 }, { text: "b", answer: 1 }]; t.call("report", [l, [0, 1]], { score: 2, total: 2, message: "Perfect!", missed: [] }); t.call("report", [l, [2, 2]], { score: 0, total: 2, message: "Keep practising!", missed: ["a", "b"] }); }]] },
  ],
},
});
