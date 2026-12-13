# TropPalette

TropPalette makes color palettes, pulls the colors out of an image and checks text contrast for readability (WCAG 2.2).

It is a plain static website: HTML, CSS and JavaScript with no build step, no dependencies and no tracking. Images are processed in the browser and never uploaded.

## Features

**Palette generator**
- 7 harmonies: analogous, monochromatic, complementary, split complementary, triadic, tetradic, random
- 2 to 10 colors; lock swatches you like and generate again (or press `Space`)
- Edit any swatch, copy its hex with a click, and see its contrast against white and black
- Export as CSS variables, SCSS, JSON or a hex list
- Share link (`?p=0F766E-F59E0B-...`) that reopens the exact palette
- Contrast grid that tests every color pair in the palette

**Colors from an image**
- Drag and drop, choose a file or paste (`Ctrl/⌘+V`)
- Finds 2 to 10 main colors (k-means clustering) and shows how much of the image each one covers
- Eyedropper: click the image to pick one exact pixel
- Send the colors to the palette or straight to the contrast checker

**Contrast checker**
- WCAG ratio with AA and AAA results for normal text, large text and UI parts
- Live preview
- Suggests the closest passing colors (same hue, adjusted lightness)
- Ratios are never rounded up, so 4.49 is never shown as 4.5

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `troppalette`.
2. Upload every file and folder in this project to the repository root, keeping the folders (`css/`, `js/`). On github.com you can drag them onto **Add file → Upload files**.
3. Open **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, then pick the `main` branch and the `/ (root)` folder and click **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/troppalette/`.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
index.html       page markup
css/styles.css   styles
js/color.js      color math: conversions, WCAG contrast, harmonies, extraction
js/app.js        user interface
.nojekyll        tells GitHub Pages to serve the files as they are
```
