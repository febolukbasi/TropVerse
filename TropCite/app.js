/* TropCite — APA and MLA citations. Data stays in this browser (localStorage "tropcite.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropcite.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { style: "apa", type: "web", items: [], ...state };
  const save = () => TV.save(KEY, state);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MLA_M = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  let authors = [{ l: "", f: "" }];
  function drawAuthors() {
    $("authors").innerHTML = authors.map((a, i) => `<div class="auth" data-i="${i}"><input class="tv-input" data-a="l" value="${esc(a.l)}" placeholder="Last name"><input class="tv-input" data-a="f" value="${esc(a.f)}" placeholder="First name(s)"><button class="tv-icon-btn" type="button" data-del aria-label="Remove author">✕</button></div>`).join("");
  }
  $("authors").addEventListener("input", (e) => { const i = +e.target.closest("[data-i]").dataset.i; authors[i][e.target.dataset.a] = e.target.value; update(); });
  $("authors").addEventListener("click", (e) => { if (!e.target.closest("[data-del]")) return; authors.splice(+e.target.closest("[data-i]").dataset.i, 1); if (!authors.length) authors.push({ l: "", f: "" }); drawAuthors(); update(); });
  $("addAuthor").addEventListener("click", () => { authors.push({ l: "", f: "" }); drawAuthors(); $("authors").querySelector(".auth:last-child input").focus(); });

  const it = (s) => `<i>${esc(s)}</i>`;
  const initials = (f) => f.trim().split(/[\s]+/).filter(Boolean).map((p) => p.split("-").map((x) => x[0].toUpperCase() + ".").join("-")).join(" ");
  const sentence = (t) => t; // keep the title as typed
  const dot = (s) => (/[.?!]$/.test(s.trim()) ? s.trim() : s.trim() + ".");
  function cleanDoi(d) { d = (d || "").trim(); if (!d) return ""; return d.startsWith("http") ? d : "https://doi.org/" + d.replace(/^doi:\s*/i, ""); }
  function apaAuthors(list, org) {
    const a = list.filter((x) => x.l.trim());
    if (!a.length) return org ? esc(org.trim()) : "";
    const one = (x) => `${esc(x.l.trim())}${x.f.trim() ? ", " + esc(initials(x.f)) : ""}`;
    if (a.length === 1) return one(a[0]);
    if (a.length <= 20) return a.slice(0, -1).map(one).join(", ") + ", &amp; " + one(a[a.length - 1]);
    return a.slice(0, 19).map(one).join(", ") + ", . . . " + one(a[a.length - 1]);
  }
  function mlaAuthors(list, org) {
    const a = list.filter((x) => x.l.trim());
    if (!a.length) return org ? esc(org.trim()) : "";
    const first = `${esc(a[0].l.trim())}${a[0].f.trim() ? ", " + esc(a[0].f.trim()) : ""}`;
    if (a.length === 1) return first;
    if (a.length === 2) return `${first}, and ${esc(a[1].f.trim() ? a[1].f.trim() + " " : "")}${esc(a[1].l.trim())}`;
    return `${first}, et al`;
  }
  function apaDate(d) { if (!d.year) return "(n.d.)"; return `(${esc(d.year)}${d.md && (d.type === "web" || d.type === "video") ? ", " + esc(d.md) : ""})`; }
  function mlaDate(d) {
    if (!d.year) return "";
    if (d.md) { const m = d.md.match(/([A-Za-z]+)\s*(\d{1,2})?/); if (m) { const mi = MONTHS.findIndex((x) => x.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3))); if (mi >= 0) return `${m[2] ? m[2] + " " : ""}${MLA_M[mi]} ${d.year}`; } }
    return d.year;
  }
  function mlaAccess(iso) { if (!iso) return ""; const [y, m, dd] = iso.split("-").map(Number); return `Accessed ${dd} ${MLA_M[m - 1]} ${y}.`; }
  const ordinal = (n) => { n = +n; const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  function format(d, style) {
    const A = style === "apa" ? apaAuthors(d.authors, d.org) : mlaAuthors(d.authors, d.org);
    const url = d.url ? esc(d.url.trim()) : "";
    const doi = cleanDoi(d.doi);
    if (style === "apa") {
      const lead = A ? `${dot(A)} ${apaDate(d)}.` : "";
      if (d.type === "book") { const t = it(sentence(d.title)) + (d.edition ? ` (${ordinal(d.edition)} ed.)` : ""); return A ? `${lead} ${dot(t)} ${d.publisher ? dot(esc(d.publisher)) : ""} ${esc(doi)}` : `${dot(t)} ${apaDate(d)}. ${d.publisher ? dot(esc(d.publisher)) : ""} ${esc(doi)}`; }
      if (d.type === "article") { const src = `${it(d.journal || "Journal")}${d.volume ? ", " + it(d.volume) : ""}${d.issue ? `(${esc(d.issue)})` : ""}${d.pages ? ", " + esc(d.pages.replace(/-/g, "–")) : ""}.`; return `${lead || `${dot(esc(d.title))} ${apaDate(d)}.`} ${A ? dot(esc(d.title)) : ""} ${src} ${esc(doi || d.url || "")}`; }
      if (d.type === "video") return `${lead} ${it(d.title)} [Video]. ${d.platform ? dot(esc(d.platform)) : ""} ${url}`;
      const siteSame = d.site && d.org && d.site.trim().toLowerCase() === d.org.trim().toLowerCase();
      return A ? `${lead} ${dot(it(d.title))} ${d.site && !siteSame ? dot(esc(d.site)) : ""} ${url}` : `${dot(it(d.title))} ${apaDate(d)}. ${d.site ? dot(esc(d.site)) : ""} ${url}`;
    }
    // MLA 9
    const lead = A ? dot(A) + " " : "";
    const dt = mlaDate(d);
    if (d.type === "book") return `${lead}${dot(it(d.title))} ${d.edition ? `${ordinal(d.edition)} ed., ` : ""}${d.publisher ? esc(d.publisher) + ", " : ""}${dt || "n.d."}.${doi ? " " + esc(doi) + "." : ""}`;
    if (d.type === "article") return `${lead}“${esc(dot(d.title))}” ${it(d.journal || "Journal")}${d.volume ? ", vol. " + esc(d.volume) : ""}${d.issue ? ", no. " + esc(d.issue) : ""}${dt ? ", " + dt : ""}${d.pages ? ", pp. " + esc(d.pages.replace(/–/g, "-")) : ""}.${doi ? " " + esc(doi) + "." : url ? " " + url + "." : ""}`;
    if (d.type === "video") return `${lead}“${esc(dot(d.title))}” ${it(d.platform || "YouTube")}${dt ? ", " + dt : ""}${url ? ", " + url : ""}.`;
    return `${lead}“${esc(dot(d.title))}” ${d.site ? it(d.site) + ", " : ""}${dt ? dt + ", " : ""}${url || ""}.${d.accessed ? " " + mlaAccess(d.accessed) : ""}`.replace(/, \./, ".");
  }
  function inText(d, style) {
    const a = d.authors.filter((x) => x.l.trim());
    let who = a.length === 0 ? (d.org || `“${d.title.split(" ").slice(0, 4).join(" ")}”`) : a.length === 1 ? a[0].l : a.length === 2 ? `${a[0].l} ${style === "apa" ? "&" : "and"} ${a[1].l}` : `${a[0].l} et al.`;
    if (style === "apa") return `(${esc(who)}, ${esc(d.year || "n.d.")})  ·  ${esc(who)} (${esc(d.year || "n.d.")})`;
    return `(${esc(who)}${d.pages ? " " + esc(d.pages.split(/[-–]/)[0]) : ""})`;
  }
  const tidy = (h) => h.replace(/\s+/g, " ").replace(/\s+\./g, ".").replace(/\.\./g, ".").trim();
  function data() {
    const f = $("form").elements;
    const g = (n) => (f[n] ? f[n].value.trim() : "");
    return { type: state.type, authors: authors.map((a) => ({ ...a })), org: g("org"), title: g("title"), year: g("year"), md: g("md"), site: g("site"), platform: g("platform"), publisher: g("publisher"), edition: g("edition"), journal: g("journal"), volume: g("volume"), issue: g("issue"), pages: g("pages"), doi: g("doi"), url: g("url"), accessed: g("accessed") };
  }
  function update() {
    const d = data();
    document.querySelectorAll("[data-for]").forEach((el) => { el.hidden = !el.dataset.for.split(" ").includes(state.type); });
    $("preview").innerHTML = d.title ? tidy(format(d, state.style)) : `<span class="tv-muted" style="font-family:var(--tv-font)">Type a title to see the reference.</span>`;
    $("intext").innerHTML = d.title ? `In the text: <code>${inText(d, state.style)}</code>` : "";
    const miss = [];
    if (!d.authors.some((a) => a.l.trim()) && !d.org) miss.push("author");
    if (!d.year) miss.push("year");
    if (d.type === "web" && !d.url) miss.push("URL");
    if (d.type === "book" && !d.publisher) miss.push("publisher");
    if (d.type === "article" && !d.journal) miss.push("journal");
    $("warn").textContent = d.title && miss.length ? `Missing: ${miss.join(", ")}. Add it if you can find it.` : "";
  }
  $("form").addEventListener("input", update);
  const seg = (id, v) => $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
  $("type").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.type = b.dataset.v; save(); seg("type", state.type); update(); } });
  $("style").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.style = b.dataset.v; save(); seg("style", state.style); update(); bib(); } });
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = data();
    if (!d.title) return;
    state.items.push({ id: uid(), ...d }); save(); bib();
    TV.toast("Added to your bibliography");
    TV.log("tropcite", "Cited", d.title);
  });
  $("clear").addEventListener("click", () => { $("form").reset(); authors = [{ l: "", f: "" }]; drawAuthors(); update(); });
  const sortKey = (d) => (d.authors.find((a) => a.l.trim())?.l || d.org || d.title).toLowerCase().replace(/^(the|a|an)\s+/, "");
  function bib() {
    $("bibTitle").textContent = state.style === "apa" ? "References" : "Works Cited";
    const list = state.items.slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
    $("bib").innerHTML = list.map((d) => `<li data-id="${d.id}"><div class="ref">${tidy(format(d, state.style))}</div><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del aria-label="Remove">✕</button></li>`).join("");
    $("bibEmpty").hidden = list.length > 0;
  }
  $("bib").addEventListener("click", (e) => { if (!e.target.closest("[data-del]")) return; state.items = state.items.filter((x) => x.id !== e.target.closest("[data-id]").dataset.id); save(); bib(); });
  $("clearAll").addEventListener("click", () => { if (state.items.length && confirm("Remove all references?")) { state.items = []; save(); bib(); } });
  async function copyHtml(html) {
    const text = html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    try {
      if (window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([`<div style="font-family:'Times New Roman';font-size:12pt">${html}</div>`], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]);
      else await navigator.clipboard.writeText(text);
      TV.toast("Copied with italics. Paste it into Word or Google Docs");
    } catch (err) { try { await navigator.clipboard.writeText(text); TV.toast("Copied (without italics)"); } catch (e2) { TV.toast("Couldn't copy"); } }
  }
  $("copyOne").addEventListener("click", () => { if (data().title) copyHtml(tidy(format(data(), state.style))); });
  $("copyAll").addEventListener("click", () => { if (!state.items.length) return; copyHtml(state.items.slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b))).map((d) => `<p style="padding-left:0.5in;text-indent:-0.5in;margin:0 0 6pt">${tidy(format(d, state.style))}</p>`).join("")); });
  window.TropCite = { format: (d, s) => tidy(format(d, s)), inText };
  drawAuthors(); seg("type", state.type); seg("style", state.style); update(); bib();
})();
