/* TropGames: the library, the links (#maps, #party, …) and friend battles. Scores stay in this browser
   (localStorage "tropgames.v1") and follow your TropVerse account when you're signed in. */
(() => {
  "use strict";
  const TG = window.TG, { TV, esc, state, save, games } = TG, $ = (id) => document.getElementById(id);
  const svg = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  /* games that have their own page */
  const J = (k) => { const v = TV.load(k, null); return v && typeof v === "object" ? v : {}; };
  const AWAY = [
    { page: "sudoku/", id: "tropsudoku", name: "Sudoku", group: "Puzzles and brain", n: 1, blurb: "Four levels, notes, hints and a daily puzzle", note: () => { const n = Object.values(J("tropsudoku.v1").bests || {}).reduce((a, b) => a + ((b && b.n) || 0), 0); return n ? n + " solved" : ""; } },
    { page: "trivia/", id: "troptrivia", name: "Trivia", group: "Puzzles and brain", n: 1, blurb: "Quizzes, survival and battles with a friend", note: () => { const b = (J("troptrivia.v1").best || {}).classic; return b ? `best ${b}/10` : ""; } },
    { site: "tropbench", group: "Puzzles and brain", n: 1, blurb: "Reaction time, aim, memory and focus", note: () => { const n = Object.values(J("tropbench.v1").scores || {}).filter((a) => a && a.length).length; return n ? `${n} of 8 tried` : ""; } },
    { site: "tropmeta", group: "Also in TropVerse", n: 1, blurb: "Get better at chess and GeoGuessr" },
    { site: "troptype", group: "Also in TropVerse", n: 1, blurb: "Practise your typing before a race" }
  ].filter((a) => a.page || TV.find(a.site));
  const ICONS = {
    daily: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 2.8v4"/><path d="M16 2.8v4"/><path d="M8.3 13.2l2.6 2.6 4.8-5"/>',
    boss: '<path d="M5 20c-2-9 2-13 7-13s9 4 7 13l-2.300-1.500L14.500 20 12 18.500 9.500 20l-2.200-1.500z"/><path d="M6.500 8.500L5 3.500l4.500 3.800M17.500 8.500L19 3.500l-4.500 3.800"/><path d="M9 12.500h.010M15 12.500h.010"/>',
    tropsudoku: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17"/><path d="M14.8 3.5v17"/><path d="M3.5 9.2h17"/><path d="M3.5 14.8h17"/>',
    troptrivia: '<path d="M7.8 8.2a4.2 4.2 0 1 1 6.3 3.6c-1.3.8-2.1 1.7-2.1 3.2v.4"/><circle cx="12" cy="19.6" r="1.6" fill="currentColor" stroke="none"/>'
  };
  /* today's things, read from what they saved; the pages themselves load only when you open them */
  function daily() {
    if (who === "2" || who === "3") { $("daily").innerHTML = ""; return; }
    const s = J("tropdaily.v1"), days = s.days || {}, today = TV.today();
    const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const done = (k) => Object.values(days[k] || {}).filter((e) => e && typeof e.s === "number" && !e.late).length;
    const d = new Date(); d.setHours(12); if (done(today) < 3) d.setDate(d.getDate() - 1);
    let run = 0; while (done(key(d)) >= 3) { run++; d.setDate(d.getDate() - 1); }
    const mon = new Date(); mon.setHours(12); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const boss = (s.boss || {})[key(mon)] || {}, n = done(today);
    const card = (href, icon, name, blurb, note) => `<a class="g-card" href="${href}"><span class="ic">${svg(ICONS[icon])}</span><span><b>${name}</b><span class="t">${blurb}</span></span><span class="sc">${note}</span></a>`;
    $("daily").innerHTML = `<h2 class="g-h">Daily</h2><div class="g-grid">${card("daily/", "daily", "Daily challenges", run ? `${run} day${run === 1 ? "" : "s"} in a row` : "Three a day make a streak", n ? `${n} done` : "") +
      card("daily/#boss", "boss", "Boss of the week", "Trivia, chess, map and reaction", boss.w ? "✓" : "") +
      card("sudoku/#daily", "tropsudoku", "Daily sudoku", "The same puzzle for everyone", (J("tropsudoku.v1").dailyLog || {})[today] ? "✓" : "") +
      card("trivia/#daily", "troptrivia", "Daily trivia", "Ten questions", J("troptrivia.v1").dailyDone === today ? "✓" : "")}</div>`;
  }
  const GROUPS = ["Party, on one phone", "For two", "Geography", "Race and explore", "Puzzles and brain", "Also in TropVerse"];
  let who = "all", leave = [], onKey = null, cur = null;
  const fits = (g) => who === "all" || (who === "1" ? g.n === 1 || g.solo : who === "2" ? g.n === 2 || g.duo : g.n >= 2.5);

  function home() {
    const cards = (k) => [...games.filter((g) => g.group === k && !g.hide && fits(g)).map((g) => { const s = g.score ? g.score() : ""; return `<a class="g-card" href="#${g.id}"><span class="ic">${svg(g.icon)}</span><span><b>${g.name}</b><span class="t">${g.blurb}</span></span><span class="sc">${s}</span></a>`; }),
      ...AWAY.filter((a) => a.group === k && fits(a)).map((a) => { const s = a.page ? null : TV.find(a.site), n = a.note ? a.note() : ""; return `<a class="g-card" href="${s ? TV.url(a.site) : a.page}" ${s ? `style="--c:${s.color}"` : ""}><span class="ic ${s ? "own" : ""}">${s ? TV.glyph(s) : svg(ICONS[a.id])}</span><span><b>${esc(s ? s.name : a.name)}</b><span class="t">${a.blurb}</span></span><span class="sc">${n}</span></a>`; })].join("");
    $("list").innerHTML = GROUPS.map((k) => { const c = cards(k); return c ? `<h2 class="g-h">${k}</h2><div class="g-grid">${c}</div>` : ""; }).join("");
    daily();
    $("who").innerHTML = TG.seg("who", [["all", "All"], ["1", "Just me"], ["2", "Two"], ["3", "Group"]], who);
    const p = state.party;
    $("partyMore").innerHTML = p && p.i < p.list.length ? `<a class="tv-btn" href="#party">Carry on, round ${p.i + 1} of ${p.list.length}</a>` : "";
    $("hero").hidden = who === "1" || who === "2";
  }
  $("who").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { who = b.dataset.v; home(); } });

  function clear() { leave.splice(0).forEach((f) => { try { f(); } catch (e) {} }); onKey = null; }
  function show(battle) {
    clear(); if (TG.B && (!battle || battle.again)) TG.B.drop();
    const id = location.hash.slice(1); cur = games.find((g) => g.id === id) || null;
    document.documentElement.classList.toggle("g-playing", !!cur); $("home").hidden = !!cur; $("game").hidden = !cur;
    if (!cur) { $("game").innerHTML = ""; document.title = "TropGames · Every game in one place"; home(); return; }
    document.title = `${cur.name} · TropGames`; $("battle").hidden = true;
    $("game").innerHTML = `<div class="g-wrap ${cur.wide ? "wide" : ""}"><div class="g-bar"><button class="tv-btn tv-btn--sm" type="button" data-home aria-label="All games">←</button><h1>${cur.name}</h1><span id="gside"></span></div><div id="play"></div></div>`;
    cur.open($("play"), { battle, side: $("gside"), onLeave: (f) => leave.push(f), onKey: (f) => (onKey = f), go });
    window.scrollTo(0, 0);
  }
  function go(id, battle) { try { history.pushState(null, "", id ? "#" + id : location.pathname + location.search); } catch (e) {} show(battle); }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-home]")) { if (cur && cur.back && cur.back()) return; go(""); window.scrollTo(0, 0); } });
  document.addEventListener("keydown", (e) => { if (!onKey || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,textarea,select,.tv-bar,dialog")) return; onKey(e); });

  /* ---- friend battles ---- */
  const by = (t) => games.find((g) => g.battle && g.battle.describe(t));
  const B = (TG.B = window.TropBattle.setup({
    game: "tropgames", box: $("battle"),
    describe: (t) => { const g = by(t); return g ? g.battle.describe(t) : null; },
    valid: (t, x) => { const g = by(t); return !!g && (g.battle.valid ? g.battle.valid(t, x) : true); },
    same: (t) => (by(t) && by(t).battle.same) || "",
    home: () => { B.drop(); if (cur) { cur = null; clear(); document.documentElement.classList.remove("g-playing"); $("game").hidden = true; $("game").innerHTML = ""; $("home").hidden = false; home(); } },
    play: (b) => go(by(b.t).id, b), again: (t) => go(by(t).id, { t, again: true })
  }));
  const isBattle = () => /^#battle=/.test(location.hash);
  const route = () => { if (isBattle()) return; B.drop(); show(); };
  window.addEventListener("hashchange", route); window.addEventListener("popstate", () => { if (!location.hash) route(); });
  window.addEventListener("pagehide", clear);
  window.addEventListener("pageshow", (e) => { if (e.persisted) show(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !cur) home(); });
  $("mute").checked = !state.opt.mute; $("mute").addEventListener("change", (e) => { state.opt.mute = !e.target.checked; save(); if (e.target.checked) TG.sound("ok"); });
  show(); B.incoming();
})();
