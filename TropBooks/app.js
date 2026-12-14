/* TropBooks — Reading list and yearly goal. Data stays in this browser (localStorage "tropbooks.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropbooks.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const COVERS = ["#e0a878", "#8fb4ff", "#ff9f9f", "#9fe07a", "#c3a6ff", "#ffd479", "#7fe3d0", "#f7a8c8", "#b0c7d6", "#ffb38a"];
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.books)) state = { books: [], goal: 12, tab: "reading", pages: {} };
  state.pages = state.pages || {};
  const save = () => TV.save(KEY, state);
  const year = new Date().getFullYear();
  const cover = (b) => COVERS[[...b.title].reduce((a, c) => a + c.charCodeAt(0), 0) % COVERS.length];
  const initials = (t) => t.replace(/^(the|a|an|de|het|een)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  function logPages(n) { if (n > 0) { const k = dayKey(); state.pages[k] = (state.pages[k] || 0) + n; } }
  function render() {
    const finishedThisYear = state.books.filter((b) => b.status === "done" && (b.finished || "").startsWith(String(year)));
    const days = (Date.now() - new Date(year, 0, 1)) / 864e5 + 1;
    const expect = (state.goal * days) / (new Date(year, 11, 31) - new Date(year, 0, 1) + 864e5) * 864e5;
    $("goalLbl").textContent = `${year} reading goal`;
    $("goalNum").textContent = `${finishedThisYear.length} / ${state.goal} books`;
    $("goalBar").style.setProperty("--p", `${Math.min(100, (finishedThisYear.length / state.goal) * 100)}%`);
    const diff = finishedThisYear.length - Math.floor(expect);
    $("goalPace").textContent = diff >= 0 ? `On track${diff > 0 ? `, ${diff} ahead` : ""} 📚` : `${-diff} behind schedule`;
    $("goal").value = state.goal;
    const week = Object.entries(state.pages).filter(([k]) => (Date.now() - parseDay(k)) / 864e5 < 7).reduce((a, [, v]) => a + v, 0);
    const pagesYear = Object.entries(state.pages).filter(([k]) => k.startsWith(String(year))).reduce((a, [, v]) => a + v, 0);
    $("kpis").innerHTML = `<div class="tv-kpi"><span>Reading now</span><b>${state.books.filter((b) => b.status === "reading").length}</b></div><div class="tv-kpi"><span>Finished in ${year}</span><b>${finishedThisYear.length}</b></div><div class="tv-kpi"><span>Pages this week</span><b>${week}</b></div><div class="tv-kpi"><span>Pages in ${year}</span><b>${pagesYear.toLocaleString()}</b></div>`;
    $("tabs").querySelectorAll("button").forEach((b) => { const n = state.books.filter((x) => x.status === b.dataset.v).length; b.setAttribute("aria-pressed", b.dataset.v === state.tab); b.innerHTML = `${{ reading: "Reading", want: "Want to read", done: "Finished", dropped: "Stopped" }[b.dataset.v]} <b style="opacity:.6;margin-left:4px">${n}</b>`; });
    const q = $("q").value.trim().toLowerCase();
    let list = state.books.filter((b) => b.status === state.tab && (!q || `${b.title} ${b.author} ${b.notes || ""}`.toLowerCase().includes(q)));
    if (state.tab === "done") list.sort((a, b) => ((b.finished || "") > (a.finished || "") ? 1 : -1));
    else list.sort((a, b) => b.added - a.added);
    let lastYear = "";
    $("shelf").innerHTML = list.map((b) => {
      let h = "";
      if (state.tab === "done") { const y = (b.finished || "").slice(0, 4) || "Unknown"; if (y !== lastYear) { lastYear = y; h = `<p class="yearh">${y}</p>`; } }
      const pct = b.pages ? Math.round((b.page / b.pages) * 100) : 0;
      return h + `<article class="book" data-id="${b.id}"><div class="cover" style="background:${cover(b)}">${esc(initials(b.title))}</div><div>
        <h3>${esc(b.title)}</h3><div class="by">${esc(b.author || "")}${b.pages ? ` · ${b.pages} pages` : ""}</div>
        ${b.status === "reading" && b.pages ? `<div class="tv-progress" style="--p:${pct}%"><i></i></div><span class="tv-small">page ${b.page} of ${b.pages} · ${pct}%${b.started ? ` · started ${parseDay(b.started).toLocaleDateString(undefined, { day: "numeric", month: "short" })}` : ""}</span>` : ""}
        ${b.status === "done" ? `<div class="stars" aria-label="Rating">${[1, 2, 3, 4, 5].map((s) => `<button type="button" class="${b.rating >= s ? "on" : ""}" data-rate="${s}" aria-label="${s} stars">★</button>`).join("")}</div><span class="tv-small">finished ${b.finished ? parseDay(b.finished).toLocaleDateString() : ""}${b.started && b.finished ? ` · took ${Math.max(1, Math.round((parseDay(b.finished) - parseDay(b.started)) / 864e5))} days` : ""}</span>` : ""}
        <div class="acts">
          ${b.status === "reading" ? `${b.pages ? `<input class="tv-input" type="number" min="0" max="${b.pages}" value="${b.page}" data-page aria-label="Current page"><button class="tv-btn tv-btn--sm" type="button" data-add="10">+10</button><button class="tv-btn tv-btn--sm" type="button" data-add="25">+25</button>` : ""}<button class="tv-btn tv-btn--sm tv-btn--primary" type="button" data-to="done">Finished!</button><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-to="dropped">Stop</button>` : ""}
          ${b.status === "want" || b.status === "dropped" ? `<button class="tv-btn tv-btn--sm tv-btn--primary" type="button" data-to="reading">Start reading</button>` : ""}
          ${b.status === "done" ? `<button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-to="reading">Read again</button>` : ""}
          <span class="tv-spacer"></span><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-notes>${b.notes ? "📝 Notes" : "Add notes"}</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-del aria-label="Delete">✕</button>
        </div>
        <textarea class="tv-textarea notes" data-n placeholder="Thoughts, favourite lines, what you want to remember…" ${b.showNotes ? "" : "hidden"}>${esc(b.notes || "")}</textarea>
      </div></article>`;
    }).join("");
    const E = { reading: ["Not reading anything right now", "Pick a book from “Want to read”, or add one."], want: ["Your list is empty", "Add books you want to read someday."], done: ["Nothing finished yet", "Books you finish land here, sorted by year."], dropped: ["No stopped books", "Life's too short for books you don't enjoy."] }[state.tab];
    $("emptyT").textContent = q ? "No matches" : E[0]; $("emptyS").textContent = q ? "" : E[1];
    $("empty").hidden = list.length > 0;
  }
  const find = (el) => state.books.find((b) => b.id === el.closest("[data-id]").dataset.id);
  $("shelf").addEventListener("click", (e) => {
    const card = e.target.closest("[data-id]");
    if (!card) return;
    const b = find(card);
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.add) { const old = b.page; b.page = Math.min(b.pages, b.page + +t.dataset.add); logPages(b.page - old); if (b.page >= b.pages) TV.toast("Last page! Mark it finished?"); }
    else if (t.dataset.to) {
      const to = t.dataset.to;
      if (to === "reading") { b.started = dayKey(); if (b.status === "done") b.page = 0; }
      if (to === "done") { if (b.pages) logPages(b.pages - b.page); b.page = b.pages || 0; b.finished = dayKey(); TV.toast(`🎉 Finished ${b.title}`); TV.log("tropbooks", "Finished a book", b.title); }
      b.status = to;
    }
    else if (t.dataset.rate) b.rating = b.rating === +t.dataset.rate ? 0 : +t.dataset.rate;
    else if (t.hasAttribute("data-notes")) b.showNotes = !b.showNotes;
    else if (t.hasAttribute("data-del")) { if (!confirm(`Remove “${b.title}”?`)) return; state.books = state.books.filter((x) => x !== b); }
    save(); render();
  });
  $("shelf").addEventListener("change", (e) => {
    if (!e.target.hasAttribute("data-page")) return;
    const b = find(e.target);
    const v = Math.max(0, Math.min(b.pages, parseInt(e.target.value, 10) || 0));
    logPages(v - b.page); b.page = v; save(); render();
  });
  $("shelf").addEventListener("input", (e) => { if (e.target.hasAttribute("data-n")) { find(e.target).notes = e.target.value.slice(0, 20000); save(); } });
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const b = { id: uid(), title: f.btitle.value.trim(), author: f.bauthor.value.trim(), pages: parseInt(f.bpages.value, 10) || 0, page: 0, status: f.bstatus.value, rating: 0, notes: "", added: Date.now() };
    if (!b.title) return;
    if (b.status === "reading") b.started = dayKey();
    if (b.status === "done") { b.finished = dayKey(); b.page = b.pages; }
    state.books.push(b); state.tab = b.status; save();
    e.target.reset(); render();
  });
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { state.tab = b.dataset.v; save(); render(); } });
  $("q").addEventListener("input", render);
  $("goal").addEventListener("change", () => { const v = parseInt($("goal").value, 10); if (v > 0) { state.goal = Math.min(500, v); save(); render(); } });
  $("csvBtn").addEventListener("click", () => {
    const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    TV.download("books.csv", "﻿title,author,status,pages,rating,started,finished,notes\r\n" + state.books.map((b) => [b.title, b.author, b.status, b.pages || "", b.rating || "", b.started || "", b.finished || "", b.notes || ""].map(cell).join(",")).join("\r\n"), "text/csv");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropbooks-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.books)) throw 0; state = { goal: 12, tab: "reading", pages: {}, ...j }; save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropBooks backup"); }
  });
  render();
})();
