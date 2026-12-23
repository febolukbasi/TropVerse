/* TropSecret spy school: one lesson per alphabet or code. Needs codes.js and app.js. */
(() => {
  "use strict";
  const C = window.CODES, TS = window.TS;
  const { el, btn, card, esc, rand, pick, shuffle, quiz } = TS;
  const AZ = C.AZ, LETTERS = [...AZ];
  const WORDS = "AGENT SECRET CODE SPY HIDDEN SIGNAL MIDNIGHT ESCAPE BRIDGE HARBOUR TOWER KEY MAP CLUE NIGHT TRAIN FOX OWL RAVEN SAFE DOCK MUSEUM PARK SILVER".split(" ");
  const choices = (answer, pool, n = 4) => shuffle([answer, ...shuffle([...new Set(pool)].filter((x) => x !== answer)).slice(0, n - 1)]);
  const add = (box, html, cls) => { const c = card(html, cls); box.append(c); return c; };
  const table = (rows, cls) => `<div class="ts-chart ${cls || ""}">${rows.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div>`;
  const AREA = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';

  /* two boxes that translate into each other */
  function translator(box, o) {
    const c = add(box, `<h3>${o.title || "Translator"}</h3>${o.note ? `<p class="tv-small">${o.note}</p>` : ""}<div class="ts-set"></div>
      <label>Ordinary text<textarea class="tv-input" rows="2" ${AREA} data-plain></textarea></label>
      <label>${o.label}<textarea class="tv-input ts-code" rows="3" ${AREA} data-code></textarea></label><div class="ts-extra"></div>`, "ts-tr");
    const p = c.querySelector("[data-plain]"), k = c.querySelector("[data-code]"), extra = c.querySelector(".ts-extra");
    let last = p;
    const run = () => {
      if (last === p) k.value = o.enc(p.value); else p.value = o.dec(k.value);
      if (o.draw) o.draw(extra, p.value, k.value);
    };
    p.addEventListener("input", () => { last = p; run(); });
    k.addEventListener("input", () => { last = k; run(); });
    p.value = o.start || "Meet at midnight";
    run();
    return { run, plain: p, code: k, set: c.querySelector(".ts-set"), card: c };
  }

  /* ---- Morse sound and light ---- */
  let audio = null, playing = 0;
  const UNIT = 0.2; // seconds; a dot every 0.4 s at most, so the lamp never flashes fast
  function stopMorse() { playing++; if (audio) { audio.close().catch(() => {}); audio = null; } document.querySelectorAll(".ts-lamp.is-on").forEach((l) => l.classList.remove("is-on")); }
  function playMorse(code, lamp, sound) {
    stopMorse();
    const me = playing, on = [];
    let t = 0.1;
    for (const c of code) {
      if (c === "." || c === "-") { const len = c === "." ? UNIT : 3 * UNIT; on.push([t, len]); t += len + UNIT; }
      else if (c === " ") t += 2 * UNIT; // 3 units between letters
      else if (c === "/") t += 0;        // " / " comes to 7 units between words
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (sound && Ctx) {
      audio = new Ctx();
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = 600; gain.gain.value = 0;
      osc.connect(gain).connect(audio.destination);
      for (const [at, len] of on) { gain.gain.setTargetAtTime(0.25, at, 0.005); gain.gain.setTargetAtTime(0, at + len, 0.005); }
      osc.start(); osc.stop(t + 0.3);
    }
    if (lamp) on.forEach(([at, len]) => {
      setTimeout(() => { if (me === playing) lamp.classList.add("is-on"); }, at * 1000);
      setTimeout(() => { if (me === playing) lamp.classList.remove("is-on"); }, (at + len) * 1000);
    });
  }

  /* ---- drawings ---- */
  const cellSvg = (ch) => {
    const bits = ch.charCodeAt(0) - 0x2800;
    return `<svg class="ts-cell" viewBox="0 0 22 32" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${i < 3 ? 6 : 16}" cy="${6 + (i % 3) * 10}" r="${bits & (1 << i) ? 4 : 1.5}" class="${bits & (1 << i) ? "on" : ""}"/>`).join("")}</svg>`;
  };
  const dotsOf = (ch) => [1, 2, 3, 4, 5, 6].filter((d) => (ch.charCodeAt(0) - 0x2800) & (1 << (d - 1))).join(" ");
  /* which hand (left or right of the picture) holds which position. When both flags are on the same side,
     one arm reaches across the body: straight out is never the one that crosses, and A to C style low/high pairs
     follow the standard chart (see dev/tropsecret/check.js). */
  const shoulders = C.shoulders;
  const flagSvg = (arms, label) => {
    const arm = (p, side) => {
      const a = (p * Math.PI) / 4, sx = 60 + side * 7, x = sx - Math.sin(a) * 38, y = 52 + Math.cos(a) * 38;
      return `<line x1="${sx}" y1="52" x2="${x}" y2="${y}" class="arm"/><g transform="translate(${x} ${y}) rotate(${p * 45})"><rect x="-9" y="0" width="18" height="18" fill="#f4c430"/><path d="M-9 0h18l-18 18z" fill="#d7263d"/></g>`;
    };
    const [l, r] = shoulders(arms[0], arms[1]);
    return `<svg class="ts-flag" viewBox="0 -5 120 125" role="img" aria-label="${label || "A person holding two flags"}">${arm(l, -1)}${arm(r, 1)}<circle cx="60" cy="34" r="9"/><path d="M60 45v32M60 77l-10 28M60 77l10 28" class="arm"/></svg>`;
  };
  const flagArms = (l) => C.FLAGS[l];
  const CLOCK = ["down", "low left", "left", "high left", "up", "high right", "right", "low right"];

  /* ---- the lessons ---- */
  const LESSONS = [
    { id: "morse", group: "Alphabets and signals", name: "Morse code", blurb: "Dots and dashes, with sound and light.", render(box) {
      add(box, `<h3>How it works</h3><p>Every letter is a pattern of short signals (dots) and long ones (dashes). A dash lasts three dots. Leave one dot of silence inside a letter, three between letters and seven between words. Here a space separates letters and <b>/</b> separates words.</p><p style="margin:0">Start with the easy ones: <b>E</b> is <code>.</code>, <b>T</b> is <code>-</code>, and the famous distress call <b>SOS</b> is <code>... --- ...</code>, sent without pauses between the letters.</p>`);
      let lamp;
      const tr = translator(box, { label: "Morse ( . - and / )", enc: C.toMorse, dec: C.fromMorse, start: "SOS" });
      tr.card.querySelector(".ts-extra").innerHTML = '<div class="ts-play"><span class="ts-lamp" aria-hidden="true"></span><label class="tv-check"><input type="checkbox" checked data-s> Sound</label><label class="tv-check"><input type="checkbox" checked data-l> Light</label></div>';
      const bar = tr.card.querySelector(".ts-play");
      lamp = bar.firstChild;
      bar.prepend(btn("▶ Play", "tv-btn--primary", () => playMorse(tr.code.value, bar.querySelector("[data-l]").checked ? lamp : null, bar.querySelector("[data-s]").checked)), btn("Stop", "", stopMorse));
      TS.onLeave(stopMorse);
      const chart = add(box, `<h3>Chart</h3><p class="tv-small">Tap one to hear it.</p><div class="ts-chart"></div>`);
      Object.entries(C.MORSE).forEach(([k, v]) => { const b = btn(`<b>${esc(k)}</b><span class="ts-mono">${v}</span>`, "", () => playMorse(v, lamp, true)); chart.querySelector(".ts-chart").append(b); });
      quiz(add(box, "", "ts-quiz"), { id: "l:morse", title: "Practice: read and listen", what: "Morse code", make: (i) => {
        const l = pick(LETTERS), m = C.MORSE[l];
        if (i % 3 === 0) return { q: `<p>Which letter is <span class="ts-big ts-mono">${m}</span> ?</p>`, a: l, options: choices(l, LETTERS) };
        if (i % 3 === 1) return { q: `<p>Which is the Morse for <span class="ts-big">${l}</span> ?</p>`, a: m, options: choices(m, LETTERS.map((x) => C.MORSE[x])) };
        return { q: `<p>Listen and watch. Which letter is it?</p><span class="ts-lamp" aria-hidden="true"></span>`, a: l, options: choices(l, LETTERS),
          setup: (n) => n.append(btn("▶ Play", "", () => playMorse(m, n.querySelector(".ts-lamp"), true))) };
      } });
    } },
    { id: "binary", group: "Alphabets and signals", name: "Binary", blurb: "How computers write everything with 0 and 1.", render(box) {
      add(box, `<h3>How it works</h3><p>Binary has only two digits, 0 and 1. Each place is worth double the one to its right: 128, 64, 32, 16, 8, 4, 2, 1. Add up the places that show a 1. So <code>00000101</code> is 4 + 1 = 5.</p><p style="margin:0">Eight digits make a <b>byte</b>. In computers the letter A is the number 65: <code>01000001</code>.</p>`);
      const c = add(box, `<h3>Switches</h3><div class="ts-bits"></div><p class="ts-big" role="status"></p>`);
      let value = 5;
      const paint = () => { c.querySelector("[role=status]").textContent = `= ${value}`; [...c.querySelector(".ts-bits").children].forEach((b, i) => { const on = (value >> (7 - i)) & 1; b.innerHTML = `<b>${on}</b><small>${128 >> i}</small>`; b.setAttribute("aria-pressed", !!on); b.setAttribute("aria-label", `${128 >> i}: ${on ? "on" : "off"}`); }); };
      for (let i = 0; i < 8; i++) c.querySelector(".ts-bits").append(btn("", "", () => { value ^= 128 >> i; paint(); }));
      paint();
      translator(box, { label: "Binary", enc: C.toBinary, dec: C.fromBinary, start: "Spy" });
      quiz(add(box, "", "ts-quiz"), { id: "l:binary", what: "Binary", make: (i) => {
        const n = 1 + rand(i < 5 ? 15 : 63), b = n.toString(2).padStart(8, "0");
        if (i % 2) return { q: `<p>Write <span class="ts-big">${n}</span> in binary.</p>`, a: b, options: choices(b, [n ^ 1, n ^ 2, n ^ 4, n + 1, n * 2].map((x) => x.toString(2).padStart(8, "0"))) };
        return { q: `<p>What number is <span class="ts-big ts-mono">${b}</span> ?</p>`, a: String(n) };
      } });
    } },
    { id: "nato", group: "Alphabets and signals", name: "NATO alphabet", blurb: "Alfa, Bravo, Charlie: spell it so nobody mishears.", render(box) {
      add(box, `<h3>How it works</h3><p style="margin:0">Pilots, sailors and soldiers spell letter by letter with a word for each letter, so “B” and “D” can't be mixed up on a crackly radio. The official spellings are <b>Alfa</b> and <b>Juliett</b>, written that way so speakers of other languages say them right.</p>`);
      add(box, `<h3>Chart</h3>${table(LETTERS.map((l, i) => [l, C.NATO[i]]))}`);
      translator(box, { label: "Spelled out", enc: C.toNato, dec: C.fromNato, start: "Fox 7" });
      quiz(add(box, "", "ts-quiz"), { id: "l:nato", what: "NATO alphabet", make: (i) => {
        const k = rand(26);
        return i % 2 ? { q: `<p>Type the NATO word for <span class="ts-big">${AZ[k]}</span></p>`, a: C.NATO[k] }
          : { q: `<p>Which is the NATO word for <span class="ts-big">${AZ[k]}</span> ?</p>`, a: C.NATO[k], options: choices(C.NATO[k], [...C.NATO, "Able", "Baker", "Apple", "Sugar", "Peter", "Zebra"].filter((w) => w === C.NATO[k] || w[0] === AZ[k] || rand(3) === 0).concat(C.NATO)) };
      } });
    } },
    { id: "greek", group: "Alphabets and signals", name: "Greek alphabet", blurb: "Alpha, beta, gamma: all 24 letters.", render(box) {
      add(box, `<h3>How it works</h3><p style="margin:0">The Greek alphabet has 24 letters, from alpha to omega. It gave us the word “alphabet”, and you meet its letters in maths and science: π (pi) is one. At the end of a word the small sigma is written <b>ς</b>.</p>`);
      add(box, `<h3>Chart</h3>${table(C.GREEK.map(([u, l, n], i) => [`${u} ${l}`, `${i + 1}. ${n}`]))}`);
      quiz(add(box, "", "ts-quiz"), { id: "l:greek", what: "Greek alphabet", make: (i) => {
        const k = rand(24), [u, l, n] = C.GREEK[k];
        if (i % 3 === 0) return { q: `<p>What is this letter called? <span class="ts-big">${l}</span></p>`, a: n, options: choices(n, C.GREEK.map((g) => g[2])) };
        if (i % 3 === 1) return { q: `<p>Which letter is <span class="ts-big">${n}</span> ?</p>`, a: l, options: choices(l, C.GREEK.map((g) => g[1])) };
        const a = rand(23);
        return { q: `<p>Which letter comes after <span class="ts-big">${C.GREEK[a][2]}</span> ?</p>`, a: C.GREEK[a + 1][2], options: choices(C.GREEK[a + 1][2], C.GREEK.map((g) => g[2]).filter((x) => x !== C.GREEK[a][2])) };
      } });
    } },
    { id: "braille", group: "Alphabets and signals", name: "Braille", blurb: "Letters you read with your fingertips.", render(box) {
      add(box, `<h3>How it works</h3><p>Braille was invented by Louis Braille in France in the 1820s. Each character is a cell of six raised dots, two across and three down. The left column is dots 1, 2, 3 and the right is 4, 5, 6.</p><p style="margin:0">A to J use only the top four dots. K to T are the same again plus dot 3. Numbers use a “number sign” followed by the letters A to J (1 to 9, then 0). This is letter-by-letter braille (grade 1); everyday English braille also uses many short forms.</p>`);
      add(box, `<h3>Chart</h3>${table(LETTERS.map((l) => [l, cellSvg(C.BRAILLE[l.toLowerCase()]) + `<small>${dotsOf(C.BRAILLE[l.toLowerCase()])}</small>`]))}`);
      translator(box, { label: "Braille", enc: C.toBraille, dec: C.fromBraille, start: "Agent 7", draw: (x, p, k) => { x.innerHTML = `<div class="ts-cells" aria-hidden="true">${[...k].slice(0, 200).map((ch) => (ch === " " ? "<i></i>" : cellSvg(ch))).join("")}</div>`; } });
      quiz(add(box, "", "ts-quiz"), { id: "l:braille", what: "Braille", make: () => {
        const l = pick(LETTERS);
        return { q: `<p>Which letter is this?</p>${cellSvg(C.BRAILLE[l.toLowerCase()])}<span class="ts-sr">Dots ${dotsOf(C.BRAILLE[l.toLowerCase()])}</span>`, a: l, options: choices(l, LETTERS) };
      } });
    } },
    { id: "semaphore", group: "Alphabets and signals", name: "Flag semaphore", blurb: "Spell words by holding two flags.", render(box) {
      add(box, `<h3>How it works</h3><p>The signaller holds a flag in each hand, and where the two arms point gives the letter. Sailors used it to talk between ships within sight of each other.</p><p style="margin:0">The pictures show what <b>you see</b> when the signaller faces you. For numbers, first send the “numbers” sign; then A to I mean 1 to 9 and K means 0. Send J to go back to letters.</p>`);
      const names = (l) => flagArms(l).map((p) => CLOCK[p]).join(" and ");
      add(box, `<h3>Chart</h3><div class="ts-flags">${LETTERS.map((l) => `<figure>${flagSvg(flagArms(l), `${l}: flags ${names(l)}`)}<figcaption>${l}</figcaption></figure>`).join("")}<figure>${flagSvg(C.NUMERALS, "Numbers follow")}<figcaption>Numbers</figcaption></figure></div>`);
      const c = add(box, `<h3>Watch a message</h3><label>Word<input class="tv-input" maxlength="40" ${AREA} value="SPY"></label><div class="ts-watch"></div><p class="ts-big" role="status"></p><div class="ts-row"></div>`);
      const input = c.querySelector("input");
      let i = 0;
      const show = () => {
        const s = input.value.toUpperCase().replace(/[^A-Z ]/g, ""), ch = s[i] || "";
        c.querySelector(".ts-watch").innerHTML = flagSvg(C.FLAGS[ch] || [0, 0], C.FLAGS[ch] ? `Flags ${names(ch)}` : "Flags down, a space");
        c.querySelector("[role=status]").textContent = s ? `${i + 1} of ${s.length}: ${ch === " " ? "space" : ch}` : "Type a word";
      };
      input.addEventListener("input", () => { i = 0; show(); });
      const step = (d) => { const n = input.value.replace(/[^a-z ]/gi, "").length; if (n) i = (i + d + n) % n; show(); };
      c.querySelector(".ts-row").append(btn("← Back", "", () => step(-1)), btn("Next →", "tv-btn--primary", () => step(1)));
      show();
      quiz(add(box, "", "ts-quiz"), { id: "l:semaphore", what: "Flag semaphore", make: () => {
        const l = pick(LETTERS);
        return { q: `<p>Which letter is being signalled?</p>${flagSvg(flagArms(l), `Flags ${names(l)}`)}`, a: l, options: choices(l, LETTERS) };
      } });
    } },
    { id: "roman", group: "Alphabets and signals", name: "Roman numerals", blurb: "Read the numbers on clocks and monuments.", render(box) {
      add(box, `<h3>How it works</h3><p>I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Write the biggest first and add them up: LXVI is 66.</p><p style="margin:0">A smaller one in front of a bigger one is taken away, but only these: IV 4, IX 9, XL 40, XC 90, CD 400, CM 900. So 1994 is MCMXCIV.</p>`);
      translator(box, { label: "Roman numeral", enc: (t) => C.toRoman(t.trim()) , dec: (t) => (C.fromRoman(t) ? String(C.fromRoman(t)) : ""), start: "2026", note: "Type a whole number from 1 to 3999 in the first box, or a numeral in the second." });
      quiz(add(box, "", "ts-quiz"), { id: "l:roman", what: "Roman numerals", make: (i) => {
        const n = 1 + rand(i < 4 ? 30 : i < 7 ? 200 : 2100);
        return i % 2 ? { q: `<p>Write <span class="ts-big">${n}</span> in Roman numerals.</p>`, a: C.toRoman(n) } : { q: `<p>What number is <span class="ts-big">${C.toRoman(n)}</span> ?</p>`, a: String(n) };
      } });
    } },

    { id: "caesar", group: "Secret codes", name: "Caesar shift", blurb: "Julius Caesar's trick: slide the alphabet.", render(box) {
      add(box, `<h3>How it works</h3><p>Move every letter the same number of places along the alphabet. With a shift of 3, A becomes D, B becomes E, and Z wraps round to C. Julius Caesar is said to have used a shift of three.</p><p style="margin:0"><b>To crack it</b>, try all 25 shifts until one makes sense. That's why it is a game today, not a way to protect anything.</p>`);
      let k = 3;
      const tr = translator(box, { label: "Coded", enc: (t) => C.caesar(t, k), dec: (t) => C.caesar(t, -k), draw: (x) => { x.innerHTML = `<div class="ts-wheel ts-mono" aria-hidden="true"><div>${AZ}</div><div>${C.caesar(AZ, k)}</div></div>`; } });
      tr.set.innerHTML = `<label>Shift <b data-n>3</b><input type="range" min="1" max="25" value="3"></label>`;
      tr.set.querySelector("input").addEventListener("input", (e) => { k = +e.target.value; tr.set.querySelector("[data-n]").textContent = k; tr.run(); });
      const crack = add(box, `<h3>Code breaker</h3><p class="tv-small">Paste a Caesar message to see every possible shift.</p><input class="tv-input" ${AREA} aria-label="Coded message to crack" placeholder="Coded message"><ol class="ts-all ts-mono"></ol>`);
      crack.querySelector("input").addEventListener("input", (e) => { crack.querySelector("ol").innerHTML = e.target.value.trim() ? Array.from({ length: 25 }, (_, i) => `<li>${esc(C.caesar(e.target.value, -(i + 1)))}</li>`).join("") : ""; });
      quiz(add(box, "", "ts-quiz"), { id: "l:caesar", what: "Caesar shift", n: 5, pass: 4, make: (i) => {
        const w = pick(WORDS), s = i < 2 ? 1 + i : 3 + rand(8);
        return { q: `<p>Decode <span class="ts-big ts-mono">${C.caesar(w, s)}</span></p><p class="tv-small">The shift is ${s}: go ${s} back.</p>`, a: w };
      } });
    } },
    { id: "atbash", group: "Secret codes", name: "Atbash", blurb: "The mirror alphabet: A is Z.", render(box) {
      add(box, `<h3>How it works</h3><p style="margin:0">Flip the alphabet over: A becomes Z, B becomes Y, C becomes X. It began with the Hebrew alphabet and appears in the Bible. There is no key, and doing it twice gives you the message back.</p>`);
      add(box, `<h3>Chart</h3>${table(LETTERS.slice(0, 13).map((l) => [l, C.atbash(l)]))}<p class="tv-small">It works both ways round.</p>`);
      translator(box, { label: "Coded", enc: C.atbash, dec: C.atbash });
      quiz(add(box, "", "ts-quiz"), { id: "l:atbash", what: "Atbash", n: 5, pass: 4, make: () => { const w = pick(WORDS); return { q: `<p>Decode <span class="ts-big ts-mono">${C.atbash(w)}</span></p>`, a: w }; } });
    } },
    { id: "vigenere", group: "Secret codes", name: "Vigenère", blurb: "A secret word changes the shift every letter.", render(box) {
      add(box, `<h3>How it works</h3><p>Pick a key word. Each letter of the key is a Caesar shift: A = 0, B = 1, C = 2 and so on. Use them one after another and start the key again when it runs out.</p><p style="margin:0">With the key <b>LEMON</b>, ATTACKATDAWN becomes LXFOPVEFRNHR. It beat code breakers for centuries, but it can be cracked, so don't trust it with real secrets.</p>`);
      let key = "LEMON";
      const tr = translator(box, { label: "Coded", enc: (t) => C.vigenere(t, key), dec: (t) => C.vigenere(t, key, true), start: "Attack at dawn" });
      tr.set.innerHTML = `<label>Key word<input class="tv-input" maxlength="30" value="LEMON" ${AREA}></label>`;
      tr.set.querySelector("input").addEventListener("input", (e) => { key = e.target.value; tr.run(); });
      quiz(add(box, "", "ts-quiz"), { id: "l:vigenere", what: "Vigenère", n: 5, pass: 4, make: () => {
        const w = pick(WORDS), k = pick(["BAD", "CAB", "BEE", "ACE"]);
        return { q: `<p>Decode <span class="ts-big ts-mono">${C.vigenere(w, k)}</span> with the key <b>${k}</b>.</p><p class="tv-small">A = go back 0, B = 1, C = 2, D = 3, E = 4.</p>`, a: w };
      } });
    } },
    { id: "rail", group: "Secret codes", name: "Rail fence", blurb: "Write in a zigzag, read in rows.", render(box) {
      add(box, `<h3>How it works</h3><p style="margin:0">No letter changes; only the order does. Write the message going down and up across a few “rails”, then copy it out one rail at a time. Here spaces count as characters too.</p>`);
      let rails = 3;
      const draw = (x, p) => {
        const s = [...p].slice(0, 40), c = 2 * rails - 2;
        x.innerHTML = `<div class="ts-fence ts-mono" aria-hidden="true">${Array.from({ length: rails }, (_, r) => `<div>${s.map((ch, i) => { const m = i % c; return (m < rails ? m : c - m) === r ? (ch === " " ? "␣" : esc(ch)) : "·"; }).join("")}</div>`).join("")}</div>`;
      };
      const tr = translator(box, { label: "Coded", enc: (t) => C.rail(t, rails), dec: (t) => C.rail(t, rails, true), start: "WEAREDISCOVERED", draw });
      tr.set.innerHTML = `<label>Rails <b data-n>3</b><input type="range" min="2" max="6" value="3"></label>`;
      tr.set.querySelector("input").addEventListener("input", (e) => { rails = +e.target.value; tr.set.querySelector("[data-n]").textContent = rails; tr.run(); });
      quiz(add(box, "", "ts-quiz"), { id: "l:rail", what: "Rail fence", n: 5, pass: 4, make: () => {
        const w = pick(WORDS.filter((x) => x.length >= 5));
        return { q: `<p>Decode <span class="ts-big ts-mono">${C.rail(w, 2)}</span> (2 rails).</p><p class="tv-small">Split it in half (the first half gets the extra letter), then take one from each half in turn.</p>`, a: w };
      } });
    } },
    { id: "enigma", group: "Secret codes", name: "Enigma machine", blurb: "The famous German cipher machine of the Second World War.", render(box) {
      add(box, `<h3>How it works</h3><p>Enigma was an electric typewriter. A key press sent current through a plugboard, three wheels, a reflector and back again, lighting a different letter. The right wheel turned before every letter, so the same key gave a new letter each time.</p><p>Set the same way, it turns the code back into the message. It could never turn a letter into itself, and that weakness helped Polish and then British code breakers, Alan Turing among them, to read it.</p><p style="margin:0">This is the army's three-wheel <b>Enigma I</b>. It types only A to Z.</p>`);
      const wheels = ["I", "II", "III", "IV", "V"], PLACE = ["Left", "Middle", "Right"];
      const sel = (name, list, on) => `<select class="tv-input" data-${name}>${list.map((v) => `<option${v === on ? " selected" : ""}>${v}</option>`).join("")}</select>`;
      const c = add(box, `<h3>The machine</h3><div class="ts-enigma">${PLACE.map((p, i) => `<fieldset><legend>${p} wheel</legend><label>Wheel ${sel("w" + i, wheels, wheels[i])}</label><label>Ring ${sel("r" + i, LETTERS, "A")}</label><label>Start ${sel("s" + i, LETTERS, "A")}</label></fieldset>`).join("")}</div>
        <div class="ts-enigma"><label>Reflector ${sel("ref", ["A", "B", "C"], "B")}</label><label>Plugboard pairs<input class="tv-input" data-plugs placeholder="e.g. AB CD" ${AREA}></label></div>
        <p class="tv-small ts-no" data-warn role="status"></p>
        <label>Type here<textarea class="tv-input ts-mono" rows="2" ${AREA} data-in>AAAAA</textarea></label><p class="tv-small">Comes out as</p><p class="ts-big ts-mono ts-out" data-out aria-live="polite"></p>`);
      const q = (s) => c.querySelector(s);
      const run = () => {
        const rotors = [0, 1, 2].map((i) => q(`[data-w${i}]`).value), plugs = q("[data-plugs]").value.toUpperCase().trim();
        const used = plugs.replace(/\s/g, ""), bad = plugs && (!plugs.split(/\s+/).every((p) => /^[A-Z]{2}$/.test(p)) || new Set(used).size !== used.length);
        const same = new Set(rotors).size < 3;
        q("[data-warn]").textContent = same ? "Each wheel can only be used once." : bad ? "Plug pairs are two letters each, and every letter only once. Bad pairs are ignored." : "";
        const out = same ? "" : C.enigma(q("[data-in]").value, { rotors, rings: [0, 1, 2].map((i) => q(`[data-r${i}]`).value).join(""), start: [0, 1, 2].map((i) => q(`[data-s${i}]`).value).join(""), reflector: q("[data-ref]").value, plugs });
        q("[data-out]").textContent = out.replace(/(.{5})/g, "$1 ").trim();
      };
      c.addEventListener("input", run); c.addEventListener("change", run);
      run();
      quiz(add(box, "", "ts-quiz"), { id: "l:enigma", title: "Mission: decode with the machine", what: "Enigma", n: 3, pass: 3, make: (i) => {
        const w = pick(WORDS.filter((x) => x.length >= 5)), start = pick(LETTERS) + pick(LETTERS) + pick(LETTERS), rotors = i === 0 ? ["I", "II", "III"] : shuffle(wheels).slice(0, 3);
        const code = C.enigma(w, { rotors, start, reflector: "B" });
        return { q: `<p>Set the machine above to wheels <b>${rotors.join(", ")}</b>, rings <b>A A A</b>, start <b>${start.split("").join(" ")}</b>, reflector <b>B</b>, no plugs. Then type <b class="ts-mono">${code}</b> into it and enter what comes out.</p>`, a: w };
      } });
    } },
  ];

  TS.flagSvg = flagSvg;
  TS.cellSvg = cellSvg;
  TS.morse = { play: playMorse, stop: stopMorse };
  TS.add({
    id: "school",
    home(v) {
      const done = TS.done(), passed = LESSONS.filter((l) => done["l:" + l.id]).length;
      v.append(el("p", "tv-small ts-tally", `Spy school: ${passed} of ${LESSONS.length} lessons passed`));
      [...new Set(LESSONS.map((l) => l.group))].forEach((g) => {
        v.append(el("h2", "ts-h", g));
        const ul = el("ul", "ts-grid");
        LESSONS.filter((l) => l.group === g).forEach((l) => {
          const li = el("li"), a = el("a", "tv-card tv-card--pad tv-card--link", `<h3>${l.name}</h3><p>${l.blurb}</p>${done["l:" + l.id] ? "<b>✓ Passed</b>" : ""}`);
          a.href = "#school/" + l.id;
          li.append(a); ul.append(li);
        });
        v.append(ul);
      });
    },
    page(id) {
      const l = LESSONS.find((x) => x.id === id);
      return l && { title: l.name, kicker: "Spy school · " + l.group, render: (box) => l.render(box) };
    },
  });
})();
