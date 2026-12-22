# TropCards deck library: work in progress (paused 22 Dec 2026)

Nothing in TropCards itself has changed yet.

Done: the 140 Mandarin essentials and the three 500-word lists were compared with dictionaries by zh.py, ja.py, ko.py.
Whole phrases aren't in the dictionaries, so only their single words are covered. Dictionaries are npm packages unpacked in /tmp/dict:
cedict-json, @langle/{ja,ja-en,ko-en}, plus kengdic.tsv from github.com/garfieldnate/kengdic.

Corrections to make when the lists become decks:
- Mandarin: 别人 biéren, 进来 jìnlái, 出去 chūqù. Other tone differences are normal sandhi (yì/yí, bú).
- Japanese: none found.
- Korean, one romanisation style: saenggakada, sijakada, gieokada, daedapada, ttatteutada, kkaekkeutada, haengbokada.

Plan:
- Text files per language/topic in TropCards/library/, a generated index, contents loaded only when needed.
- Library view: search, categories, preview, "Suggested for you" (from decks and trips). Skip cards already owned (same front and back).
- Split the 500 lists by topic. Word packs for es, fr, de, it, pt, nl, tr, ru; check with @langle packages (gender.json, stress.json).
- Travel phrases: reuse TravelTropia/assets/js/phrases.js with lib keys "phrases-<lang>", as trip mode does.
- Capitals and flags from TropDaily/geo.js. Keep existing lib keys. Sync limit is 900 KB for all decks together.
- dev/site.py needs: pip install cairosvg fonttools pillow.
