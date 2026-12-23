/* TropNotes — Quick notes with Markdown. Data stays in this browser (localStorage "tropnotes.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropnotes.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.notes)) state = { notes: [], current: null, mode: "edit" };
  state.notes = state.notes.filter((n) => n && n.id && typeof n.text === "string");
  const save = () => TV.save(KEY, state);
  const WELCOME = "# Welcome to TropNotes\n\nNotes save automatically while you type.\n\n## Things you can do\n- [x] Write a note\n- [ ] Tick this box in **Read** mode\n- [ ] Pin important notes with 📌\n\nUse `#`, `##` and `###` for headings, **bold**, *italic*, `code`, > quotes and [links](https://example.com).\n\n---\nPress **Alt+N** for a new note.";
  if (!state.notes.length) state.notes.push({ id: uid(), text: WELCOME, pinned: false, created: Date.now(), updated: Date.now() });
  if (!state.notes.find((n) => n.id === state.current)) state.current = state.notes[0].id;
  const cur = () => state.notes.find((n) => n.id === state.current);
  const titleOf = (t) => (t.split("\n").find((l) => l.trim()) || "Untitled").replace(/^#+\s*/, "").trim().slice(0, 80) || "Untitled";
  const snippetOf = (t) => t.split("\n").filter((l) => l.trim()).slice(1).join(" ").replace(/[#>*`_~\[\]]/g, "").slice(0, 90);

  /* ---- tiny, safe Markdown ---- */
  function inline(s) {
    return s.split(/(`[^`]+`)/g).map((part) => {
      if (/^`[^`]+`$/.test(part)) return `<code>${esc(part.slice(1, -1))}</code>`;
      let h = esc(part);
      h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
      h = h.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, (m, pre, u) => `${pre}<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
      h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<strong>$1</strong>");
      h = h.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>").replace(/(^|\W)_([^_\s][^_]*)_(?=\W|$)/g, "$1<em>$2</em>");
      h = h.replace(/~~([^~]+)~~/g, "<del>$1</del>");
      h = h.replace(/\[\[([^\]]{1,80})\]\]/g, (m, t) => { const hit = state.notes.find((n) => titleOf(n.text).toLowerCase() === t.trim().toLowerCase()); return `<a href="#" class="wiki${hit ? "" : " missing"}" data-wiki="${t.trim()}" title="${hit ? "Open note" : "Click to create this note"}">${t}</a>`; });
      h = h.replace(/(^|[\s(])#([\p{L}\p{N}_-]{2,30})/gu, (m, pre, t) => `${pre}<a href="#" class="tag" data-tag="${t.toLowerCase()}">#${t}</a>`);
      return h;
    }).join("");
  }
  function md(src) {
    const lines = src.replace(/\r/g, "").split("\n");
    const out = [];
    let list = null, para = [], code = null;
    const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
    const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
    const openList = (t) => { if (list !== t) { closeList(); out.push(`<${t}>`); list = t; } };
    lines.forEach((line, i) => {
      if (code !== null) {
        if (/^```/.test(line)) { out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`); code = null; }
        else code.push(line);
        return;
      }
      if (/^```/.test(line)) { flushPara(); closeList(); code = []; return; }
      let m;
      if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flushPara(); closeList(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); return; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { flushPara(); closeList(); out.push("<hr>"); return; }
      if ((m = line.match(/^\s*[-*+]\s+\[( |x|X)\]\s+(.*)$/))) {
        flushPara(); openList("ul");
        const on = m[1] !== " ";
        out.push(`<li class="task ${on ? "done" : ""}"><label><input type="checkbox" data-line="${i}" ${on ? "checked" : ""}>${inline(m[2])}</label></li>`);
        return;
      }
      if ((m = line.match(/^\s*[-*+]\s+(.*)$/))) { flushPara(); openList("ul"); out.push(`<li>${inline(m[1])}</li>`); return; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); openList("ol"); out.push(`<li>${inline(m[1])}</li>`); return; }
      if ((m = line.match(/^>\s?(.*)$/))) { flushPara(); closeList(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); return; }
      if (!line.trim()) { flushPara(); closeList(); return; }
      closeList();
      para.push(line);
    });
    if (code !== null) out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
    flushPara(); closeList();
    return out.join("\n");
  }

  const src = $("src"), prev = $("prev");
  function when(t) {
    const d = new Date(t), now = new Date();
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined });
  }
  const tagsOf = (t) => [...new Set([...String(t).matchAll(/(^|[\s(])#([\p{L}\p{N}_-]{2,30})/gu)].map((m) => m[2].toLowerCase()))];
  let tagFilter = "";
  function renderTags() {
    const counts = {};
    state.notes.forEach((n) => tagsOf(n.text).forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    const all = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 30);
    if (tagFilter && !counts[tagFilter]) tagFilter = "";
    $("tags").innerHTML = all.length ? all.map(([t, c]) => `<button type="button" data-ftag="${esc(t)}" aria-pressed="${t === tagFilter}">#${esc(t)} <span style="opacity:.6">${c}</span></button>`).join("") : "";
  }
  function renderList() {
    const q = $("search").value.trim().toLowerCase();
    const sorters = { updated: (a, b) => b.updated - a.updated, created: (a, b) => (b.created || 0) - (a.created || 0), title: (a, b) => titleOf(a.text).localeCompare(titleOf(b.text)) };
    renderTags();
    const list = state.notes.filter((n) => (!q || n.text.toLowerCase().includes(q)) && (!tagFilter || tagsOf(n.text).includes(tagFilter)))
      .sort((a, b) => (b.pinned - a.pinned) || sorters[state.sort || "updated"](a, b));
    $("list").innerHTML = list.map((n) => `<li><button type="button" class="nitem" data-id="${n.id}" aria-current="${n.id === state.current}"><b translate="no">${n.pinned ? "📌 " : ""}${esc(titleOf(n.text))}</b><span>${when(n.updated)} · <span translate="no">${esc(snippetOf(n.text)) || "Empty note"}</span></button></li>`).join("") ||
      `<li class="tv-small" style="padding:8px">No note contains “${esc(q)}”.</li>`;
    $("count").textContent = `${state.notes.length} note${state.notes.length === 1 ? "" : "s"}`;
  }
  function renderPreview() { prev.innerHTML = md(src.value) || `<p class="tv-muted">Nothing to show yet.</p>`; }
  function renderMeta() {
    const n = cur();
    const words = (n.text.match(/[\p{L}\p{N}']+/gu) || []).length;
    const done = (n.text.match(/^\s*[-*] \[x\]/gim) || []).length, boxes = (n.text.match(/^\s*[-*] \[[ x]\]/gim) || []).length;
    $("meta").textContent = `${words} word${words === 1 ? "" : "s"}${words > 200 ? ` · ${Math.ceil(words / 230)} min read` : ""}${boxes ? ` · ${done}/${boxes} done` : ""} · saved ${when(n.updated)}`;
    $("pinBtn").classList.toggle("pin-on", !!n.pinned);
    $("pinBtn").setAttribute("aria-pressed", !!n.pinned);
  }
  function applyMode() {
    const m = state.mode;
    $("mode").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
    src.hidden = m === "view";
    prev.hidden = m === "edit";
    $("ebody").classList.toggle("split", m === "split");
    if (m !== "edit") renderPreview();
  }
  function open(id, focus) {
    state.current = id;
    save();
    src.value = cur().text;
    renderList(); renderMeta(); applyMode();
    $("wrap").classList.add("is-editing");
    if (focus && state.mode !== "view") { src.focus(); src.setSelectionRange(src.value.length, src.value.length); }
  }
  let timer = null;
  src.addEventListener("input", () => {
    const n = cur();
    n.text = src.value;
    n.updated = Date.now();
    clearTimeout(timer);
    timer = setTimeout(() => { save(); renderList(); renderMeta(); }, 250);
    if (state.mode === "split") renderPreview();
  });
  src.addEventListener("keydown", (e) => {
    // keep lists going on Enter
    if (e.key === "Enter" && !e.shiftKey) {
      const s = src.selectionStart;
      const lineStart = src.value.lastIndexOf("\n", s - 1) + 1;
      const line = src.value.slice(lineStart, s);
      const m = line.match(/^(\s*)([-*+] \[[ xX]\] |[-*+] |(\d+)[.)] )(.*)$/);
      if (m) {
        e.preventDefault();
        if (!m[4].trim()) { src.setRangeText("", lineStart, s, "end"); }
        else {
          const bullet = m[3] ? `${+m[3] + 1}. ` : m[2].replace(/\[[xX]\]/, "[ ]");
          src.setRangeText("\n" + m[1] + bullet, s, src.selectionEnd, "end");
        }
        src.dispatchEvent(new Event("input"));
      }
    }
    if (e.key === "Tab") { e.preventDefault(); src.setRangeText("  ", src.selectionStart, src.selectionEnd, "end"); src.dispatchEvent(new Event("input")); }
  });
  prev.addEventListener("change", (e) => {
    const i = e.target.dataset.line;
    if (i == null) return;
    const lines = src.value.split("\n");
    lines[+i] = lines[+i].replace(/\[( |x|X)\]/, e.target.checked ? "[x]" : "[ ]");
    src.value = lines.join("\n");
    src.dispatchEvent(new Event("input"));
    renderPreview();
  });
  $("list").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) open(b.dataset.id, true); });
  $("search").addEventListener("input", renderList);
  function template(kind, title) {
    const d = new Date(), date = d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return {
      daily: `# ${date}\n\n## Top 3 today\n- [ ] \n- [ ] \n- [ ] \n\n## Notes\n\n\n## Grateful for\n- \n\n#daily`,
      meeting: `# Meeting: \n${date}\n\n**Who:** \n\n## Agenda\n- \n\n## Notes\n\n\n## Decisions\n- \n\n## Actions\n- [ ] Who · what · when\n\n#meeting`,
      todo: `# To do\n\n- [ ] \n- [ ] \n- [ ] \n\n#todo`,
      idea: `# Idea: \n\n**The problem:** \n\n**The idea:** \n\n**Why it could work:** \n\n**First small step:** \n- [ ] \n\n#idea`,
      recipe: `# Recipe: \n\nServes: · Time: \n\n## Ingredients\n- \n\n## Steps\n1. \n\n#recipe`,
      book: `# Book: \n\n**Author:** \n**Started:** ${d.toLocaleDateString()}\n\n## Big ideas\n- \n\n## Quotes\n> \n\n## What I'll do differently\n- \n\n#book`,
    }[kind] || (title ? `# ${title}\n\n` : "");
  }
  function newNote(kind, title) {
    const n = { id: uid(), text: typeof kind === "string" ? template(kind, title) : "", pinned: false, created: Date.now(), updated: Date.now() };
    state.notes.push(n);
    TV.log("tropnotes", "Made a note", "");
    $("search").value = "";
    if (state.mode === "view") state.mode = "edit";
    open(n.id, true);
  }
  $("newBtn").addEventListener("click", () => newNote());
  $("todayBtn").addEventListener("click", () => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const hit = state.notes.find((n) => n.created >= +start && /#daily\b/.test(n.text));
    if (hit) { $("search").value = ""; open(hit.id, true); } else newNote("daily");
  });
  $("tpl").addEventListener("change", () => { const k = $("tpl").value; $("tpl").value = ""; if (k) newNote(k); });
  $("sort").value = state.sort || "updated";
  $("sort").addEventListener("change", () => { state.sort = $("sort").value; save(); renderList(); });
  $("tags").addEventListener("click", (e) => { const b = e.target.closest("[data-ftag]"); if (!b) return; tagFilter = tagFilter === b.dataset.ftag ? "" : b.dataset.ftag; renderList(); });
  prev.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tag]"); if (t) { e.preventDefault(); tagFilter = t.dataset.tag; $("search").value = ""; renderList(); return; }
    const w = e.target.closest("[data-wiki]"); if (w) { e.preventDefault(); const hit = state.notes.find((n) => titleOf(n.text).toLowerCase() === w.dataset.wiki.toLowerCase()); if (hit) open(hit.id, true); else newNote("", w.dataset.wiki); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "n" || e.key === "N")) { e.preventDefault(); newNote(); }
    if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); save(); TV.toast("Saved"); }
  });
  $("mode").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) { state.mode = b.dataset.mode; save(); applyMode(); } });
  $("pinBtn").addEventListener("click", () => { const n = cur(); n.pinned = !n.pinned; save(); renderList(); renderMeta(); });
  $("copyBtn").addEventListener("click", async () => { try { await navigator.clipboard.writeText(src.value); TV.toast("Copied"); } catch (e) { TV.toast("Couldn't copy here"); } });
  $("mdBtn").addEventListener("click", () => TV.download(`${titleOf(src.value).replace(/[^\p{L}\p{N} _-]+/gu, "").trim() || "note"}.md`, src.value, "text/markdown"));
  $("delBtn").addEventListener("click", () => {
    const n = cur();
    if (n.text.trim() && !confirm(`Delete “${titleOf(n.text)}”?`)) return;
    state.notes = state.notes.filter((x) => x !== n);
    if (!state.notes.length) state.notes.push({ id: uid(), text: "", pinned: false, created: Date.now(), updated: Date.now() });
    const next = state.notes.slice().sort((a, b) => b.updated - a.updated)[0];
    open(next.id);
    TV.toast("Note deleted");
  });
  $("backBtn").addEventListener("click", () => { $("wrap").classList.remove("is-editing"); renderList(); });
  $("backupBtn").addEventListener("click", () => TV.download(`tropnotes-${dayKey()}.json`, JSON.stringify({ app: "tropnotes", notes: state.notes }, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    let added = 0;
    for (const f of files) {
      const text = await f.text();
      if (/\.json$/i.test(f.name)) {
        try {
          const j = JSON.parse(text);
          (j.notes || []).filter((n) => n && typeof n.text === "string").forEach((n) => {
            if (!state.notes.some((x) => x.id === n.id)) { state.notes.push({ id: n.id || uid(), text: n.text, pinned: !!n.pinned, created: n.created || Date.now(), updated: n.updated || Date.now() }); added++; }
          });
        } catch (err) { TV.toast(`${f.name} isn't a TropNotes backup`); }
      } else { state.notes.push({ id: uid(), text, pinned: false, created: Date.now(), updated: f.lastModified || Date.now() }); added++; }
    }
    save(); renderList();
    TV.toast(`Imported ${added} note${added === 1 ? "" : "s"}`);
  });
  window.addEventListener("beforeunload", save);
  /* connections: send this note to other tools, receive things from them, open a note from a link */
  $("sendBtn").addEventListener("click", (e) => {
    const n = cur(); if (!n) return;
    TV.sendMenu(e.currentTarget, () => {
      const lines = n.text.split("\n");
      const items = lines.map((l) => l.replace(/^\s*[-*+]\s*(\[[ x]\]\s*)?|^\s*\d+[.)]\s*/i, "").trim()).filter((l, i) => l && !/^#/.test(lines[i].trim()) && /^\s*([-*+]|\d+[.)])\s/.test(lines[i]));
      return { kind: "text", title: titleOf(n.text), text: n.text.replace(/^#\s.*\n+/, ""), items: items.length ? items : undefined };
    }, ["text", "items"]);
  });
  $("tidyBtn").addEventListener("click", () => {
    const n = state.notes.find((x) => x.id === state.current);
    if (!n || !n.text.trim()) return TV.toast("Write something first");
    TV.askClaude(`Tidy this note: fix spelling, add clear headings and lists, keep every fact and keep its language. Reply with only the note in Markdown.\n\n${n.text}`);
  });
  TV.receive("tropnotes", (m) => {
    const body = m.kind === "items" || (m.items && !m.text) ? (m.items || []).map((x) => `- [ ] ${x}`).join("\n") : m.url && !m.text ? m.url : m.text || "";
    const from = TV.find(m.from);
    const text = `# ${m.title || "From " + (from ? from.name : "TropVerse")}\n\n${body}${from && from.id !== "trophub" ? `\n\n_From ${from.name}, ${new Date(m.t).toLocaleDateString()}_` : ""}`;
    const note = { id: uid(), text, pinned: false, created: Date.now(), updated: Date.now() };
    state.notes.unshift(note); state.current = note.id; save();
  });
  const fromHash = () => { const h = location.hash.match(/#note=([\w-]+)/); if (h && state.notes.some((n) => n.id === h[1])) { state.current = h[1]; history.replaceState(null, "", location.pathname); return true; } return false; };
  fromHash();
  window.addEventListener("hashchange", () => { if (fromHash()) { open(state.current); renderList(); } });
  window.TropNotes = { md };
  open(state.current);
  $("wrap").classList.remove("is-editing");
})();
