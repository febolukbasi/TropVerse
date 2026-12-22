/* Exercises for CSS path units 3 to 5. */
(function () {
const { wo: o, wk: k, wb: b, ws: s } = TropPractice, add = (l, t, page, list) => TropPractice.web("css", l, t, page, list);
const is = (sel, prop, v) => `css('${sel}','${prop}')==='${v}'`, col = (sel, c, prop = "color") => `css('${sel}','${prop}')===rgb('${c}')`;
const say = (expr, v) => `(${expr})?'${v}':'x'`;
const ROW = '<div class="r"><div class="i">A</div><div class="i">B</div></div>';
const at = n => `$$('.i')[${n}].getBoundingClientRect()`;
const beside = `${at(1)}.top===${at(0)}.top&&${at(1)}.left>${at(0)}.left`, below = `${at(1)}.top>${at(0)}.top`;
const PLACE = `${beside}?'Beside A':${below}?'Below A':'x'`;

add("u3l1", "Flex rows", ROW, [
o(1, ".r { display: flex; }", "Where is B?", ["Beside A", "Below A", "Above A", "Hidden"], "Flex lays children out in a row.", PLACE),
o(2, ".i { display: flex; }", "Where is B?", ["Below A", "Beside A", "Above A", "Hidden"], "Flex affects the children of the element it is on, so it belongs on the parent.", PLACE),
o(3, ".r { display: flex; gap: 20px; }", "How far apart are A and B?", ["20px", "0px", "10px", "40px"], "gap is the space between items.", `Math.round(${at(1)}.left-${at(0)}.right)+'px'`),
k(1, "Make a row.", ".r { display: ____; }", "flex", "display flex creates a row.", beside),
k(2, "Space the items.", ".r { display: flex; ____: 8px; }", ["gap", "column-gap"], "gap adds space between flex items.", `Math.round(${at(1)}.left-${at(0)}.right)===8`),
b(1, "Wrong element", "A and B side by side.", [".i { display: flex; }"], 0, ".r { display: flex; }", "The parent is the flex container.", beside),
b(2, "Spelling", "Side by side.", [".r { display: flexbox; }"], 0, ".r { display: flex; }", "The value is flex.", beside),
s(2, "Row", "A row with a 6px gap.", [".r {", "  display: flex;", "} .r { gap: 6px; }"], "Make it flex, then set the gap."),
]);
add("u3l2", "justify-content", ROW, [
o(1, ".r { display: flex; justify-content: flex-end; }", "Which side are the items on?", ["Right", "Left", "Middle", "Bottom"], "flex-end is the end of the row.", say(`Math.abs(${at(1)}.right-box('.r').right)<1`, "Right")),
o(2, ".r { display: flex; justify-content: space-between; }", "Where is A?", ["Far left", "Middle", "Far right", "Below B"], "space-between pushes the first and last to the edges.", say(`Math.abs(${at(0)}.left-box('.r').left)<1`, "Far left")),
o(3, ".r { justify-content: center; }", "Are the items centred in a row?", ["No, this is not flex", "Yes", "Only A", "Only B"], "justify-content needs a flex or grid container.", say(below, "No, this is not flex")),
k(1, "Centre along the row.", ".r { display: flex; justify-content: ____; }", "center", "center groups items in the middle.", `Math.abs(${at(0)}.left-box('.r').left-(box('.r').right-${at(1)}.right))<2`),
k(2, "Edges apart.", ".r { display: flex; justify-content: space-____; }", "between", "space-between puts all spare space between items.", `Math.abs(${at(1)}.right-box('.r').right)<1&&Math.abs(${at(0)}.left-box('.r').left)<1`),
b(1, "Wrong property", "Centre the row.", [".r { display: flex; text-align: center; }"], 0, ".r { display: flex; justify-content: center; }", "text-align doesn't move flex items.", `${at(0)}.left>box('.r').left+20`),
b(2, "Value", "Push items right.", [".r { display: flex; justify-content: right-side; }"], 0, ".r { display: flex; justify-content: flex-end; }", "The value is flex-end.", `Math.abs(${at(1)}.right-box('.r').right)<1`),
s(2, "Spread", "A row spread to the edges.", [".r {", "  display: flex;", "} .r { justify-content: space-between; }"], "Flex first, then spread."),
]);
add("u3l3", "align-items", '<div class="r"><div class="i">A</div></div>', [
o(1, ".r { display: flex; height: 100px; align-items: center; }", "Where is A vertically?", ["Middle", "Top", "Bottom", "Stretched"], "align-items centres across the row.", say(`Math.abs(${at(0)}.top+${at(0)}.bottom-box('.r').top-box('.r').bottom)<2`, "Middle")),
o(2, ".r { display: flex; height: 100px; }", "How tall is A?", ["100px", "18px", "50px", "0px"], "Items stretch by default.", `${at(0)}.height+'px'`),
o(3, ".r { display: flex; height: 100px; align-items: flex-end; }", "Where is A?", ["Bottom", "Top", "Middle", "Right"], "flex-end is the bottom in a row.", say(`Math.abs(${at(0)}.bottom-box('.r').bottom)<1`, "Bottom")),
k(1, "Centre vertically.", ".r { display: flex; height: 90px; align-items: ____; }", "center", "center lines items up in the middle.", `${at(0)}.height<40&&Math.abs(${at(0)}.top+${at(0)}.bottom-box('.r').top-box('.r').bottom)<2`),
k(2, "Centre across the row too.", ".r { display: flex; justify-____: center; }", "content", "justify-content works along the row.", `${at(0)}.left>100`),
b(1, "Which axis", "Centre A top to bottom.", [".r { display: flex; height: 80px; justify-content: center; }"], 0, ".r { display: flex; height: 80px; align-items: center; }", "In a row, justify-content works sideways.", `${at(0)}.top>box('.r').top+10`),
b(2, "No height", "A sits in the middle of 120px.", [".r {", "  display: flex; align-items: center;", "  width: 120px;", "}"], 2, "  height: 120px;", "Without extra height there is nothing to centre within.", `${at(0)}.top>box('.r').top+20`),
s(2, "Dead centre", "Centre A inside a tall flex box.", [".r {", "  height: 90px; display: flex;", "} .r > .i {", "  margin: auto;", "}"], "The box rule closes before the item rule begins."),
]);
add("u3l4", "Columns", ROW, [
o(1, ".r { display: flex; flex-direction: column; }", "Where is B?", ["Below A", "Beside A", "Above A", "Hidden"], "column stacks items.", PLACE),
o(2, ".r { display: flex; flex-direction: column-reverse; }", "Which is on top?", ["B", "A", "Both", "Neither"], "reverse flips the order on screen.", `${at(1)}.top<${at(0)}.top?'B':'A'`),
o(3, ".r { display: flex; flex-direction: column; align-items: center; }", "Which way are items centred?", ["Sideways", "Up and down", "Both", "Neither"], "In a column, align-items works across, which is sideways.", say(`${at(0)}.left>100`, "Sideways")),
k(1, "Stack them.", ".r { display: flex; flex-direction: ____; }", "column", "column is the downward direction.", below),
k(2, "Name the property.", ".r { display: flex; flex-____: column; }", ["direction", "flow"], "flex-direction sets the main axis.", below),
b(1, "Value", "Stack A above B.", [".r { display: flex; flex-direction: vertical; }"], 0, ".r { display: flex; flex-direction: column; }", "The values are row and column.", below),
b(2, "Missing flex", "Stack with a 20px gap.", [".r {", "  flex-direction: column; gap: 20px;", "  display: block;", "}"], 2, "  display: flex;", "Direction and gap need a flex container.", `${at(1)}.top-${at(0)}.bottom===20`),
s(2, "Column", "A centred column.", [".r {", "  display: flex;", "} .r { flex-direction: column; align-items: center; }"], "Flex, then direction and alignment."),
]);
add("u3l5", "Wrapping", ROW, [
o(1, ".r { display: flex; }\n.i { width: 300px; }", "The row is under 360px wide. Where is B?", ["Beside A", "Below A", "Off the page", "Hidden"], "Without wrap, items shrink to stay on one line.", PLACE),
o(2, ".r { display: flex; flex-wrap: wrap; }\n.i { width: 300px; }", "Where is B?", ["Below A", "Beside A", "Above A", "Hidden"], "There isn't room for both, so B wraps.", PLACE),
o(3, ".r { display: flex; flex-wrap: wrap; }\n.i { width: 100px; }", "Where is B?", ["Beside A", "Below A", "Above A", "Hidden"], "Both fit, so nothing wraps.", PLACE),
k(1, "Allow new lines.", ".r { display: flex; flex-wrap: ____; }\n.i { width: 250px; }", "wrap", "wrap lets items move down.", below),
k(2, "Name the property.", ".r { display: flex; flex-____: wrap; }\n.i { width: 250px; }", ["wrap", "flow"], "flex-wrap controls wrapping.", below),
b(1, "Squashed", "Each item keeps 250px.", [".r { display: flex; flex-wrap: nowrap; }", ".i { width: 250px; }"], 0, ".r { display: flex; flex-wrap: wrap; }", "nowrap squeezes them onto one line.", `${at(0)}.width===250`),
b(2, "Spelling", "Let B drop down.", [".r { display: flex; wrap: wrap; }", ".i { width: 250px; }"], 0, ".r { display: flex; flex-wrap: wrap; }", "The property is flex-wrap.", below),
s(2, "Wrapping row", "Wide items that wrap.", [".r {", "  display: flex; flex-wrap: wrap;", "} .i { width: 250px; }"], "Set up the row, then size the items."),
]);
add("u3l6", "Sharing space", ROW, [
o(1, ".r { display: flex; }\n.i { flex: 1; }", "How do the widths compare?", ["Equal", "A is wider", "B is wider", "Both zero"], "Equal flex values share equally.", say(`Math.abs(${at(0)}.width-${at(1)}.width)<1`, "Equal")),
o(2, ".r { display: flex; }\n.i { flex: 1; }\n.i:first-child { flex: 3; }", "How much wider is A than B?", ["3 times", "2 times", "4 times", "The same"], "Shares are 3 to 1.", `Math.round(${at(0)}.width/${at(1)}.width)+' times'`),
o(3, ".r { display: flex; }", "Do the items fill the row?", ["No", "Yes", "Only A", "Only B"], "Without flex they are as wide as their content.", say(`${at(1)}.right<box('.r').right-50`, "No")),
k(1, "Share equally.", ".r { display: flex; }\n.i { ____: 1; }", ["flex", "flex-grow"], "flex: 1 gives each a share of free space.", `${at(1)}.right>box('.r').right-2`),
k(2, "A takes twice the share.", ".r { display: flex; }\n.i { flex: 1; }\n.i:first-child { flex: ____; }", "2", "2 shares against 1.", `Math.abs(${at(0)}.width/${at(1)}.width-2)<.05`),
b(1, "No growth", "Fill the whole row.", [".r { display: flex; }", ".i { flex: 0; }"], 1, ".i { flex: 1; }", "0 means don't grow.", `${at(1)}.right>box('.r').right-2`),
b(2, "Wrong element", "Both items share the row.", [".r { display: flex; }", ".r { flex: 1; }"], 1, ".i { flex: 1; }", "flex goes on the items.", `${at(1)}.right>box('.r').right-2`),
s(2, "Halves", "Two equal halves.", [".r {", "  display: flex;", "} .i { flex: 1; }"], "The container first, then the items."),
]);
add("u3l7", "Auto margins", ROW, [
o(1, ".r { display: flex; }\n.i:last-child { margin-left: auto; }", "Where is B?", ["Far right", "Beside A", "Middle", "Below A"], "The auto margin takes all the free space.", say(`Math.abs(${at(1)}.right-box('.r').right)<1`, "Far right")),
o(2, ".r { display: flex; }\n.i:first-child { order: 1; }", "Which shows first?", ["B", "A", "Neither", "Both at once"], "A higher order goes later.", `${at(1)}.left<${at(0)}.left?'B':'A'`),
o(3, ".r { display: flex; height: 80px; }\n.i:last-child { align-self: flex-end; }", "Where is B?", ["At the bottom", "At the top", "Far right", "Stretched"], "align-self moves one item across the row.", say(`Math.abs(${at(1)}.bottom-box('.r').bottom)<1`, "At the bottom")),
k(1, "Send B to the right.", ".r { display: flex; }\n.i:last-child { margin-left: ____; }", "auto", "auto eats the spare space.", `Math.abs(${at(1)}.right-box('.r').right)<1`),
k(2, "Put B first.", ".r { display: flex; }\n.i:last-child { ____: -1; }", "order", "A lower order goes earlier.", `${at(1)}.left<${at(0)}.left`),
b(1, "Wrong side", "B goes to the far right.", [".r { display: flex; }", ".i:last-child { margin-right: auto; }"], 1, ".i:last-child { margin-left: auto; }", "The margin must be on the side you push from.", `Math.abs(${at(1)}.right-box('.r').right)<1`),
b(2, "Self", "Only B drops to the bottom.", [".r { display: flex; height: 70px; }", ".i:last-child { justify-self: flex-end; }"], 1, ".i:last-child { align-self: flex-end; }", "In flexbox one item moves across with align-self.", `${at(1)}.height<40&&Math.abs(${at(1)}.bottom-box('.r').bottom)<1`),
s(2, "Menu", "B pushed to the right.", [".r {", "  display: flex;", "} .i:last-child { margin-left: auto; }"], "Make the row, then push the last item."),
]);
add("u3l8", "Positioning", '<div class="c"><span class="t">!</span>Text</div>', [
o(1, ".c { position: relative; height: 60px; }\n.t { position: absolute; bottom: 0; }", "Where is the !?", ["Bottom of the card", "Top of the card", "Bottom of the screen", "After Text"], "Absolute measures from the positioned parent.", say(`Math.abs(box('.t').bottom-box('.c').bottom)<1`, "Bottom of the card")),
o(2, ".c { height: 60px; }\n.t { position: absolute; bottom: 0; }", "The card isn't positioned. Where is the !?", ["Bottom of the screen", "Bottom of the card", "Top of the card", "Hidden"], "With no positioned parent it measures from the page.", say(`box('.t').bottom>box('.c').bottom+100`, "Bottom of the screen")),
o(3, ".t { position: relative; top: 10px; }", "What happens to the !?", ["It shifts down 10px", "It shifts up 10px", "It leaves the flow", "Nothing"], "relative nudges from the normal spot.", say(`box('.t').top>box('.c').top+8`, "It shifts down 10px")),
k(1, "Lift it out of the flow.", ".c { position: relative; }\n.t { position: ____; right: 0; }", "absolute", "absolute places it by the offsets.", `Math.abs(box('.t').right-box('.c').right)<1`),
k(2, "Make the card the reference.", ".c { position: ____; height: 50px; }\n.t { position: absolute; bottom: 0; }", "relative", "A relative parent contains absolute children.", `Math.abs(box('.t').bottom-box('.c').bottom)<1`),
b(1, "Escaped", "The ! sits at the card's bottom.", [".c { height: 50px; }", ".t { position: absolute; bottom: 0; }"], 0, ".c { height: 50px; position: relative; }", "The parent needs position: relative.", `Math.abs(box('.t').bottom-box('.c').bottom)<1`),
b(2, "Offsets ignored", "Put the ! on the right.", [".c { position: relative; }", ".t { right: 0; }"], 1, ".t { position: absolute; right: 0; }", "Offsets do nothing without a position.", `Math.abs(box('.t').right-box('.c').right)<1`),
s(2, "Badge", "Make the card a reference for the badge.", [".c {", "  position: relative;", "} .t {", "  position: absolute; right: 0;", "}"], "The card's rule closes before the badge's rule."),
]);
add("u3l9", "Sticky and fixed", '<header class="h">Top</header><p style="height:900px">x</p>', [
o(1, ".h { position: sticky; top: 0; }", "After scrolling 300px, where is Top?", ["At the top of the screen", "Scrolled away", "At the bottom", "In the middle"], "sticky holds it once it reaches top.", "(window.scrollTo(0,300),box('.h').top===0?'At the top of the screen':'x')"),
o(2, ".h { position: relative; top: 0; }", "After scrolling 300px, where is Top?", ["Scrolled away", "At the top of the screen", "At the bottom", "In the middle"], "relative scrolls with the page.", "(window.scrollTo(0,300),box('.h').bottom<0?'Scrolled away':'x')"),
o(3, ".h { position: fixed; bottom: 0; }", "Where is Top?", ["At the bottom of the screen", "At the top", "After the paragraph", "Hidden"], "fixed is relative to the screen.", say(`Math.abs(box('.h').bottom-innerHeight)<1`, "At the bottom of the screen")),
k(1, "Stick on scroll.", ".h { position: ____; top: 0; }", "sticky", "sticky stays once it hits the edge.", "(window.scrollTo(0,300),box('.h').top===0&&css('.h','position')==='sticky')"),
k(2, "Always on screen, in a corner.", ".h { position: ____; right: 0; bottom: 0; }", "fixed", "fixed stays put on the screen.", `css('.h','position')==='fixed'&&Math.abs(box('.h').bottom-innerHeight)<1`),
b(1, "No offset", "Stick to the top.", [".h { position: sticky; }"], 0, ".h { position: sticky; top: 0; }", "sticky needs an offset such as top.", "(window.scrollTo(0,300),box('.h').top===0)"),
b(2, "Scrolls away", "Keep it on screen.", [".h { position: static; top: 0; }"], 0, ".h { position: fixed; top: 0; }", "static ignores offsets and scrolls away.", "(window.scrollTo(0,300),box('.h').top===0)"),
s(2, "Sticky header", "A gold header that sticks.", [".h {", "  position: sticky; top: 0;", "} .h { background: gold; }"], "Stick it, then colour it."),
]);
add("u3l10", "Stacking", '<div class="a">A</div><div class="b">B</div>', [
o(1, ".a, .b { position: absolute; top: 0; width: 40px; height: 40px; }", "Which is on top?", ["B", "A", "Neither", "Both half"], "Later elements are drawn over earlier ones.", "document.elementFromPoint(20,20).textContent"),
o(2, ".a, .b { position: absolute; top: 0; width: 40px; height: 40px; }\n.a { z-index: 1; }", "Which is on top?", ["A", "B", "Neither", "Both half"], "A higher z-index comes forward.", "document.elementFromPoint(20,20).textContent"),
o(3, ".a, .b { position: absolute; top: 0; width: 40px; height: 40px; }\n.a { z-index: 2; }\n.b { z-index: 3; }", "Which is on top?", ["B", "A", "Neither", "Both half"], "3 is higher than 2.", "document.elementFromPoint(20,20).textContent"),
k(1, "Bring A forward.", ".a, .b { position: absolute; top: 0; width: 40px; height: 40px; }\n.a { ____: 5; }", "z-index", "z-index sets the stacking level.", "document.elementFromPoint(20,20).textContent==='A'"),
k(2, "Send B behind.", ".a, .b { position: absolute; top: 0; width: 40px; height: 40px; }\n.a { z-index: 0; }\n.b { z-index: ____; }", "-1", "A negative value goes further back.", "document.elementFromPoint(20,20).textContent==='A'"),
b(1, "Not positioned", "A must be on top of B.", [".a, .b { width: 40px; height: 40px; }", ".b { margin-top: -40px; }", ".a { z-index: 2; }"], 2, ".a { position: relative; z-index: 2; }", "z-index needs a positioned element.", "document.elementFromPoint(20,20).textContent==='A'"),
b(2, "Lower", "A must be on top.", [".a, .b { position: absolute; top: 0; width: 40px; height: 40px; }", ".a { z-index: 1; }", ".b { z-index: 2; }"], 2, ".b { z-index: 0; }", "B's higher value put it in front.", "document.elementFromPoint(20,20).textContent==='A'"),
s(2, "Raise A", "A starts at level 0 and is then raised to 2.", [".a, .b { position: absolute; }", ".a, .b { position: relative; }"], "The later position wins."),
]);

const GRID = '<div class="g"><div class="i">1</div><div class="i">2</div><div class="i">3</div></div>';
const cols = "css('.g','grid-template-columns').split(' ').length", w = n => `Math.round(${at(n)}.width)`;
add("u4l1", "Grid", GRID, [
o(1, ".g { display: grid; grid-template-columns: 50px 50px; }", "Where is item 3?", ["Second row", "First row", "Third column", "Hidden"], "Two columns, so the third item starts a new row.", say(`${at(2)}.top>${at(0)}.top`, "Second row")),
o(2, ".g { display: grid; }", "How are items laid out?", ["One per row", "Side by side", "Two per row", "Overlapping"], "A grid with no columns has one column.", say(`${at(1)}.top>${at(0)}.top`, "One per row")),
o(3, ".g { display: grid; grid-template-columns: 70px 90px; }", "How wide is item 2?", ["90px", "70px", "160px", "80px"], "It sits in the second column.", `${w(1)}+'px'`),
k(1, "Turn on grid.", ".g { display: ____; grid-template-columns: 40px 40px 40px; }", "grid", "display grid creates a grid.", beside),
k(2, "Name the columns property.", ".g { display: grid; grid-template-____: 40px 40px; }", "columns", "grid-template-columns defines columns.", `${cols}===2`),
b(1, "Commas", "Two columns of 60px.", [".g { display: grid; grid-template-columns: 60px, 60px; }"], 0, ".g { display: grid; grid-template-columns: 60px 60px; }", "Columns are separated by spaces.", `${cols}===2&&${w(0)}===60`),
b(2, "Not a grid", "Three columns side by side.", [".g {", "  grid-template-columns: 30px 30px 30px;", "  display: block;", "}"], 2, "  display: grid;", "Columns only work on a grid container.", `${at(2)}.top===${at(0)}.top`),
s(2, "Two columns", "A two column grid with a gap.", [".g {", "  display: grid; grid-template-columns: 50px 50px;", "} .g { gap: 5px; }"], "Define the grid, then add the gap."),
]);
add("u4l2", "fr units", GRID, [
o(1, ".g { display: grid; grid-template-columns: 1fr 1fr 1fr; }", "How many columns?", ["3", "1", "2", "4"], "Each 1fr is a column.", cols),
o(2, ".g { display: grid; width: 300px; grid-template-columns: 1fr 2fr; }", "How wide is item 2?", ["200px", "100px", "150px", "300px"], "Two of three shares.", `${w(1)}+'px'`),
o(3, ".g { display: grid; grid-template-columns: repeat(2, 1fr); }", "How many columns?", ["2", "1", "3", "4"], "repeat(2, 1fr) is 1fr 1fr.", cols),
k(1, "Repeat three times.", ".g { display: grid; grid-template-columns: ____(3, 1fr); }", "repeat", "repeat avoids typing the same track.", `${cols}===3`),
k(2, "Equal shares.", ".g { display: grid; width: 300px; grid-template-columns: 1____ 1fr 1fr; }", "fr", "fr is a fraction of free space.", `${w(0)}===100`),
b(1, "Unit", "Three equal columns.", [".g { display: grid; grid-template-columns: repeat(3, 1); }"], 0, ".g { display: grid; grid-template-columns: repeat(3, 1fr); }", "The track needs a unit.", `${cols}===3`),
b(2, "Order", "The first column is the wide one.", [".g { display: grid; width: 300px; grid-template-columns: 1fr 2fr; }"], 0, ".g { display: grid; width: 300px; grid-template-columns: 2fr 1fr; }", "Values follow column order.", `${w(0)}===200`),
s(2, "Thirds", "Three equal columns, 300px wide.", [".g {", "  display: grid; width: 300px;", "} .g { grid-template-columns: repeat(3, 1fr); }"], "Make the grid, then the columns."),
]);
add("u4l3", "auto-fit", GRID, [
o(1, ".g { display: grid; width: 320px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }", "How many columns fit?", ["2", "1", "3", "4"], "Two 150px columns fit in 320px; three don't.", cols),
o(2, ".g { display: grid; width: 320px; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); }", "How many columns fit?", ["3", "1", "2", "4"], "Three 100px columns fit.", cols),
o(3, ".g { display: grid; width: 200px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }", "How wide is item 1?", ["200px", "150px", "100px", "50px"], "One column fits, and 1fr stretches it.", `${w(0)}+'px'`),
k(1, "As many as fit.", ".g { display: grid; width: 310px; grid-template-columns: repeat(____, minmax(150px, 1fr)); }", ["auto-fit", "auto-fill"], "auto-fit counts the columns for you.", `${cols}===2`),
k(2, "Give a range.", ".g { display: grid; width: 310px; grid-template-columns: repeat(auto-fit, ____(150px, 1fr)); }", "minmax", "minmax sets the smallest and largest size.", `${w(0)}===155`),
b(1, "Too big", "Get three columns in 330px.", [".g { display: grid; width: 330px;", "  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }"], 1, "  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); }", "200px minimum only allows one column.", `${cols}===3`),
b(2, "Wrong way round", "Columns at least 100px, sharing the rest.", [".g { display: grid; width: 330px;", "  grid-template-columns: repeat(auto-fit, minmax(1fr, 100px)); }"], 1, "  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); }", "The minimum comes first.", `${cols}===3&&${w(0)}===110`),
s(2, "Fluid grid", "A fluid grid with a gap.", [".g {", "  display: grid; gap: 8px;", "} .g { grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); }"], "Grid and gap, then the columns."),
]);
add("u4l4", "Spanning", GRID, [
o(1, ".g { display: grid; grid-template-columns: 50px 50px 50px; }\n.i:first-child { grid-column: span 2; }", "How wide is item 1?", ["100px", "50px", "150px", "200px"], "It covers two 50px columns.", `${w(0)}+'px'`),
o(2, ".g { display: grid; grid-template-columns: 50px 50px 50px; }\n.i:first-child { grid-column: 1 / -1; }", "How wide is item 1?", ["150px", "50px", "100px", "200px"], "-1 is the last line, so it spans everything.", `${w(0)}+'px'`),
o(3, ".g { display: grid; grid-template-columns: 50px 50px; }\n.i:first-child { grid-row: span 2; }", "Where is item 3?", ["Beside item 1", "Below item 1", "Above item 1", "Hidden"], "Item 1 covers two rows, so item 3 fills next to its lower half.", say(`${at(2)}.left>${at(0)}.left`, "Beside item 1")),
k(1, "Cover two columns.", ".g { display: grid; grid-template-columns: 40px 40px 40px; }\n.i:first-child { grid-column: ____ 2; }", "span", "span says how many tracks to cover.", `${w(0)}===80`),
k(2, "Full width.", ".g { display: grid; grid-template-columns: 40px 40px 40px; }\n.i:first-child { grid-column: 1 / ____; }", ["-1", "4"], "The last grid line is -1.", `${w(0)}===120`),
b(1, "Off by one", "Item 1 covers all three columns.", [".g { display: grid; grid-template-columns: 40px 40px 40px; }", ".i:first-child { grid-column: 1 / 3; }"], 1, ".i:first-child { grid-column: 1 / 4; }", "Three columns have four lines.", `${w(0)}===120`),
b(2, "Rows or columns", "Make item 1 wider.", [".g { display: grid; grid-template-columns: 40px 40px; }", ".i:first-child { grid-row: span 2; }"], 1, ".i:first-child { grid-column: span 2; }", "Across is grid-column.", `${w(0)}===80`),
s(2, "Banner", "Item 1 spans all three columns.", ["@media all {", "  .g { display: grid; grid-template-columns: repeat(3, 40px); }", "  .i:first-child {", "    grid-column: span 3; }", "}"], "The block opens, the grid is set, the item rule follows, then the block closes."),
]);
add("u4l5", "Areas", '<div class="g"><div class="h">H</div><div class="s">S</div><div class="m">M</div></div>', [
o(1, '.g { display: grid; grid-template-areas: "h h" "s m"; }\n.h { grid-area: h; }\n.s { grid-area: s; }\n.m { grid-area: m; }', "Where is S?", ["Left of M", "Right of M", "Above H", "Below M"], "The second row reads s then m.", say(`box('.s').left<box('.m').left`, "Left of M")),
o(2, '.g { display: grid; grid-template-areas: "h h" "m s"; }\n.h { grid-area: h; }\n.s { grid-area: s; }\n.m { grid-area: m; }', "Where is S?", ["Right of M", "Left of M", "Above H", "Below M"], "The names give the positions, not the HTML order.", say(`box('.s').left>box('.m').left`, "Right of M")),
o(3, '.g { display: grid; grid-template-areas: "h h" "s m"; }\n.h { grid-area: h; }\n.s { grid-area: s; }\n.m { grid-area: m; }', "How many columns does H cover?", ["2", "1", "3", "0"], "h is written twice in its row.", `box('.h').width>box('.g').width-2?'2':'1'`),
k(1, "Put H in its area.", '.g { display: grid; grid-template-areas: "s m" "h h"; }\n.s { grid-area: s; }\n.m { grid-area: m; }\n.h { grid-____: h; }', "area", "grid-area assigns an element to a named area.", `box('.h').width>box('.g').width-2`),
k(2, "Name the drawing property.", '.g { display: grid; grid-template-____: "h h" "s m"; }\n.h { grid-area: h; }\n.s { grid-area: s; }\n.m { grid-area: m; }', "areas", "grid-template-areas draws the layout.", `box('.h').width>box('.g').width-2`),
b(1, "Quoted name", "H spans the top.", ['.g { display: grid; grid-template-areas: "h h" "s m"; }', '.h { grid-area: "h"; }', ".s { grid-area: s; }", ".m { grid-area: m; }"], 1, ".h { grid-area: h; }", "Area names are unquoted in grid-area.", `box('.h').width>box('.g').width-2`),
b(2, "Uneven rows", "H spans the top.", ['.g { display: grid; grid-template-areas: "h" "s m"; }', ".h { grid-area: h; }", ".s { grid-area: s; }", ".m { grid-area: m; }"], 0, '.g { display: grid; grid-template-areas: "h h" "s m"; }', "Every row needs the same number of names.", `box('.h').width>box('.g').width-2&&box('.m').left>box('.s').left`),
s(2, "Override areas", "The general rule first, then H gets its own area.", ["div { color: red; }", "div { color: blue; }"], "The later rule wins, so blue comes last."),
]);
add("u4l6", "Grid alignment", '<div class="g"><div class="i">o</div></div>', [
o(1, ".g { display: grid; height: 90px; place-items: center; }", "Where is o?", ["Dead centre", "Top left", "Top centre", "Stretched"], "place-items centres both ways.", say(`${at(0)}.top>box('.g').top+20&&${at(0)}.left>100`, "Dead centre")),
o(2, ".g { display: grid; height: 90px; }", "How tall is o's box?", ["90px", "18px", "45px", "0px"], "Grid items stretch by default.", `${at(0)}.height+'px'`),
o(3, ".g { display: grid; justify-items: end; }", "Where is o?", ["Right", "Left", "Middle", "Bottom"], "justify-items works across.", say(`Math.abs(${at(0)}.right-box('.g').right)<1`, "Right")),
k(1, "Centre both ways.", ".g { display: grid; height: 80px; place-____: center; }", "items", "place-items sets both alignments.", `${at(0)}.top>box('.g').top+20&&${at(0)}.left>100`),
k(2, "Centre across only.", ".g { display: grid; justify-items: ____; }", "center", "justify-items is the sideways one.", `${at(0)}.left>100`),
b(1, "Only across", "Also centre top to bottom.", [".g { display: grid; height: 80px; justify-items: center; }"], 0, ".g { display: grid; height: 80px; place-items: center; }", "justify-items only works sideways.", `${at(0)}.top>box('.g').top+20`),
b(2, "Not a grid", "Centre o.", [".g {", "  height: 80px; place-items: center;", "  display: block;", "}"], 2, "  display: grid;", "place-items needs a grid.", `${at(0)}.top>box('.g').top+20`),
s(2, "Centre", "A centred item in a tall grid.", [".g {", "  display: grid; height: 80px;", "} .g { place-items: center; }"], "Make the grid, then centre."),
]);
add("u4l7", "Units", '<div class="p"><div class="c">x</div></div>', [
o(1, ".p { width: 200px; }\n.c { width: 50%; }", "How wide is .c?", ["100px", "50px", "200px", "180px"], "Half of the parent.", "box('.c').width+'px'"),
o(2, ".c { width: 50vw; }", "The screen is 360px wide. How wide is .c?", ["180px", "50px", "360px", "100px"], "vw is a hundredth of the screen width.", "box('.c').width+'px'"),
o(3, ".p { font-size: 20px; }\n.c { width: 5em; }", "How wide is .c?", ["100px", "80px", "5px", "20px"], "em follows the current font size.", "box('.c').width+'px'"),
k(1, "A quarter of the parent.", ".p { width: 200px; }\n.c { width: 25____; }", "%", "A percentage is relative to the parent.", "box('.c').width===50"),
k(2, "Based on the root font size.", ".p { font-size: 30px; }\n.c { width: 10____; }", "rem", "rem ignores the parent's size.", "box('.c').width===160"),
b(1, "Wrong unit", "Half the parent's width.", [".p { width: 240px; }", ".c { width: 50px; }"], 1, ".c { width: 50%; }", "px is fixed; % follows the parent.", "box('.c').width===120"),
b(2, "Space", "Make it 40% wide.", [".p { width: 200px; }", ".c { width: 40 %; }"], 1, ".c { width: 40%; }", "No space between number and unit.", "box('.c').width===80"),
s(2, "Half width", "Make the child half as wide.", [".c {", "  width: 50%;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u4l8", "clamp", '<div class="c">x</div>', [
o(1, ".c { width: clamp(100px, 50vw, 300px); }", "The screen is 360px. How wide is .c?", ["180px", "100px", "300px", "360px"], "50vw is 180, inside the limits.", "box('.c').width+'px'"),
o(2, ".c { width: clamp(250px, 50vw, 300px); }", "On a 360px screen, how wide?", ["250px", "180px", "300px", "360px"], "180 is below the minimum.", "box('.c').width+'px'"),
o(3, ".c { width: min(90vw, 200px); }", "On a 360px screen, how wide?", ["200px", "324px", "90px", "360px"], "min takes the smaller of 324 and 200.", "box('.c').width+'px'"),
k(1, "Keep between two limits.", ".c { width: ____(50px, 50vw, 120px); }", "clamp", "clamp holds a value in a range.", "box('.c').width===120"),
k(2, "Smaller of the two.", ".c { width: ____(300vw, 150px); }", "min", "min picks the smaller value.", "box('.c').width===150"),
b(1, "Order", "Font between 16px and 30px, growing with the screen.", [".c { font-size: clamp(30px, 8vw, 16px); }"], 0, ".c { font-size: clamp(16px, 8vw, 30px); }", "The order is minimum, preferred, maximum.", "Math.abs(parseFloat(css('.c','font-size'))-28.8)<.5"),
b(2, "min or max", "Never wider than 200px.", [".c { width: max(90%, 200px); }"], 0, ".c { width: min(90%, 200px); }", "max picks the larger value.", "box('.c').width===200"),
s(2, "Fluid box", "A clamped width with a background.", [".c {", "  width: clamp(80px, 30vw, 90px);", "} .c { background: gold; }"], "Set the size, then the colour."),
]);
add("u4l9", "Media queries", '<div class="c">x</div>', [
o(1, ".c { color: red; }\n@media (min-width: 600px) { .c { color: blue; } }", "On a 360px screen, what colour?", ["red", "blue", "black", "purple"], "360 is under 600, so the query is off.", `css('.c','color')===rgb('red')?'red':'blue'`),
o(2, ".c { color: red; }\n@media (min-width: 300px) { .c { color: blue; } }", "On a 360px screen, what colour?", ["blue", "red", "black", "purple"], "360 is at least 300.", `css('.c','color')===rgb('red')?'red':'blue'`),
o(3, "@media (max-width: 500px) { .c { display: none; } }", "On a 360px screen, is x visible?", ["No", "Yes", "Half", "Only bold"], "max-width matches screens up to that size.", `css('.c','display')==='none'?'No':'Yes'`),
k(1, "Apply from 320px up.", "@media (____-width: 320px) { .c { color: teal; } }", "min", "min-width means this wide or wider.", col(".c", "teal")),
k(2, "Start the query.", "@____ (min-width: 100px) { .c { color: green; } }", "media", "@media starts a media query.", col(".c", "green")),
b(1, "Order", "On this 360px screen x should be green.", ["@media (min-width: 300px) { .c { color: green; } }", ".c { color: gray; }"], 1, "", "The plain rule came later and overrode the query; base styles go first.", col(".c", "green")),
b(2, "Unit", "Hide x on screens of 300px and up.", ["@media (min-width: 300) { .c { display: none; } }"], 0, "@media (min-width: 300px) { .c { display: none; } }", "The width needs a unit.", is(".c", "display", "none")),
s(2, "Mobile first", "Blue from 300px wide.", ["@media (min-width: 300px) {", "  .c {", "    color: blue;", "}", "}"], "The query opens first, the rule sits inside it, and each brace closes in turn."),
]);
add("u4l10", "Responsive layout", GRID, [
o(1, ".g { display: grid; }\n@media (min-width: 600px) { .g { grid-template-columns: 1fr 1fr; } }", "On a phone, how many columns?", ["1", "2", "3", "0"], "The query is off on a narrow screen.", cols),
o(2, ".g { display: grid; grid-template-columns: 1fr 1fr 1fr; }\n@media (max-width: 500px) { .g { grid-template-columns: 1fr; } }", "On a 360px phone, how many columns?", ["1", "3", "2", "0"], "The max-width query applies to phones.", cols),
o(3, ".g { display: grid; }\n@media (min-width: 320px) { .g { grid-template-columns: 1fr 1fr; } }", "On a 360px phone, how many columns?", ["2", "1", "3", "0"], "360 passes the 320 threshold.", cols),
k(1, "One column by default.", ".g { display: ____; }", "grid", "A grid without columns stacks items.", "css('.g','display')==='grid'"),
k(2, "Two from 300px.", ".g { display: grid; }\n@media (min-width: ____) { .g { grid-template-columns: 1fr 1fr; } }", "300px", "The breakpoint is where the layout changes.", `${cols}===2`),
b(1, "Backwards", "One column on phones, three when wide.", [".g { display: grid; }", "@media (max-width: 600px) { .g { grid-template-columns: 1fr 1fr 1fr; } }"], 1, "@media (min-width: 600px) { .g { grid-template-columns: 1fr 1fr 1fr; } }", "max-width targets the small screens.", "css('.g','grid-template-columns').split(' ').length===1"),
b(2, "Braces", "Two columns here.", [".g { display: grid; }", "@media (min-width: 100px) .g { grid-template-columns: 1fr 1fr; }"], 1, "@media (min-width: 100px) { .g { grid-template-columns: 1fr 1fr; } }", "A query needs its own braces.", `${cols}===2`),
s(2, "Two columns", "Two columns from 300px wide.", ["@media (min-width: 300px) {", "  .g {", "    display: grid; grid-template-columns: 1fr 1fr;", "}", "}"], "The query wraps the whole rule."),
]);

add("u5l1", "Variables", '<p class="c">x</p>', [
o(1, ":root { --a: red; }\n.c { color: var(--a); }", "What colour is x?", ["red", "black", "blue", "green"], "var reads the stored value.", `css('.c','color')===rgb('red')?'red':'black'`),
o(2, ".c { color: var(--b, blue); }", "--b is not defined. What colour?", ["blue", "black", "red", "green"], "The second part is a fallback.", `css('.c','color')===rgb('blue')?'blue':'black'`),
o(3, ":root { --a: red; }\n.c { --a: green; color: var(--a); }", "What colour is x?", ["green", "red", "black", "blue"], "The nearer definition wins.", `css('.c','color')===rgb('green')?'green':'red'`),
k(1, "Read the variable.", ":root { --a: teal; }\n.c { color: ____(--a); }", "var", "var() reads a custom property.", col(".c", "teal")),
k(2, "Define it.", ":root { ____a: gold; }\n.c { color: var(--a); }", "--", "Custom properties start with two dashes.", col(".c", "gold")),
b(1, "No var", "x is teal.", [":root { --t: teal; }", ".c { color: --t; }"], 1, ".c { color: var(--t); }", "A variable must be read with var().", col(".c", "teal")),
b(2, "Name", "x is navy.", [":root { --ink: navy; }", ".c { color: var(--Ink); }"], 1, ".c { color: var(--ink); }", "Variable names are case sensitive.", col(".c", "navy")),
s(2, "Theme", "Define, then use the colour.", [":root {", "  --a: red;", "} .c { color: var(--a); }"], "Define on :root, then use it."),
]);
add("u5l2", "Dark mode", '<p class="c">x</p>', [
o(1, "@media (prefers-color-scheme: dark) { .c { color: white; } }", "When does this apply?", ["When the device is in dark mode", "At night", "On hover", "Always"], "It follows the device setting.", `rules()[0].media.mediaText.includes('dark')?'When the device is in dark mode':'x'`),
o(2, "@media (prefers-color-scheme: no-such) { .c { color: red; } }", "What colour is x?", ["black", "red", "white", "blue"], "An unknown value never matches.", `css('.c','color')===rgb('red')?'red':'black'`),
o(3, ":root { --ink: blue; }\n.c { color: var(--ink); }", "What should dark mode change?", ["The value of --ink", "Every rule", "The HTML", "Nothing"], "Variables let one change update everything.", `css('.c','color')===rgb('blue')?'The value of --ink':'x'`),
k(1, "Match dark mode.", "@media (prefers-color-scheme: ____) { .c { color: white; } }", "dark", "dark matches dark mode.", `rules()[0].media.mediaText==='(prefers-color-scheme: dark)'`),
k(2, "Name the feature.", "@media (prefers-color-____: dark) { .c { color: white; } }", "scheme", "prefers-color-scheme reads the setting.", `/color-scheme/.test(rules()[0].media.mediaText)&&rules()[0].media.mediaText!=='not all'`),
b(1, "Value", "Target dark mode.", ["@media (prefers-color-scheme: night) { .c { color: white; } }"], 0, "@media (prefers-color-scheme: dark) { .c { color: white; } }", "The values are light and dark.", `/dark/.test(rules()[0].media.mediaText)`),
b(2, "Name", "Target dark mode.", ["@media (color-scheme: dark) { .c { color: white; } }"], 0, "@media (prefers-color-scheme: dark) { .c { color: white; } }", "The feature name starts with prefers-.", `rules()[0].media.mediaText.includes('prefers-color-scheme')`),
s(2, "Dark override", "A dark mode rule for x.", ["@media (prefers-color-scheme: light), (prefers-color-scheme: dark) {", "  .c {", "    color: teal;", "}", "}"], "The query opens first and closes last."),
]);
add("u5l3", "Transitions", '<button class="c">x</button>', [
o(1, ".c { transition: color 2s; }", "How long does a colour change take?", ["2s", "0s", "1s", "4s"], "The time is the duration.", "css('.c','transition-duration')"),
o(2, ".c { transition: color 500ms; }", "How long in seconds?", ["0.5s", "5s", "500s", "0.05s"], "1000ms is one second.", "css('.c','transition-duration')"),
o(3, ".c { transition: color; }", "Will the change glide?", ["No, it has no duration", "Yes", "Only on hover", "Only once"], "The default duration is zero.", `css('.c','transition-duration')==='0s'?'No, it has no duration':'Yes'`),
k(1, "Animate the change.", ".c { ____: background 0.3s; }", "transition", "transition glides between values.", is(".c", "transition-duration", "0.3s")),
k(2, "Give a duration.", ".c { transition: color 0.2____; }", "s", "s means seconds.", is(".c", "transition-duration", "0.2s")),
b(1, "Unit", "Take 0.4 seconds.", [".c { transition: color 0.4; }"], 0, ".c { transition: color 0.4s; }", "Times need a unit.", is(".c", "transition-duration", "0.4s")),
b(2, "Only one way", "It glides both ways.", [".c:hover { transition: color 1s; }"], 0, ".c { transition: color 1s; }", "On :hover it only glides in.", is(".c", "transition-duration", "1s")),
s(2, "Hover glide", "A button that fades over one second.", [".c {", "  transition: background 1s;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u5l4", "Transforms", '<div class="c" style="width:40px;height:20px">x</div>', [
o(1, ".c { transform: scale(2); }", "How wide does it look?", ["80px", "40px", "20px", "160px"], "scale(2) doubles it.", "box('.c').width+'px'"),
o(2, ".c { transform: rotate(90deg); }", "How wide does it look?", ["20px", "40px", "60px", "90px"], "A quarter turn swaps width and height.", "Math.round(box('.c').width)+'px'"),
o(3, ".c { transform: translateX(30px); }", "Where does its left edge move to?", ["38px", "30px", "8px", "68px"], "It moves 30px from the 8px page margin.", "box('.c').left+'px'"),
k(1, "Turn it.", ".c { transform: ____(90deg); }", "rotate", "rotate turns the box.", "Math.round(box('.c').width)===20"),
k(2, "Double it.", ".c { transform: ____(2); }", "scale", "scale resizes.", "box('.c').width===80"),
b(1, "Unit", "Quarter turn.", [".c { transform: rotate(90); }"], 0, ".c { transform: rotate(90deg); }", "Angles need deg.", "Math.round(box('.c').width)===20"),
b(2, "Name", "Move it right 50px.", [".c { transform: move(50px); }"], 0, ".c { transform: translateX(50px); }", "The function is translate.", "box('.c').left===58"),
s(2, "Grow", "A box that ends at double size.", [".c { transform: scale(3); }", ".c { transform: scale(2); }"], "The later transform replaces the earlier one."),
]);
add("u5l5", "Animations", '<div class="c">x</div>', [
o(1, "@keyframes f { to { opacity: 0; } }\n.c { animation: f 2s infinite; }", "How often does it play?", ["For ever", "Once", "Twice", "Never"], "infinite repeats without end.", `css('.c','animation-iteration-count')==='infinite'?'For ever':'Once'`),
o(2, ".c { animation: f 3s; }", "How long is one run?", ["3s", "1s", "30s", "0s"], "The time is the duration.", "css('.c','animation-duration')"),
o(3, "@keyframes f { to { opacity: 0; } }\n.c { animation: f 1s; }", "How many times does it run?", ["1", "0", "2", "infinite"], "Once is the default.", "css('.c','animation-iteration-count')"),
k(1, "Define the stages.", "@____ f { to { opacity: 0; } }\n.c { animation: f 1s; }", "keyframes", "@keyframes names the stages.", `rules().some(r=>r.name==='f')`),
k(2, "Loop it.", "@keyframes f { to { opacity: 0; } }\n.c { animation: f 1s ____; }", "infinite", "infinite never stops.", is(".c", "animation-iteration-count", "infinite")),
b(1, "Name", "Play the fade.", ["@keyframes fade { to { opacity: 0; } }", ".c { animation: fad 1s; }"], 1, ".c { animation: fade 1s; }", "The names must match.", is(".c", "animation-name", "fade")),
b(2, "No time", "Make it visible motion.", ["@keyframes f { to { opacity: 0; } }", ".c { animation: f infinite; }"], 1, ".c { animation: f 2s infinite; }", "Without a duration it takes no time.", is(".c", "animation-duration", "2s")),
s(2, "Fade", "Define keyframes and use them.", ["@keyframes f {", "  to { opacity: 0; }", "} .c { animation: f 1s; }"], "The keyframes close before the class rule."),
]);
add("u5l6", "Reduced motion", '<div class="c">x</div>', [
o(1, "@media (prefers-reduced-motion: reduce) { .c { animation: none; } }", "Who is this for?", ["People who turned motion down", "Slow phones", "Printers", "Old browsers"], "It follows the device's Reduce Motion setting.", `rules()[0].media.mediaText.includes('reduce')?'People who turned motion down':'x'`),
o(2, ".c { animation: f 1s; }\n.c { animation: none; }", "Which animation runs?", ["none", "f", "1s", "both"], "The later declaration wins.", "css('.c','animation-name')"),
o(3, "@media (prefers-reduced-motion: no-preference) { .c { transition: all 1s; } }", "Who gets the transition?", ["People with no motion setting", "People who reduce motion", "Nobody", "Only printers"], "no-preference is the opposite approach.", `rules()[0].media.mediaText.includes('no-preference')?'People with no motion setting':'x'`),
k(1, "Match the setting.", "@media (prefers-reduced-motion: ____) { .c { animation: none; } }", "reduce", "reduce matches people who ask for less motion.", `rules()[0].media.mediaText==='(prefers-reduced-motion: reduce)'`),
k(2, "Stop the animation.", ".c { animation: f 1s; }\n.c { animation: ____; }", "none", "none switches it off.", is(".c", "animation-name", "none")),
b(1, "Feature", "Respect reduced motion.", ["@media (reduced-motion: reduce) { .c { animation: none; } }"], 0, "@media (prefers-reduced-motion: reduce) { .c { animation: none; } }", "The name starts with prefers-.", `rules()[0].media.mediaText.includes('prefers-reduced-motion')`),
b(2, "Value", "Respect reduced motion.", ["@media (prefers-reduced-motion: off) { .c { animation: none; } }"], 0, "@media (prefers-reduced-motion: reduce) { .c { animation: none; } }", "The value is reduce.", `rules()[0].media.mediaText.includes('reduce)')`),
s(2, "Calm", "Animate, then switch it off with a later rule.", [".c { animation: f 1s; }", ".c { animation: none; }"], "The override must come after the normal rule."),
]);
add("u5l7", "Gradients", '<div class="c">x</div>', [
o(1, ".c { background: linear-gradient(red, blue); }", "Which colour is at the top?", ["red", "blue", "purple", "white"], "The default direction is top to bottom.", `css('.c','background-image').indexOf(rgb('red'))<css('.c','background-image').indexOf(rgb('blue'))?'red':'blue'`),
o(2, ".c { background: linear-gradient(to right, red, blue); }", "Which colour is on the left?", ["red", "blue", "purple", "white"], "The first colour starts the gradient.", `css('.c','background-image').includes('to right, '+rgb('red'))?'red':'blue'`),
o(3, ".c { background-color: linear-gradient(red, blue); }", "What is the background?", ["Nothing", "A gradient", "Red", "Blue"], "A gradient is an image, not a colour.", `css('.c','background-image')==='none'&&css('.c','background-color')==='rgba(0, 0, 0, 0)'?'Nothing':'x'`),
k(1, "A straight blend.", ".c { background: ____-gradient(gold, teal); }", "linear", "linear-gradient blends along a line.", `css('.c','background-image').startsWith('linear-gradient')`),
k(2, "A circular blend.", ".c { background: ____-gradient(gold, teal); }", "radial", "radial-gradient spreads from a point.", `css('.c','background-image').startsWith('radial-gradient')`),
b(1, "One colour", "Blend gold into teal.", [".c { background: linear-gradient(gold); }", ""], 0, ".c { background: linear-gradient(gold, teal); }", "A blend needs two colours.", `css('.c','background-image').includes(rgb('teal'))`),
b(2, "Direction", "Blend to the right.", [".c { background: linear-gradient(right, red, blue); }"], 0, ".c { background: linear-gradient(to right, red, blue); }", "Directions are written with to.", `css('.c','background-image').includes('to right')`),
s(2, "Banner", "A gradient with white text.", [".c {", "  background: linear-gradient(navy, teal);", "} .c { color: white; }"], "Background first, then the text colour."),
]);
add("u5l8", "nth-child", '<ul><li>1</li><li>2</li><li>3</li><li>4</li></ul>', [
o(1, "li:nth-child(odd) { color: red; }", "Which numbers are red?", ["13", "24", "1234", "1"], "odd picks the 1st, 3rd and so on.", "$$('li').filter(l=>getComputedStyle(l).color===rgb('red')).map(l=>l.textContent).join('')"),
o(2, "li:nth-child(3) { color: red; }", "Which numbers are red?", ["3", "13", "123", "4"], "A number picks just that position.", "$$('li').filter(l=>getComputedStyle(l).color===rgb('red')).map(l=>l.textContent).join('')"),
o(3, "li:last-child { color: red; }", "Which numbers are red?", ["4", "1", "24", "1234"], "last-child is the final one.", "$$('li').filter(l=>getComputedStyle(l).color===rgb('red')).map(l=>l.textContent).join('')"),
k(1, "Every other one, from the second.", "li:nth-child(____) { color: red; }", ["even", "2n"], "even is positions 2 and 4.", "$$('li').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='0101'"),
k(2, "The first one.", "li:____-child { color: red; }", "first", "first-child is the first item.", "$$('li').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='1000'"),
b(1, "Parity", "Colour 2 and 4.", ["li:nth-child(odd) { color: red; }"], 0, "li:nth-child(even) { color: red; }", "odd selects 1 and 3.", "$$('li').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='0101'"),
b(2, "Space", "Colour the first item.", ["li :first-child { color: red; }"], 0, "li:first-child { color: red; }", "The space looks inside each li.", "$$('li').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='1000'"),
s(2, "Stripes", "The even items are blue at first, then end up red.", ["li:nth-child(even) { color: blue; }", "li:nth-child(even) { color: red; }"], "The last matching rule wins."),
]);
add("u5l9", "not and has", '<label><input type="checkbox" checked>A</label><label><input type="checkbox">B</label>', [
o(1, "label:has(input:checked) { color: red; }", "Which letter is red?", ["A", "B", "Both", "Neither"], "has picks the label that contains a ticked box.", "$$('label').filter(l=>getComputedStyle(l).color===rgb('red')).map(l=>l.textContent).join('')"),
o(2, "label:not(:has(:checked)) { color: red; }", "Which letter is red?", ["B", "A", "Both", "Neither"], "not flips the match.", "$$('label').filter(l=>getComputedStyle(l).color===rgb('red')).map(l=>l.textContent).join('')"),
o(3, "label:has(p) { color: red; }", "Which letter is red?", ["Neither", "A", "B", "Both"], "No label contains a paragraph.", "$$('label').filter(l=>getComputedStyle(l).color===rgb('red')).map(l=>l.textContent).join('')||'Neither'"),
k(1, "A parent by its contents.", "label:____(input:checked) { color: red; }", "has", ":has looks inside the element.", "$$('label').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='10'"),
k(2, "All but the first.", "label:____(:first-of-type) { color: red; }", "not", ":not excludes matches.", "$$('label').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='01'"),
b(1, "State", "Highlight the ticked one.", ["label:has(input.checked) { color: red; }"], 0, "label:has(input:checked) { color: red; }", "checked is a state, not a class.", "$$('label').map(l=>getComputedStyle(l).color===rgb('red')?1:0).join('')==='10'"),
b(2, "Which element", "Colour the label, not the box.", ["input:checked { color: red; }"], 0, "label:has(:checked) { color: red; }", "The text belongs to the label.", "getComputedStyle($('label')).color===rgb('red')"),
s(2, "Ticked", "Highlight the ticked label.", ["label:has(:checked) {", "  color: red;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u5l10", "Accessibility", '<p class="c">Read me</p><button class="b">OK</button>', [
o(1, ".c { color: #fff; background: #fff; }", "Can the text be read?", ["No", "Yes", "Only on phones", "Only in bold"], "White on white has no contrast.", `css('.c','color')===css('.c','background-color')?'No':'Yes'`),
o(2, ".b { min-height: 44px; }", "How tall is the button?", ["44px", "22px", "18px", "88px"], "44px is a comfortable tap size.", "box('.b').height+'px'"),
o(3, ".b:focus-visible { outline: 3px solid; }", "Who does this help most?", ["Keyboard users", "Printers", "Search engines", "Image loading"], "It shows where keyboard focus is.", `rules()[0].selectorText.includes('focus')?'Keyboard users':'x'`),
k(1, "Big enough to tap.", ".b { min-____: 48px; }", "height", "min-height guarantees a tap target.", "box('.b').height===48"),
k(2, "Strong contrast on white.", ".c { color: ____; background: white; }", ["black", "#000", "#222"], "Dark text on white is easy to read.", "!!css('.c','color')&&css('.c','color')!==rgb('white')&&/rgb\\((0, 0, 0|34, 34, 34)\\)/.test(css('.c','color'))&&document.querySelector('style').textContent.match(/color: (black|#000|#222);/)!==null"),
b(1, "Faint", "The text must be black on white.", [".c { color: #ddd; background: white; }"], 0, ".c { color: black; background: white; }", "Pale gray on white fails contrast.", col(".c", "black")),
b(2, "Tiny target", "The button should be 44px tall.", [".b { max-height: 44px; }"], 0, ".b { min-height: 44px; }", "max-height only limits; it doesn't make it bigger.", "box('.b').height===44"),
s(2, "Focus ring", "A 3px ring on keyboard focus.", [".b:focus-visible {", "  outline: 3px solid;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
})();
