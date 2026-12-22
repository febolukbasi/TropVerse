/* Exercises for CSS path units 1 and 2. Check with: node dev/tropcode/tools/verify_web_practice.mjs css */
(function () {
const { wo: o, wk: k, wb: b, ws: s } = TropPractice, add = (l, t, page, list) => TropPractice.web("css", l, t, page, list);
const is = (sel, prop, v) => `css('${sel}','${prop}')==='${v}'`, col = (sel, c, prop = "color") => `css('${sel}','${prop}')===rgb('${c}')`;
const red = sel => `[rgb('red'),rgb('green'),rgb('blue')].indexOf(css('${sel}','color'))`;
const which = (sel, map, prop = "color") => `(${JSON.stringify(map)}).find(c=>rgb(c)===css('${sel}','${prop}'))||'black'`;

add("u1l1", "Rules", "<h1>Hi</h1>\n<p>Text</p>", [
o(1, "p { color: red; }", "What colour is the paragraph?", ["red", "black", "blue", "green"], "The selector p matches the paragraph.", which("p", ["red"])),
o(2, "p { color: red; }", "What colour is the heading?", ["black", "red", "blue", "green"], "Only paragraphs are selected, so the heading keeps the default.", which("h1", ["red"])),
o(3, "h1 { colour: red; }", "What colour is the heading?", ["black", "red", "blue", "green"], "The property is color. A misspelled property is ignored.", which("h1", ["red"])),
k(1, "Make the heading green.", "h1 { ____: green; }", "color", "color sets the text colour.", col("h1", "green")),
k(2, "Style the paragraph.", "____ { color: blue; }", "p", "A tag name selects every element of that kind.", col("p", "blue") + "&&!(" + col("h1", "blue") + ")"),
b(1, "Missing colon", "The heading should be teal.", ["h1 { color teal; }"], 0, "h1 { color: teal; }", "A colon separates property and value.", col("h1", "teal")),
b(2, "Missing brace", "Both rules should work.", ["h1 { color: red;", "p { color: blue; }"], 0, "h1 { color: red; }", "Without the closing brace the next rule is swallowed.", col("p", "blue")),
s(2, "One rule", "Make the heading blue.", ["h1 {", "  color: blue;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u1l2", "Colours", '<p class="a">Note</p>', [
o(1, "p { background-color: #ff0000; }", "What is the background?", ["red", "green", "blue", "black"], "In #rrggbb the first pair is red, at full strength.", which("p", ["red", "lime", "blue"], "background-color")),
o(2, "p { color: rgb(0, 0, 255); }", "What colour is the text?", ["blue", "red", "lime", "black"], "The third number is blue.", which("p", ["red", "lime", "blue"])),
o(3, "p { color: hsl(120, 100%, 50%); }", "What colour is the text?", ["lime", "red", "blue", "black"], "Hue 120 on the colour wheel is pure green, called lime.", which("p", ["red", "lime", "blue"])),
k(1, "Fill behind the text.", "p { ____: gold; }", ["background", "background-color"], "background-color paints behind the element.", col("p", "gold", "background-color")),
k(2, "White in hex.", "p { color: #____; }", ["fff", "ffffff", "FFF", "FFFFFF"], "Full red, green and blue make white.", col("p", "white")),
b(1, "Hex hash", "The text should be navy.", ["p { color: 000080; }"], 0, "p { color: #000080; }", "Hex colours start with #.", col("p", "navy")),
b(2, "Wrong property", "The background is pink.", ["p { color-background: pink; }"], 0, "p { background-color: pink; }", "The property is background-color.", col("p", "pink", "background-color")),
s(2, "Banner", "White text on navy.", ["p {", "  color: white;", "} p { background: navy; }"], "The first rule opens and closes, then the second adds the background."),
]);
add("u1l3", "Classes", '<p class="hot">A</p>\n<p>B</p>', [
o(1, ".hot { color: red; }", "Which letters are red?", ["A", "B", "Both", "Neither"], "Only the first paragraph has class hot.", "$$('p').filter(p=>getComputedStyle(p).color===rgb('red')).map(p=>p.textContent).join('')||'Neither'"),
o(2, "hot { color: red; }", "Which letters are red?", ["Neither", "A", "B", "Both"], "Without the dot it looks for a <hot> tag.", "$$('p').filter(p=>getComputedStyle(p).color===rgb('red')).map(p=>p.textContent).join('')||'Neither'"),
o(3, "p { color: red; }\n.hot { color: blue; }", "What colour is A?", ["blue", "red", "black", "purple"], "A class is more specific than a tag.", which(".hot", ["red", "blue"])),
k(1, "Select by class.", "____hot { color: red; }", ".", "A dot starts a class selector.", col(".hot", "red")),
k(2, "Bold the hot line.", ".hot { font-weight: ____; }", ["bold", "700", "800", "900"], "bold is weight 700.", "+css('.hot','font-weight')>=700"),
b(1, "Space", "Make the hot paragraph green.", ["p .hot { color: green; }"], 0, "p.hot { color: green; }", "A space means an element inside p. Join them to mean a p with that class.", col(".hot", "green")),
b(2, "Wrong symbol", "Make the hot line orange.", ["#hot { color: orange; }"], 0, ".hot { color: orange; }", "# selects ids; classes use a dot.", col(".hot", "orange")),
s(2, "Class rule", "Make only A red.", [".hot {", "  color: red;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u1l4", "Ids and groups", '<h1 id="top">T</h1>\n<h2>S</h2>', [
o(1, "h1, h2 { color: red; }", "How many headings are red?", ["2", "1", "0", "3"], "The comma applies the rule to both.", "$$('h1,h2').filter(e=>getComputedStyle(e).color===rgb('red')).length"),
o(2, "h1 h2 { color: red; }", "How many headings are red?", ["0", "1", "2", "3"], "Without a comma it means an h2 inside an h1.", "$$('h1,h2').filter(e=>getComputedStyle(e).color===rgb('red')).length"),
o(3, "#top { color: blue; }\nh1 { color: red; }", "What colour is T?", ["blue", "red", "black", "purple"], "An id beats a tag, whatever the order.", which("h1", ["red", "blue"])),
k(1, "Select the id.", "____top { color: red; }", "#", "# selects an id.", col("#top", "red")),
k(2, "Style both headings.", "h1____ h2 { color: teal; }", ",", "A comma groups selectors.", col("h1", "teal") + "&&" + col("h2", "teal")),
b(1, "Trailing comma", "Both headings purple.", ["h1, h2, { color: purple; }"], 0, "h1, h2 { color: purple; }", "A trailing comma makes the whole selector invalid.", col("h2", "purple")),
b(2, "Id spelling", "T should be olive.", ["#Top { color: olive; }"], 0, "#top { color: olive; }", "Ids are case sensitive.", col("#top", "olive")),
s(2, "Group", "Both headings crimson.", ["h1,", "h2 {", "  color: crimson;", "}"], "The selectors, the brace, the declaration, then the closing brace."),
]);
add("u1l5", "Combinators", '<ul class="m"><li><a>x</a></li></ul>\n<p><a>y</a></p>', [
o(1, ".m a { color: red; }", "Which link text is red?", ["x", "y", "Both", "Neither"], "Only x is inside .m.", "$$('a').filter(a=>getComputedStyle(a).color===rgb('red')).map(a=>a.textContent).join('')||'Neither'"),
o(2, ".m > a { color: red; }", "Which link text is red?", ["Neither", "x", "y", "Both"], "The link is a grandchild of .m, not a direct child.", "$$('a').filter(a=>getComputedStyle(a).color===rgb('red')).map(a=>a.textContent).join('')||'Neither'"),
o(3, "li > a { color: red; }", "Which link text is red?", ["x", "y", "Both", "Neither"], "x sits directly inside an li.", "$$('a').filter(a=>getComputedStyle(a).color===rgb('red')).map(a=>a.textContent).join('')"),
k(1, "Style both links with one rule.", ".m a____ p a { color: green; }", ",", "A comma joins two selectors into one rule.", col("p a", "green") + "&&" + col(".m a", "green")),
k(2, "Links inside the menu.", ".m____a { color: red; }", " ", "A space means any depth inside.", col(".m a", "red")),
b(1, "Too wide", "Only the menu link is blue.", ["a { color: blue; }"], 0, ".m a { color: blue; }", "A bare a matches every link.", col(".m a", "blue") + "&&!(" + col("p a", "blue") + ")"),
b(2, "Too strict", "Make x green.", [".m > a { color: green; }"], 0, ".m a { color: green; }", "The link is inside an li, so > misses it.", col(".m a", "green")),
s(2, "Two links", "All links gray, then the paragraph link red.", ["a, p a { color: gray; }", "p a { color: red; }"], "The later p a rule overrides the grouped one."),
]);
add("u1l6", "Fonts", "<h1>A</h1>\n<p>b</p>", [
o(1, "p { font-size: 2rem; }", "The base size is 16px. How big is b?", ["32px", "16px", "2px", "20px"], "rem multiplies the page's base size.", "css('p','font-size')"),
o(2, "body { font-size: 20px; }\np { font-size: 2rem; }", "How big is b?", ["32px", "40px", "20px", "22px"], "rem follows the root (html) size, not the body.", "css('p','font-size')"),
o(3, "body { font-family: monospace; }", "Which font does b use?", ["monospace", "serif", "sans-serif", "cursive"], "font-family is inherited from body.", "css('p','font-family')"),
k(1, "Set the typeface.", "p { font-____: serif; }", "family", "font-family chooses the typeface.", "css('p','font-family')==='serif'"),
k(2, "Three times the base size.", "h1 { font-size: 3____; }", "rem", "rem is relative to the root size.", "css('h1','font-size')==='48px'"),
b(1, "Unit missing", "b should be 24px.", ["p { font-size: 24; }"], 0, "p { font-size: 24px; }", "Lengths need a unit.", "css('p','font-size')==='24px'"),
b(2, "Font names", "Use Times New Roman, falling back to serif.", ["p { font-family: Times New Roman serif; }"], 0, 'p { font-family: "Times New Roman", serif; }', "Fonts are separated by commas; names with spaces are best quoted.", "css('p','font-family').includes(', serif')"),
s(2, "Type", "Sans-serif page with a big heading.", ["body { font-family: sans-serif; }", "h1 { font-size: 1rem; }", "h1 { font-size: 3rem; }"].slice(1), "The second size overrides the first, so the big one goes last."),
]);
add("u1l7", "Text style", "<h2>hi</h2>", [
o(1, "h2 { text-transform: uppercase; }", "How does it show?", ["HI", "hi", "Hi", "hI"], "uppercase shows capitals without changing the HTML.", "$('h2').innerText"),
o(2, "h2 { font-weight: 400; }", "How does the heading look?", ["Normal weight", "Bold", "Italic", "Thin"], "400 is normal, removing the heading's bold.", "css('h2','font-weight')==='400'?'Normal weight':'x'"),
o(3, "h2 { text-transform: capitalize; }", "How does it show?", ["Hi", "HI", "hi", "hI"], "capitalize raises the first letter of each word.", "$('h2').innerText"),
k(1, "Slant it.", "h2 { font-style: ____; }", "italic", "italic slants the text.", is("h2", "font-style", "italic")),
k(2, "All capitals.", "h2 { text-____: uppercase; }", "transform", "text-transform changes the case shown.", is("h2", "text-transform", "uppercase")),
b(1, "Wrong property", "Make it italic.", ["h2 { font-weight: italic; }"], 0, "h2 { font-style: italic; }", "Italic is a style, not a weight.", is("h2", "font-style", "italic")),
b(2, "Weight value", "Make it extra bold, 800.", ["h2 { font-weight: 800px; }"], 0, "h2 { font-weight: 800; }", "Weights are plain numbers.", is("h2", "font-weight", "800")),
s(2, "Style", "Italic first, then turned back to normal.", ["h2 { font-style: italic; }", "h2 { font-style: normal; }", "h2 { font-weight: 900; }"].slice(0, 2), "The last rule wins."),
]);
add("u1l8", "Spacing text", "<p>Hi there</p>", [
o(1, "p { font-size: 20px; line-height: 2; }", "How tall is one line?", ["40px", "20px", "2px", "22px"], "A unitless line height multiplies the font size.", "css('p','line-height')"),
o(2, "p { text-align: right; }", "Where does the text sit?", ["Right", "Left", "Centre", "Bottom"], "right lines text up with the right edge.", "css('p','text-align')==='right'?'Right':'x'"),
o(3, "p { letter-spacing: 4px; }", "What gets wider?", ["Gaps between letters", "Lines", "The letters", "The margin"], "letter-spacing adds space after each letter.", "css('p','letter-spacing')==='4px'?'Gaps between letters':'x'"),
k(1, "Centre the text.", "p { text-align: ____; }", "center", "CSS uses the spelling center.", is("p", "text-align", "center")),
k(2, "Roomier lines.", "p { font-size: 10px; line-____: 2; }", "height", "line-height sets line spacing.", is("p", "line-height", "20px")),
b(1, "Spelling", "Centre it.", ["p { text-align: centre; }"], 0, "p { text-align: center; }", "CSS only knows center.", is("p", "text-align", "center")),
b(2, "Wrong property", "Spread the letters by 3px.", ["p { text-spacing: 3px; }"], 0, "p { letter-spacing: 3px; }", "The property is letter-spacing.", is("p", "letter-spacing", "3px")),
s(2, "Readable", "A rule with a line height of 2 at 10px.", ["p {", "  line-height: 2;", "} p { font-size: 10px; }"], "Open the rule, declare, close, then set the size."),
]);
add("u1l9", "Cascade", '<p id="a" class="b">x</p>', [
o(1, "p { color: red; }\np { color: blue; }", "What colour is x?", ["blue", "red", "black", "purple"], "Equal selectors: the later one wins.", which("p", ["red", "blue"])),
o(2, ".b { color: red; }\np { color: blue; }", "What colour is x?", ["red", "blue", "black", "purple"], "A class outranks a tag, even if written earlier.", which("p", ["red", "blue"])),
o(3, "#a { color: green; }\n.b { color: red; }", "What colour is x?", ["green", "red", "black", "blue"], "An id outranks a class.", which("p", ["red", "green"])),
k(1, "Beat the tag rule with a class.", "____b { color: red; }\np { color: blue; }", ".", "The class selector is more specific.", col("p", "red")),
k(2, "Beat the class with an id.", ".b { color: red; }\n____a { color: gold; }", "#", "An id is more specific than a class.", col("p", "gold")),
b(1, "Order", "x should end up orange.", ["p { color: orange; }", "p { color: gray; }"], 1, "p { color: orange; }", "The later rule overrode the orange one.", col("p", "orange")),
b(2, "Too weak", "x should be teal without !important.", ["#a { color: gray; }", ".b { color: teal; }"], 1, "#a.b { color: teal; }", "A class can't beat an id; add the id to the selector.", col("p", "teal")),
s(2, "Ladder", "x ends up red.", ["p { color: blue; }", "p { color: red; }"], "For equal selectors the last one wins."),
]);
add("u1l10", "Inheritance", '<div><p>x <a href="#">l</a></p></div>', [
o(1, "div { color: red; }", "What colour is x?", ["red", "black", "blue", "green"], "color passes down to children.", which("p", ["red"])),
o(2, "div { border: 2px solid; }", "Does the paragraph get a border?", ["No", "Yes", "Only the link", "Half"], "Box properties don't inherit.", "css('p','border-top-style')==='none'?'No':'Yes'"),
o(3, "div { color: red; }", "Is the link red?", ["No", "Yes", "Only on hover", "Only visited"], "Links have their own default colour.", col("a", "red") + "?'Yes':'No'"),
k(1, "Let the link follow.", "div { color: red; }\na { color: ____; }", ["inherit", "red"], "inherit takes the parent's value.", col("a", "red")),
k(2, "Set the colour once for all.", "____ { color: teal; }", ["body", "div"], "Text colour set on an ancestor flows down.", col("p", "teal")),
b(1, "Link colour", "The link should match the green text.", ["div { color: green; }", "a { color: blue; }"], 1, "a { color: inherit; }", "The link had its own colour.", col("a", "green")),
b(2, "Wrong element", "All the text is purple.", ["a { color: purple; }"], 0, "div, a { color: purple; }", "Styling only the link doesn't colour its parent; inheritance only goes down.", col("p", "purple") + "&&" + col("a", "purple")),
s(2, "Override", "Set link colour so it ends up blue.", ["a { color: green; }", "a { color: blue; }"], "For equal selectors the later rule wins."),
]);

add("u2l1", "Padding", '<div class="c">x</div>', [
o(1, ".c { padding: 10px; }", "What is the left padding?", ["10px", "0px", "20px", "5px"], "One value applies to all sides.", "css('.c','padding-left')"),
o(2, ".c { padding: 5px 20px; }", "What is the left padding?", ["20px", "5px", "25px", "0px"], "Two values are top/bottom, then left/right.", "css('.c','padding-left')"),
o(3, ".c { padding: 1px 2px 3px 4px; }", "What is the bottom padding?", ["3px", "4px", "2px", "1px"], "Four values go clockwise from the top.", "css('.c','padding-bottom')"),
k(1, "Space inside the box.", ".c { ____: 12px; }", "padding", "padding is inner space.", is(".c", "padding-top", "12px")),
k(2, "Only the top.", ".c { padding-____: 8px; }", "top", "Each side has its own property.", is(".c", "padding-top", "8px")),
b(1, "Unit", "Pad by 16px.", [".c { padding: 16; }"], 0, ".c { padding: 16px; }", "Lengths need a unit.", is(".c", "padding-left", "16px")),
b(2, "Order", "8px above and below, 24px at the sides.", [".c { padding: 24px 8px; }"], 0, ".c { padding: 8px 24px; }", "The first value is top and bottom.", is(".c", "padding-left", "24px")),
s(2, "Override", "All sides 4px, but 20px on the left.", [".c { padding: 4px; }", ".c { padding-left: 20px; }"], "The shorthand comes first, or it would reset the left."),
]);
add("u2l2", "Borders", '<div class="c">x</div>', [
o(1, ".c { border: 4px solid; }", "How thick is the border?", ["4px", "1px", "8px", "0px"], "The shorthand sets the width.", "css('.c','border-top-width')"),
o(2, ".c { border: 4px red; }", "How thick is the border shown?", ["0px", "4px", "1px", "3px"], "With no style there is no border.", "css('.c','border-top-width')"),
o(3, ".c { border: 2px solid; color: red; }", "What colour is the border?", ["red", "black", "blue", "gray"], "A border uses the text colour unless given one.", which(".c", ["red"], "border-top-color")),
k(1, "A visible line.", ".c { border: 2px ____ teal; }", ["solid", "dashed", "dotted", "double"], "A border needs a style.", "css('.c','border-top-style')!=='none'"),
k(2, "Round the corners.", ".c { border-____: 10px; }", "radius", "border-radius rounds corners.", is(".c", "border-top-left-radius", "10px")),
b(1, "No show", "A 3px green border.", [".c { border: 3px green; }"], 0, ".c { border: 3px solid green; }", "The style was missing.", is(".c", "border-top-width", "3px")),
b(2, "Wrong name", "Round by 8px.", [".c { corner-radius: 8px; }"], 0, ".c { border-radius: 8px; }", "The property is border-radius.", is(".c", "border-top-left-radius", "8px")),
s(2, "Frame", "A dashed border that ends up solid.", [".c { border: 2px dashed; }", ".c { border-style: solid; }"], "The longhand after the shorthand changes only the style."),
]);
add("u2l3", "Margins", '<div class="c">x</div>', [
o(1, ".c { margin: 0 30px; }", "What is the left margin?", ["30px", "0px", "60px", "15px"], "The second value is left and right.", "css('.c','margin-left')"),
o(2, ".c { width: 100px; margin: 0 auto; }", "Where is the box?", ["Centred", "Left", "Right", "Bottom"], "auto shares the spare space on both sides.", "Math.abs(box('.c').left-(document.documentElement.clientWidth-box('.c').right))<2?'Centred':'x'"),
o(3, ".c { margin: auto; }", "It has no width. Is it visibly centred?", ["No, it fills the line", "Yes", "Yes, on phones", "It vanishes"], "A block without a width already takes the whole line.", "box('.c').width>200?'No, it fills the line':'x'"),
k(1, "Space outside.", ".c { ____: 20px; }", "margin", "margin is outer space.", is(".c", "margin-top", "20px")),
k(2, "Centre it.", ".c { width: 80px; margin: 0 ____; }", "auto", "auto side margins centre a box.", "Math.abs(box('.c').left-(document.documentElement.clientWidth-box('.c').right))<2"),
b(1, "Inside or outside", "Push the box 40px from the left.", [".c { padding-left: 40px; }"], 0, ".c { margin-left: 40px; }", "padding is inside the box; margin moves the box.", "box('.c').left>=40"),
b(2, "Not centred", "Centre the 120px box.", [".c {", "  margin: 0 auto;", "  size: 120px;", "}"], 2, "  width: 120px;", "There is no size property; without a width there is nothing to centre.", is(".c", "width", "120px")),
s(2, "Centre", "A centred 50px box.", [".c {", "  width: 50px;", "} .c { margin: auto; }"], "Open, set the width, close, then centre."),
]);
add("u2l4", "Box sizing", '<div class="c">x</div>', [
o(1, ".c { width: 100px; padding: 10px; }", "How wide is the box on screen?", ["120px", "100px", "110px", "80px"], "By default padding is added to the width.", "box('.c').width+'px'"),
o(2, ".c { width: 100px; padding: 10px; box-sizing: border-box; }", "How wide is it?", ["100px", "120px", "80px", "110px"], "border-box includes the padding.", "box('.c').width+'px'"),
o(3, ".c { width: 100px; border: 5px solid; }", "How wide is it?", ["110px", "100px", "105px", "90px"], "Borders are added on both sides too.", "box('.c').width+'px'"),
k(1, "Include padding in the width.", ".c { width: 90px; padding: 9px; box-sizing: ____; }", "border-box", "border-box counts padding and border.", "box('.c').width===90"),
k(2, "Let it shrink on phones.", ".c { ____-width: 600px; }", "max", "max-width caps the size but allows smaller.", is(".c", "max-width", "600px")),
b(1, "Too wide", "Keep it 200px in total.", [".c {", "  width: 200px; padding: 20px;", "  box-sizing: content-box;", "}"], 2, "  box-sizing: border-box;", "content-box adds padding outside the width.", "box('.c').width===200"),
b(2, "Fixed", "The box must fit narrow screens, up to 900px.", [".c { width: 900px; }"], 0, ".c { max-width: 900px; }", "A fixed width overflows a phone.", "box('.c').width<=innerWidth"),
s(2, "Card size", "A 100px box including padding.", [".c {", "  box-sizing: border-box;", "} .c { width: 100px; padding: 8px; }"], "The sizing rule is complete before the next one."),
]);
add("u2l5", "Display", '<span class="s">A</span> <span class="s">B</span>', [
o(1, ".s { width: 100px; }", "Does the span become 100px wide?", ["No", "Yes", "Only A", "Only B"], "Inline elements ignore width.", "box('.s').width===100?'Yes':'No'"),
o(2, ".s { display: inline-block; width: 100px; }", "How wide is A?", ["100px", "10px", "50px", "360px"], "inline-block accepts a size.", "box('.s').width+'px'"),
o(3, ".s { display: block; }", "Where is B?", ["Below A", "Beside A", "Above A", "Hidden"], "Block elements start new lines.", "$$('.s')[1].getBoundingClientRect().top>box('.s').top?'Below A':'x'"),
k(1, "Hide them.", ".s { display: ____; }", "none", "none removes the element from the page.", is(".s", "display", "none")),
k(2, "Sit in a line but take a height.", ".s { display: ____; height: 40px; }", "inline-block", "inline-block flows like text with a size.", "box('.s').height===40&&$$('.s')[1].getBoundingClientRect().top===box('.s').top"),
b(1, "Size ignored", "Each tag is 60px wide, side by side.", [".s { display: inline; width: 60px; }"], 0, ".s { display: inline-block; width: 60px; }", "inline ignores width.", "box('.s').width===60"),
b(2, "Wrong value", "Hide the tags.", [".s { display: hidden; }"], 0, ".s { display: none; }", "hidden isn't a display value.", is(".s", "display", "none")),
s(2, "Chips", "Inline-block chips 40px wide.", [".s {", "  display: inline-block;", "} .s { width: 40px; }"], "Set the display, close the rule, then the width."),
]);
add("u2l6", "Shadows", '<div class="c">x</div>', [
o(1, ".c { box-shadow: 0 8px 10px gray; }", "Which way does the shadow fall?", ["Down", "Up", "Left", "Right"], "A positive second number moves it down.", "css('.c','box-shadow').includes('0px 8px')?'Down':'x'"),
o(2, ".c { box-shadow: 5px 0 0 black; }", "Which way does it fall?", ["Right", "Left", "Down", "Up"], "The first number is the sideways offset.", "css('.c','box-shadow').includes('5px 0px')?'Right':'x'"),
o(3, ".c { width: 50px; outline: 6px solid; }", "How wide is the box?", ["50px", "62px", "56px", "44px"], "Outlines take no space.", "box('.c').width+'px'"),
k(1, "Add a shadow.", ".c { box-____: 0 4px 8px gray; }", "shadow", "box-shadow draws the shadow.", "css('.c','box-shadow')!=='none'"),
k(2, "A ring that takes no space.", ".c { ____: 2px solid teal; }", "outline", "outline is drawn outside without moving anything.", is(".c", "outline-style", "solid")),
b(1, "Commas", "A soft black shadow below.", [".c { box-shadow: 0, 4px, 8px, black; }"], 0, ".c { box-shadow: 0 4px 8px black; }", "The parts are separated by spaces; commas separate whole shadows.", "css('.c','box-shadow')!=='none'"),
b(2, "Text or box", "Shadow the box, not the letters.", [".c { text-shadow: 0 4px 8px gray; }"], 0, ".c { box-shadow: 0 4px 8px gray; }", "text-shadow applies to letters.", "css('.c','box-shadow')!=='none'"),
s(2, "Lift", "A shadow that is removed by a later rule.", [".c { box-shadow: 0 2px 4px; }", ".c { box-shadow: none; }"], "The later none wins."),
]);
add("u2l7", "Images", "<div style=\"width:100px\"><img width=\"300\" height=\"150\" alt=\"\"></div>", [
o(1, "img { max-width: 100%; }", "How wide is the picture now?", ["100px", "300px", "150px", "0px"], "It can't exceed its 100px container.", "box('img').width+'px'"),
o(2, "img { width: 80px; }", "The HTML says 300 wide. How wide is it now?", ["80px", "300px", "100px", "150px"], "CSS overrides the width attribute.", "box('img').width+'px'"),
o(3, "img { width: 50%; }", "How wide is it?", ["50px", "150px", "300px", "100px"], "A percentage is of the container's width.", "box('img').width+'px'"),
k(1, "Never wider than its box.", "img { max-width: ____; }", "100%", "100% of the container is the limit.", "box('img').width===100"),
k(2, "Fill without squashing.", "img { width: 60px; height: 60px; object-fit: ____; }", "cover", "cover fills the box and crops the edges.", is("img", "object-fit", "cover")),
b(1, "Overflow", "Keep the picture inside its box.", ["img { min-width: 100%; }"], 0, "img { max-width: 100%; }", "min-width sets a floor, not a ceiling.", "box('img').width===100"),
b(2, "Property", "Crop rather than squash.", ["img { background-fit: cover; }"], 0, "img { object-fit: cover; }", "For <img> it is object-fit.", is("img", "object-fit", "cover")),
s(2, "Thumbnail", "Make the picture 40px wide.", ["img {", "  width: 40px;", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u2l8", "States", '<button class="g">Go</button>', [
o(1, ".g:hover { color: red; }", "What colour is the text before pointing at it?", ["black", "red", "blue", "gray"], "hover styles only apply while hovering.", which(".g", ["red", "blue", "gray"])),
o(2, ".g:focus-visible { outline: 3px solid; }", "When does the outline show?", ["On keyboard focus", "Always", "On hover", "Never"], "focus-visible targets keyboard users.", "rules()[0].selectorText.includes(':focus-visible')?'On keyboard focus':'x'"),
o(3, ".g :hover { color: red; }", "What does the space do?", ["Targets things inside .g", "Nothing", "Makes it always red", "Targets .g itself"], "With a space it means a hovered element inside .g.", "rules()[0].selectorText==='.g :hover'?'Targets things inside .g':'x'"),
k(1, "Style on pointing.", ".g:____ { background: gold; }", "hover", ":hover applies while the pointer is over it.", "rules()[0]&&rules()[0].selectorText==='.g:hover'"),
k(2, "Style keyboard focus.", ".g:____ { outline: 2px solid; }", ["focus-visible", "focus"], "focus-visible shows for keyboard focus.", "!!rules()[0]&&/focus/.test(rules()[0].selectorText)"),
b(1, "Dot or colon", "Change on hover.", [".g.hover { color: red; }"], 0, ".g:hover { color: red; }", "A state uses a colon; a dot means a class.", "rules()[0].selectorText==='.g:hover'"),
b(2, "Lost focus ring", "Keyboard users need the ring.", [".g:focus-visible { outline: none; }"], 0, ".g:focus-visible { outline: 3px solid; }", "Removing the outline hides where you are.", "rules()[0].style.outlineStyle==='solid'"),
s(2, "Button states", "A button that is gray, then gold while hovered, using two rules.", [".g:hover {", "  background: gold;", "} .g {", "  background: gray;", "}"], "Each brace closes its own rule before the next selector starts."),
]);
add("u2l9", "Pseudo-elements", '<h2 class="n">Hi</h2>', [
o(1, '.n::before { content: "A"; }', "What does the heading look like?", ["AHi", "HiA", "Hi", "A"], "::before adds content at the start.", "getComputedStyle($('.n'),'::before').content==='\"A\"'?'AHi':'x'"),
o(2, '.n::after { content: "!"; }', "What does it look like?", ["Hi!", "!Hi", "Hi", "!"], "::after adds content at the end.", "getComputedStyle($('.n'),'::after').content==='\"!\"'?'Hi!':'x'"),
o(3, ".n::before { color: red; }", "What appears before Hi?", ["Nothing", "A red box", "A red dot", "Red Hi"], "Without content the pseudo-element isn't created.", "getComputedStyle($('.n'),'::before').content==='none'?'Nothing':'x'"),
k(1, "Give it something to show.", '.n::before { ____: "* "; }', "content", "content is required.", "getComputedStyle($('.n'),'::before').content.includes('*')"),
k(2, "Add at the end.", '.n::____ { content: "."; }', "after", "::after goes at the end.", "getComputedStyle($('.n'),'::after').content==='\".\"'"),
b(1, "Quotes", "Put New before the heading.", [".n::before { content: New; }"], 0, '.n::before { content: "New "; }', "Text for content needs quotes.", "getComputedStyle($('.n'),'::before').content.includes('New')"),
b(2, "Wrong place", "The arrow goes first.", ['.n::after { content: "> "; }'], 0, '.n::before { content: "> "; }', "after adds at the end.", "getComputedStyle($('.n'),'::before').content.includes('>')"),
s(2, "Star", "Put a star before the heading.", [".n::before {", "  content: \"* \";", "}"], "The selector and opening brace come first, then the declaration, then the closing brace."),
]);
add("u2l10", "Lists and links", '<ul><li><a href="#">x</a></li></ul>', [
o(1, "ul { list-style: none; }", "What appears before x?", ["Nothing", "A bullet", "A number", "A dash"], "list-style none removes bullets.", "css('li','list-style-type')==='none'?'Nothing':'x'"),
o(2, "a { text-decoration: none; }", "What disappears?", ["The underline", "The link", "The colour", "The bullet"], "Links are underlined by default.", "css('a','text-decoration-line')==='none'?'The underline':'x'"),
o(3, "ul { list-style: square; }", "What is the bullet?", ["A square", "A circle", "A number", "None"], "square changes the marker shape.", "css('li','list-style-type')==='square'?'A square':'x'"),
k(1, "No bullets.", "ul { list-style: ____; }", "none", "none removes the markers.", is("li", "list-style-type", "none")),
k(2, "No underline.", "a { text-____: none; }", "decoration", "text-decoration controls underlines.", is("a", "text-decoration-line", "none")),
b(1, "Still indented", "No left space either.", ["ul { list-style: none; margin-left: 0; }"], 0, "ul { list-style: none; padding-left: 0; }", "The list's indent is padding, not margin.", is("ul", "padding-left", "0px")),
b(2, "Wrong target", "Remove the link's underline.", ["li { text-decoration: none; }"], 0, "a { text-decoration: none; }", "The underline belongs to the link.", is("a", "text-decoration-line", "none")),
s(2, "Menu", "No bullets, no indent.", ["ul {", "  list-style: none;", "} ul { padding: 0; }"], "One rule closes before the next begins."),
]);
})();
