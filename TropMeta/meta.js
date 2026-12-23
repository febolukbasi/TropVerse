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
  // every lesson can be turned into a short quiz in your own Claude chat
  document.querySelectorAll(".lesson").forEach((lesson) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tv-btn tv-btn--sm"; b.dataset.quizme = ""; b.textContent = "✦ Quiz me with Claude";
    b.style.marginTop = "12px";
    lesson.appendChild(b);
    b.addEventListener("click", () => {
      const text = lesson.innerText.replace(b.textContent, "").replace(/\n{2,}/g, "\n").slice(0, 4000);
      TV.askClaude(`Quiz me on this ${/chess/.test(here) ? "chess" : "GeoGuessr"} lesson: ask one question at a time, wait for my answer, then say if it was right. Five questions.\n\n${text}`);
    });
  });
})();
