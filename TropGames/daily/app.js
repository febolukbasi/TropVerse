/* TropDaily: eighteen little challenges a day. Scores stay in this browser (localStorage "tropdaily.v1")
   and follow your TropVerse account when you're signed in.
   { days: { "2026-12-22": { warmer: { s: 80, m: "🟨🟩", p: {…progress} } } }, aw: { "2026-12-22": 1 } }
   s = score (only once it's finished), late = played after its own day, so it doesn't count for the streak. */
(() => {
  "use strict";
  const TV = window.TropVerse, TD = window.TD, GAMES = window.TD_GAMES, BOSS = window.TD_BOSS, { esc, dayKey, parseDay, addDays } = TD;
  const $ = (id) => document.getElementById(id), KEY = "tropdaily.v1", GOAL = 3, FIRST = "2026-12-01", ALL = GAMES.length * 100;
  const load = () => { const s = TV.load(KEY, null) || {}; return { ...s, days: s.days && typeof s.days === "object" ? s.days : {}, aw: s.aw || {}, boss: s.boss && typeof s.boss === "object" ? s.boss : {} }; };
  let state = load(), today = dayKey(), day = today, leave = [], onKey = null, cur = null;
  const save = () => TV.save(KEY, state);
  const nice = (d, o) => parseDay(d).toLocaleDateString(undefined, o || { weekday: "long", day: "numeric", month: "long" });

  /* ---- the daily things in other tools count too ---- */
  const EXTRA = [
    { id: "sudoku", site: "tropsudoku", name: "Daily sudoku", hash: "#daily", when: (s) => Object.keys(s.dailyLog || {}) },
    { id: "trivia", site: "troptrivia", name: "Daily trivia", hash: "#daily", when: (s) => (s.dailyDone ? [s.dailyDone] : []) },
    { id: "chess", site: "tropchess", name: "Daily chess puzzle", hash: "#daily", when: (s) => Object.keys((s.rp && s.rp.daily) || {}) },
    { id: "draw", site: "tropdraw", name: "Daily drawing", when: () => [] } // TropDraw writes it here itself
  ];
  function collect() {
    let changed = false;
    EXTRA.forEach((x) => x.when(TV.load(x.site + ".v1", null) || {}).forEach((d) => { if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < FIRST || d > today || (state.days[d] && state.days[d][x.id])) return; (state.days[d] = state.days[d] || {})[x.id] = { s: 100 }; changed = true; }));
    const old = addDays(today, -14); // your moves are only kept for two weeks, the scores for good
    Object.keys(state.days).forEach((d) => { if (d < old) Object.values(state.days[d]).forEach((e) => { if (e.p || e.m) { delete e.p; delete e.m; changed = true; } }); });
    Object.keys(state.aw).forEach((d) => { if (d < old) { delete state.aw[d]; changed = true; } });
    if (changed) save();
  }
  const entry = (d, id) => (state.days[d] || {})[id], isDone = (e) => !!e && typeof e.s === "number";
  const count = (d, late) => Object.values(state.days[d] || {}).filter((e) => isDone(e) && (late || !e.late)).length;
  const played = (d) => GAMES.filter((g) => isDone(entry(d, g.id)));
  const total = (d) => played(d).reduce((a, g) => a + entry(d, g.id).s, 0);
  function streak() { let n = 0, d = count(today) >= GOAL ? today : addDays(today, -1); while (count(d) >= GOAL) { n++; d = addDays(d, -1); } return n; }
  function longest() { let best = 0, n = 0, last = ""; Object.keys(state.days).sort().forEach((d) => { if (count(d) < GOAL) return; n = last && addDays(last, 1) === d ? n + 1 : 1; last = d; best = Math.max(best, n); }); return best; }
  // days in a row you finished this one game on its own day
  function runOf(id) { const ok = (d) => { const e = entry(d, id); return isDone(e) && !e.late; }; let n = 0, d = ok(today) ? today : addDays(today, -1); while (ok(d)) { n++; d = addDays(d, -1); } return n; }
  function reward() { // extra XP, once for the goal and once for the full set
    const n = count(today), full = GAMES.every((g) => isDone(entry(today, g.id)) && !entry(today, g.id).late), had = state.aw[today] || 0, now = full ? 2 : n >= GOAL ? 1 : 0;
    if (now <= had) return; state.aw[today] = now; save();
    TV.toast(now === 2 ? "Every game of today done. Wow!" : `Done for today. Streak: ${streak()} day${streak() === 1 ? "" : "s"}`, 3600);
    if (TV.award) { if (had < 1) TV.award("tropdaily", 15, "Daily challenge done"); if (now === 2) TV.award("tropdaily", 50, "Every daily game done"); }
  }

  /* ---- share ---- */
  async function share(text) {
    text += "\nhttps://febolukbasi.github.io/TropVerse/TropGames/daily/";
    try { if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text }); return; } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); TV.toast("Copied, ready to paste"); } catch (e) { TV.toast("Couldn't copy that here"); }
  }
  const shareDay = () => { const n = streak(); share(`TropGames Daily ${nice(day, { day: "numeric", month: "short" })}: ${total(day)} points\n${played(day).map((g) => `${g.name} ${entry(day, g.id).s}`).join("\n")}${day === today && n > 1 ? `\n🔥 ${n} days in a row` : ""}`); };

  /* ---- today ---- */
  const svg = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const link = (d, id) => "#" + (d === today ? "" : d + (id ? "/" : "")) + (id || "");
  function home() {
    const n = played(day).length, st = streak(), c = count(today), ring = 2 * Math.PI * 41, now = day === today, next = GAMES.find((g) => !isDone(entry(day, g.id)));
    const say = !now ? "Past days are for fun: they don't count for your streak." : c >= GOAL ? (st > 1 ? `${st} days in a row. See you tomorrow, or keep going.` : "Today counts. Come back tomorrow for day two.") : `${GOAL - c} more to ${st ? `keep your ${st}-day streak` : "start a streak"}.`;
    let html = `<section class="tv-card tv-card--pad"><div class="d-top"><div class="d-ring" role="img" aria-label="${n} of ${GAMES.length} games done"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="41"/><circle cx="46" cy="46" r="41" stroke-dasharray="${ring}" stroke-dashoffset="${ring * (1 - n / GAMES.length)}" ${n ? "" : 'style="stroke:none"'}/></svg><b>${n}<small>of ${GAMES.length}</small></b></div>
      <div><h2>${esc(nice(day))}</h2><p>${say}</p></div>
      <div class="tv-row">${next ? `<a class="tv-btn tv-btn--primary" href="${link(day, next.id)}">${n ? "Next" : "Start with"}: ${next.name}</a>` : ""}${n ? `<button class="tv-btn" type="button" id="share">Share ${total(day)} points</button>` : ""}${now ? "" : `<a class="tv-btn" href="#">Back to today</a>`}</div></div></section>`;
    [...new Set(GAMES.map((g) => g.group))].forEach((k) => {
      html += `<h2 class="d-h">${k}</h2><div class="d-grid">${GAMES.filter((g) => g.group === k).map((g) => { const e = entry(day, g.id); return `<a class="d-card ${isDone(e) ? "done" : ""}" href="${link(day, g.id)}"><span class="ic">${svg(g.icon)}</span><span><b>${g.name}</b><span class="t">${g.blurb}</span></span><span class="sc">${isDone(e) ? e.s : e && e.p ? "…" : ""}</span></a>`; }).join("")}</div>`;
    });
    if (now) html = html.replace("</section>", "</section>" + bossCard()); // right under today
    if (now) {
      const pr = TD.deal(window.TD_DATA.prompts, 1, today, "draw")[0];
      html += `<h2 class="d-h">Also today</h2><div class="d-grid">${EXTRA.map((x) => { const s = TV.find(x.site), e = isDone(entry(today, x.id)); return `<a class="d-card ${e ? "done" : ""}" href="${TV.url(x.site)}${x.id === "draw" ? "#prompt=" + encodeURIComponent(pr) : x.hash}"><span class="ic">${TV.glyph(s)}</span><span><b>${x.name}</b><span class="t">${x.id === "draw" ? esc(pr) : esc(s.name)}</span></span><span class="sc">${e ? "✓" : ""}</span></a>`; }).join("")}</div>`;
    }
    const all = Object.keys(state.days).flatMap((d) => GAMES.map((g) => entry(d, g.id)).filter(isDone)), avg = all.length ? Math.round(all.reduce((a, e) => a + e.s, 0) / all.length) : 0;
    const from = [addDays(today, -34), FIRST].sort()[1], cells = []; for (let i = (parseDay(from).getDay() + 6) % 7; i > 0; i--) cells.push("<span></span>");
    for (let d = from; d <= today; d = addDays(d, 1)) { const k = count(d), any = count(d, true); cells.push(`<button type="button" data-day="${d}" class="${k >= GOAL ? "goal" : any ? "some" : ""}" ${d === day ? 'aria-current="date"' : ""} aria-label="${esc(nice(d))}, ${any} done">${parseDay(d).getDate()}</button>`); }
    html += `<div class="d-low"><section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 10px"><h2>Past days</h2></div><p class="tv-small" style="margin:0 0 12px">Missed one? Tap a day to play it.</p><div class="d-cal">${["M", "T", "W", "T", "F", "S", "S"].map((x) => `<span class="h">${x}</span>`).join("")}${cells.join("")}</div></section>
      <section class="tv-card tv-card--pad"><div class="tv-card__head" style="margin:0 0 10px"><h2>Your scores</h2></div><div class="tv-kpis">${[[st, "Streak, days"], [longest(), "Longest"], [all.length, "Games played"], [avg, "Average score"]].map(([v, t]) => `<div class="tv-kpi"><span>${t}</span><b>${v}</b></div>`).join("")}</div></section></div>`;
    $("home").innerHTML = html;
  }
  $("home").addEventListener("click", (e) => { if (e.target.closest("#share")) return shareDay(); const b = e.target.closest("[data-day]"); if (b) location.hash = link(b.dataset.day) || "#"; });

  /* ---- the boss of the week ---- */
  function bossCard() {
    const w = BOSS.weekOf(today), b = BOSS.boss(w), e = state.boss[w] || {}, left = BOSS.TRIES - (e.n || 0);
    return `<a class="d-boss" href="#boss" style="--h:${b.hue}">${BOSS.face(b, e.w ? "out" : "")}<span><b>Boss of the week: ${b.name}</b><span class="t">${e.w ? "Beaten! A new one comes on Monday." : e.c ? "You're in the middle of a fight." : left ? `Trivia, chess, map and reaction. ${left} ${left === 1 ? "try" : "tries"} left.` : `Out of tries, best ${e.b || 0} of ${BOSS.ALL}. A new one comes on Monday.`}</span></span><span class="go">${e.w || (!left && !e.c) ? "" : e.c ? "Go on" : "Fight"}</span></a>`;
  }
  function openBoss() {
    const w = BOSS.weekOf(today); document.title = "Boss of the week · TropGames";
    $("game").innerHTML = `<div class="g-wrap"><div class="g-bar"><a class="tv-btn tv-btn--sm" href="#" aria-label="All games">←</a><h1>Boss of the week</h1></div><div id="play"></div></div>`;
    BOSS.play($("play"), {
      week: w, onLeave: (f) => leave.push(f), save, entry: () => (state.boss[w] = state.boss[w] || {}),
      ended(won, hits, all, hearts) { // a finished fight counts as one of today's games
        const d = dayKey(), had = (state.days[d] || {}).boss; (state.days[d] = state.days[d] || {}).boss = { s: Math.max(had ? had.s : 0, won ? 100 : Math.round((90 * hits) / all)) }; save();
        TV.log("tropdaily", won ? "Beat the boss" : "Fought the boss", BOSS.boss(w).name); if (won && TV.award) TV.award("tropdaily", 50, `${BOSS.boss(w).name} is beaten`); reward();
        if (won) TV.toast(hearts === 3 ? "Flawless!" : "You did it!");
      }
    });
  }

  /* ---- one game ---- */
  const cheer = (s) => (s >= 95 ? "Perfect, or as good as." : s >= 80 ? "Very strong." : s >= 60 ? "Nicely done." : s >= 35 ? "Not bad at all." : s > 0 ? "A tough one today." : "Not today. Tomorrow there's a new one.");
  function clear() { leave.splice(0).forEach((f) => { try { f(); } catch (e) {} }); onKey = null; }
  function open(g) {
    clear(); const d = day, q = g.make(d), e = entry(d, g.id) || {}, done = isDone(e), live = d === today;
    const again = GAMES.slice(GAMES.indexOf(g) + 1).concat(GAMES).find((x) => x !== g && !isDone(entry(d, x.id)));
    document.title = `${g.name} · TropGames`;
    $("game").innerHTML = `<div class="g-wrap"><div class="g-bar"><a class="tv-btn tv-btn--sm" href="${link(d)}" aria-label="All games">←</a><h1>${g.name}</h1><span class="day">${esc(nice(d, { day: "numeric", month: "long" }))}</span></div>
      ${done ? `<section class="g-res" id="res" tabindex="-1"><div class="n"><b>${e.s}</b><span>out of 100</span></div><p>${cheer(e.s)} ${g.answer && e.p ? g.answer(q) : ""}${live && runOf(g.id) > 1 ? ` 🔥 ${runOf(g.id)} days in a row on this one.` : ""}</p><div class="tv-row">${again ? `<a class="tv-btn tv-btn--primary" href="${link(d, again.id)}">Next: ${again.name}</a>` : `<a class="tv-btn tv-btn--primary" href="${link(d)}">See the day</a>`}<button class="tv-btn" type="button" id="gshare">Share</button><a class="tv-btn tv-btn--ghost" href="${TV.url(g.more[0])}">${g.more[1]}</a></div></section>` : `<p class="g-how">${g.how}</p>`}<div id="play"></div></div>`;
    const p = e.p || {}, api = {
      done, onLeave: (f) => leave.push(f), onKey: (f) => (onKey = f),
      save() { const all = (state.days[d] = state.days[d] || {}); if (!isDone(all[g.id])) { all[g.id] = { ...all[g.id], p }; save(); } },
      finish(s, m) {
        const all = (state.days[d] = state.days[d] || {}); if (isDone(all[g.id])) return;
        all[g.id] = { s: Math.max(0, Math.min(100, Math.round(s))), m, p, ...(live ? {} : { late: 1 }) }; save();
        if (live) { TV.log("tropdaily", "Finished " + g.name, all[g.id].s + " points"); if (d === dayKey()) reward(); }
        open(g); window.scrollTo(0, 0); $("res").focus({ preventScroll: true });
      }
    };
    if (done && !e.p) { $("play").innerHTML = `<p class="tv-small">Your answers from this day aren't kept any more, only the score.</p>`; }
    else g.play($("play"), q, p, api);
    if (done) $("gshare").addEventListener("click", () => share(`TropGames Daily, ${g.name}, ${nice(d, { day: "numeric", month: "short" })}: ${e.s}/100${e.m ? "\n" + e.m : ""}${live && runOf(g.id) > 1 ? `\n🔥 ${runOf(g.id)} days in a row` : ""}`));
  }
  document.addEventListener("keydown", (e) => { if (!onKey || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,textarea,select,a,button:not([data-k])")) return; onKey(e); });

  /* ---- where are we: #warmer, #2026-12-20 or #2026-12-20/warmer ---- */
  function show() {
    const m = location.hash.match(/^#(?:(\d{4}-\d\d-\d\d)\/?)?([a-z]*)$/) || [];
    day = m[1] && m[1] >= FIRST && m[1] <= today && dayKey(parseDay(m[1])) === m[1] ? m[1] : today; cur = m[2] === "boss" ? "boss" : GAMES.find((g) => g.id === m[2]) || null; if (cur === "boss") day = today;
    clear(); document.documentElement.classList.toggle("d-playing", !!cur); $("home").hidden = !!cur; $("game").hidden = !cur;
    if (cur === "boss") openBoss(); else if (cur) open(cur); else { $("game").innerHTML = ""; document.title = "Daily · TropGames · Eighteen little challenges a day"; collect(); home(); reward(); }
  }
  window.addEventListener("hashchange", () => { show(); window.scrollTo(0, 0); });
  const wake = () => { if (document.hidden) return; const now = dayKey(); if (now !== today && !cur) { today = now; state = load(); show(); } else if (now !== today) { today = now; } else if (!cur) { state = load(); collect(); home(); reward(); } };
  document.addEventListener("visibilitychange", wake); window.addEventListener("pageshow", (e) => e.persisted && wake()); setInterval(wake, 60000);
  window.addEventListener("storage", (e) => { if (e.key !== KEY) return; state = load(); if (!cur) home(); });
  window.addEventListener("pagehide", clear);
  window.TropDaily = { GAMES, state: () => state, streak, count };
  show();
})();
