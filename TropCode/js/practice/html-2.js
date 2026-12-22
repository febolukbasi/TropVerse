/* Exercises for HTML path units 3 to 5. */
(function () {
const { wo: o, wk: k, wb: b, ws: s } = TropPractice, add = (l, t, list) => TropPractice.web("html", l, t, "", list);

add("u3l1", "div and span", [
o(1, "<div>A</div><div>B</div>", "How are A and B placed?", ["B below A", "Side by side", "On top of each other", "B first"], "A div is a block, so each starts a new line.", "box('div+div').top>box('div').top?'B below A':'x'"),
o(2, "<span>A</span><span>B</span>", "How do A and B show?", ["AB on one line", "B below A", "A B on two lines", "Hidden"], "Spans are inline and add no space or break.", "document.body.innerText==='AB'?'AB on one line':'x'"),
o(3, "<div>x</div>", "What does a div mean?", ["Nothing, it only groups", "A section", "A paragraph", "A division sum"], "div and span carry no meaning of their own.", "css('div','margin-top')==='0px'?'Nothing, it only groups':'x'"),
k(1, "Group the block.", "<____><h2>A</h2><p>b</p></div>", "div", "div groups blocks.", "n('div > *')===2"),
k(2, "Wrap one word.", "<p>Hot <____>tea</span></p>", "span", "span wraps words inside a line.", "txt('p span')==='tea'"),
b(1, "Line broke", "Keep the word on the same line.", ["<p>Very <div>cold</div> day</p>"], 0, "<p>Very <span>cold</span> day</p>", "A div can't sit inside a paragraph; it ends it. Use span inline.", "n('p')===1 && !!$('p span')"),
b(2, "Left open", "The footer note must be outside the box.", ["<div>", "  <p>In</p>", "<div>", "<p>Out</p>"], 2, "</div>", "The box was never closed; the slash was missing.", "n('div')===1 && !$('div p+p') && n('div p')===1"),
s(2, "Card", "A box holding a title and a line.", ["<div>", "  <h2>Tea</h2>", "  <p>Green.</p>", "</div>", "<p>x</p>"], "Both go inside the box, title first."),
]);
add("u3l2", "Classes and ids", [
o(1, '<i class="a"></i><i class="a b"></i><i class="b"></i>', "How many elements have class a?", ["2", "1", "3", "0"], "An element with two classes counts for both.", "n('.a')"),
o(2, '<i class="a b"></i>', "How many classes does it have?", ["2", "1", "3", "0"], "A space separates class names.", "$('i').classList.length"),
o(3, '<i class="Card"></i>', "Does .card match it?", ["No", "Yes", "Only in phones", "Twice"], "Class names are case sensitive.", "n('.card')?'Yes':'No'"),
k(1, "Put it in the group note.", '<p ____="note">Hi</p>', "class", "class adds an element to a group.", "!!$('p.note')"),
k(2, "Add a second class.", '<p class="card____big">Hi</p>', " ", "Classes are separated by a space.", "!!$('p.card.big')"),
b(1, "Comma", "The box has both classes.", ['<div class="card,new">A</div>'], 0, '<div class="card new">A</div>', "A comma becomes part of the name. Use a space.", "!!$('.card.new')"),
b(2, "Two class attributes", "The box has both classes.", ['<div class="box" class="red">A</div>'], 0, '<div class="box red">A</div>', "Only the first class attribute counts.", "!!$('.box.red')"),
s(2, "Cards", "A plain card then a featured one.", ['<div class="card">', "  One", "</div>", '<div class="card top">Two</div>'], "The first card closes before the second starts."),
]);
add("u3l3", "Header and footer", [
o(1, "<header><h1>A</h1></header><footer><p>B</p></footer>", "Where is the h1?", ["In the header", "In the footer", "In both", "In neither"], "The heading sits inside header.", "$('header h1')?'In the header':'x'"),
o(2, "<article><header><h2>x</h2></header></article>", "May an article have its own header?", ["Yes", "No, one per page", "Only a footer", "Only on phones"], "header and footer can belong to the page or to a section.", "$('article > header')?'Yes':'x'"),
o(3, "<header>x</header>", "How does header look by default?", ["Like a plain block", "Bold", "Centred", "Stuck to the top"], "These tags add meaning, not style.", "css('header','display')==='block'&&css('header','position')==='static'?'Like a plain block':'x'"),
k(1, "Open the top area.", "<____><h1>Hi</h1></header>", "header", "header holds the introduction.", "!!$('header h1')"),
k(2, "Open the closing area.", "<____><p>© me</p></footer>", "footer", "footer holds closing details.", "!!$('footer p')"),
b(1, "Head is not header", "The title belongs in a visible header.", ["<head><h1>Club</h1></head>", "<p>Hi</p>"], 0, "<header><h1>Club</h1></header>", "<head> holds page information; <header> is the visible top.", "!!$('header h1')"),
b(2, "Swallowed", "The footer is separate from the header.", ["<header><h1>A</h1>", "<p>Body</p>", "<footer>End</footer>"], 0, "<header><h1>A</h1></header>", "The header was never closed.", "!$('header footer')"),
s(2, "Page frame", "Header, a line of content, footer.", ["<header>Top</header>", "<p>Middle</p>", "<footer>End</footer>"], "That is the order readers meet them."),
]);
add("u3l4", "main", [
o(1, "<header>h</header><main>m</main><footer>f</footer>", "Which holds the page's real content?", ["m", "h", "f", "All three"], "main is for the content unique to this page.", "txt('main')"),
o(2, "<main><p>a</p><p>b</p></main>", "How many paragraphs are in main?", ["2", "1", "0", "3"], "Both are inside main.", "n('main p')"),
o(3, "<main>x</main>", "How many main elements should a page have?", ["One", "Two", "One per section", "Any number"], "There is one main content area per page.", "n('main')===1?'One':'x'"),
k(1, "Mark the main content.", "<____><h1>News</h1></main>", "main", "main marks the central content.", "!!$('main h1')"),
k(2, "Close it before the footer.", "<main><p>x</p><____><footer>f</footer>", "/main", "The footer is not part of the main content.", "!$('main footer')"),
b(1, "Footer inside", "The footer should be outside main.", ["<main>", "<p>Story</p>", "<main>", "<footer>End</footer>"], 2, "</main>", "The third line opened another main instead of closing the first; it needs a slash.", "!!$('main') && !$('main footer')"),
b(2, "Two mains", "Only the story is the main content.", ["<main>Logo</main>", "<main>Story</main>"], 0, "<header>Logo</header>", "The logo belongs in a header.", "n('main')===1 && !!$('header')"),
s(2, "Order", "Header, main with a heading, footer.", ["<header>Top</header>", "<main>", "  <h1>Story</h1>", "</main>", "<footer>End</footer>"], "main wraps only the story."),
]);
add("u3l5", "Navigation", [
o(1, '<nav><a href="/">Home</a> <a href="/x">Shop</a></nav>', "How many links are in the menu?", ["2", "1", "3", "0"], "Each <a> is one link.", "n('nav a')"),
o(2, "<nav><ul><li><a href='/'>A</a></li></ul></nav>", "Why put menu links in a list?", ["It says how many there are", "It makes them bigger", "Links require it", "It hides bullets"], "Screen readers announce a list and its length.", "$('nav li')?'It says how many there are':'x'"),
o(3, "<nav>x</nav>", "What is nav for?", ["Main sets of links", "Any link", "Pictures", "The page title"], "Use nav for important navigation, not every link.", "$('nav')&&'Main sets of links'"),
k(1, "Mark the menu.", "<____><a href='/'>Home</a></nav>", "nav", "nav marks navigation.", "!!$('nav a')"),
k(2, "Each menu entry.", "<nav><ul><____><a href='/'>A</a></li></ul></nav>", "li", "List entries are li.", "!!$('nav ul > li > a')"),
b(1, "Wrong element", "This is the site menu.", ["<menu1><a href='/'>Home</a></menu1>"], 0, "<nav><a href='/'>Home</a></nav>", "The navigation element is <nav>.", "!!$('nav a')"),
b(2, "Bare link in list", "Every link sits in a list item.", ["<nav><ul>", "<li><a href='/'>A</a></li>", "<a href='/b'>B</a>", "</ul></nav>"], 2, "<li><a href='/b'>B</a></li>", "Only li belongs directly in ul.", "n('nav ul > li > a')===2"),
s(2, "Menu", "A nav holding a list with one link, then a paragraph.", ["<nav><ul>", "  <li><a href='/'>Home</a></li>", "</ul></nav>", "<p>x</p>"], "nav and list open together, then the item, then both close before the paragraph."),
]);
add("u3l6", "Sections", [
o(1, "<section><h2>A</h2></section><section><h2>B</h2></section>", "How many sections?", ["2", "1", "4", "0"], "Each pair of tags is one section.", "n('section')"),
o(2, "<section><h2>Prices</h2><p>5</p></section>", "What names this section?", ["Prices", "5", "section", "h2"], "A section's heading says what it is about.", "txt('section h2')"),
o(3, "<div><section></section></div>", "Which tag has a meaning of its own?", ["section", "div", "Both", "Neither"], "section is a thematic group; div is only a box.", "$('section')&&'section'"),
k(1, "Group one topic.", "<____><h2>Food</h2></section>", "section", "section groups a topic.", "!!$('section h2')"),
k(2, "Give it a heading.", "<section><____>Food</h2></section>", "h2", "Sections normally start with a heading.", "txt('section h2')==='Food'"),
b(1, "Heading outside", "The heading belongs to its section.", ["<h2>Tips</h2><section>", "<p>Rest well.</p>", "</section>"], 0, "<section><h2>Tips</h2>", "Put the heading inside the section it names.", "!!$('section > h2')"),
b(2, "Nested by accident", "Two sections side by side.", ["<section><h2>A</h2>", "<section><h2>B</h2></section>"], 0, "<section><h2>A</h2></section>", "The first section was left open, so B went inside it.", "n('section')===2 && !$('section section')"),
s(2, "Section", "A section with a heading and text.", ["<section>", "  <h2>Hours</h2>", "  <p>9 to 5.</p>", "</section>", "<p>x</p>"], "Heading first, then its text, inside the section."),
]);
add("u3l7", "Articles", [
o(1, "<article><h2>Post</h2></article><article><h2>Post 2</h2></article>", "How many stand-alone posts?", ["2", "1", "0", "4"], "Each article is one self-contained piece.", "n('article')"),
o(2, "<article><p>A review</p></article>", "Which is a good use of article?", ["A blog post", "A menu", "A single button", "A blank space"], "An article makes sense on its own.", "$('article')&&'A blog post'"),
o(3, "<article><time datetime='2026-05-01'>May</time></article>", "What is the machine-readable date?", ["2026-05-01", "May", "article", "2026"], "datetime holds the exact date.", "$('time').dateTime"),
k(1, "Wrap the post.", "<____><h2>Hi</h2></article>", "article", "article marks a self-contained piece.", "!!$('article h2')"),
k(2, "Date the post.", "<article><____ datetime='2026-01-02'>2 Jan</time></article>", "time", "time marks dates.", "!!$('article time[datetime]')"),
b(1, "Open post", "Two separate posts.", ["<article><h2>One</h2>", "<article><h2>Two</h2></article>"], 0, "<article><h2>One</h2></article>", "The first post was never closed.", "n('article')===2 && !$('article article')"),
b(2, "Missing attribute", "Give the exact date.", ["<article><time date='2026-03-03'>3 March</time></article>"], 0, "<article><time datetime='2026-03-03'>3 March</time></article>", "The attribute is datetime.", "$('time').dateTime==='2026-03-03'"),
s(2, "Post", "A post with title, date and text.", ["<article>", "  <h2>Rain</h2>", "  <time>Monday</time>", "  <p>At last.</p>", "</article>", "<p>x</p>"], "Title, then date, then the story."),
]);
add("u3l8", "Asides", [
o(1, "<main><p>Story</p><aside>Tip</aside></main>", "Which part is extra?", ["Tip", "Story", "Both", "Neither"], "aside holds related but non-essential content.", "txt('aside')"),
o(2, "<aside>x</aside>", "Does aside move to the side by itself?", ["No, CSS must do that", "Yes, to the right", "Yes, to the left", "Only on desktop"], "The tag gives meaning; position comes from CSS.", "css('aside','float')==='none'?'No, CSS must do that':'x'"),
o(3, "<aside><h2>Author</h2></aside>", "Which fits best in an aside?", ["An author note", "The page title", "The main story", "The menu"], "A side note about the author supports the story.", "$('aside')&&'An author note'"),
k(1, "Add a side note.", "<____><p>Tip: rest.</p></aside>", "aside", "aside marks side content.", "!!$('aside p')"),
k(2, "Close the note.", "<aside>Tip<____><p>Story</p>", "/aside", "Otherwise the story lands inside the note.", "!$('aside p')"),
b(1, "Story in the note", "Only the tip is an aside.", ["<aside><p>Story</p>", "<aside><p>Tip</p></aside>"], 0, "<p>Story</p>", "The main story shouldn't be in an aside.", "n('aside')===1 && !$('aside aside')"),
b(2, "Spelling", "Mark the tip as side content.", ["<asside><p>Tip</p></asside>"], 0, "<aside><p>Tip</p></aside>", "The element is aside, with one s after a.", "!!$('aside p')"),
s(2, "Story and tip", "Main holds a paragraph then an aside.", ["<main>", "  <p>Bake it.</p>", "  <aside>Tip</aside>", "</main>", "<p>x</p>"], "The story comes before the note."),
]);
add("u3l9", "Heading order", [
o(1, "<h1>A</h1><h2>B</h2><h3>C</h3>", "Which is deepest in the outline?", ["C", "B", "A", "All equal"], "h3 is a part inside an h2 part.", "txt('h3')"),
o(2, "<h1>A</h1><h3>B</h3>", "What is wrong?", ["A level is skipped", "Two titles", "No title", "Nothing"], "h2 should come between h1 and h3.", "!$('h2')&&$('h3')?'A level is skipped':'x'"),
o(3, "<h1>A</h1><h2>B</h2><h2>C</h2><h3>D</h3>", "D belongs under which heading?", ["C", "B", "A only", "None"], "A heading belongs to the nearest higher heading before it.", "txt('h2:nth-of-type(2)')"),
k(1, "The next level down from h2.", "<h2>Soups</h2>\n<____>Leek</h3>", "h3", "h3 comes under h2.", "txt('h3')==='Leek'"),
k(2, "Back to a new main section.", "<h2>A</h2><h3>a</h3>\n<____>B</h2>", "h2", "Going back up can jump any number of levels.", "n('h2')===2"),
b(1, "Skipped", "Fix the outline.", ["<h1>Zoo</h1>", "<h4>Birds</h4>"], 1, "<h2>Birds</h2>", "The level after h1 is h2.", "!!$('h2') && !$('h4')"),
b(2, "Size picking", "One title only.", ["<h1>Shop</h1>", "<h1>Opening hours</h1>"], 1, "<h2>Opening hours</h2>", "Choose levels by structure; change size with CSS.", "n('h1')===1 && !!$('h2')"),
s(2, "Outline", "Title, part, sub-part.", ["<h1>Food</h1>", "<h2>Fruit</h2>", "<h3>Figs</h3>"], "Each level sits under the one before."),
]);
add("u3l10", "details", [
o(1, "<details><summary>Q</summary><p>A</p></details>", "What shows at first?", ["Only Q", "Q and A", "Only A", "Nothing"], "A closed details shows just its summary.", "$('details').open?'Q and A':'Only Q'"),
o(2, "<details open><summary>Q</summary>A</details>", "What shows at first?", ["Q and A", "Only Q", "Only A", "Nothing"], "open makes it start expanded.", "$('details').open?'Q and A':'Only Q'"),
o(3, "<details><p>Hi</p></details>", "There is no summary. What label shows?", ["A default one such as Details", "Hi", "No label at all", "summary"], "The browser supplies a default label.", "$('summary')?'x':'A default one such as Details'"),
k(1, "The always visible line.", "<details><____>Hours?</summary><p>9–5</p></details>", "summary", "summary is the clickable label.", "!!$('details > summary')"),
k(2, "Start it expanded.", "<details ____><summary>Q</summary>A</details>", "open", "The open attribute expands it.", "$('details').open"),
b(1, "Wrong label tag", "Parking? is the clickable line.", ["<details>", "<title>Parking?</title>", "<p>Yes.</p>", "</details>"], 1, "<summary>Parking?</summary>", "details uses summary.", "!!$('details > summary')"),
b(2, "open=false", "It should start closed.", ['<details open="false"><summary>Q</summary>A</details>'], 0, "<details><summary>Q</summary>A</details>", "Any open attribute means open, even \"false\". Remove it.", "!$('details').open"),
s(2, "One question", "A question that opens to an answer.", ["<details>", "  <summary>Free?</summary>", "  <p>Yes.</p>", "</details>", "<p>x</p>"], "summary comes first inside details."),
]);

add("u4l1", "Forms", [
o(1, '<form><input name="q"></form>', "What labels the typed answer when sent?", ["q", "input", "form", "text"], "name is the key sent with the value.", "$('input').name"),
o(2, "<input>", "What type is an input with no type?", ["text", "number", "email", "password"], "text is the default.", "$('input').type"),
o(3, '<form action="/go"></form>', "Where would the answers be sent?", ["/go", "form", "action", "Nowhere"], "action is the destination.", "$('form').getAttribute('action')"),
k(1, "Name the field city.", '<input ____="city">', "name", "name identifies the value.", "$('input').name==='city'"),
k(2, "Start the form.", "<____><input><button>Go</button></form>", "form", "form groups the fields.", "!!$('form > input') && !!$('form > button')"),
b(1, "Outside", "The box belongs to the form.", ['<form></form>', '<input name="a">'], 0, "<form>", "The form closed before its field.", "!!$('form input')"),
b(2, "Hint text", "Show Search as a hint in the empty box.", ['<input name="s" value="Search">'], 0, '<input name="s" placeholder="Search">', "value is real typed text; placeholder is a hint.", "$('input').value==='' && $('input').placeholder==='Search'"),
s(2, "Search form", "A form with a box and a button.", ['<form action="/s">', '  <input name="q">', "  <button>Go</button>", "</form>", "<p>x</p>"], "The box and then the button, inside the form."),
]);
add("u4l2", "Labels", [
o(1, '<label for="a">Age</label><input id="a">', "What is the box called?", ["Age", "a", "input", "Nothing"], "for matches the input's id.", "$('input').labels[0].textContent"),
o(2, '<label for="a">Age</label><input name="a">', "Is the label connected?", ["No", "Yes", "Only on phones", "Twice"], "for must match an id, not a name.", "$('input').labels.length?'Yes':'No'"),
o(3, "<label>Town <input></label>", "Is this box labelled?", ["Yes, by wrapping", "No, needs for", "No, needs name", "Only by title"], "An input inside a label is labelled by it.", "$('input').labels.length?'Yes, by wrapping':'x'"),
k(1, "Connect the label.", '<label ____="n">Name</label><input id="n">', "for", "for points at an id.", "$('input').labels.length===1"),
k(2, "Give the box the matching hook.", '<label for="e">Email</label><input ____="e">', "id", "The input's id matches for.", "$('input').labels.length===1"),
b(1, "Mismatch", "Label the box.", ['<label for="mail">Email</label>', '<input id="email">'], 1, '<input id="mail">', "for and id must be identical.", "$('input').labels.length===1"),
b(2, "Just text", "Phone must be a real label.", ['<p>Phone</p><input id="p">'], 0, '<label for="p">Phone</label><input id="p">', "A paragraph nearby doesn't name the field.", "$('input').labels.length===1"),
s(2, "Labelled field", "A label wrapping its box.", ["<label>", "  Nickname", "  <input>", "</label>", "<p>x</p>"], "The words and box sit inside the label."),
]);
add("u4l3", "Input types", [
o(1, '<input type="password">', "How does typed text appear?", ["As dots", "As normal text", "Invisible box", "As numbers"], "Password fields hide the characters.", "$('input').type==='password'?'As dots':'x'"),
o(2, '<input type="emial">', "What type does the browser use?", ["text", "email", "emial", "none"], "Unknown types fall back to text.", "$('input').type"),
o(3, '<input type="number" value="abc">', "What is in the box?", ["Nothing", "abc", "0", "NaN"], "A number box refuses text.", "$('input').value===''?'Nothing':'x'"),
k(1, "A date picker.", '<input type="____">', "date", "type=\"date\" shows a calendar.", "$('input').type==='date'"),
k(2, "A colour picker.", '<input type="____">', "color", "HTML uses the American spelling color.", "$('input').type==='color'"),
b(1, "Phone keyboard", "Get the email keyboard.", ['<input type="mail" name="e">'], 0, '<input type="email" name="e">', "The type is email.", "$('input').type==='email'"),
b(2, "Slider", "Make a slider.", ['<input type="slider" max="10">'], 0, '<input type="range" max="10">', "A slider is type range.", "$('input').type==='range'"),
s(2, "Booking", "Name, then date, then guests.", ['<input name="n">', '<input type="date">', '<input type="number">'], "Fields appear in the order written."),
]);
add("u4l4", "Buttons", [
o(1, "<form><button>Go</button></form>", "What type is this button?", ["submit", "button", "reset", "text"], "In a form, a button submits by default.", "$('button').type"),
o(2, '<form><button type="reset">X</button></form>', "What does X do?", ["Clears the form", "Sends it", "Closes it", "Nothing"], "reset restores the starting values.", "$('button').type==='reset'?'Clears the form':'x'"),
o(3, '<form><input type="submit" value="Send"></form>', "What does the button say?", ["Send", "submit", "input", "value"], "For input buttons, value is the label.", "$('input').value"),
k(1, "A button that doesn't send.", '<form><button type="____">Help</button></form>', "button", "type=\"button\" does nothing by itself.", "$('button').type==='button'"),
k(2, "A button that clears the form.", '<form><button type="____">Clear</button></form>', "reset", "reset puts every field back to its start.", "$('button').type==='reset'"),
b(1, "Accidental send", "Show map must not send the form.", ["<form>", "<button>Show map</button>", "</form>"], 1, '<button type="button">Show map</button>', "Buttons submit unless told otherwise.", "$('button').type==='button'"),
b(2, "Wrong reset", "Save should send, not clear.", ['<form><button type="reset">Save</button></form>'], 0, '<form><button type="submit">Save</button></form>', "reset wipes what was typed.", "$('button').type==='submit'"),
s(2, "Form end", "A field, then send, then clear.", ["<form>", '<input name="a">', "<button>Send</button>", '<button type="reset">Clear</button>', "</form>", "<p>x</p>"], "The main action comes before the clear button."),
]);
add("u4l5", "Radio buttons", [
o(1, '<input type="radio" name="s" value="1" checked><input type="radio" name="s" value="2" checked>', "Which one ends up chosen?", ["2", "1", "Both", "Neither"], "Only one radio in a group can be checked; the later one wins.", "$$('input:checked').map(i=>i.value).join('')"),
o(2, '<input type="radio" name="a" checked><input type="radio" name="b" checked>', "How many are chosen?", ["2", "1", "0", "3"], "Different names make different groups.", "n('input:checked')"),
o(3, '<input type="radio" name="x" checked>', "No value was given. What is sent?", ["on", "x", "true", "Nothing"], "The default value is on, which is rarely useful.", "$('input').value"),
k(1, "Join the same group.", '<input type="radio" name="c" value="r"><input type="radio" ____="c" value="g">', "name", "Radios with the same name are one group.", "new Set($$('input').map(i=>i.name)).size===1"),
k(2, "Pre-select it.", '<input type="radio" name="d" ____>', "checked", "checked selects it at the start.", "$('input').checked"),
b(1, "Both choosable", "Only one size can be picked.", ['<input type="radio" name="s1" value="s" checked>', '<input type="radio" name="s2" value="l" checked>'], 1, '<input type="radio" name="s1" value="l" checked>', "They had different names, so they weren't a group.", "n('input:checked')===1"),
b(2, "Checkbox mix-up", "Only one can be chosen.", ['<input type="checkbox" name="y" checked>', '<input type="radio" name="y" checked>'], 0, '<input type="radio" name="y" checked>', "Checkboxes allow several; radios allow one.", "n('input:checked')===1"),
s(2, "Choice", "A question, then two labelled choices.", ["<p>Milk?</p>", '<label><input type="radio" name="m">Yes</label>', '<label><input type="radio" name="m">No</label>'], "Ask first, then offer the choices."),
]);
add("u4l6", "Checkboxes", [
o(1, '<input type="checkbox" checked><input type="checkbox" checked>', "How many are ticked?", ["2", "1", "0", "3"], "Checkboxes are independent.", "n('input:checked')"),
o(2, '<input type="checkbox" name="n" checked>', "What value is sent without a value attribute?", ["on", "true", "n", "checked"], "The default is on.", "$('input').value"),
o(3, '<form><input type="checkbox" required></form>', "Can the form be sent unticked?", ["No", "Yes", "Only once", "Only by Enter"], "A required box must be ticked.", "$('form').checkValidity()?'Yes':'No'"),
k(1, "Make an on/off box.", '<input type="____">', "checkbox", "checkbox is an independent tick box.", "$('input').type==='checkbox'"),
k(2, "Make it compulsory.", '<form><input type="checkbox" ____></form>', "required", "required blocks sending until ticked.", "!$('form').checkValidity()"),
b(1, "Unticked by mistake", "The newsletter box starts unticked.", ['<input type="checkbox" checked="false">'], 0, '<input type="checkbox">', "Any checked attribute ticks it, even \"false\".", "!$('input').checked"),
b(2, "Value", "Send yes when ticked.", ['<input type="checkbox" name="ok" id="yes">'], 0, '<input type="checkbox" name="ok" value="yes">', "value sets what is sent.", "$('input').value==='yes'"),
s(2, "Extras", "A question and two boxes.", ["<p>Extras</p>", "<label><input type='checkbox'>Map</label>", "<label><input type='checkbox'>Hat</label>"], "The question comes before the options."),
]);
add("u4l7", "select", [
o(1, "<select><option>A</option><option>B</option></select>", "Which is chosen at first?", ["A", "B", "Neither", "Both"], "The first option is selected by default.", "$('select').value"),
o(2, '<select><option value="x1">Apple</option></select>', "What value is sent?", ["x1", "Apple", "select", "option"], "value is sent; the text is shown.", "$('select').value"),
o(3, "<select><option>A</option><option selected>B</option></select>", "Which is chosen at first?", ["B", "A", "Neither", "Both"], "selected picks the starting choice.", "$('select').value"),
k(1, "Each choice.", "<select><____>Red</option></select>", "option", "option defines a choice.", "$('select').value==='Red'"),
k(2, "Start on the second.", "<select><option>S</option><option ____>M</option></select>", "selected", "selected chooses it.", "$('select').value==='M'"),
b(1, "Forced choice", "A real choice must be made.", ["<form><select required>", "<option>Choose one</option>", "<option>Tea</option>", "</select></form>"], 1, '<option value="">Choose one</option>', "The placeholder needs an empty value so required rejects it.", "!$('form').checkValidity()"),
b(2, "Wrong element", "Make a drop-down.", ["<list>", "<option>A</option>", "</select>"], 0, "<select>", "The drop-down element is select.", "!!$('select > option')"),
s(2, "Drop-down", "A label, then the list.", ['<label for="t">Trip</label>', '<select id="t">', "  <option>Sea</option>", "</select>", "<p>x</p>"], "The label names the list that follows."),
]);
add("u4l8", "textarea", [
o(1, "<textarea>Hi</textarea>", "What is in the box?", ["Hi", "Nothing", "textarea", "A placeholder"], "Content between the tags is the starting text.", "$('textarea').value"),
o(2, '<textarea rows="3"></textarea>', "How many lines tall is it?", ["3", "1", "2", "10"], "rows sets the visible height.", "$('textarea').rows"),
o(3, "<textarea> </textarea>", "Is the box empty?", ["No, it holds a space", "Yes", "It holds a tag", "It is hidden"], "Even spaces between the tags count.", "$('textarea').value===' '?'No, it holds a space':'x'"),
k(1, "A box for long text.", "<____></textarea>", "textarea", "textarea is multi-line.", "!!$('textarea')"),
k(2, "Limit the length.", '<textarea ____="100"></textarea>', "maxlength", "maxlength caps the characters.", "$('textarea').maxLength===100"),
b(1, "Swallowed button", "The button must appear.", ['<textarea name="m">', "<button>Send</button>"], 0, '<textarea name="m"></textarea>', "textarea needs a closing tag or it swallows the rest.", "!!$('button')"),
b(2, "Hint", "Show a hint, not real text.", ["<textarea>Your idea</textarea>"], 0, '<textarea placeholder="Your idea"></textarea>', "Text between the tags is real content.", "$('textarea').value===''&&$('textarea').placeholder==='Your idea'"),
s(2, "Message", "Label, box, button.", ['<label for="m">Note</label>', '<textarea id="m"></textarea>', "<button>Send</button>"], "Name it, type in it, then send."),
]);
add("u4l9", "Validation", [
o(1, '<form><input required></form>', "Is the empty form valid?", ["No", "Yes", "Maybe", "Always"], "required refuses an empty field.", "$('form').checkValidity()?'Yes':'No'"),
o(2, '<form><input type="number" min="5" value="3"></form>', "Is 3 accepted?", ["No", "Yes", "Rounded to 5", "Ignored"], "min sets the smallest allowed number.", "$('form').checkValidity()?'Yes':'No'"),
o(3, '<form><input pattern="[0-9]{3}" value="12"></form>', "Is 12 accepted?", ["No, it needs 3 digits", "Yes", "Only on phones", "Yes, padded"], "The pattern needs exactly three digits.", "$('form').checkValidity()?'Yes':'No, it needs 3 digits'"),
k(1, "Refuse empty.", '<form><input ____></form>', "required", "required makes a field compulsory.", "!$('form').checkValidity()"),
k(2, "No more than 10.", '<form><input type="number" ____="10" value="11"></form>', "max", "max is the largest allowed.", "!$('form').checkValidity()"),
b(1, "Not checked", "The browser must check it is an email.", ['<form><input type="text" value="abc"></form>'], 0, '<form><input type="email" value="abc"></form>', "Only the email type checks for an address.", "!$('form').checkValidity()"),
b(2, "Wrong limit", "Ages under 18 must be refused.", ['<form><input type="number" max="18" value="12"></form>'], 0, '<form><input type="number" min="18" value="12"></form>', "min is the lowest allowed; max the highest.", "!$('form').checkValidity()"),
s(3, "Strict form", "A required email, a PIN of four digits, then send.", ["<form>", "<input type='email' required>", "<input pattern='[0-9]{4}'>", "<button>OK</button>", "</form>", "<p>x</p>"], "Fields first, the button last, all inside the form."),
]);
add("u4l10", "fieldset", [
o(1, "<fieldset><legend>Pay</legend></fieldset>", "What names the group?", ["Pay", "fieldset", "legend", "Nothing"], "legend is the group's title.", "txt('legend')"),
o(2, "<fieldset>x</fieldset>", "What does a fieldset draw by default?", ["A border", "A shadow", "Nothing", "A bullet"], "Browsers outline fieldsets.", "css('fieldset','border-top-style')!=='none'?'A border':'x'"),
o(3, "<fieldset disabled><input></fieldset>", "Can the input be typed in?", ["No", "Yes", "Only once", "Only numbers"], "disabled on a fieldset switches off everything inside.", "$('input').matches(':disabled')?'No':'Yes'"),
k(1, "Name the group.", "<fieldset><____>Size</legend></fieldset>", "legend", "legend titles a fieldset.", "!!$('fieldset > legend')"),
k(2, "Group the choices.", "<____><legend>A</legend></fieldset>", "fieldset", "fieldset groups related fields.", "!!$('fieldset > legend')"),
b(1, "Wrong title tag", "Extras names the group.", ["<fieldset>", "<label>Extras</label>", "</fieldset>"], 1, "<legend>Extras</legend>", "A group is named with legend, not label.", "!!$('fieldset > legend')"),
b(2, "Outside", "The radio belongs in the group.", ["<fieldset><legend>S</legend></fieldset>", "<input type='radio'>"], 0, "<fieldset><legend>S</legend>", "The fieldset closed too early.", "!!$('fieldset input')"),
s(2, "Group", "A titled group with one choice.", ["<fieldset>", "  <legend>Meal</legend>", "  <label><input type='radio'>Veg</label>", "</fieldset>", "<p>x</p>"], "legend comes first inside the fieldset."),
]);

add("u5l1", "Tables", [
o(1, "<table><tr><td>a</td><td>b</td></tr></table>", "How many cells?", ["2", "1", "4", "0"], "Each td is a cell.", "n('td')"),
o(2, "<table><tr><td>a</td></tr><tr><td>b</td></tr></table>", "How many rows?", ["2", "1", "3", "4"], "Each tr is a row.", "n('tr')"),
o(3, "<table><tr><td>a</td></tr></table>", "Which element does the browser add around the row?", ["tbody", "thead", "div", "Nothing"], "Rows are wrapped in a tbody automatically.", "$('tr').parentElement.tagName.toLowerCase()"),
k(1, "A row.", "<table><____ class='a'><td>x</td></tr></table>", "tr", "tr means table row.", "!!$('tr.a')"),
k(2, "A cell.", "<table><tr><____>x</td></tr></table>", "td", "td means table data.", "txt('td')==='x'"),
b(1, "One row only", "Two rows of one cell.", ["<table>", "<tr><td>Mon</td>", "<td>Tue</td></tr>", "</table>"], 1, "<tr><td>Mon</td></tr><tr>", "The first row was never closed, so both days share it.", "n('tr')===2"),
b(2, "Cell tag", "Both values are cells.", ["<table><tr>", "<td>1</td>", "<p>2</p>", "</tr></table>"], 2, "<td>2</td>", "Only cells belong in a row.", "n('tr > td')===2 && !$('p')"),
s(2, "Small table", "One row with A then B.", ["<table><tr>", "  <td>A</td>", "  <td>B</td>", "</tr></table>", "<p>x</p>"], "Cells sit inside the row, in order."),
]);
add("u5l2", "Table headings", [
o(1, "<table><tr><th>Day</th><td>x</td></tr></table>", "How does Day look?", ["Bold and centred", "Italic", "Plain", "Underlined"], "th cells are bold and centred by default.", "+css('th','font-weight')>=600&&css('th','text-align').includes('center')?'Bold and centred':'x'"),
o(2, '<table><tr><th scope="col">A</th></tr></table>', "What does scope=col say?", ["It heads a column", "It heads a row", "It spans columns", "It is hidden"], "scope tells which cells the heading is for.", "$('th').scope==='col'?'It heads a column':'x'"),
o(3, "<table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>", "How many heading cells?", ["2", "1", "4", "0"], "Only the th cells are headings.", "n('th')"),
k(1, "A heading cell.", "<table><tr><____>Name</th></tr></table>", "th", "th means table heading.", "!!$('th')"),
k(2, "A row heading.", '<table><tr><th scope="____">Tea</th><td>2</td></tr></table>', "row", "It heads the row it starts.", "$('th').scope==='row'"),
b(1, "Plain headings", "Item is a heading.", ["<table><tr>", "<td>Item</td>", "</tr></table>"], 1, "<th>Item</th>", "Headings use th.", "txt('th')==='Item'"),
b(2, "Scope", "The top cell heads its column.", ['<table><tr><th scope="column">Price</th></tr></table>'], 0, '<table><tr><th scope="col">Price</th></tr></table>', "The value is col.", "$('th').scope==='col'"),
s(2, "Header row", "A heading row above a data row.", ["<table>", "<tr><th>Tea</th></tr>", "<tr><td>2</td></tr>", "</table>", "<p>x</p>"], "Headings come in the first row."),
]);
add("u5l3", "Table parts", [
o(1, "<table><caption>Sales</caption><tr><td>1</td></tr></table>", "What is the table's title?", ["Sales", "1", "caption", "table"], "caption titles a table.", "$('table').caption.textContent"),
o(2, "<table><tfoot><tr><td>F</td></tr></tfoot><tbody><tr><td>B</td></tr></tbody></table>", "Which shows at the bottom?", ["F", "B", "Neither", "Both equal"], "tfoot is drawn last wherever it is written.", "box('tfoot').top>box('tbody').top?'F':'B'"),
o(3, "<table><thead><tr><th>H</th></tr></thead></table>", "What is in the head group?", ["H", "Nothing", "The caption", "The total"], "thead holds heading rows.", "txt('thead')"),
k(1, "The title.", "<table><____>Scores</caption></table>", "caption", "caption names the table.", "!!$('table > caption')"),
k(2, "The summary rows.", "<table><____><tr><td>Total</td></tr></tfoot></table>", "tfoot", "tfoot holds totals.", "!!$('tfoot td')"),
b(1, "Wrong title", "Give the table a title.", ["<table>", "<title>Fees</title>", "</table>"], 1, "<caption>Fees</caption>", "Tables use caption.", "!!$('table > caption')"),
b(2, "Heading group", "The first row is the head.", ["<table><tbody><tr><th>A</th></tr></tbody></table>"], 0, "<table><thead><tr><th>A</th></tr></thead></table>", "Heading rows go in thead.", "!!$('thead th')"),
s(3, "Parts", "Caption, head, then body.", ["<table><caption>C</caption>", "<thead><tr><th>H</th></tr></thead>", "<tbody><tr><td>B</td></tr></tbody>", "</table>", "<p>x</p>"], "caption must be first, then head, then body."),
]);
add("u5l4", "Spanning", [
o(1, '<table><tr><td colspan="3">a</td></tr></table>', "How many columns does the cell cover?", ["3", "1", "2", "0"], "colspan is the number of columns.", "$('td').colSpan"),
o(2, '<table><tr><td rowspan="2">a</td><td>b</td></tr><tr><td>c</td></tr></table>', "How many cells are written in row two?", ["1", "2", "0", "3"], "The spanning cell from above fills the first place.", "$$('tr')[1].cells.length"),
o(3, '<table><tr><th colspan="2">T</th></tr><tr><td>a</td><td>b</td></tr></table>', "How many cells in total?", ["3", "2", "4", "1"], "One wide heading and two cells.", "n('td,th')"),
k(1, "Stretch across.", '<table><tr><td ____="2">x</td></tr></table>', "colspan", "colspan joins columns.", "$('td').colSpan===2"),
k(2, "Stretch down.", '<table><tr><td ____="2">x</td></tr><tr></tr></table>', "rowspan", "rowspan joins rows.", "$('td').rowSpan===2"),
b(1, "Wrong direction", "The title spans two columns.", ['<table><tr><th rowspan="2">T</th></tr></table>'], 0, '<table><tr><th colspan="2">T</th></tr></table>', "Across is colspan.", "$('th').colSpan===2"),
b(2, "Too many cells", "Each row is two columns wide.", ["<table>", '<tr><td colspan="2">A</td><td></td></tr>', "<tr><td>b</td><td>c</td></tr>", "</table>"], 1, '<tr><td colspan="2">A</td></tr>', "The covered cell must be left out.", "$$('tr')[0].cells.length===1"),
s(2, "Banner", "A wide heading above two cells.", ["<table>", '<tr><th colspan="2">Sat</th></tr>', "<tr><td>9</td><td>Run</td></tr>", "</table>", "<p>x</p>"], "The wide heading is the first row."),
]);
add("u5l5", "Meta tags", [
o(1, '<meta charset="utf-8">', "What does this set?", ["How letters are read", "The tab title", "The page width", "The language"], "charset is the character encoding.", "$('meta').getAttribute('charset')==='utf-8'?'How letters are read':'x'"),
o(2, '<meta name="viewport" content="width=device-width">', "What is this mainly for?", ["Phones", "Printers", "Search engines", "Screen readers"], "It makes the page use the phone's own width.", "$('meta').name==='viewport'?'Phones':'x'"),
o(3, '<meta charset="utf-8"><p>Hi</p>', "What does the meta tag show on screen?", ["Nothing", "utf-8", "charset", "meta"], "meta holds information, not content.", "box('meta').width===0?'Nothing':'x'"),
k(1, "Set the encoding.", '<meta ____="utf-8">', "charset", "charset declares the encoding.", "$('meta').getAttribute('charset')==='utf-8'"),
k(2, "Match the screen.", '<meta name="viewport" content="width=____">', "device-width", "device-width follows the screen.", "$('meta').content==='width=device-width'"),
b(1, "Encoding", "Accented letters must work.", ['<meta charset="utf">'], 0, '<meta charset="utf-8">', "The encoding is utf-8.", "$('meta').getAttribute('charset')==='utf-8'"),
b(2, "Name it", "Phones must not zoom out.", ['<meta name="view" content="width=device-width">'], 0, '<meta name="viewport" content="width=device-width">', "The name is viewport.", "!!$('meta[name=viewport]')"),
s(3, "Head lines", "Charset, then viewport, then title.", ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width">', "<title>Café</title>"], "charset comes first so the rest is read correctly."),
]);
add("u5l6", "Description and icon", [
o(1, '<meta name="description" content="Walks">', "Who may show this text?", ["Search results", "The page body", "The tab", "Printers"], "Search engines may use it as the summary.", "$('meta').name==='description'?'Search results':'x'"),
o(2, '<link rel="icon" href="a.png">', "What is a.png used for?", ["The tab picture", "A background", "A logo in the page", "A download"], "rel=icon sets the tab icon.", "$('link').rel==='icon'?'The tab picture':'x'"),
o(3, '<meta name="description" content="Free walks">', "Where is the text stored?", ["content", "name", "Between tags", "href"], "content holds the value.", "$('meta').content==='Free walks'?'content':'x'"),
k(1, "Add the summary.", '<meta name="description" ____="Good bread">', "content", "content carries the text.", "$('meta').content==='Good bread'"),
k(2, "Say it is an icon.", '<link ____="icon" href="i.png">', "rel", "rel says how the file relates.", "$('link').rel==='icon'"),
b(1, "Address", "The icon file is sun.png.", ['<link rel="icon" src="sun.png">'], 0, '<link rel="icon" href="sun.png">', "link uses href.", "$('link').getAttribute('href')==='sun.png'"),
b(2, "Name", "This is the page description.", ['<meta name="summary" content="Maps">'], 0, '<meta name="description" content="Maps">', "Search engines look for description.", "!!$('meta[name=description]')"),
s(2, "Head", "Title, description, icon.", ["<title>Club</title>", '<meta name="description" content="Hi">', '<link rel="icon" href="a.png">'], "A tidy head in a common order."),
]);
add("u5l7", "Alt text", [
o(1, '<img src="x" alt="">', "What will a screen reader do?", ["Skip it", "Read x", "Say image", "Say empty"], "An empty alt marks decoration.", "$('img').alt===''?'Skip it':'x'"),
o(2, '<a href="/"><img src="l" alt="Home"></a>', "What is the link's name?", ["Home", "l", "/", "img"], "The picture's alt names the link.", "$('a img').alt"),
o(3, '<img src="chart.png">', "Is there an alt attribute?", ["No", "Yes, empty", "Yes, the file name", "Yes, image"], "Missing alt is not the same as empty alt.", "$('img').hasAttribute('alt')?'Yes, empty':'No'"),
k(1, "Mark as decoration.", '<img src="d" alt="____"><p>x</p>', " ", "A blank value counts as decorative text when trimmed.", "$('img').hasAttribute('alt') && $('img').alt===' '"),
k(2, "Say what the button does.", '<button><img src="s" alt="____"></button>', ["Search", "search"], "Describe the action, not the icon.", "$('img').alt.toLowerCase()==='search'"),
b(1, "Vague", "Describe a dog on a beach.", ['<img src="d.jpg" alt="picture">'], 0, '<img src="d.jpg" alt="A dog on a beach">', "Say what matters in the picture.", "/dog/i.test($('img').alt)"),
b(2, "Missing", "Screen readers should skip the swirl.", ['<img src="swirl.png">'], 0, '<img src="swirl.png" alt="">', "Without alt the file name may be read out.", "$('img').getAttribute('alt')===''"),
s(2, "Logo link", "A link holding the logo.", ['<a href="/">', '  <img src="l" alt="Home">', "</a>", "<p>x</p>"], "The image goes inside the link."),
]);
add("u5l8", "Accessible names", [
o(1, '<button aria-label="Close">×</button>', "What name is read out?", ["Close", "×", "button", "Nothing"], "aria-label replaces the symbol as the name.", "$('button').getAttribute('aria-label')"),
o(2, '<div onclick="go()">Go</div>', "Can Tab reach this?", ["No", "Yes", "Only first", "Only last"], "A div isn't focusable. Use a button.", "$('div').tabIndex<0?'No':'Yes'"),
o(3, "<button>Go</button>", "Can Tab reach this?", ["Yes", "No", "Only with CSS", "Only with code"], "Buttons are focusable by default.", "$('button').tabIndex<0?'No':'Yes'"),
k(1, "Name the icon button.", '<button ____="Menu">☰</button>', "aria-label", "aria-label gives a name.", "$('button').getAttribute('aria-label')==='Menu'"),
k(2, "Use a real control.", '<____ type="button">Buy</button>', "button", "A button works with keyboard and screen readers.", "!!$('button')"),
b(1, "Fake link", "Make a real link to /tickets.", ['<span class="link">Tickets</span>'], 0, '<a href="/tickets">Tickets</a>', "Only an <a href> behaves like a link.", "!!$('a[href=\"/tickets\"]')"),
b(2, "Fake button", "Save must work from the keyboard.", ['<div class="btn">Save</div>'], 0, '<button type="button">Save</button>', "Use button for actions.", "!!$('button')"),
s(2, "Toolbar", "Two named buttons in a box.", ["<div>", '  <button aria-label="Undo">↶</button>', '  <button aria-label="Redo">↷</button>', "</div>", "<p>x</p>"], "Undo then redo, inside the box."),
]);
add("u5l9", "Skip links", [
o(1, '<a href="#m">Skip</a><nav><a href="/">A</a></nav><main id="m">x</main>', "Which is reached first by Tab?", ["Skip", "A", "main", "nav"], "Focus follows the order in the page.", "txt('a')"),
o(2, '<a href="#m">Skip</a><main id="m">x</main>', "Where does Skip go?", ["To main", "To the top", "To a new page", "Nowhere"], "The href matches main's id.", "document.getElementById($('a').hash.slice(1)).tagName==='MAIN'?'To main':'x'"),
o(3, '<input><a href="/">L</a><button>B</button>', "How many can Tab reach?", ["3", "2", "1", "0"], "Inputs, links with href and buttons are all focusable.", "$$('input,a[href],button').length"),
k(1, "Target the content.", '<a href="#____">Skip</a><main id="content">x</main>', "content", "The link must match the id.", "!!document.getElementById($('a').hash.slice(1))"),
k(2, "Give main the hook.", '<a href="#main">Skip</a><main ____="main">x</main>', "id", "The target needs an id.", "!!document.getElementById('main')"),
b(1, "Too late", "Skip must come before the menu.", ["<nav><a href='/'>Home</a></nav>", "<a href='#m'>Skip</a>", "<main id='m'>x</main>"], 0, "<a href='#m'>Skip</a><nav><a href='/'>Home</a></nav>", "A skip link after the menu skips nothing.", "document.body.querySelector('a').textContent==='Skip'"),
b(2, "No target", "The link must reach main.", ["<a href='#main'>Skip</a>", "<main>Hi</main>"], 1, "<main id='main'>Hi</main>", "main had no id.", "!!document.getElementById('main')"),
s(2, "Page order", "Skip link, menu, main.", ["<a href='#m'>Skip</a>", "<nav>Menu</nav>", "<main id='m'>Text</main>"], "That's the order keyboard users need."),
]);
add("u5l10", "Progress and dialog", [
o(1, '<progress value="3" max="4"></progress>', "What fraction is done?", ["0.75", "3", "4", "0.25"], "3 out of 4 is three quarters of the bar.", "$('progress').position"),
o(2, "<dialog><p>Hi</p></dialog>", "Is the dialog visible?", ["No", "Yes", "Half", "Only on phones"], "Without open it stays hidden.", "box('dialog').width?'Yes':'No'"),
o(3, "<dialog open><p>Hi</p></dialog>", "Is the dialog visible?", ["Yes", "No", "After a click", "Never"], "The open attribute makes the dialog appear.", "box('dialog').width?'Yes':'No'"),
k(1, "Set how far along it is.", '<progress ____="2" max="5"></progress>', "value", "value is the current amount.", "$('progress').value===2"),
k(2, "Show the pop-up.", "<dialog ____>Saved</dialog>", "open", "The open attribute shows a dialog.", "$('dialog').open"),
b(1, "Full bar", "Show 2 of 10.", ['<progress value="2"></progress>'], 0, '<progress value="2" max="10"></progress>', "Without max the top is 1, so 2 fills the bar.", "$('progress').position===.2"),
b(2, "Close button", "OK must close the dialog without code.", ['<dialog open><form><button>OK</button></form></dialog>'], 0, '<dialog open><form method="dialog"><button>OK</button></form></dialog>', "method=\"dialog\" closes the pop-up.", "$('form').method==='dialog'"),
s(2, "Pop-up", "An open dialog with a message and button.", ["<dialog open>", "  <p>Done!</p>", '  <form method="dialog"><button>OK</button></form>', "</dialog>", "<p>x</p>"], "Message first, then the way out."),
]);
})();
