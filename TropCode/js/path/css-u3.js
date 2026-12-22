/* CSS path, unit 3: flexbox and positioning. */
(function () {
const C = TropPath.ck;
const L = (t, body, html, ex, task, start, sol, hint, checks) => ({ t, body, html, ex, task, start, sol, hint, checks });
const row = '<div class="row">\n  <div class="item">A</div>\n  <div class="item">B</div>\n  <div class="item">C</div>\n</div>';
const skin = ".item { background: #8ecae6; color: #023047; padding: 10px; }\n";
const rects = "const r = t.$$('.item').map(e => e.getBoundingClientRect()), b = t.box('.row'); ";
const base = "body {\n  background: #faf7f2;\n  color: #222831;\n  font-family: system-ui, sans-serif;\n  line-height: 1.6;\n}\nh1 {\n  font-size: 2.5rem;\n  line-height: 1.2;\n}\nh2 {\n  color: #1d6f64;\n}\na {\n  color: #a23c22;\n}\nnav a:hover {\n  color: #1d6f64;\n}\nmain {\n  max-width: 700px;\n  margin: 0 auto;\n}\nsection {\n  background: white;\n  border: 1px solid #e3ddd2;\n  border-radius: 12px;\n  padding: 20px;\n  margin-bottom: 20px;\n}\nimg {\n  max-width: 100%;\n  height: auto;\n}\ntable {\n  border-collapse: collapse;\n  width: 100%;\n}\nth, td {\n  border-bottom: 1px solid #e3ddd2;\n  padding: 8px;\n  text-align: left;\n}\n";
const s1 = base + "header {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n  max-width: 700px;\n  margin: 0 auto;\n}\n";
const s2 = s1 + "nav {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n";
const s3 = s2 + "form {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\ninput, select, textarea {\n  font: inherit;\n  padding: 8px;\n  border: 1px solid #b9b2a5;\n  border-radius: 8px;\n}\nbutton {\n  font: inherit;\n  padding: 10px 20px;\n  background: #1d6f64;\n  color: white;\n  border: 0;\n  border-radius: 999px;\n}\n";
TropPath.unit("css", { n: 3, title: "Flexbox and position", blurb: "Rows, columns, spacing and things that stick.",
lessons: [
L("Flex rows", ["`display: flex` on a parent lays its children out in a row.",
  "The parent is the flex container and the children are flex items. `gap` adds space between them."],
  row, skin + ".row { display: flex; gap: 12px; }",
  "Put the three items in a row with 16px between them.", skin + ".row {\n}\n", skin + ".row { display: flex; column-gap: 16px; }", "`display: flex; gap: 16px;` on `.row`.",
  [C.run("On one line", rects + "t.ok(r[0].top === r[1].top && r[1].top === r[2].top && r[1].left > r[0].left, 'Make .row a flex container.');"), C.run("16px apart", rects + "t.is(Math.round(r[1].left - r[0].right), 16, 'The space between A and B');")]),
L("Spreading along the row", ["`justify-content` places items along the main direction: `flex-start`, `center`, `flex-end`, `space-between` or `space-around`.",
  "`space-between` pushes the first and last items to the edges."],
  row, skin + ".row { display: flex; justify-content: center; }",
  "Push the items apart so A touches the left edge and C the right.", skin + ".row {\n  display: flex;\n}\n", skin + ".row { display: flex; justify-content: space-between; }", "`justify-content: space-between;`",
  [C.run("Edges and even space", rects + "t.ok(Math.abs(r[0].left - b.left) < 1 && Math.abs(r[2].right - b.right) < 1, 'A and C should touch the edges.'); t.ok(Math.abs((r[1].left - r[0].right) - (r[2].left - r[1].right)) < 2, 'The spaces should match.');")]),
L("Centring both ways", ["`align-items` places items across the row: `stretch` (the default), `center`, `flex-start`, `flex-end`.",
  "`justify-content: center` with `align-items: center` centres anything both ways. The container needs a height to centre within."],
  '<div class="stage">\n  <div class="star">★</div>\n</div>', ".stage { height: 160px; background: #023047; display: flex; justify-content: center; align-items: center; }\n.star { color: gold; font-size: 40px; }",
  "Centre the star in the middle of the 200px tall stage.", ".stage {\n  height: 200px;\n  background: #222;\n}\n.star { color: gold; font-size: 40px; }\n", ".stage { height: 200px; background: #222; display: grid; place-items: center; }\n.star { color: gold; font-size: 40px; }", "Three declarations on `.stage`.",
  [C.run("Centred across and down", "const s = t.box('.stage'), k = t.box('.star'); t.ok(Math.abs((k.left + k.right) - (s.left + s.right)) < 2, 'Centre it left to right.'); t.ok(Math.abs((k.top + k.bottom) - (s.top + s.bottom)) < 2, 'Centre it top to bottom.');"), C.css("The stage is still 200px tall", ".stage", "height", "200px")]),
L("Flex columns", ["`flex-direction: column` stacks items from top to bottom.",
  "The directions swap: `justify-content` now works downwards and `align-items` across."],
  row, skin + ".row { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }",
  "Stack the items in a column, centred across, with 10px between them.", skin + ".row {\n  display: flex;\n}\n", skin + ".row { display: flex; flex-direction: column; align-items: center; gap: 10px; }", "`flex-direction: column; align-items: center;`",
  [C.run("Stacked with 10px gaps", rects + "t.is([Math.round(r[1].top - r[0].bottom), Math.round(r[2].top - r[1].bottom)], [10, 10], 'The gaps');"), C.run("Centred across", rects + "t.ok(r.every(x => Math.abs((x.left + x.right) - (b.left + b.right)) < 2), 'Centre the items with align-items.'); t.ok(r[0].width < b.width, 'Items should be only as wide as their content.');")]),
L("Wrapping", ["By default a flex row squeezes everything onto one line.",
  "`flex-wrap: wrap` lets items drop to a new line when there isn't room, which is what makes a row work on phones."],
  '<div class="row">\n  <div class="item">Alps</div><div class="item">Andes</div><div class="item">Atlas</div><div class="item">Urals</div>\n</div>', skin + ".row { display: flex; flex-wrap: wrap; gap: 8px; }\n.item { width: 140px; }",
  "Each item is 150px wide. Let them wrap, with a 12px gap.", skin + ".item { width: 150px; box-sizing: border-box; }\n.row {\n  display: flex;\n}\n", skin + ".item { width: 150px; box-sizing: border-box; }\n.row { display: flex; flex-flow: row wrap; gap: 12px; }", "`flex-wrap: wrap;`",
  [C.run("Two per line, not squashed", rects + "t.is(Math.round(r[0].width), 150, 'Each item width'); t.ok(r[0].top === r[1].top && r[2].top > r[0].bottom, 'The third item should move to a new line.');"), C.run("12px between", rects + "t.is([Math.round(r[1].left - r[0].right), Math.round(r[2].top - r[0].bottom)], [12, 12], '[side gap, row gap]');")]),
L("Sharing the space", ["`flex: 1` on items shares the free space equally.",
  "`flex: 2` takes twice the share of `flex: 1`. An item without `flex` stays as wide as its content."],
  row, skin + ".row { display: flex; gap: 6px; }\n.item { flex: 1; }\n.item:first-child { flex: 2; }",
  "Make the three items equal widths that fill the row.", skin + ".row {\n  display: flex;\n}\n", skin + ".row { display: flex; }\n.item { flex: 1 1 0; }", "`.item { flex: 1; }`",
  [C.run("Equal and filling the row", rects + "const w = r.map(x => x.width); t.ok(Math.max(...w) - Math.min(...w) < 1, 'The widths should be equal.'); t.ok(w[0] + w[1] + w[2] > b.width - 40, 'Together they should fill the row.');")]),
L("Pushing one item away", ["`margin-left: auto` soaks up all the free space, pushing that item to the far end. Great for a Log in link in a menu.",
  "`align-self` moves one item across on its own, and `order` changes where it appears (but not the keyboard order, so use it sparingly)."],
  '<nav class="row">\n  <a class="item" href="#">Home</a>\n  <a class="item" href="#">Tours</a>\n  <a class="item join" href="#">Join</a>\n</nav>', ".row { display: flex; gap: 10px; }\n.join { margin-left: auto; }",
  "Keep Home and Tours on the left and send Join to the right.", ".row {\n  display: flex;\n  gap: 10px;\n}\n", ".row { display: flex; gap: 10px; }\n.item:last-child { margin-left: auto; }", "`.join { margin-left: auto; }`",
  [C.run("Join sits at the right", rects + "t.ok(Math.abs(r[2].right - b.right) < 1, 'Join should touch the right edge.');"), C.run("The others stay together", rects + "t.ok(r[1].left - r[0].right < 20 && Math.abs(r[0].left - b.left) < 1, 'Home and Tours stay at the left.');")]),
L("Relative and absolute", ["`position: absolute` lifts an element out of the flow and places it with `top`, `right`, `bottom`, `left`.",
  "It measures from the nearest positioned parent, so give that parent `position: relative`."],
  '<div class="card">\n  <span class="badge">New</span>\n  <h2>Kayak trip</h2>\n  <p>Saturday morning.</p>\n</div>', ".card { position: relative; border: 2px solid teal; padding: 16px; }\n.badge { position: absolute; top: 8px; right: 8px; background: gold; }",
  "Pin the badge to the top right corner of the card, 10px in from each edge.", ".card {\n  border: 2px solid teal;\n  padding: 16px;\n  margin-top: 40px;\n}\n.badge {\n  background: gold;\n}\n", ".card { position: relative; border: 2px solid teal; padding: 16px; margin-top: 40px; }\n.badge { position: absolute; top: 10px; right: 10px; background: gold; }", "`relative` on `.card`, `absolute` on `.badge`.",
  [C.css("The badge is absolute", ".badge", "position", "absolute"), C.run("10px from the card's top right", "const c = t.box('.card'), k = t.box('.badge'); t.is([Math.round(k.top - c.top - 2), Math.round(c.right - 2 - k.right)], [10, 10], '[from top, from right]');")]),
L("Sticky and fixed", ["`position: sticky; top: 0` keeps an element in place once you scroll to it. Good for headers.",
  "`position: fixed` stays put on the screen all the time, like a back-to-top button."],
  '<header>Trail guide</header>\n<p style="height:700px">Scroll down.</p>\n<a class="up" href="#">↑ Top</a>', "header { position: sticky; top: 0; background: #ffd166; padding: 10px; }\n.up { position: fixed; right: 12px; bottom: 12px; }",
  "Make the header stick to the top, and fix the `.up` link 16px from the bottom right.", "header {\n  background: khaki;\n}\n", "header { background: khaki; position: sticky; top: 0px; }\n.up { position: fixed; right: 16px; bottom: 16px; }", "`sticky` with `top: 0`; `fixed` with `right` and `bottom`.",
  [C.css("Sticky header", "header", "position", "sticky"), C.css("…at the very top", "header", "top", "0px"), C.css("Fixed link", ".up", "position", "fixed"), C.run("16px from the corner", "t.is([t.css('.up', 'right'), t.css('.up', 'bottom')], ['16px', '16px'], '[right, bottom]');")]),
L("Stacking with z-index", ["When positioned boxes overlap, later ones are drawn on top.",
  "`z-index` changes that: the higher number is in front. It only works on positioned or flex and grid items."],
  '<div class="a">Ticket</div>\n<div class="b">Stamp</div>', ".a, .b { position: absolute; width: 120px; height: 60px; }\n.a { top: 10px; left: 10px; background: tan; z-index: 2; }\n.b { top: 40px; left: 60px; background: salmon; }",
  "Bring `.a` in front of `.b` using `z-index`.", ".a, .b { position: absolute; width: 120px; height: 60px; }\n.a { top: 10px; left: 10px; background: tan; }\n.b { top: 40px; left: 60px; background: salmon; }\n", ".a, .b { position: absolute; width: 120px; height: 60px; }\n.a { top: 10px; left: 10px; background: tan; z-index: 5; }\n.b { top: 40px; left: 60px; background: salmon; z-index: 1; }", "`z-index: 2;` on `.a`.",
  [C.run("Ticket is on top where they overlap", "const b = t.box('.b'); const top = document.elementFromPoint(b.left + 5, b.top + 5) || null; const z = s => { const v = getComputedStyle(t.$(s)).zIndex; return v === 'auto' ? 0 : +v; }; t.ok(z('.a') > z('.b'), 'Give .a a higher z-index than .b.');")]),
],
project: { title: "Header and menu with flexbox", plain: true, carry: "css-p2", tall: true, blurb: "Line up your header, menu and contact form.",
  intro: "Use flexbox to turn your header into a real navigation bar and to tidy your form.",
  steps: [
  { title: "The header bar", task: ["Make `header` a flex container that wraps, with your name and menu pushed apart and centred on each other."], hint: "`header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; }`",
    files: { css: s1 }, checks: [C.css("A flex header", "header", "display", "flex"), C.css("That wraps on small screens", "header", "flex-wrap", "wrap"), C.css("Ends pushed apart", "header", "justify-content", "space-between"), C.css("Lined up", "header", "align-items", "center")] },
  { title: "The menu", task: ["Make `nav` a flex row with a `gap` of at least 8px between the links."], hint: "`nav { display: flex; gap: 16px; }`",
    files: { css: s2 }, checks: [C.css("A flex menu", "nav", "display", "flex"), C.num("Space between links", "nav", "column-gap", 8, null)] },
  { title: "A tidy form", task: ["Stack your form's fields in a flex column with a gap, give inputs some padding, and give the button a background colour and rounded corners."], hint: "`form { display: flex; flex-direction: column; gap: 8px; }`",
    files: { css: s3 }, checks: [C.css("A column", "form", "flex-direction", "column"), C.css("…using flex", "form", "display", "flex"), C.num("Gaps between fields", "form", "row-gap", 4, null), C.num("Comfortable inputs", "form input:not([type=radio]):not([type=checkbox])", "padding-left", 6, null), C.run("A designed button", "t.ok(!['rgb(239, 239, 239)', 'rgba(0, 0, 0, 0)'].includes(t.css('form button', 'background-color')) || t.css('form button', 'background-image') !== 'none', 'Give the button a background colour.'); t.ok(t.px('form button', 'border-top-left-radius') >= 6, 'Round the button corners.');")] },
  ] },
});
})();
