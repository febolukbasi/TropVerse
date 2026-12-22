/* TropCreator guide: contents, search, and checklist ticks (kept in this browser). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const secs = [...document.querySelectorAll(".sec")];
  const TICKS = "tropcreator.ticks";

  secs.forEach((s) => {
    const a = document.createElement("a");
    a.className = "tv-chip"; a.href = "#" + s.id;
    a.textContent = s.querySelector("summary h2").textContent;
    a.addEventListener("click", () => { s.open = true; });
    $("toc").append(a);
  });
  const fromHash = () => { const s = secs.find((x) => "#" + x.id === location.hash); if (s) { s.open = true; s.scrollIntoView(); } };
  window.addEventListener("hashchange", fromHash);
  fromHash();

  const label = () => { $("all").textContent = secs.every((s) => s.open) ? "Close all" : "Open all"; };
  $("all").addEventListener("click", () => { const open = !secs.every((s) => s.open); secs.forEach((s) => { s.open = open; }); label(); });
  document.addEventListener("toggle", label, true);

  let before = null;
  $("find").addEventListener("input", () => {
    const q = $("find").value.trim().toLowerCase();
    if (q && !before) before = secs.map((s) => s.open);
    let hits = 0;
    secs.forEach((s, i) => {
      const hit = !q || s.textContent.toLowerCase().includes(q);
      s.hidden = !hit; hits += hit;
      if (q) s.open = hit; else if (before) s.open = before[i];
    });
    if (!q) before = null;
    $("toc").hidden = !!q;
    $("none").hidden = hits > 0;
  });

  let ticks = TV.load(TICKS, {}) || {};
  const lists = [...document.querySelectorAll("[data-list]")];
  lists.forEach((l) => l.querySelectorAll("input").forEach((box, i) => {
    box.checked = Array.isArray(ticks[l.dataset.list]) && ticks[l.dataset.list].includes(i);
  }));
  $("guide").addEventListener("change", () => {
    ticks = {};
    lists.forEach((l) => { ticks[l.dataset.list] = [...l.querySelectorAll("input")].flatMap((b, i) => (b.checked ? [i] : [])); });
    TV.save(TICKS, ticks);
  });
  $("reset").addEventListener("click", () => { lists.forEach((l) => l.querySelectorAll("input").forEach((b) => { b.checked = false; })); ticks = {}; TV.save(TICKS, ticks); });
})();
