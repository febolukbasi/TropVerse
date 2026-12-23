# TropCards ready-made decks

`python3 dev/tropcards/build.py` writes `TropCards/library/` (then run `python3 dev/site.py`, which needs cairosvg, fonttools and pillow).

- `lists/`: the Mandarin, Japanese and Korean lists, one card per line. They're cut into topics by line number in build.py.
- `words.txt`: starter words for eight languages, one row per word.
- `talk/`: everyday conversations. `europe.txt` has English and eight languages side by side; zh, ja and ko have the same lines in the same order. Tropyglot (Courses → Everyday conversations) reads the built `library/talk-*.txt`.
- zh.py, ja.py, ko.py: the one-off dictionary comparisons of the lists (done 22 Dec 2026, corrections applied).
- Capitals and flags come from TropGames/daily/geo.js; travel phrases are read live from TravelTropia/assets/js/phrases.js.
- Deck keys (`lib`) must stay the same once published.
