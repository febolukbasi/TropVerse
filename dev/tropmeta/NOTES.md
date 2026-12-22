# TropMeta: work in progress (paused 22 Dec 2026)

Not finished, don't merge: TropMeta/index.html, meta.css and meta.js don't exist yet, and dev/site.py hasn't been run.

Done: TropGeo and TropChess moved to TropMeta/geo.html and chess.html (data still in tropgeo.v1 / tropchess.v1),
old addresses forward with their #hash, old ids mapped by MOVED in assets/tropverse.js, sync, badges, search, icon.

To do
1. TropMeta/meta.css + meta.js: game strip (#mNav), lesson list, "I've learned this", state in tropmeta.v1 {learned: {game: {lesson: true}}}.
   On phones the lesson list becomes a sideways strip.
2. index.html: all games with progress. Then a guide and trainer each:
   - wordle.html: narrow-down helper on TropDaily/words.js
   - minesweeper.html: patterns, practice board with a solver that shows a certain square
   - tetris.html: stacking practice that grades each placement
   - poker.html: starting hands, odds by simulation, fold-or-play drill; no betting
   - cube.html: layer by layer, 2-look OLL/PLL, move player, scramble timer; verify every algorithm in code
   - classics.html: Connect Four puzzles, Nim, Dots and Boxes, Battleship, Reversi, Monopoly…
3. README, dev/site.py (needs pip install cairosvg fonttools), test everything on phone and desktop, push to main, check live.

Facts checked 22 Dec 2026
- Wordle: WordleBot gives SLATE, CRANE, TRACE, CRATE, CARTE 99; MIT's pick is SALET (3.421 guesses on average, not an original
  answer). Old answers can come back since February 2026. https://www.techradar.com/how-to/wordle-best-starting-word
- Cube records: single 2.51 Xuanyi Geng (Oct 2026), average 3.51 Yiheng Wang (June 2026). Wikipedia, speedcubing records.
- Tetris attack: single/double/triple 0/1/2, tetris 4, T-spin 2 per line, +1 back-to-back. TKI-3 is the best first opener;
  the perfect clear opener works about 61%. https://winternebs.github.io/TETRIS-FAQ/versus and https://harddrop.com/wiki/Opener
- Monopoly: orange and red are the best groups, green and light blue the worst. https://plus.maths.org/monte-carlo-monopoly
