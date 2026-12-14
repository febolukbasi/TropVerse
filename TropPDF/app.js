/* TropPDF — combine, edit and split PDFs in the browser.
   pdf-lib (MIT) writes the PDF, pdf.js (Apache-2.0) draws the page previews. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const { PDFDocument, degrees } = window.PDFLib;
  const pdfjs = window.pdfjsLib;
  if (pdfjs) pdfjs.GlobalWorkerOptions.workerSrc = "../assets/vendor/pdfjs/pdf.worker.min.js";
  const uid = () => Math.random().toString(36).slice(2, 9);
  const PT = { a4: [595.28, 841.89], letter: [612, 792] };

  /* ================= Combine & edit ================= */
  const sources = {}; // id -> { name, kind: "pdf"|"img", bytes, lib (PDFDocument), js (pdf.js doc) }
  let pages = [];     // { id, src, index, rot, thumb }

  async function addFiles(files) {
    const list = [...files];
    for (const f of list) {
      const isPdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
      const isImg = /^image\/(jpeg|png|webp|gif)$/.test(f.type);
      if (!isPdf && !isImg) { TV.toast(`${f.name}: only PDFs and JPG, PNG, WebP or GIF images`); continue; }
      const id = uid();
      const bytes = new Uint8Array(await f.arrayBuffer());
      if (isPdf) {
        let lib;
        try { lib = await PDFDocument.load(bytes, { ignoreEncryption: true }); }
        catch (e) { TV.toast(`${f.name} couldn't be opened. Is it a damaged or protected PDF?`); continue; }
        if (lib.isEncrypted) TV.toast(`${f.name} is password-protected. Pages may come out blank.`, 4500);
        sources[id] = { name: f.name, kind: "pdf", bytes, lib };
        const n = lib.getPageCount();
        for (let i = 0; i < n; i++) pages.push({ id: uid(), src: id, index: i, rot: 0, thumb: null });
        thumbsFor(id);
      } else {
        sources[id] = { name: f.name, kind: "img", bytes, type: f.type, url: URL.createObjectURL(f) };
        pages.push({ id: uid(), src: id, index: 0, rot: 0, thumb: sources[id].url });
      }
    }
    if (!$("outName").dataset.touched && list[0]) $("outName").value = list[0].name.replace(/\.[^.]+$/, "") + (pages.length > 1 ? "-combined" : "");
    render();
  }

  // draw small previews with pdf.js, one page at a time
  async function thumbsFor(srcId) {
    if (!pdfjs) return;
    const s = sources[srcId];
    try {
      s.js = await pdfjs.getDocument({ data: s.bytes.slice() }).promise;
      for (let i = 1; i <= s.js.numPages; i++) {
        if (!sources[srcId]) return; // removed meanwhile
        const page = await s.js.getPage(i);
        const vp1 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: 220 / Math.max(vp1.width, vp1.height) });
        const c = document.createElement("canvas");
        c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
        await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
        const url = c.toDataURL("image/jpeg", 0.8);
        pages.filter((p) => p.src === srcId && p.index === i - 1).forEach((p) => { p.thumb = url; const img = document.querySelector(`[data-id="${p.id}"] .page__img`); if (img) img.innerHTML = `<img src="${url}" alt="" style="transform:rotate(${p.rot}deg)">`; });
      }
    } catch (e) { /* previews are optional */ }
  }

  function render() {
    $("editor").hidden = !pages.length;
    $("count").textContent = `${pages.length} page${pages.length === 1 ? "" : "s"}`;
    $("pages").innerHTML = pages.map((p, i) => {
      const s = sources[p.src];
      return `<div class="page" draggable="true" data-id="${p.id}">
        <div class="page__img">${p.thumb ? `<img src="${p.thumb}" alt="" style="transform:rotate(${p.rot}deg)">` : `<span class="spin">Loading…</span>`}</div>
        <span class="page__src" title="${esc(s.name)}">${esc(s.name)}${s.kind === "pdf" ? " · p" + (p.index + 1) : ""}</span>
        <div class="page__bar">
          <span class="page__num">${i + 1}</span>
          <button class="tv-icon-btn" data-act="left" title="Move earlier" aria-label="Move page ${i + 1} earlier" ${i === 0 ? "disabled" : ""}>←</button>
          <button class="tv-icon-btn" data-act="right" title="Move later" aria-label="Move page ${i + 1} later" ${i === pages.length - 1 ? "disabled" : ""}>→</button>
          <button class="tv-icon-btn" data-act="rot" title="Turn right" aria-label="Turn page ${i + 1}">↻</button>
          <button class="tv-icon-btn tv-icon-btn--danger" data-act="del" title="Remove page" aria-label="Remove page ${i + 1}">✕</button>
        </div></div>`;
    }).join("");
  }

  $("pages").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const i = pages.findIndex((p) => p.id === b.closest("[data-id]").dataset.id);
    const p = pages[i];
    if (b.dataset.act === "del") pages.splice(i, 1);
    if (b.dataset.act === "rot") p.rot = (p.rot + 90) % 360;
    if (b.dataset.act === "left" && i > 0) [pages[i - 1], pages[i]] = [pages[i], pages[i - 1]];
    if (b.dataset.act === "right" && i < pages.length - 1) [pages[i + 1], pages[i]] = [pages[i], pages[i + 1]];
    render();
  });
  // drag to reorder
  let dragId = null;
  $("pages").addEventListener("dragstart", (e) => { const el = e.target.closest(".page"); if (!el) return; dragId = el.dataset.id; el.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", dragId); });
  $("pages").addEventListener("dragend", () => { dragId = null; document.querySelectorAll(".page").forEach((x) => x.classList.remove("dragging", "over")); });
  $("pages").addEventListener("dragover", (e) => {
    if (!dragId) return;
    e.preventDefault();
    const el = e.target.closest(".page");
    document.querySelectorAll(".page.over").forEach((x) => x !== el && x.classList.remove("over"));
    if (el && el.dataset.id !== dragId) el.classList.add("over");
  });
  $("pages").addEventListener("drop", (e) => {
    if (!dragId) return;
    e.preventDefault();
    const el = e.target.closest(".page");
    if (!el || el.dataset.id === dragId) return;
    const from = pages.findIndex((p) => p.id === dragId);
    const [moved] = pages.splice(from, 1);
    let to = pages.findIndex((p) => p.id === el.dataset.id);
    const r = el.getBoundingClientRect();
    if (e.clientX > r.left + r.width / 2) to += 1;
    pages.splice(to, 0, moved);
    render();
  });

  // images that pdf-lib can't embed directly (WebP, GIF) go through a canvas
  async function imageBytes(s) {
    if (s.type === "image/jpeg" || s.type === "image/png") return { bytes: s.bytes, png: s.type === "image/png" };
    const img = new Image();
    img.src = s.url;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    return { bytes: new Uint8Array(await blob.arrayBuffer()), png: true };
  }

  // page numbers and watermark, placed the right way up even on rotated pages
  async function stamp(doc) {
    const nums = $("pageNums").value, wm = $("wmark").value.trim();
    if (!nums && !wm) return;
    const { StandardFonts, rgb } = PDFLib;
    const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const all = doc.getPages(), n = all.length;
    all.forEach((page, i) => {
      const { width: W, height: H } = page.getSize();
      const a = ((page.getRotation().angle % 360) + 360) % 360;
      const VW = a % 180 ? H : W, VH = a % 180 ? W : H; // what you see
      const put = (text, vx, vy, size, f, opts = {}) => {
        const rot = (opts.rotate || 0) + a;
        const [x, y] = a === 90 ? [W - vy, vx] : a === 180 ? [W - vx, H - vy] : a === 270 ? [vy, H - vx] : [vx, vy];
        page.drawText(text, { x, y, size, font: f, color: opts.color || rgb(0.25, 0.25, 0.25), opacity: opts.opacity ?? 1, rotate: PDFLib.degrees(rot) });
      };
      if (nums) {
        const label = nums === "of" ? `${i + 1} of ${n}` : String(i + 1), size = Math.max(8, Math.min(11, VW / 55));
        const tw = font.widthOfTextAtSize(label, size);
        put(label, nums === "r" ? VW - 36 - tw : (VW - tw) / 2, 22, size, font);
      }
      if (wm) {
        const size = Math.min(120, (Math.hypot(VW, VH) * 0.7) / Math.max(1, bold.widthOfTextAtSize(wm, 1)));
        const tw = bold.widthOfTextAtSize(wm, size), ang = Math.atan2(VH, VW), deg = (ang * 180) / Math.PI;
        const cx = VW / 2 - (Math.cos(ang) * tw) / 2 + (Math.sin(ang) * size * 0.35), cy = VH / 2 - (Math.sin(ang) * tw) / 2 - (Math.cos(ang) * size * 0.35);
        put(wm, cx, cy, size, bold, { rotate: deg, color: rgb(0.8, 0.1, 0.1), opacity: 0.18 });
      }
    });
  }
  $("build").addEventListener("click", async () => {
    if (!pages.length) return;
    const btn = $("build");
    btn.disabled = true; btn.textContent = "Working…";
    try {
      const out = await PDFDocument.create();
      const embedded = {};
      for (const p of pages) {
        const s = sources[p.src];
        if (s.kind === "pdf") {
          const [pg] = await out.copyPages(s.lib, [p.index]);
          pg.setRotation(degrees((pg.getRotation().angle + p.rot) % 360));
          out.addPage(pg);
        } else {
          if (!embedded[p.src]) { const ib = await imageBytes(s); embedded[p.src] = ib.png ? await out.embedPng(ib.bytes) : await out.embedJpg(ib.bytes); }
          const im = embedded[p.src];
          const mode = $("imgSize").value;
          let W, H;
          if (mode === "fit") { W = im.width * 0.75; H = im.height * 0.75; const k = Math.min(1, 14400 / Math.max(W, H)); W *= k; H *= k; }
          else { [W, H] = PT[mode]; if (im.width > im.height) [W, H] = [H, W]; }
          const page = out.addPage([W, H]);
          const m = mode === "fit" ? 0 : 28;
          const k = Math.min((W - 2 * m) / im.width, (H - 2 * m) / im.height);
          page.drawImage(im, { x: (W - im.width * k) / 2, y: (H - im.height * k) / 2, width: im.width * k, height: im.height * k });
          if (p.rot) page.setRotation(degrees(p.rot));
        }
      }
      await stamp(out);
      out.setProducer("TropPDF (TropVerse)");
      out.setCreator("TropPDF");
      const bytes = await out.save();
      const name = ($("outName").value.trim() || "combined").replace(/[\\/:*?"<>|]+/g, "-") + ".pdf";
      TV.download(name, new Blob([bytes], { type: "application/pdf" }));
      TV.toast(`Saved ${name} (${pages.length} pages)`);
      TV.log("troppdf", "Made a PDF", name);
    } catch (e) {
      console.error(e);
      TV.toast("Something went wrong making the PDF. A protected PDF can't be edited.", 4500);
    } finally { btn.disabled = false; btn.textContent = "Save PDF"; }
  });
  $("outName").addEventListener("input", (e) => { e.target.dataset.touched = "1"; });
  $("clearAll").addEventListener("click", () => {
    if (!confirm("Remove all pages and start over?")) return;
    Object.keys(sources).forEach((k) => { if (sources[k].url) URL.revokeObjectURL(sources[k].url); delete sources[k]; });
    pages = []; delete $("outName").dataset.touched; $("outName").value = "combined";
    render();
  });

  const drop = $("drop");
  $("file").addEventListener("change", (e) => { addFiles(e.target.files); e.target.value = ""; });
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
  drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

  /* ================= Split ================= */
  let split = null; // { name, lib, n }
  let mode = "pick";
  function parseRanges(text, n) {
    const out = [];
    for (const part of text.split(/[,;\s]+/).filter(Boolean)) {
      const m = part.match(/^(\d*)\s*[-–]\s*(\d*)$/);
      let a, b;
      if (m) { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : n; }
      else if (/^\d+$/.test(part)) { a = b = +part; }
      else return { error: `“${part}” isn't a page or range` };
      if (a < 1 || b < 1 || a > n || b > n) return { error: `This PDF has ${n} pages` };
      const step = a <= b ? 1 : -1;
      for (let i = a; i !== b + step; i += step) out.push(i - 1);
    }
    return { pages: out };
  }
  function splitPlan() {
    if (!split) return null;
    if (mode === "pick") {
      const r = parseRanges($("ranges").value, split.n);
      if (r.error) return { error: r.error };
      if (!r.pages.length) return { error: "Type the pages you want" };
      return { files: [{ name: `${split.base}-pages.pdf`, pages: r.pages }] };
    }
    const k = Math.max(1, parseInt($("every").value, 10) || 1);
    const files = [];
    for (let i = 0; i < split.n; i += k) {
      const pg = Array.from({ length: Math.min(k, split.n - i) }, (_, j) => i + j);
      files.push({ name: `${split.base}-${k === 1 ? "page-" + (i + 1) : (i + 1) + "-" + (i + pg.length)}.pdf`, pages: pg });
    }
    return { files };
  }
  function renderSplit() {
    const p = splitPlan();
    $("splitBtn").disabled = !p || !!p.error;
    $("sPlan").innerHTML = !split ? `<li class="tv-small">Choose a PDF first.</li>`
      : p.error ? `<li class="tv-alert tv-alert--warn">${esc(p.error)}</li>`
      : p.files.slice(0, 50).map((f) => `<li class="tv-item"><div class="tv-item__main"><div class="tv-item__title">${esc(f.name)}</div><div class="tv-item__meta">${f.pages.length} page${f.pages.length === 1 ? "" : "s"}${f.pages.length <= 12 ? ": " + f.pages.map((x) => x + 1).join(", ") : ""}</div></div></li>`).join("") + (p.files.length > 50 ? `<li class="tv-small">…and ${p.files.length - 50} more</li>` : "");
  }
  async function loadSplit(f) {
    if (!f) return;
    try {
      const lib = await PDFDocument.load(new Uint8Array(await f.arrayBuffer()), { ignoreEncryption: true });
      split = { name: f.name, base: f.name.replace(/\.pdf$/i, ""), lib, n: lib.getPageCount() };
      $("sName").textContent = f.name;
      $("sInfo").textContent = `${split.n} pages · click to choose another`;
      if (!$("ranges").value) $("ranges").value = split.n > 1 ? `1-${Math.min(3, split.n)}` : "1";
      renderSplit();
    } catch (e) { TV.toast("That PDF couldn't be opened."); }
  }
  $("sFile").addEventListener("change", (e) => { loadSplit(e.target.files[0]); e.target.value = ""; });
  const sDrop = $("sDrop");
  ["dragenter", "dragover"].forEach((ev) => sDrop.addEventListener(ev, (e) => { e.preventDefault(); sDrop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => sDrop.addEventListener(ev, (e) => { e.preventDefault(); sDrop.classList.remove("is-over"); }));
  sDrop.addEventListener("drop", (e) => loadSplit(e.dataTransfer.files[0]));
  $("sMode").addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]");
    if (!b) return;
    mode = b.dataset.m;
    $("sMode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("pickRow").hidden = mode !== "pick"; $("everyRow").hidden = mode !== "every";
    renderSplit();
  });
  ["ranges", "every"].forEach((id) => $(id).addEventListener("input", renderSplit));
  $("splitBtn").addEventListener("click", async () => {
    const p = splitPlan();
    if (!p || p.error) return;
    if (p.files.length > 20 && !confirm(`This makes ${p.files.length} separate files. Continue?`)) return;
    const btn = $("splitBtn");
    btn.disabled = true; btn.textContent = "Working…";
    try {
      for (const f of p.files) {
        const out = await PDFDocument.create();
        const copied = await out.copyPages(split.lib, f.pages);
        copied.forEach((pg) => out.addPage(pg));
        TV.download(f.name, new Blob([await out.save()], { type: "application/pdf" }));
        if (p.files.length > 1) await new Promise((r) => setTimeout(r, 400));
      }
      TV.toast(p.files.length > 1 ? `${p.files.length} PDFs saved. Your browser may ask to allow several downloads.` : "Saved", 4000);
      TV.log("troppdf", "Split a PDF", split.name);
    } catch (e) { TV.toast("Couldn't split this PDF."); }
    finally { btn.textContent = "Split"; renderSplit(); }
  });

  /* ---- tabs ---- */
  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    document.querySelectorAll("#tabs [data-tab]").forEach((x) => x.setAttribute("aria-selected", x === b));
    document.querySelectorAll(".panel").forEach((p) => { p.hidden = p.dataset.panel !== b.dataset.tab; });
  });
})();
