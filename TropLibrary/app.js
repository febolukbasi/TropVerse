/* TropLibrary (was TropManga, which is why storage is still called that) — make manga, manhwa, comics and light novels.
   Everything is saved in this browser (IndexedDB "tropmanga"): pages are far too big for account sync. */
(() => {
  "use strict";
  const TV = window.TropVerse, D = window.TropLibraryDraw;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc, t = (s) => (TV.t ? TV.t(s) : s);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = (els) => els.map((e) => ({ ...e }));
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const blobOf = (c, type, q) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), type, q));
  const dataURL = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  const imageOf = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("image")); i.src = src; });
  const fileName = (s) => (s.replace(/[\\/:*?"<>|]+/g, " ").trim() || "work");

  /* ---------- storage ---------- */
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open("tropmanga", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("works", { keyPath: "id" }); r.result.createObjectStore("pages", { keyPath: "id" }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); };
  }));
  // one transaction, so a work and its pages are saved together or not at all
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((ok, no) => {
      const tr = db.transaction(["works", "pages"], mode), q = fn(tr.objectStore("works"), tr.objectStore("pages"));
      tr.oncomplete = () => ok(q && q.result); tr.onerror = tr.onabort = () => no(tr.error);
    });
  };
  const getWork = (id) => tx("readonly", (w) => w.get(id));
  const getPage = (id) => tx("readonly", (w, p) => p.get(id));

  /* ---------- state ---------- */
  let work = null, page = null, at = 0, inkBlob = null, hasInk = false, inkDirty = false, chap = 0;
  let sel = -1, tool = "select", zoom = 1, brush = 6, ink = null;
  let live = null; // the stroke or shape being drawn, before it lands on the ink
  const cv = $("cv"), ctx = cv.getContext("2d");

  /* ---------- saving ---------- */
  let timer = 0, dirty = false, chain = Promise.resolve(), failed = false;
  const status = (s) => { $("status").textContent = s; $("nStatus").textContent = s; };
  function changed() { dirty = true; status("Saving…"); clearTimeout(timer); timer = setTimeout(flush, 600); }
  function flush() {
    clearTimeout(timer);
    if (!dirty || !work) return chain;
    dirty = false;
    work.updated = Date.now();
    // take the copy now: by the time it is written another page may be open
    const w = JSON.parse(JSON.stringify(work));
    let p = null, shot = null, cover = null;
    if (page) {
      p = { id: page.id, wid: work.id, w: page.w, h: page.h, bg: page.bg, els: clone(page.els), ink: inkBlob };
      if (inkDirty) { shot = canvas(page.w, page.h); shot.getContext("2d").drawImage(ink, 0, 0); inkDirty = false; }
      if (at === 0) { const s = 300 / page.w; cover = canvas(300, Math.min(400, Math.round(page.h * s))); const c = cover.getContext("2d"); c.scale(s, s); D.paint(c, p, hasInk ? ink : null); }
    }
    const mine = page;
    chain = chain.then(async () => {
      if (shot) { p.ink = await blobOf(shot, "image/png"); if (page === mine) inkBlob = p.ink; else mine.ink = p.ink; }
      else if (p && mine.ink !== undefined) p.ink = mine.ink; // an earlier save finished while this one waited
      if (cover) { w.cover = cover.toDataURL("image/jpeg", .8); if (work && work.id === w.id) work.cover = w.cover; }
      if (mine) mine.ink = p.ink;
      await tx("readwrite", (ws, ps) => { ws.put(w); if (p) ps.put(p); });
      failed = false; $("warn").hidden = true; if (!dirty) status("Saved on this device");
    }).catch((e) => {
      console.error(e); failed = true; dirty = true; if (shot) inkDirty = true;
      status("Not saved"); $("warnText").textContent = t("Not saved: this browser's storage is full or blocked. Save it to a file so you don't lose your work."); $("warn").hidden = false;
    });
    return chain;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
  window.addEventListener("beforeunload", (e) => { if (dirty || failed) { flush(); e.preventDefault(); e.returnValue = ""; } });
  // ask the browser not to clear our storage when space runs low
  function keep() { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }

  /* ---------- shelf ---------- */
  const NAMES = { manga: "Manga", manhwa: "Manhwa", comic: "Comic", novel: "Light novel" };
  const FREE = window.TropFreeLibrary || [];
  $("freeCard").hidden = !FREE.length;
  $("free").innerHTML = FREE.map((w) => `<div class="book"><button class="cover" type="button" data-free="${esc(w.id)}" aria-label="Read">${w.cover ? `<img src="${esc(w.cover)}" alt="" loading="lazy">` : `<span translate="no">${esc(w.title)}</span>`}</button>
    <div><b translate="no">${esc(w.title)}</b><span class="tv-small" translate="no">${esc(w.author)}</span><span class="tv-small"><span translate="no">${esc(w.licence)}</span> · <a href="${esc(w.source)}" target="_blank" rel="noopener">Source</a></span>
    <div class="acts"><button class="tv-btn tv-btn--primary" type="button" data-free="${esc(w.id)}">Read</button></div></div></div>`).join("");
  $("free").addEventListener("click", (e) => { const b = e.target.closest("[data-free]"); if (b) location.hash = "free/" + b.dataset.free; });
  async function freeWork(id) {
    const w = FREE.find((x) => x.id === id);
    if (!w) return null;
    const out = { ...w, free: true, last: spots[id] || 0, pages: w.pages || [] };
    if (w.type === "novel") {
      try { const r = await fetch(w.file); if (!r.ok) throw new Error(r.status); out.chapters = D.chapters(await r.text()); }
      catch { TV.toast("Couldn't open that book. Check your connection."); return null; }
    }
    return out;
  }
  async function shelf() {
    let list = [];
    try { list = (await tx("readonly", (w) => w.getAll())).sort((a, b) => b.updated - a.updated); }
    catch { $("books").innerHTML = `<p class="tv-muted">Your browser blocks storage here (private mode?), so work can't be saved.</p>`; return; }
    const q = $("find").value.trim().toLowerCase();
    const none = !list.length;
    list = list.filter((w) => (!filter || w.type === filter) && w.title.toLowerCase().includes(q));
    $("books").innerHTML = list.map((w) => `<div class="book" data-id="${esc(w.id)}">
      <button class="cover" type="button" data-a="read" aria-label="Read">${D.picture(w.cover) ? `<img src="${w.cover}" alt="">` : `<span translate="no">${esc(w.title)}</span>`}</button>
      <div><b translate="no">${esc(w.title)}</b>${w.type === "novel" ? `<span class="tv-small">${NAMES[w.type]}</span>` : `<select class="tv-select" data-type aria-label="Type">${["manga", "manhwa", "comic"].map((k) => `<option value="${k}"${k === w.type ? " selected" : ""}>${NAMES[k]}</option>`).join("")}</select>`}
      <div class="acts"><button class="tv-btn tv-btn--primary" type="button" data-a="edit">Edit</button><button class="tv-btn" type="button" data-a="read">Read</button><button class="tv-btn" type="button" data-a="backup">Save to file</button><button class="tv-btn" type="button" data-a="del" aria-label="Delete">✕</button></div></div></div>`).join("") || `<p class="tv-muted" style="grid-column:1/-1;margin:0">${none ? "Nothing here yet. Create something or upload it." : "Nothing matches."}</p>`;
  }
  let filter = "";
  $("filters").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (!b) return; filter = b.dataset.f; $("filters").querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", x === b)); shelf(); });
  $("find").addEventListener("input", () => shelf());
  $("books").addEventListener("change", async (e) => {
    if (!e.target.matches("[data-type]")) return;
    const w = await getWork(e.target.closest("[data-id]").dataset.id);
    await tx("readwrite", (ws) => { ws.put({ ...w, type: e.target.value }); });
    shelf();
  });
  $("books").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const id = b.closest("[data-id]").dataset.id, a = b.dataset.a;
    if (a === "edit") location.hash = "edit/" + id;
    else if (a === "read") location.hash = "read/" + id;
    else if (a === "backup") backup(id);
    else if (confirm("Delete this work for good? This can't be undone.")) {
      const w = await getWork(id);
      await tx("readwrite", (ws, ps) => { ws.delete(id); (w.pages || []).forEach((p) => ps.delete(p)); });
      shelf();
    }
  });

  const newPage = (wid, w, h, els) => ({ id: uid(), wid, ...D.size(w, h), bg: "#ffffff", els: els || [], ink: null });
  const SIZES = { manga: [1000, 1414], manhwa: [800, 2400], comic: [1000, 1540] };
  async function add(w, pages) {
    await tx("readwrite", (ws, ps) => { ws.put(w); pages.forEach((p) => ps.put(p)); });
    keep();
    TV.log("troplibrary", "Started a work", w.title);
  }
  const blankWork = (title, type) => { const now = Date.now(); return { id: uid(), title: title.slice(0, 80), type, pages: [], chapters: [], cover: "", created: now, updated: now, last: 0 }; };
  $("create").addEventListener("click", async () => {
    const type = $("newType").value, w = blankWork($("newTitle").value.trim() || t("Untitled"), type), pages = [];
    if (type === "novel") w.chapters = [{ title: "", text: "" }];
    else { const [pw, ph] = SIZES[type]; pages.push(newPage(w.id, pw, ph, D.layout(type === "manhwa" ? "rows3" : "one", pw, ph))); w.pages = [pages[0].id]; }
    try { await add(w, pages); } catch { return TV.toast("Couldn't save: storage is full or blocked."); }
    $("newTitle").value = ""; location.hash = "edit/" + w.id;
  });

  /* ---------- upload ---------- */
  async function shrink(source, sw, sh, png) { // keeps a page sharp without filling the phone
    const s = Math.min(1, 1600 / sw, Math.sqrt(6e6 / (sw * sh))), c = canvas(Math.round(sw * s), Math.round(sh * s)), g = c.getContext("2d");
    if (!png) { g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(source, 0, 0, c.width, c.height);
    return { data: png ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", .88), w: c.width, h: c.height };
  }
  async function readPicture(file, png) {
    const url = URL.createObjectURL(file);
    try { const i = await imageOf(url); return await shrink(i, i.naturalWidth, i.naturalHeight, png); }
    finally { URL.revokeObjectURL(url); }
  }
  const script = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  async function readPdf(file) {
    if (!window.pdfjsLib) await script("../assets/vendor/pdfjs/pdf.min.js");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "../assets/vendor/pdfjs/pdf.worker.min.js";
    const doc = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise, out = [];
    for (let n = 1; n <= doc.numPages; n++) {
      status(`Reading page ${n}`);
      const p = await doc.getPage(n), base = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: Math.min(1400 / base.width, Math.sqrt(6e6 / (base.width * base.height))) }), c = canvas(Math.round(v.width), Math.round(v.height));
      await p.render({ canvasContext: c.getContext("2d"), viewport: v }).promise;
      out.push({ data: c.toDataURL("image/jpeg", .88), w: c.width, h: c.height });
    }
    return out;
  }
  async function restore(file) {
    const j = JSON.parse(await file.text());
    if (!j || j.app !== "tropmanga" || !j.work || !NAMES[j.work.type]) throw new Error("not a backup");
    const w = blankWork(String(j.work.title || t("Untitled")), j.work.type), pages = [];
    w.cover = D.picture(j.work.cover);
    w.chapters = (Array.isArray(j.work.chapters) ? j.work.chapters : []).map((c) => ({ title: String(c.title || ""), text: String(c.text || "") }));
    if (w.type === "novel" && !w.chapters.length) w.chapters = [{ title: "", text: "" }];
    for (const s of Array.isArray(j.pages) ? j.pages : []) {
      const p = newPage(w.id, s.w, s.h, (Array.isArray(s.els) ? s.els : []).map(D.element).filter(Boolean));
      p.bg = D.colour(s.bg, "#ffffff");
      if (D.picture(s.ink)) p.ink = await (await fetch(s.ink)).blob();
      pages.push(p);
    }
    if (w.type !== "novel" && !pages.length) throw new Error("empty backup");
    w.pages = pages.map((p) => p.id);
    await add(w, pages);
  }
  const isPicture = (n) => /\.(png|jpe?g|webp|gif)$/i.test(n);
  // pictures and PDFs in reading order become the pages of one work
  async function addArt(list, title, fallback) {
    const pics = [];
    for (const f of list) /\.pdf$/i.test(f.name) ? pics.push(...await readPdf(f.blob)) : pics.push(await readPicture(f.blob));
    if (!pics.length) return;
    const chosen = $("newType").value === "novel" ? "comic" : $("newType").value;
    const w = blankWork(title, D.guessType(title + " " + fallback, pics[0].h / pics[0].w > 2.2) || chosen);
    const pages = pics.map((i) => { const s = D.size(i.w, i.h); return newPage(w.id, s.w, s.h, [D.element({ k: "panel", x: 0, y: 0, w: s.w, h: s.h, line: 0, img: i.data })]); });
    w.pages = pages.map((p) => p.id);
    const c = canvas(300, Math.min(400, Math.round(300 * pics[0].h / pics[0].w)));
    c.getContext("2d").drawImage(await imageOf(pics[0].data), 0, 0, 300, 300 * pics[0].h / pics[0].w);
    w.cover = c.toDataURL("image/jpeg", .8);
    await add(w, pages);
    return 1;
  }
  // unpacks zips, then sorts everything into works; returns how many were added
  async function importFiles(files) {
    const typed = $("newTitle").value.trim(), found = [];
    let added = 0;
    for (const f of files) {
      if (/\.(zip|cbz)$/i.test(f.name)) {
        const inside = (await D.unzip(await f.arrayBuffer())).filter((x) => isPicture(x.name) || /\.(txt|md|pdf)$/i.test(x.name));
        const book = f.name.replace(/\.\w+$/, "");
        // one archive is one book, whatever its folders are called
        found.push(...inside.map((x) => ({ name: book + "/" + x.name, blob: x.blob })));
      } else if (/\.json$/i.test(f.name)) { await restore(f); added++; }
      else if (isPicture(f.name) || /\.(txt|md|pdf)$/i.test(f.name) || /^image\//.test(f.type)) found.push({ name: f.name, blob: f });
    }
    const byName = new Map(found.map((f) => [f.name, f]));
    const groups = typed ? [{ title: typed, names: D.sortFiles(byName.keys()).flatMap((g) => g.names) }] : D.sortFiles(byName.keys());
    for (const g of groups) {
      const list = g.names.map((n) => byName.get(n)), texts = list.filter((f) => /\.(txt|md)$/i.test(f.name)), art = list.filter((f) => !texts.includes(f));
      const title = g.title || t("Untitled");
      if (texts.length) {
        const w = blankWork(title, "novel");
        for (const f of texts) w.chapters.push(...D.chapters(await f.blob.text()));
        await add(w, []); added++;
      }
      if (await addArt(art, title, g.names[0])) added++;
    }
    return added;
  }
  async function bring(files) {
    TV.toast("Reading your files…", 4000);
    try {
      if (!await importFiles(files)) throw new Error("no usable file");
      $("newTitle").value = ""; TV.toast("Added to your library");
    } catch (e) { console.error(e); TV.toast("Couldn't add that. Check the file, or free up storage.", 5000); }
    status(""); shelf();
  }
  $("upload").addEventListener("change", () => { const files = [...$("upload").files]; $("upload").value = ""; if (files.length) bring(files); });

  /* ---------- links ---------- */
  const KINDS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf", "text/plain": "txt", "application/zip": "zip", "application/json": "json" };
  async function download(link) {
    // GitHub's file pages hold the file one step further on
    const url = new URL(link.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//, "https://raw.githubusercontent.com/$1/"));
    if (url.protocol !== "https:") throw new Error("not https");
    const r = await fetch(url);
    const type = (r.headers.get("content-type") || "").split(";")[0].trim();
    if (!r.ok || type === "text/html") throw new Error("not a file");
    let name = decodeURIComponent(url.pathname.split("/").pop() || "file");
    if (!/\.(png|jpe?g|webp|gif|pdf|txt|md|zip|cbz|json)$/i.test(name)) name += "." + (KINDS[type] || "bin");
    return new File([await r.blob()], name, { type });
  }
  $("fetch").addEventListener("click", async () => {
    const links = $("links").value.split(/\s+/).filter(Boolean);
    if (!links.length) return;
    $("fetch").disabled = true; $("linkNote").textContent = "";
    const files = [], bad = [];
    for (const link of links) { try { files.push(await download(link)); } catch { bad.push(link); } }
    if (files.length) await bring(files);
    $("fetch").disabled = false;
    $("links").value = bad.join("\n");
    // most sites don't let another site read their files
    if (bad.length) $("linkNote").textContent = "That link can't be read from here. Download the file, then add it with Open or upload.";
  });

  /* ---------- backup ---------- */
  async function backup(id) {
    try {
      let w, pages = [];
      if (work && work.id === id) await flush();
      if (work && work.id === id && failed) { // storage refused it: back up what is on screen
        w = work;
        for (const pid of w.pages) {
          if (page && pid === page.id) { const c = canvas(page.w, page.h); c.getContext("2d").drawImage(ink, 0, 0); pages.push({ ...page, ink: hasInk ? await blobOf(c, "image/png") : null }); }
          else pages.push(await getPage(pid));
        }
      } else { w = await getWork(id); for (const pid of w.pages) pages.push(await getPage(pid)); }
      const out = [];
      for (const p of pages.filter(Boolean)) out.push({ w: p.w, h: p.h, bg: p.bg, els: p.els, ink: p.ink ? await dataURL(p.ink) : "" });
      TV.download(fileName(w.title) + ".troplibrary.json", JSON.stringify({ app: "tropmanga", v: 1, work: w, pages: out }), "application/json");
    } catch (e) { console.error(e); TV.toast("Couldn't make the file."); }
  }
  $("backup").addEventListener("click", () => backup(work.id));
  $("nBackup").addEventListener("click", () => backup(work.id));
  $("warnBackup").addEventListener("click", () => work && backup(work.id));

  /* ---------- the page editor ---------- */
  let undo = [], redo = [];
  const copyInk = () => { const c = canvas(page.w, page.h); c.getContext("2d").drawImage(ink, 0, 0); return c; };
  const snap = (inkShot) => ({ w: page.w, h: page.h, bg: page.bg, els: clone(page.els), ink: inkShot, hasInk });
  function commit(inkChanged) {
    if (inkChanged) { inkDirty = true; hasInk = true; }
    undo.push(snap(inkChanged || !undo.length ? copyInk() : undo[undo.length - 1].ink));
    // each drawing copy is big: fewer steps for big pages
    const max = Math.max(4, Math.min(20, Math.floor(3e7 / (page.w * page.h))));
    while (undo.length > max) undo.shift();
    redo = []; changed(); ui(); render();
  }
  function restoreState(s) {
    Object.assign(page, { w: s.w, h: s.h, bg: s.bg, els: clone(s.els) });
    ink.width = s.w; ink.height = s.h; ink.getContext("2d").drawImage(s.ink, 0, 0); hasInk = s.hasInk;
    inkDirty = true; sel = -1; fit(); changed(); ui(); render();
  }
  $("undo").addEventListener("click", () => { if (undo.length > 1) { redo.push(undo.pop()); restoreState(undo[undo.length - 1]); } });
  $("redo").addEventListener("click", () => { const s = redo.pop(); if (s) { undo.push(s); restoreState(s); } });

  function fit() {
    cv.width = page.w; cv.height = page.h;
    const room = $("stage").clientWidth - 18;
    // long strips fit the width, single pages fit the screen
    const w = page.h / page.w > 2 ? Math.min(room, 520) : Math.min(room, (window.innerHeight * .68) * page.w / page.h);
    cv.style.width = Math.max(120, w) * zoom + "px";
  }
  const unit = () => page.w / (cv.getBoundingClientRect().width || page.w); // page pixels per screen pixel
  function render() {
    D.paint(ctx, page, live ? mixed() : hasInk ? ink : null, true);
    const e = page.els[sel];
    if (!e || tool !== "select") return;
    const u = unit();
    ctx.save(); turned(ctx, e); ctx.strokeStyle = "#1c7ed6"; ctx.lineWidth = 2 * u; ctx.setLineDash([6 * u, 4 * u]); ctx.strokeRect(e.x, e.y, e.w, e.h); ctx.setLineDash([]);
    const dot = (x, y, fill) => { ctx.beginPath(); ctx.arc(x, y, 9 * u, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = "#ffffff"; ctx.stroke(); };
    dot(e.x + e.w, e.y + e.h, "#1c7ed6");
    if (e.k === "bubble" && e.shape !== "box") dot(e.tx, e.ty, "#f76707");
    ctx.restore();
  }
  function ui() {
    $("tools").querySelectorAll("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tool === tool));
    cv.classList.toggle("hand", tool === "hand");
    $("brushType").hidden = tool !== "draw"; $("gradOpts").hidden = tool !== "grad";
    $("pageNo").textContent = `Page ${at + 1} of ${work.pages.length}`;
    $("prevPage").disabled = at === 0; $("nextPage").disabled = at === work.pages.length - 1; $("movePage").disabled = at === 0; $("delPage").disabled = work.pages.length < 2;
    $("pw").value = page.w; $("ph").value = page.h; $("paper").value = page.bg;
    $("undo").disabled = undo.length < 2; $("redo").disabled = !redo.length;
    props();
  }
  async function showPage(i) {
    const p = await getPage(work.pages[i]) || newPage(work.id, 1000, 1414);
    p.id = work.pages[i];
    D.forget(); await D.ready(p.els);
    at = i; page = p; inkBlob = p.ink; inkDirty = false; hasInk = !!p.ink; sel = -1;
    ink = canvas(p.w, p.h);
    if (p.ink) { const url = URL.createObjectURL(p.ink); try { ink.getContext("2d").drawImage(await imageOf(url), 0, 0); } finally { URL.revokeObjectURL(url); } }
    undo = [snap(copyInk())]; redo = [];
    fit(); $("stage").scrollTop = 0; ui(); render();
  }
  let turning = false; // one page change at a time, so a fast double tap can't mix two pages
  async function turn(fn) { if (turning) return; turning = true; try { await flush(); if (!failed) await fn(); } finally { turning = false; } }
  $("prevPage").addEventListener("click", () => turn(() => showPage(at - 1)));
  $("nextPage").addEventListener("click", () => turn(() => showPage(at + 1)));
  async function insert(p) {
    work.pages.splice(at + 1, 0, p.id);
    await tx("readwrite", (ws, ps) => { ps.put(p); ws.put(work); });
    await showPage(at + 1);
  }
  $("addPage").addEventListener("click", () => turn(() => insert(newPage(work.id, page.w, page.h))));
  $("dupPage").addEventListener("click", () => turn(async () => { const src = await getPage(page.id) || page; await insert({ ...src, id: uid(), els: clone(page.els) }); }));
  $("movePage").addEventListener("click", () => turn(async () => { [work.pages[at - 1], work.pages[at]] = [work.pages[at], work.pages[at - 1]]; at--; changed(); ui(); await flush(); }));
  $("delPage").addEventListener("click", () => {
    if (!confirm("Delete this page? This can't be undone.")) return;
    turn(async () => {
      const id = page.id;
      work.pages.splice(at, 1); page = null;
      await tx("readwrite", (ws, ps) => { ps.delete(id); ws.put(work); });
      await showPage(Math.min(at, work.pages.length - 1)); changed();
    });
  });

  function resize(w, h) {
    const s = D.size(w, h), old = copyInk();
    Object.assign(page, s); ink.width = s.w; ink.height = s.h; ink.getContext("2d").drawImage(old, 0, 0);
    fit(); commit(hasInk);
  }
  $("sizeSel").addEventListener("change", () => { const [w, h] = $("sizeSel").value.split("x"); $("sizeSel").value = ""; if (w) resize(w, h); });
  $("pw").addEventListener("change", () => resize($("pw").value, page.h));
  $("ph").addEventListener("change", () => resize(page.w, $("ph").value));
  $("paper").addEventListener("change", () => { page.bg = $("paper").value; commit(); });
  $("layout").addEventListener("change", () => {
    const name = $("layout").value; $("layout").value = "";
    if (!name || (page.els.some((e) => e.img) && !confirm("Replace the panels on this page? The pictures in them are removed (you can undo this)."))) return;
    page.els = [...D.layout(name, page.w, page.h), ...page.els.filter((e) => e.k !== "panel")]; sel = -1; commit();
  });
  $("title").addEventListener("input", () => { work.title = $("title").value || t("Untitled"); changed(); });

  function pick(name) { tool = name; if (name !== "select") sel = -1; ui(); render(); }
  $("tools").addEventListener("click", (e) => { const b = e.target.closest("[data-tool]"); if (b) pick(b.dataset.tool); });
  // the middle of what you can see right now
  function middle() {
    const s = $("stage").getBoundingClientRect(), c = cv.getBoundingClientRect(), u = unit();
    const y = (Math.max(s.top, c.top) + Math.min(s.bottom, c.bottom)) / 2;
    return { x: page.w / 2, y: Math.min(page.h - 100, Math.max(100, (y - c.top) * u)) };
  }
  function place(el) { page.els.push(D.element(el)); sel = page.els.length - 1; tool = "select"; commit(); }
  $("addBubble").addEventListener("click", () => { const m = middle(), w = page.w * .36, h = w * .6; place({ k: "bubble", x: m.x - w / 2, y: m.y - h / 2, w, h, tx: m.x - w * .2, ty: m.y + h, text: t("Hello!"), size: Math.round(page.w / 28) }); });
  $("addText").addEventListener("click", () => { const m = middle(), w = page.w * .5, h = page.w * .16; place({ k: "text", x: m.x - w / 2, y: m.y - h / 2, w, h, text: "BOOM!", size: Math.round(page.w / 11), font: "loud", outline: true, rot: -6 }); });
  async function addPicture(file) {
    const mine = page;
    try {
      const i = await readPicture(file, file.type !== "image/jpeg"); // keeps see-through backgrounds
      await D.ready([{ img: i.data }]);
      if (!mine || page !== mine) return;
      const e = page.els[sel];
      if (e && e.k === "panel") { Object.assign(e, { img: i.data, zoom: 1, ox: 0, oy: 0 }); commit(); }
      else { const w = Math.min(page.w * .8, i.w, (page.h * .8) * i.w / i.h), h = w * i.h / i.w, m = middle(); place({ k: "image", x: m.x - w / 2, y: m.y - h / 2, w, h, img: i.data }); }
    } catch { TV.toast("Couldn't open that picture."); }
  }
  $("pic").addEventListener("change", () => { const f = $("pic").files[0]; $("pic").value = ""; if (f) addPicture(f); });
  // computers paste with the keyboard; phones need a button that asks for the clipboard
  document.addEventListener("paste", (e) => {
    if ($("editor").hidden || !page || e.target.closest("input,textarea")) return;
    const item = [...(e.clipboardData ? e.clipboardData.items : [])].find((x) => x.type.startsWith("image/"));
    if (item) { e.preventDefault(); addPicture(item.getAsFile()); }
  });
  $("paste").addEventListener("click", async () => {
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((x) => x.startsWith("image/"));
        if (type) return addPicture(await item.getType(type));
      }
      TV.toast("There's no picture to paste. Copy one first, or use Picture.", 5000);
    } catch { TV.toast("Your browser didn't allow pasting. Use Picture to choose it instead.", 5000); }
  });

  function props() {
    const box = $("props"), e = tool === "select" && page.els[sel];
    box.hidden = !e;
    if (!e) return;
    const range = (k, label, min, max, step) => `<label class="rng">${label} <input type="range" data-k="${k}" min="${min}" max="${max}" step="${step || 1}" value="${e[k]}"></label>`;
    const color = (k, label) => `<label class="rng">${label} <input type="color" class="clr" data-k="${k}" value="${e[k]}"></label>`;
    const select = (k, label, opts) => `<select class="tv-select" data-k="${k}" aria-label="${label}">${opts.map(([v, n]) => `<option value="${v}"${e[k] === v ? " selected" : ""}>${n}</option>`).join("")}</select>`;
    const fonts = select("font", "Lettering", [["comic", "Comic"], ["sans", "Clean"], ["serif", "Book"], ["loud", "Loud"]]);
    let html = "";
    if (e.k === "panel") html = range("line", "Border", 0, 30) + color("color", "Border colour") + color("fill", "Fill") + range("r", "Round corners", 0, 200) + (e.img ? range("zoom", "Picture zoom", 1, 5, .05) + range("ox", "Picture left and right", -1, 1, .02) + range("oy", "Picture up and down", -1, 1, .02) + `<button class="tv-btn" type="button" data-do="nopic">Remove picture</button>` : "");
    else if (e.k === "image") html = `<label class="tv-check"><input type="checkbox" data-k="trace"${e.trace ? " checked" : ""}> Trace over it (faded, not in the finished page)</label>` + range("opacity", "Strength", .05, 1, .05) + range("rot", "Turn", -180, 180) + `<label class="tv-check"><input type="checkbox" data-k="flip"${e.flip ? " checked" : ""}> Mirror</label>` + range("bright", "Brightness", 0, 2, .05) + range("contrast", "Contrast", 0, 3, .05) + range("sat", "Colour strength", 0, 3, .05) + range("cl", "Crop left", 0, .45, .01) + range("cr", "Crop right", 0, .45, .01) + range("ct", "Crop top", 0, .45, .01) + range("cb", "Crop bottom", 0, .45, .01);
    else {
      html = (e.k === "bubble" ? select("shape", "Bubble shape", [["speech", "Speech"], ["thought", "Thought"], ["shout", "Shout"], ["box", "Caption box"]]) : "") + fonts + range("size", "Text size", 10, 300) + color("color", "Text colour");
      if (e.k === "text") html += range("rot", "Tilt", -45, 45) + `<label class="tv-check"><input type="checkbox" data-k="outline"${e.outline ? " checked" : ""}> Outline</label>`;
    }
    box.innerHTML = (e.k === "panel" || e.k === "image" ? "" : `<textarea class="tv-input" data-k="text" aria-label="Words" translate="no">${esc(e.text)}</textarea>`) +
      `<div class="bar" style="margin:6px 0 0">${html}<button class="tv-btn" type="button" data-do="front">Bring to front</button><button class="tv-btn" type="button" data-do="back">Send to back</button><button class="tv-btn" type="button" data-do="copy">Copy</button><button class="tv-btn" type="button" data-do="del">Delete</button></div>`;
  }
  $("props").addEventListener("input", (ev) => {
    const el = ev.target, k = el.dataset.k, e = page.els[sel];
    if (!k || !e) return;
    const shape = () => (1 - e.ct - e.cb) / (1 - e.cl - e.cr), before = e.k === "image" ? shape() : 1;
    e[k] = el.type === "checkbox" ? el.checked : el.type === "range" ? +el.value : el.value;
    if (e.k === "image") e.h *= shape() / before; // cropping trims the picture without stretching it
    if (k === "trace") { e.opacity = e.trace ? .35 : 1; props(); }
    render(); changed();
  });
  $("props").addEventListener("change", (ev) => { if (ev.target.dataset.k) { undo.push(snap(undo[undo.length - 1].ink)); redo = []; $("undo").disabled = false; } });
  $("props").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-do]"), e = page.els[sel];
    if (!b || !e) return;
    const a = b.dataset.do;
    if (a === "nopic") e.img = "";
    else if (a === "copy") { page.els.push({ ...e, x: e.x + 30, y: e.y + 30 }); sel = page.els.length - 1; }
    else {
      page.els.splice(sel, 1);
      if (a === "front") { page.els.push(e); sel = page.els.length - 1; }
      else if (a === "back") { page.els.unshift(e); sel = 0; }
      else sel = -1;
    }
    commit();
  });

  /* ---------- pointer: move, resize, new panel, draw ---------- */
  let drag = null;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * page.w / r.width, y: (e.clientY - r.top) * page.h / r.height, p: e.pointerType === "pen" && e.pressure ? e.pressure : .5 }; };
  // a tilted picture or word is hit and resized in its own upright frame
  function local(e, p) {
    const a = -(e.rot || 0) * Math.PI / 180, cx = e.x + e.w / 2, cy = e.y + e.h / 2, dx = p.x - cx, dy = p.y - cy;
    return { x: cx + dx * Math.cos(a) - dy * Math.sin(a), y: cy + dx * Math.sin(a) + dy * Math.cos(a) };
  }
  function turned(c, e) { if (!e.rot) return; c.translate(e.x + e.w / 2, e.y + e.h / 2); c.rotate(e.rot * Math.PI / 180); c.translate(-e.x - e.w / 2, -e.y - e.h / 2); }
  const inside = (e, q, p = local(e, q)) => p.x >= e.x && p.x <= e.x + e.w && p.y >= e.y && p.y <= e.y + e.h;
  const LAYER = { panel: 0, image: 1, bubble: 2, text: 2 };
  function hit(p) { // lettering sits on top of pictures, pictures on top of panels
    for (const layer of [2, 1, 0]) for (let i = page.els.length - 1; i >= 0; i--) if (LAYER[page.els[i].k] === layer && inside(page.els[i], p)) return i;
    return -1;
  }
  const snapTo = (v) => Math.round(v / 10) * 10;
  let tonePattern = null;
  function tonePaint(c, color) {
    const tile = canvas(8, 8), g = tile.getContext("2d");
    g.fillStyle = color; g.beginPath(); g.arc(2, 2, 1.7, 0, 7); g.arc(6, 6, 1.7, 0, 7); g.fill();
    return c.createPattern(tile, "repeat");
  }
  const SHAPES = ["line", "rect", "ellipse", "grad"];
  const opacity = () => (+$("alpha").value / 100) * (tool === "draw" && $("brushType").value === "marker" ? .45 : 1);
  let mix = null;
  // the ink as it will look once the stroke lands
  function mixed() {
    if (!mix || mix.width !== page.w || mix.height !== page.h) mix = canvas(page.w, page.h);
    const g = mix.getContext("2d"); g.clearRect(0, 0, page.w, page.h); g.drawImage(ink, 0, 0); g.globalAlpha = opacity(); g.drawImage(live, 0, 0); g.globalAlpha = 1;
    return mix;
  }
  function stroke(a, b) {
    const eraser = tool === "eraser", type = eraser ? "eraser" : $("brushType").value, color = $("color").value;
    const c = (eraser ? ink : live).getContext("2d");
    const w = type === "pen" ? brush * (.4 + b.p * 1.2) : type === "pencil" ? brush : type === "marker" ? brush * 2.5 : brush * 4;
    c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = c.fillStyle = color;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    if (type === "pencil" || type === "spray") { // grain: scattered dots along the way
      const r = type === "spray" ? brush * 3 : brush / 2, dot = type === "spray" ? Math.max(1, brush / 6) : Math.max(1, brush / 5);
      for (let i = 0, n = Math.ceil((dist + 2) * (type === "spray" ? 1.2 : 1.6)); i < n; i++) {
        const t = Math.random(), an = Math.random() * 7, d = Math.random() * r;
        c.globalAlpha = .3 + Math.random() * .5; c.fillRect(a.x + (b.x - a.x) * t + Math.cos(an) * d, a.y + (b.y - a.y) * t + Math.sin(an) * d, dot, dot);
      }
    } else {
      c.globalCompositeOperation = eraser ? "destination-out" : "source-over";
      // the ink brush swells when you go slowly and thins when you flick
      c.lineWidth = type === "ink" ? (drag.width = (drag.width || brush * 2) * .7 + Math.max(brush * .3, brush * 3 - dist / 4) * (b.p * 2) * .3) : w;
      if (type === "tone") c.strokeStyle = tonePattern;
      if (type === "glow") { c.strokeStyle = "#ffffff"; c.lineWidth = brush; c.shadowColor = color; c.shadowBlur = brush * 4; }
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x + .01, b.y); c.stroke();
    }
    c.restore();
    if (!eraser) return;
    hasInk = true;
  }
  function shape(a, b) {
    const c = live.getContext("2d");
    c.clearRect(0, 0, page.w, page.h);
    c.strokeStyle = $("color").value; c.lineWidth = brush; c.lineCap = "round"; c.lineJoin = "round";
    if (tool === "grad") { // fills the panel you start in, or the whole page
      const box = [...page.els].reverse().find((e) => e.k === "panel" && inside(e, a)) || { x: 0, y: 0, w: page.w, h: page.h };
      const g = $("gradType").value === "round" ? c.createRadialGradient(a.x, a.y, 0, a.x, a.y, Math.max(20, Math.hypot(b.x - a.x, b.y - a.y))) : c.createLinearGradient(a.x, a.y, b.x + .01, b.y);
      g.addColorStop(0, $("color").value); g.addColorStop(1, $("gradFade").checked ? $("color").value + "00" : $("color2").value);
      c.fillStyle = g; c.fillRect(box.x, box.y, box.w, box.h);
      return;
    }
    c.beginPath();
    if (tool === "line") { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); }
    else if (tool === "rect") c.rect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    else c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
    c.stroke();
  }
  function land() { // put the finished stroke or shape onto the ink
    const c = ink.getContext("2d"); c.globalAlpha = opacity(); c.drawImage(live, 0, 0); c.globalAlpha = 1; live = null;
  }
  function bucket(p) {
    const x = Math.floor(p.x), y = Math.floor(p.y);
    if (x < 0 || y < 0 || x >= page.w || y >= page.h) return;
    const seenPage = canvas(page.w, page.h), g = seenPage.getContext("2d", { willReadFrequently: true });
    // panel edges, pictures and lines all stop the fill; lettering does not
    D.paint(g, { ...page, els: page.els.filter((e) => e.k === "panel" || e.k === "image") }, hasInk ? ink : null, true);
    const mask = D.flood(g.getImageData(0, 0, page.w, page.h).data, page.w, page.h, x, y, 60);
    live = canvas(page.w, page.h);
    const out = live.getContext("2d"), data = out.createImageData(page.w, page.h), n = parseInt($("color").value.slice(1), 16), W = page.w;
    for (let k = 0; k < mask.length; k++) {
      // one pixel wider, so no pale seam is left along the lines
      if (mask[k] || mask[k - 1] || mask[k + 1] || mask[k - W] || mask[k + W]) data.data.set([n >> 16, (n >> 8) & 255, n & 255, 255], k * 4);
    }
    out.putImageData(data, 0, 0); land(); commit(true);
  }
  cv.addEventListener("pointerdown", (ev) => {
    if (tool === "hand" || ev.button > 0 || drag) return;
    ev.preventDefault(); cv.setPointerCapture(ev.pointerId);
    const p = pos(ev), u = unit(), reach = 18 * u;
    if (tool === "panel") {
      page.els.push(D.element({ k: "panel", x: snapTo(p.x), y: snapTo(p.y), w: 20, h: 20 }));
      drag = { mode: "new", i: page.els.length - 1, from: p, id: ev.pointerId };
    } else if (tool === "select") {
      const e = page.els[sel];
      if (e && e.k === "bubble" && e.shape !== "box" && Math.hypot(p.x - e.tx, p.y - e.ty) < reach) drag = { mode: "tail", i: sel };
      else if (e && Math.hypot(local(e, p).x - e.x - e.w, local(e, p).y - e.y - e.h) < reach) drag = { mode: "size", i: sel };
      else { sel = hit(p); if (sel >= 0) drag = { mode: "move", i: sel }; ui(); render(); }
      if (drag) Object.assign(drag, { from: p, was: { ...page.els[drag.i] }, id: ev.pointerId });
    } else if (tool === "fill") bucket(p);
    else if (SHAPES.includes(tool)) { live = canvas(page.w, page.h); drag = { mode: "shape", from: p, id: ev.pointerId }; }
    else {
      if (tool === "draw") { live = canvas(page.w, page.h); tonePattern = tonePaint(live.getContext("2d"), $("color").value); }
      drag = { mode: "ink", last: p, id: ev.pointerId };
      stroke(p, p); render();
    }
  });
  cv.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const p = pos(ev);
    if (drag.mode === "shape") { shape(drag.from, p); drag.moved = Math.hypot(p.x - drag.from.x, p.y - drag.from.y) > 4 * unit(); }
    else if (drag.mode === "ink") {
      for (const c of (ev.getCoalescedEvents && ev.getCoalescedEvents().length ? ev.getCoalescedEvents() : [ev])) { const q = pos(c); stroke(drag.last, q); drag.last = q; }
    } else {
      const e = page.els[drag.i], dx = p.x - drag.from.x, dy = p.y - drag.from.y, was = drag.was;
      if (drag.mode === "new") Object.assign(e, { x: snapTo(Math.min(p.x, drag.from.x)), y: snapTo(Math.min(p.y, drag.from.y)), w: Math.max(20, snapTo(Math.abs(dx))), h: Math.max(20, snapTo(Math.abs(dy))) });
      else if (drag.mode === "tail") Object.assign(e, { tx: p.x, ty: p.y });
      else if (!drag.moved && Math.hypot(dx, dy) < 4 * unit()) return; // a tap is not a move
      else if (drag.mode === "size" && e.k === "image") { const k = Math.max(40 / was.w, (local(was, p).x - was.x) / was.w); Object.assign(e, { w: was.w * k, h: was.h * k }); } // pictures keep their shape
      else if (drag.mode === "size") Object.assign(e, { w: Math.max(40, snapTo(was.w + dx)), h: Math.max(40, snapTo(was.h + dy)) });
      else { const x = snapTo(was.x + dx), y = snapTo(was.y + dy); Object.assign(e, { x, y }); if (e.k === "bubble") Object.assign(e, { tx: was.tx + x - was.x, ty: was.ty + y - was.y }); }
      drag.moved = true;
    }
    render();
  });
  function drop(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (d.mode === "ink") { if (live) land(); commit(true); }
    else if (d.mode === "shape") { if (d.moved) { land(); commit(true); } else { live = null; render(); } }
    else if (d.mode === "new") {
      const e = page.els[d.i];
      if (e.w < 60 || e.h < 60) { page.els.pop(); render(); } else { sel = d.i; tool = "select"; commit(); }
    } else if (d.moved) commit();
  }
  cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);

  $("reset").addEventListener("click", () => {
    if (!confirm("Reset this page? Everything on it is cleared (you can undo this).")) return;
    page.els = []; page.bg = "#ffffff"; ink.width = page.w; hasInk = false; inkDirty = true; sel = -1;
    undo.push(snap(copyInk())); redo = []; changed(); ui(); render();
  });
  $("size").addEventListener("input", () => { brush = +$("size").value; });
  $("size").value = brush; $("color").value = "#111111";
  const zoomBy = (k) => { zoom = Math.min(5, Math.max(.5, zoom * k)); fit(); render(); };
  $("zoomIn").addEventListener("click", () => zoomBy(1.4));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.4));
  window.addEventListener("resize", () => { if (page && !$("editor").hidden && !drag) { fit(); render(); } });
  $("png").addEventListener("click", async () => {
    const c = canvas(page.w, page.h);
    D.paint(c.getContext("2d"), page, hasInk ? ink : null);
    try { TV.download(`${fileName(work.title)} ${at + 1}.png`, await blobOf(c, "image/png")); } catch { TV.toast("Couldn't make the picture."); }
  });
  document.addEventListener("keydown", (e) => {
    if (!$("reader").hidden) { if (e.key === "Escape") closeReader(); else if (e.key === "ArrowLeft" || e.key === "ArrowRight") step((e.key === "ArrowRight") === (reading.type !== "manga") ? 1 : -1); return; }
    if ($("editor").hidden || !page || e.target.closest("input,textarea,select")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); $(e.shiftKey ? "redo" : "undo").click(); }
    else if ((e.key === "Delete" || e.key === "Backspace") && page.els[sel]) { e.preventDefault(); page.els.splice(sel, 1); sel = -1; commit(); }
  });

  /* ---------- the novel writer ---------- */
  function writer() {
    chap = Math.min(chap, work.chapters.length - 1);
    const c = work.chapters[chap];
    $("nTitle").value = work.title;
    $("chapters").innerHTML = work.chapters.map((x, i) => `<button class="tv-btn" type="button" data-i="${i}" aria-pressed="${i === chap}"><span>${i + 1}</span>${x.title ? ` <span translate="no">${esc(x.title)}</span>` : ""}</button>`).join("");
    $("chTitle").value = c.title; $("chText").value = c.text;
    $("chUp").disabled = chap === 0; $("chDel").disabled = work.chapters.length < 2;
    count();
  }
  function count() {
    const s = work.chapters[chap].text, n = (s.match(/[\u3040-\u30ff\u4e00-\u9fff]|[^\s\u3040-\u30ff\u4e00-\u9fff]+/g) || []).length;
    $("words").textContent = `${n} words`;
  }
  $("chapters").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { chap = +b.dataset.i; writer(); } });
  $("chText").addEventListener("input", () => { work.chapters[chap].text = $("chText").value; count(); changed(); });
  $("chTitle").addEventListener("input", () => { work.chapters[chap].title = $("chTitle").value; changed(); });
  $("chTitle").addEventListener("change", writer);
  $("nTitle").addEventListener("input", () => { work.title = $("nTitle").value || t("Untitled"); changed(); });
  $("chAdd").addEventListener("click", () => { work.chapters.push({ title: "", text: "" }); chap = work.chapters.length - 1; changed(); writer(); });
  $("chUp").addEventListener("click", () => { const c = work.chapters; [c[chap - 1], c[chap]] = [c[chap], c[chap - 1]]; chap--; changed(); writer(); });
  $("chDel").addEventListener("click", () => { if (!confirm("Delete this chapter? This can't be undone.")) return; work.chapters.splice(chap, 1); chap = Math.max(0, chap - 1); changed(); writer(); });
  $("cover").addEventListener("change", async () => {
    const f = $("cover").files[0]; $("cover").value = "";
    if (!f) return;
    try {
      const i = await readPicture(f), c = canvas(300, 400), s = Math.max(300 / i.w, 400 / i.h);
      c.getContext("2d").drawImage(await imageOf(i.data), (300 - i.w * s) / 2, (400 - i.h * s) / 2, i.w * s, i.h * s);
      work.cover = c.toDataURL("image/jpeg", .8); changed(); TV.toast("Cover saved");
    } catch { TV.toast("Couldn't open that picture."); }
  });

  /* ---------- the reader ---------- */
  let reading = null, rat = 0, urls = [], run = 0, fontSize = 18, serif = true, spots = {};
  try { ({ fontSize = 18, serif = true, spots = {} } = TV.load("tropmanga.v1", {}) || {}); } catch (e) {}
  const prefs = () => TV.save("tropmanga.v1", { fontSize, serif, spots });
  const saveSpot = () => { const w = reading; if (w.free) { spots[w.id] = w.last; return prefs(); } chain = chain.then(() => tx("readwrite", (ws) => { const q = ws.get(w.id); q.onsuccess = () => { if (q.result) ws.put({ ...q.result, last: w.last }); }; })).catch(() => {}); };
  async function picturePage(id) {
    if (reading && reading.free) return id; // library pages are ready-made pictures
    const p = await getPage(id);
    if (!p) return "";
    await D.ready(p.els);
    let drawn = null;
    if (p.ink) { const u = URL.createObjectURL(p.ink); try { drawn = await imageOf(u); } finally { URL.revokeObjectURL(u); } }
    const c = canvas(p.w, p.h);
    D.paint(c.getContext("2d"), p, drawn);
    const url = URL.createObjectURL(await blobOf(c, "image/jpeg", .92));
    c.width = c.height = 0; // give the memory back straight away
    urls.push(url);
    return url;
  }
  const free = () => { urls.forEach(URL.revokeObjectURL); urls = []; D.forget(); };
  async function read(w) {
    reading = w; rat = w.last || 0;
    $("reader").hidden = false; document.body.style.overflow = "hidden";
    $("rTitle").textContent = w.title;
    const novel = w.type === "novel", paged = w.type === "manga" || w.type === "comic";
    for (const id of ["rChap", "rSmall", "rBig", "rSerif"]) $(id).hidden = !novel;
    for (const id of ["rPrev", "rNext", "rNo"]) $(id).hidden = !paged;
    const body = $("rbody");
    body.className = novel ? "" : paged ? "paged" : "strip";
    body.innerHTML = "";
    if (novel) {
      $("rChap").innerHTML = w.chapters.map((c, i) => `<option value="${i}">${i + 1}. ${esc(c.title)}</option>`).join("");
      chapter();
    } else if (paged) {
      // manga turns the other way, so its buttons swap sides
      const rtl = w.type === "manga";
      $("rPrev").textContent = rtl ? "▶" : "◀"; $("rNext").textContent = rtl ? "◀" : "▶";
      $("rPrev").style.order = rtl ? 3 : 0; $("rNo").style.order = rtl ? 2 : 0; $("rNext").style.order = rtl ? 1 : 0;
      step(0);
    } else {
      const mine = ++run;
      for (const id of w.pages) {
        const url = await picturePage(id);
        if (mine !== run) return;
        const img = new Image(); img.src = url; img.alt = "";
        body.appendChild(img);
      }
    }
  }
  function chapter() {
    rat = Math.min(Math.max(rat, 0), reading.chapters.length - 1);
    const c = reading.chapters[rat];
    $("rChap").value = rat; $("rSerif").setAttribute("aria-pressed", serif);
    $("rbody").innerHTML = `<div class="prose${serif ? " serif" : ""}" style="font-size:${fontSize}px" translate="no"><h2>${esc(c.title || String(rat + 1))}</h2>${esc(c.text)}</div>`;
  }
  async function step(d) {
    if (!reading || reading.type === "novel" || reading.type === "manhwa") return;
    rat = Math.min(Math.max(rat + d, 0), reading.pages.length - 1);
    const mine = ++run;
    $("rNo").textContent = `${rat + 1} / ${reading.pages.length}`;
    $("rPrev").disabled = rat === 0; $("rNext").disabled = rat === reading.pages.length - 1;
    free();
    const url = await picturePage(reading.pages[rat]);
    if (mine !== run) return;
    $("rbody").innerHTML = `<img src="${url}" alt="Page ${rat + 1}">`;
    reading.last = rat; saveSpot();
  }
  $("rChap").addEventListener("change", () => { rat = +$("rChap").value; reading.last = rat; saveSpot(); chapter(); $("rbody").scrollTop = 0; });
  $("rSmall").addEventListener("click", () => { fontSize = Math.max(13, fontSize - 2); prefs(); chapter(); });
  $("rBig").addEventListener("click", () => { fontSize = Math.min(32, fontSize + 2); prefs(); chapter(); });
  $("rSerif").addEventListener("click", () => { serif = !serif; prefs(); chapter(); });
  $("rPrev").addEventListener("click", () => step(-1));
  $("rNext").addEventListener("click", () => step(1));
  let touch = null;
  $("rbody").addEventListener("pointerdown", (e) => { touch = { x: e.clientX, y: e.clientY }; });
  $("rbody").addEventListener("pointerup", (e) => {
    if (!touch || !$("rbody").classList.contains("paged")) return;
    const dx = e.clientX - touch.x, rtl = reading.type === "manga"; touch = null;
    // swipe the page away, or tap the side you're reading towards
    if (Math.abs(dx) > 40) step((dx > 0) === rtl ? 1 : -1);
    else step((e.clientX < window.innerWidth / 2) === rtl ? 1 : -1);
  });
  function stopReading() { run++; reading = null; $("reader").hidden = true; document.body.style.overflow = ""; $("rbody").innerHTML = ""; free(); }
  function closeReader() { location.hash = work && !$("reader").hidden && cameFrom === "edit" ? "edit/" + reading.id : ""; }
  $("rClose").addEventListener("click", closeReader);

  /* ---------- where we are ---------- */
  let cameFrom = "", last = { id: "", at: 0 };
  async function route() {
    const [view, id] = location.hash.slice(1).split("/");
    await flush();
    // a save failed: stay here, or what is on screen would be lost
    if (failed && work) { history.replaceState(null, "", "#edit/" + work.id); return; }
    if (view !== "read" && view !== "free") stopReading();
    const w = !id ? null : view === "free" ? await freeWork(id) : await getWork(id).catch(() => null);
    if ((view === "read" || view === "free") && w) { cameFrom = work && work.id === w.id ? "edit" : ""; read(w); return; }
    const editing = view === "edit" && w;
    const back = editing && last.id === w.id ? last.at : 0;
    document.body.classList.toggle("making", !!editing);
    $("shelf").hidden = !!editing;
    $("editor").hidden = !editing || w.type === "novel";
    $("writer").hidden = !editing || w.type !== "novel";
    status("");
    if (work) last = { id: work.id, at };
    if (!editing) { work = null; page = null; shelf(); return; }
    work = w; page = null; chap = 0; keep();
    if (w.type === "novel") writer();
    else { $("title").value = w.title; zoom = 1; tool = "select"; await showPage(Math.min(back || (last.id === w.id ? last.at : 0), w.pages.length - 1)); }
  }
  window.addEventListener("hashchange", route);
  document.querySelectorAll("[data-shelf]").forEach((b) => b.addEventListener("click", () => { location.hash = ""; }));
  $("readBtn").addEventListener("click", () => { location.hash = "read/" + work.id; });
  $("nRead").addEventListener("click", () => { location.hash = "read/" + work.id; });
  route();
})();
