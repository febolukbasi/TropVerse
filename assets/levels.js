/* TropVerse levels: turns the XP that assets/tropverse.js collects into levels, a streak and badges.
   Put <div data-tv-levels></div> anywhere in a page and it becomes the level card.
   To add a badge: one line in BADGES. `at` returns how far you are, `goal` is when you get it. */
(function () {
  "use strict";
  if (window.TropLevels || !window.TropVerse || !window.TropVerse.getXp) return;
  const TV = window.TropVerse, esc = TV.esc;
  const BADGE_XP = 25, SEEN = "tropverse.levelseen";
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const len = (x) => (Array.isArray(x) ? x.length : 0), keys = (x) => Object.keys(obj(x)).length;
  const get = (k) => obj(TV.load(k, null));
  const most = (a) => a.reduce((m, v) => (+v > m ? +v : m), 0);
  const count = (o, f) => Object.values(obj(o)).filter(f).length;
  const sum = (o, f) => Object.values(obj(o)).reduce((a, v) => a + (+f(v) || 0), 0);

  /* ---- levels: 100 XP to level 2, then 100 more for each next one ---- */
  const startOf = (lv) => 50 * lv * (lv - 1);
  const levelOf = (xp) => Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2);
  const TITLES = [[1, "Amateur"], [3, "Intermediate"], [5, "Advanced"], [8, "Expert"], [12, "Professional"], [16, "World-class"], [22, "Intergalactic"], [30, "Extraterrestrial"], [45, "Cosmic legend"]];
  const titleOf = (lv) => TITLES.filter((t) => lv >= t[0]).pop()[1];

  /* ---- everything at a glance ---- */
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function days(x) { const all = {}; Object.values(obj(x.d)).forEach((d) => Object.entries(obj(obj(d).day)).forEach(([k, v]) => (all[k] = (all[k] || 0) + (+v || 0)))); return all; }
  // a day counts once you've done something in a tool, not just opened it (that's when the +20 comes in)
  function streaks(all) {
    const did = (k) => (all[k] || 0) >= 20, d = new Date(); let now = 0;
    d.setHours(12); if (!did(dayKey(d))) d.setDate(d.getDate() - 1);
    while (did(dayKey(d))) { now++; d.setDate(d.getDate() - 1); }
    let best = 0, run = 0, last = "";
    Object.keys(all).filter(did).sort().forEach((k) => { const p = new Date(k + "T12:00"); p.setDate(p.getDate() - 1); run = last === dayKey(p) ? run + 1 : 1; last = k; best = Math.max(best, run); });
    return { now, best: Math.max(best, now) };
  }
  function toolsUsed(x) { const s = new Set(); Object.values(obj(x.d)).forEach((d) => Object.keys(obj(obj(d).s)).forEach((k) => s.add(k))); return s.size; }
  const battlesWon = () => count(get("tropverse.battles"), (b) => b && b.won === 1);

  /* ---- badges: [id, name, how, tool whose symbol it shows, goal, at(x)] ---- */
  const BADGES = [
    ["tools5", "Curious", "Use 5 different tools", "trophub", 5, toolsUsed],
    ["tools15", "Globetrotter", "Use 15 different tools", "trophub", 15, toolsUsed],
    ["tools25", "Whole universe", "Use 25 different tools", "trophub", 25, toolsUsed],
    ["streak3", "Warming up", "3 days in a row", "trophub", 3, (x) => streaks(days(x)).best],
    ["streak7", "Full week", "7 days in a row", "trophub", 7, (x) => streaks(days(x)).best],
    ["streak30", "Unstoppable", "30 days in a row", "trophub", 30, (x) => streaks(days(x)).best],
    ["battle1", "Challenger", "Win a friend battle", "tropbench", 1, battlesWon],
    ["battle10", "Undefeated spirit", "Win 10 friend battles", "tropbench", 10, battlesWon],
    ["bench8", "Full check-up", "Try every TropBench test", "tropbench", 8, () => count(get("tropbench.v1").scores, (a) => len(a) > 0)],
    ["bench200", "Lightning", "Average under 220 ms in Reaction time", "tropbench", 1, () => (Array.isArray(obj(get("tropbench.v1").scores).react) && get("tropbench.v1").scores.react.some((s) => s && s.v > 0 && s.v < 220) ? 1 : 0)],
    ["trivia100", "Know-it-all", "100 right answers in TropTrivia", "troptrivia", 100, () => sum(get("troptrivia.v1").stats, (s) => s && s[0])],
    ["trivia10", "Perfect ten", "10 out of 10 in a Classic quiz", "troptrivia", 10, () => +obj(get("troptrivia.v1").best).classic || 0],
    ["sudoku10", "Number cruncher", "Solve 10 sudokus", "tropsudoku", 10, () => sum(get("tropsudoku.v1").bests, (b) => b && b.n)],
    ["type60", "Fast fingers", "Type 60 words a minute", "troptype", 60, () => most((get("troptype.v1").hist || []).map((h) => obj(h).wpm || 0))],
    ["geo5", "Map reader", "Learn 5 GeoGuessr lessons in TropMeta", "tropmeta", 5, () => count(get("tropgeo.v1").learned, Boolean)],
    ["chess5", "Tactician", "Learn 5 chess lessons in TropMeta", "tropmeta", 5, () => count(get("tropchess.v1").learned, Boolean)],
    ["cards7", "Good memory", "Study flashcards on 7 days", "tropcards", 7, () => keys(get("tropcards.v1").history)],
    ["lang7", "Polyglot", "Practise a language course on 7 days", "tropyglot", 7, () => most(["mandarin", "japanese", "korean"].map((l) => keys(get("trop" + l + ".v1").log)))],
    ["code25", "Coder", "Solve 25 TropCode exercises", "tropcode", 25, () => keys(get("tropcode:local").s)],
    ["beat3", "Beat maker", "Save 3 beats in TropMusic", "tropmusic", 3, () => len(get("tropmusic.v1").beats)],
    ["gym10", "Strong start", "Log 10 workouts", "tropgym", 10, () => len(get("tropgym.v1").workouts)],
    ["gym50", "Iron habit", "Log 50 workouts", "tropgym", 50, () => len(get("tropgym.v1").workouts)],
    ["save1", "Goal reached", "Fill a savings goal in TropSave", "tropsave", 1, () => (get("tropsave.v1").goals || []).filter((g) => g && g.target > 0 && (g.log || []).reduce((a, l) => a + (+l.amount || 0), 0) >= g.target).length],
    ["daily10", "Daily player", "Play TropDaily on 10 days", "tropdaily", 10, () => count(get("tropdaily.v1").days, (d) => count(d, (g) => g && typeof g.s === "number" && !g.late) > 0)],
    ["boss1", "Boss slayer", "Beat the boss of the week in TropDaily", "tropdaily", 1, () => count(get("tropdaily.v1").boss, (b) => b && b.w === 1)],
    ["boss5", "Giant killer", "Beat 5 weekly bosses", "tropdaily", 5, () => count(get("tropdaily.v1").boss, (b) => b && b.w === 1)],
    ["bossp", "Untouchable", "Beat a weekly boss without losing a heart", "tropdaily", 1, () => count(get("tropdaily.v1").boss, (b) => b && b.p === 1)]
  ].filter((b) => TV.find(b[3]));
  const at = (b, x) => { try { return +b[5](x) || 0; } catch (e) { return 0; } };

  function summary() {
    const x = TV.getXp(), all = days(x), got = BADGES.filter((b) => x.b[b[0]]);
    const xp = Object.values(obj(x.d)).reduce((a, d) => a + (+obj(d).xp || 0), 0) + Object.keys(x.b).length * BADGE_XP;
    const level = levelOf(xp), from = startOf(level), to = startOf(level + 1);
    return { xp, level, title: titleOf(level), from, to, left: to - xp, pct: Math.round(((xp - from) / (to - from)) * 100), today: all[TV.today()] || 0, streak: streaks(all), badges: got.length, of: BADGES.length, x };
  }
  /* themes: what you get at which level (the lists are SKINS in tropverse.js) */
  const GIFTS = Object.entries(TV.skins).flatMap(([kind, list]) => list.filter((g) => g.lv > 1).map((g) => ({ ...g, kind }))).sort((a, b) => a.lv - b.lv);
  const giftsIn = (from, to) => GIFTS.filter((g) => g.lv > from && g.lv <= to);
  const nextGift = (lv) => GIFTS.find((g) => g.lv > lv);
  const WHAT = { color: "colours", logo: "logo animation", frame: "profile frame" };
  /* hand out new badges; returns the names */
  function check() {
    if (TV.isFrozen()) return [];
    const x = TV.getXp(), fresh = BADGES.filter((b) => !x.b[b[0]] && at(b, x) >= b[4]);
    if (!fresh.length) return [];
    fresh.forEach((b) => (x.b[b[0]] = Date.now()));
    TV.save("tropverse.xp", x);
    return fresh.map((b) => b[1]);
  }

  /* ---- the card ---- */
  const medal = (s) => `<span class="tv-lv__ring" style="--p:${s.pct}%" aria-hidden="true"><b>${s.level}</b></span>`;
  const num = (n) => n.toLocaleString("en");
  const plural = (n, w) => `${num(n)} ${w}${n === 1 ? "" : "s"}`;
  function fill(el) {
    const s = summary();
    const html = `<div class="tv-lv">${medal(s)}<div class="tv-lv__main"><div class="tv-lv__top"><b>Level ${s.level} · ${esc(s.title)}</b><span>${num(s.xp)} XP</span></div>
      <div class="tv-progress" style="--p:${s.pct}%" role="progressbar" aria-valuenow="${s.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress to level ${s.level + 1}"><i></i></div>
      <div class="tv-lv__sub">${num(s.left)} XP to level ${s.level + 1}${s.today ? ` · ${num(s.today)} today` : ""}${s.streak.now > 1 ? ` · ${s.streak.now} days in a row` : ""}</div></div>
      <div class="tv-lv__btns"><button type="button" class="tv-btn tv-btn--sm" data-tv-themes>Themes</button><button type="button" class="tv-btn tv-btn--sm" data-tv-badges>Badges ${s.badges}/${s.of}</button></div></div>`;
    if (el.__tvLv !== html) { el.__tvLv = html; el.innerHTML = html; }
  }
  const spots = () => document.querySelectorAll("[data-tv-levels]");
  const render = () => spots().forEach(fill);

  /* ---- all badges ---- */
  function open() {
    let d = document.getElementById("tvBadges");
    if (!d) {
      d = document.createElement("dialog"); d.id = "tvBadges"; d.className = "tv-dialog tv-lv-dialog"; d.setAttribute("aria-label", "Your level and badges");
      document.body.appendChild(d);
      d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
      d.addEventListener("change", (e) => { if (e.target.matches("[data-pops]")) TV.save("tropverse.xppops", e.target.checked); });
    }
    const s = summary(), x = s.x, rows = BADGES.map((b) => ({ b, got: x.b[b[0]], n: Math.min(b[4], at(b, x)) })).sort((p, q) => !!q.got - !!p.got || q.n / q.b[4] - p.n / p.b[4]);
    d.innerHTML = `<div class="tv-card__head"><h2>Level ${s.level} · ${esc(s.title)}</h2><button type="button" class="tv-btn tv-btn--sm" data-close>Close</button></div>
      <div class="tv-kpis"><div class="tv-kpi"><span>XP</span><b>${num(s.xp)}</b></div><div class="tv-kpi"><span>Streak</span><b>${plural(s.streak.now, "day")}</b></div><div class="tv-kpi"><span>Battles won</span><b>${battlesWon()}</b></div></div>
      <ul class="tv-lv-badges">${rows.map(({ b, got, n }) => { const t = TV.find(b[3]); return `<li class="${got ? "is-got" : ""}" style="--c:${t.color}"><span class="tv-tile" aria-hidden="true">${TV.glyph(t)}</span><div><b>${esc(b[1])}</b><small>${esc(b[2])}</small>${got ? `<small class="tv-lv-when">Earned ${esc(new Date(got).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }))}</small>` : b[4] > 1 ? `<div class="tv-progress" style="--p:${(n / b[4]) * 100}%"><i></i></div><small>${num(Math.floor(n))} of ${num(b[4])}</small>` : `<small>Not yet</small>`}</div></li>`; }).join("")}</ul>
      <p class="tv-small">You earn 10 XP for things you do in the tools, 20 extra for the first one each day, and ${BADGE_XP} for a badge. Harder things give more.</p>
      <label class="tv-check"><input type="checkbox" data-pops ${TV.load("tropverse.xppops", true) !== false ? "checked" : ""}> Show a small “+10 XP” when I earn some</label>`;
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest) return;
    if (e.target.closest("[data-tv-badges]")) { e.preventDefault(); open(); }
    if (e.target.closest("[data-tv-themes]")) { e.preventDefault(); TV.openThemes(); }
  });

  /* ---- telling you ---- */
  let pop = null, popSum = 0, popTimer = 0;
  function popXp(n) {
    if (TV.load("tropverse.xppops", true) === false) return;
    if (!pop) { pop = document.createElement("div"); pop.className = "tv-xp-pop"; pop.setAttribute("aria-hidden", "true"); document.body.appendChild(pop); }
    popSum += n; pop.textContent = `+${popSum} XP`; pop.classList.remove("is-on"); void pop.offsetWidth; pop.classList.add("is-on");
    clearTimeout(popTimer); popTimer = setTimeout(() => { pop.classList.remove("is-on"); popSum = 0; }, 1800);
  }
  function news(silent) {
    const first = TV.load(SEEN, null) === null, names = check(), lv = summary().level, seen = +TV.load(SEEN, 0) || 0;
    if (lv !== seen) TV.save(SEEN, lv);
    render();
    if (silent) return;
    if (first) { if (names.length || lv > 1) TV.toast(`Levels are here: you start at level ${lv}${names.length ? ` with ${plural(names.length, "badge")}` : ""}.`, 5000); return; }
    if (lv > seen) {
      const got = giftsIn(seen, lv), gift = !got.length ? "" : got.length > 2 ? ` You unlocked ${got.length} new themes.` : ` You unlocked ${got.map((g) => `${g.name} (${WHAT[g.kind]})`).join(" and ")}.`;
      TV.toast(`Level ${lv}!${titleOf(lv) === titleOf(seen) ? "" : ` New title: ${titleOf(lv)}.`}${gift}`, gift ? 6000 : 4000);
    }
    if (names.length) TV.toast(names.length > 2 ? `${names.length} new badges` : `New badge: ${names.join(" and ")}`, 4000);
  }
  let timer = 0;
  const soon = (silent) => { clearTimeout(timer); timer = setTimeout(() => news(silent), 400); }; // after the tool has saved
  document.addEventListener("tropverse:xp", (e) => { if (!e.detail.quiet) popXp(e.detail.xp); soon(); });
  document.addEventListener("tropverse:synced", () => soon(true));
  window.addEventListener("storage", (e) => { if (e.key === "tropverse.xp") render(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
  // the card also works in windows that are made later, such as the account window
  new MutationObserver((l) => { if (l.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches("[data-tv-levels]") || n.querySelector("[data-tv-levels]"))))) render(); }).observe(document.body, { childList: true, subtree: true });

  window.TropLevels = { summary, nextGift, WHAT, check, open, render, badges: BADGES, levelOf, startOf };
  news(false);
})();
