/* TropCreator: the strip that switches between the sections. Each section loads only its own code. */
(() => {
  "use strict";
  const PAGES = [["", "Ideas"], ["studio", "Studio"], ["calendar", "Calendar"], ["money", "Money"], ["guide", "Guide"]];
  const last = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop();
  const here = PAGES.some(([p]) => p && p === last) ? last : "";
  const up = here ? "../" : "./";
  const nav = document.createElement("nav");
  nav.className = "c-nav";
  nav.setAttribute("aria-label", "TropCreator sections");
  nav.innerHTML = `<div class="tv-segmented">${PAGES.map(([p, n]) =>
    `<a href="${up}${p ? p + "/" : ""}"${p === here ? ' class="is-active" aria-current="page"' : ""}>${n}</a>`).join("")}</div>`;
  document.querySelector("main.tv-tool-main").prepend(nav);
})();
