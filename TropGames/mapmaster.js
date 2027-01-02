/* TropGames: Map Master. Name every country, capital and flag on one big map: tap it, type it, or name them all.
   Data and map shapes: mapmaster-data.js (built by dev/tropgames/mapmaster.cjs), loaded when the game opens. */
(() => {
  "use strict";
  const TG = window.TG, { esc, state, save, shuffle, sound, mmss } = TG;
  const KINDS = { country: ["Countries", "Tap the country"], capital: ["Capital cities", "Tap the country with this capital"], flag: ["National flags", "Tap the country with this flag"] };
  const MODES = { tap: "Tap the map", type: "Type it", all: "Name them all" };
  const AREAS = { world: ["World", null], af: ["Africa", [-20, 38, 52, -36]], as: ["Asia", [26, 56, 146, -11]], eu: ["Europe", [-25, 71, 45, 34]], na: ["North America", [-135, 62, -55, 7]], sa: ["South America", [-85, 14, -34, -56]], oc: ["Oceania", [112, 12, 192, -47]] };
  const LENGTHS = [["10", "10"], ["25", "25"], ["0", "All"]];
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));

  /* ---- spelling: accents, "the", "St." and small typos don't matter, but another real name never counts ---- */
  const plain = (s) => String(s).toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu, "").replace(/&/g, " and ").replace(/\bsaint\b|\bsankt\b|\bsint\b|\bst\b\.?/g, "st").replace(/\b(and|und|y|en|ve|и)\b/g, " ");
  const tight = (s) => s.replace(/[^\p{L}\p{N}]+/gu, "");
  const keys = (s) => { const p = plain(s).trim(); return [...new Set([tight(p), tight(p.replace(/^(the|die|der|das|la|el|de|het)\s+/, ""))])].filter(Boolean); };
  function dist(a, b) {
    let two = null, one = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (two && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
      }
      two = one; one = row;
    }
    return one[b.length];
  }
  const slack = (k) => (/\p{Script=Han}/u.test(k) ? (k.length >= 5 ? 1 : 0) : k.length < 5 ? 0 : k.length < 8 ? 1 : k.length < 13 ? 2 : 3);
  /* which entries of the list could be meant; an exact name wins over every near one */
  function find(text, list) {
    const typed = keys(text); if (!typed.length) return [];
    const exact = list.filter((e) => e.keys.some((k) => typed.includes(k)));
    if (exact.length) return exact;
    let best = 99, got = [];
    for (const e of list) for (const k of e.keys) for (const t of typed) {
      if (Math.abs(k.length - t.length) > slack(k)) continue;
      const d = dist(t, k); if (d > slack(k)) continue;
      if (d < best) { best = d; got = [e]; } else if (d === best && !got.includes(e)) got.push(e);
    }
    return got.length === 1 ? got : [];
  }

  TG.spell = { find, keys }; /* the Map Quiz accepts the same spellings */

  let D = null, L = 0, byCode = {};
  const load = async () => {
    await TG.need("mapmaster-data.js"); await TG.need("flags.js"); D = window.TG_MAP;
    L = Math.max(0, D.langs.indexOf(window.TropLang || "en"));
    D.countries.forEach((c) => (byCode[c.c] = c));
  };
  const name = (c) => c.n[L][0];
  const capName = (cap) => cap.n[L][0];
  const flag = (c, cls = "") => `<img class="${cls}" alt="Flag" src="data:image/svg+xml,${encodeURIComponent(window.TG_FLAGS[c.c])}">`;
  const namesOf = (c) => [...new Set([...c.n[L], ...c.n[0]])];
  const capsOf = (cap) => [...new Set([...cap.n[L], ...cap.n[0]])];
  const countryList = () => D.countries.map((c) => ({ id: c.c, c, keys: namesOf(c).flatMap(keys) }));
  const capitalList = () => D.countries.flatMap((c) => c.cap.map((cap, i) => ({ id: c.c + ":" + i, c, cap, keys: capsOf(cap).flatMap(keys) })));
  /* a question is a country, or one of its capitals */
  const items = (kind, area) => (kind === "capital" ? capitalList() : countryList()).filter((e) => area === "world" || e.c.a === area);

  /* ---- the map: drag to move, pinch or scroll to zoom ---- */
  function worldMap(box, tap) {
    const W = D.w, H = D.h, shift = (c) => (c.a === "oc" && c.p[0] < W / 4 ? W : 0), at = (c) => [c.p[0] + shift(c), c.p[1]];
    box.innerHTML = `<svg class="mm-svg" role="img" aria-label="World map"><path class="mm-other" d="${D.other}"/>${D.countries.map((c) => (c.d ? `<path class="mm-land" data-c="${c.c}" d="${c.d}"${shift(c) ? ` transform="translate(${W} 0)"` : ""}/>` : "")).join("")}${D.countries.filter((c) => c.dot).map((c) => `<circle class="mm-dot" data-c="${c.c}" cx="${at(c)[0]}" cy="${at(c)[1]}"/>`).join("")}<circle class="mm-ring" hidden/></svg><div class="mm-zoom"><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Show all">⤢</button></div>`;
    const svg = box.querySelector("svg"), ring = svg.querySelector(".mm-ring"), dots = [...svg.querySelectorAll(".mm-dot")];
    const v = { x: W / 2, y: H / 2, k: 2 }; let area = "world", ringOn = null; /* k: map units per screen pixel */
    const size = () => [box.clientWidth || 360, box.clientHeight || 360];
    function draw() {
      const [w, h] = size(); v.k = Math.max(0.02, Math.min(v.k, (W * 1.1) / w)); v.x = Math.max(0, Math.min(W * 1.08, v.x)); v.y = Math.max(0, Math.min(H, v.y));
      svg.setAttribute("viewBox", `${v.x - (w * v.k) / 2} ${v.y - (h * v.k) / 2} ${w * v.k} ${h * v.k}`);
      const r = Math.max(2.5, Math.min(5.5, 4 / Math.sqrt(v.k))) * v.k; dots.forEach((d) => d.setAttribute("r", r));
      if (ringOn) ring.setAttribute("r", 14 * v.k);
    }
    const lonlat = (lon, lat) => { const r = Math.max(-58, Math.min(84, lat)) * Math.PI / 180, m = (l) => (W / (2 * Math.PI)) * 1.25 * Math.asinh(Math.tan(0.8 * l)); return [((lon + 180) / 360) * W, m(84 * Math.PI / 180) - m(r)]; };
    function fit(a) {
      area = a; const [w, h] = size(), b = AREAS[a][1];
      const [x0, y0] = b ? lonlat(b[0], b[1]) : [0, 0], [x1, y1] = b ? lonlat(b[2], b[3]) : [W, H];
      v.x = (x0 + x1) / 2; v.y = (y0 + y1) / 2; v.k = Math.max((x1 - x0) / w, (y1 - y0) / h);
      if (!b && h > w * 0.8) v.k = (x1 - x0) / w / 1.35; /* a tall phone: start a little closer, drag to see the rest */
      draw();
    }
    const point = (px, py) => { const r = box.getBoundingClientRect(); return [v.x + (px - r.left - r.width / 2) * v.k, v.y + (py - r.top - r.height / 2) * v.k]; };
    const zoom = (f, px, py) => { const r = box.getBoundingClientRect(); if (px === undefined) { px = r.left + r.width / 2; py = r.top + r.height / 2; } const [mx, my] = point(px, py), k = Math.max(0.02, Math.min(v.k / f, (W * 1.1) / r.width)); v.x = mx + (v.x - mx) * (k / v.k); v.y = my + (v.y - my) * (k / v.k); v.k = k; draw(); };
    const fingers = new Map(); let moved = 0, gap = 0;
    const pair = () => { const [a, b] = [...fingers.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    svg.addEventListener("pointerdown", (e) => { if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); try { svg.setPointerCapture(e.pointerId); } catch (x) {} if (fingers.size === 2) { gap = pair()[0]; moved = 99; } });
    svg.addEventListener("pointermove", (e) => {
      const was = fingers.get(e.pointerId); if (!was) return; const now = [e.clientX, e.clientY];
      if (fingers.size === 1) { moved += Math.hypot(now[0] - was[0], now[1] - was[1]); if (moved > 6) { v.x -= (now[0] - was[0]) * v.k; v.y -= (now[1] - was[1]) * v.k; draw(); } fingers.set(e.pointerId, now); }
      else { fingers.set(e.pointerId, now); const [g, mx, my] = pair(); if (gap) zoom(g / gap, mx, my); gap = g; }
    });
    const lift = (e) => {
      if (!fingers.delete(e.pointerId)) return; if (e.type !== "pointerup" || fingers.size || moved > 6) return;
      const [mx, my] = point(e.clientX, e.clientY); let near = null, nd = 16;
      dots.forEach((d) => { const p = Math.hypot(+d.getAttribute("cx") - mx, +d.getAttribute("cy") - my) / v.k; if (p < nd) { nd = p; near = d.dataset.c; } });
      const under = document.elementFromPoint(e.clientX, e.clientY), land = under && under.getAttribute && under.getAttribute("data-c");
      const code = near && (nd <= 8 || !land) ? near : land || near; if (code) tap(byCode[code]);
    };
    svg.addEventListener("pointerup", lift); svg.addEventListener("pointercancel", lift);
    svg.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.25 : 0.8, e.clientX, e.clientY); }, { passive: false });
    on(box, "[data-z]", (b) => (b.dataset.z === "0" ? fit(area) : zoom(b.dataset.z === "1" ? 1.6 : 1 / 1.6)));
    const ro = new ResizeObserver(draw); ro.observe(box);
    return {
      fit,
      mark(c, cls) { svg.querySelectorAll(`[data-c="${c.c}"]`).forEach((el) => { el.classList.remove("ok", "late", "bad", "ask", "flash"); if (cls) el.classList.add(cls); }); },
      ring(c) { ringOn = c; ring.toggleAttribute("hidden", !c); if (c) { ring.setAttribute("cx", at(c)[0]); ring.setAttribute("cy", at(c)[1]); draw(); } },
      /* move to a country, keeping enough around it to know where you are */
      look(c) { const [w, h] = size(); [v.x, v.y] = at(c); v.k = Math.min(v.k, 520 / Math.min(w, h)); if (c.dot) v.k = Math.min(v.k, 260 / Math.min(w, h)); draw(); },
      stop: () => ro.disconnect()
    };
  }

  TG.add({
    id: "mapmaster", name: "Map Master", group: "Geography", n: 1, wide: true, blurb: "Every country, capital and flag on one map",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c-6 6-6 12 0 18"/><path d="M12 3c6 6 6 12 0 18"/>',
    score: () => { const n = Object.keys(state.bests).filter((k) => k.startsWith("mm-") && state.bests[k] === 100).length; return n ? `★ ${n}` : ""; },
    async open(host, api) {
      host.innerHTML = `<p class="tv-small">Loading the map…</p>`;
      try { await load(); } catch (e) { host.innerHTML = `<p class="g-how">The map couldn't load. Check your connection, then open this game again.</p>`; return; }
      if (!host.isConnected) return;
      let stop = () => {}; api.onLeave(() => stop());
      const o = (state.opt.mm = state.opt.mm || {});
      o.kind = Object.hasOwn(KINDS, o.kind) ? o.kind : "country"; o.mode = Object.hasOwn(MODES, o.mode) ? o.mode : "tap"; o.area = Object.hasOwn(AREAS, o.area) ? o.area : "world"; o.len = ["10", "25", "0"].includes(o.len) ? o.len : "10";
      o.missed = o.missed && typeof o.missed === "object" ? o.missed : {};
      const bestKey = () => `mm-${o.kind}-${o.mode}-${o.area}-${o.mode === "all" ? "0" : o.len}`;

      const menu = () => {
        stop(); stop = () => {};
        if (o.kind === "flag" && o.mode === "all") o.mode = "tap";
        const best = state.bests[bestKey()], missed = items(o.kind, o.area).filter((e) => (o.missed[o.kind] || []).includes(e.id));
        const chips = (key, list) => `<div class="mix">${list.map(([k, t]) => `<button type="button" class="tv-chip" data-${key}="${k}" aria-pressed="${o[key] === k}">${t}</button>`).join("")}</div>`;
        const how = { tap: "You see a name, a capital or a flag. Tap the right country.", type: "A country lights up or a flag appears. Type the answer. Small spelling mistakes are fine.", all: "Type every one you know, in any order, and watch the map fill in." };
        host.innerHTML = `<section class="tv-card tv-card--pad mm-menu">${chips("kind", Object.entries(KINDS).map(([k, [t]]) => [k, t]))}${chips("mode", Object.entries(MODES).filter(([k]) => !(k === "all" && o.kind === "flag")))}<p class="g-how">${how[o.mode]}</p>${chips("area", Object.entries(AREAS).map(([k, [t]]) => [k, t]))}${o.mode === "all" ? "" : `<div class="mm-len"><span>Questions</span>${chips("len", LENGTHS)}</div>`}<p class="mm-best"><span>${items(o.kind, o.area).length}</span> <span>to learn</span>${best ? ` · <span>Best</span> <span>${best}%</span>` : ""}</p></section><button class="tv-btn tv-btn--primary tv-btn--lg wide" type="button" data-go>Start</button>${missed.length && o.mode !== "all" ? `<p class="mm-again"><button class="tv-btn" type="button" data-missed><span>Practise the ones you missed</span> <span>(${missed.length})</span></button></p>` : ""}`;
        ["kind", "mode", "area", "len"].forEach((k) => on(host, `[data-${k}]`, (b) => { o[k] = b.dataset[k]; save(); menu(); }));
        on(host, "[data-go]", () => (o.mode === "all" ? nameAll() : quiz()));
        on(host, "[data-missed]", () => quiz(missed));
      };

      const screen = () => {
        host.innerHTML = `<div class="qhead"><span id="mmN"></span><b id="mmT">0:00</b></div><div id="mmAsk" class="mm-ask"></div><div class="mm-map${o.mode === "tap" ? "" : " typing"}" id="mmMap"></div><div id="mmBelow"></div>`;
        const $ = (s) => host.querySelector(s), t0 = Date.now(), tick = setInterval(() => { const t = $("#mmT"); if (t) t.textContent = mmss((Date.now() - t0) / 1000); }, 500);
        return { $, t0, tick };
      };
      const finish = (right, total, secs, missed, again) => {
        stop(); stop = () => {};
        const pc = Math.floor((right / total) * 100), isNew = TG.record("mapmaster", "Played Map Master", pc, { key: bestKey(), detail: `${right}/${total}` }); sound("win");
        host.innerHTML = `<div class="stage"><p class="k"><span>${KINDS[o.kind][0]}</span> · <span>${AREAS[o.area][0]}</span></p><div class="word">${right} / ${total}</div><p>${mmss(secs)}${isNew ? ` · <span>A new best!</span>` : ""}</p><div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-again>Play again</button><button class="tv-btn" type="button" data-menu>Change game</button></div></div>${missed.length ? `<section class="tv-card tv-card--pad"><p><b>To learn</b></p><ul class="mm-learn">${missed.map((e) => `<li>${flag(e.c)}<span translate="no"><b>${esc(name(e.c))}</b> ${e.cap ? esc(capName(e.cap)) : esc(e.c.cap.map(capName).join(", "))}</span></li>`).join("")}</ul></section>` : ""}`;
        on(host, "[data-again]", again); on(host, "[data-menu]", menu); window.scrollTo(0, 0);
      };

      /* one question at a time */
      const quiz = (only) => {
        stop();
        const pool = shuffle(only || items(o.kind, o.area)), qs = only || o.len === "0" ? pool : pool.slice(0, +o.len);
        const typing = o.mode === "type", everyone = typing ? (o.kind === "capital" ? capitalList() : countryList()) : [];
        const { $, t0, tick } = screen(); let i = 0, right = 0, wait = 0, tries = 0, over = false, hints = 0; const missed = [];
        const map = worldMap($("#mmMap"), (c) => !typing && guess(c)); map.fit(o.area);
        stop = () => { clearInterval(tick); clearTimeout(wait); map.stop(); };
        $("#mmBelow").innerHTML = `${typing ? `<form class="mm-type" autocomplete="off"><input class="tv-input" id="mmIn" aria-label="Your answer" placeholder="Type your answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button class="tv-btn tv-btn--primary" type="submit">Check</button></form>` : ""}<p class="mm-say" id="mmSay" aria-live="polite"></p><div class="tv-row mid"><button class="tv-btn" type="button" data-hint>Hint</button><button class="tv-btn" type="button" data-skip>Show me</button><button class="tv-btn" type="button" data-quit>Stop</button></div>`;
        const inp = $("#mmIn");
        const say = (label, value = "", cls = "") => { $("#mmSay").className = "mm-say " + cls; $("#mmSay").innerHTML = label ? `<span>${label}</span>${value ? ` <b translate="no">${esc(value)}</b>` : ""}` : ""; };
        const answerOf = (q) => (o.kind === "capital" && typing ? capName(q.cap) : name(q.c));
        const ask = () => {
          const q = qs[i]; over = false; tries = 0; hints = 0; say("");
          $("#mmN").textContent = `${i + 1} / ${qs.length} · ✓ ${right}`;
          let top;
          if (!typing) top = o.kind === "flag" ? `<span>${KINDS.flag[1]}</span>${flag(q.c, "big")}` : `<span>${KINDS[o.kind][1]}</span><b translate="no">${esc(o.kind === "capital" ? capName(q.cap) : name(q.c))}</b>`;
          else if (o.kind === "flag") top = `<span>Which country has this flag?</span>${flag(q.c, "big")}`;
          else if (o.kind === "country") top = `<span>Which country is marked?</span>`;
          else top = `<span>What is the capital of</span><b translate="no">${esc(name(q.c))}</b>${q.cap.role ? `<i>${q.cap.role}</i>` : ""}`;
          $("#mmAsk").innerHTML = top;
          if (typing && o.kind !== "flag") { map.mark(q.c, "ask"); map.ring(q.c); map.fit(o.area); map.look(q.c); }
          if (inp) { inp.value = ""; inp.focus({ preventScroll: true }); }
        };
        const settle = (ok) => {
          const q = qs[i], clean = ok && !tries && !hints; over = true;
          const list = new Set(o.missed[o.kind] || []); if (clean) { right++; list.delete(q.id); } else { list.add(q.id); missed.push(q); } o.missed[o.kind] = [...list]; save();
          map.ring(q.c); map.mark(q.c, clean ? "ok" : ok ? "late" : "bad"); if (!ok) map.look(q.c);
          sound(ok ? "ok" : "no"); say(ok ? "Correct!" : "The answer is", answerOf(q), ok ? "good" : "no");
          $("#mmN").textContent = `${i + 1} / ${qs.length} · ✓ ${right}`;
          wait = setTimeout(() => { map.ring(null); i++; if (i < qs.length) ask(); else finish(right, qs.length, (Date.now() - t0) / 1000, missed, () => quiz(only)); }, ok ? 900 : 2200);
        };
        const miss = (label, value) => { tries++; sound("no"); if (tries >= 3) return settle(false); say(label, value, "no"); };
        const guess = (c) => {
          if (over) return; const q = qs[i];
          if (c === q.c || (o.kind === "capital" && q.c.c === "ISR" && c.c === "PSE")) return settle(true); /* Jerusalem is claimed by both */
          map.mark(c, "flash"); setTimeout(() => host.isConnected && $(`[data-c="${c.c}"].flash`) && map.mark(c, ""), 700);
          miss("That's", name(c));
        };
        if (inp) $(".mm-type").addEventListener("submit", (e) => {
          e.preventDefault(); if (over) return; const q = qs[i], text = inp.value.trim(); if (!text) return;
          const got = find(text, everyone);
          if (got.some((g) => (o.kind === "capital" ? g.id === q.id : g.c === q.c))) return settle(true);
          inp.select(); miss("Not quite. Try again.");
        });
        on(host, "[data-hint]", () => {
          if (over) return; const q = qs[i]; hints++;
          if (typing) { const a = answerOf(q); say("It starts with", a.slice(0, Math.min(hints, a.length - 1)) + "…"); inp.focus(); return; }
          map.look(q.c); say("Look around here.");
        });
        on(host, "[data-skip]", () => { if (!over) settle(false); });
        on(host, "[data-quit]", menu);
        ask(); window.scrollTo(0, 0);
      };

      /* name every one you can, in any order */
      const nameAll = () => {
        stop();
        const list = items(o.kind, o.area), everyone = o.kind === "capital" ? capitalList() : countryList(), mine = new Set(list.map((e) => e.id)), got = new Set();
        const { $, t0, tick } = screen(); const map = worldMap($("#mmMap"), (c) => { const hit = list.filter((e) => e.c === c && got.has(e.id)); if (hit.length) say("That's", hit.map((e) => (e.cap ? capName(e.cap) : name(c))).join(", ")); }); map.fit(o.area);
        stop = () => { clearInterval(tick); map.stop(); };
        $("#mmAsk").innerHTML = `<span>${o.kind === "capital" ? "Name all the capitals" : "Name all the countries"}</span>`;
        $("#mmBelow").innerHTML = `<form class="mm-type" autocomplete="off"><input class="tv-input" id="mmIn" aria-label="Your answer" placeholder="Type your answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button class="tv-btn tv-btn--primary" type="submit">Check</button></form><p class="mm-say" id="mmSay" aria-live="polite"></p><div class="tv-row mid"><button class="tv-btn" type="button" data-end>I give up</button></div>`;
        const inp = $("#mmIn");
        const say = (label, value = "", cls = "") => { $("#mmSay").className = "mm-say " + cls; $("#mmSay").innerHTML = `<span>${label}</span>${value ? ` <b translate="no">${esc(value)}</b>` : ""}`; };
        const count = () => ($("#mmN").textContent = `${got.size} / ${list.length}`);
        const end = () => {
          const missed = list.filter((e) => !got.has(e.id));
          finish(got.size, list.length, (Date.now() - t0) / 1000, missed, nameAll);
        };
        const take = (found, typed) => {
          const fresh = found.filter((e) => mine.has(e.id) && !got.has(e.id));
          if (!fresh.length) { if (typed) say(found.some((e) => got.has(e.id)) ? "You already have that one." : found.length && !mine.has(found[0].id) ? "That one is in another part of the world." : "Not quite. Try again.", "", "no"); return false; }
          fresh.forEach((e) => got.add(e.id)); const e = fresh[0]; map.mark(e.c, "ok"); map.look(e.c); sound("tick"); say("Correct!", e.cap ? capName(e.cap) : name(e.c), "good"); count(); inp.value = "";
          if (got.size === list.length) end(); return true;
        };
        /* a full exact name counts at once, unless it could still grow into another one (Niger, Nigeria) */
        inp.addEventListener("input", (ev) => {
          if (ev.isComposing) return; const typed = keys(inp.value); if (!typed.length) return;
          const found = everyone.filter((e) => e.keys.some((k) => typed.includes(k)));
          if (found.length && !everyone.some((e) => !found.includes(e) && e.keys.some((k) => typed.some((t) => k.startsWith(t))))) take(found);
        });
        $(".mm-type").addEventListener("submit", (e) => { e.preventDefault(); if (inp.value.trim()) take(find(inp.value, everyone), true); inp.focus(); });
        on(host, "[data-end]", () => { list.filter((e) => !got.has(e.id)).forEach((e) => map.mark(e.c, "bad")); end(); });
        count(); inp.focus({ preventScroll: true }); window.scrollTo(0, 0);
      };
      menu();
    }
  });
})();
