/* TropPix — image resize / crop / compress, fully in the browser. Settings: localStorage "troppix.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "troppix.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;

  let items = []; // { id, name, size, url, img, w, h }
  let sel = null;
  const S = Object.assign({ preset: "fit", w: 1600, h: 1600, pct: 50, ratio: "", fx: 0.5, fy: 0.5, rot: 0, flip: false, fmt: "image/jpeg", q: 82, bg: "#ffffff", up: false }, TV.load(KEY, {}) || {});
  const persist = () => TV.save(KEY, S);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(n >= 10485760 ? 0 : 1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
  const ext = (type) => ({ "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png" }[type]);

  /* ---- settings UI ---- */
  const FOCUS = [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [0.5, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]];
  $("focus").innerHTML = FOCUS.map((f, i) => `<button type="button" data-i="${i}" aria-label="Keep ${["top left", "top", "top right", "left", "centre", "right", "bottom left", "bottom", "bottom right"][i]}"></button>`).join("");
  function syncUI() {
    $("preset").value = S.preset; $("w").value = S.w; $("h").value = S.h; $("pct").value = S.pct; $("pctOut").textContent = S.pct + "%";
    $("ratio").value = S.ratio; $("fmt").value = S.fmt; $("q").value = S.q; $("qOut").textContent = S.q; $("bg").value = S.bg; $("up").checked = S.up;
    $("flip").setAttribute("aria-pressed", S.flip);
    const social = /^\d+x\d+$/.test(S.preset);
    $("whRow").hidden = !(S.preset === "fit" || S.preset === "exact");
    $("pctRow").hidden = S.preset !== "percent";
    $("ratioRow").hidden = S.preset === "exact" || social;
    const cropping = S.preset === "exact" || social || !!S.ratio;
    $("focusRow").hidden = !cropping;
    $("focus").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", FOCUS[i][0] === S.fx && FOCUS[i][1] === S.fy));
    $("qRow").hidden = S.fmt === "image/png";
    $("bgRow").style.visibility = S.fmt === "image/jpeg" ? "visible" : "hidden";
  }
  const onSet = (id, key, num) => $(id).addEventListener("input", (e) => {
    S[key] = e.target.type === "checkbox" ? e.target.checked : num ? Math.max(1, parseFloat(e.target.value) || 1) : e.target.value;
    persist(); syncUI(); schedule();
  });
  onSet("preset", "preset"); onSet("w", "w", true); onSet("h", "h", true); onSet("pct", "pct", true); onSet("ratio", "ratio");
  onSet("fmt", "fmt"); onSet("q", "q", true); onSet("bg", "bg"); onSet("up", "up");
  $("focus").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; [S.fx, S.fy] = FOCUS[b.dataset.i]; persist(); syncUI(); schedule(); });
  $("rotL").addEventListener("click", () => { S.rot = (S.rot + 270) % 360; persist(); schedule(); });
  $("rotR").addEventListener("click", () => { S.rot = (S.rot + 90) % 360; persist(); schedule(); });
  $("flip").addEventListener("click", () => { S.flip = !S.flip; persist(); syncUI(); schedule(); });

  /* ---- the actual image work ---- */
  function plan(it) {
    const rotated = S.rot % 180 !== 0;
    const sw = rotated ? it.h : it.w, sh = rotated ? it.w : it.h; // size after turning
    let aspect = null, outW, outH;
    const social = S.preset.match(/^(\d+)x(\d+)$/);
    if (social) { outW = +social[1]; outH = +social[2]; aspect = outW / outH; }
    else if (S.preset === "exact") { outW = Math.round(S.w); outH = Math.round(S.h); aspect = outW / outH; }
    else if (S.ratio) aspect = parseFloat(S.ratio);
    // crop box (in the turned image)
    let cw = sw, ch = sh;
    if (aspect) { if (sw / sh > aspect) cw = sh * aspect; else ch = sw / aspect; }
    const cx = (sw - cw) * S.fx, cy = (sh - ch) * S.fy;
    if (!outW) {
      if (S.preset === "percent") { outW = cw * S.pct / 100; outH = ch * S.pct / 100; }
      else if (S.preset === "fit") { const k = Math.min(S.w / cw, S.h / ch, S.up ? Infinity : 1); outW = cw * k; outH = ch * k; }
      else { outW = cw; outH = ch; }
    } else if (!S.up && (outW > cw || outH > ch) && !social) {
      const k = Math.min(cw / outW, ch / outH); outW *= k; outH *= k;
    }
    return { sw, sh, cx, cy, cw, ch, outW: Math.max(1, Math.round(outW)), outH: Math.max(1, Math.round(outH)) };
  }
  function render(it, maxSide) {
    const p = plan(it);
    // 1. turn / mirror the whole image
    const t = document.createElement("canvas");
    t.width = p.sw; t.height = p.sh;
    const tc = t.getContext("2d");
    tc.translate(p.sw / 2, p.sh / 2);
    tc.rotate((S.rot * Math.PI) / 180);
    if (S.flip) tc.scale(-1, 1);
    tc.drawImage(it.img, -it.w / 2, -it.h / 2);
    // 2. crop and scale, halving in steps for clean downscaling
    let W = p.outW, H = p.outH;
    if (maxSide && Math.max(W, H) > maxSide) { const k = maxSide / Math.max(W, H); W = Math.round(W * k); H = Math.round(H * k); }
    let src = t, sx = p.cx, sy = p.cy, sW = p.cw, sH = p.ch;
    while (sW / 2 >= W && sH / 2 >= H) {
      const half = document.createElement("canvas");
      half.width = Math.round(sW / 2); half.height = Math.round(sH / 2);
      const hc = half.getContext("2d");
      hc.imageSmoothingQuality = "high";
      hc.drawImage(src, sx, sy, sW, sH, 0, 0, half.width, half.height);
      src = half; sx = 0; sy = 0; sW = half.width; sH = half.height;
    }
    const out = document.createElement("canvas");
    out.width = W; out.height = H;
    const oc = out.getContext("2d");
    if (S.fmt === "image/jpeg") { oc.fillStyle = S.bg; oc.fillRect(0, 0, W, H); }
    oc.imageSmoothingQuality = "high";
    oc.drawImage(src, sx, sy, sW, sH, 0, 0, W, H);
    return { canvas: out, plan: p };
  }
  const encode = (canvas, type = S.fmt, q = S.q / 100) => new Promise((res) => canvas.toBlob((b) => res(b), type, q));

  /* ---- preview ---- */
  let timer = null, busy = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(update, 120); }
  async function update() {
    const it = items.find((x) => x.id === sel);
    if (!it) return;
    const token = ++busy;
    const { canvas, plan: p } = render(it);
    const pv = $("preview");
    // show a lighter copy on screen
    const k = Math.min(1, 1400 / Math.max(canvas.width, canvas.height));
    pv.width = Math.round(canvas.width * k); pv.height = Math.round(canvas.height * k);
    pv.getContext("2d").drawImage(canvas, 0, 0, pv.width, pv.height);
    $("meta").innerHTML = `<span>Before <b>${it.w} × ${it.h}</b> · ${kb(it.size)}</span><span>After <b>${p.outW} × ${p.outH}</b> · <b id="newSize">…</b></span>`;
    const blob = await encode(canvas);
    if (token !== busy || !blob) return;
    const ns = $("newSize");
    if (ns) { ns.textContent = kb(blob.size) + (it.size ? ` (${blob.size < it.size ? "−" : "+"}${Math.abs(Math.round((1 - blob.size / it.size) * 100))}%)` : ""); ns.className = blob.size < it.size ? "smaller" : "bigger"; }
  }

  function renderThumbs() {
    $("work").hidden = !items.length;
    $("nAll").textContent = items.length;
    $("thumbs").innerHTML = items.map((it) => `<div class="thumb${it.id === sel ? " is-sel" : ""}" data-id="${it.id}" role="button" tabindex="0" aria-label="Show ${esc(it.name)}"><img src="${it.url}" alt=""><span>${esc(it.name)}</span><span>${it.w} × ${it.h} · ${kb(it.size)}</span><button class="x" type="button" aria-label="Remove ${esc(it.name)}">✕</button></div>`).join("");
  }
  $("thumbs").addEventListener("click", (e) => {
    const card = e.target.closest("[data-id]");
    if (!card) return;
    if (e.target.closest(".x")) {
      const it = items.find((x) => x.id === card.dataset.id);
      URL.revokeObjectURL(it.url);
      items = items.filter((x) => x !== it);
      if (sel === it.id) sel = items[0] ? items[0].id : null;
    } else sel = card.dataset.id;
    renderThumbs(); schedule();
  });
  $("thumbs").addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.id) { e.preventDefault(); sel = e.target.dataset.id; renderThumbs(); schedule(); } });

  /* ---- loading files ---- */
  async function add(files) {
    const list = [...files].filter((f) => f.type.startsWith("image/") || /\.(avif|heic|webp)$/i.test(f.name));
    if (!list.length) return TV.toast("Those aren't images this browser can open.");
    for (const f of list) {
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.decoding = "async";
      try {
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        items.push({ id: uid(), name: f.name || "pasted-image.png", size: f.size, url, img, w: img.naturalWidth, h: img.naturalHeight });
      } catch (e) {
        URL.revokeObjectURL(url);
        TV.toast(`Couldn't open ${f.name}. HEIC photos: export them as JPG first.`);
      }
    }
    if (!sel && items.length) sel = items[0].id;
    renderThumbs(); schedule();
  }
  const drop = $("drop");
  $("file").addEventListener("change", (e) => { add(e.target.files); e.target.value = ""; });
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
  drop.addEventListener("drop", (e) => add(e.dataTransfer.files));
  document.addEventListener("paste", (e) => { const fs = [...(e.clipboardData || {}).files || []]; if (fs.length) add(fs); });

  /* ---- downloads ---- */
  const outName = (it) => it.name.replace(/\.[^.]+$/, "") + (S.preset === "orig" && !S.ratio ? "" : "-" + plan(it).outW + "x" + plan(it).outH) + "." + ext(S.fmt);
  async function download(it) {
    const blob = await encode(render(it).canvas);
    if (blob) TV.download(outName(it), blob);
  }
  $("dlOne").addEventListener("click", async () => { const it = items.find((x) => x.id === sel); if (it) { await download(it); TV.log("troppix", "Saved an image", it.name); } });
  // a tiny ZIP writer (stored, no compression: the images are compressed already)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function makeZip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    let off = 0;
    const now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff, dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
    files.forEach(({ name, data }) => {
      const nm = enc.encode(name), crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(10, dt, true); lh.setUint16(12, dd, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(lh.buffer), nm, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, dt, true); ch.setUint16(14, dd, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + data.length;
    });
    const csize = central.reduce((a, x) => a + x.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  }
  $("dlAll").addEventListener("click", async () => {
    if (items.length === 1) return download(items[0]);
    const btn = $("dlAll"), label = btn.innerHTML;
    btn.disabled = true;
    const files = [], used = new Set();
    for (let i = 0; i < items.length; i++) {
      btn.textContent = `Making ${i + 1} of ${items.length}…`;
      const blob = await encode(render(items[i]).canvas);
      if (!blob) continue;
      let name = outName(items[i]), k = 2;
      while (used.has(name)) name = outName(items[i]).replace(/(\.[^.]+)$/, `-${k++}$1`);
      used.add(name);
      files.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    TV.download(`troppix-${files.length}-images.zip`, makeZip(files));
    btn.innerHTML = label; btn.disabled = false;
    TV.toast(`${files.length} images saved in one ZIP file`);
    TV.log("troppix", "Saved images", `${files.length} as ZIP`);
  });
  window.TropPixZip = makeZip;

  // favicon.ico (16, 32, 48 PNGs inside) + PNG app icons, made from a centred square
  $("favicon").addEventListener("click", async () => {
    const it = items.find((x) => x.id === sel);
    if (!it) return;
    const square = (size) => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      const s = Math.min(it.w, it.h);
      g.imageSmoothingQuality = "high";
      g.drawImage(it.img, (it.w - s) * S.fx, (it.h - s) * S.fy, s, s, 0, 0, size, size);
      return c;
    };
    const pngs = await Promise.all([16, 32, 48].map((n) => encode(square(n), "image/png")));
    const bufs = await Promise.all(pngs.map((b) => b.arrayBuffer()));
    const head = 6 + 16 * bufs.length;
    const total = head + bufs.reduce((a, b) => a + b.byteLength, 0);
    const ico = new DataView(new ArrayBuffer(total));
    ico.setUint16(2, 1, true); ico.setUint16(4, bufs.length, true);
    let off = head;
    bufs.forEach((b, i) => {
      const n = [16, 32, 48][i], e = 6 + 16 * i;
      ico.setUint8(e, n); ico.setUint8(e + 1, n); ico.setUint16(e + 4, 1, true); ico.setUint16(e + 6, 32, true);
      ico.setUint32(e + 8, b.byteLength, true); ico.setUint32(e + 12, off, true);
      new Uint8Array(ico.buffer, off, b.byteLength).set(new Uint8Array(b));
      off += b.byteLength;
    });
    TV.download("favicon.ico", new Blob([ico.buffer], { type: "image/x-icon" }));
    for (const [n, name] of [[180, "apple-touch-icon.png"], [192, "icon-192.png"], [512, "icon-512.png"]]) {
      await new Promise((r) => setTimeout(r, 350));
      TV.download(name, await encode(square(n), "image/png"));
    }
    TV.toast("Favicon set saved: favicon.ico, apple-touch-icon.png, icon-192.png and icon-512.png", 4500);
  });

  syncUI();
})();
