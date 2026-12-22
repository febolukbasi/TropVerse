/* TropCSS — Gradients, shadows and corners. Data stays in this browser (localStorage "tropcss.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropcss.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const DEF = {
    grad: { type: "linear", angle: 135, shape: "circle", px: 50, py: 50, stops: [["#7aa7ff", 0], ["#d0a8ff", 50], ["#ff9eb8", 100]] },
    shadow: { bg: "#ffffff", r: 16, layers: [{ x: 0, y: 4, b: 6, s: -1, c: "#000000", a: 10, i: false }, { x: 0, y: 12, b: 24, s: -4, c: "#000000", a: 18, i: false }] },
    radius: { tl: 30, tr: 70, br: 30, bl: 70, blob: true, tl2: 30, tr2: 30, br2: 70, bl2: 70, c1: "#7aa7ff", c2: "#d0a8ff" },
    glass: { blur: 14, alpha: 18, border: 30, r: 20, sat: 160, tint: "#ffffff" },
    tshadow: { style: "soft", x: 2, y: 3, b: 6, c: "#000000", a: 35, fg: "#ffffff", bg: "#5b6cff", size: 64, text: "Hello there" },
    clamp: { minS: 24, maxS: 56, minW: 375, maxW: 1280, root: 16, text: "Fluid headline" },
  };
  let state = TV.load(KEY, null) || {};
  state = { tab: "grad", ...state };
  Object.keys(DEF).forEach((k) => (state[k] = state[k] ? { ...structuredClone(DEF[k]), ...state[k] } : structuredClone(DEF[k])));
  const save = () => TV.save(KEY, state);
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${+(a / 100).toFixed(2)})`; };
  const rng = (key, label, min, max, val, unit = "", step = 1) => `<label class="rng"><span>${label}</span><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${val}"><output>${val}${unit}</output></label>`;
  const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const rndColor = () => "#" + Array.from({ length: 3 }, () => rnd(40, 255).toString(16).padStart(2, "0")).join("");
  /* ---------- builders: each returns { css, stageHTML, ctlHTML } ---------- */
  function gradCSS(g) {
    const stops = [...g.stops].sort((a, b) => a[1] - b[1]).map(([c, p]) => `${c} ${p}%`).join(", ");
    if (g.type === "linear") return `linear-gradient(${g.angle}deg, ${stops})`;
    if (g.type === "radial") return `radial-gradient(${g.shape} at ${g.px}% ${g.py}%, ${stops})`;
    return `conic-gradient(from ${g.angle}deg at ${g.px}% ${g.py}%, ${stops})`;
  }
  const B = {
    grad() {
      const g = state.grad, css = gradCSS(g);
      return {
        css: `background: ${g.stops[0][0]};\nbackground: ${css};`,
        stage: `<div style="position:absolute;inset:0;background:${css}"></div>`,
        ctl: `<div class="tv-segmented" data-seg="type">${["linear", "radial", "conic"].map((t) => `<button type="button" data-val="${t}" aria-pressed="${g.type === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div>
          ${g.type !== "radial" ? rng("angle", "Angle", 0, 360, g.angle, "°") : `<div class="tv-segmented" data-seg="shape"><button type="button" data-val="circle" aria-pressed="${g.shape === "circle"}">Circle</button><button type="button" data-val="ellipse" aria-pressed="${g.shape === "ellipse"}">Ellipse</button></div>`}
          ${g.type !== "linear" ? rng("px", "Centre X", 0, 100, g.px, "%") + rng("py", "Centre Y", 0, 100, g.py, "%") : ""}
          <div class="bar" style="background:linear-gradient(90deg, ${[...g.stops].sort((a, b) => a[1] - b[1]).map(([c, p]) => `${c} ${p}%`).join(", ")})"></div>
          <div class="stops">${g.stops.map(([c, p], i) => `<div class="stop"><input type="color" data-sc="${i}" value="${c}" aria-label="Colour ${i + 1}"><input type="range" data-sp="${i}" min="0" max="100" value="${p}" aria-label="Position ${i + 1}" style="accent-color:var(--tv-accent)"><output style="font:13px var(--tv-mono)">${p}%</output><button class="tv-icon-btn" type="button" data-sdel="${i}" ${g.stops.length <= 2 ? "disabled" : ""} aria-label="Remove colour">✕</button></div>`).join("")}</div>
          <button class="tv-btn" type="button" data-act="addstop" ${g.stops.length >= 8 ? "disabled" : ""}>＋ Colour</button>
          <div class="presets">${[["#ff9a9e", "#fecfef"], ["#a18cd1", "#fbc2eb"], ["#84fab0", "#8fd3f4"], ["#f6d365", "#fda085"], ["#30cfd0", "#330867"], ["#43e97b", "#38f9d7"], ["#fa709a", "#fee140"], ["#0f2027", "#2c5364"], ["#ee0979", "#ff6a00"], ["#4facfe", "#00f2fe"]].map((p) => `<button type="button" data-preset="${p.join(",")}" style="background:linear-gradient(135deg,${p[0]},${p[1]})" aria-label="Preset"></button>`).join("")}</div>`,
      };
    },
    shadow() {
      const s = state.shadow;
      const css = s.layers.map((l) => `${l.i ? "inset " : ""}${l.x}px ${l.y}px ${l.b}px ${l.s}px ${hexA(l.c, l.a)}`).join(",\n    ");
      return {
        css: `border-radius: ${s.r}px;\nbox-shadow: ${css || "none"};`,
        stage: `<div class="box" style="background:${s.bg};border-radius:${s.r}px;box-shadow:${css.replace(/\n\s*/g, " ") || "none"}"></div>`,
        stageBg: s.bg === "#ffffff" ? "#eef1f6" : null,
        ctl: `<div class="tv-row"><label class="tv-row" style="gap:6px">Box <input type="color" data-k="bg" value="${s.bg}"></label></div>${rng("r", "Radius", 0, 80, s.r, "px")}
          ${s.layers.map((l, i) => `<div class="layer"><header>Layer ${i + 1}<span class="tv-row" style="gap:6px"><label class="tv-check"><input type="checkbox" data-l="${i}" data-lk="i" ${l.i ? "checked" : ""}> Inset</label><input type="color" data-l="${i}" data-lk="c" value="${l.c}" aria-label="Shadow colour"><button class="tv-icon-btn" type="button" data-ldel="${i}" aria-label="Remove layer">✕</button></span></header>
            ${[["x", "X", -50, 50], ["y", "Y", -50, 80], ["b", "Blur", 0, 120], ["s", "Spread", -40, 40], ["a", "Opacity", 0, 100]].map(([k, n, mn, mx]) => `<label class="rng"><span>${n}</span><input type="range" data-l="${i}" data-lk="${k}" min="${mn}" max="${mx}" value="${l[k]}"><output>${l[k]}${k === "a" ? "%" : "px"}</output></label>`).join("")}</div>`).join("")}
          <div class="tv-row"><button class="tv-btn" type="button" data-act="addlayer" ${s.layers.length >= 5 ? "disabled" : ""}>＋ Layer</button><button class="tv-btn" type="button" data-act="soft">Soft preset</button><button class="tv-btn" type="button" data-act="neu">Neumorphism</button><button class="tv-btn" type="button" data-act="glow">Glow</button></div>`,
      };
    },
    radius() {
      const r = state.radius;
      const val = r.blob ? `${r.tl}% ${100 - r.tl}% ${r.br}% ${100 - r.br}% / ${r.tl2}% ${r.tr2}% ${100 - r.tr2}% ${100 - r.tl2}%` : `${r.tl}px ${r.tr}px ${r.br}px ${r.bl}px`;
      return {
        css: `border-radius: ${val};`,
        stage: `<div class="box" style="border-radius:${val};background:linear-gradient(135deg,${r.c1},${r.c2});aspect-ratio:1"></div>`,
        ctl: `<div class="tv-segmented" data-seg="blob"><button type="button" data-val="0" aria-pressed="${!r.blob}">Corners (px)</button><button type="button" data-val="1" aria-pressed="${r.blob}">Blob (8 values)</button></div>
          ${r.blob ? rng("tl", "Top", 0, 100, r.tl, "%") + rng("br", "Bottom", 0, 100, r.br, "%") + rng("tl2", "Left", 0, 100, r.tl2, "%") + rng("tr2", "Right", 0, 100, r.tr2, "%") : rng("tl", "Top left", 0, 150, r.tl, "px") + rng("tr", "Top right", 0, 150, r.tr, "px") + rng("br", "Bottom right", 0, 150, r.br, "px") + rng("bl", "Bottom left", 0, 150, r.bl, "px")}
          <div class="tv-row"><label class="tv-row" style="gap:6px">Colours <input type="color" data-k="c1" value="${r.c1}"><input type="color" data-k="c2" value="${r.c2}"></label>${r.blob ? `<button class="tv-btn" type="button" data-act="blobrnd">🎲 New blob</button>` : ""}</div>`,
      };
    },
    glass() {
      const g = state.glass;
      const css = `background: ${hexA(g.tint, g.alpha)};\nbackdrop-filter: blur(${g.blur}px) saturate(${g.sat}%);\n-webkit-backdrop-filter: blur(${g.blur}px) saturate(${g.sat}%);\nborder: 1px solid ${hexA(g.tint, g.border)};\nborder-radius: ${g.r}px;`;
      return {
        css,
        stage: `<div class="glassbg"></div><div class="glass" style="${css.replace(/\n/g, "")}">Frosted glass<br><span style="font-weight:400;opacity:.85;font-size:14px">Things behind me are blurred.</span></div>`,
        ctl: rng("blur", "Blur", 0, 40, g.blur, "px") + rng("alpha", "Fill", 0, 80, g.alpha, "%") + rng("border", "Border", 0, 100, g.border, "%") + rng("sat", "Saturation", 100, 250, g.sat, "%") + rng("r", "Radius", 0, 48, g.r, "px") + `<label class="tv-row" style="gap:6px">Tint <input type="color" data-k="tint" value="${g.tint}"></label><p class="tv-small" style="margin:0">Works in all modern browsers. Put the glass on top of something colourful.</p>`,
      };
    },
    tshadow() {
      const t = state.tshadow; if (t.style === "neon" && t.c === "#000000") t.c = "#29e7ff"; const col = hexA(t.c, t.a);
      const sh = t.style === "neon" ? `0 0 ${Math.max(2, t.b / 2)}px ${t.c}, 0 0 ${t.b * 2}px ${t.c}, 0 0 ${t.b * 4}px ${col}`
        : t.style === "retro" ? Array.from({ length: Math.max(1, Math.round(t.b / 2) + 2) }, (_, i) => `${(i + 1) * Math.sign(t.x || 1)}px ${(i + 1) * Math.sign(t.y || 1)}px 0 ${t.c}`).join(", ")
        : t.style === "outline" ? [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [2, 0], [0, -2], [-2, 0]].map(([x, y]) => `${x * Math.max(1, Math.round(t.b / 4))}px ${y * Math.max(1, Math.round(t.b / 4))}px 0 ${t.c}`).join(", ")
        : `${t.x}px ${t.y}px ${t.b}px ${col}`;
      return {
        css: `color: ${t.fg};\ntext-shadow: ${sh};`,
        stageBg: t.bg,
        stage: `<div class="fluid" style="font-size:${t.size}px;color:${t.fg};text-shadow:${sh}">${esc(t.text)}</div>`,
        ctl: `<div class="tv-segmented" data-seg="style">${[["soft", "Soft"], ["neon", "Neon"], ["retro", "Retro 3D"], ["outline", "Outline"]].map(([v, n]) => `<button type="button" data-val="${v}" aria-pressed="${t.style === v}">${n}</button>`).join("")}</div>
          <label class="tv-field"><span class="tv-label">Text</span><input class="tv-input" data-k="text" value="${esc(t.text)}"></label>` +
          (t.style === "soft" ? rng("x", "X offset", -20, 20, t.x, "px") + rng("y", "Y offset", -20, 20, t.y, "px") : t.style === "retro" ? rng("x", "Direction X", -1, 1, t.x) + rng("y", "Direction Y", -1, 1, t.y) : "") +
          rng("b", t.style === "soft" ? "Blur" : t.style === "neon" ? "Glow" : "Depth", 0, 40, t.b, "px") + (t.style === "soft" || t.style === "neon" ? rng("a", "Strength", 0, 100, t.a, "%") : "") + rng("size", "Font size", 16, 140, t.size, "px") +
          `<div class="tv-row" style="gap:12px;flex-wrap:wrap"><label class="tv-field"><span class="tv-label">Shadow</span><input type="color" data-k="c" value="${t.c}"></label><label class="tv-field"><span class="tv-label">Text</span><input type="color" data-k="fg" value="${t.fg}"></label><label class="tv-field"><span class="tv-label">Background</span><input type="color" data-k="bg" value="${t.bg}"></label></div>`,
      };
    },
    clamp() {
      const c = state.clamp;
      const slope = (c.maxS - c.minS) / (c.maxW - c.minW), inter = c.minS - slope * c.minW;
      const rem = (px) => +(px / c.root).toFixed(4);
      const val = `clamp(${rem(c.minS)}rem, ${rem(inter)}rem + ${+(slope * 100).toFixed(4)}vw, ${rem(c.maxS)}rem)`;
      const cur = Math.max(c.minS, Math.min(c.maxS, inter + slope * window.innerWidth));
      return {
        css: `font-size: ${val};\n/* ${c.minS}px at ${c.minW}px wide → ${c.maxS}px at ${c.maxW}px wide */`,
        stage: `<div class="fluid" style="font-size:${val}">${esc(c.text)}</div><div class="tv-small" style="position:absolute;bottom:10px;left:0;right:0;text-align:center">At your window width (${window.innerWidth}px) this is ${cur.toFixed(1)}px. Resize the window to see it change.</div>`,
        ctl: `<label class="tv-field"><span class="tv-label">Preview text</span><input class="tv-input" data-k="text" value="${esc(c.text)}"></label>` + rng("minS", "Min size", 8, 120, c.minS, "px") + rng("maxS", "Max size", 8, 200, c.maxS, "px") + rng("minW", "Min screen", 240, 1000, c.minW, "px", 5) + rng("maxW", "Max screen", 600, 2560, c.maxW, "px", 10) + rng("root", "Root font", 10, 24, c.root, "px"),
      };
    },
  };
  let lastCSS = "";
  function render(ctls = true) {
    const t = state.tab, r = B[t]();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    $("stage").className = "stage" + (t === "grad" || t === "radius" ? " checker" : "");
    $("stage").style.background = r.stageBg || "";
    $("stage").innerHTML = r.stage;
    $("code").textContent = lastCSS = r.css;
    if (ctls) $("ctls").innerHTML = r.ctl;
    else $("ctls").querySelectorAll(".rng").forEach((l) => { const i = l.querySelector("input"); l.querySelector("output").textContent = i.value + (l.querySelector("output").textContent.replace(/^-?[\d.]+/, "")); });
    if (t === "grad") { const g = state.grad; const bar = $("ctls").querySelector(".bar"); if (bar) bar.style.background = `linear-gradient(90deg, ${[...g.stops].sort((a, b) => a[1] - b[1]).map(([c, p]) => `${c} ${p}%`).join(", ")})`; $("ctls").querySelectorAll("[data-sp]").forEach((x) => (x.nextElementSibling.textContent = x.value + "%")); }
  }
  $("ctls").addEventListener("input", (e) => {
    const el = e.target, t = state.tab, o = state[t];
    const v = el.type === "range" ? +el.value : el.type === "checkbox" ? el.checked : el.value;
    if (el.dataset.k) o[el.dataset.k] = v;
    else if (el.dataset.sc != null) o.stops[+el.dataset.sc][0] = v;
    else if (el.dataset.sp != null) o.stops[+el.dataset.sp][1] = v;
    else if (el.dataset.l != null) o.layers[+el.dataset.l][el.dataset.lk] = v;
    else return;
    save(); render(el.type === "checkbox");
  });
  $("ctls").addEventListener("click", (e) => {
    const t = state.tab, o = state[t];
    const seg = e.target.closest("[data-val]");
    if (seg) { const key = seg.parentElement.dataset.seg; o[key] = key === "blob" ? seg.dataset.val === "1" : seg.dataset.val; save(); render(); return; }
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.sdel != null) o.stops.splice(+b.dataset.sdel, 1);
    else if (b.dataset.ldel != null) o.layers.splice(+b.dataset.ldel, 1);
    else if (b.dataset.preset) { const [a, c] = b.dataset.preset.split(","); o.stops = [[a, 0], [c, 100]]; }
    else if (b.dataset.act === "addstop") { const s = [...o.stops].sort((x, y) => x[1] - y[1]); let gap = 0, at = 50; for (let i = 1; i < s.length; i++) if (s[i][1] - s[i - 1][1] > gap) { gap = s[i][1] - s[i - 1][1]; at = Math.round((s[i][1] + s[i - 1][1]) / 2); } o.stops.push([rndColor(), at]); }
    else if (b.dataset.act === "addlayer") o.layers.push({ x: 0, y: 8, b: 16, s: 0, c: "#000000", a: 15, i: false });
    else if (b.dataset.act === "soft") { o.layers = structuredClone(DEF.shadow.layers); o.bg = "#ffffff"; }
    else if (b.dataset.act === "neu") { o.bg = "#e0e5ec"; o.r = 24; o.layers = [{ x: 9, y: 9, b: 16, s: 0, c: "#a3b1c6", a: 60, i: false }, { x: -9, y: -9, b: 16, s: 0, c: "#ffffff", a: 50, i: false }]; }
    else if (b.dataset.act === "glow") { o.bg = "#1b1f2a"; o.r = 18; o.layers = [{ x: 0, y: 0, b: 30, s: 2, c: "#7aa7ff", a: 70, i: false }, { x: 0, y: 0, b: 8, s: 0, c: "#7aa7ff", a: 90, i: false }]; }
    else if (b.dataset.act === "blobrnd") Object.assign(o, { tl: rnd(20, 80), br: rnd(20, 80), tl2: rnd(20, 80), tr2: rnd(20, 80) });
    else return;
    save(); render();
  });
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.tab = b.dataset.v; save(); render(); } });
  $("copy").addEventListener("click", () => navigator.clipboard?.writeText(lastCSS).then(() => { TV.toast("CSS copied"); TV.log("tropcss", "Copied CSS", state.tab); }, () => TV.toast("Couldn't copy")));
  $("resetT").addEventListener("click", () => { state[state.tab] = structuredClone(DEF[state.tab]); save(); render(); });
  $("random").addEventListener("click", () => {
    const t = state.tab, o = state[t];
    if (t === "grad") { const n = rnd(2, 3); o.angle = rnd(0, 359); o.stops = Array.from({ length: n }, (_, i) => [rndColor(), Math.round((i / (n - 1)) * 100)]); }
    else if (t === "shadow") { o.layers = Array.from({ length: rnd(1, 3) }, () => ({ x: rnd(-10, 10), y: rnd(0, 30), b: rnd(4, 60), s: rnd(-8, 4), c: "#000000", a: rnd(8, 30), i: false })); }
    else if (t === "radius") { Object.assign(o, { blob: true, tl: rnd(20, 80), br: rnd(20, 80), tl2: rnd(20, 80), tr2: rnd(20, 80), c1: rndColor(), c2: rndColor() }); }
    else if (t === "glass") { Object.assign(o, { blur: rnd(6, 24), alpha: rnd(8, 35), border: rnd(15, 50) }); }
    else if (t === "tshadow") { Object.assign(o, { style: ["soft", "neon", "retro", "outline"][rnd(0, 3)], c: rndColor(), fg: rndColor(), bg: rndColor(), b: rnd(2, 16), x: rnd(-6, 6), y: rnd(-6, 6) }); }
    else { o.minS = rnd(16, 32); o.maxS = rnd(40, 96); }
    save(); render();
  });
  window.addEventListener("resize", () => { if (state.tab === "clamp") render(false); });
  window.TropCSS = { gradCSS, B };
  render();
})();
