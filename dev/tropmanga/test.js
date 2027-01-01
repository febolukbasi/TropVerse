// node dev/tropmanga/test.js
const assert = require("assert");
const D = require("../../TropManga/draw.js");
assert.deepStrictEqual(D.size(99999, 99999), { w: 4000, h: 3000 });
assert.deepStrictEqual(D.size("x", null), { w: 1000, h: 200 });
for (const name in D.LAYOUTS) for (const p of D.layout(name, 1000, 1414)) assert(p.x >= 0 && p.y >= 0 && p.x + p.w <= 1000 && p.y + p.h <= 1414, name);
assert.strictEqual(D.element({ k: "script" }), null);
assert.strictEqual(D.element({ k: "panel", img: "https://evil.example/x.png" }).img, "");
assert.strictEqual(D.element({ k: "panel", color: "red;}" }).color, "#111111");
assert.deepStrictEqual(D.chapters("# One\nhello\n\nChapter 2\nbye"), [{ title: "One", text: "hello" }, { title: "Chapter 2", text: "bye" }]);
assert.deepStrictEqual(D.chapters(""), [{ title: "", text: "" }]);
console.log("ok");
