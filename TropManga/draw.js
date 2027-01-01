/* TropManga page model: sizes, panel layouts, cleaning imported data and painting a page.
   The editor, the reader, covers and downloads all paint through paint(), so they always match. */
(function (root) {
  "use strict";
  const FONTS = { comic: '"Comic Sans MS", "Chalkboard SE", "Comic Neue", system-ui, sans-serif', sans: "system-ui, -apple-system, sans-serif", serif: 'Georgia, "Times New Roman", serif', loud: 'Impact, "Arial Black", sans-serif' };
  const num = (v, d, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const colour = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
  const picture = (v) => (typeof v === "string" && /^data:image\/(png|jpeg|webp|gif);base64,/.test(v) ? v : "");
  // iPhones refuse canvases much past 16 million pixels
  function size(w, h) {
    w = Math.round(num(w, 1000, 200, 4000)); h = Math.round(num(h, 1414, 200, 4000));
    if (w * h > 12e6) h = Math.floor(12e6 / w);
    return { w, h };
  }
  /* one element of a page, whatever a file claims it is */
  function element(e) {
    if (!e || !["panel", "bubble", "text"].includes(e.k)) return null;
    const o = { k: e.k, x: num(e.x, 0, -4000, 8000), y: num(e.y, 0, -4000, 8000), w: num(e.w, 200, 20, 8000), h: num(e.h, 200, 20, 8000) };
    if (e.k === "panel") return Object.assign(o, { line: num(e.line, 6, 0, 60), color: colour(e.color, "#111111"), fill: colour(e.fill, "#ffffff"), r: num(e.r, 0, 0, 400), img: picture(e.img), zoom: num(e.zoom, 1, 1, 5), ox: num(e.ox, 0, -1, 1), oy: num(e.oy, 0, -1, 1) });
    Object.assign(o, { text: String(e.text == null ? "" : e.text).slice(0, 2000), size: num(e.size, 36, 8, 400), font: Object.prototype.hasOwnProperty.call(FONTS, e.font) ? e.font : "comic", color: colour(e.color, "#111111") });
    if (e.k === "bubble") return Object.assign(o, { shape: ["speech", "thought", "shout", "box"].includes(e.shape) ? e.shape : "speech", tx: num(e.tx, o.x, -4000, 8000), ty: num(e.ty, o.y + o.h + 60, -4000, 8000) });
    return Object.assign(o, { outline: !!e.outline, rot: num(e.rot, 0, -180, 180) });
  }
  /* rectangles as fractions of the page inside its margin */
  const LAYOUTS = {
    one: [[0, 0, 1, 1]], rows2: [[0, 0, 1, .5], [0, .5, 1, .5]], rows3: [[0, 0, 1, 1 / 3], [0, 1 / 3, 1, 1 / 3], [0, 2 / 3, 1, 1 / 3]],
    grid: [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], top: [[0, 0, 1, .6], [0, .6, .5, .4], [.5, .6, .5, .4]],
    bottom: [[0, 0, .5, .4], [.5, 0, .5, .4], [0, .4, 1, .6]], zigzag: [[0, 0, .62, .3], [.62, 0, .38, .3], [0, .3, 1, .4], [0, .7, .38, .3], [.38, .7, .62, .3]]
  };
  function layout(name, w, h) {
    const m = Math.round(w * .04), g = Math.round(w * .02), W = w - 2 * m + g, H = h - 2 * m + g;
    return (LAYOUTS[name] || []).map(([x, y, pw, ph]) => element({ k: "panel", x: Math.round(m + x * W), y: Math.round(m + y * H), w: Math.round(pw * W - g), h: Math.round(ph * H - g) }));
  }

  /* pictures are kept as text inside the page; decode each once */
  const cache = new Map();
  function load(src) {
    let c = cache.get(src);
    if (!c) { const img = new Image(); c = { img, done: new Promise((ok) => { img.onload = img.onerror = () => ok(); }) }; img.src = src; cache.set(src, c); }
    return c;
  }
  const ready = (els) => Promise.all(els.filter((e) => e.img).map((e) => load(e.img).done));
  const forget = () => cache.clear();

  function lines(c, text, width) {
    const out = [];
    for (const para of text.split("\n")) {
      let line = "";
      // words, but Chinese and Japanese can break between any two characters
      for (const word of para.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+|\s+/g) || [""]) {
        if (line.trim() && c.measureText(line + word).width > width && word.trim()) { out.push(line.trim()); line = word; }
        else line += word;
      }
      out.push(line.trim());
    }
    return out;
  }
  function words(c, e, stroke) {
    c.font = `${e.font === "loud" ? 400 : 600} ${e.size}px ${FONTS[e.font]}`; c.textAlign = "center"; c.textBaseline = "middle";
    const ls = lines(c, e.text, e.w * (e.k === "bubble" && e.shape !== "box" ? .78 : .94)), lh = e.size * 1.2, cx = e.x + e.w / 2, y0 = e.y + e.h / 2 - ((ls.length - 1) * lh) / 2;
    ls.forEach((l, i) => {
      if (stroke) { c.lineWidth = Math.max(3, e.size / 6); c.lineJoin = "round"; c.strokeStyle = e.color.toLowerCase() === "#ffffff" ? "#111111" : "#ffffff"; c.strokeText(l, cx, y0 + i * lh); }
      c.fillStyle = e.color; c.fillText(l, cx, y0 + i * lh);
    });
  }
  function bubble(c, e, lw) {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2, rx = e.w / 2, ry = e.h / 2;
    const body = new Path2D();
    if (e.shape === "box") body.rect(e.x, e.y, e.w, e.h);
    else if (e.shape === "shout") { for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, k = i % 2 ? .84 : 1.08; body[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } body.closePath(); }
    else body.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    let tail = null;
    if (e.shape === "speech" || e.shape === "shout") {
      const a = Math.atan2((e.ty - cy) / ry, (e.tx - cx) / rx);
      tail = new Path2D();
      tail.moveTo(cx + Math.cos(a - .22) * rx * .82, cy + Math.sin(a - .22) * ry * .82); tail.lineTo(e.tx, e.ty); tail.lineTo(cx + Math.cos(a + .22) * rx * .82, cy + Math.sin(a + .22) * ry * .82); tail.closePath();
    }
    c.strokeStyle = "#111111"; c.fillStyle = "#ffffff"; c.lineWidth = lw * 2; c.lineJoin = "round";
    if (tail) c.stroke(tail);
    c.stroke(body); c.fill(body); if (tail) c.fill(tail); // filling after stroking hides the seam
    if (e.shape === "thought") [.35, .65, .9].forEach((t, i) => {
      const x = cx + (e.tx - cx) * t, y = cy + (e.ty - cy) * t;
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1.15) return;
      c.beginPath(); c.arc(x, y, Math.max(4, Math.min(rx, ry) * (.17 - i * .045)), 0, Math.PI * 2); c.stroke(); c.fill();
    });
  }
  /* ink is a canvas (or nothing) holding the hand drawing, painted between the panels and the lettering */
  function paint(c, page, ink) {
    c.save();
    c.fillStyle = page.bg; c.fillRect(0, 0, page.w, page.h);
    for (const e of page.els) {
      if (e.k !== "panel") continue;
      const box = new Path2D();
      if (e.r && box.roundRect) box.roundRect(e.x, e.y, e.w, e.h, e.r); else box.rect(e.x, e.y, e.w, e.h);
      c.fillStyle = e.fill; c.fill(box);
      const img = e.img && load(e.img).img;
      if (img && img.naturalWidth) {
        const s = Math.max(e.w / img.naturalWidth, e.h / img.naturalHeight) * e.zoom, w = img.naturalWidth * s, h = img.naturalHeight * s;
        c.save(); c.clip(box); c.drawImage(img, e.x + (e.w - w) / 2 * (1 - e.ox), e.y + (e.h - h) / 2 * (1 - e.oy), w, h); c.restore();
      }
      if (e.line) { c.lineWidth = e.line; c.strokeStyle = e.color; c.stroke(box); }
    }
    if (ink) c.drawImage(ink, 0, 0);
    for (const e of page.els) {
      if (e.k === "bubble") { bubble(c, e, Math.max(2, page.w / 260)); words(c, e, false); }
      else if (e.k === "text") {
        c.save(); const cx = e.x + e.w / 2, cy = e.y + e.h / 2; c.translate(cx, cy); c.rotate(e.rot * Math.PI / 180); c.translate(-cx, -cy); words(c, e, e.outline); c.restore();
      }
    }
    c.restore();
  }

  /* a text file becomes chapters at lines like "# Name" or "Chapter 3" */
  function chapters(text) {
    const out = [];
    let cur = null;
    for (const line of String(text).replace(/\r\n?/g, "\n").split("\n")) {
      const head = /^#{1,3}\s+(.+)$/.exec(line) || /^\s*((?:chapter|prologue|epilogue)\b.{0,80})$/i.exec(line);
      if (head) out.push((cur = { title: head[1].trim(), text: "" }));
      else { if (!cur) { if (!line.trim()) continue; out.push((cur = { title: "", text: "" })); } cur.text += line + "\n"; }
    }
    out.forEach((c) => { c.text = c.text.trim(); });
    return out.length ? out : [{ title: "", text: "" }];
  }

  const api = { FONTS, size, element, layout, LAYOUTS, paint, ready, forget, chapters, colour, picture };
  if (typeof module !== "undefined") module.exports = api;
  else root.TropMangaDraw = api;
})(this);
