/* TropVerse home page: every site from TropVerse.sites, search, recent and activity */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const sites = TV.sites.filter((s) => s.id !== "trophub");

  /* ---- greeting ---- */
  const h = new Date().getHours();
  $("greet").textContent = h < 6 ? "Up late?" : h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";

  /* ---- stats ---- */
  const act = TV.getActivity();
  const weekAgo = Date.now() - 7 * 864e5;
  const visitsWeek = act.filter((a) => a.t > weekAgo).length;
  const counts = {};
  act.forEach((a) => { counts[a.site] = (counts[a.site] || 0) + 1; });
  const fav = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const favSite = fav && TV.find(fav[0]);
  $("stats").innerHTML = `
    <div><b>${sites.length}</b><span>tools</span></div>
    <div><b>${TV.categories.length}</b><span>categories</span></div>
    <div><b>${visitsWeek}</b><span>things done this week</span></div>
    ${favSite ? `<div><b>${esc(favSite.name)}</b><span>your favourite</span></div>` : ""}`;

  /* ---- recent ---- */
  const seen = [];
  act.forEach((a) => { if (!seen.includes(a.site) && TV.find(a.site) && a.site !== "trophub") seen.push(a.site); });
  if (seen.length) {
    $("recentWrap").hidden = false;
    $("recent").innerHTML = seen.slice(0, 4).map((id) => {
      const s = TV.find(id);
      const last = act.find((a) => a.site === id);
      return `<a href="${TV.url(id)}" style="--c:${s.color}"><span class="tv-tile" aria-hidden="true">${esc(s.icon)}</span><span>${esc(s.name)}<small>${ago(last.t)}</small></span></a>`;
    }).join("");
  }

  /* ---- sites by category, with search ---- */
  function mark(text, q) {
    const safe = esc(text);
    if (!q) return safe;
    const i = text.toLowerCase().indexOf(q);
    if (i < 0) return safe;
    return esc(text.slice(0, i)) + `<mark class="hub-hit">${esc(text.slice(i, i + q.length))}</mark>` + esc(text.slice(i + q.length));
  }
  // extra words people might search for
  const TAGS = {
    tropyglot: "language youtube words vocabulary spanish french", tropcode: "programming python javascript java games learn",
    tropcards: "flashcards study memorise memorize spaced repetition anki quiz mandarin chinese japanese kana hiragana korean greek cyrillic russian vocabulary exam",
    trally: "list prices shopping wishlist pdf export spend", tropsplit: "bills group friends trip debt owe currency",
    tropsubs: "subscriptions netflix spotify bills monthly renewals calendar", tropsave: "savings goal budget piggy money plan",
    traveltropia: "trip holiday itinerary budget visa map", troppack: "packing list luggage suitcase holiday checklist",
    tropzone: "time zones clock meeting world utc", troppalette: "colours colors palette contrast wcag design",
    tralue: "css px rem em vw units design", troppix: "image photo resize crop compress jpg webp favicon instagram",
    tropqr: "qr code wifi link vcard", filetrop: "convert audio video mp3 mp4 wav jpg png gif",
    troppdf: "pdf merge combine split pages rotate images", troptext: "words count case clean compare diff replace base64",
    tropfit: "clothes outfits wardrobe closet fashion", tropfocus: "pomodoro timer focus tasks productivity study",
    tropchef: "recipe cooking kitchen grams cups oven shopping",
  };
  function render(q) {
    q = (q || "").trim().toLowerCase();
    let shown = 0;
    $("cats").innerHTML = TV.categories.map((cat) => {
      const list = sites.filter((s) => s.cat === cat && (!q || `${s.name} ${s.desc} ${s.cat} ${TAGS[s.id] || ""}`.toLowerCase().includes(q)));
      shown += list.length;
      if (!list.length) return "";
      return `<section class="hub-cat"><h2 class="hub-h2">${esc(cat)} <small>${list.length}</small></h2><div class="hub-grid">${list.map((s) => `
        <a class="hub-card" href="${TV.url(s.id)}" style="--c:${s.color}">
          <div class="hub-card__top"><span class="tv-tile" aria-hidden="true">${esc(s.icon)}</span><span class="hub-card__name">${mark(s.name, q)}</span>${s.isNew ? '<span class="hub-new">New</span>' : ""}</div>
          <p class="hub-card__desc">${mark(s.desc, q)}</p>
          <span class="hub-card__go">Open ${esc(s.name)} →</span>
        </a>`).join("")}</div></section>`;
    }).join("");
    $("none").hidden = shown > 0;
  }
  const q = $("q");
  q.addEventListener("input", () => render(q.value));
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const first = document.querySelector(".hub-card"); if (first) location.href = first.href; }
    if (e.key === "Escape") { q.value = ""; render(""); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
  });
  render("");

  /* ---- activity ---- */
  function ago(t) {
    const s = Math.round((Date.now() - t) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    const d = Math.round(s / 86400);
    return d === 1 ? "yesterday" : `${d} days ago`;
  }
  function renderFeed() {
    const items = TV.getActivity().filter((a) => TV.find(a.site)).slice(0, 25);
    $("feed").innerHTML = items.map((a) => {
      const s = TV.find(a.site);
      return `<li class="tv-item" style="--c:${s.color}"><span class="tv-tile" aria-hidden="true">${esc(s.icon)}</span>
        <div class="tv-item__main"><div class="tv-item__title" style="font-weight:600">${esc(a.action === "Visited" ? "Opened " + s.name : a.action)}${a.detail ? ` <span class="tv-muted">· ${esc(a.detail)}</span>` : ""}</div><div class="tv-item__meta">${esc(s.name)} · ${ago(a.t)}</div></div>
        <a class="tv-btn tv-btn--sm tv-btn--ghost" href="${TV.url(s.id)}">Open</a></li>`;
    }).join("");
    $("feedEmpty").hidden = items.length > 0;
    $("clearAct").hidden = !items.length;
  }
  $("clearAct").addEventListener("click", () => { if (confirm("Clear your recent activity?")) { TV.clearActivity(); renderFeed(); $("recentWrap").hidden = true; } });
  renderFeed();
})();
