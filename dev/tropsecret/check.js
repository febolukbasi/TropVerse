/* node dev/tropsecret/check.js : every code both ways, plus published test messages. */
const assert = require("node:assert");
const C = require("../../TropSecret/codes.js");
const A = C.AZ;
const text = "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG 0123456789";
assert.strictEqual(C.fromMorse(C.toMorse(text)), text);
assert.strictEqual(C.toMorse("SOS"), "... --- ...");
assert.strictEqual(new Set(Object.values(C.MORSE)).size, Object.keys(C.MORSE).length);
assert.strictEqual(C.fromBinary(C.toBinary("Hi 🙂 é 9")), "Hi 🙂 é 9");
assert.strictEqual(C.toBinary("A"), "01000001");
assert.strictEqual(C.fromNato(C.toNato(text)), text);
assert.strictEqual(C.NATO.length, 26);
C.NATO.forEach((n, i) => assert.strictEqual(n[0], A[i]));
assert.strictEqual(C.GREEK.length, 24);
const br = "Agent 47, meet at 9a. Go!";
assert.strictEqual(C.fromBraille(C.toBraille(br)), br);
assert.strictEqual(new Set(Object.values(C.BRAILLE)).size, Object.keys(C.BRAILLE).length);
assert.strictEqual(Object.keys(C.FLAGS).join("").split("").sort().join(""), A);
assert.strictEqual(new Set(Object.values(C.FLAGS).map((p) => [...p].sort().join())).size, 26);
// which hand holds which flag, as watched: H, I, O across from the right hand of the picture; W, X, Z from the left
const hands = (l) => C.shoulders(...C.FLAGS[l]).join("");
assert.deepStrictEqual("AEHIOWXZ".split("").map(hands), ["10", "05", "21", "31", "23", "56", "57", "76"]);
for (let n = 1; n < 4000; n++) assert.strictEqual(C.fromRoman(C.toRoman(n)), n);
assert.deepStrictEqual([C.toRoman(1994), C.toRoman(2026), C.fromRoman("IIII")], ["MCMXCIV", "MMXXVI", 0]);
assert.strictEqual(C.caesar("Attack at dawn", 3), "Dwwdfn dw gdzq");
assert.strictEqual(C.atbash(C.atbash(text)), text);
assert.strictEqual(C.vigenere("ATTACKATDAWN", "LEMON"), "LXFOPVEFRNHR");
assert.strictEqual(C.vigenere(C.vigenere("Meet me, Fox.", "Owl"), "Owl", true), "Meet me, Fox.");
assert.strictEqual(C.rail("WEAREDISCOVEREDFLEEATONCE", 3), "WECRLTEERDSOEEFEAOCAIVDEN");
for (let r = 2; r <= 6; r++) for (let len = 0; len < 40; len++) { const s = text.slice(0, len); assert.strictEqual(C.rail(C.rail(s, r), r, true), s); }
const basic = { rotors: ["I", "II", "III"], rings: "AAA", start: "AAA", reflector: "B" };
assert.strictEqual(C.enigma("AAAAA", basic), "BDZGO");
// the test message from the 1930 Enigma manual (cryptocellar.org/enigma/e-message-1930.html)
const manual = { rotors: ["II", "I", "III"], rings: "XMV", start: "ABL", reflector: "A", plugs: "AM FI NV PS TU WZ" };
const cipher = "GCDSE AHUGW TQGRK VLFGX UCALX VYMIG MMNMF DXTGN VHVRM MEVOU YFZSL RHDRR XFJWC FHUHM UNZEF RDISI KBGPM YVXUZ".replace(/ /g, "");
assert.strictEqual(C.enigma(cipher, manual), "FEINDLIQEINFANTERIEKOLONNEBEOBAQTETXANFANGSUEDAUSGANGBAERWALDEXENDEDREIKMOSTWAERTSNEUSTADT");
assert.strictEqual(C.enigma(C.enigma(text, manual), manual), text.replace(/[^A-Z]/g, ""));
// detective cases: each has one culprit, real proof clues, a reason against every other suspect, and codes that decode
const CASES = require("../../TropSecret/cases.js");
const read = {
  "Morse code": C.fromMorse, "NATO alphabet": C.fromNato, Binary: C.fromBinary, Atbash: C.atbash, Braille: C.fromBraille, "Flag semaphore": (s) => s,
  "Caesar shift": (s, k) => C.caesar(s, -(k || 4)), "Vigenère": (s, k) => C.vigenere(s, k || "ORLAU", true), "Rail fence": (s, k) => C.rail(s, k || 3, true),
  Enigma: (s, k) => C.enigma(s, Object.assign({ reflector: "B" }, k || { rotors: ["II", "IV", "I"], start: "FOX" })),
  "Roman numerals": (s) => s.split(" · ").map(C.fromRoman).join(" "),
};
assert.strictEqual(new Set(CASES.map((k) => k.id)).size, CASES.length);
for (const k of CASES) {
  const ids = k.clues.map((c) => c.id);
  assert.strictEqual(new Set(ids).size, ids.length, k.id);
  assert.ok(k.suspects.some((s) => s.id === k.culprit), k.id);
  k.proof.forEach((p) => assert.ok(ids.includes(p), k.id + " " + p));
  k.suspects.forEach((s) => assert.strictEqual(!!s.wrong, s.id !== k.culprit, k.id + " " + s.id));
  k.clues.filter((c) => c.code).forEach((c) => assert.strictEqual(read[c.code.kind](c.code.show, c.code.key), c.code.plain, k.id + " " + c.id));
}
if (require.main === module) console.log("codes.js: all checks pass");
