/* TropGames party: one phone, passed around. Every party game is one entry in P with
   min (players), how, and play(host, ctx). ctx: { players, short (inside a party night), session, done(points) }
   where points is { name: points }. The same game runs on its own or as a round of a party night. */
(() => {
  "use strict";
  const TG = window.TG, { TV, esc, state, save, rnd, pick, shuffle, sound, buzz } = TG, W = window.TG_WORDS;
  const INK = ["#d6336c", "#1c7ed6", "#2f9e44", "#e8590c", "#7048e8", "#0c8599", "#a5670a", "#c2255c", "#495057", "#5c940d", "#364fc7", "#862e9c"];
  let api = null;
  const timer = (fn, ms) => { const t = setInterval(fn, ms); api.onLeave(() => clearInterval(t)); return () => clearInterval(t); };
  const later = (fn, ms) => { const t = setTimeout(fn, ms); api.onLeave(() => clearTimeout(t)); return () => clearTimeout(t); };
  const on = (host, sel, fn) => host.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const box = (html, cls = "") => `<div class="stage ${cls}">${html}</div>`;
  const people = (list, attr = "data-p") => `<div class="people">${list.map((n) => `<button type="button" class="tv-btn" ${attr}="${esc(n)}">${esc(n)}</button>`).join("")}</div>`;
  const and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);

  // a word nobody has seen for a while; what's been used is remembered on this device
  const OLD = "tropgames.used";
  function fresh(kind, n, take = 1) {
    const all = TV.load(OLD, {}) || {}; let used = Array.isArray(all[kind]) ? all[kind] : [];
    if (n - used.length < take) used = used.slice(-Math.max(0, Math.floor(n / 4)));
    const have = new Set(used), out = shuffle([...Array(n).keys()].filter((i) => !have.has(i))).slice(0, take);
    all[kind] = [...used, ...out]; TV.save(OLD, all); return out;
  }

  /* hand the phone round so everyone sees only their own card */
  function deal(host, players, card, done) {
    let i = 0;
    const next = () => {
      if (i >= players.length) return done();
      const n = players[i];
      host.innerHTML = box(`<p class="k">${i + 1} of ${players.length}</p><h2>Pass the phone to ${esc(n)}</h2><p>Make sure nobody else can see the screen.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-see>I'm ${esc(n)}, show me</button>`);
      on(host, "[data-see]", () => { host.innerHTML = box(`<p class="k">${esc(n)}, only for you</p>${card(n)}<button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-hide>Got it, hide</button>`, "secret"); on(host, "[data-hide]", () => { i++; next(); }); });
    };
    next();
  }
  /* a guess that counts when it's right, or when the group says so */
  function guess(host, name, word, done) {
    host.innerHTML = box(`<p class="k">Last chance, ${esc(name)}</p><h2>What was the word?</h2><form class="ask"><input class="tv-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your guess" enterkeyhint="done"><button class="tv-btn tv-btn--primary" type="submit">Guess</button></form>`);
    host.querySelector("input").focus({ preventScroll: true });
    host.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault(); const v = host.querySelector("input").value.trim(); if (!v) return;
      const local = window.TropI18n ? window.TropI18n.t(word) : word, flat = (x) => x.trim().toLowerCase(); // the word shows translated, so that counts too
      if (TG.same(v, word) || TG.same(v, local) || flat(v) === flat(local)) return done(true, v);
      host.innerHTML = box(`<p>${esc(name)} said <b>${esc(v)}</b>.</p><h2>It was ${esc(word)}</h2><div class="tv-row mid"><button class="tv-btn tv-btn--primary" type="button" data-r="0">Wrong</button><button class="tv-btn" type="button" data-r="1">Close enough, count it</button></div>`);
      on(host, "[data-r]", (b) => done(b.dataset.r === "1", v));
    });
  }

  const P = {};
  /* ---- Mr. White ---- */
  const roles = (n) => ({ white: 1, under: n < 5 ? 0 : n < 7 ? 1 : n < 9 ? 2 : 3 });
  P.white = {
    name: "Mr. White", min: 3, blurb: "One of you has no word. Find them", icon: '<path d="M5 11h14"/><path d="M7.5 11l1.2-6.2a1 1 0 0 1 1.3-.7l2 .7 2-.7a1 1 0 0 1 1.3.7L16.5 11"/><circle cx="8" cy="16" r="2.6"/><circle cx="16" cy="16" r="2.6"/><path d="M10.6 15.6q1.4-.9 2.8 0"/>',
    how: "Everyone gets the same secret word, except Mr. White, who gets nothing and has to bluff. With five or more players there's also an undercover with a slightly different word, who doesn't know it. Take turns saying one word about yours, then vote someone out.",
    options(n, o) {
      const d = roles(n), max = Math.ceil(n / 2) - 1, w = Math.max(0, Math.min(max, o.white ?? d.white)), u = Math.max(0, Math.min(max - w, o.under ?? d.under));
      return { white: w + u ? w : 1, under: u, max };
    },
    setup(host, players, redraw) {
      const o = (state.opt.white = state.opt.white || {}), r = P.white.options(players.length, o);
      const row = (k, t) => `<div class="step"><span>${t}</span><button type="button" class="tv-btn tv-btn--sm" data-k="${k}" data-d="-1" aria-label="Fewer: ${t}">−</button><b>${r[k]}</b><button type="button" class="tv-btn tv-btn--sm" data-k="${k}" data-d="1" aria-label="More: ${t}">+</button></div>`;
      host.innerHTML = row("white", "Mr. White, no word") + row("under", "Undercover, other word");
      on(host, "[data-k]", (b) => { const v = { ...r }; v[b.dataset.k] += +b.dataset.d; if (v.white < 0 || v.under < 0 || v.white + v.under > r.max || v.white + v.under < 1) return TV.toast(v.white + v.under > r.max ? "Too many for this group" : "Somebody has to be the odd one out"); o.white = v.white; o.under = v.under; save(); redraw(); });
    },
    play(host, ctx) {
      const all = ctx.players, r = P.white.options(all.length, ctx.short ? {} : state.opt.white || {}), role = {}, word = {};
      const pair = shuffle(W.pairs[fresh("pairs", W.pairs.length)[0]]), mixed = shuffle(all);
      mixed.forEach((n, i) => { role[n] = i < r.white ? "white" : i < r.white + r.under ? "under" : "civil"; word[n] = role[n] === "white" ? "" : pair[role[n] === "under" ? 1 : 0]; });
      let alive = all.slice(), round = 1;
      const what = { white: "Mr. White", under: "the undercover", civil: "a civilian" };
      const end = (won, text) => {
        const pts = {}; all.forEach((n) => (pts[n] = won === "civil" ? (role[n] === "civil" ? 2 : 0) : won === "white" ? (role[n] === "white" && alive.concat(ctx.guesser || []).includes(n) ? 4 : 0) : role[n] !== "civil" && alive.includes(n) ? 4 : 0));
        ctx.done(pts, `<h2>${text}</h2><p>The word was <b>${esc(pair[0])}</b>${r.under ? `, the undercover had <b>${esc(pair[1])}</b>` : ""}.</p><ul class="roles">${all.map((n) => `<li><span>${esc(n)}</span><b>${{ white: "Mr. White", under: "Undercover", civil: "Civilian" }[role[n]]}</b></li>`).join("")}</ul>`);
      };
      function check() {
        const bad = alive.filter((n) => role[n] !== "civil"), good = alive.length - bad.length;
        if (!bad.length) return end("civil", "The civilians win!");
        if (good <= 1) return end("bad", `${and(bad.map(esc))} win${bad.length === 1 ? "s" : ""}!`);
        round++; talk();
      }
      function talk() {
        const k = rnd(alive.length); let order = alive.slice(k).concat(alive.slice(0, k));
        while (role[order[0]] === "white") order.push(order.shift()); // Mr. White never has to start
        host.innerHTML = box(`<p class="k">Round ${round}</p><h2>Say one word about yours</h2><p>In this order. Don't make it too easy for Mr. White.</p><ol class="order">${order.map((n) => `<li>${esc(n)}</li>`).join("")}</ol><p>Talk it over, count to three and point at someone.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-vote>We've voted</button>`);
        on(host, "[data-vote]", vote);
      }
      function vote() {
        host.innerHTML = box(`<h2>Who got the most votes?</h2>${people(alive)}<div class="tv-row mid"><button class="tv-btn tv-btn--ghost" type="button" data-tie>It's a tie, another round</button></div>`);
        on(host, "[data-p]", (b) => out(b.dataset.p)); on(host, "[data-tie]", () => { round++; talk(); });
      }
      function out(n) {
        alive = alive.filter((x) => x !== n); sound(role[n] === "civil" ? "no" : "ok");
        host.innerHTML = box(`<p class="k">${esc(n)} is out</p><h2>${esc(n)} was ${what[role[n]]}</h2><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-on>${role[n] === "white" ? "Guess the word" : "Continue"}</button>`);
        on(host, "[data-on]", () => { if (role[n] !== "white") return check(); guess(host, n, pair[0], (right) => { if (right) { ctx.guesser = [n]; const was = alive; alive = []; end("white", `${esc(n)} guessed it and wins!`); alive = was; } else check(); }); });
      }
      deal(host, all, (n) => (word[n] ? `<p>Your word is</p><div class="word">${esc(word[n])}</div><p class="tv-small">Remember it. Don't say it out loud.</p>` : `<div class="word">You're Mr. White</div><p>You have no word. Listen well, blend in, and try to work out what it is.</p>`), talk);
    }
  };

  /* ---- Trivia ---- */
  P.quiz = {
    name: "Quick Trivia", min: 2, blurb: "Take turns, steal the ones they miss", icon: '<path d="M7.8 8.2a4.2 4.2 0 1 1 6.3 3.6c-1.3.8-2.1 1.7-2.1 3.2v.4"/><circle cx="12" cy="19.6" r="1.6" fill="currentColor" stroke="none"/>',
    how: "Everyone gets their own questions, with 20 seconds for each. Right is 2 points. Wrong, and the next player can steal it for 1.",
    async play(host, ctx) {
      try { await TG.need("trivia/bank.js"); } catch (e) { host.innerHTML = box(`<h2>The questions couldn't load</h2><p>Check your connection and try again.</p><button class="tv-btn" type="button" data-r>Try again</button>`); on(host, "[data-r]", () => P.quiz.play(host, ctx)); return; }
      if (!host.isConnected) return;
      const BANK = window.TROP_TRIVIA.trim().split("\n").map((l) => l.split("|")), pts = {}, all = ctx.players, per = ctx.short ? 1 : 3; all.forEach((n) => (pts[n] = 0));
      const qs = fresh("trivia", BANK.length, all.length * per); let i = 0;
      const ask = () => {
        if (i >= qs.length) return ctx.done(pts, `<h2>Quiz done</h2>`);
        const n = all[i % all.length], [, q, a, x, y, z] = BANK[qs[i]], opts = shuffle([a, x, y, z]), gone = []; let turn = n, stop = null, left = 0, busy = false;
        const draw = () => {
          host.innerHTML = box(`<p class="k">Question ${i + 1} of ${qs.length}</p><p class="turn">${turn === n ? `${esc(n)}, this one's yours` : `${esc(turn)} can steal it`}</p><h2 class="q">${esc(q)}</h2><div class="opts">${opts.map((o, k) => `<button type="button" class="opt ${gone.includes(k) ? "no" : ""}" data-o="${k}" ${gone.includes(k) ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div><div class="tv-progress" style="--p:100%"><i></i></div>`);
          on(host, "[data-o]", (b) => answer(+b.dataset.o)); left = turn === n ? 20 : 10; const t0 = Date.now(), full = left; if (stop) stop();
          stop = timer(() => { const s = full - (Date.now() - t0) / 1000, bar = host.querySelector(".tv-progress"); if (bar) bar.style.setProperty("--p", Math.max(0, (s / full) * 100) + "%"); if (s <= 0) answer(-1); }, 200);
        };
        const answer = (k) => {
          if (busy) return; stop();
          if (opts[k] === a) { pts[turn] += turn === n ? 2 : 1; sound("ok"); return reveal(`${esc(turn)} gets it`); }
          sound("no"); if (k >= 0) gone.push(k);
          if (turn === n) { turn = all[(all.indexOf(n) + 1) % all.length]; busy = true; later(() => { busy = false; draw(); }, 350); } else reveal("Nobody got it");
        };
        const reveal = (t) => {
          busy = true; host.querySelectorAll("[data-o]").forEach((b) => { b.disabled = true; if (opts[+b.dataset.o] === a) b.className = "opt yes"; });
          const end = document.createElement("div"); end.className = "after"; end.innerHTML = `<p><b>${t}</b></p><button class="tv-btn tv-btn--primary" type="button">Next</button>`; host.querySelector(".tv-progress").replaceWith(end);
          end.querySelector("button").addEventListener("click", () => { i++; ask(); }); end.querySelector("button").focus({ preventScroll: true });
        };
        draw();
      };
      ask();
    }
  };

  /* ---- Draw and guess ---- */
  const themes = Object.keys(W.draw), DRAW = themes.flatMap((t) => W.draw[t].split(",").map((w) => [w, t]));
  const COLORS = ["#14201c", "#d6336c", "#1c7ed6", "#2f9e44", "#f08c00", "#8d5a2b"];
  P.draw = {
    name: "Draw and Guess", min: 3, blurb: "One draws, the rest shout", icon: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4.5 1.5L5 15z"/><path d="M14.5 5.5l3 3"/><path d="M13 20.5h7"/>',
    how: "The artist picks a word and draws it in 60 seconds, without letters or numbers. The rest shout what they see. First to get it: 2 points, and 1 for the artist.",
    play(host, ctx) {
      const pts = {}, s = ctx.session; ctx.players.forEach((n) => (pts[n] = 0)); let list = ctx.players.slice();
      if (ctx.short && list.length > 3) { s.drew = (s.drew || []).filter((n) => list.includes(n)); let rest = shuffle(list.filter((n) => !s.drew.includes(n))); if (rest.length < 3) { rest = rest.concat(shuffle(list.filter((n) => !rest.includes(n)))); s.drew = []; } list = rest.slice(0, 3); s.drew = s.drew.concat(list); }
      let i = 0;
      const next = () => {
        if (i >= list.length) return ctx.done(pts, "<h2>Pens down</h2>");
        const n = list[i], words = fresh("draw", DRAW.length, 3).map((k) => DRAW[k][0]);
        host.innerHTML = box(`<p class="k">Drawing ${i + 1} of ${list.length}</p><h2>Pass the phone to ${esc(n)}</h2><p>You're the artist. Nobody else looks.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-see>Show my words</button>`);
        on(host, "[data-see]", () => { host.innerHTML = box(`<p class="k">${esc(n)}, only for you</p><h2>Pick one to draw</h2><div class="opts one">${words.map((w) => `<button type="button" class="opt" data-w="${esc(w)}">${esc(w)}</button>`).join("")}</div><p class="tv-small">The clock starts when you tap.</p>`, "secret"); on(host, "[data-w]", (b) => paint(n, b.dataset.w)); });
      };
      const paint = (n, w) => {
        host.innerHTML = `<div class="drawbar"><b id="dt">60</b><span>${esc(n)} is drawing</span><button class="tv-btn tv-btn--sm tv-btn--primary" type="button" data-got>Guessed!</button></div><div id="dp"></div><div class="tools">${COLORS.map((c, k) => `<button type="button" class="dot" style="background:${c}" data-c="${c}" aria-label="Colour ${k + 1}" aria-pressed="${!k}"></button>`).join("")}<button class="tv-btn tv-btn--sm" type="button" data-u>Undo</button><button class="tv-btn tv-btn--sm" type="button" data-x>Clear</button></div>`;
        const p = TG.pad(host.querySelector("#dp")); api.onLeave(p.stop); let over = false;
        on(host, "[data-c]", (b) => { p.color = b.dataset.c; host.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }); on(host, "[data-u]", p.undo); on(host, "[data-x]", p.clear);
        const t0 = Date.now(), stop = timer(() => { const s = Math.max(0, Math.ceil(60 - (Date.now() - t0) / 1000)), el = host.querySelector("#dt"); if (el && el.textContent !== String(s)) { el.textContent = s; if (s <= 5 && s) sound("tick"); } if (!s) fin(); }, 200);
        const fin = () => {
          if (over) return; over = true; stop(); p.lock(true); sound("go");
          const q = host.querySelector(".tools"); q.className = "stage"; q.innerHTML = `<h2>It was: ${esc(w)}</h2><p>Who said it first?</p>${people(ctx.players.filter((x) => x !== n))}<button class="tv-btn tv-btn--ghost" type="button" data-none>Nobody</button>`;
          host.querySelector("[data-got]").hidden = true; q.scrollIntoView({ block: "nearest", behavior: "smooth" });
          on(q, "[data-p]", (b) => { pts[b.dataset.p] += 2; pts[n] += 1; p.stop(); i++; next(); }); on(q, "[data-none]", () => { p.stop(); i++; next(); });
        };
        on(host, "[data-got]", fin);
      };
      next();
    }
  };

  /* ---- Reaction duel ---- */
  P.duel = {
    name: "Reaction Duel", min: 2, blurb: "Two thumbs, one screen. Tap on green", icon: '<path d="M13.5 2.5L4.5 14h7l-1 7.5 9-11.5h-7z"/>',
    how: "Put the phone between two players. When your side turns green, tap it first. Other colours are traps: tap too early and the point goes to the other side. First to 3 wins the duel and gets 2 points.",
    play(host, ctx) {
      const pts = {}, mix = shuffle(ctx.players), pairs = []; mix.forEach((n) => (pts[n] = 0));
      for (let k = 0; k + 1 < mix.length; k += 2) pairs.push([mix[k], mix[k + 1]]); if (mix.length % 2) pairs.push([mix[mix.length - 1], mix[0]]);
      let i = 0;
      const next = () => { if (i >= pairs.length) return ctx.done(pts, "<h2>Duels done</h2>"); const [a, b] = pairs[i]; host.innerHTML = box(`<p class="k">Duel ${i + 1} of ${pairs.length}</p><h2>${esc(a)} against ${esc(b)}</h2><p>Put the phone flat between you.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Ready</button>`); on(host, "[data-go]", () => fight(a, b)); };
      const fight = (a, b) => {
        const el = document.createElement("div"); el.className = "duel"; el.innerHTML = `<button type="button" class="half top" data-s="0"><span></span></button><div class="mid"><b></b><button type="button" class="tv-btn tv-btn--sm" data-quit>Stop</button></div><button type="button" class="half" data-s="1"><span></span></button>`; document.body.appendChild(el); api.onLeave(() => el.remove());
        const names = [a, b], sc = [0, 0], half = [...el.querySelectorAll(".half")], say = (x, y) => half.forEach((h, k) => (h.firstChild.innerHTML = k ? y : x)), mid = el.querySelector("b"); let phase = "", off = [];
        const cls = (c) => half.forEach((h) => (h.className = "half " + (h === half[0] ? "top " : "") + c)), wait = (f, ms) => off.push(later(f, ms)), still = () => off.splice(0).forEach((f) => f());
        const round = () => { still(); mid.textContent = `${sc[0]} : ${sc[1]}`; cls("red"); say(`${esc(a)}<small>Wait for green</small>`, `${esc(b)}<small>Wait for green</small>`); phase = "wait"; let t = 900 + rnd(2200); const traps = Math.random() < 0.45 ? 1 + rnd(2) : 0; for (let k = 0; k < traps; k++) { const c = pick(["blue", "yellow", "purple"]); wait(() => cls(c), t); t += 450 + rnd(500); wait(() => cls("red"), t); t += 500 + rnd(1300); } wait(() => { phase = "go"; cls("green"); say(`<b>TAP!</b>`, `<b>TAP!</b>`); sound("go"); }, t); };
        const point = (w, why) => { still(); phase = "rest"; sc[w]++; mid.textContent = `${sc[0]} : ${sc[1]}`; buzz(30); cls(""); half[w].classList.add("green"); half[1 - w].classList.add("grey"); const m = [0, 1].map((k) => (k === w ? `Point!` : why)); say(m[0], m[1]); if (sc[w] >= 3) { phase = "over"; pts[names[w]] += 2; sound("win"); say(w ? "Next time" : `${esc(a)} wins!`, w ? `${esc(b)} wins!` : "Next time"); wait(() => { el.remove(); i++; next(); }, 2200); } else wait(round, 1500); };
        half.forEach((h, k) => h.addEventListener("pointerdown", (e) => { e.preventDefault(); if (phase === "wait") { sound("no"); point(1 - k, "Too early!"); } else if (phase === "go") point(k, "Too slow!"); }));
        el.querySelector("[data-quit]").addEventListener("click", () => { still(); el.remove(); next(); }); round();
      };
      next();
    }
  };

  /* ---- Hot Potato ---- */
  P.potato = {
    name: "Hot Potato", min: 3, blurb: "Say a word, pass it on, don't blow up", icon: '<circle cx="11" cy="14" r="7"/><path d="M15.5 8.5l2-2"/><path d="M17.5 6.5c.8-1.6 2-1.6 3-1"/><path d="M8 13.5a3 3 0 0 1 2.5-2.7"/>',
    how: "Say something that fits, then pass the phone on. No repeats. Somewhere between 15 and 45 seconds it blows up. Whoever is holding it gets nothing, the rest get a point.",
    play(host, ctx) {
      const pts = {}, n = ctx.short ? 2 : 4, ids = fresh("potato", W.potato.length, n); let i = 0; ctx.players.forEach((x) => (pts[x] = 0));
      const next = () => {
        if (i >= n) return ctx.done(pts, "<h2>The potato has cooled down</h2>");
        host.innerHTML = box(`<p class="k">Potato ${i + 1} of ${n}</p><h2>${esc(pick(ctx.players))} starts</h2><p>You'll see what to name when you tap Start.</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Start</button>`); on(host, "[data-go]", light);
      };
      const light = () => {
        host.innerHTML = box(`<div class="bomb" aria-hidden="true"><i></i></div><h2 class="big">${esc(W.potato[ids[i]])}</h2><p>Name one, pass it on!</p>`, "hot"); sound("tick");
        const total = 15000 + rnd(30000), t0 = Date.now(); let last = 0;
        const stop = timer(() => { const t = Date.now() - t0; if (t >= total) { stop(); return bang(); } const gap = 850 - 600 * Math.min(1, t / 40000); if (Date.now() - last > gap) { last = Date.now(); sound("tick"); } }, 60); // the ticking follows the clock, not the fuse, so it gives nothing away
      };
      const bang = () => { sound("boom"); buzz([200, 80, 300]); host.innerHTML = box(`<h2 class="big">BOOM!</h2><p>Who was holding it?</p>${people(ctx.players)}`, "boom"); on(host, "[data-p]", (b) => { ctx.players.forEach((x) => { if (x !== b.dataset.p) pts[x]++; }); i++; next(); }); };
      next();
    }
  };

  /* ---- Categories ---- */
  P.cats = {
    name: "Categories", min: 2, blurb: "One letter, eight cards, quickest mouth wins", icon: '<path d="M4 18L8.5 6 13 18"/><path d="M5.6 14h5.8"/><path d="M16 8h4.5"/><path d="M16 12.5h4.5"/><path d="M16 17h4.5"/>',
    how: "You get one letter and eight cards. Everyone plays at once: the first to shout something that fits and starts with the letter wins the card. You have 15 seconds a card.",
    play(host, ctx) {
      const pts = {}, L = W.letters[fresh("letters", W.letters.length)[0]], cards = fresh("cats", W.cats.length, 8); let i = 0; ctx.players.forEach((n) => (pts[n] = 0));
      const next = () => {
        if (i >= cards.length) return ctx.done(pts, `<h2>That was the ${L}</h2>`);
        host.innerHTML = box(`<p class="k">Card ${i + 1} of ${cards.length}</p><h2 class="big">${esc(W.cats[cards[i]])}</h2><p>that starts with</p><div class="letter">${L}</div><div class="tv-progress" style="--p:100%"><i></i></div><p>Who said it first?</p>${people(ctx.players)}<button class="tv-btn tv-btn--ghost" type="button" data-none>Nobody, next card</button>`);
        const t0 = Date.now(), stop = timer(() => { const s = 15 - (Date.now() - t0) / 1000, bar = host.querySelector(".tv-progress"); if (bar) bar.style.setProperty("--p", Math.max(0, (s / 15) * 100) + "%"); if (s <= 0) { stop(); sound("no"); const l = host.querySelector(".letter + .tv-progress + p"); if (l) l.textContent = "Time's up! Did anyone get it?"; } }, 200);
        on(host, "[data-p]", (b) => { stop(); pts[b.dataset.p]++; sound("ok"); i++; next(); }); on(host, "[data-none]", () => { stop(); i++; next(); });
      };
      host.innerHTML = box(`<p>Your letter is</p><div class="letter">${L}</div><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Start</button>`); on(host, "[data-go]", next);
    }
  };

  /* ---- Imposter Draw ---- */
  P.fake = {
    name: "Imposter Draw", min: 3, blurb: "One drawing, one line each, one faker", icon: '<path d="M4 19c2-6 4-2 6-7s3-6 5-3 3 1 5-3"/><circle cx="6" cy="6" r="2.4"/><path d="M15.5 17.5l4 4M19.5 17.5l-4 4"/>',
    how: "Everyone sees the same word, except the imposter, who only sees the theme. Make one drawing together: one line each, twice round. Then vote. Catch the imposter for 2 points each, unless they guess the word. If they get away with it, they win 4.",
    play(host, ctx) {
      const all = ctx.players, [w, theme] = DRAW[fresh("draw", DRAW.length)[0]], fake = pick(all), order = shuffle(all), laps = 2, total = order.length * laps; let i = 0;
      const colour = (n) => INK[all.indexOf(n) % INK.length];
      const end = (won, text) => { const pts = {}; all.forEach((n) => (pts[n] = won === "fake" ? (n === fake ? 4 : 0) : n === fake ? 0 : 2)); ctx.done(pts, `<h2>${text}</h2><p>The word was <b>${esc(w)}</b>. The imposter was <b>${esc(fake)}</b>.</p>`); };
      const paint = () => {
        host.innerHTML = `<div class="drawbar"><i class="ink"></i><span id="fw"></span></div><div id="dp"></div><div class="tools"><button class="tv-btn tv-btn--sm" type="button" data-u disabled>Try again</button><button class="tv-btn tv-btn--primary" type="button" data-n disabled>Done</button></div>`;
        const [u, n] = [host.querySelector("[data-u]"), host.querySelector("[data-n]")], p = TG.pad(host.querySelector("#dp"), { stroke() { p.lock(true); u.disabled = n.disabled = false; } }); api.onLeave(p.stop); p.size = 0.014;
        const turn = () => { const who = order[i % order.length]; p.color = colour(who); host.querySelector(".ink").style.background = p.color; host.querySelector("#fw").innerHTML = `<b>${esc(who)}</b>, draw one line <small>${i + 1} of ${total} · ${esc(theme)}</small>`; p.lock(false); u.disabled = n.disabled = true; n.textContent = i + 1 < total ? `Done, pass to ${order[(i + 1) % order.length]}` : "Done, vote"; };
        u.addEventListener("click", () => { p.undo(); p.lock(false); u.disabled = n.disabled = true; });
        n.addEventListener("click", () => { i++; if (i < total) return turn(); p.lock(true); vote(p); }); turn();
      };
      const vote = (p) => {
        host.querySelector(".drawbar").innerHTML = `<span>${order.map((n) => `<span class="who"><i class="ink" style="background:${colour(n)}"></i>${esc(n)}</span>`).join(" ")}</span>`;
        const q = host.querySelector(".tools"); q.className = "stage"; q.innerHTML = `<h2>Who's the imposter?</h2><p>Count to three and point. Who got the most votes?</p>${people(all)}<button class="tv-btn tv-btn--ghost" type="button" data-tie>It's a tie</button>`; q.scrollIntoView({ block: "nearest", behavior: "smooth" });
        const got = (n) => { p.stop(); if (n !== fake) { sound("no"); return end("fake", n ? `${esc(n)} is innocent. ${esc(fake)} got away!` : `A tie, so ${esc(fake)} got away!`); } sound("ok"); guess(host, fake, w, (right) => end(right ? "fake" : "all", right ? `Caught, but ${esc(fake)} knew the word!` : `You caught ${esc(fake)}!`)); };
        on(q, "[data-p]", (b) => got(b.dataset.p)); on(q, "[data-tie]", () => got(""));
      };
      deal(host, all, (n) => (n === fake ? `<div class="word">You're the imposter</div><p>The theme is <b>${esc(theme)}</b>. Draw as if you know what it is.</p>` : `<p>${esc(theme)}. Draw</p><div class="word">${esc(w)}</div>`), paint);
    }
  };

  /* ---- who's playing ---- */
  function players(host, min, changed) {
    const draw = (focus) => {
      host.innerHTML = `<div class="tv-card__head"><h2>Who's playing?</h2><span class="tv-small">${state.players.length ? state.players.length + " in" : ""}</span></div><div class="chips">${state.players.map((n, i) => `<span class="pl">${esc(n)}<button type="button" data-del="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join("")}</div><form class="ask"><input class="tv-input" maxlength="14" placeholder="${state.players.length ? "Next name" : "First name"}" aria-label="Name of a player" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button class="tv-btn" type="submit">Add</button></form>${state.players.length < min ? `<p class="tv-small">You need at least ${min}.</p>` : ""}`;
      on(host, "[data-del]", (b) => { state.players.splice(+b.dataset.del, 1); save(); draw(); changed(); });
      host.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); add(host.querySelector("input").value); draw(true); changed(); });
      if (focus) host.querySelector("input").focus({ preventScroll: true });
    };
    const add = (v) => { v.split(/[,;\n]/).map((n) => n.replace(/\s+/g, " ").trim().slice(0, 14)).filter(Boolean).forEach((n) => { if (state.players.some((p) => p.toLowerCase() === n.toLowerCase())) return TV.toast(`${n} is already in. Add a letter to tell them apart.`); if (state.players.length >= 12) return TV.toast("Twelve is the most that fits"); state.players.push(n); }); save(); };
    draw(); return () => { const i = host.querySelector("input"); if (i && i.value.trim()) { add(i.value); draw(); } };
  }
  const board = (scores, gain) => { const l = Object.keys(scores).sort((a, b) => scores[b] - scores[a]), rank = (n) => l.filter((x) => scores[x] > scores[n]).length + 1; return `<ol class="board">${l.map((n) => `<li class="${rank(n) === 1 && scores[n] ? "first" : ""}"><i>${rank(n)}</i><span>${esc(n)}</span>${gain && gain[n] ? `<em>+${gain[n]}</em>` : ""}<b>${scores[n]}</b></li>`).join("")}</ol>`; };
  const awake = () => { try { navigator.wakeLock && navigator.wakeLock.request("screen").then((l) => api.onLeave(() => l.release().catch(() => {})), () => {}); } catch (e) {} };

  /* ---- one game on its own; the scores add up while you keep playing ---- */
  Object.entries(P).forEach(([id, g]) => TG.add({
    id, name: g.name, group: "Party, on one phone", blurb: g.blurb, icon: g.icon, n: g.min > 2 ? 3 : 2.5, duo: g.min === 2,
    open(host, a) {
      api = a; const session = {}; let scores = {};
      const setup = () => {
        host.innerHTML = `<p class="g-how">${g.how}</p><section class="tv-card tv-card--pad" id="pp"></section><section class="tv-card tv-card--pad" id="po" hidden></section><button class="tv-btn tv-btn--primary tv-btn--lg wide" type="button" id="pgo">Start</button>`;
        const go = host.querySelector("#pgo"), extra = host.querySelector("#po");
        const check = () => { const n = state.players.length; go.disabled = n < g.min; if (g.setup) { extra.hidden = n < g.min; if (n >= g.min) g.setup(extra, state.players, check); } };
        const flush = players(host.querySelector("#pp"), g.min, check); check();
        go.addEventListener("click", () => { flush(); if (state.players.length < g.min) return; awake(); sound("ok"); run(); });
      };
      const run = () => {
        const list = state.players.slice(); list.forEach((n) => (scores[n] = scores[n] || 0)); Object.keys(scores).forEach((n) => { if (!list.includes(n)) delete scores[n]; });
        window.scrollTo(0, 0);
        g.play(host, { players: list, short: false, session, done(pts, html) {
          list.forEach((n) => (scores[n] += pts[n] || 0)); TG.record("party", "Played " + g.name, 0, { detail: list.length + " players" }); sound("win");
          host.innerHTML = box(html) + `<section class="tv-card tv-card--pad"><div class="tv-card__head"><h2>Scores</h2></div>${board(scores, pts)}<div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" data-again>Play again</button><button class="tv-btn" type="button" data-set>Change players</button><button class="tv-btn tv-btn--ghost" type="button" data-home>All games</button></div></section>`;
          on(host, "[data-again]", run); on(host, "[data-set]", setup); window.scrollTo(0, 0);
        } });
      };
      setup();
    }
  }));

  /* ---- party night: a mix of rounds with one scoreboard. It's saved after every round, so a closed tab loses nothing. ---- */
  TG.add({
    id: "party", name: "Party Night", group: "Party, on one phone", hide: true, n: 3, blurb: "", icon: "",
    open(host, a) {
      api = a; let night = state.party;
      const setup = () => {
        const o = (state.opt.party = state.opt.party || {}); o.off = Array.isArray(o.off) ? o.off : []; o.n = o.n || 6;
        host.innerHTML = `<p class="g-how">A mix of quick rounds with one scoreboard. Add everyone, choose how long, and pass the phone when it says so.</p><section class="tv-card tv-card--pad" id="pp"></section><section class="tv-card tv-card--pad"><div class="tv-card__head"><h2>What's in the mix?</h2></div><div class="mix" id="mix"></div><div class="tv-card__head" style="margin-top:18px"><h2>How long?</h2></div><div id="len"></div></section><button class="tv-btn tv-btn--primary tv-btn--lg wide" type="button" id="pgo">Start the party</button>`;
        const go = host.querySelector("#pgo"), mix = host.querySelector("#mix"), len = host.querySelector("#len");
        const okay = () => Object.keys(P).filter((k) => !o.off.includes(k) && P[k].min <= state.players.length);
        const check = () => {
          const n = state.players.length;
          mix.innerHTML = Object.entries(P).map(([k, g]) => `<button type="button" class="tv-chip" data-g="${k}" aria-pressed="${!o.off.includes(k)}" ${n >= 2 && g.min > n ? 'disabled title="Needs one more player"' : ""}>${g.name}</button>`).join("");
          on(mix, "[data-g]", (b) => { const k = b.dataset.g; o.off = o.off.includes(k) ? o.off.filter((x) => x !== k) : [...o.off, k]; save(); check(); });
          len.innerHTML = TG.seg("n", [[4, "4 rounds"], [6, "6"], [10, "10"]], o.n); on(len, "[data-v]", (b) => { o.n = +b.dataset.v; save(); check(); });
          go.disabled = n < 2 || !okay().length;
        };
        const flush = players(host.querySelector("#pp"), 2, check); check();
        go.addEventListener("click", () => {
          flush(); const ids = okay(); if (state.players.length < 2 || !ids.length) return; let list = [];
          while (list.length < o.n) { let more = shuffle(ids); if (more.length > 1 && more[0] === list[list.length - 1]) more.push(more.shift()); list = list.concat(more); }
          night = state.party = { list: list.slice(0, o.n), i: 0, scores: Object.fromEntries(state.players.map((n) => [n, 0])), players: state.players.slice(), session: {} }; save(); sound("ok"); awake(); round();
        });
      };
      const round = () => {
        const g = P[night.list[night.i]]; a.side.textContent = `Round ${night.i + 1} of ${night.list.length}`; window.scrollTo(0, 0);
        host.innerHTML = box(`<span class="ricon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.icon}</svg></span><p class="k">Round ${night.i + 1}</p><h2 class="big">${g.name}</h2><p>${g.how}</p><button class="tv-btn tv-btn--primary tv-btn--lg" type="button" data-go>Play</button><button class="tv-btn tv-btn--ghost" type="button" data-skip>Skip this one</button>`);
        on(host, "[data-go]", () => { awake(); g.play(host, { players: night.players.slice(), short: true, session: night.session, done(pts, html) { night.players.forEach((n) => (night.scores[n] += pts[n] || 0)); TG.record("party", "Played " + g.name, 0, { detail: "Party night" }); after(pts, html); } }); });
        on(host, "[data-skip]", () => after(null, ""));
      };
      const after = (pts, html) => {
        night.i++; const over = night.i >= night.list.length; save(); window.scrollTo(0, 0);
        if (over) return finish(html, pts); if (!pts) return round(); sound("win");
        host.innerHTML = box(html) + `<section class="tv-card tv-card--pad"><div class="tv-card__head"><h2>After round ${night.i}</h2></div>${board(night.scores, pts)}<div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" data-next>Next: ${P[night.list[night.i]].name}</button><button class="tv-btn tv-btn--ghost" type="button" data-stop>Stop here</button></div></section>`;
        on(host, "[data-next]", round); on(host, "[data-stop]", () => finish("", null));
      };
      const finish = (html, pts) => {
        const s = night.scores, top = Math.max(...Object.values(s)), win = Object.keys(s).filter((n) => s[n] === top && top > 0); state.party = null; save(); a.side.textContent = ""; sound("win");
        host.innerHTML = (html ? box(html) : "") + box(`<div class="crown" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 7l4.5 4L12 4l4.500 7L21 7l-1.800 11H4.800z"/></svg></div><h2 class="big">${win.length ? `${and(win.map(esc))} win${win.length === 1 ? "s" : ""}!` : "Nobody scored. Rematch?"}</h2>`) + `<section class="tv-card tv-card--pad">${board(s, pts)}<div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" data-again>Another party</button><button class="tv-btn tv-btn--ghost" type="button" data-home>All games</button></div></section>`;
        on(host, "[data-again]", setup);
      };
      const valid = night && Array.isArray(night.list) && night.i < night.list.length && night.list.every((k) => P[k]) && Array.isArray(night.players) && night.scores; if (!valid) return setup();
      night.session = night.session || {};
      host.innerHTML = box(`<h2>Your party is still on</h2><p>Round ${night.i + 1} of ${night.list.length} is next.</p>`) + `<section class="tv-card tv-card--pad">${board(night.scores)}<div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" data-on>Carry on</button><button class="tv-btn" type="button" data-new>Start a new one</button></div></section>`;
      on(host, "[data-on]", round); on(host, "[data-new]", () => { state.party = null; save(); setup(); });
    }
  });
  TG.PARTY = P;
})();
