(function () {
const { o, k, b, s } = TropPractice, add = (...a) => TropPractice.add(...a);
const q = "const h = document.querySelector(\"h1\");";

add("u3l1", "The DOM", [
o(1, "console.log(document.querySelector(\"h1\").textContent);", ["Menu", "<h1>Menu</h1>", "h1", "Soup"], "textContent is the text inside the element, without its tags."),
o(2, "console.log(document.querySelector(\".dish\").textContent);", ["Soup", "Rice", "Soup Rice", "Menu"], "querySelector returns only the first match."),
o(3, q + "\nh.textContent = \"<b>Hi</b>\";\nconsole.log(h.textContent.length, h.children.length);", ["9 0", "2 1", "9 1", "2 0"], "textContent stores the tags as plain characters, so no b element is created."),
k(1, "console.log(document.____(\"h1\").textContent);", "querySelector", "Menu", "querySelector finds the first element matching a CSS selector."),
k(2, q + "\nh.____ = \"Lunch\";\nconsole.log(h.textContent);", ["textContent", "innerText", "innerHTML"], "Lunch", "Setting textContent replaces the text. value is only for inputs."),
b(1, "Pick by class", "Print Soup", ["const d = document.querySelector(\"dish\");", "console.log(d.textContent);"], 0, "const d = document.querySelector(\".dish\");", "Soup", "Without the dot, \"dish\" looks for a <dish> tag."),
b(3, "All dishes", "Print 2", ["const d = document.querySelector(\".dish\");", "console.log(String(d.length));"], 0, "const d = document.querySelectorAll(\".dish\");", "2", "querySelector gives one element, which has no length."),
s(2, "Rename the page", "Print MENU", [q, "h.textContent = h.textContent.toUpperCase();", "const text = h.textContent;", "console.log(text);"], "MENU", "Find the element, change it, then read it back."),
], "<h1>Menu</h1><p class=\"dish\">Soup</p><p class=\"dish\">Rice</p>");

add("u3l2", "Classes and styles", [
o(1, "const p = document.querySelector(\"p\");\nconsole.log(p.classList.contains(\"big\"));", ["true", "false", "big", "undefined"], "The paragraph already has the class big."),
o(2, "const c = document.querySelector(\"p\").classList;\nc.toggle(\"big\");\nc.toggle(\"red\");\nconsole.log(c.contains(\"big\"), c.contains(\"red\"));", ["false true", "true true", "false false", "true false"], "toggle removes a class that's there and adds one that isn't."),
o(3, "const p = document.querySelector(\"p\");\np.classList.add(\"big\", \"on\");\nconsole.log(p.className);", ["big on", "big big on", "on", "big,on"], "A class is never listed twice, and className is separated by spaces."),
k(1, "const p = document.querySelector(\"p\");\np.classList.____(\"on\");\nconsole.log(p.className);", ["add", "toggle"], "big on", "add puts the class on. toggle does too when it isn't there yet."),
k(2, "const p = document.querySelector(\"p\");\np.style.____ = \"red\";\nconsole.log(p.style.color);", "color", "red", "The property is spelled color, as in CSS."),
b(1, "Take the class off", "Print false", ["const p = document.querySelector(\"p\");", "p.classList.delete(\"big\");", "console.log(p.classList.contains(\"big\"));"], 1, "p.classList.remove(\"big\");", "false", "The method is remove. classList has no delete."),
b(3, "Style names", "Print 20px", ["const p = document.querySelector(\"p\");", "p.style.fontsize = \"20px\";", "console.log(p.style.fontSize);"], 1, "p.style.fontSize = \"20px\";", "20px", "CSS font-size becomes fontSize in JavaScript, with a capital S."),
s(2, "Switch it on", "Print big on", ["const p = document.querySelector(\"p\");", "p.classList.add(\"on\");", "const names = p.className;", "console.log(names);"], "big on", "Read the class names after adding, or you'll see the old list."),
], "<p class=\"big\">Hello</p>");

add("u3l3", "Click events", [
o(1, "const btn = document.querySelector(\"button\");\nbtn.addEventListener(\"click\", () => console.log(\"ping\"));\nbtn.click();\nbtn.click();", ["ping\nping", "ping", "nothing", "click\nclick"], "The handler runs once for every click."),
o(2, "const btn = document.querySelector(\"button\");\nconsole.log(\"A\");\nbtn.addEventListener(\"click\", () => console.log(\"B\"));\nconsole.log(\"C\");\nbtn.click();", ["A\nC\nB", "A\nB\nC", "B\nA\nC", "A\nC"], "Adding a listener doesn't run it. It runs later, when the click happens."),
o(3, "const btn = document.querySelector(\"button\");\nlet n = 0;\nconst up = () => n++;\nbtn.addEventListener(\"click\", up);\nbtn.addEventListener(\"click\", up);\nbtn.click();\nconsole.log(n);", ["1", "2", "0", "3"], "Adding the very same function twice registers it only once."),
k(1, "const btn = document.querySelector(\"button\");\nbtn.addEventListener(\"____\", () => console.log(\"ok\"));\nbtn.click();", "click", "ok", "The event is called click. onclick is the property name, not the event."),
k(2, "const btn = document.querySelector(\"button\");\nbtn.____(\"click\", () => console.log(\"yes\"));\nbtn.click();", "addEventListener", "yes", "addEventListener attaches a handler to an event."),
b(1, "Wait for the click", "Print hi once", ["const btn = document.querySelector(\"button\");", "const hi = () => console.log(\"hi\");", "btn.addEventListener(\"click\", hi());", "btn.click();", "btn.click();"], 2, "btn.addEventListener(\"click\", hi, { once: true });", "hi", "hi() calls the function right away and attaches nothing useful. Pass it without brackets."),
b(3, "Count clicks", "Print 2", ["const btn = document.querySelector(\"button\");", "let n = 0;", "btn.addEventListener(\"click\", () => { let n = 0; n++; });", "btn.click(); btn.click();", "console.log(n);"], 2, "btn.addEventListener(\"click\", () => { n++; });", "2", "let inside the handler makes a new n each time, leaving the outer one at 0."),
s(2, "Set it up, then click", "Print saved then done", ["const btn = document.querySelector(\"button\");", "btn.addEventListener(\"click\", () => console.log(\"saved\"));", "btn.click();", "console.log(\"done\");"], "saved\ndone", "The listener must be added before the click, or nothing hears it."),
], "<button>Save</button>");

add("u3l4", "Inputs", [
o(1, "const i = document.querySelector(\"input\");\nconsole.log(i.value, typeof i.value);", ["5 string", "5 number", "undefined undefined", "value string"], "An input's value is always text, even for a number box."),
o(2, "const i = document.querySelector(\"input\");\nconsole.log(i.value + 1, Number(i.value) + 1);", ["51 6", "6 6", "51 51", "6 51"], "Text plus 1 joins them. Converting with Number first adds."),
o(3, "const i = document.querySelector(\"input\");\ni.value = \"\";\nconsole.log(Number(i.value), i.value === \"\");", ["0 true", "NaN true", "0 false", "undefined true"], "An empty string converts to 0, which can hide a missing answer. Check for \"\" first."),
k(1, "console.log(document.querySelector(\"input\").____);", "value", "5", "value holds what's in the box. textContent is empty for inputs."),
k(2, "const i = document.querySelector(\"input\");\nconsole.log(____(i.value) * 2);", ["Number", "parseInt", "parseFloat"], "10", "Convert the text to a number before doing maths."),
b(1, "Add ten", "Print 15", ["const v = document.querySelector(\"input\").value;", "console.log(v + 10);"], 1, "console.log(Number(v) + 10);", "15", "v is text, so + gives 510."),
b(3, "Read the latest", "Print 9", ["const i = document.querySelector(\"input\");", "const v = i.value;", "i.value = \"9\";", "console.log(v);"], 3, "console.log(i.value);", "9", "v is a copy taken earlier. Read value when you need it."),
s(2, "Double the box", "Print 16", ["const i = document.querySelector(\"input\");", "i.value = \"8\";", "const n = Number(i.value);", "console.log(n * 2);"], "16", "Set the value before reading it."),
], "<input type=\"number\" value=\"5\">");

add("u3l5", "Creating elements", [
o(1, "const ul = document.querySelector(\"ul\");\nconst li = document.createElement(\"li\");\nul.append(li);\nconsole.log(ul.children.length);", ["2", "1", "0", "3"], "There was one item, and the new one makes two."),
o(2, "const li = document.createElement(\"li\");\nli.textContent = \"new\";\nconsole.log(document.querySelectorAll(\"li\").length);", ["1", "2", "0", "new"], "A created element isn't on the page until you append it."),
o(3, "const ul = document.querySelector(\"ul\");\nul.append(ul.firstElementChild);\nconsole.log(ul.children.length);", ["1", "2", "0", "an error"], "Appending an element that's already on the page moves it. It doesn't copy it."),
k(1, "const li = document.____(\"li\");\nconsole.log(li.tagName);", "createElement", "LI", "createElement makes a new element with that tag."),
k(2, "const ul = document.querySelector(\"ul\");\nul.____(\"end\");\nconsole.log(ul.lastChild.textContent);", "append", "end", "append adds to the end, and can take text or elements."),
b(1, "Put it on the page", "Print 2", ["const li = document.createElement(\"li\");", "li.textContent = \"two\";", "console.log(document.querySelectorAll(\"li\").length);"], 1, "document.querySelector(\"ul\").append(li);", "2", "Without append the new item only exists in memory."),
b(3, "One item each", "Print 3", ["const ul = document.querySelector(\"ul\");", "const li = document.createElement(\"li\");", "for (let i = 0; i < 2; i++) { ul.append(li); }", "console.log(ul.children.length);"], 2, "for (let i = 0; i < 2; i++) { ul.append(document.createElement(\"li\")); }", "3", "The same element can only be in one place. Make a new one on each round."),
s(2, "Number the item", "Print one2", ["const ul = document.querySelector(\"ul\"), li = document.createElement(\"li\");", "ul.append(li);", "li.textContent = ul.children.length;", "console.log(ul.textContent);"], "one2", "The item must be on the list before counting, so that it counts itself."),
], "<ul><li>one</li></ul>");

add("u3l6", "Drawing lists", [
o(1, "const ul = document.querySelector(\"ul\");\nul.innerHTML = \"\";\nconsole.log(ul.children.length);", ["0", "1", "2", "undefined"], "An empty string removes everything inside."),
o(2, "const ul = document.querySelector(\"ul\");\nfunction render(a) {\n  for (const x of a) { const li = document.createElement(\"li\"); li.textContent = x; ul.append(li); }\n}\nrender([\"b\"]);\nrender([\"b\"]);\nconsole.log(ul.children.length);", ["3", "1", "2", "0"], "render never clears, so each call adds more to the one item already there."),
o(3, "const data = [1, 2];\nconst ul = document.querySelector(\"ul\");\nul.innerHTML = data.map(n => \"<li>\" + n + \"</li>\").join(\"\");\ndata.push(3);\nconsole.log(ul.children.length);", ["2", "3", "1", "0"], "The page shows the data as it was when drawn. It doesn't follow later changes."),
k(1, "const ul = document.querySelector(\"ul\");\nul.____ = \"\";\nconsole.log(ul.children.length);", ["innerHTML", "textContent"], "0", "Setting either to an empty string clears the list."),
k(2, "const ul = document.querySelector(\"ul\");\nfor (const t of [\"x\", \"y\"]) {\n  const li = document.createElement(\"li\"); li.textContent = t; ul.____(li);\n}\nconsole.log(ul.textContent);", ["append", "appendChild"], "oldxy", "Each new item goes after the existing one."),
b(1, "Clear first", "Print 2", ["const ul = document.querySelector(\"ul\");", "ul.innerHTML += \"\";  // start fresh", "for (const n of [1, 2]) ul.append(document.createElement(\"li\"));", "console.log(ul.children.length);"], 1, "ul.innerHTML = \"\";", "2", "+= adds nothing and removes nothing. = clears the old item."),
b(3, "Show the names", "Print AnaBo", ["const ul = document.querySelector(\"ul\");", "ul.innerHTML = \"\";", "for (const p of [{ n: \"Ana\" }, { n: \"Bo\" }]) {", "  const li = document.createElement(\"li\"); li.textContent = p; ul.append(li); }", "console.log(ul.textContent);"], 3, "  const li = document.createElement(\"li\"); li.textContent = p.n; ul.append(li); }", "AnaBo", "p is the whole object. Show its n."),
s(2, "Draw then add", "Print teajam", ["const ul = document.querySelector(\"ul\");", "ul.innerHTML = \"<li>tea</li>\";", "ul.innerHTML += \"<li>jam</li>\";", "console.log(ul.textContent);"], "teajam", "= replaces what's there and += adds after it, so the replacing line has to come first."),
], "<ul><li>old</li></ul>");

add("u3l7", "Forms", [
o(1, "const f = document.querySelector(\"form\");\nf.addEventListener(\"submit\", e => { e.preventDefault(); console.log(\"sent\"); });\nf.requestSubmit();", ["sent", "nothing", "submit", "sent\nsent"], "requestSubmit acts like pressing the button, so the submit handler runs once."),
o(2, "const f = document.querySelector(\"form\");\nf.addEventListener(\"submit\", e => {\n  console.log(e.defaultPrevented);\n  e.preventDefault();\n  console.log(e.defaultPrevented);\n});\nf.requestSubmit();", ["false\ntrue", "true\ntrue", "false\nfalse", "true\nfalse"], "Nothing has been stopped until you call preventDefault."),
o(3, "const i = document.querySelector(\"input\");\ni.value = \"  \";\nconsole.log(i.value ? \"a\" : \"b\", i.value.trim() ? \"c\" : \"d\");", ["a d", "b d", "a c", "b c"], "Spaces count as text until you trim them away."),
k(1, "const f = document.querySelector(\"form\");\nf.addEventListener(\"____\", e => { e.preventDefault(); console.log(\"go\"); });\nf.requestSubmit();", "submit", "go", "Forms fire submit, whether by button or Enter."),
k(2, "const f = document.querySelector(\"form\");\nf.addEventListener(\"submit\", e => { e.____(); console.log(e.defaultPrevented); });\nf.requestSubmit();", "preventDefault", "true", "preventDefault stops the page from reloading."),
b(1, "Stop the reload", "Print true", ["const f = document.querySelector(\"form\");", "f.addEventListener(\"submit\", e => { e.stopPropagation(); console.log(e.defaultPrevented); });", "f.requestSubmit();"], 1, "f.addEventListener(\"submit\", e => { e.preventDefault(); console.log(e.defaultPrevented); });", "true", "stopPropagation only stops the event travelling. preventDefault cancels the reload."),
b(3, "Read at the right time", "Print Kai", ["const f = document.querySelector(\"form\"), i = document.querySelector(\"input\");", "const name = i.value;", "f.addEventListener(\"submit\", e => { e.preventDefault(); console.log(name); });", "i.value = \"Kai\";", "f.requestSubmit();"], 2, "f.addEventListener(\"submit\", e => { e.preventDefault(); console.log(i.value); });", "Kai", "name was copied while the box was empty. Read the value inside the handler."),
s(2, "Send and clear", "Print ok then true", ["const f = document.querySelector(\"form\"), i = document.querySelector(\"input\");", "f.addEventListener(\"submit\", e => { e.preventDefault(); console.log(i.value); i.value = \"\"; });", "i.value = \"ok\"; f.requestSubmit();", "console.log(i.value === \"\");"], "ok\ntrue", "Listen first, then type and submit, then check the box was emptied."),
], "<form><input><button>Send</button></form>");

add("u3l8", "Removing things", [
o(1, "const a = [\"a\", \"b\", \"c\"];\na.splice(1, 1);\nconsole.log(a.join());", ["a,c", "b", "a,b", "c"], "splice(1, 1) removes one item starting at position 1."),
o(2, "const a = [1, 2, 3, 4];\nconst gone = a.splice(1, 2);\nconsole.log(gone.join(), a.join());", ["2,3 1,4", "1,2 3,4", "2 1,3,4", "2,3 1,2,3,4"], "splice hands back what it removed and changes the original."),
o(3, "document.querySelectorAll(\"li\").forEach((li, i) => {\n  if (i === 0) li.remove();\n});\nconsole.log(document.querySelector(\"li\").textContent);", ["b", "a", "c", "ab"], "The first item is removed, so b is now first."),
k(1, "const a = [5, 6];\na.____(0, 1);\nconsole.log(a.join());", "splice", "6", "splice removes in place. slice only copies."),
k(2, "document.querySelector(\"li\").____();\nconsole.log(document.querySelectorAll(\"li\").length);", "remove", "2", "element.remove() takes it off the page."),
b(1, "Remove one", "Print a,c", ["const a = [\"a\", \"b\", \"c\"];", "a.splice(1);", "console.log(a.join());"], 1, "a.splice(1, 1);", "a,c", "Without the count, splice removes everything from there on."),
b(3, "Delete the clicked row", "Print ac", ["const ul = document.querySelector(\"ul\");", "ul.querySelectorAll(\"li\").forEach(li => li.addEventListener(\"click\", () => ul.firstElementChild.remove()));", "ul.children[1].click();", "console.log(ul.textContent);"], 1, "ul.querySelectorAll(\"li\").forEach(li => li.addEventListener(\"click\", () => li.remove()));", "ac", "The handler should remove its own li, not always the first."),
s(2, "Drop the last", "Print 1,2", ["const a = [1, 2, 3];", "const last = a.length - 1;", "a.splice(last, 1);", "console.log(a.join());"], "1,2", "Work out the position before using it."),
], "<ul><li>a</li><li>b</li><li>c</li></ul>");

add("u3l9", "The keyboard", [
o(1, "document.addEventListener(\"keydown\", e => console.log(e.key));\ndocument.body.dispatchEvent(new KeyboardEvent(\"keydown\", { key: \"a\", bubbles: true }));", ["a", "keydown", "65", "A"], "e.key is the character typed, in lower case here."),
o(2, "let x = 0;\nconst move = k => { if (k === \"ArrowUp\") x++; if (k === \"ArrowDown\") x--; };\n[\"ArrowUp\", \"ArrowUp\", \"w\", \"ArrowDown\"].forEach(move);\nconsole.log(x);", ["1", "2", "3", "0"], "Two ups and one down. w matches neither test."),
o(3, "const map = { ArrowLeft: -1, ArrowRight: 1 };\nconsole.log(map[\"ArrowRight\"], map[\"x\"] ?? 0);", ["1 0", "1 undefined", "-1 0", "ArrowRight 0"], "A lookup table gives the step for a key, and ?? covers keys that aren't in it."),
k(1, "const onKey = e => console.log(e.____);\nonKey({ key: \"Enter\" });", "key", "Enter", "The key's name is in event.key."),
k(2, "document.addEventListener(\"____\", e => console.log(\"down\"));\ndocument.dispatchEvent(new KeyboardEvent(\"keydown\"));", "keydown", "down", "keydown fires when a key is pressed."),
b(1, "Arrow names", "Print left", ["const onKey = k => { if (k === \"LeftArrow\") console.log(\"left\"); };", "onKey(\"ArrowLeft\");"], 0, "const onKey = k => { if (k === \"ArrowLeft\") console.log(\"left\"); };", "left", "The name is ArrowLeft, with Arrow first."),
b(3, "Either key", "Print jump jump", ["const jump = k => k === \" \" || \"ArrowUp\";", "console.log([\" \", \"ArrowUp\", \"a\"].filter(jump).map(() => \"jump\").join(\" \"));"], 0, "const jump = k => k === \" \" || k === \"ArrowUp\";", "jump jump", "A string on its own is truthy, so every key passed. Compare both sides."),
s(2, "Only the second press", "Print only q", ["const press = key => document.dispatchEvent(new KeyboardEvent(\"keydown\", { key }));", "press(\"a\");", "document.addEventListener(\"keydown\", e => console.log(e.key));", "press(\"q\");"], "q", "Presses made before the listener exists are never heard."),
], "<p>Press a key</p>");

add("u3l10", "localStorage", [
o(1, "localStorage.setItem(\"n\", 5);\nconsole.log(localStorage.getItem(\"n\") + 1);", ["51", "6", "5", "NaN"], "Storage keeps text, so the 5 comes back as \"5\" and adding 1 joins them."),
o(2, "console.log(JSON.stringify({ a: 1, b: \"x\" }));", ["{\"a\":1,\"b\":\"x\"}", "[object Object]", "{a: 1, b: x}", "{\"a\":\"1\",\"b\":\"x\"}"], "JSON puts quotes around keys and text, but not numbers."),
o(3, "const x = JSON.parse(\"[1, \\\"2\\\"]\");\nconsole.log(x[0] + 1, x[1] + 1);", ["2 21", "2 3", "11 21", "11 3"], "parse keeps types: 1 comes back as a number and \"2\" as text."),
k(1, "const t = JSON.____([1, 2]);\nconsole.log(t, typeof t);", "stringify", "[1,2] string", "stringify turns values into text."),
k(2, "const list = JSON.____(\"[4,5]\");\nconsole.log(list.length);", "parse", "2", "parse turns JSON text back into values."),
b(1, "Save an array", "Print 2", ["const saved = String([{ n: 1 }, { n: 2 }]);", "console.log(JSON.parse(saved).length);"], 0, "const saved = JSON.stringify([{ n: 1 }, { n: 2 }]);", "2", "String() writes [object Object], which can't be read back."),
b(3, "Nothing saved yet", "Print 0", ["localStorage.clear();", "const list = JSON.parse(localStorage.getItem(\"todo\"));", "console.log(list.length);"], 1, "const list = JSON.parse(localStorage.getItem(\"todo\")) || [];", "0", "getItem gives null for a missing key, and null has no length. Fall back to []."),
s(2, "Round trip", "Print 3", ["const scores = [1, 2];", "scores.push(3);", "const text = JSON.stringify(scores);", "console.log(JSON.parse(text).length);"], "3", "Change the data before turning it into text."),
], "");
})();
