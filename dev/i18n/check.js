// Opens pages in another language and lists the English text that has no translation yet,
// buttons whose text does not fit, and page errors.
//   python3 -m http.server 8765 &   (from the repo root)
//   node dev/i18n/check.js de index.html TropNotes/ [--phone] [--shot=/tmp/x]
const { chromium } = require("playwright");
const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith("--")), [lang, ...pages] = args.filter((a) => !a.startsWith("--"));
const base = "http://localhost:8765/", phone = flags.includes("--phone"), shot = (flags.find((f) => f.startsWith("--shot=")) || "").slice(7);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(phone ? { viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 850 } });
  await ctx.addInitScript((l) => localStorage.setItem("tropverse.lang", JSON.stringify(l)), lang);
  await ctx.route(/^(?!http:\/\/localhost)/, (r) => r.abort());
  const missing = new Set();
  let n = 0;
  for (const path of pages) {
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + path);
    await page.waitForTimeout(900);
    const r = await page.evaluate(() => ({
      missing: window.TropI18n ? [...TropI18n.missing] : ["(translations not loaded)"],
      wide: document.documentElement.scrollWidth - innerWidth,
      cut: [...document.querySelectorAll("button, .tv-btn, [role=tab], .tv-chip")].filter((b) => b.offsetParent && b.scrollWidth > b.clientWidth + 2).map((b) => b.textContent.trim().slice(0, 40)),
    }));
    // tool and product names stay as they are
    r.missing.filter((m) => !/^(Trop\w+|TravelTropia|FileTrop|Tropyglot|Ctrl|XP|Claude)$/.test(m)).forEach((m) => missing.add(m));
    if (errors.length) console.log(path, "ERRORS", errors);
    if (r.wide > 1) console.log(path, "page is " + r.wide + "px too wide");
    if (r.cut.length) console.log(path, "cut off:", r.cut);
    if (shot) await page.screenshot({ path: `${shot}-${lang}-${n++}.png` });
    await page.close();
  }
  await browser.close();
  console.log(`--- ${missing.size} without translation ---`);
  console.log([...missing].join("\n"));
})();
