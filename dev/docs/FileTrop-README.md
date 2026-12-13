# FileTrop

FileTrop converts files between formats right in your browser: JPG to PNG, MP3 to WAV, MOV to MP4 and more.
Nothing is uploaded. Every conversion runs on your own device.

## Features

- **Images:** JPG, PNG, WEBP, GIF, BMP, SVG, ICO, AVIF, TIFF, TGA → PNG, JPG, WEBP, BMP, ICO (multi-size), GIF
- **Audio:** MP3, WAV, OGG, FLAC, AAC, M4A, OPUS, WMA, AIFF, AMR → MP3, WAV, OGG, FLAC, AAC, M4A, OPUS, AIFF
- **Video:** MP4, MOV, WEBM, MKV, AVI, FLV, WMV, M4V, 3GP, MPEG, TS → MP4, WEBM, MOV, MKV, AVI, GIF
- **Extract audio** from any video (MP3, WAV, M4A, OGG, FLAC)
- **Animated GIF → MP4 / WEBM**
- Convert many files at once, or set them all to one format with "Convert all to"
- Download each file, or everything as a single `.zip`
- Options for image quality, image size, audio bitrate and video quality
- Fast stream copy when possible (e.g. most MOV → MP4 conversions take seconds)
- Drag and drop, file picker or paste from the clipboard
- Automatic light and dark mode, works on phones

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `filetrop`).
2. Click **Add file → Upload files** and drag in **everything inside this folder**, including the `lib` folder
   and the hidden `.nojekyll` file. Every file is under GitHub's 25 MB upload limit.
   (On a Mac, press <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>.</kbd> in Finder to show hidden files.)
3. Commit the files.
4. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, pick `main` and `/ (root)`, and save.
5. After a minute your site is live at `https://<your-username>.github.io/filetrop/`.

Using git instead:

```bash
git init
git add .
git commit -m "FileTrop"
git branch -M main
git remote add origin https://github.com/<your-username>/filetrop.git
git push -u origin main
```

## Run it on your computer

Image conversion works if you just open `index.html`. Audio and video need the page to be served over http,
because browsers block the converter engine on `file://` pages. From this folder run one of:

```bash
npx serve
# or
python3 -m http.server 8000
```

and open the address it prints (for example `http://localhost:8000`).

## How it works

| Part | What it does |
| --- | --- |
| `index.html` | The page |
| `style.css` | All styling |
| `script.js` | The app: file list, conversion queue, image conversion, ZIP builder |
| `lib/ffmpeg/` | [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) wrapper (runs FFmpeg in a Web Worker) |
| `lib/ffmpeg-core/` | The FFmpeg engine compiled to WebAssembly, split in two parts to stay under 25 MB each |

- Images are converted with the browser's built-in canvas, so they're instant. BMP and ICO files are written by
  `script.js` directly. Images the browser can't read itself (like TIFF in Chrome) are decoded with FFmpeg first.
- Audio and video use FFmpeg. The engine (about 31 MB) only downloads the first time you convert audio or video,
  and your browser caches it.
- Video runs on a single thread, so re-encoding long or high-resolution videos takes a while. Files up to a few
  hundred MB work well. Very large files can run out of browser memory.

## Browser support

Recent versions of Chrome, Edge, Firefox and Safari. Converting to WEBP needs a browser that can create WEBP images
(Safari 17 or newer). Reading AVIF images depends on the browser.

## License

FileTrop's own code (`index.html`, `style.css`, `script.js`) is released under the MIT License, see `LICENSE`.

Third-party code in `lib/` keeps its own license:

- `lib/ffmpeg/`: ffmpeg.wasm, MIT License
- `lib/ffmpeg-core/`: FFmpeg core built by the ffmpeg.wasm project, GPL-2.0-or-later (it includes x264)

See `lib/THIRD-PARTY-NOTICES.md`.
