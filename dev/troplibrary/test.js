// node dev/troplibrary/test.js
const assert = require("assert");
const D = require("../../TropLibrary/draw.js");
assert.deepStrictEqual(D.size(99999, 99999), { w: 4000, h: 3000 });
assert.deepStrictEqual(D.size("x", null), { w: 1000, h: 200 });
for (const name in D.LAYOUTS) for (const p of D.layout(name, 1000, 1414)) assert(p.x >= 0 && p.y >= 0 && p.x + p.w <= 1000 && p.y + p.h <= 1414, name);
assert.strictEqual(D.element({ k: "script" }), null);
assert.strictEqual(D.element({ k: "panel", img: "https://evil.example/x.png" }).img, "");
assert.strictEqual(D.element({ k: "panel", color: "red;}" }).color, "#111111");
assert.deepStrictEqual(D.chapters("# One\nhello\n\nChapter 2\nbye"), [{ title: "One", text: "hello" }, { title: "Chapter 2", text: "bye" }]);
assert.deepStrictEqual(D.chapters(""), [{ title: "", text: "" }]);
const px = new Uint8ClampedArray([200, 100, 50, 255]);
assert.deepStrictEqual([...D.tune(px.slice(), 1, 1, 1)], [200, 100, 50, 255]);
const grey = D.tune(px.slice(), 1, 1, 0); assert(grey[0] === grey[1] && grey[1] === grey[2]);
// a black line down the middle of a 3x1 picture stops the fill
assert.deepStrictEqual([...D.flood([255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255], 3, 1, 0, 0, 40)], [1, 0, 0]);
assert.strictEqual(D.element({ k: "image", img: "javascript:1", cl: 9 }).cl, .45);
assert.deepStrictEqual(D.sortFiles(["Naru ch10 p1.png", "Naru ch2 p1.png", "Solo_003.jpg", "1.png"]).map((g) => [g.title, g.names.length]), [["", 1], ["Naru", 2], ["Solo", 1]]);
assert.strictEqual(D.sortFiles(["Naru ch10 p1.png", "Naru ch2 p1.png"])[0].names[0], "Naru ch2 p1.png");
assert.strictEqual(D.sortFiles(["Book/ch2/1.png", "Book/ch1/1.png"])[0].names[0], "Book/ch1/1.png");
assert.strictEqual(D.guessType("My Webtoon"), "manhwa");
// a zip made by hand: one stored file
const zip = require("zlib"), file = Buffer.from("hi"), nm = Buffer.from("a.txt");
const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50); local.writeUInt16LE(8, 8); local.writeUInt16LE(nm.length, 26);
const packed = zip.deflateRawSync(file), cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50); cd.writeUInt16LE(8, 10); cd.writeUInt32LE(packed.length, 20); cd.writeUInt32LE(2, 24); cd.writeUInt16LE(nm.length, 28);
const eocd = Buffer.alloc(22); eocd.writeUInt32LE(0x06054b50); eocd.writeUInt16LE(1, 10); eocd.writeUInt32LE(30 + nm.length + packed.length, 16);
const z = Buffer.concat([local, nm, packed, cd, nm, eocd]);
D.unzip(z.buffer.slice(z.byteOffset, z.byteOffset + z.length)).then(async (f) => { assert.strictEqual(f[0].name, "a.txt"); assert.strictEqual(await f[0].blob.text(), "hi"); console.log("ok"); });
// every free library work has its files and a credit
const fs = require("fs"), dir = __dirname + "/../../TropLibrary/";
global.window = {}; require(dir + "library.js");
for (const w of window.TropFreeLibrary) {
  assert(w.author && w.licence && /^https:\/\//.test(w.source), w.id);
  for (const f of [w.cover, w.file, ...(w.pages || [])].filter(Boolean)) assert(fs.existsSync(dir + f), f);
  if (w.type === "novel") assert(D.chapters(fs.readFileSync(dir + w.file, "utf8")).length > 5, w.id);
  else assert(w.pages.length > 2, w.id);
}
