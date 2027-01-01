#!/usr/bin/env python3
"""Site-wide build step. Run after dev/gen/build.py (and after editing any page):

    python3 dev/site.py

It (re)generates, for every tool listed in assets/tropverse.js:
  - assets/favicons/<id>.svg       a favicon in the tool's colour with its icon text
  - assets/og/<id>.png             a 1200x630 share image (link previews)
  - the head tags in <Tool>/index.html between <!-- tv:head --> markers
    (favicon, app manifest, Open Graph / Twitter tags), without touching tags a page already has
  - manifest.webmanifest           so TropVerse can be installed as an app
  - sw.js                          offline support: precaches every tool, versioned by content hash
"""
import hashlib, html, json, os, re, sys
from PIL import Image, ImageDraw, ImageFont
import io
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
import icons
try:
    import cairosvg
except Exception:  # pip install cairosvg
    cairosvg = None
def svg_png(svg, size):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_width=size, output_height=size))).convert("RGBA")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = "https://febolukbasi.github.io/TropVerse/"
os.chdir(ROOT)

js = open("assets/tropverse.js", encoding="utf-8").read()
SITES = []
for m in re.finditer(r'\{ id: "([^"]+)", name: "([^"]+)", path: "([^"]*)", icon: "((?:[^"\\]|\\.)*)", color: "([^"]+)", cat: "([^"]*)", desc: "([^"]*)"', js):
    sid, name, path, icon, color, cat, desc = m.groups()
    SITES.append(dict(id=sid, name=name, path=path, icon=icon.encode().decode("unicode_escape") if "\\u" in icon else icon, color=color, cat=cat, desc=desc))
assert len(SITES) > 10, "could not read SITES"

FONT_B = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
FONT_M = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
FONT_X = "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf"
for f in (FONT_B, FONT_M, FONT_X):
    if not os.path.exists(f):
        sys.exit(f"missing font {f}")
SYMBOL_FONTS = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]

from fontTools.ttLib import TTFont, TTCollection
_cmaps = {}
def covers(path, text):
    if path not in _cmaps:
        try:
            f = TTCollection(path).fonts[0] if path.endswith(".ttc") else TTFont(path, lazy=True)
            _cmaps[path] = set(f.getBestCmap().keys())
        except Exception:
            _cmaps[path] = set()
    return all(ord(ch) in _cmaps[path] for ch in text if not ch.isspace())

def font_for(text, size, base=FONT_X):
    """Inter for plain text, a fallback font for symbols Inter doesn't have."""
    for p in [base] + SYMBOL_FONTS:
        if os.path.exists(p) and covers(p, text):
            return ImageFont.truetype(p, size)
    return ImageFont.truetype(base, size)

def hex2rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def ink_for(rgb):
    r, g, b = [c / 255 for c in rgb]
    return (16, 19, 26) if 0.299 * r + 0.587 * g + 0.114 * b > 0.55 else (255, 255, 255)

# ---------- app icons (TropVerse orbit artwork, assets/icons/tropverse.svg) ----------
os.makedirs("assets/icons", exist_ok=True)
ART = open("assets/icons/tropverse.svg", encoding="utf-8").read()
if cairosvg:
    # full-bleed squares: iOS and Android round the corners themselves; the artwork keeps to the maskable safe zone
    svg_png(ART, 192).save("assets/icons/icon-192.png")
    svg_png(ART, 512).save("assets/icons/icon-512.png")
    svg_png(ART, 512).save("assets/icons/icon-maskable-512.png")
    svg_png(ART, 180).convert("RGB").save("assets/icons/apple-touch-icon.png")

# ---------- per-tool favicons + share images ----------
os.makedirs("assets/favicons", exist_ok=True)
os.makedirs("assets/og", exist_ok=True)
for s in SITES:
    rgb = hex2rgb(s["color"]); ink = "#%02x%02x%02x" % ink_for(rgb)
    label = s["icon"] if s["id"] != "trophub" else "T"
    fs = 34 if len(label) <= 1 else 24 if len(label) == 2 else 17
    g = icons.GLYPHS.get(s["id"])
    if s["id"] == "trophub":
        inner = re.sub(r"^<svg[^>]*>|</svg>$", "", ART.strip())
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><clipPath id="r"><rect width="1024" height="1024" rx="230"/></clipPath></defs><g clip-path="url(#r)">{inner}</g></svg>'
    elif g:
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="{s["color"]}"/><g transform="translate(13 13) scale(1.583)" fill="none" stroke="{ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">{g.replace("currentColor", ink)}</g></svg>'
    else:
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="{s["color"]}"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="Inter,system-ui,-apple-system,Segoe UI,sans-serif" font-weight="800" font-size="{fs}" fill="{ink}">{html.escape(label)}</text></svg>'
    open(f"assets/favicons/{s['id']}.svg", "w", encoding="utf-8").write(svg)
    # share image
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), (14, 18, 21))
    d = ImageDraw.Draw(im)
    for i in range(H):  # soft glow in the tool colour
        t = max(0, 1 - i / H)
        d.line([(0, i), (W, i)], fill=tuple(int(14 + (c - 14) * 0.18 * t) for c in rgb))
    if cairosvg and (g or s["id"] == "trophub"):
        tile = svg_png(svg, 160); im.paste(tile, (80, 80), tile)
    else:
        d.rounded_rectangle([80, 80, 240, 240], radius=40, fill=rgb)
        lf = font_for(label, 86 if len(label) <= 1 else 64 if len(label) == 2 else 46)
        d.text((160, 162), label, font=lf, fill=ink_for(rgb), anchor="mm")
    name = s["name"] if s["id"] != "trophub" else "TropVerse"
    d.text((80, 300), name, font=ImageFont.truetype(FONT_X, 96), fill=(240, 242, 245))
    desc = s["desc"] if s["id"] != "trophub" else "Free tools for learning, money, health and everyday life"
    fm = ImageFont.truetype(FONT_M, 44)
    words, lines, cur = desc.split(), [], ""
    for w in words:
        if d.textlength(cur + " " + w, font=fm) > W - 160: lines.append(cur); cur = w
        else: cur = (cur + " " + w).strip()
    lines.append(cur)
    for k, ln in enumerate(lines[:2]):
        d.text((80, 430 + k * 58), ln, font=fm, fill=rgb if k == 0 else (200, 205, 212))
    d.text((80, 560), "TropVerse · free, private, in your browser", font=ImageFont.truetype(FONT_M, 28), fill=(140, 148, 158))
    im.save(f"assets/og/{s['id']}.png", optimize=False)

# ---------- icon symbols: GLYPHS table in tropverse.js and the tile in every tool header ----------
tvjs = open("assets/tropverse.js", encoding="utf-8").read()
table = "  var GLYPHS = " + json.dumps(icons.GLYPHS, ensure_ascii=False) + "; /*GLYPHS*/"
tvjs2 = re.sub(r"  var GLYPHS = .*?; /\*GLYPHS\*/", lambda m: table, tvjs, flags=re.S)
if tvjs2 != tvjs: open("assets/tropverse.js", "w", encoding="utf-8").write(tvjs2)
for s in SITES:
    f = os.path.join(s["path"] or ".", "index.html")
    if not os.path.exists(f): continue
    t = open(f, encoding="utf-8").read()
    g = icons.svg(s["id"])
    if not g: continue
    t2 = re.sub(r'(<div class="tv-tool-kicker"><span class="tv-tile" aria-hidden="true">)(.*?)(</span><span class="tv-eyebrow">)', lambda m: m.group(1) + g + m.group(3), t, count=1)
    if t2 != t: open(f, "w", encoding="utf-8").write(t2)

# ---------- head tags ----------
def head_block(s, page, prefix):
    has = lambda pat: re.search(pat, page, re.I) is not None
    url = SITE_URL + (s["path"] + "/" if s["path"] else "")
    title = s["name"] + " · " + s["desc"] if s["id"] != "trophub" else "TropVerse · free tools in your browser"
    desc_m = re.search(r'<meta name="description" content="([^"]*)"', page)
    desc = html.unescape(desc_m.group(1)) if desc_m else s["desc"]
    tags = []
    if not has(r'rel="(shortcut )?icon"|rel=icon'):
        tags.append(f'<link rel="icon" href="{prefix}assets/favicons/{s["id"]}.svg" type="image/svg+xml">')
    if not has(r'rel="apple-touch-icon"'):
        tags.append(f'<link rel="apple-touch-icon" href="{prefix}assets/icons/apple-touch-icon.png">')
    if not has(r'rel="manifest"'):
        tags.append(f'<link rel="manifest" href="{prefix}manifest.webmanifest">')
    if not has(r'property="og:title"'):
        tags.append(f'<meta property="og:title" content="{html.escape(title)}">')
    if not has(r'property="og:description"'):
        tags.append(f'<meta property="og:description" content="{html.escape(desc)}">')
    if not has(r'property="og:type"'):
        tags.append('<meta property="og:type" content="website">')
    if not has(r'property="og:image"'):
        tags.append(f'<meta property="og:image" content="{SITE_URL}assets/og/{s["id"]}.png">')
        tags.append('<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">')
    if not has(r'property="og:url"'):
        tags.append(f'<meta property="og:url" content="{url}">')
    if not has(r'name="twitter:card"'):
        tags.append('<meta name="twitter:card" content="summary_large_image">')
    if not has(r'name="apple-mobile-web-app-capable"'):
        tags.append('<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="TropVerse">')
    return tags

changed = 0
for s in SITES:
    path = "index.html" if s["id"] == "trophub" else f'{s["path"]}/index.html'
    if not os.path.exists(path):
        continue
    page = open(path, encoding="utf-8").read()
    page0 = page
    page = re.sub(r"\n?\s*<!-- tv:head -->.*?<!-- /tv:head -->", "", page, flags=re.S)
    prefix = "" if s["id"] == "trophub" else "../"
    tags = head_block(s, page, prefix)
    if tags:
        block = "\n  <!-- tv:head -->\n  " + "\n  ".join(tags) + "\n  <!-- /tv:head -->"
        page = re.sub(r"(<title>.*?</title>)", lambda m: m.group(1) + block, page, count=1, flags=re.S)
    if page != page0:
        open(path, "w", encoding="utf-8").write(page); changed += 1

# ---------- manifest ----------
top = ["tropcards", "tropgym", "tropmusic", "tropshop", "tropmoney", "tropnotes"]
manifest = {
    "name": "TropVerse", "short_name": "TropVerse", "id": "./", "start_url": "./", "scope": "./",
    "display": "standalone", "background_color": "#0a0d19", "theme_color": "#0a0d19",
    "description": "Free tools for learning, money, health and everyday life. Saved on your device, and synced only if you sign in.",
    "icons": [{"src": "assets/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "assets/icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "assets/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
    "shortcuts": [{"name": s["name"], "short_name": s["name"], "description": s["desc"], "url": s["path"] + "/", "icons": [{"src": f"assets/og/{s['id']}.png", "sizes": "1200x630"}]} for s in SITES if s["id"] in top],
}
for sc in manifest["shortcuts"]:
    sc["icons"] = [{"src": "assets/icons/icon-192.png", "sizes": "192x192"}]
manifest["share_target"] = {"action": "share.html", "method": "GET", "params": {"title": "title", "text": "text", "url": "url"}}
json.dump(manifest, open("manifest.webmanifest", "w"), indent=1)

# ---------- service worker ----------
precache, h = [], hashlib.sha256()
EMBEDDED = {"tropfiles": ["TropPix", "FileTrop", "TropPDF"], "tropmeta": ["TropGeo", "TropChess"], "tropdraw": ["TropDraw"], "troplibrary": ["TropManga"], "tropgames": ["TropSudoku", "TropTrivia", "TropDaily"], "tropmoney": ["TropTally", "Trally", "TropSplit", "TropSave", "TropBudget"]}  # tools shown inside another tool, or old addresses that forward
for s in SITES:
    if s["id"] == "trophub":
        precache.append("index.html"); precache.append("share.html"); precache.append("add.html"); continue
    for folder in [s["path"]] + EMBEDDED.get(s["id"], []):
      if not os.path.isdir(folder):
        continue
      for dp, dn, fn in os.walk(folder):
          dn[:] = [d for d in dn if not d.startswith(".")]
          for f in fn:
              p = os.path.normpath(os.path.join(dp, f)).replace(os.sep, "/")
              if f.startswith(".") or f in ("LICENSE", "README.md", "sw.js") or f.endswith((".md", ".map", ".py")):
                  continue
              if p.startswith("TropLibrary/free/"):  # library books load when opened
                  continue
              if os.path.getsize(p) > 3_000_000:  # big media loads on demand
                  continue
              precache.append(p)
for p in ["assets/i18n.js"] + [f"assets/i18n/{x}" for x in sorted(os.listdir("assets/i18n")) if x.count(".") == 1] + ["assets/tropverse.css", "assets/tropverse.js", "assets/hub.js", "assets/connect.js", "assets/cloud.js", "assets/account.js", "assets/levels.js", "assets/themes.js", "assets/battle.js", "assets/hub.css", "manifest.webmanifest"] + [f"assets/icons/{x}" for x in os.listdir("assets/icons")] + [f"assets/favicons/{x}" for x in os.listdir("assets/favicons")]:
    if os.path.exists(p) and p not in precache:
        precache.append(p)
for d in ["assets/bridges", "assets/fonts", "assets/vendor/pdfjs", "assets/vendor/pdf-lib", "assets/vendor/qrcode"]:  # vendor: so QR codes and PDFs work offline
    if os.path.isdir(d):
        precache += [f"{d}/{x}" for x in os.listdir(d) if not x.endswith((".md", ".txt"))]
precache = sorted(set(precache))
for p in precache:
    h.update(p.encode()); h.update(open(p, "rb").read())
version = h.hexdigest()[:12]
sw = open("dev/sw.template.js", encoding="utf-8").read().replace("__VERSION__", version).replace("__PRECACHE__", json.dumps(precache))
open("sw.js", "w", encoding="utf-8").write(sw)
print(f"{len(SITES)} sites · {changed} pages updated · {len(precache)} files precached · sw {version}")
