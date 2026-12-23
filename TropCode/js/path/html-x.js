/* HTML: extra projects. Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const check = body => new Function("return async t => { " + body + " }")();
const r1 = "<h1>Tomato soup</h1>\n<p>A warm bowl in half an hour.</p>\n<h2>Ingredients</h2>\n<ul>\n  <li>6 tomatoes</li>\n  <li>1 onion</li>\n  <li>500 ml stock</li>\n</ul>\n";
const r2 = r1 + "<h2>Method</h2>\n<ol>\n  <li>Chop the onion and fry it gently.</li>\n  <li>Add the tomatoes and stock.</li>\n  <li>Simmer for 20 minutes, then blend.</li>\n</ol>\n";
const r3 = r2 + "<h2>Times</h2>\n<table>\n  <caption>How long it takes</caption>\n  <tr><th scope=\"col\">Job</th><th scope=\"col\">Minutes</th></tr>\n  <tr><td>Preparing</td><td>10</td></tr>\n  <tr><td>Cooking</td><td>20</td></tr>\n</table>\n";
const e1 = "<header>\n  <h1>Garden party</h1>\n</header>\n<main>\n  <p>Saturday <time datetime=\"2027-06-12\">12 June 2027</time>, from three o'clock.</p>\n</main>\n";
const e2 = e1.replace("</main>", "  <form>\n    <label for=\"name\">Your name</label>\n    <input id=\"name\" name=\"name\" required>\n    <label for=\"email\">Email</label>\n    <input id=\"email\" name=\"email\" type=\"email\" required>\n    <button>I'm coming</button>\n  </form>\n</main>");
const e3 = e2.replace("    <button>", "    <label for=\"guests\">How many guests?</label>\n    <input id=\"guests\" name=\"guests\" type=\"number\" min=\"0\" max=\"3\">\n    <fieldset>\n      <legend>Food</legend>\n      <label><input type=\"radio\" name=\"food\" value=\"any\" checked> Anything</label>\n      <label><input type=\"radio\" name=\"food\" value=\"veg\"> Vegetarian</label>\n    </fieldset>\n    <button>");
const step = (title, task, hint, html, checks) => ({ title, task: [].concat(task), hint, tab: "html", files: { html }, checks });

TropPath.extra("html", [
{ title: "Recipe page", intro: "A recipe anyone could cook from, with its parts marked up properly.",
  html: "<!-- your recipe -->\n", css: "body { font-family: sans-serif; }\ntable { border-collapse: collapse; }\ntd, th { border: 1px solid; padding: 4px 10px; }\n", start: "",
  steps: [
    step("Name and ingredients", "Add an `h1` with the dish, a paragraph about it, and under an `h2` a `ul` with at least three ingredients.", "`<ul><li>…</li></ul>`", r1,
      [["One title and a sentence about it", check('t.is(t.$$("h1").length, 1, "The number of h1 headings"); t.ok(t.$("p") && t.text("p").length > 5, "Add a sentence in a <p>.");')], ["Three ingredients in a list", check('t.ok(t.$("h2"), "Add an <h2>."); t.count("ul li", 3);')]]),
    step("The method", "Add another `h2` and an ordered list `ol` with at least three steps.", "`<ol>` numbers the items for you.", r2,
      [["Three numbered steps", check('t.count("h2", 2); t.count("ol li", 3);')]]),
    step("A timing table", "Add a `table` with a `caption`, a row of headings using `th`, and at least two rows of times.", "`<tr><th>Job</th><th>Minutes</th></tr>`", r3,
      [["A captioned table with headings", check('t.ok(t.$("table caption"), "Give the table a <caption>."); t.count("table th", 2); t.count("table tr", 3);')]]),
  ] },
{ title: "Event sign-up page", intro: "An invitation with a form that people can use with a mouse, a keyboard or a screen reader.",
  html: "<!-- your invitation -->\n", css: "body { font-family: sans-serif; }\nlabel, input, button { display: block; margin-bottom: 6px; }\nfieldset label input { display: inline; }\n", start: "",
  steps: [
    step("The invitation", "Add a `header` with an `h1`, and a `main` holding a paragraph with the date in a `time` element that has a `datetime` attribute.", "`<time datetime=\"2027-06-12\">12 June</time>`", e1,
      [["A header with the title", check('t.ok(t.$("header h1"), "Put the h1 inside a <header>.");')], ["A real date in main", check('t.ok(t.$("main time[datetime]"), "Add <time datetime=…> inside <main>.");')]]),
    step("The form", "Inside `main`, add a form with a required name and a required email field, each with a `label`, and a button.", "`<label for=\"name\">` matches `id=\"name\"`.", e2,
      [["Name and email are required and labelled", check('const i = [...t.$$("form input[required]")]; t.ok(i.length >= 2, "Two inputs need the required attribute."); t.ok(t.$("form input[type=email]"), "Use type=email."); t.ok(i.every(x => x.labels.length), "Every input needs a label.");')], ["A button to send it", check('t.ok(t.$("form button"), "Add a <button>.");')]]),
    step("Choices", "Add a number field for guests (from 0 to 3), and a `fieldset` with a `legend` and two radio buttons sharing one `name`.", "`type=\"number\" min=\"0\" max=\"3\"`", e3,
      [["Guests from 0 to 3", check('const n = t.$("input[type=number]"); t.ok(n && n.min === "0" && n.max === "3", "A number input with min 0 and max 3."); t.ok(n.labels.length, "Label it.");')], ["A labelled group of two choices", check('t.ok(t.$("fieldset legend"), "A fieldset needs a legend."); const r = [...t.$$("fieldset input[type=radio]")]; t.ok(r.length >= 2 && new Set(r.map(x => x.name)).size === 1 && r[0].name, "Two radio buttons with the same name.");')]]),
  ] },
]);
})();
