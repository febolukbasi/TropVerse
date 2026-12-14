/* TropSnip — Text snippets ready to copy. Data stays in this browser (localStorage "tropsnip.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropsnip.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.snips)) state = { snips: [
    { id: uid(), title: "Running late", text: "Hi {name}, I'm running about {minutes} minutes late. Sorry!", tag: "personal", pinned: true, uses: 0 },
    { id: uid(), title: "Email sign-off", text: "Kind regards,\n\n{your name}", tag: "work", pinned: false, uses: 0 },
    { id: uid(), title: "Meeting notes template", text: "Meeting {weekday} {date}\n\nPeople:\nDecisions:\n- \nTo do:\n- [ ] ", tag: "work", pinned: false, uses: 0 },
  ] };
  const save = () => TV.save(KEY, state);
  let tag = "", editing = null, filling = null;
  const VAR = /\{([^{}\n]{1,30})\}/g;
  const AUTO = { date: () => new Date().toLocaleDateString(), time: () => new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }), weekday: () => new Date().toLocaleDateString(undefined, { weekday: "long" }), today: () => new Date().toLocaleDateString() };
  const vars = (t) => [...new Set([...t.matchAll(VAR)].map((m) => m[1].trim()).filter((v) => !AUTO[v.toLowerCase()]))];
  const fillText = (t, vals) => t.replace(VAR, (m, v) => { const k = v.trim(); return AUTO[k.toLowerCase()] ? AUTO[k.toLowerCase()]() : vals && vals[k] != null && vals[k] !== "" ? vals[k] : m; });
  function render() {
    const q = $("q").value.trim().toLowerCase();
    const tags = [...new Set(state.snips.map((s) => s.tag).filter(Boolean))].sort();
    if (tag && !tags.includes(tag)) tag = "";
    $("tags").innerHTML = tags.length ? [`<button class="tv-chip" type="button" data-tag="" aria-pressed="${!tag}">All</button>`, ...tags.map((t) => `<button class="tv-chip" type="button" data-tag="${esc(t)}" aria-pressed="${tag === t}">#${esc(t)}</button>`)].join("") : "";
    $("tagList").innerHTML = tags.map((t) => `<option value="${esc(t)}">`).join("");
    const list = state.snips.filter((s) => (!tag || s.tag === tag) && (!q || `${s.title} ${s.text} ${s.tag}`.toLowerCase().includes(q))).sort((a, b) => (b.pinned - a.pinned) || (b.uses - a.uses) || a.title.localeCompare(b.title));
    $("list").innerHTML = list.map((s) => {
      const vs = vars(s.text);
      return `<article class="sn" data-id="${s.id}"><div class="sn__top"><b>${s.pinned ? '<span class="pin">📌</span> ' : ""}${esc(s.title)}</b>${s.tag ? `<span class="small-tag">#${esc(s.tag)}</span>` : ""}</div>
        <pre>${esc(s.text).replace(/\{([^{}\n]{1,30})\}/g, '<span class="var">{$1}</span>')}</pre>
        ${filling === s.id ? `<div class="fill">${vs.map((v) => `<label class="tv-field"><span class="tv-label">${esc(v)}</span><input class="tv-input" data-var="${esc(v)}"></label>`).join("")}<button class="tv-btn tv-btn--primary tv-btn--sm" type="button" data-act="copyfill">Copy filled in</button></div>` : ""}
        <div class="acts"><button class="tv-btn tv-btn--sm tv-btn--primary" type="button" data-act="copy">${vs.length ? "Fill in & copy" : "Copy"}</button><span class="tv-spacer"></span>
          <button class="tv-icon-btn" type="button" data-act="pin" aria-label="Pin" title="Pin">📌</button><button class="tv-icon-btn" type="button" data-act="edit" aria-label="Edit">✎</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="del" aria-label="Delete">✕</button></div></article>`;
    }).join("");
    $("empty").hidden = list.length > 0;
    if (filling) { const f = $("list").querySelector(`[data-id="${filling}"] [data-var]`); if (f) f.focus(); }
  }
  async function copy(s, text) {
    try { await navigator.clipboard.writeText(text); s.uses = (s.uses || 0) + 1; save(); TV.toast(`Copied “${s.title}”`); TV.log("tropsnip", "Copied a snippet", s.title); }
    catch (e) { TV.toast("Couldn't copy here"); }
  }
  $("list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const s = state.snips.find((x) => x.id === b.closest("[data-id]").dataset.id);
    const a = b.dataset.act;
    if (a === "copy") { if (vars(s.text).length) { filling = filling === s.id ? null : s.id; render(); } else copy(s, fillText(s.text)); return; }
    if (a === "copyfill") {
      const vals = {};
      b.closest(".fill").querySelectorAll("[data-var]").forEach((i) => { vals[i.dataset.var] = i.value; });
      copy(s, fillText(s.text, vals)); filling = null; render(); return;
    }
    if (a === "pin") s.pinned = !s.pinned;
    if (a === "del") { if (!confirm(`Delete “${s.title}”?`)) return; state.snips = state.snips.filter((x) => x !== s); }
    if (a === "edit") {
      editing = s.id;
      const f = $("form").elements;
      f.stitle.value = s.title; f.stext.value = s.text; f.stag.value = s.tag || "";
      $("fTitle").textContent = "Edit snippet"; $("saveBtn").textContent = "Save changes"; $("cancel").hidden = false;
      f.stext.focus();
      return;
    }
    save(); render();
  });
  $("list").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.var != null) { e.preventDefault(); const btn = e.target.closest(".fill").querySelector('[data-act="copyfill"]'); const ins = [...e.target.closest(".fill").querySelectorAll("[data-var]")]; const i = ins.indexOf(e.target); if (i < ins.length - 1) ins[i + 1].focus(); else btn.click(); } });
  function resetForm() { editing = null; $("form").reset(); $("fTitle").textContent = "New snippet"; $("saveBtn").textContent = "Save snippet"; $("cancel").hidden = true; }
  $("cancel").addEventListener("click", resetForm);
  $("newBtn").addEventListener("click", () => { resetForm(); $("form").elements.stitle.focus(); });
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const d = { title: f.stitle.value.trim().slice(0, 60), text: f.stext.value.slice(0, 20000), tag: f.stag.value.trim().toLowerCase().replace(/^#/, "").slice(0, 24) };
    if (!d.title || !d.text.trim()) return;
    if (editing) Object.assign(state.snips.find((x) => x.id === editing), d);
    else state.snips.push({ id: uid(), ...d, pinned: false, uses: 0 });
    save(); resetForm(); render();
    TV.toast("Saved");
  });
  $("tags").addEventListener("click", (e) => { const b = e.target.closest("[data-tag]"); if (b) { tag = b.dataset.tag; render(); } });
  $("q").addEventListener("input", render);
  $("q").addEventListener("keydown", (e) => { if (e.key === "Enter") { const first = $("list").querySelector('[data-act="copy"]'); if (first) first.click(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "/" && !/input|textarea|select/i.test(e.target.tagName)) { e.preventDefault(); $("q").focus(); } });
  $("backupBtn").addEventListener("click", () => TV.download(`tropsnip-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.snips)) throw 0; const have = new Set(state.snips.map((s) => s.id)); let n = 0; j.snips.forEach((s) => { if (s && s.title && typeof s.text === "string" && !have.has(s.id)) { state.snips.push({ pinned: false, uses: 0, ...s, id: s.id || uid() }); n++; } }); save(); render(); TV.toast(`Imported ${n}`); }
    catch (err) { TV.toast("That file isn't a TropSnip backup"); }
  });
  window.TropSnip = { fillText, vars };
  render();
})();
