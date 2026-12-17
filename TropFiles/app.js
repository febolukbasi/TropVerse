/* TropFiles — Images, file conversion and PDFs. Data stays in this browser (localStorage "tropfiles.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropfiles.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const TABS = { images: "../TropPix/", convert: "../FileTrop/", pdf: "../TropPDF/" };
  const frames = {};
  function fit(f) { try { const d = f.contentDocument; if (!d || !d.body) return; f.style.height = Math.max(620, d.documentElement.scrollHeight) + "px"; } catch (e) { /* cross-origin: keep min height */ } }
  function show(t) {
    if (!TABS[t]) t = "images";
    document.querySelectorAll(".ftab").forEach((b) => b.setAttribute("aria-selected", b.dataset.t === t));
    Object.values(frames).forEach((f) => (f.hidden = true));
    let f = frames[t];
    if (!f) {
      f = frames[t] = document.createElement("iframe"); f.className = "fframe"; f.title = { images: "Images", convert: "Convert files", pdf: "PDF tools" }[t]; f.src = TABS[t];
      f.addEventListener("load", () => { fit(f); try { const ro = new ResizeObserver(() => fit(f)); ro.observe(f.contentDocument.documentElement); f.contentDocument.addEventListener("click", () => setTimeout(() => fit(f), 60)); } catch (e) {} });
      $("fwrap").appendChild(f);
    }
    f.hidden = false; setTimeout(() => fit(f), 50);
    if (location.hash.slice(1) !== t) history.replaceState(null, "", "#" + t);
  }
  document.querySelector(".ftabs").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) show(b.dataset.t); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
})();
