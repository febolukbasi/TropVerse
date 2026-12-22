/* Exercises for HTML path units 1 and 2. Check with: node dev/tropcode/tools/verify_web_practice.mjs html */
(function () {
const { wo: o, wk: k, wb: b, ws: s } = TropPractice, add = (l, t, list) => TropPractice.web("html", l, t, "", list);

add("u1l1", "Elements", [
o(1, "<p>Tea</p>\n<p>Cake</p>", "How many paragraphs are there?", ["2", "1", "4", "0"], "Each <p>…</p> pair is one paragraph. The four tags make two elements, not four.", "n('p')"),
o(2, "<p>Big\n<p>Small</p>", "How many paragraphs does the browser make?", ["2", "1", "3", "0"], "A new <p> ends the one before it, so the browser makes two even though one closing tag is missing.", "n('p')"),
o(3, "<p>a < b</p>", "What text does the paragraph show?", ["a < b", "a", "b", "Nothing"], "A < followed by a space isn't a tag, so it shows as text. Writing &lt; is still safer.", "txt('p')"),
k(1, "Make a paragraph.", "<____>Hello</p>", "p", "The opening tag must match the closing </p>.", "n('p')===1 && txt('p')==='Hello'"),
k(2, "Close the paragraph so the second line stays separate.", "<p>One<____>\n<span>Two</span>", "/p", "A closing tag has a slash: </p>. Without it the span would be inside the paragraph.", "!$('p span') && !!$('span')"),
b(1, "Stray words", "Both sentences should be paragraphs.", ["<p>First.</p>", "Second.</p>"], 1, "<p>Second.</p>", "The second line has a closing tag but no opening <p>.", "$$('p').map(p=>p.textContent).join('|')==='First.|Second.'"),
b(3, "Wrong slash", "Make two paragraphs.", ["<p>Sun<\\p>", "<p>Moon</p>"], 0, "<p>Sun</p>", "Closing tags use a forward slash /. A backslash isn't read as a closing tag.", "txt('p')==='Sun'"),
s(2, "Two lines", "Show One, then Two.", ["<p>", "  One", "</p>", "<p>Two</p>"], "The opening tag, the text, then the closing tag; the second paragraph comes after."),
]);
add("u1l2", "Headings", [
o(1, "<h1>A</h1>\n<h2>B</h2>\n<h2>C</h2>", "How many second-level headings?", ["2", "1", "3", "0"], "Only the two <h2> elements are second level. The <h1> is the page title.", "n('h2')"),
o(2, "<h3>Soup</h3>\n<h1>Menu</h1>", "Which heading looks bigger by default?", ["Menu", "Soup", "They match", "Neither shows"], "h1 is bigger than h3 wherever it appears on the page.", "parseFloat(css('h1','font-size'))>parseFloat(css('h3','font-size'))?'Menu':'Soup'"),
o(3, "<h7>Deep</h7>", "What size is this text?", ["The same as normal text", "Smaller than h6", "The same as h1", "It is hidden"], "There is no h7. An unknown tag is shown as plain text.", "css('h7','font-size')===css('body','font-size')?'The same as normal text':'x'"),
k(1, "Make the main page title.", "<____>My blog</h1>", "h1", "h1 is the top-level heading.", "txt('h1')==='My blog'"),
k(2, "Add a section heading one level below the title.", "<h1>Pets</h1>\n<____>Cats</h2>", "h2", "h2 sits one level under h1.", "txt('h2')==='Cats'"),
b(1, "Mismatched tags", "“News” is the title and the sentence is normal text.", ["<h1>News</h2x>", "<p>All quiet.</p>"], 0, "<h1>News</h1>", "The closing tag must match the opening one, or the heading swallows what follows.", "txt('h1')==='News'"),
b(2, "Wrong level", "Sports should be a section under the page title.", ["<h1>Daily</h1>", "<h1>Sports</h1>"], 1, "<h2>Sports</h2>", "A page has one h1. Sections below it use h2.", "n('h1')===1 && txt('h2')==='Sports'"),
s(2, "Outline", "A title, then a section with its text.", ["<h1>Trips</h1>", "<h2>Norway</h2>", "<p>Fjords.</p>"], "Read top to bottom: page title, section title, then the section's text."),
]);
add("u1l3", "Lines and breaks", [
o(1, "<p>one\ntwo</p>", "How does it show?", ["one two", "one, then two below", "onetwo", "one    two"], "A new line in the code counts as a single space.", "$('p').innerText"),
o(2, "<p>A<br>B<br>C</p>", "How many lines of text show?", ["3", "1", "2", "6"], "Two <br> breaks split the text into three lines.", "$('p').innerText.split('\\n').length"),
o(3, "<p>Hi</p>\n<hr>\n<p>Bye</p>", "What appears between the words?", ["A horizontal line", "A blank word", "The letters hr", "Nothing at all"], "<hr> draws a thematic break, a line between topics.", "box('hr').width>100?'A horizontal line':'Nothing at all'"),
k(1, "Put Road on a second line.", "<p>12<____>Road</p>", ["br", "br/", "br /"], "<br> breaks the line inside a paragraph.", "$('p').innerText==='12\\nRoad'"),
k(2, "Draw a line between the two topics.", "<p>Cats</p>\n<____>\n<p>Dogs</p>", ["hr", "hr/", "hr /"], "<hr> is a void element that marks a change of topic.", "n('hr')===1"),
b(1, "One long line", "The poem should be on two lines.", ["<p>Roses are red,", "<lb>", "violets are blue.</p>"], 1, "<br>", "The line break tag is <br>. There's no <lb>.", "$('p').innerText.includes('\\n')"),
b(3, "Break, not wrap", "There should be one paragraph with two lines.", ["<p>Line one<hr>", "Line two</p>"], 0, "<p>Line one<br>", "<hr> can't sit inside a paragraph, so it ends it. <br> only breaks the line.", "n('p')===1 && $('p').innerText.includes('\\n')"),
s(2, "Address", "Show the address on two lines.", ["<p>", "  5 Hill Street<br>", "  Leeds", "</p>"], "The break comes after the first line, and both lines stay inside the paragraph."),
]);
add("u1l4", "Emphasis", [
o(1, "<p><strong>Stop</strong> here</p>", "How does Stop look?", ["Bold", "Italic", "Underlined", "Larger"], "<strong> marks importance, shown in bold.", "+css('strong','font-weight')>=600?'Bold':'x'"),
o(2, "<p><em>Now</em></p>", "How does Now look?", ["Italic", "Bold", "Underlined", "Struck through"], "<em> marks stress, shown in italics.", "css('em','font-style')==='italic'?'Italic':'x'"),
o(3, "<p><strong><em>Run</em></strong></p>", "How does Run look?", ["Bold and italic", "Only bold", "Only italic", "Plain"], "Styles from both tags apply when they're nested.", "+css('em','font-weight')>=600&&css('em','font-style')==='italic'?'Bold and italic':'x'"),
k(1, "Mark the word as important.", "<p><____>Hot!</strong></p>", "strong", "Opening and closing tags must match: <strong>.", "!!$('p strong')"),
k(2, "Stress the word “my”.", "<p>That is <em>my</____> hat.</p>\n<p>Yes.</p>", "em", "Without </em> the italics would carry on.", "txt('em')==='my' && n('em')===1"),
b(1, "Italic leak", "Only “very” should be stressed.", ["<p>A <em>very<em> big fish</p>"], 0, "<p>A <em>very</em> big fish</p>", "The second tag needed a slash to close the stress.", "txt('em')==='very'"),
b(2, "Stress or importance", "“one” is important, “two” is only stressed.", ["<p><strong>one</strong>", "<strong>two</strong></p>"], 1, "<em>two</em></p>", "strong marks importance; stress is marked with em.", "txt('em')==='two' && n('strong')===1"),
s(2, "Warning", "A paragraph starting with an important word.", ["<p>", "  <strong>Careful:</strong>", "  wet floor.", "</p>"], "The important word comes first, inside the paragraph."),
]);
add("u1l5", "Bulleted lists", [
o(1, "<ul>\n  <li>A</li>\n  <li>B</li>\n</ul>", "How many list items?", ["2", "1", "3", "4"], "Each <li> is one item; <ul> is only the container.", "n('li')"),
o(2, "<ul>\n  <li>A\n  <li>B\n</ul>", "How many items does the browser make?", ["2", "1", "0", "3"], "A new <li> closes the previous one, so two items are made. Closing them is still clearer.", "n('ul > li')"),
o(3, "<ul>\n  <li>A</li>\n</ul>", "What appears before A?", ["A round bullet", "The number 1", "A dash", "Nothing"], "Unordered lists use round bullets by default.", "css('li','list-style-type')==='disc'?'A round bullet':'x'"),
k(1, "Make the list unordered.", "<____>\n  <li>Egg</li>\n</ul>", "ul", "ul means unordered list.", "!!$('ul > li')"),
k(2, "Add the item tag.", "<ul>\n  <____>Jam</li>\n</ul>", "li", "Each entry is a list item, <li>.", "!!$('ul > li')"),
b(1, "Loose item", "Both foods should be in the list.", ["<ul>", "  <li>Rice</li>", "  <p>Beans</p>", "</ul>"], 2, "  <li>Beans</li>", "Only <li> belongs directly inside <ul>.", "n('ul > li')===2 && !$('ul > p')"),
b(2, "Closed too soon", "All three items belong to one list.", ["<ul>", "  <li>Sun</li></ul>", "  <li>Hat</li>", "  <li>Map</li>", "</ul>"], 1, "  <li>Sun</li>", "The stray </ul> ended the list after one item.", "n('ul > li')===3"),
s(2, "Shopping", "A list with Milk then Bread.", ["<ul>", "  <li>Milk</li>", "  <li>Bread</li>", "</ul>", "<p>Done</p>"], "Items go between the list tags, and the paragraph follows the list."),
]);
add("u1l6", "Numbered lists", [
o(1, "<ol>\n  <li>Mix</li>\n  <li>Bake</li>\n</ol>", "What marks the items?", ["Numbers", "Bullets", "Letters", "Nothing"], "<ol> is an ordered list, so it numbers the items.", "css('li','list-style-type')==='decimal'?'Numbers':'x'"),
o(2, "<ol>\n  <li>A\n    <ul><li>x</li></ul>\n  </li>\n  <li>B</li>\n</ol>", "How many numbered steps?", ["2", "3", "1", "4"], "The inner x is a bullet inside step one, not a numbered step.", "n('ol > li')"),
o(3, '<ol start="5">\n  <li>A</li>\n</ol>', "Which number does A get?", ["5", "1", "0", "6"], "start sets the first number of an ordered list.", "$('ol').start"),
k(1, "Number the steps.", "<____>\n  <li>Wash</li>\n</ol>", "ol", "ol means ordered list.", "!!$('ol > li')"),
k(2, "Count downwards.", "<ol ____>\n  <li>Three</li>\n  <li>Two</li>\n</ol>", "reversed", "The reversed attribute numbers from high to low.", "$('ol').reversed"),
b(2, "Nest it", "The bullet list belongs inside step one.", ["<ol>", "  <li>Pack</li>", "    <ul><li>socks</li></ul></li>", "  <li>Go</li>", "</ol>"], 1, "  <li>Pack", "Leave step one open until after the inner list.", "!!$('ol > li > ul')"),
b(1, "Wrong list", "The steps must be numbered.", ["<ul>", "  <li>Boil</li>", "  <li>Pour</li>", "</ol>"], 0, "<ol>", "The list opened as <ul> (bullets). An ordered list is <ol>.", "n('ol > li')===2"),
s(3, "Recipe", "Two steps, the first with one ingredient under it.", ["<ol>", "  <li>Gather<ul>", "    <li>eggs</li></ul></li>", "  <li>Whisk</li>", "</ol>", "<p>x</p>"], "The inner list opens inside step one and closes before step two starts."),
]);
add("u1l7", "Links", [
o(1, '<a href="/map">See the map</a>', "What do people see?", ["See the map", "/map", "href", "a"], "The text between the tags is shown; href is where it goes.", "txt('a')"),
o(2, '<a href="/map">Map</a>', "Where does the link go?", ["/map", "Map", "href", "Nowhere"], "href holds the destination.", "$('a').getAttribute('href')"),
o(3, "<a>Contact</a>", "Is this a working link?", ["No, it has no href", "Yes, to /contact", "Yes, to this page", "No, a is not a tag"], "Without href an <a> is just text: not clickable and not reachable by keyboard.", "$('a').hasAttribute('href')?'Yes, to this page':'No, it has no href'"),
k(1, "Point the link at the shop.", '<a ____="/shop">Shop</a>', "href", "href stands for hypertext reference, the address.", "$('a').getAttribute('href')==='/shop'"),
k(2, "Write the link tag.", '<____ href="/help">Help</a>', "a", "<a> (anchor) makes links.", "!!$('a[href=\"/help\"]')"),
b(1, "Full address", "Link to the website example.org.", ['<a href="example.org">Example</a>'], 0, '<a href="https://example.org">Example</a>', "Without https:// the browser looks for a file called example.org next to your page.", "$('a').getAttribute('href')==='https://example.org'"),
b(2, "Everything clickable", "Only “rules” should be a link.", ['<p>Read the <a href="/rules">rules<a> first.</p>'], 0, '<p>Read the <a href="/rules">rules</a> first.</p>', "The link was never closed properly.", "txt('a')==='rules' && n('a')===1"),
s(2, "A sentence with a link", "Visit our garden today, with “garden” linked.", ["<p>Visit our", '  <a href="/g">garden</a>', "  today.", "</p>", "<p>x</p>"], "The link wraps just one word, in the middle of the sentence."),
]);
add("u1l8", "Images", [
o(1, '<img src="x.png" alt="A red kite">', "The file is missing. What shows?", ["A red kite", "x.png", "img", "src"], "alt text appears when the picture can't load, and is read aloud.", "$('img').alt"),
o(2, '<img src="a.png" alt="A">\n<p>Hi</p>', "Does <img> need a closing tag?", ["No", "Yes, </img>", "Yes, </src>", "Only on phones"], "img is a void element: it has no content.", "document.createElement('img').outerHTML.includes('</')?'x':'No'"),
o(3, '<img scr="dog.png" alt="Dog">', "What is the picture's source?", ["It has none", "dog.png", "Dog", "scr"], "scr is a typo for src, so no file is asked for.", "$('img').getAttribute('src')===null?'It has none':'x'"),
k(1, "Choose the picture file.", '<img ____="cat.png" alt="Cat">', "src", "src is short for source.", "$('img').getAttribute('src')==='cat.png'"),
k(2, "Describe the picture.", '<img src="m.png" ____="A snowy mountain">', "alt", "alt is the text alternative.", "$('img').alt==='A snowy mountain'"),
b(1, "No description", "Screen readers should hear “A lighthouse”.", ['<img src="l.png" title="A lighthouse">'], 0, '<img src="l.png" alt="A lighthouse">', "title is only a tooltip. alt is the description.", "$('img').alt==='A lighthouse'"),
b(3, "Quotes", "The description is “Blue boat”.", ['<img src="b.png" alt=Blue boat>'], 0, '<img src="b.png" alt="Blue boat">', "Without quotes the value stops at the first space.", "$('img').alt==='Blue boat'"),
s(2, "Picture with words", "A title, a picture, then a sentence.", ["<h2>Fox</h2>", '<img src="f.png" alt="A fox">', "<p>Seen at dawn.</p>"], "Elements appear on the page in the order you write them."),
]);
add("u1l9", "Attributes", [
o(1, '<p id="a" title="tip">Hi</p>', "What is the paragraph's id?", ["a", "tip", "Hi", "p"], "id=\"a\" names the element.", "$('p').id"),
o(2, '<p lang="fr">Salut</p>', "What does lang say?", ["The text is French", "Translate to French", "Show it to French users", "Nothing"], "lang tells browsers and screen readers the language, so it's pronounced correctly.", "$('p').lang==='fr'?'The text is French':'x'"),
o(3, '<p id="x">A</p>\n<p id="x">B</p>', "What does getElementById find for x?", ["A", "B", "AB", "Nothing"], "An id should be unique. With duplicates, only the first is found.", "document.getElementById('x').textContent"),
k(1, "Name this paragraph intro.", '<p ____="intro">Hi</p>', "id", "id gives one element a unique name.", "$('p').id==='intro'"),
k(2, "Add a tooltip.", '<p ____="Opening hours">Times</p>', "title", "title shows its text on hover.", "$('p').title==='Opening hours'"),
b(1, "Missing equals", "The id should be top.", ['<h1 id"top">Start</h1>'], 0, '<h1 id="top">Start</h1>', "Attributes are written name=\"value\".", "$('h1').id==='top'"),
b(2, "In the wrong tag", "The paragraph is in German.", ["<p>Guten Tag", '</p lang="de">'], 0, '<p lang="de">Guten Tag', "Attributes go in the opening tag; on a closing tag they're ignored.", "$('p').lang==='de'"),
s(2, "Marked up", "A heading with id news, then a paragraph in Italian.", ['<h2 id="news">News</h2>', '<p lang="it">', "  Ciao", "</p>"], "The heading comes first, and the Italian text sits inside its paragraph."),
]);
add("u1l10", "Page skeleton", [
o(1, "<title>Recipes</title>\n<p>Soup</p>", "What name shows on the browser tab?", ["Recipes", "Soup", "title", "Nothing"], "<title> names the tab; it isn't shown in the page.", "document.title"),
o(2, "<title>Hi</title>\n<p>Yo</p>", "Which text shows in the page itself?", ["Yo", "Hi", "Both", "Neither"], "The title is for the tab. Body content is what you see.", "document.body.innerText.trim()"),
o(3, "<p>Just this</p>", "You wrote no <html> or <body>. Does the browser make them?", ["Yes, both", "Only html", "Only body", "Neither"], "Browsers add missing html, head and body. Writing them yourself lets you set things like lang.", "document.documentElement&&document.body&&document.head?'Yes, both':'x'"),
k(1, "Name the tab.", "<____>My site</title>", "title", "title goes in the head and names the page.", "document.title==='My site'"),
k(2, "Set the tab title to Menu.", "<title>____</title>\n<h1>Food</h1>", "Menu", "The text inside title is the tab's name.", "document.title==='Menu'"),
b(1, "Title on the page", "“Blog” should name the tab, not show on the page.", ["<h1>Blog</h1>", "<p>Welcome</p>"], 0, "<title>Blog</title>", "A heading shows in the page; a title names the tab.", "document.title==='Blog'"),
b(3, "Unclosed title", "The paragraph must appear on the page.", ["<title>Shop<title>", "<p>Open now</p>"], 0, "<title>Shop</title>", "Everything after an unclosed <title> becomes part of the title.", "n('p')===1"),
s(2, "Skeleton", "A body holding a heading and a paragraph.", ["<title>T</title>", "<h1>", "  Hello", "</h1>", "<p>Bye</p>"], "The title comes first, then the heading with its text inside, then the paragraph."),
]);

add("u2l1", "Special characters", [
o(1, "<p>a &lt; b</p>", "What shows?", ["a < b", "a &lt; b", "a > b", "a b"], "&lt; is the code for a less-than sign.", "txt('p')"),
o(2, "<p>Hi <!-- secret --> there</p>", "What shows?", ["Hi there", "Hi secret there", "Hi <!-- secret --> there", "Nothing"], "Comments are never displayed.", "$('p').innerText"),
o(3, "<p>&amp;lt;</p>", "What shows?", ["&lt;", "<", "&", "&amp;lt;"], "&amp; becomes &, followed by the plain letters lt; so you see &lt;.", "txt('p')"),
k(1, "Show the text <br>.", "<p>&lt;br____</p>", "&gt;", "&gt; is the greater-than sign.", "txt('p')==='<br>' && !$('br')"),
k(2, "Show Salt & Pepper.", "<p>Salt ____ Pepper</p><p>&</p>", ["&amp;", "&"], "&amp; is the safe way to write an ampersand.", "txt('p')==='Salt & Pepper'"),
b(1, "Vanishing tag", "Show the words <p> tags.", ["<p><p> tags</p>"], 0, "<p>&lt;p&gt; tags</p>", "A real < starts a tag. Use &lt; and &gt; to show one.", "txt('p')==='<p> tags'"),
b(2, "Comment that never ends", "The second paragraph must show.", ["<p>One</p>", "<!-- note ->", "<p>Two</p>"], 1, "<!-- note -->", "A comment ends with two dashes and >.", "n('p')===2"),
s(2, "Note and line", "A comment above a paragraph about © 2026.", ["<!--", "  footer", "-->", "<p>&copy; 2026</p>"], "The comment opens, holds the note, and closes before the real content."),
]);
add("u2l2", "Quotes", [
o(1, "<p>He said <q>hello</q>.</p>", "What shows?", ["He said “hello”.", "He said hello.", "He said <q>hello</q>.", "hello"], "<q> adds quotation marks by itself.", "getComputedStyle($('q'),'::before').content.includes('open-quote')?'He said “hello”.':'x'"),
o(2, "<blockquote><p>Go.</p></blockquote>", "How is a blockquote usually shown?", ["Indented", "In italics", "In bold", "Hidden"], "Browsers indent block quotes by default.", "parseFloat(css('blockquote','margin-left'))>0?'Indented':'x'"),
o(3, "<p><cite>Emma</cite> is a novel.</p>", "How does Emma look?", ["Italic", "Bold", "Quoted", "Underlined"], "<cite> names a work and is shown in italics.", "css('cite','font-style')==='italic'?'Italic':'x'"),
k(1, "A short quote in a sentence.", "<p>She yelled <____>wait</q>!</p>", "q", "q is for inline quotations.", "!!$('p q')"),
k(2, "A long quote on its own.", "<____><p>Stay curious.</p></blockquote>", "blockquote", "blockquote holds longer quotations.", "!!$('blockquote > p')"),
b(1, "Doubled marks", "Show only one pair of quote marks.", ['<p><q>"Yes"</q></p>'], 0, "<p><q>Yes</q></p>", "<q> already adds the marks, so typing them doubles up.", "txt('q')==='Yes'"),
b(2, "Name the book", "Dune is the title of a work.", ["<p>I read <q>Dune</q>.</p>"], 0, "<p>I read <cite>Dune</cite>.</p>", "A title isn't a quotation: use <cite>.", "txt('cite')==='Dune'"),
s(2, "Quote and source", "A block quote, then who said it.", ["<blockquote>", "  <p>Be kind.</p>", "</blockquote>", "<p>Gran</p>"], "The quoted paragraph sits inside the blockquote; the name follows it."),
]);
add("u2l3", "Code blocks", [
o(1, "<pre>a\n  b</pre>", "How does it show?", ["a, then b indented below", "a b", "ab", "a and b on one line"], "<pre> keeps spaces and line breaks.", "$('pre').innerText==='a\\n  b'?'a, then b indented below':'x'"),
o(2, "<p><code>x  y</code></p>", "How many spaces show between x and y?", ["1", "2", "0", "4"], "<code> alone doesn't keep spaces; only <pre> does.", "$('code').innerText.length-2"),
o(3, "<code>npm</code>", "Which font does code use by default?", ["monospace", "serif", "cursive", "sans-serif"], "Code is shown in a fixed-width font.", "css('code','font-family')"),
k(1, "Keep the line breaks.", "<____>one\ntwo</pre>", "pre", "pre means preformatted.", "$('pre').innerText==='one\\ntwo'"),
k(2, "Mark ls as code.", "<p>Run <____>ls</code>.</p>", "code", "code marks computer text.", "txt('code')==='ls'"),
b(1, "Squashed", "Keep the two lines.", ["<p><code>up", "down</code></p>"], 0, "<pre><code>up", "A paragraph squashes new lines. <pre> keeps them.", "!!$('pre') && $('pre').innerText.includes('\\n')"),
b(2, "Escape it", "Show <hr> as code, not as a line.", ["<p><code><hr></code></p>"], 0, "<p><code>&lt;hr&gt;</code></p>", "Even inside <code>, a < starts a tag.", "!$('hr') && txt('code')==='<hr>'"),
s(2, "Block of code", "A preformatted block holding two lines of code.", ["<pre><code>", "first", "second", "</code></pre>"], "pre and code open together, the lines follow in order, then both close."),
]);
add("u2l4", "In-page links", [
o(1, '<a href="#faq">FAQ</a>\n<h2 id="faq">Questions</h2>', "Where does the link jump?", ["The Questions heading", "The top", "A new page", "Nowhere"], "#faq matches the element whose id is faq.", "document.getElementById($('a').hash.slice(1))?'The '+txt('h2')+' heading':'Nowhere'"),
o(2, '<a href="faq">FAQ</a>', "What does this link open?", ["A file called faq", "The element with id faq", "The top of the page", "Nothing"], "Without # it is an address of another page.", "$('a').getAttribute('href').startsWith('#')?'x':'A file called faq'"),
o(3, '<h2 id="my food">Food</h2>\n<a href="#my">x</a>', "Does #my match the heading?", ["No", "Yes", "Only on phones", "It matches twice"], "The id is the whole value, space and all. Avoid spaces in ids.", "document.getElementById('my')?'Yes':'No'"),
k(1, "Jump to the element with id map.", '<a href="____map">Map</a>\n<h2 id="map">Map</h2>', "#", "# means an id on this page.", "$('a').hash==='#map'"),
k(2, "Make the heading the target.", '<a href="#end">End</a>\n<h2 ____="end">Bye</h2>', "id", "The target needs a matching id.", "!!document.getElementById('end')"),
b(1, "Hash in the wrong place", "The link must reach the heading.", ['<a href="#tips">Tips</a>', '<h2 id="#tips">Tips</h2>'], 1, '<h2 id="tips">Tips</h2>', "The # goes in the link, not in the id.", "!!document.getElementById('tips')"),
b(2, "Capitals matter", "The link must reach the heading.", ['<a href="#Home">Up</a>', '<h1 id="home">Hi</h1>'], 0, '<a href="#home">Up</a>', "Ids are case sensitive.", "!!document.getElementById($('a').hash.slice(1))"),
s(2, "Contents", "A menu link, then the section it points to.", ['<a href="#a">About</a>', '<h2 id="a">About</h2>', "<p>Me.</p>"], "The link sits at the top, then the heading it jumps to and its text."),
]);
add("u2l5", "Special links", [
o(1, '<a href="mailto:a@b.com">Write</a>', "What kind of link is this?", ["Email", "Phone", "Web page", "Download"], "mailto: opens the email app.", "$('a').protocol==='mailto:'?'Email':'x'"),
o(2, '<a href="tel:+15550100">Call</a>', "What does tapping this do on a phone?", ["Starts a call", "Sends an email", "Opens a site", "Saves a file"], "tel: is for phone numbers.", "$('a').protocol==='tel:'?'Starts a call':'x'"),
o(3, '<a href="/a.pdf" download>Get</a>', "What does the download attribute do?", ["Saves the file", "Opens a new tab", "Emails the file", "Nothing"], "download asks the browser to save the file instead of showing it.", "$('a').hasAttribute('download')?'Saves the file':'x'"),
k(1, "Open in a new tab.", '<a href="/x" target="____">X</a>', "_blank", "_blank means a new tab. The underscore matters.", "$('a').target==='_blank'"),
k(2, "Make it safe.", '<a href="https://a.org" target="_blank" rel="____">A</a>', ["noopener", "noreferrer", "noopener noreferrer"], "noopener stops the new page controlling yours.", "/noopener|noreferrer/.test($('a').rel)"),
b(1, "Email", "Clicking should write to hi@cafe.com.", ['<a href="hi@cafe.com">Email</a>'], 0, '<a href="mailto:hi@cafe.com">Email</a>', "Without mailto: the browser looks for a page with that name.", "$('a').protocol==='mailto:'"),
b(2, "New tab typo", "The link must open in a new tab.", ['<a href="/y" target="blank">Y</a>'], 0, '<a href="/y" target="_blank">Y</a>', "Without the underscore it opens a window named blank, reused each time.", "$('a').target==='_blank'"),
s(2, "Contact block", "A heading, an email link, then a phone link.", ["<h2>Contact</h2>", '<a href="mailto:a@b.co">Email</a>', '<a href="tel:123">Phone</a>'], "They appear in the order written."),
]);
add("u2l6", "Image sizes", [
o(1, '<img src="a" alt="" width="100" height="50">', "How wide is the space kept, in pixels?", ["100", "50", "150", "0"], "width is kept even before the picture arrives.", "$('img').width"),
o(2, '<img src="a" alt="a" loading="lazy">', "What does lazy mean here?", ["Load when nearly in view", "Load slowly", "Never load", "Load first"], "Lazy pictures wait until the reader scrolls near them.", "$('img').loading==='lazy'?'Load when nearly in view':'x'"),
o(3, '<img src="a" alt="" width="80px">', "Should width have px in HTML?", ["No, just the number", "Yes, always", "Only with height", "Only on phones"], "The HTML width attribute is a plain number of pixels.", "document.createElement('img')&&'No, just the number'"),
k(1, "Make it 64 pixels tall.", '<img src="a" alt="" ____="64">', "height", "height sets the vertical size.", "$('img').getAttribute('height')==='64'"),
k(2, "Delay loading.", '<img src="a" alt="" loading="____">', "lazy", "loading=\"lazy\" defers off-screen pictures.", "$('img').loading==='lazy'"),
b(1, "Swapped", "The picture is 200 wide and 100 tall.", ['<img src="a" alt="" width="100"', ' height="100">'], 0, '<img src="a" alt="" width="200"', "width is the across measurement.", "$('img').width===200 && $('img').height===100"),
b(2, "Spelled wrong", "Load this lazily.", ['<img src="a" alt="x" load="lazy">'], 0, '<img src="a" alt="x" loading="lazy">', "The attribute is loading.", "$('img').loading==='lazy'"),
s(3, "Two pictures", "A large picture first, then a lazy one far below.", ['<img src="1" alt="One">', "<p>Story</p>", '<img src="2" alt="Two" loading="lazy">'], "The first is seen at once; only the later one should wait."),
]);
add("u2l7", "Figures", [
o(1, "<figure><img alt='a'><figcaption>Sea</figcaption></figure>", "What is the caption?", ["Sea", "a", "figure", "img"], "figcaption holds the visible caption.", "txt('figcaption')"),
o(2, "<figure><p>x</p></figure>", "How is a figure shown by default?", ["Indented from both sides", "With a border", "In italics", "Hidden"], "Browsers give figures side margins.", "parseFloat(css('figure','margin-left'))>0?'Indented from both sides':'x'"),
o(3, "<figure>\n  <pre>code</pre>\n  <figcaption>List 1</figcaption>\n</figure>", "Can a figure hold code?", ["Yes", "No, only images", "Only tables", "Only video"], "A figure can hold any self-contained content with a caption.", "$('figure > pre')?'Yes':'No, only images'"),
k(1, "Add the caption tag.", "<figure><img alt='k'><____>Kite</figcaption></figure>", "figcaption", "figcaption is the figure's caption.", "txt('figure > figcaption')==='Kite'"),
k(2, "Group picture and caption.", "<____><img alt='k'><figcaption>K</figcaption></figure>", "figure", "figure ties them together.", "!!$('figure > img') && !!$('figure > figcaption')"),
b(1, "Outside", "The caption belongs to the figure.", ["<figure><img alt='o'></figure>", "<figcaption>Owl</figcaption>", "</figure>"], 0, "<figure><img alt='o'>", "The figure closed before its caption.", "!!$('figure > figcaption')"),
b(2, "Wrong tag", "Show a proper caption.", ["<figure>", "  <img alt='b'>", "  <caption>Bay</caption>", "</figure>"], 2, "  <figcaption>Bay</figcaption>", "caption is for tables; figures use figcaption.", "!!$('figcaption')"),
s(2, "Figure", "A picture with its caption underneath.", ["<figure>", "  <img alt='f'>", "  <figcaption>Fern</figcaption>", "</figure>", "<p>x</p>"], "Image first, caption second, both inside the figure."),
]);
add("u2l8", "SVG", [
o(1, '<svg width="50" height="50"><circle cx="25" cy="25" r="10"/></svg>', "How wide is the circle?", ["20", "10", "25", "50"], "r is the radius, so the width is twice that.", "box('circle').width"),
o(2, '<svg><rect width="40" height="20"/></svg>', "What colour is a shape with no fill?", ["Black", "White", "Clear", "Red"], "SVG shapes are filled black by default.", "css('rect','fill')==='rgb(0, 0, 0)'?'Black':'x'"),
o(3, '<svg viewBox="0 0 10 10" width="100" height="100"><rect width="5" height="5"/></svg>', "How wide is the square on screen?", ["50", "5", "10", "100"], "The 10-unit grid is stretched to 100px, so 5 units become 50.", "box('rect').width"),
k(1, "Set the circle's size.", '<svg><circle cx="20" cy="20" ____="8"/></svg>', "r", "r is the radius.", "$('circle').r.baseVal.value===8"),
k(2, "Colour it teal.", '<svg><rect width="9" height="9" ____="teal"/></svg>', "fill", "fill colours the inside of a shape.", "css('rect','fill')===rgb('teal')"),
b(1, "Invisible", "The square should be 30 wide.", ['<svg width="40" height="40">', '  <rect height="30"/>', "</svg>"], 1, '  <rect width="30" height="30"/>', "A rect needs both width and height.", "box('rect').width===30"),
b(2, "Name the drawing", "The drawing's name is Star.", ['<svg width="20" height="20">', "  <text>Star</text>", "</svg>"], 1, "  <title>Star</title>", "<title> names a drawing; <text> draws letters.", "!!$('svg > title')"),
s(3, "Flag", "A red rectangle with a white circle on top, then a caption.", ["<svg viewBox='0 0 30 20'><rect width='30' height='20' fill='red'/>", "<circle cx='15' cy='10' r='5' fill='#fff'/>", "</svg>", "Flag"], "Later shapes are drawn over earlier ones, and the caption follows the drawing."),
]);
add("u2l9", "Audio and video", [
o(1, '<audio controls src="a.mp3"></audio>', "What does controls add?", ["Play and pause buttons", "Autoplay", "A loop", "A download"], "controls shows the player.", "box('audio').width>0?'Play and pause buttons':'x'"),
o(2, '<audio src="a.mp3"></audio>', "What shows on the page?", ["Nothing", "A player", "The file name", "A button"], "Without controls, audio is invisible.", "box('audio').width>0?'A player':'Nothing'"),
o(3, '<video controls width="200">\n  <source src="v.mp4" type="video/mp4">\n</video>', "Which element names the file?", ["source", "video", "src", "type"], "source holds the file and its type.", "$('[src]').tagName.toLowerCase()"),
k(1, "Give the viewer buttons.", "<video ____></video>", "controls", "controls adds the play bar.", "$('video').controls"),
k(2, "Name the file.", '<audio controls><____ src="s.mp3"></audio>', "source", "source points at the media file.", "!!$('audio > source[src=\"s.mp3\"]')"),
b(1, "No buttons", "People must be able to pause.", ['<audio control src="a.mp3"></audio>'], 0, '<audio controls src="a.mp3"></audio>', "The attribute is controls, with an s.", "$('audio').controls"),
b(2, "Wrong attribute", "The source must point at clip.mp4.", ["<video controls>", '  <source href="clip.mp4">', "</video>"], 1, '  <source src="clip.mp4">', "Media uses src; href is for links.", "$('source').getAttribute('src')==='clip.mp4'"),
s(2, "Player", "A video with one source and a fallback message.", ["<video controls>", '  <source src="a.mp4">', "  No video here.", "</video>"], "Sources come first inside video, then the fallback text."),
]);
add("u2l10", "Text semantics", [
o(1, '<time datetime="2026-07-04">4 July</time>', "What do readers see?", ["4 July", "2026-07-04", "time", "datetime"], "datetime is for computers; the text is for people.", "txt('time')"),
o(2, "<p><mark>Sale</mark></p>", "How does Sale look?", ["Highlighted", "Bold", "Crossed out", "Italic"], "<mark> gives a highlight.", "css('mark','background-color')!=='rgba(0, 0, 0, 0)'?'Highlighted':'x'"),
o(3, "<p>Hi <small>there</small></p>", "How does “there” look?", ["Smaller", "Larger", "Bold", "Hidden"], "<small> is for side notes.", "parseFloat(css('small','font-size'))<parseFloat(css('p','font-size'))?'Smaller':'x'"),
k(1, "Explain the short form.", '<abbr ____="Doctor">Dr</abbr>', "title", "title holds the full wording.", "$('abbr').title==='Doctor'"),
k(2, "Give the exact date.", '<time ____="2026-01-01">New Year</time>', "datetime", "datetime gives the machine-readable date.", "$('time').dateTime==='2026-01-01'"),
b(1, "Highlight", "Highlight the word Free.", ["<p><hi>Free</hi> today</p>"], 0, "<p><mark>Free</mark> today</p>", "The highlight tag is <mark>.", "txt('mark')==='Free'"),
b(3, "Date format", "The date is 9 March 2026.", ['<time datetime="09/03/2026">9 March</time>'], 0, '<time datetime="2026-03-09">9 March</time>', "datetime uses year-month-day.", "$('time').dateTime==='2026-03-09'"),
s(2, "Notice", "A highlighted word, then small print.", ["<p>", "  <mark>New</mark> menu", "  <small>from May</small>", "</p>"], "The highlight comes first, then the text, then the note."),
]);
})();
