/* TropVerse themes window: pick colours, a logo animation and a profile frame. You unlock them by levelling up.
   Opened by TropVerse.openThemes(). The lists and drawings are in tropverse.js (SKINS, logoMark, FRAMES),
   the moving parts in tropverse.css. A locked one can be tried on: it is shown but not saved. */
(function () {
  "use strict";
  if (window.TropThemes || !window.TropVerse) return;
  const TV = window.TropVerse, esc = TV.esc, KINDS = [["color", "Colours"], ["logo", "Logo animation"], ["frame", "Profile frame"]];

  /* every rule starts with .tv-th:not(#x), so a tool's own button styles can't change this window */
  const CSS = `
& { width: min(720px, calc(100vw - 24px)); max-width: none; max-height: calc(100dvh - 24px); margin: auto; padding: 0; border: 1px solid var(--tv-line-strong); border-radius: 24px; background: var(--tv-surface); color: var(--tv-text); box-shadow: var(--tv-shadow-lg); font: 400 15px/1.5 var(--tv-font); letter-spacing: normal; text-align: left; overflow: hidden auto; overscroll-behavior: contain; }
&::backdrop { background: rgba(4, 8, 10, .5); }
& * { box-sizing: border-box; }
& .t-in { padding: 22px; display: grid; gap: 22px; grid-template-columns: minmax(0, 1fr); }
& .t-x { position: absolute; top: 14px; right: 14px; width: 36px; height: 36px; min-width: 0; min-height: 0; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--tv-raised); color: var(--tv-text-2); cursor: pointer; padding: 0; margin: 0; }
& .t-x:hover { background: var(--tv-hover); color: var(--tv-text); }
& h2 { margin: 0 0 4px; padding: 0 44px 0 0; font: 800 22px/1.25 var(--tv-font); letter-spacing: -.02em; color: var(--tv-text); }
& h3 { margin: 0 0 10px; font: 700 15px/1.4 var(--tv-font); letter-spacing: 0; text-transform: none; color: var(--tv-text); }
& p { margin: 0; font-size: 14px; color: var(--tv-text-2); max-width: none; }
& .t-grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(122px, 1fr)); }
& .t-item { position: relative; display: grid; gap: 8px; justify-items: center; align-content: start; width: 100%; min-width: 0; height: auto; margin: 0; padding: 12px 8px 10px; border: 1.5px solid var(--tv-line); border-radius: 16px; background: var(--tv-raised); color: var(--tv-text); font: 600 14px/1.25 var(--tv-font); letter-spacing: 0; text-transform: none; text-align: center; cursor: pointer; box-shadow: none; }
& .t-item:hover { background: var(--tv-hover); }
& .t-item[aria-pressed="true"] { border-color: var(--tv-accent); box-shadow: 0 0 0 1px var(--tv-accent); }
& .t-item.is-try { border-style: dashed; border-color: var(--tv-accent); }
& .t-item small { display: flex; align-items: center; gap: 4px; margin-top: -4px; font: 500 12.5px/1.3 var(--tv-font); color: var(--tv-text-2); }
& .t-item[aria-pressed="true"] small { color: var(--tv-accent); font-weight: 700; }
& .is-locked:not(.is-try) .t-pic { opacity: .6; }
& .t-pic { display: grid; place-items: center; width: 100%; height: 66px; }
& .t-col { position: relative; width: 100%; height: 66px; border-radius: 10px; border: 1px solid; overflow: hidden; }
& .t-col i { position: absolute; display: block; border-radius: 5px; }
& .t-pic .tv-logo { width: 60px; height: 60px; transform: none; }
& .t-pic .tv-avatar { width: 46px; height: 46px; font-size: 20px; }
& label.t-own { display: flex; gap: 10px; align-items: center; margin: 12px 0 0; min-height: 32px; font: 500 14.5px/1.35 var(--tv-font); color: var(--tv-text); cursor: pointer; }
& label.t-own input { width: 20px; height: 20px; margin: 0; flex: none; accent-color: var(--tv-accent); }
& .t-try { position: sticky; bottom: 0; display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 12px 22px calc(12px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid var(--tv-line-strong); background: var(--tv-surface); }
& .t-try[hidden] { display: none; }
& .t-try p { color: var(--tv-text); }
& .t-b { flex: none; min-height: 40px; margin: 0; padding: 0 14px; border: 0; border-radius: 12px; background: var(--tv-accent); color: var(--tv-accent-ink); font: 700 14px/1.2 var(--tv-font); letter-spacing: 0; text-transform: none; cursor: pointer; }
& button:focus-visible, & input:focus-visible { outline: 2px solid var(--tv-accent); outline-offset: 2px; }
@media (max-width: 480px) { & .t-in { padding: 18px 16px; } & .t-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } & .t-item { font-size: 13px; padding: 10px 6px; } & .t-try { padding-left: 16px; padding-right: 16px; } }`;
  const style = document.createElement("style");
  style.textContent = CSS.replace(/&/g, ".tv-th:not(#x)");
  document.head.appendChild(style);

  const box = document.createElement("dialog");
  box.className = "tv-th"; box.setAttribute("aria-labelledby", "tvThH");
  document.body.appendChild(box);
  const $ = (s) => box.querySelector(s);
  const LOCK = '<svg width="11" height="12" viewBox="0 0 11 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="1" y="5" width="9" height="6" rx="1.6" fill="currentColor" stroke="none"/><path d="M3 5V3.4a2.5 2.5 0 0 1 5 0V5"/></svg>';
  const HOUSE = { dark: ["#0e1215", "#151b20", "#26313a", "#d9e2de"], light: ["#f2f5f4", "#ffffff", "#dfe6e3", "#14201c"] };
  const num = (n) => n.toLocaleString("en");
  let trying = null; // { kind, id }

  // a tiny page in the theme's own colours
  function swatch(g) {
    const mode = TV.getTheme(), t = TV.skinTokens(g.id, mode);
    const [bg, card, line, text] = t ? ["bg", "surface", "line-strong", "text"].map((k) => t["--tv-" + k]) : HOUSE[mode];
    const deep = (c) => (mode === "light" ? `color-mix(in oklab, ${c} 62%, #000)` : c), a = deep(g.a || "#5bb5a2"), b = deep(g.b || "#f0a060");
    return `<span class="t-col" style="background:${bg};border-color:${line}"><i style="left:9px;top:10px;width:46%;height:8px;background:linear-gradient(90deg,${a},${b})"></i><i style="left:9px;top:24px;width:30%;height:5px;background:${text};opacity:.6"></i>
      <i style="left:9px;right:9px;bottom:-6px;height:32px;background:${card};border:1px solid ${line}"></i><i style="left:16px;bottom:8px;width:26%;height:10px;background:${a}"></i><i style="right:16px;bottom:8px;width:10px;height:10px;border-radius:50%;background:${b}"></i></span>`;
  }
  const picture = { color: swatch, logo: (g) => TV.logoMark(g.id), frame: (g) => TV.avatar(g.id) };

  function draw() {
    const s = window.TropLevels.summary(), next = window.TropLevels.nextGift(s.level), mine = TV.skins.color.concat(TV.skins.logo, TV.skins.frame);
    box.innerHTML = `<div class="t-in"><button type="button" class="t-x" data-close aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l10 10M12 2L2 12"/></svg></button>
      <div><h2 id="tvThH">Themes</h2><p>You're level ${s.level}, with ${mine.filter((g) => g.lv <= s.level).length} of ${mine.length} unlocked. ${next ? `Next: ${esc(next.name)} (${window.TropLevels.WHAT[next.kind]}) at level ${next.lv}, ${num(window.TropLevels.startOf(next.lv) - s.xp)} XP to go.` : "You have them all."}${mine.some((g) => g.lv > s.level) ? " Tap a locked one to try it." : ""}</p></div>
      ${KINDS.map(([kind, title]) => `<section><h3 id="tvTh-${kind}">${title}</h3><div class="t-grid" role="group" aria-labelledby="tvTh-${kind}">${TV.skins[kind].map((g) => `<button type="button" class="t-item${g.lv > s.level ? " is-locked" : ""}" data-kind="${kind}" data-id="${g.id}"><span class="t-pic" aria-hidden="true">${picture[kind](g)}</span>${esc(g.name)}<small></small></button>`).join("")}</div>
        ${kind === "color" ? '<label class="t-own"><input type="checkbox" data-own><span>Keep each tool\'s own colour, and only change the background</span></label>' : kind === "frame" && !TV.signedIn() ? '<p style="margin-top:10px">Your picture and its frame show in the top bar once you sign in.</p>' : ""}</section>`).join("")}</div>
      <div class="t-try" role="status" hidden><p></p><button type="button" class="t-b" data-stop>Stop trying</button></div>`;
    marks();
  }
  function marks() {
    const s = window.TropLevels.summary(), now = TV.getSkin();
    box.querySelectorAll(".t-item").forEach((b) => {
      const { kind, id } = b.dataset, g = TV.skins[kind].find((x) => x.id === id), locked = g.lv > s.level, test = !!trying && trying.kind === kind && trying.id === id;
      const on = now[kind] === id && !test;
      b.setAttribute("aria-pressed", on); b.classList.toggle("is-try", test);
      b.querySelector("small").innerHTML = on ? "In use" : test ? "Trying it" : locked ? `${LOCK} Level ${g.lv}` : "Unlocked";
    });
    const own = $("[data-own]"); own.checked = now.own; own.disabled = !!trying; own.closest("label").hidden = now.color === "house";
    own.closest("label").style.display = now.color === "house" ? "none" : "";
    const bar = $(".t-try"); bar.hidden = !trying;
    if (trying) { const g = TV.skins[trying.kind].find((x) => x.id === trying.id); bar.querySelector("p").textContent = `Trying ${g.name}. It's yours at level ${g.lv}, ${num(window.TropLevels.startOf(g.lv) - s.xp)} XP to go.`; }
  }
  const stop = () => { if (trying) { trying = null; TV.trySkin(null); } };

  box.addEventListener("click", (e) => {
    if (e.target === box) { const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close(); return; }
    const b = e.target.closest("button"); if (!b) return;
    if ("close" in b.dataset) { box.close(); return; }
    if ("stop" in b.dataset) { const was = trying && $(`[data-kind="${trying.kind}"][data-id="${trying.id}"]`); stop(); marks(); if (was) was.focus({ preventScroll: true }); return; }
    const { kind, id } = b.dataset; if (!kind) return;
    const g = TV.skins[kind].find((x) => x.id === id);
    if (g.lv > window.TropLevels.summary().level) { trying = { kind, id }; TV.trySkin({ [kind]: id }); }
    else { trying = null; TV.setSkin({ [kind]: id }); }
    marks();
  });
  box.addEventListener("change", (e) => { if (e.target.matches("[data-own]")) { TV.setSkin({ own: e.target.checked }); marks(); } });
  box.addEventListener("close", () => { if (box.open) return; stop(); box.innerHTML = ""; }); // nothing keeps moving behind the page
  ["keydown", "keyup", "keypress"].forEach((t) => box.addEventListener(t, (e) => e.stopPropagation())); // a tool's shortcuts stay quiet

  window.TropThemes = { open() { if (box.open) return; if (!window.TropLevels) { TV.toast("One moment, still loading. Try again."); return; } stop(); draw(); box.showModal(); box.scrollTop = 0; $(".t-x").focus({ preventScroll: true }); } };
})();
