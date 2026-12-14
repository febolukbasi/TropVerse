/* TropDecide — Weigh options and decide. Data stays in this browser (localStorage "tropdecide.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropdecide.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const blank = (q) => ({ id: uid(), q: q || "", mode: "matrix", opts: ["Option A", "Option B"], crit: [{ n: "Price", w: 4 }, { n: "Quality", w: 5 }, { n: "Fun", w: 3 }], sc: {}, pros: {} });
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.ds) || !state.ds.length) state = { ds: [{ ...blank("Which laptop should I buy?"), opts: ["MacBook Air", "ThinkPad", "Keep the old one"], crit: [{ n: "Price", w: 4 }, { n: "Battery life", w: 3 }, { n: "Speed", w: 4 }, { n: "Weight", w: 2 }], sc: { "0-0": 4, "0-1": 9, "0-2": 8, "0-3": 9, "1-0": 6, "1-1": 7, "1-2": 7, "1-3": 6, "2-0": 10, "2-1": 3, "2-2": 3, "2-3": 5 } }], cur: null };
  if (!state.ds.find((d) => d.id === state.cur)) state.cur = state.ds[0].id;
  const save = () => TV.save(KEY, state);
  const D = () => state.ds.find((d) => d.id === state.cur);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function totals(d) {
    const wsum = d.crit.reduce((a, c) => a + (+c.w || 0), 0) || 1;
    return d.opts.map((o, i) => d.crit.reduce((a, c, j) => a + (+c.w || 0) * (+d.sc[`${i}-${j}`] || 0), 0) / wsum);
  }
  function renderPick() {
    $("pick").innerHTML = state.ds.map((d) => `<option value="${d.id}" ${d.id === state.cur ? "selected" : ""}>${esc(d.q || "Untitled decision")}</option>`).join("");
    $("q").value = D().q;
    $("mode").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === D().mode));
    $("matrix").hidden = D().mode !== "matrix";
    $("pros").hidden = D().mode !== "pros";
  }
  function renderMatrix() {
    const d = D();
    $("mxHead").innerHTML = `<tr><th style="text-align:left">What matters</th><th>Weight</th>${d.opts.map((o, i) => `<th class="opt"><input class="tv-input" data-opt="${i}" value="${esc(o)}" aria-label="Option name"></th>`).join("")}<th></th></tr>`;
    $("mxBody").innerHTML = d.crit.map((c, j) => `<tr><td class="crit"><input class="tv-input" data-crit="${j}" value="${esc(c.n)}" aria-label="Criterion"></td><td><input class="tv-input w" type="number" min="0" max="5" data-w="${j}" value="${c.w}" aria-label="Weight"></td>${d.opts.map((o, i) => `<td><input class="tv-input sc" type="number" min="0" max="10" data-sc="${i}-${j}" value="${d.sc[`${i}-${j}`] ?? ""}" placeholder="–" aria-label="Score"></td>`).join("")}<td><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-delcrit="${j}" aria-label="Remove">✕</button></td></tr>`).join("");
    renderResult();
  }
  function renderResult() {
    const d = D();
    const t = totals(d);
    const best = Math.max(...t);
    $("mxFoot").innerHTML = `<tr><td style="text-align:left;font-family:var(--tv-font);font-size:13px;color:var(--tv-text-3)">Score out of 10</td><td></td>${t.map((x) => `<td class="${x === best && best > 0 ? "win" : ""}">${x.toFixed(1)}</td>`).join("")}<td></td></tr><tr><td></td><td></td>${d.opts.map((o, i) => `<td>${d.opts.length > 2 ? `<button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-delopt="${i}">Remove</button>` : ""}</td>`).join("")}<td></td></tr>`;
    const order = t.map((x, i) => ({ x, i })).sort((a, b) => b.x - a.x);
    $("bars").innerHTML = order.map(({ x, i }) => `<div><span>${esc(d.opts[i])}</span><i style="width:${(x / 10) * 100}%"></i><b>${x.toFixed(1)}</b></div>`).join("");
    const filled = Object.values(d.sc).filter((v) => v !== "" && v != null).length;
    if (!filled) { $("verdict").textContent = "Fill in the scores to see which option wins."; return; }
    const [a, b] = order;
    const gap = b ? a.x - b.x : 10;
    // which criterion pushed the winner most?
    const why = d.crit.map((c, j) => ({ n: c.n, v: (+c.w || 0) * ((+d.sc[`${a.i}-${j}`] || 0) - (b ? +d.sc[`${b.i}-${j}`] || 0 : 0)) })).sort((p, q) => q.v - p.v)[0];
    $("verdict").innerHTML = gap < 0.4 ? `🤝 <b>${esc(d.opts[a.i])}</b> and <b>${esc(d.opts[b.i])}</b> are practically tied. Either is a fine choice, so go with your gut, or think about what you might have missed.` : `🏆 <b>${esc(d.opts[a.i])}</b> wins${b ? ` by ${gap.toFixed(1)} points over ${esc(d.opts[b.i])}` : ""}.${why && why.v > 0 ? ` Mostly thanks to <b>${esc(why.n)}</b>.` : ""} ${gap < 1.2 ? "It's close: small changes in your weights could flip it." : "That's a clear result."} How do you feel about it? If you're disappointed, something is missing from the list.`;
  }
  function renderPros() {
    const d = D();
    $("pcols").innerHTML = d.opts.map((o, i) => {
      const items = d.pros[i] || [];
      const score = items.reduce((a, it) => a + (it.t === "pro" ? 1 : -1) * (+it.w || 1), 0);
      return `<div class="pcol" data-i="${i}"><h3>${esc(o)}<span class="${score >= 0 ? "pro" : "con"}">${score > 0 ? "+" : ""}${score}</span></h3>
        ${items.map((it, k) => `<div class="pitem" data-k="${k}"><span class="${it.t}">${it.t === "pro" ? "+" : "−"}</span><input class="tv-input" data-pt="${k}" value="${esc(it.n)}" placeholder="${it.t === "pro" ? "A good thing" : "A downside"}"><select class="tv-select" data-pw="${k}" aria-label="How much"><option value="1" ${it.w == 1 ? "selected" : ""}>small</option><option value="2" ${it.w == 2 ? "selected" : ""}>medium</option><option value="3" ${it.w == 3 ? "selected" : ""}>big</option></select><button class="tv-icon-btn" type="button" data-pdel="${k}" aria-label="Remove">✕</button></div>`).join("")}
        <div class="tv-row"><button class="tv-btn tv-btn--sm" type="button" data-padd="pro">＋ Pro</button><button class="tv-btn tv-btn--sm" type="button" data-padd="con">＋ Con</button></div></div>`;
    }).join("");
    const sc = d.opts.map((o, i) => (d.pros[i] || []).reduce((a, it) => a + (it.t === "pro" ? 1 : -1) * (+it.w || 1), 0));
    const any = Object.values(d.pros).some((l) => l && l.length);
    const best = Math.max(...sc), wi = sc.indexOf(best);
    $("pVerdict").innerHTML = !any ? "Add pros and cons for each option. Mark the big ones as “big”." : sc.filter((x) => x === best).length > 1 ? "It's a tie. Which pro would you miss most?" : `👍 <b>${esc(d.opts[wi])}</b> has the best balance (${best > 0 ? "+" : ""}${best}).`;
  }
  const render = () => { renderPick(); if (D().mode === "matrix") renderMatrix(); else renderPros(); };

  $("q").addEventListener("input", () => { D().q = $("q").value; save(); const o = $("pick").selectedOptions[0]; if (o) o.textContent = D().q || "Untitled decision"; });
  $("pick").addEventListener("change", () => { state.cur = $("pick").value; save(); render(); });
  $("newD").addEventListener("click", () => { const d = blank(""); state.ds.unshift(d); state.cur = d.id; save(); render(); $("q").focus(); });
  $("delD").addEventListener("click", () => { if (!confirm(`Delete “${D().q || "this decision"}”?`)) return; state.ds = state.ds.filter((d) => d !== D()); if (!state.ds.length) state.ds.push(blank("")); state.cur = state.ds[0].id; save(); render(); });
  $("mode").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { D().mode = b.dataset.v; save(); render(); } });
  $("matrix").addEventListener("input", (e) => {
    const t = e.target, d = D();
    if (t.dataset.opt != null) d.opts[+t.dataset.opt] = t.value.slice(0, 40);
    else if (t.dataset.crit != null) d.crit[+t.dataset.crit].n = t.value.slice(0, 50);
    else if (t.dataset.w != null) d.crit[+t.dataset.w].w = t.value === "" ? 0 : clamp(+t.value, 0, 5);
    else if (t.dataset.sc != null) { if (t.value === "") delete d.sc[t.dataset.sc]; else d.sc[t.dataset.sc] = clamp(+t.value, 0, 10); }
    else return;
    save(); renderResult();
  });
  $("matrix").addEventListener("click", (e) => {
    const d = D();
    const dc = e.target.closest("[data-delcrit]"), dop = e.target.closest("[data-delopt]");
    if (dc) {
      const j = +dc.dataset.delcrit;
      const sc = {};
      Object.entries(d.sc).forEach(([k, v]) => { const [i, jj] = k.split("-").map(Number); if (jj !== j) sc[`${i}-${jj > j ? jj - 1 : jj}`] = v; });
      d.crit.splice(j, 1); d.sc = sc; save(); renderMatrix();
    }
    if (dop) {
      const i = +dop.dataset.delopt;
      const sc = {};
      Object.entries(d.sc).forEach(([k, v]) => { const [ii, j] = k.split("-").map(Number); if (ii !== i) sc[`${ii > i ? ii - 1 : ii}-${j}`] = v; });
      const pros = {};
      Object.entries(d.pros).forEach(([k, v]) => { const ii = +k; if (ii !== i) pros[ii > i ? ii - 1 : ii] = v; });
      d.opts.splice(i, 1); d.sc = sc; d.pros = pros; save(); renderMatrix();
    }
  });
  $("addOpt").addEventListener("click", () => { const d = D(); if (d.opts.length >= 8) return TV.toast("Eight options is plenty"); d.opts.push(`Option ${String.fromCharCode(65 + d.opts.length)}`); save(); renderMatrix(); });
  $("addCrit").addEventListener("click", () => { D().crit.push({ n: "", w: 3 }); save(); renderMatrix(); const inp = $("mxBody").querySelectorAll("[data-crit]"); inp[inp.length - 1].focus(); });
  $("pcols").addEventListener("click", (e) => {
    const col = e.target.closest("[data-i]");
    if (!col) return;
    const d = D(), i = +col.dataset.i;
    const add = e.target.closest("[data-padd]"), del = e.target.closest("[data-pdel]");
    if (add) { (d.pros[i] = d.pros[i] || []).push({ t: add.dataset.padd, n: "", w: 2 }); save(); renderPros(); const ins = $("pcols").querySelectorAll(`[data-i="${i}"] [data-pt]`); ins[ins.length - 1].focus(); }
    if (del) { d.pros[i].splice(+del.dataset.pdel, 1); save(); renderPros(); }
  });
  $("pcols").addEventListener("input", (e) => {
    const col = e.target.closest("[data-i]");
    if (!col) return;
    const it = D().pros[+col.dataset.i];
    if (e.target.dataset.pt != null) { it[+e.target.dataset.pt].n = e.target.value.slice(0, 80); save(); }
  });
  $("pcols").addEventListener("change", (e) => {
    const col = e.target.closest("[data-i]");
    if (col && e.target.dataset.pw != null) { D().pros[+col.dataset.i][+e.target.dataset.pw].w = +e.target.value; save(); renderPros(); }
  });
  window.TropDecide = { totals };
  render();
})();
