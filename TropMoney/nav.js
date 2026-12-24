/* TropMoney: the strip that switches between the sections. Each section loads only its own code. */
(() => {
  "use strict";
  const PAGES = [["", "Start"], ["tally", "Tally"], ["split", "Split"], ["save", "Save\u200b"], ["budget", "Budget"], ["margin", "Margin"]];
  const here = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop();
  const nav = document.createElement("nav");
  nav.className = "c-nav";
  nav.setAttribute("aria-label", "TropMoney sections");
  nav.innerHTML = `<div class="tv-segmented">${PAGES.map(([p, n]) =>
    `<a href="../${p ? p + "/" : ""}"${p === here ? ' class="is-active" aria-current="page"' : ""}>${n}</a>`).join("")}</div>`;
  const main = document.querySelector("main.tv-tool-main");
  if (main) return main.prepend(nav);
  const top = document.querySelector("#app, header.topbar");
  nav.classList.add("c-nav--app");
  top.parentNode.insertBefore(nav, top);
})();
