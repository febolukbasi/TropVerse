/* TropDev — Toolbox for coders: tidy JSON, test regex, decode tokens. Data stays in this browser (localStorage "tropdev.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropdev.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { tab: "json", enc: "b64", ...state };
  const save = () => TV.save(KEY, state);
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === t));
    document.querySelectorAll("[data-p]").forEach((p) => { p.hidden = p.dataset.p !== t; });
    $("explain").parentElement.hidden = !["json", "regex", "cron"].includes(t);
    if (t === "uuid" && !$("uOut").textContent) genUuids();
    if (t === "hash") doHash();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });
  // only JSON, regex and cron: the other tabs can hold passwords or tokens
  const ASK = { json: "Explain this JSON. If it is broken, show what is wrong and the fixed version.", regex: "Explain this regular expression piece by piece, and whether it matches what the test text suggests I want.", cron: "Explain this cron schedule in plain words and point out any surprise." };
  $("explain").addEventListener("click", () => {
    const box = document.querySelector(`[data-p="${state.tab}"]`), vals = [...box.querySelectorAll("textarea, input:not([type=checkbox])")].map((el) => el.value).filter(Boolean);
    if (!vals.length) return TV.toast("Type something first");
    TV.askClaude(`${ASK[state.tab]} Keep it short.\n\n${vals.join("\n\n").slice(0, 6000)}`);
  });
  const copy = (txt) => navigator.clipboard.writeText(txt).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy"));
  const msg = (id, txt, ok) => { $(id).textContent = txt; $(id).className = "msg " + (ok === true ? "ok" : ok === false ? "bad" : ""); };

  /* JSON */
  // find where JSON breaks (browsers don't always say)
  function jsonErrorAt(src) {
    let i = 0;
    const ws = () => { while (i < src.length && " \t\n\r".includes(src[i])) i++; };
    const fail = () => { throw i; };
    function val() {
      ws();
      const c = src[i];
      if (c === "{") { i++; ws(); if (src[i] === "}") { i++; return; } for (;;) { ws(); if (src[i] !== '"') fail(); str(); ws(); if (src[i] !== ":") fail(); i++; val(); ws(); if (src[i] === ",") { i++; continue; } if (src[i] === "}") { i++; return; } fail(); } }
      if (c === "[") { i++; ws(); if (src[i] === "]") { i++; return; } for (;;) { val(); ws(); if (src[i] === ",") { i++; continue; } if (src[i] === "]") { i++; return; } fail(); } }
      if (c === '"') return str();
      const m = src.slice(i).match(/^(-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?|true|false|null)/);
      if (!m) fail();
      i += m[0].length;
    }
    function str() { i++; while (i < src.length && src[i] !== '"') { if (src[i] === "\\") i++; else if (src[i] === "\n") fail(); i++; } if (src[i] !== '"') fail(); i++; }
    try { val(); ws(); if (i < src.length) fail(); return -1; } catch (pos) { return typeof pos === "number" ? Math.min(pos, src.length) : -1; }
  }
  function sortKeys(v) { if (Array.isArray(v)) return v.map(sortKeys); if (v && typeof v === "object") return Object.keys(v).sort().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {}); return v; }
  function jsonRun(minify) {
    const src = $("jIn").value;
    if (!src.trim()) { $("jOut").textContent = ""; msg("jMsg", ""); return; }
    try {
      let v = JSON.parse(src);
      if ($("jSort").checked) v = sortKeys(v);
      const ind = $("jInd").value === "t" ? "\t" : +$("jInd").value;
      $("jOut").textContent = minify ? JSON.stringify(v) : JSON.stringify(v, null, ind);
      const count = (x) => (x && typeof x === "object" ? 1 + Object.values(x).reduce((a, y) => a + count(y), 0) : 1);
      msg("jMsg", `✓ Valid JSON · ${count(v)} values · ${new Blob([$("jOut").textContent]).size.toLocaleString()} bytes`, true);
    } catch (err) {
      const m = String(err.message).match(/position (\d+)/);
      const at = m ? +m[1] : jsonErrorAt(src);
      let where = "";
      if (at >= 0) { const pos = at; const before = src.slice(0, pos); const line = before.split("\n").length, col = pos - before.lastIndexOf("\n"); where = ` (line ${line}, column ${col})`; $("jOut").textContent = src.split("\n")[line - 1] + "\n" + " ".repeat(Math.max(0, col - 1)) + "^ here"; }
      else $("jOut").textContent = "";
      msg("jMsg", `✗ ${err.message.replace(/^JSON\.parse: /, "")}${where}`, false);
    }
  }
  $("jFmt").addEventListener("click", () => jsonRun(false));
  $("jMin").addEventListener("click", () => jsonRun(true));
  $("jIn").addEventListener("input", () => jsonRun(false));
  ["jSort", "jInd"].forEach((id) => $(id).addEventListener("change", () => jsonRun(false)));
  $("jCopy").addEventListener("click", () => copy($("jOut").textContent));

  /* Regex */
  function regexRun() {
    const pat = $("rPat").value, flags = $("rFlags").value.replace(/[^dgimsuy]/g, "");
    const text = $("rText").value;
    let re;
    try { re = new RegExp(pat, flags.includes("g") ? flags : flags + "g"); }
    catch (err) { msg("rMsg", `✗ ${err.message}`, false); $("rOut").textContent = text; $("rTable").innerHTML = ""; $("rRepOut").textContent = ""; return; }
    const ms = [];
    let m, guard = 0;
    re.lastIndex = 0;
    while ((m = re.exec(text)) && guard++ < 5000) { ms.push(m); if (m[0] === "") re.lastIndex++; if (!flags.includes("g")) break; }
    let html = "", last = 0;
    ms.forEach((x) => { html += esc(text.slice(last, x.index)) + `<mark>${esc(x[0]) || "∅"}</mark>`; last = x.index + x[0].length; });
    $("rOut").innerHTML = html + esc(text.slice(last));
    msg("rMsg", pat ? `${ms.length} match${ms.length === 1 ? "" : "es"}` : "Type a pattern", ms.length ? true : undefined);
    $("rTable").innerHTML = ms.slice(0, 200).map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x[0])}</td><td>${x.index}</td><td>${x.slice(1).map((g, j) => `$${j + 1}: ${g === undefined ? "—" : esc(g)}`).join("<br>")}${x.groups ? Object.entries(x.groups).map(([k, g]) => `<br>${esc(k)}: ${esc(g || "")}`).join("") : ""}</td></tr>`).join("");
    try { $("rRepOut").textContent = text.replace(new RegExp(pat, flags), $("rRep").value); } catch (e) { $("rRepOut").textContent = ""; }
  }
  ["rPat", "rFlags", "rText", "rRep"].forEach((id) => $(id).addEventListener("input", regexRun));

  /* Encode */
  const utf8 = (s) => new TextEncoder().encode(s), unutf8 = (b) => new TextDecoder("utf-8", { fatal: true }).decode(b);
  const ENC = {
    b64: { enc: (s) => { let bin = ""; utf8(s).forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin); }, dec: (s) => { const bin = atob(s.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.replace(/\s/g, "").length / 4) * 4, "=")); return unutf8(Uint8Array.from(bin, (c) => c.charCodeAt(0))); } },
    url: { enc: (s) => encodeURIComponent(s), dec: (s) => decodeURIComponent(s.replace(/\+/g, " ")) },
    html: { enc: (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]).replace(/[^\x00-\x7f]/gu, (c) => `&#${c.codePointAt(0)};`), dec: (s) => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; } },
    hex: { enc: (s) => [...utf8(s)].map((b) => b.toString(16).padStart(2, "0")).join(" "), dec: (s) => { const h = s.replace(/[^0-9a-f]/gi, ""); if (h.length % 2) throw new Error("Odd number of hex digits"); return unutf8(Uint8Array.from(h.match(/../g) || [], (x) => parseInt(x, 16))); } },
  };
  const segEnc = () => $("eKind").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.enc));
  $("eKind").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.enc = b.dataset.v; save(); segEnc(); encode(); } });
  function encode() { try { $("eB").value = ENC[state.enc].enc($("eA").value); msg("eMsg", ""); } catch (err) { msg("eMsg", "✗ " + err.message, false); } }
  function decode() { try { $("eA").value = ENC[state.enc].dec($("eB").value); msg("eMsg", "✓ Decoded", true); } catch (err) { msg("eMsg", "✗ That isn't valid " + { b64: "Base64", url: "URL encoding", html: "HTML", hex: "hex" }[state.enc], false); } }
  $("eEnc").addEventListener("click", encode); $("eDec").addEventListener("click", decode);
  $("eA").addEventListener("input", encode);

  /* Hash */
  async function hashBuf(buf) {
    const out = [];
    for (const alg of ["SHA-1", "SHA-256", "SHA-384", "SHA-512"]) {
      const h = await crypto.subtle.digest(alg, buf);
      out.push([alg, [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("")]);
    }
    $("hOut").innerHTML = out.map(([a, h]) => `<div class="row"><span>${a}</span><input class="tv-input" readonly value="${h}"><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-h="${h}">Copy</button></div>`).join("") + `<p class="tv-small" style="margin:4px 0 0">SHA-1 is broken for security. Use SHA-256 or better for anything important.</p>`;
  }
  async function doHash() { if (!crypto.subtle) { $("hOut").textContent = "Hashing needs a secure (https) page."; return; } $("hFileName").textContent = ""; await hashBuf(utf8($("hIn").value)); }
  $("hIn").addEventListener("input", doHash);
  $("hFile").addEventListener("change", async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; $("hFileName").textContent = `${f.name} · ${(f.size / 1024).toFixed(1)} KB`; await hashBuf(await f.arrayBuffer()); $("hFileName").textContent = `${f.name} · ${(f.size / 1024).toFixed(1)} KB (hash below is of the file)`; });
  $("hOut").addEventListener("click", (e) => { const b = e.target.closest("[data-h]"); if (b) copy(b.dataset.h); });

  /* UUID */
  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  function genUuids() {
    const n = Math.max(1, Math.min(500, parseInt($("uN").value, 10) || 1));
    $("uOut").textContent = Array.from({ length: n }, () => { let u = uuid(); if ($("uNoDash").checked) u = u.replace(/-/g, ""); return $("uUp").checked ? u.toUpperCase() : u; }).join("\n");
  }
  $("uGen").addEventListener("click", genUuids);
  ["uUp", "uNoDash"].forEach((id) => $(id).addEventListener("change", genUuids));
  $("uCopy").addEventListener("click", () => copy($("uOut").textContent));

  /* Timestamps */
  function setTime(ms, skip) {
    if (!isFinite(ms)) return;
    const d = new Date(ms);
    if (isNaN(d)) return;
    if (skip !== "tS") $("tS").value = Math.floor(ms / 1000);
    if (skip !== "tMs") $("tMs").value = Math.round(ms);
    if (skip !== "tIso") $("tIso").value = d.toISOString();
    if (skip !== "tLocal") { const off = d.getTimezoneOffset() * 60000; $("tLocal").value = new Date(ms - off).toISOString().slice(0, 19); }
    const diff = (ms - Date.now()) / 1000, a = Math.abs(diff);
    const rel = a < 60 ? `${Math.round(a)} seconds` : a < 3600 ? `${Math.round(a / 60)} minutes` : a < 86400 ? `${(a / 3600).toFixed(1)} hours` : `${(a / 86400).toFixed(1)} days`;
    $("tRel").textContent = `${d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })} · ${diff < 0 ? rel + " ago" : "in " + rel}`;
  }
  $("tS").addEventListener("input", () => { const v = Number($("tS").value.trim()); setTime(v * 1000, "tS"); });
  $("tMs").addEventListener("input", () => setTime(Number($("tMs").value.trim()), "tMs"));
  $("tIso").addEventListener("input", () => setTime(Date.parse($("tIso").value), "tIso"));
  $("tLocal").addEventListener("input", () => setTime(new Date($("tLocal").value).getTime(), "tLocal"));
  $("tUseNow").addEventListener("click", () => setTime(Date.now()));
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copy($(b.dataset.copy).value)));
  setInterval(() => { $("tNow").textContent = Math.floor(Date.now() / 1000); }, 500);

  /* JWT */
  function jwt() {
    const t = $("wIn").value.trim();
    if (!t) { $("wH").textContent = ""; $("wP").textContent = ""; msg("wMsg", ""); return; }
    const parts = t.split(".");
    if (parts.length < 2) { msg("wMsg", "✗ A JWT has three parts separated by dots", false); return; }
    try {
      const h = JSON.parse(ENC.b64.dec(parts[0])), p = JSON.parse(ENC.b64.dec(parts[1]));
      $("wH").textContent = JSON.stringify(h, null, 2);
      $("wP").textContent = JSON.stringify(p, null, 2);
      const notes = [];
      ["iat", "nbf", "exp"].forEach((k) => { if (typeof p[k] === "number") notes.push(`${k}: ${new Date(p[k] * 1000).toLocaleString()}`); });
      const expired = typeof p.exp === "number" && p.exp * 1000 < Date.now();
      msg("wMsg", `${expired ? "⚠️ Expired" : "✓ Decoded"} · ${h.alg || "?"} · ${notes.join(" · ")}`, !expired);
    } catch (err) { msg("wMsg", "✗ Couldn't decode this token", false); }
  }
  $("wIn").addEventListener("input", jwt);

  /* Number base (BigInt, so big numbers work) */
  function fromBase(s, b) {
    s = s.trim().toLowerCase().replace(/^0x|^0b|^0o/, "").replace(/[\s_]/g, "");
    const neg = s.startsWith("-"); if (neg) s = s.slice(1);
    if (!s) throw new Error("empty");
    let v = 0n;
    for (const c of s) { const d = parseInt(c, 36); if (isNaN(d) || d >= b) throw new Error(`“${c}” isn't a base-${b} digit`); v = v * BigInt(b) + BigInt(d); }
    return neg ? -v : v;
  }
  document.querySelectorAll("[data-b]").forEach((inp) => inp.addEventListener("input", () => {
    try {
      const v = fromBase(inp.value, +inp.dataset.b);
      document.querySelectorAll("[data-b]").forEach((o) => { if (o !== inp) o.value = v.toString(+o.dataset.b); });
      msg("bMsg", `${v.toString(2).replace("-", "").length} bits`, true);
    } catch (err) { msg("bMsg", inp.value.trim() ? "✗ " + err.message : "", false); }
  }));
  segEnc();
  $("jIn").value = '{"name":"TropVerse","tools":30,"free":true,"tags":["useful","local"]}';
  jsonRun(false); regexRun(); encode(); setTime(Date.now());
  document.querySelector('[data-b="10"]').dispatchEvent(new Event("input"));
  window.TropDev = { ENC, fromBase };
  /* ---------- cron ---------- */
  const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MON = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MACRO = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };
  function field(src, min, max, names) {
    const set = new Set();
    for (let part of src.split(",")) {
      let step = 1; const sp = part.split("/"); if (sp.length > 2) throw new Error(`bad step in “${part}”`);
      if (sp[1] !== undefined) { step = +sp[1]; if (!(step >= 1)) throw new Error(`bad step in “${part}”`); }
      let a = sp[0], lo, hi;
      const val = (x) => { const n = names && names.findIndex((nm) => nm && nm.slice(0, 3).toLowerCase() === x.toLowerCase()); if (n >= 0 && isNaN(+x)) return n + (names === MON ? 0 : 0); if (!/^\d+$/.test(x)) throw new Error(`“${x}” isn't a number`); return +x; };
      if (a === "*") { lo = min; hi = max; } else if (a.includes("-")) { [lo, hi] = a.split("-").map(val); } else { lo = val(a); hi = sp[1] !== undefined ? max : lo; }
      if (names === DOW) { if (lo === 7) lo = 0; if (hi === 7 && lo !== 0) hi = 6, set.add(0); }
      if (lo < min || hi > max || lo > hi) throw new Error(`“${part}” is out of range (${min}–${max})`);
      for (let v = lo; v <= hi; v += step) set.add(v);
    }
    return set;
  }
  function parseCron(expr) {
    expr = (MACRO[expr.trim()] || expr).trim();
    const f = expr.split(/\s+/);
    if (f.length !== 5) throw new Error(`A cron expression has 5 parts (it has ${f.length}).`);
    return { raw: f, min: field(f[0], 0, 59), hour: field(f[1], 0, 23), dom: field(f[2], 1, 31), mon: field(f[3], 1, 12, MON), dow: field(f[4], 0, 7, DOW) };
  }
  const listify = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1]);
  function describe(c) {
    const all = (set, a, b) => set.size === b - a + 1;
    const mins = [...c.min], hours = [...c.hour];
    let time;
    if (all(c.min, 0, 59) && all(c.hour, 0, 23)) time = "every minute";
    else if (all(c.hour, 0, 23) && mins.length === 1) time = `at minute ${mins[0]} of every hour`;
    else if (all(c.hour, 0, 23)) time = c.raw[0].startsWith("*/") ? `every ${c.raw[0].slice(2)} minutes` : `at minutes ${listify(mins)} of every hour`;
    else if (mins.length === 1 && hours.length <= 6) time = "at " + listify(hours.map((h) => `${pad2(h)}:${pad2(mins[0])}`));
    else time = `at minute${mins.length > 1 ? "s" : ""} ${listify(mins)} past ${hours.length > 8 && c.raw[1].startsWith("*/") ? `every ${c.raw[1].slice(2)} hours` : "hour" + (hours.length > 1 ? "s " : " ") + listify(hours)}`;
    const parts = [time];
    const domAll = all(c.dom, 1, 31), dowAll = c.raw[4] === "*" || c.raw[4] === "?";
    const days = [...c.dow].sort();
    if (!dowAll) parts.push(days.join() === "1,2,3,4,5" ? "on weekdays" : days.join() === "0,6" ? "on weekends" : "on " + listify(days.map((d) => DOW[d])));
    if (!domAll) parts.push(`${dowAll ? "on" : "or on"} day ${listify([...c.dom])} of the month`);
    if (!all(c.mon, 1, 12)) parts.push("in " + listify([...c.mon].map((m) => MON[m])));
    return parts.join(" ");
  }
  function nextRuns(c, n = 6) {
    const out = [], d = new Date(); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
    const domAll = c.raw[2] === "*", dowAll = c.raw[4] === "*";
    for (let i = 0; i < 527040 && out.length < n; i++) {
      const okDay = domAll && dowAll ? true : domAll ? c.dow.has(d.getDay()) : dowAll ? c.dom.has(d.getDate()) : c.dom.has(d.getDate()) || c.dow.has(d.getDay());
      if (c.mon.has(d.getMonth() + 1) && okDay && c.hour.has(d.getHours()) && c.min.has(d.getMinutes())) out.push(new Date(d));
      if (!c.mon.has(d.getMonth() + 1) || !okDay) { d.setDate(d.getDate() + 1); d.setHours(0, 0, 0, 0); continue; }
      if (!c.hour.has(d.getHours())) { d.setHours(d.getHours() + 1, 0, 0, 0); continue; }
      d.setMinutes(d.getMinutes() + 1);
    }
    return out;
  }
  function cronRun() {
    try {
      const c = parseCron($("cIn").value);
      $("cMsg").textContent = ""; $("cMsg").className = "msg";
      const sayTxt = describe(c);
      $("cSay").textContent = sayTxt[0].toUpperCase() + sayTxt.slice(1) + ".";
      const runs = nextRuns(c);
      $("cNext").innerHTML = runs.length ? "<b style=\"font-family:var(--tv-font)\">Next runs (your time zone)</b><br>" + runs.map((d) => d.toLocaleString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })).join("<br>") : "Never runs in the next year (check the day and month).";
    } catch (e) { $("cSay").textContent = ""; $("cNext").textContent = ""; $("cMsg").textContent = e.message; $("cMsg").className = "msg bad"; }
  }
  $("cEx").innerHTML = ["*/15 * * * *", "0 9 * * 1-5", "30 2 * * 0", "0 0 1 * *", "0 */6 * * *", "0 8,12,18 * * *", "@daily"].map((x) => `<button class="tv-chip" type="button" data-cx="${x}">${x}</button>`).join("");
  $("cEx").addEventListener("click", (e) => { const b = e.target.closest("[data-cx]"); if (b) { $("cIn").value = b.dataset.cx; cronRun(); } });
  $("cIn").addEventListener("input", cronRun);
  cronRun();
  /* ---------- URL inspector ---------- */
  const TRACK = /^(utm_[a-z]+|fbclid|gclid|dclid|msclkid|mc_cid|mc_eid|igshid|yclid|_hsenc|_hsmi|ref_src|si)$/i;
  function urlRun() {
    let u;
    try { u = new URL($("urlIn").value.trim()); } catch (e) { $("urlParts").innerHTML = ""; $("urlMsg").textContent = "That isn't a complete URL (it needs https:// at the start)."; $("urlMsg").className = "msg bad"; return; }
    $("urlMsg").textContent = ""; $("urlMsg").className = "msg";
    const rows = [["Protocol", u.protocol], ["Host", u.hostname], ["Port", u.port || "(default)"], ["Path", decodeURIComponent(u.pathname)], ["Hash", u.hash ? decodeURIComponent(u.hash) : "—"], ["Origin", u.origin]];
    const q = [...u.searchParams.entries()];
    $("urlParts").innerHTML = `<div class="uparts">${rows.map(([k, v]) => `<b>${k}</b><code>${esc(v)}</code>`).join("")}</div>` +
      (q.length ? `<table class="qtable" style="margin-top:10px"><tr><td class="tv-small">Query parameter</td><td class="tv-small">Value (decoded, editable)</td><td></td></tr>${q.map(([k, v], i) => `<tr><td><input class="tv-input" data-qk="${i}" value="${esc(k)}" aria-label="Parameter name"></td><td><input class="tv-input" data-qv="${i}" value="${esc(v)}" aria-label="Parameter value"></td><td>${TRACK.test(k) ? '<span class="tv-small" title="tracking parameter">🕵</span>' : ""}</td></tr>`).join("")}</table>` : `<p class="tv-small">No query parameters.</p>`);
  }
  $("urlParts").addEventListener("input", (e) => {
    const k = e.target.dataset.qk, v = e.target.dataset.qv; if (k === undefined && v === undefined) return;
    try {
      const u = new URL($("urlIn").value.trim());
      const ks = [...$("urlParts").querySelectorAll("[data-qk]")].map((x) => x.value), vs = [...$("urlParts").querySelectorAll("[data-qv]")].map((x) => x.value);
      u.search = ""; ks.forEach((kk, i) => kk && u.searchParams.append(kk, vs[i]));
      $("urlIn").value = u.toString();
    } catch (err) {}
  });
  $("urlIn").addEventListener("input", urlRun);
  $("urlClean").addEventListener("click", () => { try { const u = new URL($("urlIn").value.trim()); const before = [...u.searchParams.keys()].length; [...u.searchParams.keys()].filter((k) => TRACK.test(k)).forEach((k) => u.searchParams.delete(k)); $("urlIn").value = u.toString(); urlRun(); TV.toast(`Removed ${before - [...u.searchParams.keys()].length} tracking parameter(s)`); } catch (e) {} });
  $("urlCopy").addEventListener("click", () => copy($("urlIn").value));
  urlRun();
  window.TropDevCron = { parseCron, describe, nextRuns };
  /* chmod */
  const WHO = [["Owner", "u"], ["Group", "g"], ["Others", "o"]];
  $("chTbl").querySelector("tbody").innerHTML = WHO.map(([n], i) => `<tr><th>${n}</th>${[4, 2, 1].map((b) => `<td><input type="checkbox" data-w="${i}" data-b="${b}" aria-label="${n} ${b === 4 ? "read" : b === 2 ? "write" : "execute"}"></td>`).join("")}</tr>`).join("");
  function chShow(oct) {
    const d = oct.padStart(3, "0").slice(-3).split("").map(Number);
    $("chTbl").querySelectorAll("[data-w]").forEach((c) => { c.checked = !!(d[+c.dataset.w] & +c.dataset.b); });
    const sym = d.map((v) => (v & 4 ? "r" : "-") + (v & 2 ? "w" : "-") + (v & 1 ? "x" : "-")).join("");
    $("chSym").textContent = sym;
    const words = d.map((v, i) => `${WHO[i][0].toLowerCase()} can ${[v & 4 && "read", v & 2 && "write", v & 1 && "execute"].filter(Boolean).join(", ") || "do nothing"}`).join("; ");
    $("chCmd").textContent = `chmod ${d.join("")} file\nchmod u=${sym.slice(0, 3).replace(/-/g, "")},g=${sym.slice(3, 6).replace(/-/g, "")},o=${sym.slice(6).replace(/-/g, "")} file\n\n${words}`;
  }
  $("chOct").addEventListener("input", () => { const v = $("chOct").value.replace(/[^0-7]/g, "").slice(-3); if (v.length === 3) chShow(v); });
  $("chTbl").addEventListener("change", () => { const d = [0, 0, 0]; $("chTbl").querySelectorAll("[data-w]").forEach((c) => { if (c.checked) d[+c.dataset.w] += +c.dataset.b; }); $("chOct").value = d.join(""); chShow(d.join("")); });
  document.querySelectorAll("[data-ch]").forEach((b) => b.addEventListener("click", () => { $("chOct").value = b.dataset.ch; chShow(b.dataset.ch); }));
  chShow("755");
  tab(["json", "regex", "enc", "hash", "uuid", "time", "jwt", "base", "cron", "url", "chmod"].includes(state.tab) ? state.tab : "json");
})();
