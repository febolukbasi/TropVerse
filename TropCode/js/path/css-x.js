/* CSS: extra projects. Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const C = TropPath.ck;
const pHtml = '<div class="plans">\n  <article class="plan">\n    <h2>Free</h2>\n    <p class="price">0</p>\n    <a href="#">Choose</a>\n  </article>\n  <article class="plan best">\n    <h2>Plus</h2>\n    <p class="price">5</p>\n    <a href="#">Choose</a>\n  </article>\n  <article class="plan">\n    <h2>Team</h2>\n    <p class="price">12</p>\n    <a href="#">Choose</a>\n  </article>\n</div>\n';
const p1 = "body { font-family: sans-serif; }\n.plan {\n  border: 1px solid #999999;\n  border-radius: 12px;\n  padding: 20px;\n  text-align: center;\n}\n";
const p2 = p1 + ".plans {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n.plan { flex: 1 1 180px; }\n";
const p3 = p2 + ".best { border: 3px solid #1d6f64; }\n.plan a {\n  display: inline-block;\n  padding: 12px 20px;\n  background: #1d6f64;\n  color: #ffffff;\n  border-radius: 8px;\n}\n.plan a:hover { background: #14524a; }\n";
const wHtml = '<div class="wall">\n  <figure class="big"><div class="photo"></div><figcaption>Harbour</figcaption></figure>\n  <figure><div class="photo"></div><figcaption>Hills</figcaption></figure>\n  <figure><div class="photo"></div><figcaption>Market</figcaption></figure>\n  <figure><div class="photo"></div><figcaption>Bridge</figcaption></figure>\n  <figure><div class="photo"></div><figcaption>Garden</figcaption></figure>\n</div>\n';
const w1 = "body { font-family: sans-serif; }\nfigure { margin: 0; }\n.photo {\n  aspect-ratio: 4 / 3;\n  background: #5fa9a9;\n  border-radius: 10px;\n}\n";
const w2 = w1 + ".wall {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));\n  gap: 12px;\n}\n";
const w3 = w2 + "@media (min-width: 600px) {\n  .big {\n    grid-column: span 2;\n    grid-row: span 2;\n  }\n}\n";
const step = (title, task, hint, css, checks) => ({ title, task: [].concat(task), hint, tab: "css", files: { css }, checks });

TropPath.extra("css", [
{ title: "Pricing cards", intro: "Three plans side by side on a computer and stacked on a phone.",
  html: pHtml, css: "", start: "",
  steps: [
    step("The card", "Give `.plan` a border, rounded corners of `12px`, `20px` of padding and centred text.", "`border-radius: 12px; text-align: center;`", p1,
      [C.css("Rounded corners", ".plan", "border-top-left-radius", "12px"), C.css("20px of padding", ".plan", "padding-top", "20px"), C.css("Centred text", ".plan", "text-align", "center"), C.css("A border", ".plan", "border-top-style", "solid")]),
    step("Side by side", "Make `.plans` a flex container that wraps, with a `16px` gap. Let each `.plan` grow from a base of `180px`.", "`flex: 1 1 180px`", p2,
      [C.css("The plans are flex items", ".plans", "display", "flex"), C.css("They may wrap", ".plans", "flex-wrap", "wrap"), C.css("16px between them", ".plans", "column-gap", "16px"), C.css("Each starts at 180px", ".plan", "flex-basis", "180px")]),
    step("Make one stand out", "Give `.best` a `3px` border. Turn the links into buttons: `inline-block`, at least `12px` of padding above and below, a background colour and a `:hover` style.", "`.plan a:hover { … }`", p3,
      [C.css("A thicker border on the best plan", ".best", "border-top-width", "3px"), C.css("The link is a block you can pad", ".plan a", "display", "inline-block"), C.num("A comfortable height", ".plan a", "padding-top", 12),
        ["A hover style", "t => t.rule(/\\.plan a:hover|a:hover/, null, \"Add a :hover rule for the link.\")"]]),
  ] },
{ title: "Photo wall", intro: "A grid of pictures that fills the screen, with one featured photo on wider screens.",
  html: wHtml, css: "", start: "",
  steps: [
    step("The pictures", "Remove the `figure` margin, and give `.photo` an `aspect-ratio` of `4 / 3`, a background colour and rounded corners.", "`aspect-ratio: 4 / 3;`", w1,
      [C.css("No margin round figures", "figure", "margin-left", "0px"), C.css("Photos are 4 to 3", ".photo", "aspect-ratio", "4 / 3"), C.num("Rounded corners", ".photo", "border-top-left-radius", 4)]),
    step("The grid", "Make `.wall` a grid with `repeat(auto-fill, minmax(140px, 1fr))` columns and a `12px` gap.", "`grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));`", w2,
      [C.css("A grid", ".wall", "display", "grid"), C.css("12px between photos", ".wall", "column-gap", "12px"), C.run("Two columns fit on a phone", "t.ok(t.css(\".wall\", \"grid-template-columns\").split(\" \").length === 2, \"At this width there should be two columns.\");"), C.run("More columns on a wide screen", "t.ok(t.css(\".wall\", \"grid-template-columns\").split(\" \").length >= 4, \"A wide screen should fit at least four.\");", { width: 800 })]),
    step("A featured photo", "On screens at least `600px` wide, let `.big` span 2 columns and 2 rows.", "Put it inside `@media (min-width: 600px)`.", w3,
      [C.css("Big on wide screens", ".big", "grid-column-start", "span 2", { width: 800 }), C.css("Two rows tall", ".big", "grid-row-start", "span 2", { width: 800 }), C.css("Normal on a phone", ".big", "grid-column-start", "auto")]),
  ] },
]);
})();
