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
  /* HTML and CSS sets. Every item carries a `probe`, a browser expression the checker uses to prove the answer.
     For CSS, `page` is the HTML the rules style and each item holds only the CSS. */
  wo: (lvl, code, q, opts, why, probe) => ({ kind: "oracle", lvl, code, q, opts, why, probe }),
  wk: (lvl, prompt, code, accept, why, probe) => ({ kind: "blanks", lvl, prompt, code, accept: [].concat(accept), why, probe }),
  wb: (lvl, title, goal, lines, bug, fix, why, probe) => ({ kind: "bugs", lvl, title, goal, lines, bug, fix, why, probe }),
  ws: (lvl, title, goal, lines, why) => ({ kind: "order", lvl, title, goal, lines, why }),
  web(lang, lesson, topic, page, list) {
    const bank = window.TROP_BANK[lang], seen = this.lessons[lang + "-" + lesson] = [], css = lang === "css";
    const ind = l => "  " + l, style = c => "<style>\n" + c.split("\n").map(ind).join("\n") + "\n</style>\n" + page;
    list.forEach((x, i) => {
      const item = Object.assign({ id: lang + "-x" + lesson + "-" + (i + 1), topic, lesson }, x);
      const kind = item.kind; delete item.kind;
      if (kind === "oracle") {
        const right = item.opts[0];
        item.opts = item.opts.map((o, n) => [hash(item.id + n), o]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
        item.ans = item.opts.indexOf(right);
      }
      if (css) {
        if (kind === "oracle" || kind === "blanks") item.code = style(item.code);
        else if (kind === "bugs") { item.lines = ["<style>", ...item.lines.map(ind), "</style>", ...page.split("\n")]; item.bug += 1; item.fix = ind(item.fix); }
        else { item.page = page; item.goal += " HTML: " + page.replace(/\n\s*/g, ""); }
      }
      bank[kind].push(item); seen.push({ kind, id: item.id });
    });
  },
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
