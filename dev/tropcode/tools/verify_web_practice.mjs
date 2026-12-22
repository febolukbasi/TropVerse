// Proves every HTML and CSS path exercise in Chromium.  node dev/tropcode/tools/verify_web_practice.mjs [html|css]
// Oracle: the probe gives exactly the marked answer. Fill the Gap: every accepted answer passes, an empty gap doesn't.
// Bug Hunt: fails before the fix, passes after. Code Order: no other order builds the same page.
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";

const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const dir = "TropCode/js/practice/", only = process.argv[2];
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
await page.route(/^https?:/, r => r.abort());
await page.setContent("<!DOCTYPE html><body></body>");
await page.addScriptTag({ content: "window.TROP_BANK={}; for (const l of ['js','html','css']) TROP_BANK[l]={oracle:[],bugs:[],blanks:[],order:[]}" });
for (const f of ["core.js", ...readdirSync(dir).filter(f => /^(html|css)/.test(f)).sort()]) await page.addScriptTag({ content: readFileSync(dir + f, "utf8") });

const res = await page.evaluate(only => {
  const bad = [];
  const frame = document.createElement("iframe"); frame.style.width = "360px"; frame.style.height = "500px"; document.body.append(frame);
  const load = code => { const d = frame.contentDocument; d.open(); d.write("<!DOCTYPE html><html><head></head><body>" + code); d.close(); return frame.contentWindow; };
  const helpers = `const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], n = s => $$(s).length, txt = s => $(s).textContent.replace(/\\s+/g, " ").trim(),
    css = (s, p) => getComputedStyle($(s)).getPropertyValue(p).trim(), rgb = c => { const i = document.createElement("i"); i.style.color = c; document.body.append(i); const v = getComputedStyle(i).color; i.remove(); return v; },
    box = s => $(s).getBoundingClientRect(), rules = () => [...document.styleSheets].flatMap(s => [...s.cssRules]);`;
  const probe = (code, expr) => { const w = load(code); try { return w.eval(helpers + "(" + expr + ")"); } catch (e) { return "ERR " + e.message; } };
  const PROPS = "display position color background-color background-image width height margin-top margin-left padding-top padding-left border-top-width border-top-style border-top-color border-top-left-radius font-size font-weight font-style text-align text-transform text-decoration-line line-height flex-direction flex-wrap justify-content align-items column-gap row-gap grid-template-columns grid-column-start grid-column-end box-shadow box-sizing transform transition-duration animation-name top right bottom left z-index list-style-type order flex-grow max-width min-height opacity".split(" ");
  const signature = (lang, code) => {
    const w = load(code), d = w.document;
    if (lang === "html") return d.body.innerHTML.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
    return [...d.body.querySelectorAll(":not(style)")].map(e => { const s = w.getComputedStyle(e); return PROPS.map(p => s.getPropertyValue(p)).join("|") + w.getComputedStyle(e, "::before").content; }).join("\n")
      + [...d.styleSheets].flatMap(s => [...s.cssRules]).filter(r => !r.selectorText || /:(hover|focus)/.test(r.selectorText)).map(r => r.cssText).sort().join("");
  };
  const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
  let total = 0; const lessons = {};
  for (const lang of ["html", "css"]) {
    if (only && lang !== only) continue;
    for (const kind of ["oracle", "blanks", "bugs", "order"]) for (const x of window.TROP_BANK[lang][kind]) {
      total++; lessons[lang + x.lesson] = (lessons[lang + x.lesson] || 0) + 1;
      const id = `${lang} ${x.lesson} ${kind} ${x.id.split("-").pop()}`, fail = m => bad.push(id + ": " + m);
      if (kind !== "order" && (!x.why || x.why.length < 12)) fail("needs a real explanation");
      if (kind === "oracle") {
        if (new Set(x.opts).size !== 4) fail("needs 4 different options");
        const got = probe(x.code, x.probe); if (String(got) !== x.opts[x.ans]) fail(`answer ${JSON.stringify(x.opts[x.ans])} but the page gives ${JSON.stringify(String(got))}`);
      } else if (kind === "blanks") {
        if (x.code.split("____").length !== 2) fail("needs exactly one gap");
        for (const a of x.accept) { const got = probe(x.code.replace("____", () => a), x.probe); if (got !== true) fail(`"${a}" does not pass (${got})`); }
        if (probe(x.code.replace("____", ""), x.probe) === true) fail("passes with an empty gap");
      } else if (kind === "bugs") {
        if (probe(x.lines.join("\n"), x.probe) === true) fail("already works before the fix");
        const fixed = x.lines.slice(); fixed[x.bug] = x.fix;
        const got = probe(fixed.join("\n"), x.probe); if (got !== true) fail(`the fix does not pass (${got})`);
      } else {
        if (x.lines.length > 6) fail("too many lines");
        const wrap = l => lang === "css" ? "<style>\n" + l.join("\n") + "\n</style>\n" + x.page : l.join("\n");
        const right = signature(lang, wrap(x.lines)), seen = new Set([x.lines.join("\n")]);
        for (const p of perms(x.lines)) { const k = p.join("\n"); if (seen.has(k)) continue; seen.add(k); if (signature(lang, wrap(p)) === right) { fail("another order builds the same page: " + JSON.stringify(k)); break; } }
      }
    }
  }
  const short = Object.entries(lessons).filter(([, n]) => n !== 8).map(([l, n]) => `${l} has ${n}`);
  return { bad: bad.concat(short), total, lessons: Object.keys(lessons).length };
}, only);
await browser.close();
console.log(`${res.total} exercises over ${res.lessons} lessons`);
if (res.bad.length) { console.log(res.bad.join("\n")); process.exit(1); }
console.log("All good.");
