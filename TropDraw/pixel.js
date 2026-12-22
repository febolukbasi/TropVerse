/* TropDraw: pixel art and small animations (Pixel art tab).
   app.js calls TropPixel.init({ DB, gallery, state, save }). A picture is n x n pixels with 1-24 frames;
   a frame is an Int32Array with -1 for see-through and 0xRRGGBB for a colour. Frames are never changed in place
   once they are in the history, so undo only has to remember which frames there were. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const WIP = "tropdraw.pixel", MAX_FRAMES = 24, SIZES = [8, 16, 24, 32, 48, 64];
  const TOOLS = [["pen", "✏️", "Pencil (B)"], ["erase", "🧽", "Eraser (E)"], ["fill", "🪣", "Fill (F)"], ["line", "╱", "Line (L)"], ["rect", "▭", "Rectangle (R)"], ["oval", "◯", "Circle (O)"], ["move", "✥", "Move the picture (V)"], ["pick", "💧", "Colour picker (I)"]];
  const KEYS = { b: "pen", e: "erase", f: "fill", l: "line", r: "rect", o: "oval", v: "move", i: "pick" };
  const PALETTES = {
    bright: ["Bright", "1a1c2c 5d275d b13e53 ef7d57 ffcd75 a7f070 38b764 257179 29366f 3b5dc9 41a6f6 73eff7 f4f4f4 94b0c2 566c86 333c57"],
    retro: ["Retro console", "000000 1d2b53 7e2553 008751 ab5236 5f574f c2c3c7 fff1e8 ff004d ffa300 ffec27 00e436 29adff 83769c ff77a8 ffccaa"],
    pocket: ["Pocket green", "0f380f 306230 8bac0f 9bbc0f"],
    soft: ["Soft pastel", "4a3f55 8e6c88 c98ca7 f1b5b9 fbe0d2 fff8ec c9e4ca 87bba2 5b8e8f 6c8ebf a7c7e7 d5e3f0 f6d186 ed9b6d b8b8c8 6b6b80"],
    nature: ["Nature", "20160f 4b2f1a 7a4a24 a9713a d6a860 f2ddb0 1e3a1f 356b32 5f9e3f a8cf5a 1d3f5e 2f7198 6cb5d0 c8e8ee 8d9196 f7f5ee"],
    skin: ["People", "2b1b17 4a2c23 6f4130 95593f bd7c56 dca27a f0c6a0 fbe3cc 1b1b1f 5a3a22 a5662f e0b04f c8452f 3d6fb0 f4f4f4 7a7f8a"],
    grey: ["Greys", "000000 242424 494949 6d6d6d 929292 b6b6b6 dbdbdb ffffff"]
  };
  const hex = (c) => "#" + c.toString(16).padStart(6, "0"), rgb = (h) => parseInt(h.replace("#", ""), 16);
  const palette = () => (PALETTES[S.palette] || PALETTES.bright)[1].split(" ").map((h) => parseInt(h, 16));
  const blankFrame = (n) => new Int32Array(n * n).fill(-1);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- document and history ---------- */
  let S = { tool: "pen", color: 0x1a1c2c, palette: "bright", brush: 1, mirror: false, grid: true, onion: true, bg: "none" };
  let doc = { n: 16, fps: 6, frames: [blankFrame(16)], at: 0 }, id = null, name = "", dirty = false;
  let undos = [], redos = [], host = null;
  const snap = () => ({ n: doc.n, fps: doc.fps, frames: doc.frames.slice(), at: doc.at });
  function remember(before) { undos.push(before || snap()); if (undos.length > 80) undos.shift(); redos = []; }
  function travel(a, b) { if (!a.length || stroke) return; b.push(snap()); const n = doc.n; doc = a.pop(); if (doc.n !== n) fit(); touched(); all(); }
  const cur = () => doc.frames[doc.at];
  const empty = () => doc.frames.every((f) => f.every((c) => c < 0));
  /* saved form: a colour list plus run-length text per frame ("a*5,b" = colour a five times, then b once) */
  function pack() {
    const cols = [-1], ix = new Map([[-1, 0]]);
    const f = doc.frames.map((fr) => { const out = []; for (let i = 0; i < fr.length;) { let k = i + 1; while (k < fr.length && fr[k] === fr[i]) k++; if (!ix.has(fr[i])) { ix.set(fr[i], cols.length); cols.push(fr[i]); } out.push(ix.get(fr[i]).toString(36) + (k - i > 1 ? "*" + (k - i).toString(36) : "")); i = k; } return out.join(","); });
    return { n: doc.n, fps: doc.fps, cols: cols.slice(1).map((c) => c.toString(16).padStart(6, "0")), f };
  }
  function unpack(o) {
    if (!o || !SIZES.includes(o.n) || !Array.isArray(o.f) || !o.f.length || !Array.isArray(o.cols)) return null;
    const cols = [-1, ...o.cols.map((h) => parseInt(h, 16))];
    const frames = o.f.slice(0, MAX_FRAMES).map((s) => { const fr = blankFrame(o.n); let i = 0; String(s).split(",").forEach((t) => { const [c, k] = t.split("*"), m = k ? parseInt(k, 36) : 1, v = cols[parseInt(c, 36)] ?? -1; for (let j = 0; j < m && i < fr.length; j++) fr[i++] = v; }); return fr; });
    return { n: o.n, fps: Math.max(1, Math.min(20, +o.fps || 6)), frames, at: 0 };
  }
  let wt = 0;
  function writeWip() { clearTimeout(wt); wt = 0; try { localStorage.setItem(WIP, JSON.stringify({ ...pack(), at: doc.at, id, name: $("pxName").value, dirty })); } catch (e) { /* storage is full: saving to the gallery still works */ } }
  function touched() { dirty = true; clearTimeout(wt); wt = setTimeout(writeWip, 700); status(); }
  function status() { $("pxStatus").textContent = dirty ? (empty() && !id ? "" : "Unsaved changes") : id ? "Saved" : ""; $("pxUndo").disabled = !undos.length; $("pxRedo").disabled = !redos.length; }

  /* ---------- drawing on the screen ---------- */
  const cv = $("pxCv"), ctx = cv.getContext("2d"), tmp = document.createElement("canvas"), tctx = tmp.getContext("2d");
  let view = { z: 1, x: 0, y: 0 }, playing = false, playAt = 0;
  const fit = () => { view = { z: 1, x: 0, y: 0 }; };
  function clampView() { const m = 1 - 1 / view.z; view.x = Math.max(0, Math.min(m, view.x)); view.y = Math.max(0, Math.min(m, view.y)); }
  function toCanvas(f, n, c = tmp, bg = -1) { c.width = c.height = n; const x = c.getContext("2d"), im = x.createImageData(n, n), d = im.data; for (let i = 0; i < f.length; i++) { const v = f[i] < 0 ? bg : f[i]; if (v < 0) continue; d[i * 4] = v >> 16; d[i * 4 + 1] = (v >> 8) & 255; d[i * 4 + 2] = v & 255; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; }
  let raf = 0;
  const paint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
  function render() {
    const css = cv.clientWidth; if (!css) return;
    const W = Math.round(css * Math.min(3, window.devicePixelRatio || 1)); if (cv.width !== W) cv.width = cv.height = W;
    const n = doc.n, s = (W * view.z) / n, ox = -view.x * W * view.z, oy = -view.y * W * view.z;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, W, W);
    const put = (f, a) => { toCanvas(f, n); ctx.globalAlpha = a; ctx.drawImage(tmp, ox, oy, s * n, s * n); ctx.globalAlpha = 1; };
    if (playing) { put(doc.frames[playAt % doc.frames.length], 1); return; }
    if (S.onion && doc.at > 0) put(doc.frames[doc.at - 1], 0.28);
    put(stroke && stroke.px ? stroke.px : cur(), 1);
    if (S.grid && s >= 5 * (W / css)) {
      ctx.lineWidth = 1; for (let i = 0; i <= n; i++) { ctx.strokeStyle = i === n / 2 ? "rgba(110,120,130,.75)" : i % 8 === 0 ? "rgba(110,120,130,.5)" : "rgba(110,120,130,.24)"; const x = Math.round(ox + i * s) + 0.5, y = Math.round(oy + i * s) + 0.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, W); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    if (S.mirror) { ctx.strokeStyle = "rgba(230,70,90,.8)"; ctx.lineWidth = 2; const x = ox + (n / 2) * s; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, W); ctx.stroke(); ctx.setLineDash([]); }
  }

  /* ---------- tools ---------- */
  let stroke = null;
  function dot(px, x, y, c) { const b = S.brush, o = Math.floor((b - 1) / 2), n = doc.n; for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) { const X = x - o + i, Y = y - o + j; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; px[Y * n + X] = c; if (S.mirror) px[Y * n + (n - 1 - X)] = c; } }
  function line(px, a, b, c) { let { x: x0, y: y0 } = a; const { x: x1, y: y1 } = b, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { dot(px, x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function rect(px, a, b, c) { const p = { x: b.x, y: a.y }, q = { x: a.x, y: b.y }; line(px, a, p, c); line(px, p, b, c); line(px, b, q, c); line(px, q, a, c); }
  function oval(px, a, b, c) { // Zingl's ellipse in a box: even and odd sizes both come out symmetrical
    let x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    const A = x1 - x0, B = y1 - y0; if (A < 2 || B < 2) return rect(px, a, b, c);
    let b1 = B & 1, dx = 4 * (1 - A) * B * B, dy = 4 * (b1 + 1) * A * A, err = dx + dy + b1 * A * A;
    y0 += (B + 1) >> 1; y1 = y0 - b1; const a8 = 8 * A * A, b8 = 8 * B * B;
    do { dot(px, x1, y0, c); dot(px, x0, y0, c); dot(px, x0, y1, c); dot(px, x1, y1, c); const e2 = 2 * err; if (e2 <= dy) { y0++; y1--; err += dy += a8; } if (e2 >= dx || 2 * err > dy) { x0++; x1--; err += dx += b8; } } while (x0 <= x1);
    while (y0 - y1 < B) { dot(px, x0 - 1, y0, c); dot(px, x1 + 1, y0++, c); dot(px, x0 - 1, y1, c); dot(px, x1 + 1, y1--, c); }
  }
  function flood(px, x, y, c) { const n = doc.n, t = px[y * n + x]; if (t === c) return; const st = [[x, y]]; while (st.length) { const [a, b] = st.pop(); if (a < 0 || b < 0 || a >= n || b >= n || px[b * n + a] !== t) continue; px[b * n + a] = c; st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } }
  function shift(px, dx, dy) { const n = doc.n, out = blankFrame(n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n) out[Y * n + X] = px[y * n + x]; } return out; }
  function at(e, loose) { const r = cv.getBoundingClientRect(), n = doc.n; const p = { x: Math.floor((view.x + (e.clientX - r.left) / r.width / view.z) * n), y: Math.floor((view.y + (e.clientY - r.top) / r.height / view.z) * n) }; if (!loose) { p.x = Math.max(0, Math.min(n - 1, p.x)); p.y = Math.max(0, Math.min(n - 1, p.y)); } return p; }
  const fingers = new Map(); let pinch = null;
  cv.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return; e.preventDefault(); if (playing) stopPlay();
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (fingers.size === 2) { stroke = null; const [a, b] = [...fingers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, v: { ...view } }; paint(); return; }
    if (fingers.size > 2 || pinch) return;
    const p = at(e, true), n = doc.n; if (p.x < 0 || p.y < 0 || p.x >= n || p.y >= n) return;
    if (S.tool === "pick") { stroke = { tool: "pick" }; look(p); return; }
    stroke = { tool: S.tool, a: p, last: p, base: cur(), px: cur().slice(), c: S.tool === "erase" ? -1 : S.color, before: snap() };
    if (S.tool === "fill") { flood(stroke.px, p.x, p.y, S.color); if (S.mirror) flood(stroke.px, n - 1 - p.x, p.y, S.color); } // drawn when the finger lifts, so a pinch can still cancel it
    else if (S.tool !== "move") dot(stroke.px, p.x, p.y, stroke.c);
    paint();
  });
  function look(p) { const c = cur()[p.y * doc.n + p.x]; if (c >= 0) { S.color = c; keep(); swatches(); } }
  cv.addEventListener("pointermove", (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && fingers.size >= 2) {
      const [a, b] = [...fingers.values()], r = cv.getBoundingClientRect(), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, z = Math.max(1, Math.min(8, pinch.v.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)));
      const fx = pinch.v.x + (pinch.mx - r.left) / r.width / pinch.v.z, fy = pinch.v.y + (pinch.my - r.top) / r.height / pinch.v.z; // the spot under the fingers stays under them
      view = { z, x: fx - (mx - r.left) / r.width / z, y: fy - (my - r.top) / r.height / z }; clampView(); zoomUI(); paint(); return;
    }
    if (!stroke) return;
    if (stroke.tool === "pick") return look(at(e));
    if (stroke.tool === "fill") return;
    if (stroke.tool === "pen" || stroke.tool === "erase") { (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((v) => { const p = at(v, true); line(stroke.px, stroke.last, p, stroke.c); stroke.last = p; }); }
    else {
      let p = at(e, stroke.tool === "move"); const a = stroke.a;
      if (e.shiftKey && (stroke.tool === "rect" || stroke.tool === "oval")) { const d = Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y)); p = { x: a.x + (p.x < a.x ? -d : d), y: a.y + (p.y < a.y ? -d : d) }; }
      stroke.last = p; if (stroke.tool === "move") stroke.px = shift(stroke.base, p.x - a.x, p.y - a.y); else { stroke.px = stroke.base.slice(); ({ line, rect, oval })[stroke.tool](stroke.px, a, p, stroke.c); }
    }
    paint();
  });
  function finish(e, cancelled) {
    fingers.delete(e.pointerId); if (pinch) { if (!fingers.size) pinch = null; return; }
    const s = stroke; stroke = null; if (!s || !s.px) return;
    if (cancelled || s.px.every((v, i) => v === s.base[i])) { paint(); return; }
    remember(s.before); doc.frames = doc.frames.slice(); doc.frames[doc.at] = s.px; touched(); paint(); thumb(doc.at);
    if (S.tool !== "erase" && s.c >= 0) recent();
  }
  cv.addEventListener("pointerup", (e) => finish(e)); cv.addEventListener("pointercancel", (e) => finish(e, true));
  cv.addEventListener("wheel", (e) => { if (!e.ctrlKey) return; e.preventDefault(); const r = cv.getBoundingClientRect(); zoom(view.z * Math.exp(-e.deltaY / 200), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  function zoom(z, px = 0.5, py = 0.5) { z = Math.max(1, Math.min(8, z)); const fx = view.x + px / view.z, fy = view.y + py / view.z; view = { z, x: fx - px / z, y: fy - py / z }; clampView(); zoomUI(); paint(); }
  function zoomUI() { $("pxFit").textContent = Math.round(view.z * 100) + "%"; $("pxOut").disabled = view.z <= 1; $("pxIn").disabled = view.z >= 8; }

  /* ---------- frames ---------- */
  function thumbs() { $("pxFrames").innerHTML = doc.frames.map((_, i) => `<button type="button" class="pxf" data-f="${i}" aria-pressed="${i === doc.at}" aria-label="Frame ${i + 1}"><canvas></canvas><span>${i + 1}</span></button>`).join(""); doc.frames.forEach((_, i) => thumb(i)); $("pxDel").disabled = doc.frames.length < 2; $("pxPlay").disabled = doc.frames.length < 2; $("pxAdd").disabled = $("pxDup").disabled = doc.frames.length >= MAX_FRAMES; $("pxL").disabled = doc.at === 0; $("pxR").disabled = doc.at === doc.frames.length - 1; $("pxGif").disabled = doc.frames.length < 2; $("pxSheet").disabled = doc.frames.length < 2; }
  function thumb(i) { const c = $("pxFrames").querySelector(`[data-f="${i}"] canvas`); if (c) toCanvas(doc.frames[i], doc.n, c); }
  function go(i) { stopPlay(); doc.at = Math.max(0, Math.min(doc.frames.length - 1, i)); thumbs(); paint(); const el = $("pxFrames").querySelector('[aria-pressed="true"]'), box = $("pxFrames"); if (el) box.scrollLeft = Math.max(0, el.offsetLeft - box.clientWidth / 2); }
  function frames(fn) { stopPlay(); remember(); doc.frames = doc.frames.slice(); fn(); touched(); go(doc.at); }
  let pt = 0;
  function play() { if (doc.frames.length < 2) return; playing = true; playAt = 0; const step = () => { paint(); pt = setTimeout(() => { playAt++; step(); }, 1000 / doc.fps); }; step(); $("pxPlay").textContent = "■ Stop"; }
  function stopPlay() { if (!playing) return; playing = false; clearTimeout(pt); $("pxPlay").textContent = "▶ Play"; paint(); }

  /* ---------- screen ---------- */
  function keep() { host.state.pixel = { ...S }; host.save(); }
  function tools() { $("pxTools").innerHTML = TOOLS.map(([k, ic, t]) => `<button class="tool" type="button" data-tool="${k}" aria-pressed="${S.tool === k}" title="${t}" aria-label="${t}">${ic}</button>`).join(""); [["pxMirror", S.mirror], ["pxGridBtn", S.grid], ["pxOnion", S.onion]].forEach(([i, v]) => $(i).setAttribute("aria-pressed", !!v)); $("pxBrush").value = S.brush; }
  const last = [];
  function recent() { if (palette().includes(S.color)) return; const i = last.indexOf(S.color); if (i === 0) return; if (i > 0) last.splice(i, 1); last.unshift(S.color); if (last.length > 6) last.pop(); swatches(); }
  function swatches() { $("pxSw").innerHTML = [...palette(), ...last].map((c) => `<button type="button" data-c="${c}" style="background:${hex(c)}" aria-pressed="${c === S.color}" aria-label="Colour ${hex(c)}"></button>`).join(""); $("pxColor").value = hex(S.color); $("pxPal").value = S.palette; }
  function all() { tools(); swatches(); $("pxSize").value = doc.n; $("pxFps").value = doc.fps; $("pxFpsV").textContent = doc.fps; $("pxBg").value = S.bg; thumbs(); zoomUI(); status(); paint(); }
  function resize(n) { // keeps the drawing in the middle
    if (n === doc.n) return; const old = doc.n, off = Math.floor((n - old) / 2); let cut = false; stopPlay(); remember();
    doc = { ...doc, n, frames: doc.frames.map((f) => { const o = blankFrame(n); for (let y = 0; y < old; y++) for (let x = 0; x < old; x++) { const c = f[y * old + x]; if (c < 0) continue; const X = x + off, Y = y + off; if (X >= 0 && Y >= 0 && X < n && Y < n) o[Y * n + X] = c; else cut = true; } return o; }) };
    fit(); touched(); all(); if (cut) TV.toast("The edges were cut off. Undo brings them back");
  }

  /* ---------- photo to pixels ---------- */
  function photo(file) {
    const url = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(url); TV.toast("Couldn't open that picture"); };
    im.onload = () => {
      const n = doc.n, side = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement("canvas"); let s = Math.max(n, Math.min(1024, side));
      c.width = c.height = s; let x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, s, s); URL.revokeObjectURL(url);
      const d = x.getImageData(0, 0, s, s).data, pal = palette(), f = blankFrame(n);
      for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { // average each block, then take the nearest palette colour
        let r = 0, g = 0, b = 0, a = 0, k = 0; const y0 = Math.floor((Y * s) / n), y1 = Math.max(y0 + 1, Math.floor(((Y + 1) * s) / n)), x0 = Math.floor((X * s) / n), x1 = Math.max(x0 + 1, Math.floor(((X + 1) * s) / n));
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const o = (j * s + i) * 4, w = d[o + 3]; r += d[o] * w; g += d[o + 1] * w; b += d[o + 2] * w; a += w; k++; }
        if (a / k < 110) continue; r /= a; g /= a; b /= a; let best = 0, bd = Infinity;
        pal.forEach((p) => { const R = p >> 16, m = (R + r) / 2, dr = R - r, dg = ((p >> 8) & 255) - g, db = (p & 255) - b, q = (2 + m / 256) * dr * dr + 4 * dg * dg + (2 + (255 - m) / 256) * db * db; if (q < bd) { bd = q; best = p; } }); f[Y * n + X] = best;
      }
      frames(() => { doc.frames[doc.at] = f; }); TV.toast("Photo turned into pixels. Try another palette or size for a different look", 3500);
    };
    im.src = url;
  }

  /* ---------- examples ---------- */
  const EX = {
    heart: { n: 16, fps: 3, c: { r: "b13e53", d: "5d275d", w: "f4f4f4", p: "ef7d57" }, f: [
      "................|................|...ddd...ddd....|..drrrd.drrrd...|.drwprrdrrrrrd..|.drwrrrrrrrrrd..|.drprrrrrrrrrd..|.drrrrrrrrrrrd..|..drrrrrrrrrd...|...drrrrrrrd....|....drrrrrd.....|.....drrrd......|......drd.......|.......d........|................|................",
      "................|................|................|....dd...dd.....|...drrd.drrd....|..drwrrdrrrrd...|..drprrrrrrrd...|..drrrrrrrrrd...|...drrrrrrrd....|....drrrrrd.....|.....drrrd......|......drd.......|.......d........|................|................|................"] },
    ghost: { n: 16, fps: 4, c: { w: "f4f4f4", s: "94b0c2", k: "1a1c2c", p: "ef7d57" }, f: [
      "................|.....wwwwww.....|...wwwwwwwwww...|..wwwwwwwwwwww..|..wwwwwwwwwwws..|..wwkkwwwkkwws..|..wwkkwwwkkwws..|..wwwwwwwwwwws..|..wppwwkkwwpps..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..ww.www.www.s..|..w...w...w.....|................",
      "................|................|.....wwwwww.....|...wwwwwwwwww...|..wwwwwwwwwwww..|..wwwwwwwwwwws..|..wwkkwwwkkwws..|..wwkkwwwkkwws..|..wwwwwwwwwwws..|..wppwwkkwwpps..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..w.www.www.ws..|.....w...w...s..",
      "................|................|.....wwwwww.....|...wwwwwwwwww...|..wwwwwwwwwwww..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwkkwwwkkwws..|..wwwwwwwwwwws..|..wppwwkkwwpps..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..wwwwwwwwwwws..|..ww.www.www.s..|..w...w...w....."] }
  };
  function example(k) { const x = EX[k]; if (!x) return; stopPlay(); remember(); doc = { n: x.n, fps: x.fps, at: 0, frames: x.f.map((s) => Int32Array.from([...s.replace(/\|/g, "")].map((c) => (c === "." ? -1 : parseInt(x.c[c], 16))))) }; id = null; $("pxName").value = ""; fit(); touched(); all(); play(); }

  /* ---------- saving, files, sharing ---------- */
  const scale = () => Math.max(1, Math.floor(512 / doc.n));
  const bgOf = () => (S.bg === "white" ? 0xffffff : S.bg === "black" ? 0 : -1);
  function big(f, k) { const n = doc.n, bg = bgOf(), o = new Int32Array(n * k * n * k); for (let y = 0; y < n * k; y++) { const r = Math.floor(y / k) * n; for (let x = 0; x < n * k; x++) { const c = f[r + Math.floor(x / k)]; o[y * n * k + x] = c < 0 ? bg : c; } } return o; }
  const gif = (k = scale()) => new Blob([window.TropGif.encode({ w: doc.n * k, h: doc.n * k, frames: doc.frames.map((f) => big(f, k)), delay: Math.round(100 / doc.fps) })], { type: "image/gif" });
  const png = (list) => new Promise((ok) => { const k = scale(), n = doc.n, c = document.createElement("canvas"); c.width = n * k * list.length; c.height = n * k; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; list.forEach((f, i) => x.drawImage(toCanvas(f, n, tmp, bgOf()), i * n * k, 0, n * k, n * k)); c.toBlob(ok, "image/png"); });
  const fname = () => $("pxName").value.replace(/[^\p{L}\p{N}\- ]+/gu, "").trim() || "pixel art";
  async function give(blob, ext) { // on a phone the share sheet can save straight to Photos
    const file = new File([blob], `${fname()}.${ext}`, { type: blob.type });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    TV.download(file.name, blob);
  }
  async function store() {
    if (empty()) { TV.toast("Draw something first"); return; }
    const nm = $("pxName").value.trim() || `Pixel art ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" })}`; $("pxName").value = nm; id = id || uid();
    const small = Math.max(1, Math.floor(160 / doc.n)), blob = doc.frames.length > 1 ? gif() : await png(doc.frames);
    const thumbUrl = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(doc.frames.length > 1 ? gif(small) : blob); });
    try { await host.DB.put({ id, kind: "pixel", name: nm, t: Date.now(), blob, thumb: thumbUrl, px: pack() }); dirty = false; writeWip(); status(); host.gallery(); TV.toast("Saved to your gallery"); TV.log("tropdraw", "Saved pixel art", nm); }
    catch (e) { TV.toast("Couldn't save (storage full or blocked). Download it instead."); }
  }
  const risky = () => dirty && !empty() && !confirm("Unsaved changes to your pixel art will be lost. Go on?");
  function open(a) { const d = unpack(a.px); if (!d) { TV.toast("Couldn't open that one"); return false; } if (risky()) return false; stopPlay(); doc = d; id = a.id; $("pxName").value = a.name; undos = []; redos = []; dirty = false; fit(); all(); writeWip(); return true; }
  function fresh() { if (risky()) return; stopPlay(); doc = { n: doc.n, fps: doc.fps, frames: [blankFrame(doc.n)], at: 0 }; id = null; $("pxName").value = ""; undos = []; redos = []; dirty = false; fit(); all(); writeWip(); }

  function init(h) {
    host = h; S = { ...S, ...(h.state.pixel || {}) }; if (!PALETTES[S.palette]) S.palette = "bright";
    try { const w = JSON.parse(localStorage.getItem(WIP) || "null"), d = w && unpack(w); if (d) { doc = d; doc.at = Math.min(d.frames.length - 1, Math.max(0, +w.at || 0)); id = w.id || null; $("pxName").value = w.name || ""; dirty = !!w.dirty; } } catch (e) {}
    $("pxSize").innerHTML = SIZES.map((n) => `<option value="${n}">${n} × ${n}</option>`).join(""); $("pxPal").innerHTML = Object.entries(PALETTES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join("");
    $("pxTools").addEventListener("click", (e) => { const b = e.target.closest("[data-tool]"); if (b) { S.tool = b.dataset.tool; keep(); tools(); } });
    $("pxSw").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { S.color = +b.dataset.c; if (["erase", "pick", "move"].includes(S.tool)) S.tool = "pen"; keep(); swatches(); tools(); } });
    $("pxColor").addEventListener("input", () => { S.color = rgb($("pxColor").value); if (["erase", "pick", "move"].includes(S.tool)) S.tool = "pen"; keep(); tools(); $("pxSw").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.c === S.color)); });
    $("pxPal").addEventListener("change", () => { S.palette = $("pxPal").value; if (!palette().includes(S.color)) S.color = palette()[0]; keep(); swatches(); });
    $("pxBrush").addEventListener("change", () => { S.brush = +$("pxBrush").value; keep(); });
    [["pxMirror", "mirror"], ["pxGridBtn", "grid"], ["pxOnion", "onion"]].forEach(([i, k]) => $(i).addEventListener("click", () => { S[k] = !S[k]; keep(); tools(); paint(); }));
    $("pxUndo").addEventListener("click", () => { stopPlay(); travel(undos, redos); }); $("pxRedo").addEventListener("click", () => { stopPlay(); travel(redos, undos); });
    $("pxSize").addEventListener("change", () => resize(+$("pxSize").value));
    $("pxIn").addEventListener("click", () => zoom(view.z * 1.5)); $("pxOut").addEventListener("click", () => zoom(view.z / 1.5)); $("pxFit").addEventListener("click", () => zoom(1));
    $("pxFrames").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) go(+b.dataset.f); });
    $("pxAdd").addEventListener("click", () => frames(() => { doc.frames.splice(doc.at + 1, 0, blankFrame(doc.n)); doc.at++; }));
    $("pxDup").addEventListener("click", () => frames(() => { doc.frames.splice(doc.at + 1, 0, cur()); doc.at++; }));
    $("pxDel").addEventListener("click", () => frames(() => { doc.frames.splice(doc.at, 1); doc.at = Math.max(0, doc.at - 1); }));
    const swap = (d) => frames(() => { const j = doc.at + d; [doc.frames[doc.at], doc.frames[j]] = [doc.frames[j], doc.frames[doc.at]]; doc.at = j; });
    $("pxL").addEventListener("click", () => swap(-1)); $("pxR").addEventListener("click", () => swap(1));
    $("pxClear").addEventListener("click", () => { if (cur().some((c) => c >= 0)) frames(() => { doc.frames[doc.at] = blankFrame(doc.n); }); });
    $("pxPlay").addEventListener("click", () => (playing ? stopPlay() : play()));
    $("pxFps").addEventListener("input", () => { doc.fps = +$("pxFps").value; $("pxFpsV").textContent = doc.fps; touched(); });
    $("pxPhoto").addEventListener("change", (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) photo(f); });
    $("pxEx").addEventListener("change", () => { const k = $("pxEx").value; $("pxEx").value = ""; example(k); });
    $("pxBg").addEventListener("change", () => { S.bg = $("pxBg").value; keep(); });
    $("pxSave").addEventListener("click", store); $("pxNew").addEventListener("click", fresh); $("pxName").addEventListener("input", touched);
    $("pxGif").addEventListener("click", () => { if (empty()) return TV.toast("Draw something first"); give(gif(), "gif"); TV.log("tropdraw", "Exported a pixel animation", fname()); });
    $("pxPng").addEventListener("click", async () => { if (empty()) return TV.toast("Draw something first"); give(await png([cur()]), "png"); });
    $("pxSheet").addEventListener("click", async () => { if (empty()) return TV.toast("Draw something first"); give(await png(doc.frames), "png"); });
    window.addEventListener("resize", paint); if (window.ResizeObserver) new ResizeObserver(paint).observe(cv);
    window.addEventListener("pagehide", () => { if (wt) writeWip(); }); document.addEventListener("visibilitychange", () => { if (document.hidden) { if (wt) writeWip(); stopPlay(); } });
    all();
  }
  function key(e) {
    if (e.target.closest("input,select,textarea")) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === "z" || k === "y")) { e.preventDefault(); stopPlay(); k === "y" || e.shiftKey ? travel(redos, undos) : travel(undos, redos); return; }
    if ((e.ctrlKey || e.metaKey) && k === "s") { e.preventDefault(); store(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (KEYS[k]) { S.tool = KEYS[k]; keep(); tools(); }
    else if (k === "m") { S.mirror = !S.mirror; keep(); tools(); paint(); }
    else if (e.key === "[" || e.key === "]") { S.brush = Math.max(1, Math.min(4, S.brush + (e.key === "]" ? 1 : -1))); keep(); tools(); }
    else if (e.key === "," || e.key === "ArrowLeft") { e.preventDefault(); go(doc.at - 1); } else if (e.key === "." || e.key === "ArrowRight") { e.preventDefault(); go(doc.at + 1); }
    else if (e.code === "Space" && !e.target.closest("button")) { e.preventDefault(); playing ? stopPlay() : play(); }
  }
  window.TropPixel = { init, key, open, deleted: (x) => { if (x === id) { id = null; dirty = true; writeWip(); status(); } }, show: paint, hide: stopPlay, doc: () => doc, pack, unpack, gif, EX };
})();
