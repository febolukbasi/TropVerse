/* TropDraw — Sketch and save drawings. Data stays in this browser (localStorage "tropdraw.v1"). */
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
    $("gcount").textContent = items.length ? `${items.length} drawing${items.length === 1 ? "" : "s"}` : "";
    $("gallery").innerHTML = items.map((a) => `<div class="gi"><img src="${a.thumb}" alt="${esc(a.name)}" data-open="${a.id}"><div><span title="${esc(a.name)}">${esc(a.name)}</span><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del="${a.id}" aria-label="Delete ${esc(a.name)}">✕</button></div></div>`).join("") || `<p class="tv-muted" style="margin:0;grid-column:1/-1">Saved drawings appear here.</p>`;
  }
  function thumb() { const c = document.createElement("canvas"); c.width = 320; c.height = 200; c.getContext("2d").drawImage(cv, 0, 0, 320, 200); return c.toDataURL("image/jpeg", 0.8); }
  async function saveArt() {
    finishText();
    const name = $("name").value.trim() || `Drawing ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" })} ${new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
    $("name").value = name;
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    currentId = currentId || uid();
    try { await DB.put({ id: currentId, name, t: Date.now(), blob, thumb: thumb() }); dirty = false; ui(); gallery(); autosave(); TV.toast("Saved to your gallery"); TV.log("tropdraw", "Saved a drawing", name); }
    catch { TV.toast("Couldn't save (storage full or blocked). Download it as PNG instead."); }
  }
  function loadImage(src, then) { const img = new Image(); img.onload = () => { blank(); const s = Math.min(W / img.width, H / img.height); ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s); undoStack = [snap()]; redoStack = []; ui(); then && then(); }; img.src = src; }
  $("gallery").addEventListener("click", async (e) => {
    const o = e.target.closest("[data-open]");
    if (o) { if (dirty && !confirm("Open this drawing? Unsaved changes to the current one will be lost.")) return; const a = await DB.get(o.dataset.open); const url = URL.createObjectURL(a.blob); loadImage(url, () => { URL.revokeObjectURL(url); currentId = a.id; $("name").value = a.name; dirty = false; ui(); autosave(); window.scrollTo({ top: 0, behavior: "smooth" }); }); return; }
    const d = e.target.closest("[data-del]");
    if (d && confirm("Delete this drawing from the gallery?")) { await DB.del(d.dataset.del); if (currentId === d.dataset.del) currentId = null; gallery(); ui(); }
  });
  $("saveBtn").addEventListener("click", saveArt);
  $("png").addEventListener("click", () => { finishText(); cv.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = ($("name").value.trim() || "drawing").replace(/[^\w\- ]+/g, "") + ".png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); });
  $("newBtn").addEventListener("click", () => { if (dirty && !confirm("Start a new drawing? Unsaved changes will be lost.")) return; blank(); undoStack = [snap()]; redoStack = []; currentId = null; $("name").value = ""; dirty = false; ui(); autosave(); });
  $("openImg").addEventListener("change", (e) => { const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f); loadImage(url, () => { URL.revokeObjectURL(url); currentId = null; $("name").value = f.name.replace(/\.[^.]+$/, ""); dirty = true; ui(); }); e.target.value = ""; });
  window.addEventListener("pagehide", () => { clearTimeout(asT); writeWip(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(asT); writeWip(); } });
  window.TropDraw = { flood, state: () => state, ctx, undo, redo, stacks: () => [undoStack.length, redoStack.length], saveArt, DB };
  // start: restore the work in progress if there is one
  blank(); undoStack = [snap()];
  let wip = null; try { wip = JSON.parse(localStorage.getItem(KEY + ".wip") || "null"); } catch {}
  if (wip && wip.img) loadImage(wip.img, () => { currentId = wip.id || null; $("name").value = wip.name || ""; ui(); });
  ui(); drawGrid(); gallery();
})();
