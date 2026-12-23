# Languages

English is written in the tools. Dutch, Turkish, German, Spanish, Mandarin (Simplified) and Russian are
translated on screen by `assets/i18n.js`, keyed by the English text. You don't change a tool's code to
translate it: **add the English text and its six translations to a `.txt` here**, then

    python3 dev/i18n/build.py      # writes assets/i18n/<lang>.js and fails if a translation is missing
    python3 dev/site.py            # refreshes the offline cache

One block = 7 lines, blocks separated by an empty line. Order: English, nl, tr, de, es, zh, ru.

    {n} new cards
    {n} nieuwe kaart|{n} nieuwe kaarten
    {n} yeni kart
    {n} neue Karte|{n} neue Karten
    {n} tarjeta nueva|{n} tarjetas nuevas
    {n} 张新卡
    {n} новая карточка|{n} новые карточки|{n} новых карточек

- `{n}` `{n1}` numbers, `{x}` `{x1}` any text. `a|b` plural forms of the first number (Russian: one|few|many).
- A sentence with a link or bold word is one entry: `Press <1>Enter</1> to save`.
- Informal you everywhere: je, sen, du, tú, 你, ты. Tool names stay as they are.
- **Put `translate="no"`** on anything that must stay as written: what the user typed or saved, words
  being learned, lesson and quiz content. Otherwise a word that happens to be a button name gets translated.
- Don't decide anything by reading a label back from the page (`textContent`): it may be translated.
  `TropVerse.t("text")` translates a string yourself (canvas drawings, search).

**Long lesson texts** go in `lessons/<name>.txt` (same format). They are built to
`assets/i18n/<name>.<lang>.js` and loaded only by pages with `data-lessons="<name>"` on the tropverse.js tag.

Find what is missing (run from the repo root):

    python3 -m http.server 8765 &
    node dev/i18n/check.js de TropNotes/ --phone

Pages with long English content get `<p class="tv-inenglish">Longer texts on this page are still in English.</p>` (hidden in English).
