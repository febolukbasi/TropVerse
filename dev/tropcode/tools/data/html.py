# HTML content. "probe" is a JavaScript expression run in a real browser (Chromium via Playwright) after
# rendering the snippet. Helpers available: $(sel), $$(sel), colorName(el). See tools/verify.py.

ORACLE = [
dict(lvl=1, topic="Lists", q="How many items does this list show?", code='<ul>\n  <li>Mango</li>\n  <li>Kiwi</li>\n  <li>Papaya</li>\n</ul>', opts=["1", "2", "3", "4"], ans=2,
     probe="String($$('li').length)", why="Each <li> is one list item, and <ul> makes a bulleted (unordered) list."),
dict(lvl=1, topic="Headings", q="Which heading is the biggest by default?", code='<h1>A</h1>\n<h3>B</h3>\n<h6>C</h6>', opts=["h1", "h3", "h6", "All the same"], ans=0,
     probe="$$('h1,h3,h6').sort((a,b)=>parseFloat(getComputedStyle(b).fontSize)-parseFloat(getComputedStyle(a).fontSize))[0].tagName.toLowerCase()",
     why="h1 is the top-level heading and h6 the lowest. Pick headings by meaning (structure), then style them with CSS."),
dict(lvl=1, topic="Links", q="What text does the link show on the page?", code='<a href="https://example.com">Visit us</a>', opts=["https://example.com", "Visit us", "example", "Nothing"], ans=1,
     probe="$('a').textContent", why="href is where the link goes; the text between the tags is what people see and click."),
dict(lvl=1, topic="Whitespace", q="How does the browser display this paragraph?", code='<p>Hello      world</p>', opts=["Hello      world", "Hello world", "Helloworld", "Hello\nworld"], ans=1,
     probe="$('p').innerText", why="HTML collapses runs of spaces and line breaks into a single space. Use CSS white-space or <pre> to keep them."),
dict(lvl=1, topic="Elements", q="Which of these is a void element (no closing tag)?", code='<img src="logo.png" alt="Logo">', opts=["div", "img", "span", "p"], ans=1,
     probe="['div','img','span','p'].find(t=>!document.createElement(t).outerHTML.includes('</'))", why="Void elements like <img>, <br>, <input> and <meta> can't have content, so they never get a closing tag."),
dict(lvl=1, topic="Forms", q="What does the user see in the empty box before typing?", code='<input type="text" placeholder="Your name">', opts=["Nothing", "Your name (greyed out)", "text", "placeholder"], ans=1,
     probe="($('input').value==='' && $('input').placeholder==='Your name') ? 'Your name (greyed out)' : 'x'", why="placeholder shows a hint that disappears when typing starts. It isn't a label, so still add a <label>."),
dict(lvl=2, topic="Tables", q="How many cells are in the second row?", code='<table>\n  <tr><td>A</td><td>B</td><td>C</td></tr>\n  <tr><td colspan="2">D</td><td>E</td></tr>\n</table>', opts=["1", "2", "3", "4"], ans=1,
     probe="String($$('tr')[1].cells.length)", why="colspan=\"2\" makes one cell stretch across two columns, so the row has 2 cells filling 3 columns."),
dict(lvl=2, topic="Forms", q="What value is sent for this checkbox when it's ticked?", code='<input type="checkbox" name="news">', opts=["true", "on", "1", "news"], ans=1,
     probe="$('input').value", why="A checkbox without a value attribute sends \"on\". Add value=\"yes\" to send something specific."),
dict(lvl=2, topic="Forms", q="Which option is selected when the page loads?", code='<select>\n  <option>Red</option>\n  <option selected>Green</option>\n  <option>Blue</option>\n</select>', opts=["Red", "Green", "Blue", "None"], ans=1,
     probe="$('select').value", why="The selected attribute picks the starting option; otherwise the first one is chosen."),
dict(lvl=2, topic="Selectors", q="How many elements does document.querySelectorAll('.tag') find?", code='<span class="tag big">a</span>\n<span class="big">b</span>\n<span class="tag">c</span>\n<span id="tag">d</span>', opts=["1", "2", "3", "4"], ans=1,
     probe="String(document.querySelectorAll('.tag').length)", why="class can hold several space-separated names. .tag matches the first and third; id=\"tag\" is not a class."),
dict(lvl=2, topic="Forms", q="What happens when the button is clicked?", code='<form>\n  <input name="q">\n  <button>Go</button>\n</form>', opts=["Nothing", "Submits the form", "Resets the form", "Opens a menu"], ans=1,
     probe="$('button').type==='submit' ? 'Submits the form' : 'x'", why="A <button> inside a form defaults to type=\"submit\". Use type=\"button\" for buttons that only run JavaScript."),
dict(lvl=2, topic="Accessibility", q="What do screen readers announce for this image?", code='<img src="cat.jpg" alt="A sleeping cat" title="Cute">', opts=["cat.jpg", "A sleeping cat", "Cute", "image"], ans=1,
     probe="$('img').alt", why="alt is the text alternative. It's read aloud and shown if the image fails to load. title is only a tooltip."),
dict(lvl=2, topic="Forms", q="Which input type shows a date picker?", code='<label>Birthday <input type="?"></label>', opts=["text", "date", "calendar", "datetime"], ans=1,
     probe="['calendar','datetime','date'].find(t=>{const i=document.createElement('input');i.type=t;return i.type===t})", why="type=\"date\" gives a native date picker. Unknown types like \"calendar\" fall back to a plain text box."),
dict(lvl=3, topic="Entities", q="What does the browser show?", code='<p>5 &lt; 6 &amp;&amp; 7 &gt; 3</p>', opts=["5 &lt; 6 &amp;&amp; 7 &gt; 3", "5 < 6 && 7 > 3", "5 6 7 3", "An error"], ans=1,
     probe="$('p').innerText", why="&lt; &gt; and &amp; are character references for <, > and &, so they don't get mistaken for markup."),
dict(lvl=3, topic="Parsing", q="How many <li> elements end up in the page?", code='<ul>\n  <li>One\n  <li>Two\n  <li>Three\n</ul>', opts=["1", "3", "0 (it's invalid)", "2"], ans=1,
     probe="String($$('li').length)", why="</li> is optional: a new <li> automatically closes the previous one. Writing the end tags is still clearer."),
dict(lvl=3, topic="Parsing", q="How many <p> elements does the parser create?", code='<p>Intro<div>Box</div></p>', opts=["1", "2", "0", "3"], ans=1,
     probe="String(document.body.querySelectorAll('p').length)", why="A <p> can't contain a <div>, so <div> closes the paragraph. The stray </p> then creates a second, empty <p>."),
]

BUGS = [
dict(lvl=1, title="Bold leaks out", goal="Only \"Important\" should be bold.", lines=["<p><b>Important</p>", "<p>Normal text</p>"], bug=0, fix="<p><b>Important</b></p>",
     why="An unclosed <b> gets reopened by the parser in the next paragraph. Close tags in the reverse order you opened them.", probe="getComputedStyle($$('p')[1]).fontWeight!=='700'"),
dict(lvl=1, title="Typo in attribute", goal="The link should go to example.com.", lines=['<a herf="https://example.com">Docs</a>'], bug=0, fix='<a href="https://example.com">Docs</a>',
     why="Misspelled attributes are silently ignored, so the link has no destination.", probe="$('a').getAttribute('href')==='https://example.com'"),
dict(lvl=1, title="Mismatched list", goal="The paragraph should come after the list, not inside it.", lines=["<ol>", "  <li>One</li>", "  <li>Two</li>", "</ul>", "<p>After the list</p>"],
     bug=3, fix="</ol>", why="</ul> doesn't close an <ol>, so the list stays open and swallows the paragraph.", probe="$('p').parentElement.tagName==='BODY'"),
dict(lvl=1, title="Label not linked", goal="Clicking the label should focus the input.", lines=['<label for="email">Email</label>', '<input id="mail" type="email">'],
     bug=1, fix='<input id="email" type="email">', why="for must match the input's id exactly. Linked labels are also what screen readers announce.", probe="$('label').control !== null"),
dict(lvl=2, title="Number range", goal="The browser should reject an age of 150.", lines=['<label>Age <input type="text" min="0" max="120"></label>'],
     bug=0, fix='<label>Age <input type="number" min="0" max="120"></label>', why="min and max only apply to numeric and date inputs. type=\"number\" also brings a numeric keypad on phones.",
     probe="(()=>{const i=$('input');i.value='150';return i.validity.rangeOverflow})()"),
dict(lvl=2, title="Empty submit", goal="The form shouldn't submit without an email.", lines=["<form>", '  <input name="email" type="email">', "  <button>Send</button>", "</form>"],
     bug=1, fix='  <input name="email" type="email" required>', why="required makes the browser block submission until the field is filled in.", probe="!$('form').checkValidity()"),
dict(lvl=2, title="Nested links", goal="There should be one link reading \"Read more\".", lines=['<a href="/post">Read <a href="/post">more</a></a>'],
     bug=0, fix='<a href="/post">Read more</a>', why="Links can't contain links. The parser closes the first one, leaving two separate links.", probe="$$('a').length===1"),
dict(lvl=3, title="Table title", goal="\"Prices\" should be part of the table.", lines=["<table>", "  <div>Prices</div>", "  <tr><td>Mango</td><td>2</td></tr>", "</table>"],
     bug=1, fix="  <caption>Prices</caption>", why="A <div> isn't allowed directly in a table, so the parser moves it in front of the table (\"foster parenting\"). <caption> is the right element.",
     probe="!!document.querySelector('table caption')"),
dict(lvl=3, title="Wrong button type", goal="The button should submit the search.", lines=['<form>', '  <input name="q" value="hi">', '  <button type="reset">Search</button>', '</form>'],
     bug=2, fix='  <button type="submit">Search</button>', why="type=\"reset\" clears the form instead of sending it.", probe="$('button').type==='submit'"),
]

BLANKS = [
dict(lvl=1, prompt="Make it the main heading.", code="<____>Big title</h1>", accept=["h1"], why="Opening and closing tags must match. h1 is the main heading.", probe="!!$('h1') && $('h1').textContent==='Big title'"),
dict(lvl=1, prompt="Set where the link goes.", code='<a ____="https://example.com">Go</a>', accept=["href"], why="href (hypertext reference) holds the link destination.", probe="$('a').getAttribute('href')==='https://example.com'"),
dict(lvl=1, prompt="Describe the image.", code='<img src="cat.png" ____="A cat">', accept=["alt"], why="alt text is required for accessibility and shown if the image fails.", probe="$('img').alt==='A cat'"),
dict(lvl=1, prompt="Open the bulleted list.", code="<____>\n  <li>One</li>\n  <li>Two</li>\n</ul>", accept=["ul"], why="<ul> is an unordered (bulleted) list; <ol> is numbered.", probe="$$('ul > li').length===2"),
dict(lvl=2, prompt="Ask for an email address.", code='<input type="____" placeholder="you@mail.com">', accept=["email"], why="type=\"email\" validates the format and shows an email keyboard on phones.", probe="$('input').type==='email'"),
dict(lvl=2, prompt="Link the label to the input.", code='<label ____="name">Name</label>\n<input id="name">', accept=["for"], why="for=\"id\" connects a label to its input.", probe="$('label').control && $('label').control.id==='name'"),
dict(lvl=2, prompt="Open in a new tab.", code='<a href="https://example.com" target="____">Opens in new tab</a>', accept=["_blank"], why="target=\"_blank\" opens a new tab. Modern browsers add rel=\"noopener\" automatically.", probe="$('a').target==='_blank'"),
dict(lvl=2, prompt="Make it send the form.", code='<form>\n  <button type="____">Send</button>\n</form>', accept=["submit"], why="submit sends the form; button does nothing on its own; reset clears it.", probe="$('button').getAttribute('type')==='submit'"),
dict(lvl=3, prompt="Group the site navigation.", code='<____>\n  <a href="/">Home</a>\n  <a href="/about">About</a>\n</nav>', accept=["nav"], why="<nav> marks a block of navigation links for assistive technology.", probe="$$('nav a').length===2"),
dict(lvl=3, prompt="Tick the box by default.", code='<input type="checkbox" ____> Remember me', accept=["checked"], why="Boolean attributes like checked, disabled and required are on just by being present.", probe="$('input').checked===true"),
dict(lvl=3, prompt="Show play and pause buttons.", code='<video src="clip.mp4" ____></video>', accept=["controls"], why="controls shows the browser's built-in media controls.", probe="$('video').controls===true"),
dict(lvl=3, prompt="Set the character encoding.", code='<____ charset="utf-8">', accept=["meta"], why="<meta charset=\"utf-8\"> belongs in <head> so every character displays correctly.", probe="!!document.querySelector('meta[charset]')"),
]

ORDER = [
dict(lvl=1, title="A simple list", goal="Make a list with Step 1 then Step 2", lines=["<ul>", "  <li>Step 1</li>", "  <li>Step 2</li>", "</ul>"], probe="$$('ul > li').map(l=>l.textContent).join()==='Step 1,Step 2'"),
dict(lvl=1, title="Page skeleton", goal="Build a minimal page that shows the heading Hi", lines=["<!DOCTYPE html>", "<html>", "<body>", "  <h1>Hi</h1>", "</body>", "</html>"], probe="$('h1').textContent==='Hi'"),
dict(lvl=2, title="A tiny form", goal="Form with the label first, then the input, then the button", lines=["<form>", '  <label for="e">Email</label>', '  <input id="e" type="email">', "  <button>Join</button>", "</form>"], probe="$('label').control && $('form button') !== null"),
dict(lvl=2, title="Table with header", goal="Header row (Fruit, Price) first, then the Mango row", lines=["<table>", "  <tr>", "    <th>Fruit</th>", "    <th>Price</th>", "  </tr>", "  <tr>", "    <td>Mango</td>", "    <td>2</td>", "  </tr>", "</table>"], probe="$$('th').length===2 && $$('td').length===2"),
dict(lvl=3, title="Semantic page", goal="Header, then main content, then footer", lines=["<header>", "  <h1>TropCode</h1>", "</header>", "<main>", "  <p>Welcome!</p>", "</main>", "<footer>", "  <p>Made with care</p>", "</footer>"], probe="!!$('header h1') && !!$('main p') && !!$('footer p')"),
]

# Statements with truth value. Optional probe double-checks the claim in a browser.
LIGHTNING = [
dict(q="<br> needs a closing </br> tag", t=False, why="<br> is a void element: it never has content or a closing tag."),
dict(q="Images should have an alt attribute", t=True, why="alt describes the image for screen readers and when it fails to load. Use alt=\"\" for decorative images."),
dict(q="<b> and <strong> look the same by default", t=True, html="<b>x</b><strong>y</strong>", probe="getComputedStyle($('b')).fontWeight===getComputedStyle($('strong')).fontWeight", why="Both are bold by default, but <strong> also means 'important'."),
dict(q="An id should be unique on the page", t=True, why="ids identify one element; getElementById returns only the first match."),
dict(q="<div> is an inline element by default", t=False, html="<div>x</div>", probe="getComputedStyle($('div')).display!=='block'", why="<div> is a block element: it starts on a new line and fills the width."),
dict(q="<span> is an inline element by default", t=True, html="<span>x</span>", probe="getComputedStyle($('span')).display==='inline'", why="<span> flows inside text like a word."),
dict(q="<ol> shows numbers by default", t=True, html="<ol><li>a</li></ol>", probe="getComputedStyle($('ol')).listStyleType==='decimal'", why="Ordered lists use decimal numbers unless CSS changes list-style-type."),
dict(q="Content inside <head> is shown on the page", t=False, why="<head> holds metadata like <title>, <meta> and stylesheets, not visible content."),
dict(q="input.value is a string even for type=\"number\"", t=True, html='<input type="number" value="5">', probe="typeof $('input').value==='string'", why="value is always a string. Use valueAsNumber or Number() to get a number."),
dict(q="HTML tag names are case-sensitive", t=False, html="<DIV>x</DIV>", probe="!$('div')", why="<DIV> and <div> are the same element. Lowercase is the convention."),
dict(q="A <button> in a <form> submits it by default", t=True, html="<form><button>b</button></form>", probe="$('button').type==='submit'", why="The default button type is submit. Add type=\"button\" for other buttons."),
dict(q="<section> and <article> are semantic elements", t=True, why="They describe the meaning of content, which helps accessibility and search engines."),
dict(q="Comments are written <!-- like this -->", t=True, why="HTML comments start with <!-- and end with -->."),
dict(q="A <p> can contain a <div>", t=False, html="<p><div>x</div></p>", probe="!!$('p div')", why="Paragraphs can only contain inline (phrasing) content. A <div> closes the paragraph."),
dict(q="<textarea> is a void element", t=False, why="<textarea> has content (its default text) and needs </textarea>."),
dict(q="The lang attribute belongs on the <html> element", t=True, why="<html lang=\"en\"> tells screen readers and translators the page language."),
dict(q="&nbsp; is a non-breaking space", t=True, html="<p>a&nbsp;b</p>", probe="$('p').textContent.charCodeAt(1)===160", why="It's a space that doesn't let the line wrap there."),
dict(q="A <label> can wrap its <input>", t=True, html="<label>Name <input></label>", probe="!!$('label').control", why="Wrapping links them without needing for and id."),
dict(q="Table rows are made with <row>", t=False, why="Rows are <tr> (table row); cells are <td>, header cells <th>."),
dict(q="The <title> text appears in the browser tab", t=True, why="<title> in <head> sets the tab and bookmark name."),
]

TERMS = [
("Element", "A piece of the page made of tags and content"), ("Attribute", "Extra info on a tag, like href or alt"),
("Void element", "An element with no closing tag, like <img>"), ("DOCTYPE", "First line that tells the browser to use modern HTML"),
("Semantic HTML", "Tags that describe meaning: <nav>, <article>"), ("alt text", "Text alternative for an image"),
("Block element", "Starts on a new line and fills the width"), ("Inline element", "Flows within a line of text"),
("Form", "A group of inputs that can be submitted"), ("Entity", "A code like &amp; for a special character"),
("DOM", "The tree the browser builds from your HTML"), ("Hyperlink", "An <a> element that links to another page"),
("<head>", "Holds metadata, title and stylesheet links"), ("Accessibility", "Making pages usable for everyone"),
]

LESSONS = [
dict(title="What HTML is", body=[
 "HTML (HyperText Markup Language) describes the structure of a web page. It's made of elements written as tags: <p>Hello</p> is a paragraph.",
 "Every page has the same skeleton: a DOCTYPE, an <html> element containing <head> (metadata, title, styles) and <body> (everything visible).",
 "HTML is about meaning, not looks. CSS handles the look; JavaScript handles behaviour."],
 code='<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My page</title>\n</head>\n<body>\n  <h1>Hello!</h1>\n  <p>My first page.</p>\n</body>\n</html>',
 points=["Start with <!DOCTYPE html>", "<head> = metadata, <body> = content", "Close tags in reverse order", "Use lowercase tag names"]),
dict(title="Text, headings and lists", body=[
 "Use <h1> to <h6> for headings in order of importance (one <h1> per page is a good rule), <p> for paragraphs, <strong> and <em> for importance and emphasis.",
 "Lists come in two flavours: <ul> for bullets and <ol> for numbered steps, both containing <li> items. Browsers collapse extra spaces, so use separate elements rather than spacing tricks."],
 code='<h2>Shopping list</h2>\n<ul>\n  <li>Mango</li>\n  <li><strong>Lots</strong> of kiwi</li>\n</ul>\n<ol>\n  <li>Wash</li>\n  <li>Slice</li>\n</ol>',
 points=["Headings form an outline", "<ul> bullets, <ol> numbers", "Whitespace collapses", "<strong> = important, <em> = emphasis"]),
dict(title="Links and images", body=[
 "<a href=\"...\"> creates a link. Use full URLs for other sites and relative paths (about.html) for your own pages. target=\"_blank\" opens a new tab.",
 "<img src=\"...\" alt=\"...\"> embeds an image. alt is essential: it's read by screen readers and shown when the image can't load. Set width and height to avoid layout jumps."],
 code='<a href="https://developer.mozilla.org">MDN docs</a>\n<a href="about.html">About us</a>\n<img src="mango.jpg" alt="A ripe mango" width="300" height="200">',
 points=["href = destination", "Relative vs absolute URLs", "Always write alt text", "<img> has no closing tag"]),
dict(title="Forms", body=[
 "Forms collect input. Each <input> has a type (text, email, number, date, checkbox, password) and a name used when the form is sent.",
 "Connect every input to a <label> with for/id or by wrapping it. Built-in validation (required, min, max, pattern) catches mistakes before any JavaScript runs.",
 "A <button> inside a form submits it by default."],
 code='<form action="/signup" method="post">\n  <label for="email">Email</label>\n  <input id="email" name="email" type="email" required>\n  <label><input type="checkbox" name="news"> Send me news</label>\n  <button type="submit">Sign up</button>\n</form>',
 points=["Pick the right input type", "Every input needs a label", "required, min, max validate for free", "type=\"button\" for non-submit buttons"]),
dict(title="Tables", body=[
 "Tables are for tabular data, not page layout. <table> holds rows (<tr>), which hold header cells (<th>) or data cells (<td>).",
 "Add a <caption> for a title, group rows with <thead> and <tbody>, and span cells with colspan or rowspan."],
 code='<table>\n  <caption>Fruit prices</caption>\n  <thead>\n    <tr><th>Fruit</th><th>Price</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Mango</td><td>2</td></tr>\n    <tr><td>Kiwi</td><td>1</td></tr>\n  </tbody>\n</table>',
 points=["Only for data, not layout", "<th> for headers", "<caption> titles the table", "colspan merges columns"]),
dict(title="Semantic structure and accessibility", body=[
 "Semantic elements say what a part of the page is: <header>, <nav>, <main>, <article>, <section>, <aside>, <footer>. Screen readers use them to let people jump around.",
 "Good accessibility habits: one <h1>, headings in order, alt text on images, labels on inputs, real <button> elements for actions, and the lang attribute on <html>."],
 code='<header>\n  <nav><a href="/">Home</a> <a href="/learn">Learn</a></nav>\n</header>\n<main>\n  <article>\n    <h1>Why mangoes rule</h1>\n    <p>...</p>\n  </article>\n</main>\n<footer>&copy; 2026</footer>',
 points=["Prefer semantic tags over <div>", "Use <button> for actions, <a> for navigation", "Set <html lang>", "Test with only the keyboard"]),
]

# Web labs: user writes HTML. Checks are interpreted by site/js/checker.js.
LABS = [
dict(lvl=1, title="Your first page", desc="Write a main heading (h1) and a paragraph (p) underneath it.", starter="<!-- write your HTML here -->\n",
     solution="<h1>Hello, TropCode</h1>\n<p>This is my first page.</p>", checks=[{"label": "Has an <h1>", "sel": "h1", "min": 1}, {"label": "Has a <p>", "sel": "p", "min": 1}, {"label": "The heading has text", "sel": "h1", "text": True}]),
dict(lvl=1, title="Link up", desc="Add a link to https://www.python.org that opens in a new tab.", starter="",
     solution='<a href="https://www.python.org" target="_blank">Python</a>', checks=[{"label": "Link points to https://www.python.org", "sel": "a[href='https://www.python.org']", "min": 1}, {"label": "Opens in a new tab", "sel": "a[href='https://www.python.org']", "attr": "target", "eq": "_blank"}, {"label": "Link has visible text", "sel": "a", "text": True}]),
dict(lvl=1, title="Shopping list", desc="Make a bulleted list with at least three items.", starter="",
     solution="<ul>\n  <li>Mango</li>\n  <li>Kiwi</li>\n  <li>Papaya</li>\n</ul>", checks=[{"label": "Uses <ul>", "sel": "ul", "min": 1}, {"label": "At least 3 <li> in the list", "sel": "ul > li", "min": 3}]),
dict(lvl=2, title="Accessible image", desc='Add an image (any src, e.g. "mango.jpg") with a meaningful alt text.', starter="",
     solution='<img src="mango.jpg" alt="A ripe mango on a table">', checks=[{"label": "Has an <img> with a src", "sel": "img[src]:not([src=''])", "min": 1}, {"label": "alt text is filled in", "sel": "img[alt]:not([alt=''])", "min": 1}]),
dict(lvl=2, title="Sign-up form", desc="Build a form with a labelled, required email input and a submit button.", starter="<form>\n\n</form>\n",
     solution='<form>\n  <label for="email">Email</label>\n  <input id="email" type="email" required>\n  <button type="submit">Sign up</button>\n</form>',
     checks=[{"label": "Has a <form>", "sel": "form", "min": 1}, {"label": "Email input inside the form", "sel": "form input[type=email]", "min": 1}, {"label": "Email input is required", "sel": "input[type=email][required]", "min": 1}, {"label": "Email input has a label", "sel": "input[type=email]", "labelled": True}, {"label": "Has a submit button", "sel": "form button:not([type=button]):not([type=reset]), form input[type=submit]", "min": 1}]),
dict(lvl=3, title="Data table", desc="Make a table with a header row of at least two <th> cells and at least two data rows.", starter="",
     solution="<table>\n  <tr><th>Fruit</th><th>Price</th></tr>\n  <tr><td>Mango</td><td>2</td></tr>\n  <tr><td>Kiwi</td><td>1</td></tr>\n</table>",
     checks=[{"label": "Has a <table>", "sel": "table", "min": 1}, {"label": "At least 2 header cells", "sel": "table th", "min": 2}, {"label": "At least 3 rows in total", "sel": "table tr", "min": 3}, {"label": "Data cells present", "sel": "table td", "min": 2}]),
dict(lvl=3, title="Semantic layout", desc="Lay out a page with <header>, <nav> inside the header, <main> and <footer>.", starter="",
     solution='<header>\n  <nav><a href="/">Home</a></nav>\n</header>\n<main>\n  <h1>Welcome</h1>\n</main>\n<footer>Bye</footer>',
     checks=[{"label": "<header>", "sel": "header", "min": 1}, {"label": "<nav> inside <header>", "sel": "header nav", "min": 1}, {"label": "<main>", "sel": "main", "min": 1}, {"label": "<footer>", "sel": "footer", "min": 1}]),
]

DATA = dict(oracle=ORACLE, bugs=BUGS, blanks=BLANKS, order=ORDER, lightning=LIGHTNING, terms=TERMS, lessons=LESSONS, labs=LABS)
