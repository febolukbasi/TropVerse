/* TropDaily: what the games share. Dates and seeded picks, countries, the world map, the country box. */
window.TD = (() => {
  "use strict";
  const esc = window.TropVerse.esc, GEO = window.TD_GEO;
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return dayKey(d); };
  const dayNo = (s) => { const [y, m, d] = s.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 10, 1)) / 864e5); };

  /* ---- the same luck for everyone on the same day ---- */
  function rng(text) {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h ^= h >>> 13;
    return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const shuffle = (list, r) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // n items for a day; nothing comes back until the whole list has been used
  function deal(list, n, day, salt) {
    const per = Math.max(1, Math.floor(list.length / n)), no = dayNo(day), round = Math.floor(no / per), at = no - round * per;
    return shuffle(list, rng(salt + round)).slice(at * n, at * n + n);
  }

  /* ---- text ---- */
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/ß/g, "ss").replace(/&/g, " and ").replace(/['’.]/g, "").replace(/\bst\b/g, "saint").replace(/[^a-z0-9]+/g, " ").trim().replace(/^the /, "");
  function near(a, b) { // one typo: a letter wrong, missing, extra or two swapped
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  // find what someone typed in [[name, other name, …], …]; -1 when it's nothing on the list
  function match(text, list) {
    const t = norm(text); if (!t) return -1;
    const names = list.map((x) => x.map(norm)), exact = names.findIndex((x) => x.includes(t));
    if (exact >= 0 || t.length < 5) return exact;
    const hits = names.map((x, i) => (x.some((y) => y.length > 4 && !/\d/.test(y + t) && near(t, y)) ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  const num = (v) => (Math.abs(v) >= 1e4 || Number.isInteger(v) ? Math.round(v).toLocaleString("en-US") : String(+v.toFixed(v < 10 ? 2 : 1)));
  const year = (y) => (y < 0 ? -y + " BC" : String(y));

  /* ---- countries ---- */
  const C = GEO.countries, BY = {}; C.forEach((c) => (BY[c.c] = c));
  const spell = (c) => [c.n, ...(c.a ? c.a.split(",") : [])];
  const RAD = Math.PI / 180;
  function km(a, b) {
    const x = Math.sin(((b[0] - a[0]) * RAD) / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(((b[1] - a[1]) * RAD) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(x)));
  }
  const ARROWS = ["⬆️", "↗️", "➡️", "↘️", "⬇️", "↙️", "⬅️", "↖️"], WINDS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  function way(a, b) {
    const y = Math.sin((b[1] - a[1]) * RAD) * Math.cos(b[0] * RAD), x = Math.cos(a[0] * RAD) * Math.sin(b[0] * RAD) - Math.sin(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.cos((b[1] - a[1]) * RAD);
    const i = Math.round(((Math.atan2(y, x) / RAD + 360) % 360) / 45) % 8; return { arrow: ARROWS[i], name: WINDS[i] };
  }
  // stored as steps between points, in hundredths of a degree
  const unpack = (a) => { const out = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; out.push([x / 100, y / 100]); } return out; };

  /* ---- a box that suggests countries while you type ---- */
  let ids = 0;
  function countryBox(host, used, pick) {
    const id = "combo" + ++ids;
    host.innerHTML = `<div class="combo"><input class="tv-input" type="text" role="combobox" aria-expanded="false" aria-controls="${id}" aria-label="Type a country" placeholder="Type a country…" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="go"><ul id="${id}" role="listbox" hidden></ul></div>`;
    const inp = host.querySelector("input"), ul = host.querySelector("ul"); let hits = [], at = 0;
    const draw = () => {
      ul.hidden = !hits.length; inp.setAttribute("aria-expanded", String(!!hits.length));
      ul.innerHTML = hits.map((c, i) => `<li role="option" id="${id}-${i}" aria-selected="${i === at}" data-c="${c.c}">${esc(c.n)}</li>`).join("");
      if (hits.length) inp.setAttribute("aria-activedescendant", `${id}-${at}`); else inp.removeAttribute("aria-activedescendant");
    };
    const find = () => {
      const t = norm(inp.value); at = 0; hits = [];
      if (t) hits = C.map((c) => { const names = spell(c).map(norm); return [c, names.some((n) => n === t) ? 0 : names[0].startsWith(t) ? 1 : names.some((n) => n.startsWith(t)) ? 2 : names.some((n) => n.includes(" " + t)) ? 3 : t.length > 2 && names[0].includes(t) ? 4 : 9]; })
        .filter((x) => x[1] < 9 && !used().includes(x[0].c)).sort((a, b) => a[1] - b[1] || a[0].n.localeCompare(b[0].n)).slice(0, 6).map((x) => x[0]);
      draw();
    };
    const take = (c) => { inp.value = ""; hits = []; draw(); pick(c); };
    inp.addEventListener("input", find);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!hits.length) return; e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; draw(); }
      else if (e.key === "Escape") { hits = []; draw(); }
      else if (e.key === "Enter") {
        e.preventDefault(); if (hits.length) return take(hits[at].c);
        if (!inp.value.trim()) return;
        const i = match(inp.value, C.map(spell));
        if (i < 0) window.TropVerse.toast("No country with that name"); else if (used().includes(C[i].c)) window.TropVerse.toast("You already tried that one"); else take(C[i].c);
      }
    });
    ul.addEventListener("pointerdown", (e) => e.preventDefault()); // keep the keyboard open
    ul.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) take(li.dataset.c); });
    return inp;
  }

  /* ---- the world, on a canvas: drag, pinch, wheel or buttons ---- */
  const MY = (lat) => (1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * RAD))) / RAD, UNY = (y) => ((Math.atan(Math.exp(0.8 * y * RAD)) - Math.PI / 4) * 2.5) / RAD;
  const TOP = MY(84), LOW = MY(-58), WW = 360, WH = TOP - LOW;
  let PATHS = null;
  function paths() {
    if (PATHS) return PATHS;
    const make = (rings) => { const p = new Path2D(); rings.forEach((r) => {
      const pts = unpack(r), xs = pts.map((q) => q[0]), over = Math.max(...xs) > 180 ? -360 : Math.min(...xs) < -180 ? 360 : 0;
      (over ? [0, over] : [0]).forEach((s) => { pts.forEach(([x, y], i) => p[i ? "lineTo" : "moveTo"](x + s + 180, TOP - MY(y))); p.closePath(); }); // land across the date line shows on both edges
    }); return p; };
    PATHS = { rest: make(GEO.other), c: {} }; C.forEach((c) => { if ((GEO.shapes[c.c] || []).length) PATHS.c[c.c] = make(GEO.shapes[c.c]); });
    return PATHS;
  }
  // opt: fill(code) -> colour or "", marks() -> [{ la, lo, color, r, to: [la, lo] }], tap(la, lo), label
  function worldMap(host, opt) {
    host.className = "map";
    host.innerHTML = `<canvas tabindex="0" role="img" aria-label="${esc(opt.label)}"></canvas><div class="z"><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button></div>`;
    const cv = host.querySelector("canvas"), ctx = cv.getContext("2d"), P = paths(); let W = 0, H = 0, z = 1, ox = 0, oy = 0, queued = 0, dead = false;
    const base = () => W / WW, S = () => base() * z;
    const clamp = () => {
      const w = WW * S(), h = WH * S(); ox = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, ox)); oy = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, oy));
      cv.style.touchAction = z > 1.01 ? "none" : "pan-y"; // the page still scrolls while the whole world is in view
    };
    const at = (la, lo) => [ox + (lo + 180) * S(), oy + (TOP - MY(la)) * S()];
    const back = (x, y) => { let lo = (x - ox) / S() - 180; const la = UNY(TOP - (y - oy) / S()); return [Math.max(-85, Math.min(85, la)), Math.max(-180, Math.min(180, lo))]; };
    function draw() {
      queued = 0; if (dead || !cv.isConnected) return;
      const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim(), dpr = Math.min(3, window.devicePixelRatio || 1);
      const dark = document.documentElement.getAttribute("data-theme") !== "light", land = dark ? "#465862" : "#b4c4be", line = dark ? "#1b2329" : "#ffffff";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.translate(ox, oy); ctx.scale(S(), S()); ctx.beginPath(); ctx.rect(0, 0, WW, WH); ctx.clip(); ctx.lineWidth = 0.7 / S(); ctx.lineJoin = "round"; ctx.strokeStyle = line; ctx.fillStyle = land;
      ctx.fill(P.rest); const own = [];
      C.forEach((c) => { const f = opt.fill && opt.fill(c.c); if (f) own.push([c, f]); if (P.c[c.c]) { ctx.fillStyle = f || land; ctx.fill(P.c[c.c]); ctx.stroke(P.c[c.c]); } });
      ctx.restore();
      own.forEach(([c, f]) => { if (c.s * S() * S() > 90000) return; const [x, y] = at(...c.ll); ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = f; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = v("--tv-text"); ctx.stroke(); }); // tiny countries get a dot
      (opt.marks ? opt.marks() : []).forEach((m) => {
        const [x, y] = at(m.la, m.lo);
        if (m.to) { const [a, b] = at(...m.to); ctx.beginPath(); ctx.setLineDash([5, 5]); ctx.moveTo(x, y); ctx.lineTo(a, b); ctx.lineWidth = 2; ctx.strokeStyle = v("--tv-text"); ctx.stroke(); ctx.setLineDash([]); }
        ctx.beginPath(); ctx.arc(x, y, m.r || 7, 0, 7); ctx.fillStyle = m.color; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = dark ? "#fff" : "#14201c"; ctx.stroke();
      });
    }
    const redraw = () => { if (!queued) queued = requestAnimationFrame(draw); };
    function size() { const w = host.clientWidth; if (!w) return; const keep = W ? back(W / 2, H / 2) : null, dpr = Math.min(3, window.devicePixelRatio || 1); W = w; H = Math.max(230, Math.round(Math.min(w * 0.6, window.innerHeight * 0.5))); cv.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr; if (keep) center(keep[0], keep[1]); clamp(); redraw(); }
    function center(la, lo) { ox = W / 2 - (lo + 180) * S(); oy = H / 2 - (TOP - MY(la)) * S(); }
    function zoom(k, x = W / 2, y = H / 2) { const nz = Math.max(1, Math.min(24, z * k)), f = nz / z; ox = x - (x - ox) * f; oy = y - (y - oy) * f; z = nz; clamp(); redraw(); }
    function fit(pts, min = 24) { // show these places together
      const xs = pts.map((p) => p[1] + 180), ys = pts.map((p) => TOP - MY(p[0])), w = Math.max(min, Math.max(...xs) - Math.min(...xs)), h = Math.max(min * 0.6, Math.max(...ys) - Math.min(...ys));
      z = Math.max(1, Math.min(12, (0.7 * W) / (w * base()), (0.7 * H) / (h * base()))); ox = W / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * S(); oy = H / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * S(); clamp(); redraw();
    }
    const on = new Map(); let moved = 0, pinch = 0;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => { if (!on.size) { moved = 0; pinch = 0; } on.set(e.pointerId, pos(e)); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", (e) => {
      if (!on.has(e.pointerId)) return; const p = pos(e), o = on.get(e.pointerId);
      if (on.size === 1) { const dx = p[0] - o[0], dy = p[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { ox += dx; oy += dy; clamp(); redraw(); } on.set(e.pointerId, p); return; }
      const [a, b] = [...on.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; on.set(e.pointerId, p);
      const [c, d] = [...on.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]), m1 = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]; moved = 99; pinch = 1; ox += m1[0] - m0[0]; oy += m1[1] - m0[1]; if (d0 > 5) zoom(d1 / d0, m1[0], m1[1]);
    });
    cv.addEventListener("pointerup", (e) => { const had = on.delete(e.pointerId); if (had && !on.size && moved <= 6 && !pinch && opt.tap) opt.tap(...back(...pos(e))); });
    cv.addEventListener("pointercancel", (e) => on.delete(e.pointerId));
    cv.addEventListener("wheel", (e) => { if (z <= 1 && e.deltaY > 0) return; e.preventDefault(); zoom(Math.exp(-e.deltaY / 300), ...pos(e)); }, { passive: false });
    cv.addEventListener("keydown", (e) => {
      if (e.key === "+" || e.key === "=") return zoom(1.6); if (e.key === "-") return zoom(1 / 1.6);
      const d = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!d) return; e.preventDefault();
      if (opt.nudge) opt.nudge((d[1] * 6) / z, (d[0] * 6) / z); else { ox -= d[0] * 40; oy += d[1] * 40; clamp(); redraw(); }
    });
    const [inB, outB] = host.querySelectorAll(".z button"); inB.addEventListener("click", () => zoom(1.8)); outB.addEventListener("click", () => zoom(1 / 1.8));
    const ro = new ResizeObserver(size); ro.observe(host); window.addEventListener("tropverse:theme", redraw); size();
    return { redraw, fit, zoom, center: () => back(W / 2, H / 2), at, stop: () => { dead = true; ro.disconnect(); window.removeEventListener("tropverse:theme", redraw); } };
  }

  return { esc, dayKey, parseDay, addDays, dayNo, rng, int, shuffle, deal, norm, match, num, year, C, BY, spell, km, way, unpack, countryBox, worldMap };
})();
