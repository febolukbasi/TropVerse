"""Browser smoke test for TropCode (Playwright). Serves site/ locally and plays through every game.
Usage: python3 tools/test_ui.py   (needs: pip install playwright && playwright install chromium)
Optional: set PYODIDE_DIR / THREE_JS to local copies to test offline."""
import asyncio, functools, http.server, json, os, sys, threading, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
PYO = os.environ.get("PYODIDE_DIR", "")
THREE = os.environ.get("THREE_JS", "")
PORT = 8766
URL = f"http://127.0.0.1:{PORT}/index.html"

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=SITE)
    h.log_message = lambda *a: None
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h).serve_forever()

def bank():
    src = open(os.path.join(SITE, "js", "bank.js")).read()
    return json.loads(src[src.index("{"):src.rstrip().rstrip(";").rindex("}") + 1])

async def main():
    threading.Thread(target=serve, daemon=True).start(); time.sleep(.5)
    B = bank(); errs = []; log = []
    async with async_playwright() as p:
        br = await p.chromium.launch()
        ctx = await br.new_context(viewport={"width": 1280, "height": 900})
        if PYO:
            async def cdn(route):
                name = route.request.url.split("/full/")[-1].split("?")[0]; path = os.path.join(PYO, name)
                if os.path.exists(path):
                    ct = "application/wasm" if name.endswith(".wasm") else "application/javascript" if name.endswith(".js") else "application/octet-stream"
                    await route.fulfill(path=path, headers={"content-type": ct, "access-control-allow-origin": "*"})
                else: await route.fulfill(status=404, body="nf")
            await ctx.route("https://cdn.jsdelivr.net/pyodide/**", cdn)
        if THREE:
            await ctx.route("https://cdnjs.cloudflare.com/**", lambda r: r.fulfill(path=THREE, headers={"content-type": "application/javascript"}))
        await ctx.route("https://fonts.**", lambda r: r.abort())
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        pg.on("console", lambda m: errs.append("console: " + m.text) if m.type == "error" and "net::" not in m.text and "Failed to load resource" not in m.text else None)
        say = lambda *a: log.append(" ".join(str(x) for x in a))

        await pg.goto(URL); await pg.wait_for_timeout(800)
        # onboarding (local)
        await pg.fill("#obName", "Mango"); await pg.click("#obGo"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/tmp/t_home.png", full_page=True)
        say("home canvas:", await pg.evaluate("!!document.querySelector('#loop canvas')"), "svg:", await pg.evaluate("!!document.querySelector('#loop svg')"))

        for lang in ["py", "js", "java", "cs", "cpp", "html", "css"]:
            await pg.goto(URL + f"#{lang}"); await pg.wait_for_timeout(150)
            # oracle first item correct
            await pg.goto(URL + f"#{lang}-oracle"); await pg.wait_for_timeout(150)
            o = B[lang]["oracle"][0]
            await pg.click(f'.opt[data-i="{o["ans"]}"]'); await pg.wait_for_timeout(120)
            fb = (await pg.inner_text(".fb"))[:30].replace("\n", " ")
            # bug
            await pg.goto(URL + f"#{lang}-bugs"); await pg.wait_for_timeout(150)
            b = B[lang]["bugs"][0]
            await pg.click(f'.ln[data-i="{b["bug"]}"]'); await pg.wait_for_timeout(120)
            fb2 = (await pg.inner_text(".fb"))[:20].replace("\n", " ")
            # blank
            await pg.goto(URL + f"#{lang}-blanks"); await pg.wait_for_timeout(150)
            f = B[lang]["blanks"][0]
            await pg.fill("input.blank", f["accept"][0]); await pg.press("input.blank", "Enter"); await pg.wait_for_timeout(120)
            fb3 = (await pg.inner_text(".fb"))[:20].replace("\n", " ")
            # order: click lines in correct order
            await pg.goto(URL + f"#{lang}-order"); await pg.wait_for_timeout(150)
            r = B[lang]["order"][0]
            for line in r["lines"]:
                btns = await pg.query_selector_all("#oPool [data-p]")
                for bt in btns:
                    if (await bt.evaluate("e => e.textContent")) == (line or " "):
                        await bt.click(); break
            await pg.click("[data-check]"); await pg.wait_for_timeout(120)
            fb4 = (await pg.inner_text(".fb"))[:20].replace("\n", " ")
            # match
            await pg.goto(URL + f"#{lang}-match"); await pg.wait_for_timeout(150)
            n = len(await pg.query_selector_all("[data-t]"))
            for i in range(n):
                await pg.click(f'[data-t="{i}"]'); await pg.click(f'[data-d="{i}"]')
            await pg.wait_for_timeout(150)
            fb5 = (await pg.inner_text("#mres"))[:25].replace("\n", " ")
            # learn
            await pg.goto(URL + f"#{lang}-learn"); await pg.wait_for_timeout(150)
            await pg.click("#mread"); await pg.wait_for_timeout(100)
            await pg.click("[data-gl]"); await pg.wait_for_timeout(80)
            terms = len(await pg.query_selector_all(".terms div"))
            say(lang, "|", fb, "|", fb2, "|", fb3, "|", fb4, "|", fb5, "| terms", terms)
            if lang == "cpp":
                await pg.goto(URL + f"#{lang}-oracle"); await pg.wait_for_timeout(150)
                await pg.screenshot(path="/tmp/t_cpp_oracle.png", full_page=True)

        # order wrong attempt + hint
        await pg.goto(URL + "#java-order"); await pg.wait_for_timeout(150)
        await pg.click("[data-hint]"); await pg.wait_for_timeout(80)
        say("hint placed:", len(await pg.query_selector_all("#oAns [data-a]")))
        await pg.screenshot(path="/tmp/t_order.png", full_page=True)

        # labs
        await pg.goto(URL + "#js-lab"); await pg.wait_for_timeout(300)
        lab = B["js"]["labs"][0]
        await pg.fill("#ed", "function sum(a, b) { console.log('hi'); return a - b; }"); await pg.click("#run")
        await pg.wait_for_selector("#labOut .fb", timeout=10000); say("js wrong:", (await pg.inner_text("#labOut .fb"))[:40].replace("\n", " "))
        await pg.fill("#ed", lab["solution"]); await pg.click("#run"); await pg.wait_for_timeout(900)
        say("js right:", (await pg.inner_text("#labOut .fb"))[:40].replace("\n", " "))
        cur = [l for l in B["js"]["labs"] if l["title"] == "Curry"][0]
        await pg.click(f'[data-lab="{cur["id"]}"]'); await pg.fill("#ed", cur["solution"]); await pg.click("#run"); await pg.wait_for_timeout(900)
        say("js curry:", (await pg.inner_text("#labOut .fb"))[:40].replace("\n", " "))
        await pg.fill("#ed", "while (true) {}"); await pg.click("#run"); await pg.wait_for_timeout(5600)
        say("js loop:", (await pg.inner_text("#labOut"))[:60].replace("\n", " "))
        await pg.fill("#ed", "function curry( {"); await pg.click("#run"); await pg.wait_for_timeout(700)
        say("js syntax:", (await pg.inner_text("#labOut"))[:60].replace("\n", " "))
        await pg.click('[data-mode="play"]'); await pg.wait_for_timeout(150)
        await pg.fill("#ped", "console.log(1 + 1);\nsetTimeout(() => console.log('later'), 50);\nPromise.resolve().then(() => console.log({a: [1]}));")
        await pg.click("#prun"); await pg.wait_for_timeout(900); say("js play:", (await pg.inner_text("#pout")).replace("\n", " | "))

        for lang in ["html", "css"]:
            await pg.goto(URL + f"#{lang}-lab"); await pg.wait_for_timeout(300)
            for lab in B[lang]["labs"]:
                await pg.click(f'[data-lab="{lab["id"]}"]'); await pg.wait_for_timeout(80)
                await pg.fill("#ed", lab["solution"]); await pg.click("#run"); await pg.wait_for_timeout(250)
                t = (await pg.inner_text("#labOut .fb"))[:30].replace("\n", " ")
                if "Every requirement" not in t: say("WEB LAB FAIL", lang, lab["title"], await pg.inner_text("#labOut"))
            say(lang, "labs done")
            await pg.screenshot(path=f"/tmp/t_{lang}_lab.png", full_page=True)

        if PYO:
            await pg.goto(URL + "#py-lab"); await pg.wait_for_timeout(300)
            lab = B["py"]["labs"][0]
            await pg.fill("#ed", lab["solution"]); await pg.click("#run")
            await pg.wait_for_selector("#labOut .fb", timeout=90000)
            say("py lab:", (await pg.inner_text("#labOut .fb"))[:40].replace("\n", " "))

        # daily
        await pg.goto(URL + "#daily"); await pg.wait_for_timeout(200)
        await pg.click('[data-d="oracle"]'); await pg.wait_for_timeout(200)
        say("daily ->", await pg.evaluate("location.hash"), (await pg.inner_text(".gtop")).replace("\n", " ")[:40])

        # lightning quick: answer a few, then force end by waiting
        await pg.goto(URL + "#js-lightning"); await pg.wait_for_timeout(150)
        await pg.click("#lgo")
        for i in range(8): await pg.keyboard.press("j" if i % 2 else "ArrowLeft"); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/tmp/t_light.png")
        await pg.wait_for_timeout(59000)
        say("lightning end:", (await pg.inner_text("#lg"))[:60].replace("\n", " "))

        # local friends: add player, challenge
        await pg.goto(URL + "#friends"); await pg.wait_for_timeout(200)
        await pg.click("#addLocal"); await pg.fill("#obName", "Kiwi"); await pg.fill("#obPin", "1234"); await pg.click("#obGo"); await pg.wait_for_timeout(300)
        say("now playing:", await pg.inner_text("#hAv"))
        await pg.goto(URL + "#friends"); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/tmp/t_friends.png", full_page=True)
        # switch back to Mango and send a challenge to Kiwi
        await pg.click("[data-switch]"); await pg.wait_for_timeout(300)
        say("switched to:", await pg.inner_text("#hAv"))
        await pg.goto(URL + "#css-lightning"); await pg.wait_for_timeout(150); await pg.click("#lgo")
        for i in range(5): await pg.keyboard.press("j"); await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(60500)
        await pg.click("#lchal"); await pg.click("[data-to]"); await pg.wait_for_timeout(300)
        await pg.goto(URL + "#friends"); await pg.wait_for_timeout(200)
        await pg.click("[data-switch]"); await pg.wait_for_timeout(200)
        say("pin prompt:", await pg.is_visible("#pinIn"))
        await pg.fill("#pinIn", "1234"); await pg.click("#pinGo"); await pg.wait_for_timeout(400)
        await pg.goto(URL + "#friends"); await pg.wait_for_timeout(300)
        say("kiwi inbox:", (await pg.inner_text("#chal"))[:80].replace("\n", " "))

        # profile export/import & badges
        await pg.goto(URL + "#badges"); await pg.wait_for_timeout(150)
        await pg.screenshot(path="/tmp/t_badges.png", full_page=True)
        await pg.goto(URL + "#profile"); await pg.wait_for_timeout(150)
        await pg.screenshot(path="/tmp/t_profile.png", full_page=True)
        await pg.goto(URL + "#help"); await pg.wait_for_timeout(150)
        await pg.goto(URL + "#home"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/tmp/t_home2.png")

        # reload persistence with PIN (session unlocked remains)
        await pg.reload(); await pg.wait_for_timeout(800)
        say("after reload:", await pg.inner_text("#hAv"), await pg.inner_text("#hLevel"))

        m = await br.new_page(viewport={"width": 375, "height": 800})
        m.on("pageerror", lambda e: errs.append("mobile pageerror: " + str(e)))
        await m.goto(URL); await m.wait_for_timeout(600)
        if await m.is_visible("#obName"):
            await m.fill("#obName", "Phone"); await m.click("#obGo")
        for h in ["home", "py", "java-oracle", "cs-order", "html-lab", "css-match", "friends", "profile"]:
            await m.goto(URL + "#" + h); await m.wait_for_timeout(250)
            sw = await m.evaluate("document.documentElement.scrollWidth")
            if sw > 375: say("MOBILE OVERFLOW", h, sw)
            await m.screenshot(path=f"/tmp/m_{h}.png", full_page=True)
        await br.close()
    print("\n".join(log))
    print("ERRORS:", errs if errs else "none")
    return 1 if errs else 0

sys.exit(asyncio.run(main()))
