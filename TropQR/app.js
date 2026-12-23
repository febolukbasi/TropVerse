/* TropQR — QR code maker. Uses qrcode-generator (MIT). Data: localStorage "tropqr.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropqr.v1";
  const $ = (id) => document.getElementById(id);
  const form = $("fields");
  const F = form.elements;

  const TYPES = [["url", "🔗 Link"], ["text", "📝 Text"], ["wifi", "📶 Wi-Fi"], ["contact", "👤 Contact"], ["email", "✉️ Email"], ["phone", "📞 Phone"], ["sms", "💬 SMS"]];
  let saved = TV.load(KEY, null) || {};
  let type = TYPES.some((t) => t[0] === saved.type) ? saved.type : "url";
  ["fg", "bg", "style", "ecl"].forEach((k) => { if (saved[k]) $(k).value = saved[k]; });
  // Wi-Fi passwords are never stored; other fields are kept so you can tweak later
  const KEEP = ["url", "text", "ssid", "enc", "first", "last", "cphone", "cemail", "org", "site", "to", "subject", "body", "phone"];
  KEEP.forEach((k) => { if (saved.f && typeof saved.f[k] === "string" && F[k]) F[k].value = saved.f[k]; });

  $("types").innerHTML = TYPES.map(([k, l]) => `<button type="button" class="tv-chip" data-type="${k}" aria-pressed="${k === type}">${l}</button>`).join("");
  $("types").addEventListener("click", (e) => {
    const b = e.target.closest("[data-type]");
    if (!b) return;
    type = b.dataset.type;
    $("types").querySelectorAll("[data-type]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    showFields(); draw();
  });
  function showFields() {
    form.querySelectorAll("[data-for]").forEach((el) => { el.hidden = !el.dataset.for.split(" ").includes(type); });
  }

  /* ---- payloads (standard formats phones understand) ---- */
  const wifiEsc = (s) => s.replace(/([\\;,:"])/g, "\\$1");
  const vEsc = (s) => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
  function payload() {
    const v = (k) => (F[k].value || "").trim();
    switch (type) {
      case "url": { let u = v("url"); if (u && u !== "https://" && !/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u; return u === "https://" ? "" : u; }
      case "text": return F.text.value;
      case "wifi": return v("ssid") ? `WIFI:T:${F.enc.value};S:${wifiEsc(v("ssid"))};${F.enc.value === "nopass" ? "" : `P:${wifiEsc(F.pass.value)};`}${F.hidden.checked ? "H:true;" : ""};` : "";
      case "contact": {
        if (!v("first") && !v("last") && !v("cphone") && !v("cemail")) return "";
        const lines = ["BEGIN:VCARD", "VERSION:3.0", `N:${vEsc(v("last"))};${vEsc(v("first"))};;;`, `FN:${vEsc((v("first") + " " + v("last")).trim())}`];
        if (v("org")) lines.push(`ORG:${vEsc(v("org"))}`);
        if (v("cphone")) lines.push(`TEL;TYPE=CELL:${v("cphone")}`);
        if (v("cemail")) lines.push(`EMAIL:${v("cemail")}`);
        if (v("site")) lines.push(`URL:${v("site")}`);
        lines.push("END:VCARD");
        return lines.join("\n");
      }
      case "email": {
        if (!v("to")) return "";
        const q = [];
        if (v("subject")) q.push("subject=" + encodeURIComponent(v("subject")));
        if (F.body.value.trim()) q.push("body=" + encodeURIComponent(F.body.value.trim()));
        return `mailto:${v("to")}${q.length ? "?" + q.join("&") : ""}`;
      }
      case "phone": return v("phone") ? `tel:${v("phone").replace(/[^\d+]/g, "")}` : "";
      case "sms": return v("phone") ? `SMSTO:${v("phone").replace(/[^\d+]/g, "")}:${F.body.value.trim()}` : "";
    }
    return "";
  }

  /* ---- contrast check (dark code on light background scans best) ---- */
  function lum(hex) {
    const c = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  /* ---- draw ---- */
  let qr = null;
  const QUIET = 4;
  function make(text) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    const q = qrcode(0, $("ecl").value);
    q.addData(text, "Byte");
    q.make();
    return q;
  }
  function draw() {
    const text = payload();
    $("payload").textContent = text || "(empty)";
    const cv = $("canvas");
    const ctx = cv.getContext("2d");
    const fg = $("fg").value, bg = $("bg").value;
    const warn = [];
    const L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < 4) warn.push("The colours are too close: some phones won't read this code.");
    else if (L1 > L2) warn.push("Light code on a dark background doesn't scan on every phone. Dark on light is safest.");
    try {
      qr = text ? make(text) : null;
    } catch (e) {
      qr = null;
      warn.push("That's too much for one QR code. Shorten the text.");
    }
    $("warn").hidden = !warn.length;
    $("warn").textContent = warn.join(" ");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (!qr) {
      ctx.fillStyle = fg; ctx.globalAlpha = 0.25;
      ctx.font = "600 28px Outfit, system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Fill in the fields", cv.width / 2, cv.height / 2);
      ctx.globalAlpha = 1;
      return;
    }
    const n = qr.getModuleCount();
    const size = cv.width / (n + QUIET * 2);
    ctx.fillStyle = fg;
    const round = $("style").value === "round";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!qr.isDark(r, c)) continue;
      const x = (c + QUIET) * size, y = (r + QUIET) * size;
      if (round && !isFinder(r, c, n)) { ctx.beginPath(); ctx.roundRect(x + size * 0.04, y + size * 0.04, size * 0.92, size * 0.92, size * 0.32); ctx.fill(); }
      else ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(size), Math.ceil(size));
    }
    persist();
  }
  // the three big corner squares stay square so phones find the code easily
  const isFinder = (r, c, n) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  function persist() {
    const f = {};
    KEEP.forEach((k) => { f[k] = F[k].value; });
    TV.save(KEY, { type, fg: $("fg").value, bg: $("bg").value, style: $("style").value, ecl: $("ecl").value, f });
  }

  function svgString() {
    const n = qr.getModuleCount();
    const dim = n + QUIET * 2;
    const round = $("style").value === "round";
    let d = "";
    let dots = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!qr.isDark(r, c)) continue;
      if (round && !isFinder(r, c, n)) dots += `<rect x="${c + QUIET + 0.04}" y="${r + QUIET + 0.04}" width="0.92" height="0.92" rx="0.32"/>`;
      else d += `M${c + QUIET} ${r + QUIET}h1v1h-1z`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${$("bg").value}"/><g fill="${$("fg").value}"><path d="${d}"/>${dots}</g></svg>`;
  }
  const fileBase = () => "qr-" + (type === "url" ? (payload().replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "-").slice(0, 30) || "code") : type);

  $("pngBtn").addEventListener("click", () => {
    if (!qr) return TV.toast("Fill in the fields first");
    // export at 1024 px for print
    const big = document.createElement("canvas");
    big.width = big.height = 1024;
    const old = $("canvas");
    const ctx = big.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(old, 0, 0, 1024, 1024);
    big.toBlob((b) => { TV.download(fileBase() + ".png", b); TV.log("tropqr", "Made a QR code", type); }, "image/png");
  });
  // on a phone, the share sheet is the easy way to Photos or a chat
  const canShare = (file) => !!(navigator.canShare && navigator.canShare({ files: [file] }));
  $("shareBtn").hidden = !canShare(new File([""], "a.png", { type: "image/png" }));
  $("shareBtn").addEventListener("click", () => {
    if (!qr) return TV.toast("Fill in the fields first");
    const big = document.createElement("canvas");
    big.width = big.height = 1024;
    const ctx = big.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage($("canvas"), 0, 0, 1024, 1024);
    big.toBlob(async (b) => {
      try { await navigator.share({ files: [new File([b], fileBase() + ".png", { type: "image/png" })] }); TV.log("tropqr", "Made a QR code", type); }
      catch (e) { if (e.name !== "AbortError") TV.toast("Couldn't share here. Use Download instead."); }
    }, "image/png");
  });
  $("svgBtn").addEventListener("click", () => {
    if (!qr) return TV.toast("Fill in the fields first");
    TV.download(fileBase() + ".svg", svgString(), "image/svg+xml");
  });
  $("copyBtn").addEventListener("click", () => {
    if (!qr) return TV.toast("Fill in the fields first");
    $("canvas").toBlob(async (b) => {
      try { await navigator.clipboard.write([new ClipboardItem({ "image/png": b })]); TV.toast("QR code copied"); }
      catch (e) { TV.toast("This browser can't copy images. Use Download instead."); }
    }, "image/png");
  });

  form.addEventListener("input", draw);
  form.addEventListener("change", draw);
  // text or links sent from another tool become a QR code straight away
  TV.receive("tropqr", (m) => {
    const t = String(m.url || m.text || (m.items || []).join("\n")).trim();
    if (!t) return false;
    const isUrl = /^https?:\/\/\S+$/i.test(t);
    form.elements[isUrl ? "url" : "text"].value = t.slice(0, isUrl ? 2000 : 1200);
    $("types").querySelector(`[data-type="${isUrl ? "url" : "text"}"]`).click();
  });
  ["fg", "bg", "style", "ecl"].forEach((id) => $(id).addEventListener("input", draw));
  showFields();
  draw();
})();

/* ---- scanning: the browser's own detector when it has one, otherwise jsQR (loaded only when needed) ---- */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let jsqr = null, stream = null, raf = 0;
  const loadJsQR = () => jsqr || (jsqr = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "vendor/jsQR.min.js"; s.onload = () => res(window.jsQR); s.onerror = rej; document.head.appendChild(s); }));
  const native = "BarcodeDetector" in window ? (async () => { try { const f = await BarcodeDetector.getSupportedFormats(); return f.includes("qr_code") ? new BarcodeDetector({ formats: ["qr_code"] }) : null; } catch (e) { return null; } })() : Promise.resolve(null);
  async function decode(source, w, h) {
    const det = await native;
    if (det) { try { const r = await det.detect(source); if (r.length) return r[0].rawValue; } catch (e) {} }
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true }); ctx.drawImage(source, 0, 0, w, h);
    const fn = await loadJsQR();
    const img = ctx.getImageData(0, 0, w, h);
    const r = fn(img.data, w, h, { inversionAttempts: "attemptBoth" });
    return r ? r.data : null;
  }
  function show(text) {
    if (!text) { $("scanOut").innerHTML = `<p class="tv-muted">No QR code found. Try a sharper, closer picture.</p>`; return; }
    let extra = "";
    const wifi = text.match(/^WIFI:(.*);;?$/i);
    if (wifi) {
      const f = {}; wifi[1].replace(/([TSPH]):((?:\\.|[^;])*)/g, (m, k, v) => (f[k] = v.replace(/\\(.)/g, "$1")));
      extra = `<div class="tv-kpis" style="margin-top:8px"><div class="tv-kpi"><span>Wi-Fi network</span><b>${esc(f.S || "")}</b></div><div class="tv-kpi"><span>Password</span><b>${esc(f.P || "(none)")}</b></div><div class="tv-kpi"><span>Security</span><b>${esc(f.T || "open")}</b></div></div>`;
    }
    const isUrl = /^https?:\/\//i.test(text);
    $("scanOut").innerHTML = `<div class="tv-stack" style="gap:8px"><div style="padding:12px 14px;border-radius:12px;background:var(--tv-raised);border:1px solid var(--tv-line);overflow-wrap:anywhere;font-family:var(--tv-mono)">${esc(text)}</div>${extra}<div class="tv-row">${isUrl ? `<a class="tv-btn tv-btn--primary" href="${esc(text)}" target="_blank" rel="noopener noreferrer">Open link ↗</a>` : ""}<button class="tv-btn" type="button" id="scanCopy">Copy</button></div>${isUrl ? `<p class="tv-small" style="margin:0">Check the address before you open it: QR codes can point anywhere.</p>` : ""}</div>`;
    $("scanCopy").addEventListener("click", () => navigator.clipboard?.writeText(text).then(() => window.TropVerse && TropVerse.toast("Copied")));
    if (window.TropVerse) TropVerse.log("tropqr", "Scanned a code", text.slice(0, 40));
  }
  function stop() { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; $("camVideo").hidden = true; $("camBtn").textContent = "📷 Use camera"; }
  $("camBtn").addEventListener("click", async () => {
    if (stream) return stop();
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); }
    catch (e) { $("scanOut").innerHTML = `<p class="tv-muted">The camera is blocked or not available. Allow it in your browser's site settings, or scan from an image.</p>`; return; }
    const v = $("camVideo"); v.srcObject = stream; v.hidden = false; await v.play();
    $("camBtn").textContent = "■ Stop camera"; $("scanOut").innerHTML = `<p class="tv-muted">Point the camera at a QR code…</p>`;
    let busy = false;
    const loop = async () => {
      if (!stream) return;
      if (!busy && v.videoWidth) {
        busy = true;
        const scale = Math.min(1, 640 / v.videoWidth);
        const text = await decode(v, Math.round(v.videoWidth * scale), Math.round(v.videoHeight * scale)).catch(() => null);
        busy = false;
        if (text) { stop(); show(text); if (navigator.vibrate) navigator.vibrate(60); return; }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  });
  $("scanFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    stop();
    const img = new Image(); img.src = URL.createObjectURL(f);
    await img.decode().catch(() => {});
    const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
    const text = await decode(img, Math.round(img.naturalWidth * scale), Math.round(img.naturalHeight * scale)).catch(() => null);
    URL.revokeObjectURL(img.src);
    show(text);
  });
  window.addEventListener("pagehide", stop);
})();
