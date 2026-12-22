/* Exercises for the JavaScript path: 8 per lesson, added to the normal games.
   o = Output Oracle (first option is the right one; they're shuffled here), k = Fill the Gap, b = Bug Hunt, s = Code Order.
   `page` is HTML the code runs against. Check with: node dev/tropcode/tools/verify_practice.mjs */
(function () {
"use strict";
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// the page is shown as comment lines, one element per line so it fits a phone
const note = page => ("Page: " + page).replace(/></g, ">\n<").split("\n").map(l => "// " + l);
window.TropPractice = {
  lessons: {}, // "u1l1" -> [{ kind, id }]
  o: (lvl, code, opts, why) => ({ kind: "oracle", lvl, code, opts, why }),
  k: (lvl, code, accept, expect, why) => ({ kind: "blanks", lvl, code, accept: [].concat(accept), expect, why }),
  b: (lvl, title, goal, lines, bug, fix, expect, why) => ({ kind: "bugs", lvl, title, goal, lines, bug, fix, expect, why }),
  s: (lvl, title, goal, lines, expect, why) => ({ kind: "order", lvl, title, goal, lines, expect, why }),
  add(lesson, topic, list, page) {
    const bank = window.TROP_BANK.js, seen = this.lessons[lesson] = [];
    list.forEach((x, i) => {
      const item = Object.assign({ id: "js-x" + lesson + "-" + (i + 1), topic, lesson }, x);
      const kind = item.kind; delete item.kind;
      if (page) item.page = page;
      if (kind === "oracle") {
        const right = item.opts[0];
        item.opts = item.opts.map((o, n) => [hash(item.id + n), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
        item.ans = item.opts.indexOf(right);
        if (page) item.code = note(page).join("\n") + "\n" + item.code;
      } else if (kind === "blanks") {
        item.prompt = "Fill the gap so it prints: " + item.expect.replace(/\n/g, " ⏎ ");
        if (page) item.code = note(page).join("\n") + "\n" + item.code;
      } else if (kind === "bugs") {
        if (page) { const top = note(page); item.lines = [...top, ...item.lines]; item.bug += top.length; }
      } else if (page) item.goal += " Page: " + page;
      bank[kind].push(item); seen.push({ kind, id: item.id });
    });
  },
};
})();
