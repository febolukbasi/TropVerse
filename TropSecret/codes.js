/* TropSecret codes: the tables and ciphers, with no page code, so dev/tropsecret/check.js can test them.
   Checked against: ITU-R M.1677-1 (Morse), NATO's own alphabet (Alfa … Zulu), UEB grade 1 braille,
   the standard flag semaphore positions, and Enigma I with its 1930 manual test message. */
(function (root) {
  "use strict";
  const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const pairs = (s) => Object.fromEntries(s.split(" ").map((p) => [p[0], p.slice(1)]));
  const flip = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k]));
  const plain = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const mod = (n, m) => ((n % m) + m) % m;

  /* ---- Morse ---- */
  const MORSE = pairs("A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----. 0----- ..-.-.- ,--..-- :---... ?..--.. '.----. --....- /-..-. (-.--. )-.--.- \".-..-. =-...- +.-.-. @.--.-.");
  const UNMORSE = flip(MORSE);
  // words are split by " / ", letters by a space
  const toMorse = (t) => plain(t).toUpperCase().trim().split(/\s+/).map((w) => [...w].map((c) => MORSE[c]).filter(Boolean).join(" ")).filter(Boolean).join(" / ");
  const fromMorse = (t) => String(t).replace(/[·•]/g, ".").replace(/[−–—_]/g, "-").trim().split(/\s*[\/|]\s*|\s{3,}/).map((w) => w.split(/\s+/).filter(Boolean).map((s) => UNMORSE[s] || "?").join("")).join(" ");

  /* ---- binary (UTF-8, eight bits a byte) ---- */
  const toBinary = (t) => [...new TextEncoder().encode(t)].map((b) => b.toString(2).padStart(8, "0")).join(" ");
  const fromBinary = (s) => {
    const bits = String(s).replace(/[^01]/g, ""), out = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2));
    return new TextDecoder().decode(new Uint8Array(out));
  };

  /* ---- NATO ---- */
  const NATO = "Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu".split(" ");
  const DIGITS = "Zero One Two Three Four Five Six Seven Eight Nine".split(" ");
  const toNato = (t) => plain(t).toUpperCase().trim().split(/\s+/).map((w) => [...w].map((c) => NATO[AZ.indexOf(c)] || DIGITS["0123456789".indexOf(c)]).filter(Boolean).join(" ")).join(" / ");
  const fromNato = (t) => String(t).trim().split(/\s*\/\s*/).map((w) => w.split(/\s+/).filter(Boolean).map((x) => {
    const low = x.toLowerCase().replace("alpha", "alfa").replace("juliet", "juliett").replace("juliettt", "juliett").replace("xray", "x-ray");
    const i = NATO.findIndex((n) => n.toLowerCase() === low), d = DIGITS.findIndex((n) => n.toLowerCase() === low);
    return i >= 0 ? AZ[i] : d >= 0 ? String(d) : "?";
  }).join("")).join(" ");

  /* ---- Greek: [capital, small, name] ---- */
  const GREEK = "Αα:Alpha Ββ:Beta Γγ:Gamma Δδ:Delta Εε:Epsilon Ζζ:Zeta Ηη:Eta Θθ:Theta Ιι:Iota Κκ:Kappa Λλ:Lambda Μμ:Mu Νν:Nu Ξξ:Xi Οο:Omicron Ππ:Pi Ρρ:Rho Σσ:Sigma Ττ:Tau Υυ:Upsilon Φφ:Phi Χχ:Chi Ψψ:Psi Ωω:Omega".split(" ").map((x) => [x[0], x[1], x.slice(3)]);

  /* ---- Braille (grade 1: one letter, one cell). Dots 1-3 are the left column, 4-6 the right ---- */
  const DOTS = pairs("a1 b12 c14 d145 e15 f124 g1245 h125 i24 j245 k13 l123 m134 n1345 o135 p1234 q12345 r1235 s234 t2345 u136 v1236 w2456 x1346 y13456 z1356 ,2 .256 ?236 !235 '3 -36");
  const cell = (dots) => String.fromCharCode(0x2800 + [...dots].reduce((a, d) => a | (1 << (d - 1)), 0));
  const BRAILLE = Object.fromEntries(Object.entries(DOTS).map(([k, v]) => [k, cell(v)]));
  const UNBRAILLE = flip(BRAILLE);
  const NUMSIGN = cell("3456"), LETTERSIGN = cell("56"), CAPSIGN = cell("6"), JA = "jabcdefghi"; // 0 is j, 1 is a …
  const toBraille = (t) => {
    let out = "", num = false;
    for (const c of plain(t)) {
      const d = "0123456789".indexOf(c);
      if (d >= 0) { if (!num) out += NUMSIGN; num = true; out += BRAILLE[JA[d]]; continue; }
      if (/\s/.test(c)) { out += " "; num = false; continue; }
      const low = c.toLowerCase(), b = BRAILLE[low];
      if (!b) continue;
      if (c !== low) out += CAPSIGN;
      else if (num && /[a-j]/.test(low)) out += LETTERSIGN;
      num = false;
      out += b;
    }
    return out;
  };
  const fromBraille = (s) => {
    let out = "", num = false, cap = false;
    for (const c of String(s)) {
      if (c === NUMSIGN) num = true;
      else if (c === LETTERSIGN) num = false;
      else if (c === CAPSIGN) { cap = true; num = false; }
      else if (c === " " || c === "\u2800" || c === "\n") { out += " "; num = false; }
      else {
        const x = UNBRAILLE[c] || "?";
        if (num && JA.includes(x)) out += JA.indexOf(x);
        else { num = false; out += cap ? x.toUpperCase() : x; }
        cap = false;
      }
    }
    return out;
  };

  /* ---- Semaphore, as the person WATCHING sees it: 0 = straight down, then clockwise in steps of 45° ---- */
  const FLAGS = Object.fromEntries("A01 B02 C03 D04 E05 F06 G07 H12 I13 J46 K14 L15 M16 N17 O23 P24 Q25 R26 S27 T34 U35 V47 W56 X57 Y36 Z67".split(" ").map((x) => [x[0], [+x[1], +x[2]]]));
  const NUMERALS = [4, 5]; // the "numbers follow" sign; J means "letters again"

  // returns [position in the hand on the picture's left, position in the hand on its right]
  const side = (p) => (p >= 1 && p <= 3 ? -1 : p >= 5 ? 1 : 0);
  const shoulders = (p, q) => {
    const a = side(p), b = side(q);
    if (a !== b) return a < b ? [p, q] : [q, p];
    if (!a) return [p, q];
    const own = a < 0 ? [2, 3, 1] : [6, 7, 5]; // the hand on that side keeps the first of these
    const [near, far] = own.indexOf(p) < own.indexOf(q) ? [p, q] : [q, p];
    return a < 0 ? [near, far] : [far, near];
  };

  /* ---- Roman numerals, 1 to 3999 ---- */
  const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  const toRoman = (n) => {
    n = Number(n);
    if (!Number.isInteger(n) || n < 1 || n > 3999) return "";
    let out = "";
    for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; }
    return out;
  };
  const fromRoman = (s) => {
    const t = String(s).trim().toUpperCase();
    let n = 0, i = 0;
    for (const [v, r] of ROMAN) while (t.startsWith(r, i)) { n += v; i += r.length; }
    return t && i === t.length && toRoman(n) === t ? n : 0; // 0 = not a proper Roman numeral
  };

  /* ---- classic ciphers ---- */
  const shiftChar = (c, k) => {
    const u = c.toUpperCase(), i = AZ.indexOf(u);
    if (i < 0) return c;
    const out = AZ[mod(i + k, 26)];
    return c === u ? out : out.toLowerCase();
  };
  const caesar = (t, k) => [...String(t)].map((c) => shiftChar(c, k)).join("");
  const atbash = (t) => [...String(t)].map((c) => {
    const u = c.toUpperCase(), i = AZ.indexOf(u);
    return i < 0 ? c : c === u ? AZ[25 - i] : AZ[25 - i].toLowerCase();
  }).join("");
  const vigenere = (t, key, back) => {
    const k = [...plain(key).toUpperCase()].map((c) => AZ.indexOf(c)).filter((i) => i >= 0);
    if (!k.length) return String(t);
    let n = 0;
    return [...String(t)].map((c) => (/[a-z]/i.test(c) ? shiftChar(c, (back ? -1 : 1) * k[n++ % k.length]) : c)).join("");
  };
  // rail fence: write in a zigzag over the rails, then read rail by rail. Spaces count as characters.
  const zigzag = (len, rails) => Array.from({ length: len }, (_, i) => { const c = 2 * rails - 2, p = i % c; return p < rails ? p : c - p; });
  const railOrder = (len, rails) => { const z = zigzag(len, rails); return [...z.keys()].sort((a, b) => z[a] - z[b] || a - b); };
  const rail = (t, rails, back) => {
    const s = [...String(t)];
    if (!(rails >= 2) || s.length < 2) return String(t);
    const order = railOrder(s.length, rails);
    if (!back) return order.map((i) => s[i]).join("");
    const out = [];
    order.forEach((i, n) => { out[i] = s[n]; });
    return out.join("");
  };

  /* ---- Enigma I ---- */
  const ROTORS = {
    I: ["EKMFLGDQVZNTOWYHXUSPAIBRCJ", "Q"], II: ["AJDKSIRUXBLHWTMCQGZNPYFVOE", "E"], III: ["BDFHJLCPRTXVZNYEIWGAKMUSQO", "V"],
    IV: ["ESOVPZJAYQUIRHXLNFTGKDCMWB", "J"], V: ["VZBRGITYUPSDNHLXAWMJQOFECK", "Z"],
  };
  const REFLECTORS = { A: "EJMZALYXVBWFCRQUONTSPIKHGD", B: "YRUHQSLDPXNGOKMIEBFZCWVJAT", C: "FVPJIAOYEDRZXWGCTKUQSBNMHL" };
  // opt: { rotors: ["I","II","III"] left to right, rings: "AAA", start: "AAA", reflector: "B", plugs: "AB CD" }
  function enigma(text, opt) {
    const names = opt.rotors, ring = [...(opt.rings || "AAA")].map((c) => AZ.indexOf(c)), pos = [...(opt.start || "AAA")].map((c) => AZ.indexOf(c));
    const plug = {};
    String(opt.plugs || "").toUpperCase().split(/\s+/).filter((p) => /^[A-Z]{2}$/.test(p) && p[0] !== p[1]).forEach((p) => { if (!plug[p[0]] && !plug[p[1]]) { plug[p[0]] = p[1]; plug[p[1]] = p[0]; } });
    const notch = (i) => AZ.indexOf(ROTORS[names[i]][1]);
    const through = (c, i, back) => {
      const off = pos[i] - ring[i], wire = ROTORS[names[i]][0], x = mod(c + off, 26);
      return mod((back ? wire.indexOf(AZ[x]) : AZ.indexOf(wire[x])) - off, 26);
    };
    let out = "";
    for (const ch of plain(text).toUpperCase()) {
      if (!AZ.includes(ch)) continue;
      // stepping happens before the letter is lit, and the middle wheel can step twice
      if (pos[1] === notch(1)) { pos[0] = mod(pos[0] + 1, 26); pos[1] = mod(pos[1] + 1, 26); }
      else if (pos[2] === notch(2)) pos[1] = mod(pos[1] + 1, 26);
      pos[2] = mod(pos[2] + 1, 26);
      let c = AZ.indexOf(plug[ch] || ch);
      for (const i of [2, 1, 0]) c = through(c, i, false);
      c = AZ.indexOf(REFLECTORS[opt.reflector || "B"][c]);
      for (const i of [0, 1, 2]) c = through(c, i, true);
      out += plug[AZ[c]] || AZ[c];
    }
    return out;
  }

  const api = { AZ, MORSE, toMorse, fromMorse, toBinary, fromBinary, NATO, DIGITS, toNato, fromNato, GREEK, DOTS, BRAILLE, toBraille, fromBraille, FLAGS, NUMERALS, shoulders, toRoman, fromRoman, caesar, atbash, vigenere, rail, enigma, ROTORS, REFLECTORS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CODES = api;
})(typeof window !== "undefined" ? window : globalThis);
