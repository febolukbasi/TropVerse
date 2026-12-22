/* JavaScript path, unit 1: foundations. Checks run inside the sandbox, so each one must be self-contained. */
TropPath.unit("js", {
n: 1, title: "Foundations", blurb: "Values, decisions, loops and functions.",
lessons: [
{ t: "Your first program",
  body: ["A program is a list of instructions that run from top to bottom. `console.log(...)` prints a value to the console, which is how you see what your code is doing.",
    "Text goes inside quotes and is called a string. Numbers are written without quotes. Each instruction usually ends with a semicolon."],
  ex: 'console.log("Hello!");\nconsole.log(7);\nconsole.log(7 + 3);',
  task: "Print two lines: first the text `TropCode`, then the result of `6 * 7` (let JavaScript do the maths).",
  start: "// write two console.log lines below\n",
  sol: 'console.log("TropCode");\nconsole.log(6 * 7);',
  hint: "Text needs quotes, maths doesn't: `console.log(\"TropCode\");`",
  checks: [["The first line is TropCode", async t => t.is(t.logs[0], "TropCode", "The first line")],
    ["The second line is 42", async t => t.is(t.logs[1], "42", "The second line")]] },
{ t: "Variables: const and let",
  body: ["A variable is a name for a value, so you can use it again later.", "Use `const` when the name will always mean the same value, and `let` when you will change it. `score = score + 5` means: take the old score, add 5, and store the result back. `score += 5` is the short way."],
  ex: 'const player = "Ada";\nlet score = 0;\nscore = score + 10;\nscore += 5;\nconsole.log(player, score);',
  task: "Make a `const` called `goal` with the value 100, and a `let` called `points` that starts at 40. Then add 25 to `points`.",
  start: "",
  sol: "const goal = 100;\nlet points = 40;\npoints += 25;",
  hint: "Declare both first, then write `points += 25;` on its own line.",
  checks: [["goal is 100", async t => t.is(t.get("goal"), 100, "goal")],
    ["points ends up as 65", async t => t.is(t.get("points"), 65, "points")],
    ["goal can't be changed (it's a const)", async t => { let changed = false; try { t.get("goal = 1"); changed = true; } catch (e) {} t.ok(!changed, "Declare goal with const."); }]] },
{ t: "Numbers and maths",
  body: ["The maths signs are `+ - * /`, and `%` gives the remainder after dividing: `17 % 5` is 2. Brackets work like in school.",
    "`Math.round`, `Math.floor` (round down) and `Math.ceil` (round up) tidy decimals. `price.toFixed(2)` makes text with exactly two decimals, handy for money."],
  ex: "const minutes = 135;\nconsole.log(Math.floor(minutes / 60)); // hours\nconsole.log(minutes % 60);             // minutes left over\nconsole.log((19.5 * 3).toFixed(2));",
  task: "A bill of `84` is split between `3` people, with a 10% tip added first. Store each person's share, rounded to a whole number, in `share`.",
  start: "const bill = 84;\nconst people = 3;\n",
  sol: "const bill = 84;\nconst people = 3;\nconst share = Math.round(bill * 1.1 / people);",
  hint: "Add the tip with `bill * 1.1`, divide by `people`, then wrap it all in `Math.round(...)`.",
  checks: [["share is 31", async t => t.is(t.get("share"), 31, "share")]] },
{ t: "Strings and template literals",
  body: ["Strings have a `length` and handy methods: `toUpperCase()`, `toLowerCase()`, `includes(\"ab\")`. Characters are numbered from 0, so `word[0]` is the first letter.",
    "A template literal uses backticks and lets you drop values into text with `${...}`. It is much easier than gluing strings together with `+`."],
  ex: 'const city = "lisbon";\nconst days = 4;\nconsole.log(city.length);\nconsole.log(city[0].toUpperCase() + city.slice(1));\nconsole.log(`${days} days in ${city}`);',
  task: "Write `greeting` as `Hello, MAYA! Your name has 4 letters.` built from the variable `name`, so it works for any name.",
  start: 'const name = "Maya";\n',
  sol: 'const name = "Maya";\nconst greeting = `Hello, ${name.toUpperCase()}! Your name has ${name.length} letters.`;',
  hint: "Inside backticks you can write `${name.toUpperCase()}` and `${name.length}`.",
  checks: [["greeting has the right text", async t => t.is(t.get("greeting"), "Hello, MAYA! Your name has 4 letters.", "greeting")]] },
{ t: "True, false and comparing",
  body: ["A comparison gives a boolean: `true` or `false`. Use `===` (equal), `!==` (not equal), `>`, `<`, `>=`, `<=`.",
    "Always use `===` rather than `==`. The double version converts types first, so `\"5\" == 5` is true, which hides mistakes."],
  ex: 'const age = 15;\nconsole.log(age >= 13);\nconsole.log(age === "15"); // a number is not a string\nconsole.log(age !== 16);',
  task: "Using `temperature`, make `isFreezing` (true at 0 or below) and `isExactlyHundred` (true only when it is 100).",
  start: "const temperature = -3;\n",
  sol: "const temperature = -3;\nconst isFreezing = temperature <= 0;\nconst isExactlyHundred = temperature === 100;",
  hint: "A comparison is already a value: `const isFreezing = temperature <= 0;`",
  checks: [["isFreezing is true for -3", async t => t.is(t.get("isFreezing"), true, "isFreezing")],
    ["isExactlyHundred is false for -3", async t => t.is(t.get("isExactlyHundred"), false, "isExactlyHundred")]] },
{ t: "Making decisions: if and else",
  body: ["`if (condition) { ... }` runs a block only when the condition is true. Add `else if` for more cases and `else` for everything left over.",
    "JavaScript checks from the top and stops at the first true condition, so order them from the most specific to the most general."],
  ex: 'const hour = 14;\nif (hour < 12) {\n  console.log("Good morning");\n} else if (hour < 18) {\n  console.log("Good afternoon");\n} else {\n  console.log("Good evening");\n}',
  task: "Write a function `size(n)` that returns `\"small\"` below 10, `\"medium\"` from 10 to 99, and `\"large\"` from 100. The function frame is ready: fill in the inside.",
  start: "function size(n) {\n  // use if / else if / else, and return the word\n}\n",
  sol: 'function size(n) {\n  if (n < 10) {\n    return "small";\n  } else if (n < 100) {\n    return "medium";\n  }\n  return "large";\n}',
  hint: "`return \"small\";` hands the word back. Check `n < 10` first, then `n < 100`.",
  checks: [["Small numbers", async t => { t.call("size", [3], "small"); t.call("size", [9], "small"); }],
    ["Medium numbers", async t => { t.call("size", [10], "medium"); t.call("size", [99], "medium"); }],
    ["Large numbers", async t => { t.call("size", [100], "large"); t.call("size", [5000], "large"); }]] },
{ t: "And, or, not",
  body: ["Combine conditions with `&&` (both must be true), `||` (at least one) and `!` (flips true and false).",
    "The ternary `condition ? a : b` picks one of two values in one line. It is great for short choices."],
  ex: 'const age = 20;\nconst hasTicket = true;\nconsole.log(age >= 18 && hasTicket);\nconsole.log(!hasTicket || age < 18);\nconsole.log(age >= 18 ? "adult" : "child");',
  task: "Write `canRide(height, age)`: it returns true when the rider is at least 120 (cm) tall AND at least 8 years old, or is 16 or older.",
  start: "function canRide(height, age) {\n}\n",
  sol: "function canRide(height, age) {\n  return (height >= 120 && age >= 8) || age >= 16;\n}",
  hint: "`return (A && B) || C;`",
  checks: [["Tall enough and old enough", async t => { t.call("canRide", [130, 10], true); t.call("canRide", [120, 8], true); }],
    ["Too short or too young", async t => { t.call("canRide", [119, 10], false); t.call("canRide", [150, 7], false); }],
    ["16 and older can always ride", async t => { t.call("canRide", [100, 16], true); t.call("canRide", [100, 15], false); }]] },
{ t: "Functions",
  body: ["A function is a reusable set of steps. It takes inputs (parameters), does something, and hands a result back with `return`.",
    "`console.log` only shows a value. `return` gives it back to the code that called the function, so you can keep working with it. A shorter form is the arrow function: `const double = n => n * 2;`."],
  ex: "function area(width, height) {\n  return width * height;\n}\nconst triple = n => n * 3;\nconsole.log(area(3, 4));\nconsole.log(triple(area(1, 2)));",
  task: "Write `tripPrice(nights, perNight)` that returns the total. Stays of 7 nights or more get 50 off the total.",
  start: "",
  sol: "function tripPrice(nights, perNight) {\n  const total = nights * perNight;\n  return nights >= 7 ? total - 50 : total;\n}",
  hint: "Work out `nights * perNight` first, then use an `if` for the discount. Return the number, don't print it.",
  checks: [["Short stays pay full price", async t => { t.call("tripPrice", [3, 40], 120); t.call("tripPrice", [6, 10], 60); }],
    ["A week or more gets 50 off", async t => { t.call("tripPrice", [7, 40], 230); t.call("tripPrice", [10, 100], 950); }]] },
{ t: "Loops",
  body: ["A loop repeats code. `for (let i = 0; i < 5; i++)` has three parts: where to start, when to keep going, and what changes after each round.",
    "`while (condition)` repeats as long as the condition stays true. Make sure something inside the loop eventually makes it false, or it never ends."],
  ex: "let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  total += i;\n}\nconsole.log(total);\n\nlet n = 100;\nwhile (n > 10) {\n  n = n / 2;\n}\nconsole.log(n);",
  task: "Write `sumEven(max)` that returns the sum of all even numbers from 2 up to `max`. `sumEven(10)` is 30.",
  start: "function sumEven(max) {\n  let total = 0;\n  // loop here\n  return total;\n}\n",
  sol: "function sumEven(max) {\n  let total = 0;\n  for (let i = 2; i <= max; i += 2) {\n    total += i;\n  }\n  return total;\n}",
  hint: "Start at 2 and add 2 each round: `for (let i = 2; i <= max; i += 2)`.",
  checks: [["sumEven(10) is 30", async t => t.call("sumEven", [10], 30)],
    ["Works with odd limits and small numbers", async t => { t.call("sumEven", [7], 12); t.call("sumEven", [1], 0); t.call("sumEven", [100], 2550); }]] },
{ t: "Lists: a first look at arrays",
  body: ["An array is an ordered list: `const pets = [\"cat\", \"dog\"];`. Read items by position, starting at 0: `pets[0]` is `\"cat\"`. `pets.length` is how many there are.",
    "A loop from 0 up to (but not including) `length` visits every item. You will use this in your first project."],
  ex: 'const pets = ["cat", "dog", "fish"];\nconsole.log(pets[0], pets.length);\nfor (let i = 0; i < pets.length; i++) {\n  console.log(`${i + 1}. ${pets[i]}`);\n}',
  task: "Write `countLong(words)` that returns how many words in the array have more than 4 letters.",
  start: "function countLong(words) {\n}\n",
  sol: "function countLong(words) {\n  let count = 0;\n  for (let i = 0; i < words.length; i++) {\n    if (words[i].length > 4) count++;\n  }\n  return count;\n}",
  hint: "Keep a `let count = 0;`, loop over the words and add 1 when `words[i].length > 4`.",
  checks: [["Counts the long words", async t => { t.call("countLong", [["apple", "fig", "banana", "kiwi"]], 2); t.call("countLong", [["hello", "world", "again"]], 3); }],
    ["An empty list gives 0", async t => t.call("countLong", [[]], 0)]] },
],
project: {
  title: "Quiz game", blurb: "Write the brain of a true-or-false quiz and watch it come alive.",
  intro: "The page and buttons are ready. You write the questions and the logic with variables, arrays, loops and functions, and the quiz runs on your code.",
  html: `<h2>Quiz time</h2>
<p id="progress"></p>
<p id="question" style="font-size:19px;font-weight:700">Add your questions, then press Run.</p>
<div><button id="yes">True</button> <button id="no">False</button></div>
<p id="feedback"></p>
<button id="again" hidden>Play again</button>
<script>
addEventListener("DOMContentLoaded", () => {
  const el = id => document.getElementById(id);
  let i = 0, guesses = [];
  const ready = () => typeof questions !== "undefined" && questions.length > 0;
  function show() {
    if (!ready()) return;
    const done = i >= questions.length;
    el("yes").hidden = el("no").hidden = done;
    el("again").hidden = !done;
    el("progress").textContent = done ? "Finished" : "Question " + (i + 1) + " of " + questions.length;
    if (!done) { el("question").textContent = questions[i]; return; }
    if (typeof scoreQuiz !== "function") { el("question").textContent = "That's all the questions!"; return; }
    const score = scoreQuiz(guesses);
    el("question").textContent = "You scored " + score + " out of " + questions.length;
    el("feedback").textContent = typeof resultMessage === "function" ? resultMessage(score, questions.length) : "";
  }
  function pick(guess) {
    if (!ready() || i >= questions.length) return;
    guesses.push(guess);
    if (typeof checkAnswer === "function") el("feedback").textContent = checkAnswer(i, guess) ? "Correct!" : "Not quite.";
    i++; show();
  }
  el("yes").onclick = () => pick(true);
  el("no").onclick = () => pick(false);
  el("again").onclick = () => { i = 0; guesses = []; el("feedback").textContent = ""; show(); };
  show();
});
</script>`,
  start: "// Step 1: your questions and their answers\n",
  steps: [
  { title: "Write your questions",
    task: ["Make two arrays. `questions` holds at least 3 true-or-false statements (strings). `answers` holds `true` or `false` for each one, in the same order.", "Keep to things you are sure are true or false. Press Run to see your first question."],
    hint: "`const questions = [\"The sun is a star.\", ...];` and `const answers = [true, ...];`",
    sol: 'const questions = [\n  "The Sun is a star.",\n  "A spider has six legs.",\n  "Water boils at 100 °C at sea level.",\n];\nconst answers = [true, false, true];\n',
    checks: [["At least 3 questions, all text", async t => { const q = t.get("questions"); t.ok(Array.isArray(q) && q.length >= 3, "questions should be an array with at least 3 items."); t.ok(q.every(x => typeof x === "string" && x.trim()), "Every question should be some text in quotes."); }],
      ["One true/false answer per question", async t => { const q = t.get("questions"), a = t.get("answers"); t.ok(Array.isArray(a) && a.length === q.length, "answers needs exactly one item for each question."); t.ok(a.every(x => typeof x === "boolean"), "Answers must be true or false, without quotes."); }]] },
  { title: "Check an answer",
    task: ["Write `checkAnswer(index, guess)`. It returns `true` when `guess` matches the answer at that position, otherwise `false`.", "Then run the quiz: it now tells you if you were right."],
    hint: "The right answer is `answers[index]`. Compare it with `guess` using `===`.",
    sol: 'const questions = [\n  "The Sun is a star.",\n  "A spider has six legs.",\n  "Water boils at 100 °C at sea level.",\n];\nconst answers = [true, false, true];\n\nfunction checkAnswer(index, guess) {\n  return guess === answers[index];\n}\n',
    checks: [["Right guesses give true, wrong ones false", async t => { const a = t.get("answers"); a.forEach((x, i) => { t.call("checkAnswer", [i, x], true); t.call("checkAnswer", [i, !x], false); }); }]] },
  { title: "Keep score",
    task: ["Write `scoreQuiz(guesses)`. `guesses` is an array of the player's true/false picks, in order. Return how many are right.", "Use a loop, and your `checkAnswer` function inside it."],
    hint: "Start with `let score = 0;`, loop over `guesses`, and add 1 when `checkAnswer(i, guesses[i])`.",
    sol: 'const questions = [\n  "The Sun is a star.",\n  "A spider has six legs.",\n  "Water boils at 100 °C at sea level.",\n];\nconst answers = [true, false, true];\n\nfunction checkAnswer(index, guess) {\n  return guess === answers[index];\n}\n\nfunction scoreQuiz(guesses) {\n  let score = 0;\n  for (let i = 0; i < guesses.length; i++) {\n    if (checkAnswer(i, guesses[i])) score++;\n  }\n  return score;\n}\n',
    checks: [["All right, all wrong and a mix are counted correctly", async t => { const a = t.get("answers"); t.call("scoreQuiz", [a], a.length); t.call("scoreQuiz", [a.map(x => !x)], 0); t.call("scoreQuiz", [a.map((x, i) => i === 0 ? x : !x)], 1); }]] },
  { title: "Give a verdict",
    task: ["Write `resultMessage(score, total)`: return `\"Perfect!\"` when every answer is right, `\"Good job!\"` when at least half are right, and `\"Keep practising!\"` otherwise."],
    hint: "Check `score === total` first, then `score >= total / 2`.",
    sol: 'const questions = [\n  "The Sun is a star.",\n  "A spider has six legs.",\n  "Water boils at 100 °C at sea level.",\n];\nconst answers = [true, false, true];\n\nfunction checkAnswer(index, guess) {\n  return guess === answers[index];\n}\n\nfunction scoreQuiz(guesses) {\n  let score = 0;\n  for (let i = 0; i < guesses.length; i++) {\n    if (checkAnswer(i, guesses[i])) score++;\n  }\n  return score;\n}\n\nfunction resultMessage(score, total) {\n  if (score === total) return "Perfect!";\n  if (score >= total / 2) return "Good job!";\n  return "Keep practising!";\n}\n',
    checks: [["Perfect score", async t => { t.call("resultMessage", [3, 3], "Perfect!"); t.call("resultMessage", [10, 10], "Perfect!"); }],
      ["Half or more", async t => { t.call("resultMessage", [2, 3], "Good job!"); t.call("resultMessage", [2, 4], "Good job!"); }],
      ["Less than half", async t => { t.call("resultMessage", [1, 3], "Keep practising!"); t.call("resultMessage", [0, 5], "Keep practising!"); }]] },
  ],
},
});
