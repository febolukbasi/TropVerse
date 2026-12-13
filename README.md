# TropVerse

Nineteen free tools in one website and one GitHub repo. Every tool shares one look
(TropCode style, each with its own colour), one light/dark switch, one site menu
and one activity feed. Everything runs in the browser; data stays on your device.

| Learn | Money | Travel | Design | Files & text | Everyday |
|---|---|---|---|---|---|
| Tropyglot | Trally | TravelTropia | TropPalette | FileTrop | TropFit |
| TropCode | TropSplit | **TropPack** | Tralue | **TropPDF** | **TropFocus** |
| | **TropSubs** | **TropZone** | **TropPix** | **TropText** | **TropChef** |
| | **TropSave** | | **TropQR** | | |

**Bold** = new.

## Put it online (one repo)

1. On GitHub, create a new repository named **`febolukbasi.github.io`**.
   With that exact name, the site lives at `https://febolukbasi.github.io/`
   and every tool keeps its old address, e.g. `https://febolukbasi.github.io/Trally/`.
2. Upload everything in this folder (keep the folder structure, including the
   hidden `.nojekyll` file). The easiest way is GitHub Desktop or
   `git add . && git commit -m "TropVerse" && git push`.
   The web uploader takes 100 files at a time, so upload folder by folder.
3. In the repo: **Settings → Pages → Build and deployment → Deploy from a
   branch → `main` / `(root)`**. Wait a minute, then open the site.
4. Turn off Pages on the old repos (Tropyglot, FileTrop, TravelTropia, Trally,
   TropSplit, TropCode, Tralue, TropPalette, TropFit, TropHub): **Settings →
   Pages → Unpublish**, or archive the repos. Old project sites take priority
   over folders with the same name, so do this, or the old versions keep
   showing.

Your saved data (Trally lists, TropSplit groups, TropFit closet, …) stays,
because the address stays the same.

You can also call the repo something else, like `TropVerse`. Every link is
relative, so it works at `https://febolukbasi.github.io/TropVerse/` too. The
tools then have new addresses, and data saved on the old addresses doesn't
carry over.

## How it's built

```
index.html            the TropVerse home page (search, categories, activity)
404.html              "page not found"
assets/
  tropverse.css       the design system: colours, fonts, components
  tropverse.js        the shared bar, site menu (Ctrl K), theme, footer, activity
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

1. Copy a small tool folder, like `TropSave/`, and rename it.
2. Change `data-site` in its `index.html`.
3. Add one line to `SITES` in `assets/tropverse.js`:
   ```js
   { id: "tropnew", name: "TropNew", path: "TropNew", icon: "Nw", color: "#7fd1c7", cat: "Everyday", desc: "What it does", isNew: true },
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

**One site.** The 9 existing sites, the hub and 10 new tools are now one repo
with one design system. TropHub became the home page.

**Same look everywhere.** TropCode's style with a colour per tool, the
Outfit font, one light/dark switch that every tool follows (also across open
tabs), a shared top bar with a searchable site menu (Ctrl K) and a shared footer.
Duplicate theme buttons and credit footers on the older sites are hidden.

**Bugs fixed in the existing sites**
- TravelTropia: the log-in screen had dark text on a dark background in dark
  mode, and its card stayed white. It now follows the theme.
- TropSplit: links to Trally and TravelTropia pointed at fixed addresses; they
  are now relative, so "Send to Trally" and "Import from TravelTropia" work on
  any address.
- Tropyglot, TravelTropia, Trally and TropSplit each had their own theme
  setting that could fight the shared one; they now follow the shared theme.
- TropCode and TropPalette had colours that only worked in one theme; both
  now work in light and dark.
- The hub said "press 1–6" with 9 sites and had an "Add site" login that can't
  protect anything on a static site; both are gone (sites come from `SITES`).
- pdf.js is shared between Trally and TropPDF instead of living inside Trally.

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
