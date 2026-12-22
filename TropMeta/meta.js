/* TropMeta: the strip that switches between the guides, and the progress on the front page. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const PAGES = [["index.html", "All guides"], ["geo.html", "GeoGuessr"], ["chess.html", "Chess"]];
  const here = location.pathname.split("/").pop() || "index.html";
  document.getElementById("mNav").innerHTML = `<div class="tv-segmented">${PAGES.map(([f, n]) =>
    `<a href="${f}"${f === here ? ' class="is-active" aria-current="page"' : ""}>${n}</a>`).join("")}</div>`;
  // each guide keeps its own data, under the name it had as a separate tool
  document.querySelectorAll("[data-progress]").forEach((el) => {
    const s = TV.load(el.dataset.progress, null) || {}, total = +el.dataset.total;
    const done = Math.min(total, Object.values(s.learned || {}).filter(Boolean).length);
    el.querySelector(".tv-progress").style.setProperty("--p", (done / total) * 100 + "%");
    el.querySelector(".n").textContent = `${done} of ${total} lessons learned`;
  });
})();
