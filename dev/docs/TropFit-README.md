# TropFit

**Outfits from your own closet.** Upload photos of your clothes and TropFit builds colour-matched outfits for the occasion and the weather, using real styling rules instead of random picks.

Everything runs in the browser. Photos are stored on your device (IndexedDB) and never uploaded anywhere.

## Features

- **Photo upload**: drag and drop, file picker or paste. Several photos at once go through a quick review queue.
- **Automatic colour detection**: TropFit ignores the background and finds the garment's main (and second) colour. Tap the photo to pick an exact colour yourself.
- **The outfit brain** scores every combination on:
  - colour harmony: neutrals, one accent, analogous, complementary and tonal looks, with penalties for clashes and too many bright colours
  - light/dark contrast
  - one print at a time
  - matching dressiness (Sporty → Formal) for the occasion
  - weather (coats when it's cold, no outer layer when it's hot)
  - matching shoe and bag tones
  - rotation: pieces you wore recently rest for a few days
- **Occasions**: Casual, Active, Smart casual, Work, Date night, Formal.
- **Local weather**: one tap uses your location and the free [Open-Meteo](https://open-meteo.com) API to set hot, mild or cold.
- **Lock and swap**: keep a piece and shuffle the rest, or swap a single piece for the next best match.
- **Style this piece**: build outfits around any item in your closet.
- **Palettes**: 9 stylist palettes (Navy & Camel, Monochrome, Earth Tones…), each showing how many of your pieces fit it.
- **Saved outfits**, **Wear today** tracking and least-worn sorting.
- **Demo closet**: try the app instantly with illustrated sample pieces.
- **Backup**: export and import your whole closet as a `.json` file, which lets you move it between devices or browsers.
- Responsive (bottom tab bar on phones), dark mode, keyboard accessible, no build step and no dependencies.

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `tropfit`).
2. Upload the contents of this folder (`index.html`, `css/`, `js/`, `README.md`) to the repository root. Use **Add file → Upload files** and drag them in.
3. Open **Settings → Pages**, set **Source** to *Deploy from a branch*, then choose `main` and `/ (root)`. Save.
4. After a minute your site is live at `https://<your-username>.github.io/tropfit/`.

You can also double-click `index.html` to run it locally, or serve it with `python3 -m http.server`.

## Tips for good results

- Shoot each piece flat or on a hanger against a **plain background that contrasts with the garment**. A white shirt on a white bed is hard to detect.
- Check the detected type, dressiness and warmth once. Every outfit is built from those values.
- Mark prints as **Print / pattern** and set their second colour.

## Files

```
index.html        page structure
css/style.css     design (light and dark)
js/color.js       colour detection, naming, families, harmony rules
js/engine.js      outfit generation and scoring
js/store.js       IndexedDB storage
js/demo.js        illustrated demo closet
js/app.js         user interface
```

## Privacy

There is no server, account or tracking. Your data lives in your browser's storage for this site. Clearing site data deletes it, so export a backup now and then. The only outside requests are Google Fonts and, if you tap "Use my local weather", Open-Meteo, which receives coordinates rounded to about 1 km.
