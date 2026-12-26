/* TropArt — Drawing board and pixel art animations. Data stays in this browser (localStorage "tropdraw.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropdraw.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const W = 1280, H = 800;
  const TOOLS = [["brush", "🖌️", "Brush (B)"], ["marker", "🖍️", "Marker (M)"], ["eraser", "🧽", "Eraser (E)"], ["line", "╱", "Line (L)"], ["arrow", "➚", "Arrow (A)"], ["rect", "▭", "Rectangle (R)"], ["ellipse", "◯", "Ellipse (O)"], ["text", "T", "Text (T)"], ["fill", "🪣", "Fill (F)"], ["pick", "💧", "Colour picker (I)"]];
  const KEYS = { b: "brush", m: "marker", e: "eraser", l: "line", a: "arrow", r: "rect", o: "ellipse", t: "text", f: "fill", i: "pick" };
  const SWATCHES = ["#1f2430", "#ffffff", "#8a8f98", "#e03131", "#f76707", "#fab005", "#2f9e44", "#1c7ed6", "#7048e8", "#d6336c", "#8d5524", "#66d9e8"];
  let state = TV.load(KEY, null) || {};
  state = { tool: "brush", color: "#1f2430", size: 6, alpha: 100, fill: false, grid: false, ...state };
  const save = () => TV.save(KEY, state);
  const cv = $("cv"), ctx = cv.getContext("2d", { willReadFrequently: true }), ov = $("over"), octx = ov.getContext("2d");
  /* ---------- tiny IndexedDB store for the gallery (pictures are too big for localStorage) ---------- */
  const DB = (() => {
    let dbp = null;
    const open = () => (dbp = dbp || new Promise((res, rej) => { const r = indexedDB.open("tropdraw", 1); r.onupgradeneeded = () => r.result.createObjectStore("art", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
    const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction("art", mode), s = t.objectStore("art"); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
    return { all: () => tx("readonly", (s) => s.getAll()), put: (o) => tx("readwrite", (s) => s.put(o)), del: (id) => tx("readwrite", (s) => s.delete(id)), get: (id) => tx("readonly", (s) => s.get(id)) };
  })();
  /* ---------- history ---------- */
  let undoStack = [], redoStack = [], dirty = false, currentId = null;
  const snap = () => ctx.getImageData(0, 0, W, H);
  function commit() { undoStack.push(snap()); if (undoStack.length > 20) undoStack.shift(); redoStack = []; dirty = true; ui(); autosave(); }
  function undo() { if (undoStack.length < 2) return; redoStack.push(undoStack.pop()); ctx.putImageData(undoStack[undoStack.length - 1], 0, 0); dirty = true; ui(); autosave(); }
  function redo() { const s = redoStack.pop(); if (!s) return; undoStack.push(s); ctx.putImageData(s, 0, 0); dirty = true; ui(); autosave(); }
  function blank() { ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H); }
  let asT = 0;
  function writeWip() { try { localStorage.setItem(KEY + ".wip", JSON.stringify({ img: cv.toDataURL("image/webp", 0.9), id: currentId, name: $("name").value })); } catch (e) { /* too big for storage: fine, gallery still works */ } }
  function autosave() { clearTimeout(asT); asT = setTimeout(writeWip, 800); }
  /* ---------- UI ---------- */
  function ui() {
    $("tools").innerHTML = TOOLS.map(([k, ic, t]) => `<button class="tool" type="button" data-tool="${k}" aria-pressed="${state.tool === k}" title="${t}" aria-label="${t}">${ic}</button>`).join("");
    $("sw").innerHTML = SWATCHES.map((c) => `<button type="button" data-c="${c}" style="background:${c}" aria-pressed="${state.color.toLowerCase() === c}" aria-label="Colour ${c}"></button>`).join("");
    $("color").value = state.color; $("size").value = state.size; $("sizeV").textContent = state.size; $("alpha").value = state.alpha; $("fill").checked = state.fill;
    $("undo").disabled = undoStack.length < 2; $("redo").disabled = !redoStack.length;
    $("gridBtn").setAttribute("aria-pressed", state.grid);
    ov.style.cursor = state.tool === "text" ? "text" : state.tool === "fill" || state.tool === "pick" ? "copy" : "crosshair";
    $("status").textContent = dirty ? "Unsaved changes" : currentId ? "Saved" : "";
  }
  function drawGrid() { const g = $("grid").getContext("2d"); g.clearRect(0, 0, W, H); if (!state.grid) return; g.strokeStyle = "rgba(0,0,0,.08)"; g.lineWidth = 1; for (let x = 40; x < W; x += 40) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); } for (let y = 40; y < H; y += 40) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); } }
  $("tools").addEventListener("click", (e) => { const b = e.target.closest("[data-tool]"); if (b) { finishText(); state.tool = b.dataset.tool; save(); ui(); } });
  $("sw").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { state.color = b.dataset.c; if (state.tool === "eraser" || state.tool === "pick") state.tool = "brush"; save(); ui(); } });
  $("color").addEventListener("input", () => { state.color = $("color").value; save(); ui(); });
  $("size").addEventListener("input", () => { state.size = +$("size").value; $("sizeV").textContent = state.size; save(); });
  $("alpha").addEventListener("input", () => { state.alpha = +$("alpha").value; save(); });
  $("fill").addEventListener("change", () => { state.fill = $("fill").checked; save(); });
  $("gridBtn").addEventListener("click", () => { state.grid = !state.grid; save(); drawGrid(); ui(); });
  $("undo").addEventListener("click", undo); $("redo").addEventListener("click", redo);
  $("clear").addEventListener("click", () => { if (!confirm("Clear the whole drawing? (You can undo this.)")) return; blank(); commit(); });
  /* ---------- drawing ---------- */
  const pos = (e) => { const r = ov.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, p: e.pressure && e.pointerType === "pen" ? e.pressure : 0.5 }; };
  let drawing = null;
  function style(c) { c.globalAlpha = state.tool === "marker" ? Math.min(state.alpha, 45) / 100 : state.alpha / 100; c.strokeStyle = c.fillStyle = state.color; c.lineCap = "round"; c.lineJoin = "round"; c.globalCompositeOperation = "source-over"; }
  function shape(c, a, b, shift) {
    let { x: x1, y: y1 } = a, { x: x2, y: y2 } = b;
    c.lineWidth = state.size;
    if (shift && (state.tool === "rect" || state.tool === "ellipse")) { const d = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); x2 = x1 + Math.sign(x2 - x1 || 1) * d; y2 = y1 + Math.sign(y2 - y1 || 1) * d; }
    if (shift && (state.tool === "line" || state.tool === "arrow")) { const ang = Math.round(Math.atan2(y2 - y1, x2 - x1) / (Math.PI / 4)) * (Math.PI / 4), len = Math.hypot(x2 - x1, y2 - y1); x2 = x1 + Math.cos(ang) * len; y2 = y1 + Math.sin(ang) * len; }
    c.beginPath();
    if (state.tool === "line" || state.tool === "arrow") { c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); if (state.tool === "arrow") { const ang = Math.atan2(y2 - y1, x2 - x1), hl = Math.max(14, state.size * 3.5); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)); c.lineTo(x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)); c.closePath(); c.fill(); } return; }
    if (state.tool === "rect") c.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    else c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2);
    state.fill ? c.fill() : c.stroke();
  }
  ov.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    const p = pos(e);
    if (state.tool === "text") { finishText(); startText(p); return; }
    finishText();
    if (state.tool === "fill") { flood(Math.floor(p.x), Math.floor(p.y)); commit(); return; }
    if (state.tool === "pick") { const d = ctx.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data; state.color = "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join(""); state.tool = "brush"; save(); ui(); return; }
    ov.setPointerCapture(e.pointerId);
    drawing = { start: p, pts: [p], last: p };
    if (["brush", "marker", "eraser"].includes(state.tool)) {
      // draw strokes on the overlay first so opacity stays even, then stamp onto the canvas
      octx.clearRect(0, 0, W, H); style(octx); octx.globalAlpha = 1;
      if (state.tool === "eraser") octx.strokeStyle = octx.fillStyle = "#ffffff";
      ov.style.opacity = state.tool === "eraser" ? 1 : state.tool === "marker" ? Math.min(state.alpha, 45) / 100 : state.alpha / 100;
      octx.beginPath(); octx.arc(p.x, p.y, width(p) / 2, 0, Math.PI * 2); octx.fill();
    }
  });
  const width = (p) => (state.tool === "brush" ? state.size * (0.4 + p.p * 1.2) : state.tool === "marker" ? state.size * 2 : state.size * 2);
  ov.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (["brush", "marker", "eraser"].includes(state.tool)) {
      for (const ev of evs) {
        const p = pos(ev), l = drawing.last;
        const mid = { x: (l.x + p.x) / 2, y: (l.y + p.y) / 2 };
        octx.lineWidth = width(p);
        octx.beginPath(); octx.moveTo(drawing.mid ? drawing.mid.x : l.x, drawing.mid ? drawing.mid.y : l.y); octx.quadraticCurveTo(l.x, l.y, mid.x, mid.y); octx.stroke();
        drawing.mid = mid; drawing.last = p;
      }
    } else {
      octx.clearRect(0, 0, W, H); style(octx); shape(octx, drawing.start, pos(e), e.shiftKey);
    }
  });
  function endStroke(e) {
    if (!drawing) return;
    if (["brush", "marker", "eraser"].includes(state.tool)) {
      ctx.save(); ctx.globalAlpha = parseFloat(ov.style.opacity || "1"); ctx.drawImage(ov, 0, 0); ctx.restore();
    } else { style(ctx); shape(ctx, drawing.start, pos(e), e.shiftKey); ctx.globalAlpha = 1; }
    octx.clearRect(0, 0, W, H); ov.style.opacity = 1;
    drawing = null; commit();
  }
  ov.addEventListener("pointerup", endStroke); ov.addEventListener("pointercancel", endStroke);
  /* ---------- flood fill (with a little tolerance for anti-aliased edges) ---------- */
  function flood(x, y) {
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    const i0 = (y * W + x) * 4, t = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]];
    const n = parseInt(state.color.slice(1), 16), fc = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const a = state.alpha / 100;
    const nc = t.slice(0, 3).map((v, k) => Math.round(v * (1 - a) + fc[k] * a));
    if (nc[0] === t[0] && nc[1] === t[1] && nc[2] === t[2]) return;
    const tol = 48, seen = new Uint8Array(W * H);
    const match = (p) => Math.abs(d[p] - t[0]) + Math.abs(d[p + 1] - t[1]) + Math.abs(d[p + 2] - t[2]) <= tol;
    const stack = [x, y];
    while (stack.length) {
      const py = stack.pop(), px = stack.pop();
      let lx = px; while (lx >= 0 && !seen[py * W + lx] && match((py * W + lx) * 4)) lx--;
      lx++;
      let up = false, down = false;
      for (let cx = lx; cx < W; cx++) {
        const k = py * W + cx; if (seen[k] || !match(k * 4)) break;
        seen[k] = 1; const p = k * 4; d[p] = nc[0]; d[p + 1] = nc[1]; d[p + 2] = nc[2]; d[p + 3] = 255;
        if (py > 0) { const u = k - W; if (!seen[u] && match(u * 4)) { if (!up) { stack.push(cx, py - 1); up = true; } } else up = false; }
        if (py < H - 1) { const v = k + W; if (!seen[v] && match(v * 4)) { if (!down) { stack.push(cx, py + 1); down = true; } } else down = false; }
      }
    }
    // grow the filled area by one pixel so there's no light seam next to anti-aliased lines
    const grow = [];
    for (let k = 0; k < W * H; k++) if (seen[k]) for (const nb of [k - 1, k + 1, k - W, k + W]) if (nb >= 0 && nb < W * H && !seen[nb]) grow.push(nb);
    grow.forEach((k) => { const p = k * 4; const s = Math.abs(d[p] - t[0]) + Math.abs(d[p + 1] - t[1]) + Math.abs(d[p + 2] - t[2]); if (s < 300) { d[p] = Math.round((d[p] + nc[0]) / 2); d[p + 1] = Math.round((d[p + 1] + nc[1]) / 2); d[p + 2] = Math.round((d[p + 2] + nc[2]) / 2); } });
    ctx.putImageData(img, 0, 0);
  }
  /* ---------- text ---------- */
  let txt = null;
  function startText(p) {
    const r = ov.getBoundingClientRect(), scale = r.width / W;
    const el = document.createElement("div");
    el.className = "txt"; el.contentEditable = "true";
    const fs = Math.max(14, state.size * 4);
    el.style.left = (p.x * scale) + "px"; el.style.top = (p.y * scale - fs * scale * 0.6) + "px"; el.style.fontSize = fs * scale + "px"; el.style.color = state.color;
    $("board").appendChild(el);
    txt = { el, p, fs };
    el.focus(); setTimeout(() => txt && txt.el === el && el.focus(), 0);
    el.addEventListener("keydown", (e) => { if (e.key === "Escape") { el.remove(); txt = null; } else if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finishText(); } e.stopPropagation(); });
  }
  function finishText() {
    if (!txt) return;
    const { el, p, fs } = txt; txt = null;
    const s = el.innerText.replace(/\n$/, "");
    el.remove();
    if (!s.trim()) return;
    style(ctx); ctx.font = `600 ${fs}px system-ui, -apple-system, Segoe UI, sans-serif`; ctx.textBaseline = "middle";
    s.split("\n").forEach((line, k) => ctx.fillText(line, p.x, p.y + k * fs * 1.2));
    ctx.globalAlpha = 1; commit();
  }
  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input[type=text],input:not([type]),textarea,select,[contenteditable]")) return;
    if (state.mode === "pixel") return window.TropPixel.key(e);
    if (state.mode === "course") return;
    if (txt) { if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.preventDefault(); txt.el.focus(); document.execCommand("insertText", false, e.key); } return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveArt(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (KEYS[k]) { state.tool = KEYS[k]; save(); ui(); }
    else if (e.key === "[") { state.size = Math.max(1, state.size - (state.size > 10 ? 4 : 1)); save(); ui(); }
    else if (e.key === "]") { state.size = Math.min(80, state.size + (state.size >= 10 ? 4 : 1)); save(); ui(); }
  });
  /* ---------- gallery ---------- */
  async function gallery() {
    let items = [];
    try { items = (await DB.all()).sort((a, b) => b.t - a.t); } catch { $("gallery").innerHTML = `<p class="tv-muted">Your browser blocks storage here (private mode?). Use Download PNG instead.</p>`; return; }
    $("gcount").textContent = items.length ? `${items.length} picture${items.length === 1 ? "" : "s"}` : "";
    $("gallery").innerHTML = items.map((a) => `<div class="gi"><img${a.kind === "pixel" ? ' class="pxi"' : ""} src="${a.thumb}" alt="${esc(a.name)}" data-open="${a.id}"><div><span title="${esc(a.name)}">${esc(a.name)}</span><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del="${a.id}" aria-label="Delete ${esc(a.name)}">✕</button></div></div>`).join("") || `<p class="tv-muted" style="margin:0;grid-column:1/-1">Saved drawings and pixel art appear here.</p>`;
  }
  function thumb() { const c = document.createElement("canvas"); c.width = 320; c.height = 200; c.getContext("2d").drawImage(cv, 0, 0, 320, 200); return c.toDataURL("image/jpeg", 0.8); }
  async function saveArt() {
    finishText();
    const name = $("name").value.trim() || `Drawing ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" })} ${new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
    $("name").value = name;
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    currentId = currentId || uid();
    try { await DB.put({ id: currentId, name, t: Date.now(), blob, thumb: thumb() }); dirty = false; ui(); gallery(); autosave(); TV.toast("Saved to your gallery"); TV.log("tropdraw", "Saved a drawing", name); promptDone(); }
    catch { TV.toast("Couldn't save (storage full or blocked). Download it as PNG instead."); }
  }
  function loadImage(src, then) { const img = new Image(); img.onload = () => { blank(); const s = Math.min(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s); undoStack = [snap()]; redoStack = []; ui(); then && then(); }; img.src = src; }
  $("gallery").addEventListener("click", async (e) => {
    const o = e.target.closest("[data-open]");
    if (o) { const it = await DB.get(o.dataset.open); if (it && it.kind === "pixel") { if (window.TropPixel.open(it)) { setMode("pixel"); window.scrollTo({ top: 0, behavior: "smooth" }); } return; }
      if (dirty && !confirm("Open this drawing? Unsaved changes to the current one will be lost.")) return; const a = it; setMode("draw"); const url = URL.createObjectURL(a.blob); loadImage(url, () => { URL.revokeObjectURL(url); currentId = a.id; $("name").value = a.name; dirty = false; ui(); autosave(); window.scrollTo({ top: 0, behavior: "smooth" }); }); return; }
    const d = e.target.closest("[data-del]");
    if (d && confirm("Delete this picture from the gallery?")) { await DB.del(d.dataset.del); if (currentId === d.dataset.del) currentId = null; window.TropPixel.deleted(d.dataset.del); gallery(); ui(); }
  });
  $("saveBtn").addEventListener("click", saveArt);
  $("png").addEventListener("click", () => { finishText(); cv.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = ($("name").value.trim() || "drawing").replace(/[^\w\- ]+/g, "") + ".png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); });
  // on a phone, the share sheet is the easy way to Photos or a chat
  $("sharePic").hidden = !(navigator.canShare && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] }));
  $("sharePic").addEventListener("click", () => {
    finishText();
    cv.toBlob(async (b) => {
      const file = new File([b], (($("name").value.trim() || "drawing").replace(/[^\w\- ]+/g, "") || "drawing") + ".png", { type: "image/png" });
      try { await navigator.share({ files: [file] }); }
      catch (e) { if (e.name !== "AbortError") TV.toast("Couldn't share here. Use Download instead."); }
    }, "image/png");
  });
  $("newBtn").addEventListener("click", () => { if (dirty && !confirm("Start a new drawing? Unsaved changes will be lost.")) return; blank(); undoStack = [snap()]; redoStack = []; currentId = null; $("name").value = ""; dirty = false; ui(); autosave(); });
  $("openImg").addEventListener("change", (e) => { const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f); loadImage(url, () => { URL.revokeObjectURL(url); currentId = null; $("name").value = f.name.replace(/\.[^.]+$/, ""); dirty = true; ui(); }); e.target.value = ""; });
  window.addEventListener("pagehide", () => { clearTimeout(asT); writeWip(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(asT); writeWip(); } });
  window.TropArt = { flood, state: () => state, ctx, undo, redo, stacks: () => [undoStack.length, redoStack.length], saveArt, DB };
  /* today's drawing prompt from TropDaily: shown above the canvas, ticked off there when you save */
  const prompt0 = /^#prompt=(.+)/.exec(location.hash);
  if (prompt0) { let t = ""; try { t = decodeURIComponent(prompt0[1]).slice(0, 120); } catch {} if (t) { const b = document.createElement("p"); b.className = "tv-alert"; b.style.margin = "0 0 12px"; b.innerHTML = `<span>Today's drawing: <b>${esc(t)}</b>. Save it to your gallery and it counts in <a href="${TV.url("tropdaily")}">TropDaily</a>.</span>`; $("tools").parentNode.insertBefore(b, $("tools")); } }
  function promptDone() {
    if (!prompt0) return; const d = dayKey(), s = TV.load("tropdaily.v1", null) || {}; s.days = s.days || {}; s.days[d] = s.days[d] || {};
    if (!s.days[d].draw) { s.days[d].draw = { s: 100 }; TV.save("tropdaily.v1", s); }
  }
  // start: restore the work in progress if there is one
  blank(); undoStack = [snap()];
  let wip = null; try { wip = JSON.parse(localStorage.getItem(KEY + ".wip") || "null"); } catch {}
  if (wip && wip.img) loadImage(wip.img, () => { currentId = wip.id || null; $("name").value = wip.name || ""; ui(); });
  ui(); drawGrid(); gallery();

  /* ---------- Learn: drawing fundamentals with practice sheets ---------- */
  const LESSONS = [
    { id: "lines", em: "✏️", t: "Confident lines", g: "dots",
      why: "Clean, confident lines make even a simple sketch look good. Short, hairy 'chicken-scratch' strokes usually come from drawing slowly with only the wrist.",
      tips: ["Long lines come from the shoulder, medium ones from the elbow – keep the wrist for small details.", "Ghost first: hover and rehearse the motion two or three times, then draw it in one go.", "Smooth beats accurate at the start – a fluid line that misses a little is better than a shaky one that hits.", "Rotate the page (or your tablet) so you always pull lines in your most comfortable direction."],
      ex: "Connect each pair of dots with one smooth stroke. Don't fix or go over a line – just move on to the next pair." },
    { id: "ellipses", em: "⭕", t: "Circles & ellipses", g: "frames",
      why: "Ellipses are everywhere – cups, wheels, eyes, the ends of every cylinder. A circle is just an ellipse seen straight on.",
      tips: ["Draw through the ellipse: go round it two or three times in one continuous motion, so it stays smooth and closed.", "Use your shoulder and keep the speed even – slowing down makes lumps.", "Aim to touch all four sides of the box you're filling, so you practise hitting a target, not just making a shape."],
      ex: "Fill every box with one ellipse that touches all four sides. Thin boxes give narrow ellipses, square ones give circles." },
    { id: "forms", em: "🧊", t: "From shapes to forms", g: "forms",
      why: "Almost everything can be built from four simple forms: sphere, box, cylinder and cone. Shapes are flat; forms have depth.",
      tips: ["Draw through your forms – sketch the hidden back edges lightly so you understand the whole object.", "A cylinder is a box with ellipses at the ends; a cone is a cylinder that shrinks to a point.", "Add a few curved contour lines across a form to show which way its surface turns."],
      ex: "Draw each of the four forms in its frame, showing hidden edges lightly. Then draw a mug, a phone or a lamp built only from these forms." },
    { id: "persp", em: "📐", t: "Perspective basics", g: "persp",
      why: "Perspective makes things shrink as they move away. Parallel lines that run away from you meet at a vanishing point on the horizon – your eye level.",
      tips: ["One-point perspective: you look straight at the front of a box; only the depth lines go to one vanishing point.", "Two-point perspective: you look at a corner; each set of side lines goes to its own vanishing point.", "Vertical lines stay vertical in both.", "Objects above the horizon show their underside, objects below it show their top."],
      ex: "Using the horizon and vanishing points, draw five boxes: some above the horizon, some below, and one crossing it." },
    { id: "light", em: "💡", t: "Light & shading", g: "value",
      why: "Shading turns a circle into a ball. Pick one light direction first and stay consistent – that's most of the magic.",
      tips: ["Learn the light pattern: highlight, light, core shadow (darkest part of the object), reflected light, cast shadow.", "Squint at your drawing: it hides details and shows you the big light and dark shapes.", "Build darks slowly in layers; a full range from white to black makes a drawing pop."],
      ex: "Fill the 5 value boxes from white to black in even steps. Then shade the sphere with light coming from the arrow, and add its cast shadow on the ground." },
    { id: "gesture", em: "🤸", t: "Gesture drawing", g: "gesture",
      why: "Gesture captures movement and energy before any detail. It's the quickest way to make figures, animals and poses feel alive.",
      tips: ["Start with a single 'line of action' – the curve that runs through the whole pose.", "Work fast: 30 to 60 seconds per pose stops you from getting stuck on details.", "Exaggerate a little – stiff and accurate looks worse than lively and slightly off."],
      ex: "Find photos of people or animals in motion. In each frame, draw one pose in 30–60 seconds: line of action first, then the big shapes." },
    { id: "prop", em: "📏", t: "Proportions", g: "prop",
      why: "Proportions are relative sizes. Measuring against one unit – like the height of the head – keeps a drawing from drifting.",
      tips: ["Use the head as your unit: an adult stands roughly 7½–8 heads tall; the hips sit about halfway.", "Compare sizes and angles all the time: 'is this wider or taller than that?'", "Check from a distance or flip the image – mistakes jump out when you see it fresh."],
      ex: "Draw a standing figure using the head-height guide: head in box 1, chest by line 2, hips around 4, knees near 6, feet at 8." },
    { id: "contour", em: "👁️", t: "Seeing: contours & negative space", g: "contour",
      why: "Most drawing problems are seeing problems. These exercises train you to draw what's really there, not what you think something looks like.",
      tips: ["Blind contour: look only at the object (your hand, a plant) and slowly trace its edges without looking at the screen.", "Negative space: draw the shapes between and around things – like the gaps between chair legs. They're easier to see correctly.", "Go slow on purpose: the goal is attention, not a pretty result."],
      ex: "Left frame: blind contour of your own hand (don't peek!). Right frame: draw only the empty spaces around a chair or a plant." }
  ];
  function guideSheet(kind) {
    blank(); const c = ctx; c.save(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    c.strokeStyle = c.fillStyle = "#c3ccd8"; c.lineWidth = 2; c.font = "600 22px system-ui, sans-serif"; c.lineCap = "round";
    const R = (a, b) => a + Math.random() * (b - a);
    const fr = (x, y, w, h, label) => { c.strokeRect(x, y, w, h); if (label) c.fillText(label, x + 10, y + 28); };
    const arrow = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 18 * Math.cos(a - .4), y2 - 18 * Math.sin(a - .4)); c.lineTo(x2 - 18 * Math.cos(a + .4), y2 - 18 * Math.sin(a + .4)); c.closePath(); c.fill(); };
    if (kind === "dots") for (let i = 0; i < 14; i++) { const x = R(90, 1190), y = R(70, 730), a = R(0, Math.PI * 2), l = R(160, 520); const x2 = Math.min(1220, Math.max(60, x + Math.cos(a) * l)), y2 = Math.min(760, Math.max(40, y + Math.sin(a) * l)); [[x, y], [x2, y2]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); }); }
    if (kind === "frames") { const ws = [[260, 260], [380, 180], [180, 300], [420, 120], [300, 220], [140, 140], [360, 260], [220, 110]]; let x = 50, y = 50, rowH = 0; ws.forEach(([w, h]) => { if (x + w > 1240) { x = 50; y += rowH + 40; rowH = 0; } fr(x, y, w, h); x += w + 40; rowH = Math.max(rowH, h); }); }
    if (kind === "forms") ["Sphere", "Box", "Cylinder", "Cone"].forEach((l, i) => fr(40 + i * 305, 150, 285, 450, TV.t(l)));
    if (kind === "persp") { const hy = 330; c.beginPath(); c.moveTo(0, hy); c.lineTo(W, hy); c.stroke(); c.fillText(TV.t("Horizon (eye level)"), 520, hy - 12); [[120, hy], [1160, hy]].forEach(([vx, vy], k) => { c.beginPath(); c.arc(vx, vy, 9, 0, 7); c.fill(); c.fillText(TV.t("VP " + (k + 1)), vx - 22, vy + 40); c.save(); c.globalAlpha = .45; c.lineWidth = 1; for (let j = -5; j <= 5; j++) { c.beginPath(); c.moveTo(vx, vy); c.lineTo(k ? 0 : W, vy + j * 150); c.stroke(); } c.restore(); }); }
    if (kind === "value") { for (let i = 0; i < 5; i++) fr(60 + i * 130, 120, 120, 120, String(i + 1)); c.fillText(TV.t("white  →  black"), 250, 290); c.beginPath(); c.arc(860, 430, 170, 0, 7); c.stroke(); arrow(1190, 80, 1010, 270); c.fillText(TV.t("light"), 1150, 66); c.beginPath(); c.moveTo(560, 640); c.lineTo(1220, 640); c.stroke(); c.fillText(TV.t("ground"), 1120, 670); }
    if (kind === "gesture") for (let i = 0; i < 6; i++) fr(40 + (i % 3) * 405, 40 + Math.floor(i / 3) * 370, 385, 350, TV.t((i + 1) + " · 45 s"));
    if (kind === "prop") { const top = 40, hh = 88, x = 520, w = 240; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(x, top + i * hh); c.lineTo(x + w, top + i * hh); c.stroke(); if (i < 8) c.fillText(String(i + 1), x - 36, top + i * hh + 54); } c.beginPath(); c.moveTo(x + w / 2, top); c.lineTo(x + w / 2, top + 8 * hh); c.setLineDash([8, 10]); c.stroke(); c.setLineDash([]); c.fillText(TV.t("1 head"), x + w + 20, top + 54); }
    if (kind === "contour") { fr(40, 60, 580, 680, TV.t("Blind contour – don't look!")); fr(660, 60, 580, 680, TV.t("Negative space")); }
    c.restore(); commit();
  }
  function learnUI() {
    const done = state.learnDone || {}; const cur = LESSONS.find((l) => l.id === state.lesson) || LESSONS[0]; const i = LESSONS.indexOf(cur);
    $("lprog").textContent = `${LESSONS.filter((l) => done[l.id]).length} / ${LESSONS.length} done`;
    $("lchips").innerHTML = LESSONS.map((l, k) => `<button type="button" class="lchip" data-l="${l.id}" aria-pressed="${l.id === cur.id}">${done[l.id] ? "✓" : k + 1}. ${l.t}</button>`).join("");
    $("lbody").innerHTML = `<div class="lesson"><h3>${cur.em} ${cur.t}</h3><p>${cur.why}</p><ul>${cur.tips.map((x) => `<li>${x}</li>`).join("")}</ul><p class="lex"><b>Exercise:</b> ${cur.ex}</p>
      <div class="bar" style="margin-top:10px"><button class="tv-btn tv-btn--primary" type="button" data-lact="practice">✏️ Start practice sheet</button><button class="tv-btn" type="button" data-lact="done">${done[cur.id] ? "✓ Done (undo)" : "Mark as done"}</button>${LESSONS[i + 1] ? `<button class="tv-btn" type="button" data-lact="next">Next: ${LESSONS[i + 1].t} →</button>` : ""}</div></div>`;
  }
  $("learn").addEventListener("click", (e) => {
    const ch = e.target.closest("[data-l]"); if (ch) { state.lesson = ch.dataset.l; save(); learnUI(); return; }
    const b = e.target.closest("[data-lact]"); if (!b) return; const cur = LESSONS.find((l) => l.id === state.lesson) || LESSONS[0];
    if (b.dataset.lact === "practice") { if (dirty && !confirm("Replace the canvas with a practice sheet? (You can undo, and your gallery is safe.)")) return;
      guideSheet(cur.g); currentId = null; $("name").value = TV.t("Practice") + " – " + TV.t(cur.t); state.tool = "brush"; state.size = Math.min(state.size, 4); save(); ui(); $("board").scrollIntoView({ behavior: "smooth", block: "center" }); TV.toast("Practice sheet ready – the grey guides are part of the sheet"); }
    if (b.dataset.lact === "done") { state.learnDone = state.learnDone || {}; if (state.learnDone[cur.id]) delete state.learnDone[cur.id]; else state.learnDone[cur.id] = true; save(); learnUI(); }
    if (b.dataset.lact === "next") { state.lesson = LESSONS[LESSONS.indexOf(cur) + 1].id; save(); learnUI(); $("learn").scrollIntoView({ behavior: "smooth", block: "start" }); }
  });
  learnUI();
  /* ---------- drawing board, course or pixel art (TropArt/#pixel opens pixel art, #course the course, #course/box one lesson) ---------- */
  function setMode(m) {
    state.mode = m === "pixel" || m === "course" ? m : "draw"; save(); const px = state.mode === "pixel", course = state.mode === "course"; if (px || course) finishText();
    $("pixelMode").hidden = !px; $("courseMode").hidden = !course; $("drawMode").hidden = $("learn").hidden = px || course; $("artCard").hidden = course;
    $("modes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === state.mode));
    px ? window.TropPixel.show() : window.TropPixel.hide();
    if (course) window.TropCourseUI.show((/^#course\/([a-z]+)/.exec(location.hash) || [])[1]);
  }
  window.TropCourseUI.init({
    state, save, saveArt,
    pen: (p) => { finishText(); state.tool = "brush"; state.alpha = 100; state.color = p.color; state.size = p.size; save(); ui(); },
    fresh: (name) => { finishText(); if (dirty && !confirm("Start with an empty board? Your drawing isn't saved yet. (You can undo this.)")) return false; blank(); commit(); dirty = false; currentId = null; $("name").value = name; ui(); return true; }
  });
  window.TropPixel.init({ DB, gallery, state, save });
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b && b.dataset.mode === "course") { if (location.hash === "#course") setMode("course"); else location.hash = "course"; return; } if (b) { if (location.hash) history.replaceState(null, "", location.pathname + location.search); setMode(b.dataset.mode); } });
  const hashMode = () => (location.hash === "#pixel" ? "pixel" : location.hash === "#draw" ? "draw" : location.hash.startsWith("#course") ? "course" : "");
  window.addEventListener("hashchange", () => { if (hashMode()) setMode(hashMode()); });
  setMode(hashMode() || state.mode);
})();
