/* TropVerse friend battles. Everything a battle needs is in the link itself (after the #, so it never reaches a server):
   which test, your score, your name and, for trivia, which questions. No account needed.
     you play -> "Challenge a friend" -> link -> the friend plays the same -> "Send the result" -> a link back
   Used by TropBench, and by TropGames and its trivia:
     const B = TropBattle.setup({ game, describe, valid, box, play, again })
     B.offer(battle)          the "Challenge a friend" button (html)
     B.finish(score)          html for the result when a challenge was being played, or "" */
(function () {
  "use strict";
  const TV = window.TropVerse, esc = TV.esc;
  const STORE = "tropverse.battles", NAME = "tropverse.name";
  const all = () => { const b = TV.load(STORE, {}); return b && typeof b === "object" && !Array.isArray(b) ? b : {}; };
  function put(id, v) {
    const b = all(); b[id] = { ...(b[id] || {}), ...v, at: Date.now() };
    Object.keys(b).sort((x, y) => b[y].at - b[x].at).slice(200).forEach((k) => { if (b[k].won !== 1) delete b[k]; });
    TV.save(STORE, b); return b[id];
  }
  const clean = (s) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "").trim().slice(0, 24);
  const enc = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const dec = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const num = (v) => typeof v === "number" && isFinite(v) && v >= 0 && v < 1e6;
  const ID = /^[a-z0-9]{6,20}$/;

  function setup(o) {
    let cur = null; // the challenge being answered
    const box = o.box, url = (code) => TV.url(o.game) + "#battle=" + code;
    const cmp = (mine, theirs, t) => (mine === theirs ? 0 : (mine < theirs) === !!o.describe(t).low ? 1 : -1);
    const show = (t, s) => { const d = o.describe(t); return `${s}${d.of ? "/" + d.of : ""}${d.unit ? " " + d.unit : ""}`; };

    /* [version, id, test, score, name, extra] and for an answer also [their score, their name] */
    function read() {
      const m = /^#battle=([\w-]{8,1200})$/.exec(location.hash); if (!m) return null;
      try {
        const [v, id, t, s, n, x, s2, n2] = dec(m[1]);
        if (v !== 1 || !ID.test(id) || typeof t !== "string" || !o.describe(t) || !num(s) || !o.valid(t, x)) return "bad";
        const b = { id, t, s, n: clean(n) || "A friend", x };
        if (s2 !== undefined) { if (!num(s2)) return "bad"; b.s2 = s2; b.n2 = clean(n2) || "Your friend"; }
        return b;
      } catch (e) { return "bad"; }
    }
    const forget = () => { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} };
    const card = (title, text, btns) => { box.innerHTML = `<section class="tv-card tv-card--pad tv-battle"><h2>${title}</h2><p>${text}</p><div class="tv-row">${btns}</div></section>`; box.hidden = false; };
    const close = () => { box.hidden = true; box.innerHTML = ""; };
    const GO = (a, t, main) => `<button type="button" class="tv-btn${main ? " tv-btn--primary" : ""}" data-battle="${a}">${t}</button>`;

    function win(b, mine, theirs) { // your own win: XP and the badge, once per battle
      const was = all()[b.id] || {}, r = cmp(mine, theirs, b.t);
      if (was.won !== undefined) return r;
      put(b.id, { won: r, g: o.game });
      if (r === 1) TV.award(o.game, 25, "Won a friend battle");
      return r;
    }
    const verdict = (r, n) => (r === 1 ? `You beat ${esc(n)}!` : r === 0 ? `A draw with ${esc(n)}` : `${esc(n)} wins this one`);

    function incoming() {
      const b = read(); if (!b) return;
      cur = null;
      if (b === "bad") { card("This battle link doesn't work", "It may have been cut off when it was copied. Ask your friend to send it again.", GO("close", "OK")); return; }
      const d = o.describe(b.t), had = all()[b.id];
      if (b.s2 !== undefined) { // an answer to a challenge
        if (had && had.sent) {
          const r = win(b, b.s, b.s2);
          card(verdict(r, b.n2), `${esc(cap(d.name))}: you ${show(b.t, b.s)}, ${esc(b.n2)} ${show(b.t, b.s2)}.`, GO("again", "Rematch", true) + GO("close", "Close"));
        } else {
          const r = cmp(b.s, b.s2, b.t);
          card(r === 0 ? "It's a draw" : `${esc(r === 1 ? b.n : b.n2)} wins`, `${esc(cap(d.name))}: ${esc(b.n)} ${show(b.t, b.s)}, ${esc(b.n2)} ${show(b.t, b.s2)}.`, GO("again", "Play this too", true) + GO("close", "Close"));
        }
        cur = b; return;
      }
      cur = b;
      if (had && had.sent) card("Your challenge is ready to send", `This is your own link: ${esc(d.name)}, ${show(b.t, b.s)}. Send it to a friend. When they've played, they can send you a link with the result.`, GO("close", "OK"));
      else if (had && had.mine !== undefined) card(verdict(cmp(had.mine, b.s, b.t), b.n), `You've already played this one: you ${show(b.t, had.mine)}, ${esc(b.n)} ${show(b.t, b.s)}.`, GO("reply", `Send ${esc(b.n)} the result`, true) + GO("close", "Close"));
      else card(`${esc(b.n)} challenges you`, `${esc(cap(d.name))}: ${esc(b.n)} got <b>${show(b.t, b.s)}</b>. ${o.game === "troptrivia" ? "You get the same questions." : d.low ? "Lower is better." : "Can you beat that?"} Your first try counts.`, GO("play", "Play", true) + GO("close", "Not now"));
      box.scrollIntoView({ block: "nearest" });
    }

    /* ---- sending ---- */
    let dlg = null, make = null;
    function send(title, text, build) {
      make = build;
      if (!dlg) {
        dlg = document.createElement("dialog"); dlg.className = "tv-dialog"; dlg.setAttribute("aria-label", "Send a friend battle"); document.body.appendChild(dlg);
        dlg.addEventListener("click", async (e) => {
          if (e.target === dlg || e.target.closest("[data-x]")) { dlg.close(); return; }
          const b = e.target.closest("[data-how]"); if (!b) return;
          const n = clean(dlg.querySelector("input").value);
          if (!n) { const i = dlg.querySelector("input"); i.setCustomValidity("Type your name first"); i.reportValidity(); i.oninput = () => i.setCustomValidity(""); return; }
          TV.save(NAME, n);
          const m = make(n), byHand = () => { const f = dlg.querySelector("[data-link]"); f.hidden = false; f.value = m.url; f.focus(); f.select(); m.sent(); };
          if (b.dataset.how === "share") {
            try { await navigator.share({ text: m.text, url: m.url }); } catch (err) { if (!err || err.name !== "AbortError") byHand(); return; }
          } else {
            try { await navigator.clipboard.writeText(`${m.text} ${m.url}`); TV.toast("Copied. Paste it in a chat with your friend."); }
            catch (err) { byHand(); return; }
          }
          m.sent(); dlg.close();
        });
      }
      const canShare = typeof navigator.share === "function";
      dlg.innerHTML = `<div class="tv-stack"><h2 style="margin:0">${title}</h2><p class="tv-muted" style="margin:0">${text}</p>
        <label class="tv-field"><span class="tv-label">Your name, as your friend sees it</span><input class="tv-input" style="font-size:16px" maxlength="24" autocomplete="nickname" value="${esc(clean(TV.load(NAME, "") || (TV.profile && TV.profile().name)))}"></label>
        <input class="tv-input" data-link readonly hidden aria-label="Battle link, copy it from here">
        <div class="tv-row">${canShare ? `<button type="button" class="tv-btn tv-btn--primary" data-how="share">Send link</button>` : ""}<button type="button" class="tv-btn${canShare ? "" : " tv-btn--primary"}" data-how="copy">Copy link</button><button type="button" class="tv-btn tv-btn--ghost" data-x>Cancel</button></div></div>`;
      dlg.showModal();
    }
    function challenge(b) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), d = o.describe(b.t);
      send("Challenge a friend", `${esc(cap(d.name))}: you got ${show(b.t, b.s)}. Your friend gets ${o.game === "troptrivia" ? "the same questions" : "the same test"} and sees if they can beat you.`, (n) => ({
        text: `I got ${show(b.t, b.s)} in ${d.name} on ${TV.find(o.game).name}. Can you beat me?`,
        url: url(enc([1, id, b.t, b.s, n, b.x === undefined ? 0 : b.x])),
        sent: () => put(id, { sent: 1, g: o.game }),
      }));
    }
    function reply(b, mine) {
      const d = o.describe(b.t);
      send(`Send ${esc(b.n)} the result`, `${esc(cap(d.name))}: you ${show(b.t, mine)}, ${esc(b.n)} ${show(b.t, b.s)}.`, (n) => ({
        text: { 1: `I beat you in ${d.name}!`, 0: `It's a draw in ${d.name}!`, "-1": `You won in ${d.name}.` }[cmp(mine, b.s, b.t)] + ` Me ${show(b.t, mine)}, you ${show(b.t, b.s)}.`,
        url: url(enc([1, b.id, b.t, b.s, b.n, b.x === undefined ? 0 : b.x, mine, n])), sent() {},
      }));
    }

    let offered = null, done = null, playing = null;
    document.addEventListener("click", (e) => {
      const el = e.target.closest("[data-battle]"); if (!el) return;
      const a = el.dataset.battle;
      if (a === "offer" && offered) challenge(offered);
      else if (a === "answer" && done) reply(done.b, done.mine);
      else if (a === "reply" && cur) { const had = all()[cur.id]; if (had) reply(cur, had.mine); }
      else if (a === "play" && cur) { playing = cur; close(); forget(); o.play(playing); }
      else if (a === "again" && cur) { const t = cur.t; close(); forget(); o.again(t); }
      else if (a === "close") { close(); forget(); cur = null; }
    });
    window.addEventListener("hashchange", () => { if (/^#battle=/.test(location.hash)) { o.home(); incoming(); } });

    return {
      incoming,
      send: challenge,
      playing: () => playing,
      drop: () => { playing = null; },
      offer: (b, label) => { offered = b; return `<button class="tv-btn" type="button" data-battle="offer">${label || "Challenge a friend"}</button>`; },
      finish(t, score) {
        const b = playing; if (!b || b.t !== t) return "";
        playing = null; done = { b, mine: score };
        put(b.id, { mine: score, g: o.game });
        const r = win(b, score, b.s);
        return `<div class="tv-battle-end"><b class="${r === 1 ? "is-win" : ""}">${verdict(r, b.n)}</b><span>You ${show(b.t, score)} · ${esc(b.n)} ${show(b.t, b.s)}</span><button class="tv-btn tv-btn--primary" type="button" data-battle="answer">Send ${esc(b.n)} the result</button></div>`;
      },
    };
  }
  window.TropBattle = { setup };
})();
