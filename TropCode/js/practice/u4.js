(function () {
const { o, k, b, s } = TropPractice, add = (...a) => TropPractice.add(...a);

add("u4l1", "Errors", [
o(1, "try {\n  throw new Error(\"no\");\n} catch (e) {\n  console.log(e.message);\n}", ["no", "Error", "Error: no", "nothing"], "message holds just the text you passed in."),
o(2, "try {\n  console.log(\"a\");\n  throw new Error();\n  console.log(\"b\");\n} catch (e) {\n  console.log(\"c\");\n}", ["a\nc", "a\nb\nc", "c", "a"], "throw jumps straight to catch, so b is skipped."),
o(3, "function f() {\n  try { return \"try\"; }\n  finally { console.log(\"finally\"); }\n}\nconsole.log(f());", ["finally\ntry", "try\nfinally", "try", "finally"], "finally runs before the function actually hands its value back."),
k(1, "try {\n  null.x;\n} ____ (e) {\n  console.log(\"caught\");\n}", "catch", "caught", "catch handles the error thrown in try."),
k(2, "try {\n  ____ new Error(\"stop\");\n} catch (e) {\n  console.log(e.message);\n}", "throw", "stop", "throw raises the error. return would not."),
b(1, "Show the message", "Print bad input", ["try {", "  throw new Error(\"bad input\");", "} catch (e) {", "  console.log(e.text);", "}"], 3, "  console.log(e.message);", "bad input", "Errors keep their text in message."),
b(3, "Safe parse", "Print 0", ["function read(t) {", "  try { JSON.parse(t); }", "  catch (e) { return 0; }", "}", "console.log(read(\"0\"));"], 1, "  try { return JSON.parse(t); }", "0", "The parsed value was never returned, so the function gave undefined."),
s(2, "Catch and carry on", "Print oops then done", ["try {", "  JSON.parse(\"{\");", "} catch (e) { console.log(\"oops\"); }", "console.log(\"done\");"], "oops\ndone", "After catch finishes, the program continues normally."),
]);

add("u4l2", "?. and ??", [
o(1, "const u = {};\nconsole.log(u.pet?.name);", ["undefined", "null", "an error", "name"], "pet is missing, so ?. stops and gives undefined instead of crashing."),
o(2, "console.log(0 ?? 5, 0 || 5);", ["0 5", "5 5", "0 0", "5 0"], "?? only replaces null and undefined. || also replaces 0."),
o(3, "const d = { a: { b: null } };\nconsole.log(d.a?.b?.c ?? \"none\", d.x?.y.z);", ["none undefined", "null undefined", "none an error", "undefined none"], "Once x is missing, the whole rest of the chain is skipped."),
k(1, "let name = null;\nconsole.log(name ____ \"guest\");", ["??", "||"], "guest", "Both give the fallback for null. ?? is safer when 0 or \"\" are real values."),
k(2, "const o = {};\nconsole.log(o.list____length);", "?.", "undefined", "?. avoids the crash when list is missing."),
b(1, "No crash", "Print undefined", ["const user = { };", "console.log(user.address.city);"], 1, "console.log(user.address?.city);", "undefined", "address is undefined, and reading from it throws."),
b(3, "Keep the zero", "Print 0", ["const settings = { volume: 0 };", "console.log(settings.volume || 50);"], 1, "console.log(settings.volume ?? 50);", "0", "0 is a real volume, but || treats it as missing."),
s(2, "Fill a default", "Print Ana", ["let user;", "user = { name: \"Ana\" };", "const shown = user?.name ?? \"guest\";", "console.log(shown);"], "Ana", "The user must be set before reading from it."),
]);

add("u4l3", "setTimeout", [
o(1, "setTimeout(() => console.log(\"B\"), 10);\nconsole.log(\"A\");", ["A\nB", "B\nA", "A", "B"], "setTimeout only schedules. The next line runs straight away."),
o(2, "setTimeout(() => console.log(1), 30);\nsetTimeout(() => console.log(2), 10);\nconsole.log(3);", ["3\n2\n1", "1\n2\n3", "3\n1\n2", "2\n1\n3"], "3 is immediate, then the shorter delay fires first."),
o(3, "let x = 1;\nsetTimeout(() => console.log(x), 0);\nx = 2;", ["2", "1", "undefined", "nothing"], "Even with 0 ms the function waits for the current code to finish, and then sees the new x."),
k(1, "____(() => console.log(\"later\"), 20);", "setTimeout", "later", "setTimeout runs once after a delay."),
k(2, "const id = setTimeout(() => console.log(\"no\"), 10);\n____(id);\nconsole.log(\"yes\");", "clearTimeout", "yes", "clearTimeout cancels a timer before it fires."),
b(1, "Pass, don't call", "Print wait then go", ["const go = () => console.log(\"go\");", "setTimeout(go(), 20);", "console.log(\"wait\");"], 1, "setTimeout(go, 20);", "wait\ngo", "go() runs immediately. Pass the function without brackets."),
b(3, "Right order", "Print 1 then 2", ["setTimeout(() => console.log(1), 50);", "setTimeout(() => console.log(2), 10);"], 0, "setTimeout(() => console.log(1), 0);", "1\n2", "The delay decides the order, not the position in the code."),
s(2, "Send it later", "Print go!", ["let word = \"go\";", "word += \"!\";", "setTimeout(console.log, 10, word);"], "go!", "The value passed to setTimeout is read right then, so finish building it first."),
]);

add("u4l4", "Promises", [
o(1, "Promise.resolve(3).then(v => console.log(v * 2));", ["6", "3", "a promise", "nothing"], "then receives the value inside the promise."),
o(2, "Promise.resolve(\"b\").then(v => console.log(v));\nconsole.log(\"a\");", ["a\nb", "b\na", "a", "b"], "then always waits for the current code to finish, even if the value is ready."),
o(3, "Promise.reject(new Error(\"x\"))\n  .then(() => console.log(\"ok\"))\n  .catch(e => console.log(e.message))\n  .then(() => console.log(\"after\"));", ["x\nafter", "ok\nafter", "x", "ok\nx"], "A failure skips then, lands in catch, and the chain carries on."),
k(1, "Promise.resolve(1).____(n => console.log(n));", "then", "1", "then runs when the value arrives."),
k(2, "const p = new Promise(res => ____(7));\np.then(v => console.log(v));", "res", "7", "res is the function that delivers the value."),
b(1, "Use the value", "Print 10", ["const p = Promise.resolve(10);", "console.log(String(p));"], 1, "p.then(v => console.log(v));", "10", "The promise itself isn't the number. Wait for it with then."),
b(3, "Keep the chain going", "Print 4", ["Promise.resolve(2)", "  .then(n => { n * 2; })", "  .then(n => console.log(n));"], 1, "  .then(n => n * 2)", "4", "With braces nothing is returned, so the next step gets undefined."),
s(2, "Chain it", "Print 9", ["Promise.resolve(4)", "  .then(n => n * 2)", "  .then(n => n + 1)", "  .then(n => console.log(n));"], "9", "Each step gets the previous result: 4, then 8, then 9."),
]);

add("u4l5", "async and await", [
o(1, "async function f() { return 5; }\nf().then(v => console.log(v));", ["5", "a promise", "undefined", "nothing"], "An async function wraps its result in a promise, and then unwraps it."),
o(2, "async function f() {\n  console.log(1);\n  await null;\n  console.log(3);\n}\nf();\nconsole.log(2);", ["1\n2\n3", "1\n3\n2", "2\n1\n3", "3\n1\n2"], "The function runs until await, then lets the rest of the program go on."),
o(3, "async function f() {\n  try { await Promise.reject(new Error(\"down\")); }\n  catch (e) { return e.message; }\n}\nf().then(v => console.log(v));", ["down", "an error", "undefined", "nothing"], "await turns a rejected promise into a throw, which catch handles."),
k(1, "____ function f() { return 1; }\nf().then(console.log);", "async", "1", "async makes the function return a promise."),
k(2, "async function f() {\n  const v = ____ Promise.resolve(8);\n  console.log(v);\n}\nf();", "await", "8", "await gets the value out of the promise."),
b(1, "Wait for it", "Print 3", ["async function f() {", "  const v = Promise.resolve(2);", "  console.log(v + 1);", "}", "f();"], 1, "  const v = await Promise.resolve(2);", "3", "Without await, v is the promise itself."),
b(3, "All together", "Print 6", ["const get = n => Promise.resolve(n);", "(async () => {", "  const r = await [get(2), get(4)];", "  console.log(r[0] + r[1]);", "})();"], 2, "  const r = await Promise.all([get(2), get(4)]);", "6", "await on a plain array doesn't wait for the promises inside. Use Promise.all."),
s(2, "One step at a time", "Print 3", ["const one = async () => 1;", "const two = one().then(n => n + 1);", "const three = two.then(n => n + 1);", "three.then(n => console.log(n));"], "3", "Each promise is built from the one before it."),
]);

add("u4l6", "fetch", [
o(1, "const r = new Response(\"{\\\"n\\\": 2}\");\nr.json().then(d => console.log(d.n));", ["2", "{\"n\": 2}", "n", "undefined"], "json() reads the body and turns it into an object. A Response is what fetch gives you."),
o(2, "const r = new Response(\"hi\");\nr.text().then(t => console.log(t.length));\nconsole.log(\"sent\");", ["sent\n2", "2\nsent", "sent", "2"], "Reading the body takes time, so it finishes after the next line."),
o(3, "async function f() {\n  const r = new Response(\"[1,2,3]\");\n  const a = await r.json();\n  console.log(a.length, a instanceof Array);\n}\nf();", ["3 true", "7 false", "3 false", "1 true"], "The body text becomes a real array."),
k(1, "const r = new Response(\"{\\\"a\\\":1}\");\nr.____().then(d => console.log(d.a));", "json", "1", "json() parses the body."),
k(2, "async function f() {\n  const r = new Response(\"ok\");\n  console.log(____ r.text());\n}\nf();", "await", "ok", "text() returns a promise, so await it."),
b(1, "Two waits", "Print Lima", ["async function f() {", "  const r = new Response(\"{\\\"city\\\":\\\"Lima\\\"}\");", "  const data = r.json();", "  console.log(data.city);", "}", "f();"], 2, "  const data = await r.json();", "Lima", "json() returns a promise. Without await, city is undefined."),
b(3, "Read it once", "Print 2", ["async function f() {", "  const r = new Response(\"[5,6]\");", "  await r.text();", "  console.log((await r.json()).length);", "}", "f();"], 2, "  // the body can only be read once", "2", "A response body is used up after the first read."),
s(2, "Read the data", "Print 4", ["const r = new Response(\"{\\\"temp\\\":4}\");", "const data = r.json();", "data.then(d => console.log(d.temp));"], "4", "Get the response, read its body, then use the value."),
]);

add("u4l7", "Failed requests", [
o(1, "const r = new Response(\"\", { status: 404 });\nconsole.log(r.ok, r.status);", ["false 404", "true 404", "false 200", "true 200"], "A 404 still gives a response, but ok is false."),
o(2, "const r = new Response(\"\", { status: 201 });\nconsole.log(r.ok);", ["true", "false", "201", "undefined"], "Any status from 200 to 299 counts as ok."),
o(3, "async function f() {\n  try {\n    const r = new Response(\"\", { status: 500 });\n    console.log(\"got \" + r.status);\n  } catch (e) {\n    console.log(\"caught\");\n  }\n}\nf();", ["got 500", "caught", "got 200", "got 500\ncaught"], "A bad status isn't an error on its own, so catch isn't triggered."),
k(1, "const r = new Response(\"\", { status: 200 });\nconsole.log(r.____);", "ok", "true", "ok is true for successful statuses."),
k(2, "const r = new Response(\"\", { status: 403 });\nif (____r.ok) console.log(\"blocked\");", "!", "blocked", "!r.ok means the request didn't succeed."),
b(1, "Check the response", "Print missing", ["const r = new Response(\"\", { status: 404 });", "console.log(r ? \"found\" : \"missing\");"], 1, "console.log(r.ok ? \"found\" : \"missing\");", "missing", "The response object is always truthy. Look at ok."),
b(3, "Turn it into an error", "Print Status 500", ["async function f() {", "  const r = new Response(\"\", { status: 500 });", "  try { if (r.ok) throw new Error(\"Status \" + r.status); }", "  catch (e) { console.log(e.message); }", "}", "f();"], 2, "  try { if (!r.ok) throw new Error(\"Status \" + r.status); }", "Status 500", "The test was backwards: throw when the response is not ok."),
s(2, "Handle it", "Print nope", ["const r = new Response(\"\", { status: 400 });", "const good = r.ok;", "const msg = good ? \"yay\" : \"nope\";", "console.log(msg);"], "nope", "Each line needs the value from the one above."),
]);

add("u4l8", "Web addresses", [
o(1, "console.log(encodeURIComponent(\"a b\"));", ["a%20b", "a+b", "a b", "a_b"], "A space becomes %20."),
o(2, "console.log(encodeURIComponent(\"a&b=c\"));", ["a%26b%3Dc", "a&b=c", "a%20b%20c", "abc"], "& and = have special meaning in addresses, so they're encoded."),
o(3, "const u = new URL(\"https://x.test/s?q=tea&n=2\");\nconsole.log(u.searchParams.get(\"q\"), u.searchParams.get(\"n\") + 1);", ["tea 21", "tea 3", "q 3", "tea 2"], "Values from an address are text, so + 1 joins."),
k(1, "const city = \"New York\";\nconsole.log(____(city));", "encodeURIComponent", "New%20York", "It makes text safe to put in an address."),
k(2, "const id = 7;\nconsole.log(`/users/${id}____page=2`);", "?", "/users/7?page=2", "Options start after a question mark."),
b(1, "Join options", "Print ?a=1&b=2", ["const a = 1, b = 2;", "console.log(`?a=${a}?b=${b}`);"], 1, "console.log(`?a=${a}&b=${b}`);", "?a=1&b=2", "Only the first option follows ?. The rest are joined with &."),
b(3, "Keep the whole search", "Print ?q=salt%20%26%20pepper", ["const q = \"salt & pepper\";", "console.log(\"?q=\" + encodeURI(q));"], 1, "console.log(\"?q=\" + encodeURIComponent(q));", "?q=salt%20%26%20pepper", "encodeURI leaves & alone, which would cut the search in two."),
s(2, "Build the address", "Print /find?q=ice%20tea", ["let q = \"ice tea\";", "q = encodeURIComponent(q);", "const url = \"/find?q=\" + q;", "console.log(url);"], "/find?q=ice%20tea", "Encode the value before putting it into the address."),
]);

add("u4l9", "Loading states", [
o(1, "const s = [];\ns.push(\"Loading\");\nPromise.resolve().then(() => console.log(s.join()));\ns.push(\"Done\");", ["Loading,Done", "Loading", "Done", "nothing"], "The then runs after both pushes, so it sees both."),
o(2, "async function f() {\n  try { console.log(\"try\"); }\n  catch (e) { console.log(\"catch\"); }\n  finally { console.log(\"finally\"); }\n}\nf();", ["try\nfinally", "try\ncatch\nfinally", "try", "finally"], "catch only runs on an error. finally always runs."),
o(3, "let busy = false;\nasync function f() {\n  busy = true;\n  await null;\n  busy = false;\n}\nf();\nconsole.log(busy);", ["true", "false", "undefined", "an error"], "f is paused at await, so busy hasn't been reset yet."),
k(1, "async function f() {\n  try { throw 1; }\n  catch { console.log(\"failed\"); }\n  ____ { console.log(\"end\"); }\n}\nf();", "finally", "failed\nend", "finally runs after success or failure."),
k(2, "let text = \"Loading\";\nconsole.log(text ____ \"…\");", "+", "Loading…", "+ joins the two strings."),
b(1, "Loading comes first", "Print Loading then Hi", ["async function show() {", "  const data = await Promise.resolve(\"Hi\");", "  console.log(data);", "}", "show();"], 1, "  console.log(\"Loading\"); const data = await Promise.resolve(\"Hi\");", "Loading\nHi", "A loading message only helps if it appears before the wait, not after the data."),
b(3, "Always reset", "Print false", ["let busy = true;", "async function f() {", "  try { throw new Error(); busy = false; }", "  catch {}", "  console.log(busy);", "}", "f();"], 3, "  catch { busy = false; }", "false", "The line after throw never runs. Reset in catch or finally."),
s(2, "Show progress", "Print Loading then 3 items", ["let items = [1, 2, 3], text = \"Loading\";", "console.log(text);", "text = items.length + \" items\";", "console.log(text);"], "Loading\n3 items", "Show the loading message before replacing it with the result."),
]);

add("u4l10", "Promise.all", [
o(1, "Promise.all([Promise.resolve(1), Promise.resolve(2)])\n  .then(a => console.log(a.join()));", ["1,2", "2,1", "3", "1"], "You get an array of results in the same order."),
o(2, "const w = (v, ms) => new Promise(r => setTimeout(() => r(v), ms));\nPromise.all([w(\"slow\", 40), w(\"fast\", 5)]).then(a => console.log(a[0]));", ["slow", "fast", "slow,fast", "undefined"], "The order follows your list, not which finished first."),
o(3, "Promise.all([Promise.resolve(1), Promise.reject(new Error(\"bad\"))])\n  .then(() => console.log(\"ok\"))\n  .catch(e => console.log(e.message));", ["bad", "ok", "1", "ok\nbad"], "One failure makes the whole group fail."),
k(1, "Promise.____([1, 2, 3]).then(a => console.log(a.length));", "all", "3", "all waits for every item."),
k(2, "const get = n => Promise.resolve(n * 2);\nPromise.all([1, 2].____(get)).then(a => console.log(a.join()));", "map", "2,4", "map makes one promise for each number."),
b(1, "One list", "Print 2", ["const a = Promise.resolve(1), b = Promise.resolve(2);", "Promise.all(a, b).then(r => console.log(r.length));"], 1, "Promise.all([a, b]).then(r => console.log(r.length));", "2", "all takes a single array, not several arguments."),
b(3, "Unpack the results", "Print 5", ["const get = v => Promise.resolve(v);", "Promise.all([get(2), get(3)]).then((a, b) => console.log(a + b));"], 1, "Promise.all([get(2), get(3)]).then(([a, b]) => console.log(a + b));", "5", "then receives one array. Destructure it with square brackets."),
s(2, "Total price", "Print 12", ["const price = n => Promise.resolve(n);", "const jobs = [price(5), price(7)];", "Promise.all(jobs).then(p =>", "  console.log(p[0] + p[1]));"], "12", "Make the helper, start the jobs, then wait for them together."),
]);
})();
