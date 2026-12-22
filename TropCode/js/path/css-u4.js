/* CSS path, unit 4: grid and responsive design. */
(function () {
const C = TropPath.ck;
const L = (t, body, html, ex, task, start, sol, hint, checks) => ({ t, body, html, ex, task, start, sol, hint, checks });
const grid = '<div class="grid">\n  <div class="item">1</div><div class="item">2</div><div class="item">3</div><div class="item">4</div>\n</div>';
const skin = ".item { background: #b7e4c7; color: #1b4332; padding: 12px; }\n";
const rects = "const r = t.$$('.item').map(e => e.getBoundingClientRect()), b = t.box('.grid'); ";
const cols = n => `t.is(getComputedStyle(t.$('.grid')).gridTemplateColumns.split(' ').length, ${n}, 'The number of columns');`;
const base = "body {\n  background: #faf7f2;\n  color: #222831;\n  font-family: system-ui, sans-serif;\n  line-height: 1.6;\n}\nh1 {\n  font-size: 2.5rem;\n  line-height: 1.2;\n}\nh2 {\n  color: #1d6f64;\n}\na {\n  color: #a23c22;\n}\nnav a:hover {\n  color: #1d6f64;\n}\nmain {\n  max-width: 700px;\n  margin: 0 auto;\n}\nsection {\n  background: white;\n  border: 1px solid #e3ddd2;\n  border-radius: 12px;\n  padding: 20px;\n  margin-bottom: 20px;\n}\nimg {\n  max-width: 100%;\n  height: auto;\n}\ntable {\n  border-collapse: collapse;\n  width: 100%;\n}\nth, td {\n  border-bottom: 1px solid #e3ddd2;\n  padding: 8px;\n  text-align: left;\n}\nheader {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n  max-width: 700px;\n  margin: 0 auto;\n}\nnav {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}\nform {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\ninput, select, textarea {\n  font: inherit;\n  padding: 8px;\n  border: 1px solid #b9b2a5;\n  border-radius: 8px;\n}\nbutton {\n  font: inherit;\n  padding: 10px 20px;\n  background: #1d6f64;\n  color: white;\n  border: 0;\n  border-radius: 999px;\n}\n";
const s1 = base + "main ul {\n  list-style: none;\n  padding: 0;\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));\n  gap: 12px;\n}\nmain li {\n  background: #eef6f4;\n  border-radius: 10px;\n  padding: 12px;\n}\n";
const s2 = s1 + "h1 {\n  font-size: clamp(2rem, 6vw, 3.25rem);\n}\n";
const s3 = s2 + "header {\n  flex-direction: column;\n}\n@media (min-width: 640px) {\n  header {\n    flex-direction: row;\n  }\n}\n";
TropPath.unit("css", { n: 4, title: "Grid and every screen", blurb: "Columns, areas and layouts that adapt to phones.",
lessons: [
L("Grid columns", ["`display: grid` with `grid-template-columns` lays items out in columns. Extra items start new rows by themselves.",
  "`grid-template-columns: 100px 200px` makes two columns of those widths."],
  grid, skin + ".grid { display: grid; grid-template-columns: 80px 160px; gap: 8px; }",
  "Make two columns, 100px and 200px wide.", skin + ".grid {\n}\n", skin + ".grid { display: grid; grid-template-columns: 100px 200px; }", "Both declarations go on `.grid`.",
  [C.run("Columns of 100px and 200px", "t.is(getComputedStyle(t.$('.grid')).display, 'grid', 'The display'); t.is(t.css('.grid', 'grid-template-columns'), '100px 200px', 'The columns');")]),
L("Fractions and repeat", ["`fr` is a share of the free space: `1fr 2fr` gives the second column twice as much.",
  "`repeat(3, 1fr)` is short for `1fr 1fr 1fr`."],
  grid, skin + ".grid { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; }",
  "Make four equal columns with a 6px gap.", skin + ".grid {\n  display: grid;\n}\n", skin + ".grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 6px; }", "`repeat(4, 1fr)`",
  [C.run("Four equal columns", cols(4) + rects + "t.ok(Math.abs(r[0].width - r[3].width) < 1 && r[0].top === r[3].top, 'All four equal, on one row.');"), C.css("6px gap", ".grid", "column-gap", "6px")]),
L("Columns that fit themselves", ["`repeat(auto-fit, minmax(150px, 1fr))` makes as many columns as fit, each at least 150px, sharing what's left.",
  "It adapts from phone to desktop without any other rules."],
  grid, skin + ".grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }",
  "Make columns that are at least 140px wide, as many as fit.", skin + ".grid {\n  display: grid;\n  gap: 8px;\n}\n", skin + ".grid { display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }", "`repeat(auto-fit, minmax(140px, 1fr))`",
  [C.run("Two columns on a phone", cols(2), { width: 360 }), C.run("Four or more on a wide screen", rects + "t.ok(r[0].top === r[3].top && r[0].width >= 140, 'On a wide screen all four should share one row.');", { width: 900 })]),
L("Spanning cells", ["`grid-column: span 2` makes an item cover two columns. `grid-row: span 2` covers two rows.",
  "`grid-column: 1 / -1` runs from the first grid line to the last: the full width."],
  grid, skin + ".grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n.item:first-child { grid-column: 1 / -1; }",
  "With three columns, make the first item span the full width.", skin + ".grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}\n", skin + ".grid { display: grid; grid-template-columns: repeat(3, 1fr); }\n.item:first-child { grid-column: span 3; }", "`.item:first-child { grid-column: 1 / -1; }`",
  [C.run("The first item is as wide as the grid", rects + "t.ok(Math.abs(r[0].width - b.width) < 1, 'Item 1 should cover all three columns.'); t.ok(r[1].top >= r[0].bottom && r[1].top === r[3].top, 'Items 2 to 4 share the next row.');")]),
L("Named areas", ["`grid-template-areas` draws your layout with words, one string per row.",
  "Then each child says where it goes with `grid-area`."],
  '<div class="page">\n  <header>Head</header>\n  <aside>Side</aside>\n  <main>Main</main>\n  <footer>Foot</footer>\n</div>', '.page { display: grid; grid-template-columns: 90px 1fr; gap: 6px;\n  grid-template-areas: "head head" "side main" "foot foot"; }\nheader { grid-area: head; }\naside { grid-area: side; }\nmain { grid-area: main; }\nfooter { grid-area: foot; }\n.page > * { background: #ddd6f3; padding: 10px; }',
  "Lay out the page: header across the top, the side column on the RIGHT of main, footer across the bottom.", '.page {\n  display: grid;\n  grid-template-columns: 1fr 90px;\n}\n.page > * { background: #ddd; padding: 8px; }\n', '.page { display: grid; grid-template-columns: 1fr 90px; grid-template-areas: "h h" "m s" "f f"; }\n.page > * { background: #ddd; padding: 8px; }\nheader { grid-area: h; }\naside { grid-area: s; }\nmain { grid-area: m; }\nfooter { grid-area: f; }', "The middle row is `\"main side\"`.",
  [C.run("Header and footer span, side on the right", "const g = t.box('.page'), h = t.box('header'), a = t.box('aside'), m = t.box('main'), f = t.box('footer'); t.ok(Math.abs(h.width - g.width) < 1 && Math.abs(f.width - g.width) < 1, 'Header and footer should span the full width.'); t.ok(h.bottom <= m.top + 1 && f.top >= m.bottom - 1, 'Header on top, footer at the bottom.'); t.ok(a.left >= m.right - 1 && Math.abs(a.top - m.top) < 1, 'The side column sits to the right of main.');")]),
L("Lining up in a grid", ["`justify-items` places items across their cells and `align-items` down them.",
  "`place-items: center` does both at once. `place-content: center` moves the whole grid instead."],
  '<div class="grid">\n  <div class="item">☀</div><div class="item">☂</div>\n</div>', skin + ".grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 90px; place-items: center; }",
  "Centre each symbol in its cell, both ways. The rows are 100px tall.", skin + ".grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  grid-auto-rows: 100px;\n}\n", skin + ".grid { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 100px; justify-items: center; align-items: center; }", "`place-items: center;`",
  [C.run("Centred in the cells", rects + "const mid = (b.left + b.right) / 2; t.ok(r[0].height < 90 && r[0].width < b.width / 4, 'Centre the items so they are only as big as their symbol.'); t.ok(Math.abs((r[0].left + r[0].right) / 2 - (b.left + mid) / 2) < 2, 'Centre across.'); t.ok(Math.abs((r[0].top + r[0].bottom) / 2 - (b.top + 50)) < 2, 'Centre down.');")]),
L("Units that scale", ["`%` is a share of the parent. `vw` and `vh` are hundredths of the screen's width and height. `em` follows the current text size, `rem` the page's.",
  "Use `ch` for reading width: `max-width: 60ch` keeps lines comfortable."],
  '<div class="half">Half</div>\n<p class="story">A long line of text that should stay easy to read even on a very wide screen, not stretch across it.</p>', ".half { width: 50%; background: #ffc8dd; }\n.story { max-width: 30ch; }",
  "Make `.half` 75% wide, and limit `.story` to 40ch.", ".half {\n  background: pink;\n}\n", ".half { background: pink; width: 75%; }\n.story { max-width: 40ch; }", "`width: 75%;` and `max-width: 40ch;`",
  [C.run("Three quarters of the page", "const r = t.box('.half').width / document.body.getBoundingClientRect().width; t.ok(Math.abs(r - .75) < .01, 'Set width: 75%.');", { width: 800 }), C.run("Lines limited to 40 characters", "const i = document.createElement('div'); i.style.width = '40ch'; t.$('.story').append(i); const w = i.getBoundingClientRect().width; i.remove(); t.ok(Math.abs(t.box('.story').width - w) < 2, 'Set max-width: 40ch on .story.');", { width: 900 })]),
L("clamp, min and max", ["`clamp(2rem, 6vw, 4rem)` picks the middle value but never goes below the first or above the last.",
  "`min(90%, 600px)` takes whichever is smaller, giving a box that fits phones and stops growing on desktops."],
  '<h1>Big ideas</h1>\n<div class="wrap">Fits any screen</div>', "h1 { font-size: clamp(1.8rem, 8vw, 4rem); }\n.wrap { width: min(90%, 500px); margin: auto; background: #caf0f8; }",
  "Make the `h1` scale with the screen between 32px and 56px, and `.wrap` 90% wide but never over 600px.", "h1 {\n}\n.wrap {\n}\n", "h1 { font-size: clamp(32px, 7vw, 56px); }\n.wrap { width: 90%; max-width: 600px; }", "`clamp(2rem, 7vw, 3.5rem)` and `min(90%, 600px)`.",
  [C.run("32px on a small screen", "t.is(Math.round(t.px('h1', 'font-size')), 32, 'The h1 size at 360px');", { width: 360 }), C.run("No more than 56px on a wide one, and the box stops at 600px", "t.is(Math.round(t.px('h1', 'font-size')), 56, 'The h1 size at 1200px'); t.is(Math.round(t.box('.wrap').width), 600, 'The box width');", { width: 1200 })]),
L("Media queries", ["`@media (min-width: 600px) { … }` applies the rules inside only when the screen is at least that wide.",
  "Write the phone styles first, then add changes for wider screens."],
  '<div class="box">Resize me</div>', ".box { background: #ffb4a2; padding: 10px; }\n@media (min-width: 600px) {\n  .box { background: #b5e48c; }\n}",
  "Make `.box` `tomato` on phones, and `seagreen` from 700px wide.", ".box {\n  padding: 10px;\n}\n", ".box { padding: 10px; background: tomato; }\n@media screen and (min-width: 700px) {\n  .box { background: seagreen; }\n}", "`@media (min-width: 700px) { .box { … } }`",
  [C.css("Tomato on a phone", ".box", "background-color", "tomato", { width: 390 }), C.css("Still tomato just below 700px", ".box", "background-color", "tomato", { width: 690 }), C.css("Seagreen when wide", ".box", "background-color", "seagreen", { width: 800 })]),
L("Phone first layouts", ["A common pattern: one column on phones, several side by side on larger screens.",
  "Start with the simple stack, then turn on columns inside a media query."],
  grid, skin + ".grid { display: grid; gap: 8px; }\n@media (min-width: 600px) {\n  .grid { grid-template-columns: 1fr 1fr; }\n}",
  "One column below 640px; four equal columns from 640px up.", skin + ".grid {\n  display: grid;\n  gap: 8px;\n}\n", skin + ".grid { display: grid; gap: 8px; }\n@media (min-width: 640px) { .grid { grid-template-columns: repeat(4, 1fr); } }", "Add `grid-template-columns` inside `@media (min-width: 640px)`.",
  [C.run("One column on a phone", cols(1), { width: 390 }), C.run("Four on a wide screen", cols(4), { width: 900 })]),
],
project: { title: "Fit every screen", plain: true, carry: "css-p3", tall: true, blurb: "Grids and responsive type so your site works on any phone.",
  intro: "Make your list a grid of tiles, your title scale with the screen, and your header stack on phones.",
  steps: [
  { title: "A grid of tiles", task: ["Turn your list in `main` into a grid with columns that fit themselves (at least 120px each), no bullets, and a gap."], hint: "`main ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; list-style: none; padding: 0; }`",
    files: { css: s1 }, checks: [C.css("A grid without bullets", "main ul", "display", "grid"), C.css("No bullets", "main li", "list-style-type", "none"), C.run("Several columns on a wide screen", "t.ok(t.css('main ul', 'grid-template-columns').split(' ').length >= 3, 'Use repeat(auto-fit, minmax(150px, 1fr)).');", { width: 900 }), C.num("A gap between tiles", "main ul", "column-gap", 4, null)] },
  { title: "A title that scales", task: ["Size your `h1` with `clamp()`: no bigger than 40px on a 360px phone, and at least 44px on a 1200px screen."], hint: "`h1 { font-size: clamp(2rem, 6vw, 3.25rem); }`",
    files: { css: s2 }, checks: [C.run("Sensible on a phone", "t.ok(t.px('h1', 'font-size') <= 40.5, 'The title is too big on a phone.');", { width: 360 }), C.run("Big on a desktop", "t.ok(t.px('h1', 'font-size') >= 44, 'The title should reach at least 44px on wide screens.');", { width: 1200 })] },
  { title: "Stack on phones", task: ["On phones, stack your name above the menu (`flex-direction: column`). From 640px, put them side by side with a media query."], hint: "`header { flex-direction: column; } @media (min-width: 640px) { header { flex-direction: row; } }`",
    files: { css: s3 }, checks: [C.css("Stacked on a phone", "header", "flex-direction", "column", { width: 390 }), C.css("Side by side when wide", "header", "flex-direction", "row", { width: 900 }), C.run("Nothing spills off a phone", "t.ok(document.documentElement.scrollWidth <= innerWidth + 1, 'Something is wider than the phone screen.');", { width: 360 })] },
  ] },
});
})();
