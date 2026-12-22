/* TropText — text toolkit. Data: localStorage "troptext.v1" (your text, so you don't lose it) */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "troptext.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const ta = $("text");
  const saved = TV.load(KEY, null) || {};
  ta.value = typeof saved.text === "string" ? saved.text : "";
  $("a").value = saved.a || "";
  $("b").value = saved.b || "";
  const persist = () => TV.save(KEY, { text: ta.value.slice(0, 500000), a: $("a").value.slice(0, 200000), b: $("b").value.slice(0, 200000) });

  /* ---- readability (Flesch reading ease; Dutch texts get the Flesch-Douma version) ---- */
  function syllables(w) {
    w = w.toLowerCase().replace(/[^a-zà-ÿ]/g, "");
    if (!w) return 0;
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
    const m = w.match(/[aeiouyà-ÿ]{1,2}/g);
    return Math.max(1, m ? m.length : 1);
  }
  function readability(words, sentences) {
    if (words.length < 30 || !sentences) return "";
    const syl = words.reduce((a, w) => a + syllables(w), 0);
    const dutch = words.filter((w) => /^(de|het|een|en|van|ik|is|niet|dat|op|zijn|voor|met)$/i.test(w)).length / words.length > 0.06;
    const asl = words.length / sentences, asw = syl / words.length;
    const score = Math.round(dutch ? 206.835 - 0.93 * asl - 77 * asw : 206.835 - 1.015 * asl - 84.6 * asw);
    const lvl = score >= 80 ? "very easy" : score >= 65 ? "easy" : score >= 50 ? "fairly hard" : score >= 30 ? "hard" : "very hard";
    return `<div title="Flesch reading ease${dutch ? " (Dutch, Douma)" : ""}: 0–100, higher is easier. Short sentences and short words make text easier."><b>${Math.max(0, Math.min(100, score))}</b><span>readability · ${lvl}</span></div>` +
      `<div title="Aim for 15–20 words per sentence for easy reading."><b>${asl.toFixed(1)}</b><span>words per sentence${asl > 22 ? " · try shorter" : ""}</span></div>`;
  }
  /* ---- stats ---- */
  const wordsOf = (s) => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu) || [];
  const STOP = new Set("the a an and or but of to in on at for with is are was were be been it this that as by from i you he she we they my your our their not no so if then than there here de het een en van ik je".split(" "));
  function renderStats() {
    const s = ta.value;
    const words = wordsOf(s);
    const sentences = (s.match(/[^.!?…]+[.!?…]+(\s|$)/g) || []).length || (s.trim() ? 1 : 0);
    const lines = s ? s.split("\n").length : 0;
    const paras = s.split(/\n\s*\n/).filter((p) => p.trim()).length;
    const mins = (n, wpm) => { const m = n / wpm; return m < 1 ? `${Math.max(1, Math.round(m * 60))} s` : `${Math.round(m)} min`; };
    const chars = [...s].length;
    const box = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
    $("stats").innerHTML = box(words.length.toLocaleString(), "words") + box(chars.toLocaleString(), "characters") + box([...s.replace(/\s/g, "")].length.toLocaleString(), "without spaces") +
      box(sentences.toLocaleString(), "sentences") + box(paras.toLocaleString(), "paragraphs") + box(lines.toLocaleString(), "lines") +
      box(words.length ? mins(words.length, 230) : "0 s", "to read") + box(words.length ? mins(words.length, 140) : "0 s", "to say out loud") +
      readability(words, sentences);
    const freq = {};
    words.forEach((w) => { const k = w.toLowerCase(); if (k.length > 1 && !STOP.has(k)) freq[k] = (freq[k] || 0) + 1; });
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 12);
    $("words").innerHTML = top.length ? top.map(([w, n]) => `<li><span>${esc(w)}</span><b>${n}</b></li>`).join("") : `<li class="tv-small">Type something to see it here.</li>`;
    renderFindCount();
  }

  /* ---- undo ---- */
  const history = [];
  function apply(next, label) {
    if (next === ta.value) return TV.toast("Nothing to change");
    history.push(ta.value);
    if (history.length > 50) history.shift();
    ta.value = next;
    $("undo").disabled = false;
    persist(); renderStats();
    if (label) TV.toast(label);
  }
  $("undo").addEventListener("click", () => {
    if (!history.length) return;
    ta.value = history.pop();
    $("undo").disabled = !history.length;
    persist(); renderStats();
  });

  /* ---- tools ---- */
  const lines = (s) => s.split("\n");
  const wordsSplit = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  const SMALL = new Set("a an and as at but by for in nor of on or the to up via".split(" "));
  // map a function over each line, so line breaks survive case changes
  const perLine = (fn) => (s) => lines(s).map(fn).join("\n");
  const b64enc = (s) => { const bytes = new TextEncoder().encode(s); let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin); };
  const b64dec = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const TOOLS = {
    upper: ["UPPER", (s) => s.toUpperCase()],
    lower: ["lower", (s) => s.toLowerCase()],
    // small words (a, of, the…) stay lower case, except at the start of a line or sentence
    title: ["Title Case", (s) => s.toLowerCase().replace(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu, (w, i, all) => (SMALL.has(w) && !/(^|\n|[.!?:]\s)\s*$/.test(all.slice(Math.max(0, i - 40), i)) && i > 0 ? w : cap(w)))],
    sentence: ["Sentence case", (s) => s.toLowerCase().replace(/(^\s*\p{L}|[.!?…]\s+\p{L})/gu, (m) => m.toUpperCase())],
    camel: ["camelCase", perLine((l) => wordsSplit(l).map((w, i) => (i ? cap(w) : w.toLowerCase())).join(""))],
    snake: ["snake_case", perLine((l) => wordsSplit(l).map((w) => w.toLowerCase()).join("_"))],
    kebab: ["kebab-case", perLine((l) => wordsSplit(l).map((w) => w.toLowerCase()).join("-"))],
    trim: ["Trim lines", (s) => lines(s).map((l) => l.trim()).join("\n")],
    spaces: ["Single spaces", (s) => s.replace(/[ \t ]+/g, " ")],
    empty: ["Remove empty lines", (s) => lines(s).filter((l) => l.trim()).join("\n")],
    breaks: ["Join lines", (s) => s.replace(/\s*\n\s*/g, " ").trim()],
    dedupe: ["Remove duplicates", (s) => { const seen = new Set(); return lines(s).filter((l) => (seen.has(l) ? false : seen.add(l))).join("\n"); }],
    sortaz: ["Sort A–Z", (s) => lines(s).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })).join("\n")],
    sortza: ["Sort Z–A", (s) => lines(s).sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" })).join("\n")],
    reverse: ["Reverse", (s) => lines(s).reverse().join("\n")],
    shuffle: ["Shuffle", (s) => { const a = lines(s); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join("\n"); }],
    number: ["Number lines", (s) => lines(s).map((l, i) => `${i + 1}. ${l}`).join("\n")],
    slug: ["Slug", perLine((l) => l.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))],
    urlenc: ["URL encode", (s) => encodeURIComponent(s)],
    urldec: ["URL decode", (s) => decodeURIComponent(s.replace(/\+/g, " "))],
    b64enc: ["Base64 encode", b64enc],
    b64dec: ["Base64 decode", b64dec],
    sortlen: ["Sort by length", (s) => lines(s).sort((a, b) => a.length - b.length || a.localeCompare(b)).join("\n")],
    accents: ["Remove accents", (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ß/g, "ss").replace(/[øØ]/g, (c) => (c === "ø" ? "o" : "O")).replace(/[łŁ]/g, (c) => (c === "ł" ? "l" : "L"))],
    quotes: ["Straight quotes", (s) => s.replace(/[‘’‚′]/g, "'").replace(/[“”„″«»]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/\u00a0/g, " ")],
    htmlenc: ["HTML escape", (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")],
    htmldec: ["HTML unescape", (s) => { const t = document.createElement("textarea"); t.innerHTML = s.replace(/</g, "&lt;"); return t.value; }],
    bullets: ["Add bullets", perLine((l) => (l.trim() ? "• " + l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "") : l))],
    unbullet: ["Remove bullets/numbers", perLine((l) => l.replace(/^(\s*)(?:[-*•▪◦]|\d+[.)])\s+/, "$1"))],
  };
  document.querySelectorAll("[data-tools]").forEach((row) => {
    row.innerHTML = row.dataset.tools.split(" ").map((k) => `<button class="tv-btn tv-btn--sm" type="button" data-tool="${k}">${TOOLS[k][0]}</button>`).join("");
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tool]");
    if (!b) return;
    if (!ta.value) return TV.toast("Paste some text first");
    try { apply(TOOLS[b.dataset.tool][1](ta.value)); }
    catch (err) { TV.toast(/b64dec|urldec/.test(b.dataset.tool) ? "That text isn't encoded that way." : "Couldn't do that."); }
  });

  /* ---- find & replace ---- */
  function finder() {
    const q = $("findIn").value;
    if (!q) return null;
    const flags = "g" + ($("caseIn").checked ? "" : "i") + "u";
    try { return new RegExp($("regexIn").checked ? q : q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags); } catch (e) { return "bad"; }
  }
  function renderFindCount() {
    const re = finder();
    $("findCount").textContent = re === "bad" ? "Invalid pattern" : re ? `${(ta.value.match(re) || []).length} found` : "";
  }
  ["findIn", "caseIn", "regexIn"].forEach((id) => $(id).addEventListener("input", renderFindCount));
  $("replAll").addEventListener("click", () => {
    const re = finder();
    if (!re || re === "bad") return TV.toast(re === "bad" ? "Fix the pattern first" : "Type what to find");
    const n = (ta.value.match(re) || []).length;
    if (!n) return TV.toast("Nothing found");
    const rep = $("regexIn").checked ? $("replIn").value : $("replIn").value.replace(/\$/g, "$$$$");
    apply(ta.value.replace(re, rep), `Replaced ${n}`);
  });

  /* ---- misc ---- */
  $("copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(ta.value); TV.toast("Copied"); } catch (e) { TV.toast("Couldn't copy here"); } });
  $("dl").addEventListener("click", () => TV.download("text.txt", ta.value, "text/plain;charset=utf-8"));
  $("clear").addEventListener("click", () => { if (ta.value) apply("", "Cleared. Undo brings it back."); });
  let t;
  ta.addEventListener("input", () => { renderStats(); clearTimeout(t); t = setTimeout(persist, 400); });

  /* ---- compare (line diff, longest common subsequence) ---- */
  function diff(A, B) {
    const n = A.length, m = B.length;
    if (n * m > 4e6) return null; // too big for the browser to do quickly
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const out = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { out.push(["same", A[i]]); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(["del", A[i++]]);
      else out.push(["add", B[j++]]);
    }
    while (i < n) out.push(["del", A[i++]]);
    while (j < m) out.push(["add", B[j++]]);
    return out;
  }
  function renderDiff() {
    const norm = (s) => s.split("\n").map((l) => ($("ignoreWs").checked ? l.replace(/\s+$/, "") : l));
    const a = $("a").value, b = $("b").value;
    if (!a && !b) { $("diff").innerHTML = `<div class="same">Paste two versions above to see what changed.</div>`; $("diffSum").textContent = ""; return; }
    const d = diff(norm(a), norm(b));
    if (!d) { $("diff").innerHTML = `<div class="same">These texts are too long to compare here (over ~2000 lines each).</div>`; return; }
    const adds = d.filter((x) => x[0] === "add").length, dels = d.filter((x) => x[0] === "del").length;
    $("diffSum").textContent = adds || dels ? `${adds} line${adds === 1 ? "" : "s"} added, ${dels} removed` : "No differences 🎉";
    const show = $("onlyChanges").checked ? d.filter((x) => x[0] !== "same") : d;
    $("diff").innerHTML = show.map(([k, l]) => `<div class="${k}">${esc(l) || " "}</div>`).join("");
  }
  let dt;
  ["a", "b"].forEach((id) => $(id).addEventListener("input", () => { clearTimeout(dt); dt = setTimeout(() => { renderDiff(); persist(); }, 250); }));
  ["ignoreWs", "onlyChanges"].forEach((id) => $(id).addEventListener("change", renderDiff));

  /* ---- tabs ---- */
  function showTab(name) {
    document.querySelectorAll("#tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === name));
    document.querySelectorAll(".panel").forEach((p) => { p.hidden = p.dataset.panel !== name; });
    if (name === "compare") renderDiff();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); });

  renderStats();
  /* connections */
  document.getElementById("sendText").addEventListener("click", (e) => TV.sendMenu(e.currentTarget, () => { const t = document.getElementById("text").value.trim(); return t ? { kind: "text", title: t.split("\n")[0].slice(0, 60), text: t } : null; }, ["text"]));
  TV.receive("troptext", (m) => {
    const t = m.text || (m.items || []).join("\n") || m.url || "";
    if (!t) return false;
    const el = document.getElementById("text"); el.value = t; el.dispatchEvent(new Event("input", { bubbles: true }));
  });

  $("proof").addEventListener("click", () => {
    const t = $("text").value.trim();
    if (!t) return TV.toast("Paste or type some text first");
    TV.askClaude(`Proofread this. Keep my language and tone. Give the corrected text first, then the changes as a short list.\n\n${t}`);
  });
})();
