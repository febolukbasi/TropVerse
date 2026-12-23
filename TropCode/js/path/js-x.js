/* JavaScript: extra projects, run and checked in the sandbox. Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const rpsHtml = '<h2>Rock, paper, scissors</h2>\n<p><button id="rock">Rock</button> <button id="paper">Paper</button> <button id="scissors">Scissors</button></p>\n<p id="result">Pick one.</p>\n<p id="score"></p>\n';
const r1 = 'function winner(you, them) {\n  if (you === them) return "draw";\n  const beats = { rock: "scissors", paper: "rock", scissors: "paper" };\n  return beats[you] === them ? "you" : "them";\n}\n';
const r2 = r1 + '\nconst choices = ["rock", "paper", "scissors"];\n\nfunction play(you) {\n  const them = choices[Math.floor(Math.random() * choices.length)];\n  const result = winner(you, them);\n  document.querySelector("#result").textContent = `They chose ${them}: ${result}`;\n  return result;\n}\n\nfor (const choice of choices) {\n  document.querySelector("#" + choice).addEventListener("click", () => play(choice));\n}\n';
const r3 = r2.replace('function play(you) {', 'let wins = 0;\n\nfunction play(you) {').replace('  return result;', '  if (result === "you") wins++;\n  document.querySelector("#score").textContent = `Wins: ${wins}`;\n  return result;');

const shopHtml = '<h2>Shopping basket</h2>\n<form id="add">\n  <input id="item" placeholder="Item" aria-label="Item">\n  <input id="price" type="number" step="0.01" placeholder="Price" aria-label="Price">\n  <button>Add</button>\n</form>\n<ul id="list"></ul>\n<p id="total">Total: 0.00</p>\n';
const s1 = 'const basket = [];\n\nfunction totalOf(items) {\n  return items.reduce((sum, item) => sum + item.price, 0);\n}\n';
const s2 = s1 + '\nfunction show() {\n  const list = document.querySelector("#list");\n  list.innerHTML = "";\n  for (const item of basket) {\n    const li = document.createElement("li");\n    li.textContent = `${item.name}: ${item.price.toFixed(2)}`;\n    list.appendChild(li);\n  }\n  document.querySelector("#total").textContent = `Total: ${totalOf(basket).toFixed(2)}`;\n}\n\ndocument.querySelector("#add").addEventListener("submit", event => {\n  event.preventDefault();\n  const name = document.querySelector("#item").value.trim();\n  const price = Number(document.querySelector("#price").value);\n  if (!name || !(price > 0)) return;\n  basket.push({ name, price });\n  show();\n  event.target.reset();\n});\n';
const s3 = s2.replace('    list.appendChild(li);', '    const remove = document.createElement("button");\n    remove.textContent = "Remove";\n    remove.addEventListener("click", () => {\n      basket.splice(basket.indexOf(item), 1);\n      show();\n    });\n    li.append(" ", remove);\n    list.appendChild(li);');
const add = 'const add = async (n, p) => { t.type("#item", n); t.type("#price", p); t.submit("#add"); await t.sleep(30); };';
const check = body => new Function("return async t => { " + body + " }")();

TropPath.extra("js", [
{ title: "Rock, paper, scissors", intro: "The page and buttons are ready. You write who wins, make the computer choose and keep score.",
  html: rpsHtml, start: "// your game starts here\n",
  steps: [
    { title: "Who wins?", task: ["Write `winner(you, them)`. Both are `\"rock\"`, `\"paper\"` or `\"scissors\"`. Return `\"draw\"`, `\"you\"` or `\"them\"`."], hint: "An object can say what each choice beats: `{ rock: \"scissors\", ... }`.", sol: r1,
      checks: [["All nine pairs are judged right", check('const beats = { rock: "scissors", paper: "rock", scissors: "paper" }; for (const a in beats) for (const b in beats) t.call("winner", [a, b], a === b ? "draw" : beats[a] === b ? "you" : "them");')]] },
    { title: "Play a round", task: ["Write `play(you)`: pick a random choice for the computer, show it and the result in `#result`, and return the result.", "Clicking a button plays that choice."], hint: "`choices[Math.floor(Math.random() * 3)]`", sol: r2,
      checks: [["play returns a result", check('for (let i = 0; i < 12; i++) t.ok(["draw", "you", "them"].includes(t.get("play(\'rock\')")), "play should return draw, you or them.");')], ["A click shows the round", check('t.click("#paper"); await t.sleep(30); t.ok(/rock|paper|scissors/i.test(t.text("#result")), "Show the computer\'s choice in #result.");')]] },
    { title: "Keep score", task: ["Count your wins and show them in `#score` as `Wins: 2`, updated after every round."], hint: "Keep `let wins = 0;` outside the function.", sol: r3,
      checks: [["The score counts only your wins", check('let n = 0; for (let i = 0; i < 30; i++) if (t.get("play(\'rock\')") === "you") n++; await t.sleep(20); t.is(t.text("#score"), "Wins: " + n, "#score");')]] },
  ] },
{ title: "Shopping basket", intro: "A basket that adds items, totals the price and lets you take things out again.",
  html: shopHtml, start: "// your basket starts here\n",
  steps: [
    { title: "Add it up", task: ["Make an empty array `basket`, and write `totalOf(items)` that adds up the `price` of every item."], hint: "`items.reduce((sum, item) => sum + item.price, 0)`", sol: s1,
      checks: [["totalOf adds the prices", check('t.call("totalOf", [[{ price: 2 }, { price: 3.5 }]], 5.5); t.call("totalOf", [[]], 0);')]] },
    { title: "The form", task: ["When the form is submitted, push `{ name, price }` to `basket`, list it in `#list` as `Milk: 1.20`, and show `Total: 1.20` in `#total`.", "Ignore an empty name or a price of 0 or less."], hint: "Listen for `submit` on `#add` and call `event.preventDefault()`.", sol: s2,
      checks: [["Items are listed with the total", check(add + 'await add("Milk", "1.2"); await add("Bread", "2.05"); t.count("#list li", 2); t.match("#list li", /Milk: 1\\.20/); t.match("#total", /Total: 3\\.25/);')], ["Empty entries are ignored", check(add + 'await add("", "3"); await add("Air", "0"); t.is(t.$$("#list li").length, 0, "The number of items");')]] },
    { title: "Take it out", task: ["Give every item a `Remove` button that takes it out of the basket and updates the total."], hint: "`basket.splice(basket.indexOf(item), 1)`, then draw the list again.", sol: s3,
      checks: [["Remove takes the item out", check(add + 'await add("Milk", "1.2"); await add("Bread", "2"); t.click("#list li button"); await t.sleep(30); t.is(t.$$("#list li").length, 1, "The number of items"); t.match("#total", /Total: 2\\.00/);')]] },
  ] },
]);
})();
