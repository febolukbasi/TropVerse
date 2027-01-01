# TropVerse

Thirty-six free tools in one website and one GitHub repo. Every tool shares one look ("star atlas": each tool is a planet)
(each with its own colour), one light/dark switch, one site menu
and one activity feed. Everything runs in the browser; data stays on your device.

| Category | Tools |
|---|---|
| Learn | Tropyglot (with Mandarin, Japanese and Korean courses), TropCode, TropCards |
| Skills | TropMeta (GeoGuessr and chess guides), TropType, TropMusic, TropCreator, TropSecret |
| Organise | TropNotes, TropShop |
| Money | TropMoney (Tally, Split, Save, Budget and the Margin Calculator) |
| Health | TropGym (programs, food plans and a workout log) |
| Travel | TravelTropia, TropPack, TropZone |
| Design | TropPalette, TropValue, TropQR, TropCSS, TropArt, TropLibrary |
| Files & text | TropFiles (images, file conversion and PDFs), TropText, TropDev |
| Everyday | TropFit, TropChef, TropUnits, TropPass, TropPick |
| Play | TropGames (with daily challenges, Sudoku and Trivia), TropBench |

On the home page you filter the grid by category, star ☆ favourites (they move to the
front) and make your own collections with ＋.

**TropCreator.** For YouTubers and streamers: video ideas (800 built in across videos, Shorts and TikTok, live streams and series; six mixed ones per shuffle, `TropCreator/ideas.js`), a studio for titles, thumbnails, scripts and streams, a content calendar, money tools and a guide with sources. Platform rules in the guide and `money/app.js` were checked on 22 December 2026.

**TropSecret.** Spy school: Morse, binary, NATO, Greek, braille, semaphore, Roman numerals and ciphers up to Enigma, with practice and agent ranks. `node dev/tropsecret/check.js` checks every code both ways and against published test messages. Secret messages (`messages.js`) lock notes with AES-256 in the browser or hide them inside pictures; the key is never in the link. Field survival (`survival.js`) is seven short lessons with their sources, checked 23 December 2026. Four detective cases (`cases.js`) use the codes as clues; the check script decodes every one. More cases, including the five-chapter Glass Key, are in `cases-more.js`.

## Put it online (one repo)

1. On GitHub, create a public repository named **`TropVerse`**.
2. Upload everything in this folder (keep the folder structure, including the
   hidden `.nojekyll` file).
3. In the repo: **Settings → Pages → Build and deployment → Deploy from a
   branch → `main` / `(root)`**. After a minute the site is live at
   **https://febolukbasi.github.io/TropVerse/**, with every tool in its own
   folder, e.g. `https://febolukbasi.github.io/TropVerse/TropMoney/`.

Your saved data (TropTally lists, TropSplit groups, TropFit closet, …) carries
over: browsers keep data per site (`febolukbasi.github.io`), not per address.

**The old repos** (Tropyglot, FileTrop, TravelTropia, …) are archived; their
READMEs are kept in `dev/docs/`.

**Accounts:** TravelTropia's and TropCode's Firebase log-ins and Tropyglot's
subtitle server only check the domain (`febolukbasi.github.io`), which stays the
same. Tropyglot has no Supabase project connected, so its accounts live in the
browser; if you ever connect one, add `https://febolukbasi.github.io/TropVerse/Tropyglot/`
to its Redirect URLs.

The repo also works under any other name: every link is relative.

## How it's built

```
index.html            the TropVerse home page (search, categories, activity)
404.html              "page not found"
assets/
  tropverse.css       the design system: colours, fonts, components
  tropverse.js        the shared bar, site menu (Ctrl K), theme, footer, activity
  levels.js, themes.js  levels and badges; the window where you pick unlocked themes
  hub.css, hub.js     the home page
  bridges/            one small file per older site that maps its colours to the design system
  vendor/             pdf.js, pdf-lib, qrcode-generator (local copies, no CDN needed)
<Tool>/               one folder per tool
TropHub/              forwards the old TropHub address to the home page
dev/                  source and test files that aren't part of the website
```

Every page ends its `<head>` with:

```html
<link rel="stylesheet" href="../assets/tropverse.css">
<script src="../assets/tropverse.js" data-site="tropsubs"></script>
```

### Change the look

Edit a token in `assets/tropverse.css` (`--tv-bg`, `--tv-r` for corners,
`--tv-font`, …). Every tool follows. A tool's colour is its `color` in the
`SITES` list at the top of `assets/tropverse.js`.

### Add a new tool

1. Copy a small tool folder, like `TropQR/`, and rename it.
2. Change `data-site` in its `index.html`.
3. Add one line to `SITES` in `assets/tropverse.js`:
   ```js
   { id: "tropnew", name: "TropNew", path: "TropNew", icon: "Nw", color: "#7fd1c7", cat: "Everyday", desc: "What it does" },
   ```
   It appears on the home page and in the site menu everywhere.

Build with the `tv-` classes (`tv-card`, `tv-btn`, `tv-input`, `tv-list`,
`tv-chip`, `tv-progress`, `tv-kpis`, …) and `var(--tv-…)` colours, never fixed
colours, so light and dark both work. Useful helpers: `TropVerse.toast("Saved")`,
`TropVerse.load(key, fallback)`, `TropVerse.save(key, value)`,
`TropVerse.download(name, data)`, `TropVerse.log(site, action, detail)`.

### Try it on your computer

Some tools need a local web server (opening `index.html` directly isn't enough):

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What changed in this version

**TropMoney.** TropTally, TropSplit, TropSave and TropBudget are now sections of one tool, in
`TropMoney/tally/`, `split/`, `save/` and `budget/`, next to a new Margin Calculator in `margin/`.
Old addresses forward and saved data keeps its keys. The Margin Calculator stays in this browser only.

**TropGames.** One place for games. Party Night mixes rounds with one scoreboard for 2 to 12
players on one phone: Mr. White, Quick Trivia (questions from `TropGames/trivia/bank.js`), Draw and Guess,
Reaction Duel, Hot Potato, Categories and Imposter Draw. Each also plays on its own. Words are in
`TropGames/words.js`; each game is one entry in `TropGames/party.js`.
Type Race and the Map Quiz (countries, flags, capitals) are in `TropGames/explore.js` and have friend
battles; the map and country list are TropDaily's.
Four in a Row, Battleship and Dots and Boxes for two on one phone are in `TropGames/duo.js`.
2048, Snake, Minesweeper and Pairs are in `TropGames/solo.js`. Sudoku, Trivia and the daily challenges
now live in `TropGames/sudoku/`, `trivia/` and `daily/`; their old addresses forward and saved data
keeps its keys.

**December 2026, part 22: TropArt and the drawing course.** TropDraw is now called TropArt (`TropArt/`); `TropDraw/`
forwards. Its id stays `tropdraw`, so saved drawings, favourites and XP carry over. The Drawing course tab (`#course`, one lesson
at `#course/box`) has 37 lessons with 228 step pictures. The pictures are drawn by code: the kit is `TropArt/course/kit.js`,
the lessons are the numbered files next to it, and `TropArt/course.js` shows them. Draw along puts the steps above the
board, with an optional tracing guide that is never saved in the drawing. The lessons are in English only for now
(`translate="no"` in `course.js`). To add one: one more `lessons.push` in a chapter file.

**December 2026, part 21: unlockable themes.** Levelling up unlocks colours, logo animations and frames
for your profile picture: 27 in all, from level 2 to 45. Pick them with the Themes button on the level card
or in the account window; a locked one can be tried on first. The house style stays the default. A colour
theme replaces the tool's colour, unless you tick "Keep each tool's own colour". The choice syncs with the
account. To add one: a line in `SKINS` in `assets/tropverse.js` (plus its drawing there, for a logo or frame).

**December 2026, part 20: TropDaily.** Eighteen short games that are new every day and the same for
everyone: Warmer, Roadside, Outline, Pinpoint, Versus, Fiver, Quartets, Ladder, Rare Catch, Timeline,
Ballpark, Lanterns, Make It and Eyeball. Three finished games a day keep the streak; the daily sudoku,
trivia, chess puzzle (`TropChess/#daily`) and a drawing prompt count too. Past days stay playable.
Everything is made from the date, on the device. The questions are in `TropGames/daily/data.js`, one per
line, so adding more is easy (a changed list also changes which ones today gets). Countries, map
shapes and word lists are built by `dev/tropdaily/build.cjs`.

**December 2026, part 19: beats and pixel art.** TropMusic has a Beats tab (`TropMusic/beats.js`):
drums, bass and melody on a 16-step grid, ten styles, a song made of parts A to D, recording by
tapping, WAV files and share links (`#beat=…`). Every sound is made in the browser, without samples.
TropArt has a Pixel art tab (`TropArt/pixel.js`, GIF writer in `TropArt/gif.js`): 8 to 64 pixels
wide, up to 24 frames, photo to pixels, and PNG, GIF and sprite sheet export. Saved beats sync with
the account; pixel art stays on the device, like drawings. `TropMusic/#beats` and `TropArt/#pixel`
open them directly.

**December 2026, part 18: trip mode.** Every trip in TravelTropia has a Trip mode tab. One tap makes
a packing list in TropPack (weather, activities, plug type, visa papers), a trip budget in
TropBudget (planned against spent, per category and per day), clocks in TropZone and a deck of
travel phrases in TropCards (41 languages, paced to the departure date). Updating a trip keeps
ticks, your own items, spending and learned cards, and there is an undo. The phrases are in
`TravelTropia/assets/js/phrases.js`, the time zones in `timezones.js`; the tools receive a trip
through `assets/connect.js` (`packtrip`, `budgettrip`, `zones`, `cards`).

**December 2026, part 17: levels and friend battles.** Things you do in any tool earn XP
(`TropVerse.log` gives 10, `TropVerse.award(site, xp, why)` gives extra), with levels, a day
streak and badges (`assets/levels.js`) on the home page and in the account window. They sync
with the account. TropBench and TropTrivia have friend battles (`assets/battle.js`): the link
itself holds the score, the name and the questions, so nobody needs an account.

**December 2026, part 16: account window, new top bar, one grid.** The top bar is see-through
and sticky, with a moving logo in the middle (the planet takes the colour of the tool you're in).
**Sign in** sits in the bar on every page and turns into your picture. It opens the account window
(`assets/account.js`): name, photo or emoji, colour, sync, password, email, sign out, delete. The
profile is `tropverse.profile`; read it with `TropVerse.profile()`. Deleting an account also removes
TravelTropia's trips, chats, friends and meet-ups. The home page shows all tools in one grid with a
filter bar for categories, favourites and your collections. Pages stack their own sticky parts
under the bar with `--tv-bar-h`.

**December 2026, part 15: full check.** Every tool was clicked through at random on phone and
desktop sizes, its sums and content checked, and the finds fixed: TropCSS's Random gradient,
TropQR and TropText on phones, note names in TropMusic, 1.250 read as a thousand in TropSplit
and TropTally, double replies in TropChess puzzles, three ambiguous trivia questions, plurals
in TropChef, faint grey text and long words everywhere. Tropyglot's own accounts are gone too:
it uses the TropVerse account.

**December 2026, part 14: one login.** TravelTropia's own login (e-mail, Google and local
accounts) is gone. It opens straight away, and trips, friends, chat and meet-ups use the
TropVerse account in the same Firebase project.
The old Firebase project (`traveltropia-turk1905`) is no longer used by anything.

**December 2026, part 13: sync.** Sign in on the hub with an email and password and the
tools' data is the same on every device (`assets/cloud.js`, Firebase project `tropverse`,
rules in `dev/cloud/firestore.rules`). Changes on two devices are merged item by item.
TropPass, TropQR, TropDev, TropText, drawings and closet photos are not synced.
An app that stayed open now checks for a newer version when you come back to it.

**December 2026, part 12: type anything.** The hub's box (and Ctrl K on every tool)
reads things like "2 eggs and toast", "€12 lunch", "buy milk", "bench press 3x8 80kg" and
adds them to the right tool, on the device, with undo (`assets/connect.js`). A separate
Claude chat page (source in `dev/chat/`, private to the owner's Claude account) handles
photos and anything unclear; its answers come in through `add.html` or by pasting.
TropGym, TropBudget, TropSave, TropSplit, TropTally, TropCards, TropChef and TropPack can
now receive things.

**December 2026, part 11: accuracy pass.** TravelTropia's visa rules were re-checked
on 22 Dec 2026 (China visa-free to 2028, K-ETA exemption to 2027, Vietnam list fixed,
Turkey visa-free for Australians, US visa for BG/CY/RO, ETIAS planned Q2 2027, Mongolia,
Kazakhstan and Kyrgyzstan added) and about 100 country fields were corrected (currencies
such as Bulgaria's euro, capitals, main languages), plus exchange rates, prices, trivia
and city lists. TropGeo, TropChess and Tropyglot were checked line by line (chess
diagrams with an engine, Chinese/Japanese/Korean against reference romanisers).

**December 2026, part 10: icons.** TropVerse has its own app icon (a planet with a
ring and a moon) for your home screen, and every tool has a simple symbol (a pin
for TropGeo, a dumbbell for TropGym, a question mark for TropTrivia…) in its header,
tab icon, the hub, the Sites menu and its share image. The symbols live in
`dev/icons.py`; `dev/site.py` builds everything from there.

**December 2026, part 9: TropGym becomes a coach.** Your notes are read phrase by
phrase: "no cottage cheese" only removes cottage cheese, "good legs" means less
extra leg work (not more), and you can mark foods 👍 / 🚫 / allergy one by one. A
goal planner shows calories and the date you reach your goal weight at each pace
(or works back from a date). A 7-day meal plan fits your cooking time and meal
prep, with recipes, swaps, favourites and a shopping list. New: food log, weight
log with a 7-day trend and coach check-ins that adjust calories, cardio sessions
with heart-rate zones on set days, warm-ups and cool-downs, split choice, training
blocks with RIR and lighter weeks, starting weights, and "next time" suggestions
in the workout log. Every tool header now shows the tool's name. Then: two linked
sliders (kg per week from 0.2 to 1.6, and weeks to your goal) with honest zones and
the extra cardio a fast pace needs, "the look you're going for" (flatter stomach with
oblique work, lean, jacked, V-taper, glutes, posture), supplements and extras with
doses and a shopping-list tick, and rest days with step goals and a mobility routine.

**December 2026, part 8: small upgrades.** TropPick has a yes/no (and magic
8-ball) mode and a random letter. TropCSS makes text shadows. TropBench has an
eighth test, "Colour clash" (Stroop). TropNotes has a 📅 Today button for a daily
note. TropShop reads prices ("cheese €3.49") and shows the list total. TropText
has 7 new tools (remove accents, straight quotes, sort by length, bullets, HTML
escape). TropPack suggests 18 more items. TropZone knows ~60 more cities.

**December 2026, part 7: sharper tools.** TropChess has 259 rated Lichess puzzles
(450–3000) with a difficulty picker, multi-move solutions and your own puzzle rating.
TropMusic can analyse a song: drop in an audio file to get the tempo, key, Camelot code
and loudness, or tap along to a YouTube video. TropGeo gained a 76-country meta guide,
look-alike pairs, a coverage list, many more plate and landscape clues and four new drills.
TropTrivia lost its niche questions and gained 207 general-knowledge ones (419 in total).
TropPix, FileTrop and TropPDF are now one tool, TropFiles (old links forward). Trally and
Tralue are now TropTally and TropValue. Smaller additions: Quotes and Code modes in
TropType, a chmod calculator in TropDev, frequency, force, torque and density in TropUnits,
drawing lessons in TropArt, and a much more accurate TravelTropia trip guide.

**December 2026, part 6: one place for languages.** TropTones and TropKana moved into
Tropyglot, together with a new 30-day Mandarin course. Tropyglot has a new Courses page
with: Mandarin in 30 days (daily lesson and 60-minute timer, flashcards for about 190 words
and phrases, shadowing with a pronunciation check, six travel and small-talk role-plays,
a listening quiz and the sounds English speakers mix up),
Mandarin tones, a Japanese kana drill and Korean Hangul. Practice there counts toward
Tropyglot's XP and streak. The old TropTones, TropKana and TropMandarin addresses forward
to Tropyglot and saved progress is kept. The course tools live in `Tropyglot/js/tools/`
and run in a shadow root (`Tropyglot/js/pages/courses.js`) so their styles and Tropyglot's
never mix. Tropyglot's interface is now English only (the "translate to" language for
subtitles and words still works for every language). The "New" badges are gone.

**December 2026, part 5: the tools talk to each other.**
- **Send to…** Notes, recipes, packing lists, training plans, meeting times and any text
  can be sent to another tool: a note becomes flashcards or a shopping list, a recipe's
  ingredients land in TropShop (sorted by aisle), a meeting time becomes a note, any
  text or link becomes a QR code. Developers: `TV.send(id, {kind, title, text, items})`
  and `TV.receive(id, handler)` in `assets/tropverse.js`.
- **Today** on the home page: cards to review, today's workout, what's left to buy,
  money spent this month, your savings goal, the daily sudoku and open to-dos.
- **Search everything**: Ctrl K now finds your notes, shopping items, flashcards,
  savings goals, recipes and budget entries, and opens them directly.
- **Share into TropVerse**: once installed on a phone, TropVerse appears in the share
  menu of other apps (`share.html`), and you can paste anything there to send it on.

**December 2026, part 4: better everywhere.** TropVerse is now an installable app
that works offline (every tool is saved on your device after the first visit).
The home page has a Your data card: one-click backup of everything and restore on
another device. Every tool has its own icon and a share image for link previews,
a skip-to-content link, and the Ctrl K quick search lists your recent tools first
and works with the arrow keys.

Tool upgrades in this round: TropKana reads real words; TropType finds your weak
keys and drills them; TropNotes has #tags, templates and [[links]]; TropShop has a
shopping mode and share links; TropTones listens to you say tones; TropChess has 40
mate-in-one puzzles; TropGeo has street-word and mixed drills; TropMusic plays chord
progressions; TropBudget shows the whole year; TropCards shows a review heatmap and
forecast; TropSave says if you're on track; TropText scores readability; TropQR scans
codes; TropDev explains cron and dissects URLs; TropPix saves everything as one ZIP;
TropPDF adds page numbers and watermarks; TropPass checks data breaches privately;
TropSudoku has a daily puzzle; TropZone shares meeting times and makes calendar files.

To build: `python3 dev/gen/build.py <Tool>` for generated tools, then (automatically)
`python3 dev/site.py`, which refreshes icons, share images, head tags,
`manifest.webmanifest` and the offline cache list in `sw.js`.

**December 2026, part 3: a tidier set.** Twenty tools were taken off the site to keep
only the ones in daily use (they are still in the git history). TropGym became a
planner: answer questions about your goal, days, equipment, injuries and food (or
just describe it in your own words) and it builds a weekly program and a food plan
with meal times, portions and a shopping list that goes straight to TropShop.

**December 2026, part 2: 7 more tools.** TropKana (hiragana and katakana),
TropMusic (piano with scales, chords and recording, metronome, tuner and ear
training), TropBench (seven reaction and memory tests, like Human Benchmark),
TropCSS (gradients, shadows, blobs, glass and fluid type), TropSudoku (unique
puzzles in four levels), TropTrivia (200+ questions, timed, survival and daily
modes) and TropArt (drawing board with a gallery).

**December 2026: 30 new tools.** Twenty-eight tools and two in-depth guides
(GeoGuessr and chess), plus favourites and collections on the home page. The
tools were generated from small source files with `dev/gen/build.py`, which
wraps each one in the shared page frame. Several tools (TropTones, TropGeo,
TropChess) can add ready-made decks straight into TropCards.


**One site.** The 9 existing sites, the hub and 10 new tools are now one repo
with one design system. TropHub became the home page.

**Same look everywhere.** TropCode's style with a colour per tool, the
Outfit font, one light/dark switch that every tool follows (also across open
tabs), a shared top bar with a searchable site menu (Ctrl K) and a shared footer.
Duplicate theme buttons and credit footers on the older sites are hidden.

**Bugs fixed in the existing sites**
- TravelTropia: the log-in screen had dark text on a dark background in dark
  mode, and its card stayed white. It now follows the theme.
- TropSplit: links to TropTally and TravelTropia pointed at fixed addresses; they
  are now relative, so "Send to TropTally" and "Import from TravelTropia" work on
  any address.
- Tropyglot, TravelTropia, TropTally and TropSplit each had their own theme
  setting that could fight the shared one; they now follow the shared theme.
- TropCode and TropPalette had colours that only worked in one theme; both
  now work in light and dark.
- The hub said "press 1–6" with 9 sites and had an "Add site" login that can't
  protect anything on a static site; both are gone (sites come from `SITES`).
- pdf.js is shared between TropTally and TropPDF instead of living inside TropTally.

**Checked**
- TropSplit's own tests: 10/10 pass. TropCode's exercise checker: every
  Python, JavaScript, Java, C++, HTML and CSS exercise verified (C# needs the
  .NET SDK, not run).
- Every page loads in dark and light without JavaScript errors.
- 61 automated checks of the new tools (for example: QR codes are decoded again
  by a scanner, PDFs are re-opened and counted, image sizes measured, calendar
  files checked) and 12 checks of the older sites' main features.

## Credits

pdf.js (Apache-2.0, Mozilla), pdf-lib (MIT), qrcode-generator (MIT, Kazuhiko
Arase), ffmpeg.wasm (see FileTrop/lib), Leaflet (BSD-2, TravelTropia). Licence
files are next to each library.
