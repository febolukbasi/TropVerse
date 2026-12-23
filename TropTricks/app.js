/* TropTricks: the list, a skill's page, practice mode and progress.
   Skills come from magic.js, cards.js, knots.js and memory.js (window.TRICKS).
   localStorage "troptricks.v1" = { done: { id: { learned: ms, shown: ms } }, best: { trainer: score } }, synced with the account. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const KEY = "troptricks.v1", PICK = "troptricks.cat";
  const ALL = window.TRICKS;
  const CATS = ["Magic", "Cards", "Knots", "Memory"].filter((c) => ALL.some((s) => s.cat === c));
  // a step is plain text, or { t: text, art: () => drawing }
  ALL.forEach((s) => { s.steps = s.steps.map((x) => (typeof x === "string" ? { t: x } : x)); });
  const byId = (id) => ALL.find((s) => s.id === id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  // every string written into the page below is built into TropTricks, never typed by anyone
  const btn = (label, cls, on) => { const b = el("button", "tv-btn" + (cls ? " " + cls : ""), label); b.type = "button"; if (on) b.addEventListener("click", on); return b; };

  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const done = () => obj(obj(TV.load(KEY, {})).done);
  function mark(id, what, on) {
    const all = done(), one = Object.assign({}, obj(all[id]));
    if (on) one[what] = Date.now(); else delete one[what];
    if (Object.keys(one).length) all[id] = one; else delete all[id];
    TV.save(KEY, Object.assign({}, obj(TV.load(KEY, {})), { done: all }));
    if (JSON.stringify(done()) !== JSON.stringify(all)) return TV.toast("Couldn't save: this browser's storage is full or blocked", 4000);
    if (on) {
      const s = byId(id), shown = what === "shown";
      TV.log("troptricks", shown ? "Showed someone a skill" : "Learned a skill", s.name);
      if (!firsts.has(what + id)) { firsts.add(what + id); TV.award("troptricks", shown ? 15 : 10, shown ? "Showed someone" : "Learned a skill"); }
    }
  }
  // memory trainers keep your best score
  const best = (id, n) => {
    const all = obj(obj(TV.load(KEY, {})).best), was = +all[id] || 0;
    if (n !== undefined && n > was) { TV.save(KEY, Object.assign({}, obj(TV.load(KEY, {})), { best: Object.assign({}, all, { [id]: n }) })); return n; }
    return was;
  };
  const firsts = new Set(Object.entries(done()).flatMap(([id, d]) => Object.keys(obj(d)).map((w) => w + id))); // no XP for ticking twice

  /* ---- home ---- */
  let cat = "All";
  try { cat = sessionStorage.getItem(PICK) || "All"; } catch (e) {}
  function today() {
    // one skill a day, the same all day: the next one you haven't shown anyone
    const d = done(), open = ALL.filter((s) => !obj(d[s.id]).shown), pool = open.length ? open : ALL;
    const now = new Date(), day = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5);
    const shownToday = ALL.find((s) => { const t = obj(d[s.id]).shown; return t && new Date(t).toDateString() === now.toDateString(); });
    return { skill: shownToday || pool[(day * 7) % pool.length], shownToday: !!shownToday };
  }
  function paintHome() {
    const d = done(), t = today();
    const box = $("today");
    box.innerHTML = `<div><span class="tv-eyebrow">${t.shownToday ? "Done for today ✓" : "Show someone today"}</span><h2>${t.skill.name}</h2><p>${t.skill.show}</p></div><a class="tv-btn tv-btn--primary" href="#${t.skill.id}">${t.shownToday ? "Open it" : "Learn it"}</a>`;
    if (!["All", ...CATS].includes(cat)) cat = "All";
    $("cats").replaceChildren(...["All", ...CATS].map((c) => {
      const b = el("button", "tv-chip" + (c === cat ? " is-active" : ""), c);
      b.type = "button"; b.setAttribute("aria-pressed", c === cat);
      b.addEventListener("click", () => { cat = c; try { sessionStorage.setItem(PICK, c); } catch (e) {} paintHome(); [...$("cats").children].find((x) => x.textContent === c).focus(); });
      return b;
    }));
    const n = (w) => ALL.filter((s) => obj(d[s.id])[w]).length;
    $("tally").textContent = `${n("learned")} of ${ALL.length} learned · ${n("shown")} shown to someone`;
    $("grid").replaceChildren(...ALL.filter((s) => cat === "All" || s.cat === cat).map((s) => {
      const li = el("li"), m = obj(d[s.id]);
      li.append(el("a", "tv-card tv-card--pad tv-card--link", `<h3>${s.name}</h3><p>${s.effect}</p><div class="tk-meta"><span>${s.cat}</span><span>${s.level}</span><span>${s.mins} min</span>${m.shown ? "<b>✓ Shown</b>" : m.learned ? "<b>✓ Learned</b>" : ""}</div>`));
      li.firstChild.href = "#" + s.id;
      return li;
    }));
  }

  /* ---- a skill ---- */
  let keys = null; // arrow keys in practice mode
  function practise(s, box) {
    let i = 0, memory = false, open = true;
    function paint(focus) {
      const step = s.steps[i];
      open = !memory;
      box.innerHTML = `<h3>Practice: step ${i + 1} of ${s.steps.length}</h3><div class="tk-dots" aria-hidden="true"><i style="width:${((i + 1) / s.steps.length) * 100}%"></i></div>`;
      const body = el("div"); body.setAttribute("aria-live", "polite");
      const text = () => { body.innerHTML = `<div class="tk-step">${step.t}</div>${step.art ? step.art() : ""}`; };
      if (memory) {
        body.innerHTML = `<p class="tk-step">Do step ${i + 1} from memory, then check yourself.</p>`;
        body.append(btn("Show the step", "", () => { open = true; text(); }));
      } else text();
      const nav = el("div", "tk-nav");
      const back = btn("← Back", "", () => go(-1)), next = btn(i === s.steps.length - 1 ? "Start again" : "Next →", "tv-btn--primary", () => go(1));
      back.disabled = i === 0;
      nav.append(back, next);
      const mode = btn(memory ? "Show me the steps" : "Try it from memory", "tv-btn--ghost tv-btn--sm", () => { memory = !memory; i = 0; paint("mode"); });
      mode.dataset.k = "mode";
      back.dataset.k = "back"; next.dataset.k = "next";
      box.append(body, nav, mode);
      if (focus) { const f = box.querySelector(`[data-k="${focus}"]`); (f && !f.disabled ? f : next).focus({ preventScroll: true }); }
    }
    function go(n, how) {
      const was = i;
      i = n > 0 && i === s.steps.length - 1 ? 0 : Math.max(0, Math.min(s.steps.length - 1, i + n));
      if (i !== was) paint(how || (n > 0 ? "next" : "back"));
    }
    keys = (n) => go(n);
    paint();
  }

  function show(s) {
    const a = $("skill"), d = obj(done()[s.id]);
    a.innerHTML = `<p><a href="#">← All skills</a></p><span class="tv-eyebrow">${s.cat} · ${s.level} · about ${s.mins} minutes</span><h2 tabindex="-1">${s.name}</h2><p class="tk-effect">${s.effect}</p>
      <section class="tv-card tv-card--pad"><h3>You need</h3><p style="margin:0">${s.need}</p></section>
      ${s.safety ? `<section class="tv-card tv-card--pad tk-warn"><h3>Stay safe</h3><p style="margin:0">${s.safety}</p></section>` : ""}
      <section class="tv-card tv-card--pad"><h3>Learn it</h3><ol>${s.steps.map((x) => `<li>${x.t}${x.art ? x.art() : ""}</li>`).join("")}</ol></section>
      ${s.why ? `<section class="tv-card tv-card--pad"><h3>Why it works</h3><p style="margin:0">${s.why}</p></section>` : ""}
      <section class="tv-card tv-card--pad" id="practice"></section>
      <section class="tv-card tv-card--pad"><h3>Make it good</h3><ul>${s.tips.map((x) => `<li>${x}</li>`).join("")}</ul></section>
      <section class="tv-card tv-card--pad"><h3>Show someone today</h3><p>${s.show}</p><div class="tk-actions"></div></section>`;
    if (s.drill) {
      const box = el("section", "tv-card tv-card--pad tk-drill");
      a.insertBefore(box, $("practice"));
      s.drill(box, { el, btn, best });
    }
    practise(s, $("practice"));
    const actions = a.querySelector(".tk-actions");
    [["learned", "I can do it", "✓ Learned"], ["shown", "I showed someone", "✓ Shown to someone"]].forEach(([w, off, on]) => {
      let is = !!d[w];
      const b = btn(is ? on : off, "", () => { mark(s.id, w, !is); is = !!obj(done()[s.id])[w]; b.textContent = is ? on : off; b.setAttribute("aria-pressed", is); });
      b.setAttribute("aria-pressed", is);
      actions.append(b);
    });
    actions.append(btn("✦ Stuck? Ask Claude", "tv-btn--ghost", () => TV.askClaude(`I'm learning "${s.name}" (${s.cat}). Effect: ${s.effect}\nSteps:\n${s.steps.map((x, i) => i + 1 + ". " + x.t.replace(/<[^>]*>/g, "")).join("\n")}\nI'm stuck. Ask me where, then help me in a few short sentences. If it's a trick, don't suggest telling the audience the secret.`)));
  }

  function route(e) {
    const s = byId(location.hash.slice(1));
    keys = null;
    $("home").hidden = !!s;
    $("skill").hidden = !s;
    document.querySelector(".tv-tool-head").hidden = !!s;
    document.title = s ? s.name + " · TropTricks" : "TropTricks · A cool skill in 10 minutes";
    if (s) show(s); else { $("skill").textContent = ""; paintHome(); }
    if (e) { window.scrollTo(0, 0); if (s) $("skill").querySelector("h2").focus({ preventScroll: true }); }
  }
  document.addEventListener("keydown", (e) => {
    if (!keys || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); keys(e.key === "ArrowRight" ? 1 : -1); }
  });
  window.addEventListener("hashchange", route);
  const resync = () => { Object.entries(done()).forEach(([id, d]) => Object.keys(obj(d)).forEach((w) => firsts.add(w + id))); route(); };
  document.addEventListener("tropverse:synced", resync);
  window.addEventListener("storage", (e) => { if (e.key === KEY) resync(); });
  route();
})();
