#!/usr/bin/env python3
"""Builds TropCards/library/: the ready-made decks and their index.
    python3 dev/tropcards/build.py      (then python3 dev/site.py)
Sources: words.txt (word packs), talk/*.txt (conversations, also used by Tropyglot), lists/*.txt (Mandarin, Japanese, Korean), TropGames/daily/geo.js, TravelTropia's phrases.js."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "TropCards", "library")
os.makedirs(OUT, exist_ok=True)
read = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
INDEX, FILES = [], {}

def deck(key, name, icon, lang, group, desc, file, cards):
    FILES.setdefault(file, []).append("## %s\n%s" % (key, "\n".join(" | ".join(c) for c in cards)))
    INDEX.append(dict(key=key, name=name, icon=icon, lang=lang, group=group, desc=desc, n=len(cards), file=file))

# ---------- the long lists, cut into topics by line number (they are already in topic order) ----------
def cut(lang, voice, icon, title, src, prefix, parts):
    cards = [[x.strip() for x in l.split("|")] for l in read(HERE, "lists", src).splitlines() if l.count("|") >= 2]
    used = 0
    for slug, name, a, b in parts:
        assert a == used + 1, (src, slug)
        used = b
        deck("%s-%s" % (prefix, slug), "%s: %s" % (lang, name), icon, voice, lang, title, prefix, cards[a - 1:b])
    assert used == len(cards), (src, used, len(cards))

cut("Mandarin", "zh-CN", "中", "Essentials", "zh-essentials.txt", "zhess", [
    ("greet", "greetings & manners", 1, 15), ("talk", "getting to know people", 16, 30), ("questions", "question words", 31, 45),
    ("verbs", "core verbs", 46, 63), ("glue", "little words & describing", 64, 89), ("numbers", "time & numbers", 90, 109),
    ("out", "eating, shopping & getting around", 110, 135)])
cut("Mandarin", "zh-CN", "中", "500 words", "zh.txt", "zh", [
    ("people", "people & family", 1, 27), ("body", "body & health", 28, 42), ("food", "food & drink", 43, 78), ("home", "home & things", 79, 104),
    ("places", "places & positions", 105, 129), ("transport", "transport & travel", 130, 151), ("time", "time", 152, 185),
    ("nature", "weather, nature & colours", 186, 208), ("verbs1", "verbs 1", 209, 261), ("verbs2", "verbs 2", 262, 299),
    ("describe", "describing words", 300, 341), ("linking", "adverbs & linking words", 342, 378), ("measure", "measure words", 379, 395),
    ("phrases", "everyday phrases", 396, 452), ("ideas", "study, work & ideas", 453, 482), ("world", "countries & extras", 483, 500)])
cut("Japanese", "ja-JP", "日", "500 words", "ja.txt", "ja", [
    ("greet", "greetings", 1, 35), ("phrases", "useful phrases", 36, 71), ("people", "people", 72, 95), ("questions", "questions, this & that", 96, 115),
    ("numbers", "numbers & counting", 116, 138), ("time", "time", 139, 180), ("food", "food & drink", 181, 215), ("places", "places & directions", 216, 259),
    ("things", "things, study & work", 260, 295), ("nature", "nature & body", 296, 323), ("verbs1", "verbs 1", 324, 366), ("verbs2", "verbs 2", 367, 409),
    ("describe", "describing words & colours", 410, 464), ("linking", "particles & linking words", 465, 500)])
cut("Korean", "ko-KR", "한", "500 words", "ko.txt", "ko", [
    ("greet", "greetings & introductions", 1, 34), ("phrases", "useful phrases", 35, 62), ("people", "people", 63, 91), ("questions", "questions, this & that", 92, 108),
    ("numbers", "numbers & counting", 109, 138), ("time", "time", 139, 179), ("food", "food & drink", 180, 214), ("places", "places & directions", 215, 264),
    ("things", "things", 265, 296), ("nature", "nature & body", 297, 326), ("verbs1", "verbs 1", 327, 366), ("verbs2", "verbs 2", 367, 406),
    ("describe", "describing words & colours", 407, 461), ("linking", "particles & linking words", 462, 500)])

# ---------- starter word packs ----------
RU = dict(zip("абвгдежзийклмнопрстуфхцчшщъыьэюя", "a b v g d e zh z i y k l m n o p r s t u f kh ts ch sh shch ' y ' e yu ya".split()))
RU["ё"] = "yo"
def translit(word):
    out, prev = [], " "
    for ch in word.lower():
        out.append("ye" if ch == "е" and prev in " аеёиоуыэюяъь-" else RU.get(ch, ch))
        prev = ch
    return "".join(out)
PACKS = [("es", "Spanish", "es-ES", "🇪🇸"), ("fr", "French", "fr-FR", "🇫🇷"), ("de", "German", "de-DE", "🇩🇪"), ("it", "Italian", "it-IT", "🇮🇹"),
         ("pt", "Portuguese", "pt-PT", "🇵🇹"), ("nl", "Dutch", "nl-NL", "🇳🇱"), ("tr", "Turkish", "tr-TR", "🇹🇷"), ("ru", "Russian", "ru-RU", "🇷🇺")]
topics = []
for line in read(HERE, "words.txt").splitlines():
    if line.startswith("## "):
        slug, name = line[3:].split("|"); topics.append((slug, name, []))
    elif line and not line.startswith("#"):
        row = line.split("|"); assert len(row) == 9, row; topics[-1][2].append(row)
for i, (code, lang, voice, icon) in enumerate(PACKS):
    for slug, name, rows in topics:
        deck("words-%s-%s" % (code, slug), "%s: %s" % (lang, name.lower()), icon, voice, lang, "Starter words", "words-" + code,
             [[r[i + 1], translit(r[i + 1]) if code == "ru" else "", r[0]] for r in rows])

# ---------- everyday conversations (Tropyglot reads the same files) ----------
def talk_scenes(name, cols):
    scenes = []
    for line in read(HERE, "talk", name).splitlines():
        if line.startswith("## "):
            scenes.append((line[3:].split("|")[0], []))
        elif line and not line.startswith("#"):
            row = line.split("|"); assert len(row) == cols, (name, row); scenes[-1][1].append(row)
    return scenes

europe = talk_scenes("europe.txt", 9)
TITLES = dict(l[3:].split("|") for l in read(HERE, "talk", "europe.txt").splitlines() if l.startswith("## "))
TALKS = [(code, lang, voice, icon, [(slug, [[r[i + 1], translit(r[i + 1]) if code == "ru" else "", r[0]] for r in rows]) for slug, rows in europe])
         for i, (code, lang, voice, icon) in enumerate(PACKS)]
for code, lang, voice, icon in [("zh", "Mandarin", "zh-CN", "中"), ("ja", "Japanese", "ja-JP", "日"), ("ko", "Korean", "ko-KR", "한")]:
    own = talk_scenes(code + ".txt", 2)
    assert [(s, len(r)) for s, r in own] == [(s, len(r)) for s, r in europe], code
    TALKS.append((code, lang, voice, icon, [(slug, [[a[0], a[1], e[0]] for a, e in zip(rows, en)]) for (slug, rows), (_, en) in zip(own, europe)]))
for code, lang, voice, icon, scenes in TALKS:
    for slug, cards in scenes:
        deck("talk-%s-%s" % (code, slug), "%s: %s" % (lang, TITLES[slug].lower()), icon, voice, lang, "Conversation", "talk-" + code, cards)
FILES["talk-en"] = ["## talk-en-%s\n%s" % (slug, "\n".join("%s |  | %s" % (r[0], r[0]) for r in rows)) for slug, rows in europe]

# ---------- capitals, flags and a few more ----------
geo = json.loads(re.search(r"window\.TD_GEO\s*=\s*(\{.*\});?\s*$", read(ROOT, "TropGames", "daily", "geo.js"), re.S).group(1))
countries = sorted((c for c in geo["countries"] if c.get("k") and c.get("f")), key=lambda c: -c["p"])  # best known first
flag = lambda cc: "".join(chr(0x1F1E6 + ord(x) - ord("a")) for x in cc)
for region in ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"]:
    cs = [c for c in countries if c["r"] == region]
    slug = region.lower().replace(" ", "-")
    deck("capitals-" + slug, "Capitals: " + region, "🌍", "", "Capitals & flags", "Country, then its capital", "general", [[c["n"], "", c["k"]] for c in cs])
    deck("flags-" + slug, "Flags: " + region, "🏳️", "", "Capitals & flags", "Flag emoji (Windows shows letters instead)", "general", [[flag(c["f"]), "", c["n"]] for c in cs])

def general(key, name, icon, desc, pairs):
    deck(key, name, icon, "", "Science & more", desc, "general", [[a, "", b] for a, b in pairs])
general("planets", "The planets", "🪐", "In order from the Sun", [("1st planet from the Sun", "Mercury"), ("2nd planet from the Sun", "Venus"), ("3rd planet from the Sun", "Earth"),
    ("4th planet from the Sun", "Mars"), ("5th planet from the Sun", "Jupiter"), ("6th planet from the Sun", "Saturn"), ("7th planet from the Sun", "Uranus"), ("8th planet from the Sun", "Neptune"),
    ("Largest planet", "Jupiter"), ("Smallest planet", "Mercury"), ("Hottest planet", "Venus"), ("The planet with the most famous rings", "Saturn")])
elements = "Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton"
general("elements-2", "Chemical elements 21–36", "⚗️", "Symbol, then name", [tuple(e.split(" ")) for e in elements.split(",")])
general("roman", "Roman numerals", "Ⅻ", "Numeral, then number", [("I", "1"), ("V", "5"), ("X", "10"), ("L", "50"), ("C", "100"), ("D", "500"), ("M", "1000"),
    ("IV", "4"), ("IX", "9"), ("XL", "40"), ("XC", "90"), ("CD", "400"), ("CM", "900"), ("XIV", "14"), ("XLII", "42"), ("MMXXVI", "2026")])

# ---------- travel phrases: the list only, the phrases are read from TravelTropia when needed ----------
src = read(ROOT, "TravelTropia", "assets", "js", "phrases.js")
for code, name, voice, icon, line in re.findall(r'"([A-Za-z-]+)":\["([^"]+)", "([^"]+)", "([^"]+)", "((?:[^"\\]|\\.)*)"\]', src):
    n = sum(1 for p in line.split("|") if p.split("~")[0] != "-")
    INDEX.append(dict(key="phrases-" + code, name=name + " travel phrases", icon=icon, lang=voice, group="Travel phrases", desc="For your next trip", n=n, phrases=code, dir="bf", perDay=10))

for f, parts in FILES.items():
    open(os.path.join(OUT, f + ".txt"), "w", encoding="utf-8").write("\n".join(parts) + "\n")
open(os.path.join(OUT, "index.js"), "w", encoding="utf-8").write(
    "/* Generated by dev/tropcards/build.py */\nwindow.TROPCARDS_INDEX = [\n" + ",\n".join(json.dumps(d, ensure_ascii=False, separators=(",", ":")) for d in INDEX) + "\n];\n")
print(len(INDEX), "decks,", sum(d["n"] for d in INDEX), "cards,", len(countries), "countries")
