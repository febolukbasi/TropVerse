# TropCode

**Tiny games for learning to code, from first steps to expert tricks.**
Python · JavaScript · Java · C# · C++ · HTML · CSS

TropCode is a static website: plain HTML, CSS and JavaScript with no build step, no server and no framework. Drop it on GitHub Pages (or any static host) and it works.

## What's inside

| | |
|---|---|
| **7 languages** | Python, JavaScript, Java, C#, C++, HTML, CSS |
| **422 exercises** | Every answer is verified by actually running it (see [Verified content](#verified-content)) |
| **8 game types** | Learn, Output Oracle, Bug Hunt, Fill the Gap, Code Order, Term Match, Lightning Round, Code Lab |
| **42 lessons + glossaries** | Short lessons with examples and key points for every language |
| **Code Labs** | Real Python (Pyodide) and JavaScript run in the browser; HTML and CSS render in a live preview with automatic checks |
| **Progression** | XP, 12 levels, 41 badges, combos, a Daily Trio and day streaks |
| **Social** | Player profiles, friends, leaderboards and Lightning challenges |

Every exercise has a **Reveal answer** button with an explanation. Difficulty can be set to Beginner, Intermediate, Expert or Mixed.

## Run it locally

You only need a browser. For the most reliable result, serve the `site` folder rather than double-clicking the file:

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

(Any static server works, for example `npx serve site`.)

## Publish on GitHub Pages

1. Create a new repository on GitHub, for example `tropcode`.
2. Upload this whole folder. With git:
   ```bash
   cd tropcode
   git init
   git add .
   git commit -m "TropCode"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/tropcode.git
   git push -u origin main
   ```
   Or, on GitHub, use **Add file → Upload files** and drag in the folder's contents (including the hidden `.github` folder).
3. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. The included workflow (`.github/workflows/pages.yml`) publishes the `site` folder on every push to `main`. After a minute or so the site is live at `https://YOUR-NAME.github.io/tropcode/`. You can follow progress in the **Actions** tab.

> Prefer not to use Actions? Rename `site` to `docs`, then in **Settings → Pages** choose **Deploy from a branch**, branch `main`, folder `/docs`.

## Accounts, friends and leaderboards

TropCode picks how to store progress automatically:

| Where it runs | Login | Friends across devices |
|---|---|---|
| **Your own site, no setup** (default) | Local players with optional PIN | Same device only: add a player per person; they share a leaderboard and can challenge each other |
| **Your own site + Firebase** | Google or email/password | ✅ Yes |
| **Inside Claude** (as a Claude artifact) | Your Claude account | ✅ Yes, with people the page is shared with |

On a plain static site there's no server to hold accounts, so by default progress lives in the browser's `localStorage`. Players can move progress between devices with **Profile → Copy save code / Import save code**.

### Online accounts with Firebase (free, about 10 minutes)

1. Go to <https://console.firebase.google.com>, create a project (you can turn Analytics off).
2. **Build → Authentication → Get started.** Enable **Google** and **Email/Password**.
3. **Authentication → Settings → Authorized domains:** add `YOUR-NAME.github.io` (and `localhost` for testing).
4. **Build → Firestore Database → Create database** (production mode, any region).
5. In **Firestore → Rules**, paste the contents of [`firestore.rules`](firestore.rules) and publish. These rules let signed-in players read the leaderboard and write only their own profile.
6. **Project settings (gear icon) → General → Your apps → Web app (`</>`)**: register an app and copy the `firebaseConfig` values.
7. Paste them into [`site/js/config.js`](site/js/config.js):
   ```js
   window.TROP_CONFIG = {
     firebase: {
       apiKey: "…",
       authDomain: "your-project.firebaseapp.com",
       projectId: "your-project",
       appId: "1:…:web:…"
     }
   };
   ```
8. Commit and push. Visitors now see a sign-in screen, and friends, leaderboards and challenges work across devices.

The Firebase web config is meant to be public; security comes from the Firestore rules, so don't skip step 5. The free Spark plan is plenty for a class or a group of friends.

## Project structure

```
site/                    ← the website (this is what gets published)
  index.html
  favicon.svg
  css/style.css
  js/app.js              ← the app: routing, games, XP, badges, friends
  js/backends.js         ← storage: local / Firebase / Claude
  js/checker.js          ← checks for HTML and CSS labs
  js/logo3d.js           ← the 3D infinity logo (Three.js, with an SVG fallback)
  js/config.js           ← your settings (Firebase)
  js/bank.js             ← all exercises (generated, don't edit by hand)
tools/
  data/py.py … css.py    ← exercise sources, one file per language
  verify.py              ← runs every exercise and regenerates site/js/bank.js
  test_ui.py             ← browser smoke test that plays every game
firestore.rules          ← security rules for the optional Firebase mode
.github/workflows/       ← GitHub Pages deploy (+ optional content check)
```

External resources loaded from CDNs: Google Fonts (Outfit, JetBrains Mono), Three.js r128 (cdnjs) for the logo, Pyodide 0.26.4 (jsDelivr, only when a Python lab opens) and, if configured, the Firebase SDK.

## Verified content

Every exercise is checked by running it, so answers can't silently be wrong:

- **Python**: executed with Python 3; Code Order puzzles are brute-forced to make sure only one order works.
- **JavaScript**: run with Node.js (also brute-forced for Code Order); labs are run against their tests.
- **Java**: compiled and run with `javac`/`java`.
- **C#**: compiled with the .NET 8 SDK's `csc` and run.
- **C++**: compiled with `g++ -std=c++17` and run.
- **HTML/CSS**: rendered in Chromium (Playwright); each answer is read back from the live page. Lab solutions are checked with the same checker the site uses.

Bug Hunt items are verified both ways: the buggy version must fail and the fixed version must pass. Lightning claims are evaluated so the true/false key is computed, never typed by hand.

## Adding or editing exercises

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: edit `tools/data/<language>.py`, then run

```bash
python3 tools/verify.py
```

It reports any exercise whose answer doesn't match reality and, when everything passes, rewrites `site/js/bank.js`. You need the runtimes for the languages you check; skip the others with `--skip java,cs` (bank.js is only rebuilt when nothing is skipped).

## Browser support

Current Chrome, Edge, Firefox and Safari, on desktop and mobile. The 3D logo falls back to an SVG where WebGL isn't available, and animations respect *reduce motion*.

## Licence

MIT. See [LICENSE](LICENSE).
