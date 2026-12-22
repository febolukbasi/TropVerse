/* Two beginner projects for the Page Lab, written in all three languages.
   (The to-do list, quiz game and weather page are the path projects from units 3, 1 and 4.) */
(function () {
const themeHtml = '<h1>My page</h1>\n<p>Welcome to my corner of the web.</p>\n';
const themeHtml1 = themeHtml + '<button id="theme">Dark mode</button>\n';
const themeCss = "body { background: #ffffff; color: #111111; }\n";
const themeCss2 = themeCss + "body.dark { background: #15191c; color: #eeeeee; }\n";
const themeJs3 = 'const button = document.querySelector("#theme");\n\nbutton.addEventListener("click", () => {\n  document.body.classList.toggle("dark");\n});\n';
const themeJs4 = 'const button = document.querySelector("#theme");\n\nfunction apply(dark) {\n  document.body.classList.toggle("dark", dark);\n  button.textContent = dark ? "Light mode" : "Dark mode";\n}\n\nbutton.addEventListener("click", () => {\n  const dark = !document.body.classList.contains("dark");\n  apply(dark);\n  localStorage.setItem("theme", dark ? "dark" : "light");\n});\n\napply(localStorage.getItem("theme") === "dark");\n';

const tipHtml = "<h1>Tip calculator</h1>\n";
const tipHtml1 = tipHtml + '<p><label>Bill <input id="bill" type="number" min="0"></label></p>\n<p><label>Tip % <input id="tip" type="number" value="10"></label></p>\n<p><label>People <input id="people" type="number" value="2" min="1"></label></p>\n<button id="calc">Work it out</button>\n<p id="result"></p>\n';
const tipCss = "label { display: block; }\n";
const tipCss2 = tipCss + "#result { font-size: 28px; font-weight: bold; }\n#calc { background: #2a9d8f; color: white; }\n";
const tipJs3 = "function tipPerPerson(bill, tipPercent, people) {\n  return bill * (1 + tipPercent / 100) / people;\n}\n";
const tipJs4 = tipJs3 + '\nconst read = id => Number(document.querySelector(id).value);\n\ndocument.querySelector("#calc").addEventListener("click", () => {\n  const bill = read("#bill"), tip = read("#tip"), people = read("#people");\n  const result = document.querySelector("#result");\n  if (bill <= 0 || tip < 0 || people < 1) {\n    result.textContent = "Please check your numbers";\n    return;\n  }\n  result.textContent = `Each pays ${tipPerPerson(bill, tip, people).toFixed(2)}`;\n});\n';

TropPath.guided = [
{ key: "theme", title: "Theme button", blurb: "Your first interactive page: one button that switches dark mode.",
  intro: "Build a page with a dark mode switch. You write a little of each language: HTML for the button, CSS for the dark look, JavaScript to connect them.",
  html: themeHtml, css: themeCss, start: "// JavaScript comes in step 3\n",
  steps: [
  { title: "Add a button (HTML)", tab: "html",
    task: ["In the HTML tab, add a button with the id `theme` that says `Dark mode`."],
    hint: "`<button id=\"theme\">Dark mode</button>`", sol: "// JavaScript comes in step 3\n", files: { html: themeHtml1 },
    checks: [["There is a button with the id theme", async t => { const b = t.$("#theme"); t.ok(b && b.tagName === "BUTTON", "Add a <button> with id=\"theme\"."); t.ok(b.textContent.trim(), "Give the button some text."); }]] },
  { title: "Design dark mode (CSS)", tab: "css",
    task: ["In the CSS tab, add a rule for `body.dark` with a dark `background` and a light text `color`. You'll switch it on in the next step."],
    hint: "`body.dark { background: #15191c; color: #eeeeee; }`", sol: "// JavaScript comes in step 3\n", files: { css: themeCss2 },
    checks: [["With the class dark, the page is dark with light text", async t => { const light = c => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }; document.body.classList.add("dark"); const s = getComputedStyle(document.body); t.ok(light(s.backgroundColor) < 0.35, "body.dark needs a dark background."); t.ok(light(s.color) > 0.6, "body.dark needs a light text color."); }]] },
  { title: "Switch it (JavaScript)", tab: "js",
    task: ["Make clicking the button add the class `dark` to the `body`, and clicking again take it off."],
    hint: "`document.body.classList.toggle(\"dark\")` inside a click listener.", sol: themeJs3,
    checks: [["Click for dark, click again for light", async t => { t.ok(!document.body.classList.contains("dark"), "Start in light mode."); t.click("#theme"); t.ok(document.body.classList.contains("dark"), "The first click should add the class dark to body."); t.click("#theme"); t.ok(!document.body.classList.contains("dark"), "The second click should remove it."); }]] },
  { title: "Label it and remember it", tab: "js",
    task: ["While dark, the button should say `Light mode`, otherwise `Dark mode`.", "Save the choice in `localStorage` under `theme` as `\"dark\"` or `\"light\"`, and apply it when the page loads."],
    hint: "Write one `apply(dark)` function for the class and the label, and call it both on click and at the start.", sol: themeJs4,
    checks: [["The label follows the theme and the choice is saved", async t => { t.click("#theme"); t.is([t.text("#theme"), t.store.theme], ["Light mode", "dark"], "[button text, saved theme] after one click"); t.click("#theme"); t.is([t.text("#theme"), t.store.theme], ["Dark mode", "light"], "[button text, saved theme] after two clicks"); }],
      ["A saved dark theme comes back", async t => { t.ok(document.body.classList.contains("dark"), "Apply the saved theme when the page loads."); t.is(t.text("#theme"), "Light mode", "The button text"); }, { store: { theme: "dark" } }]] },
  ] },
{ key: "tip", title: "Tip calculator", blurb: "Inputs, a sum and an answer: a tool you'll really use.",
  intro: "Build a calculator that splits a bill with a tip. You write the form, style the answer and do the maths.",
  html: tipHtml, css: tipCss, start: "// JavaScript comes in step 3\n",
  steps: [
  { title: "The form (HTML)", tab: "html",
    task: ["Add three number inputs with the ids `bill`, `tip` and `people`, each with a `<label>`. Then a button with the id `calc` and a paragraph with the id `result`."],
    hint: "Putting the input inside its label works well: `<label>Bill <input id=\"bill\" type=\"number\"></label>`", sol: "// JavaScript comes in step 3\n", files: { html: tipHtml1 },
    checks: [["Three labelled number inputs", async t => { for (const id of ["bill", "tip", "people"]) { const i = t.$("#" + id); t.ok(i && i.type === "number", "Add <input type=\"number\" id=\"" + id + "\">."); t.ok(i.labels.length, "The input " + id + " needs a label."); } }],
      ["A button and a place for the answer", async t => { t.ok(t.$("button#calc"), "Add a <button id=\"calc\">."); t.ok(t.$("#result"), "Add an element with id=\"result\"."); }]] },
  { title: "Make it clear (CSS)", tab: "css",
    task: ["Make `#result` big (at least 24px) and give the `#calc` button its own `background` colour."],
    hint: "`#result { font-size: 28px; }` and `#calc { background: #2a9d8f; color: white; }`", sol: "// JavaScript comes in step 3\n", files: { css: tipCss2 },
    checks: [["The answer is big", async t => t.ok(parseFloat(getComputedStyle(t.$("#result")).fontSize) >= 24, "Set the font-size of #result to 24px or more.")],
      ["The button has its own colour", async t => { const plain = document.createElement("button"); document.body.append(plain); t.ok(getComputedStyle(t.$("#calc")).backgroundColor !== getComputedStyle(plain).backgroundColor, "Give #calc a background colour."); }]] },
  { title: "The maths (JavaScript)", tab: "js",
    task: ["Write `tipPerPerson(bill, tipPercent, people)` that returns what each person pays, tip included."],
    hint: "Add the tip first: `bill * (1 + tipPercent / 100)`, then divide.", sol: tipJs3,
    checks: [["Works out each share", async t => { t.call("tipPerPerson", [100, 10, 2], 55); t.call("tipPerPerson", [60, 0, 3], 20); t.call("tipPerPerson", [45, 20, 1], 54); }]] },
  { title: "Connect it up", tab: "js",
    task: ["When `calc` is clicked, show `Each pays 27.50` (two decimals) in `#result`.", "If the bill isn't above 0, the tip is below 0 or there's less than 1 person, show `Please check your numbers`."],
    hint: "`Number(input.value)` reads a number, and `toFixed(2)` formats it.", sol: tipJs4,
    checks: [["Shows each share with two decimals", async t => { t.type("#bill", "50"); t.type("#tip", "10"); t.type("#people", "2"); t.click("#calc"); t.is(t.text("#result"), "Each pays 27.50", "The result"); }],
      ["Catches impossible numbers", async t => { for (const [b, tip, n] of [["0", "10", "2"], ["50", "-1", "2"], ["50", "10", "0"], ["", "10", "2"]]) { t.type("#bill", b); t.type("#tip", tip); t.type("#people", n); t.click("#calc"); t.is(t.text("#result"), "Please check your numbers", "With bill " + (b || "empty") + ", tip " + tip + ", people " + n + ", the result"); } }]] },
  ] },
];
})();
