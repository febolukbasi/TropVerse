/* TropPass — Strong passwords and passphrases. Data stays in this browser (localStorage "troppass.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troppass.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const WORDS = "able acid acorn actor admit adult agent agree alarm album alert alien alley amber angel ankle apple april apron arena armor arrow atlas attic audio aunt autumn award bacon badge bagel baker balmy bamboo banjo barn basil basin beach beard beast begin bench berry bike bingo birch bison blade blank blaze blend bloom board boat bonus boost booth boots brave bread brick bride brook broom brush bucket buddy bugle bunny cabin cable cactus camel candy canoe canyon cargo carol carpet cedar chair chalk charm chess chief chili choir cider cinema circus civic clam cliff cloak clock cloud clover coach cobra cocoa comet coral corn couch cousin crane crater crown cupid curry daisy dance delta denim depot desert diary dingo diver dizzy dodge dolphin donut dragon drama dream drift drum duck dune eagle early earth easel echo elbow elder ember empty enjoy equal error event fable fairy falcon fancy feast fence ferry fever field fiesta finch flame flask fleet flock flute focus foggy forest fossil frost fruit fudge galaxy garden garlic gecko genie giant ginger glade glass glide globe glove goose gorilla grain grape gravy grill guitar habit hammer harbor harp hazel heart hedge helmet hero honey hook horse hotel humble husky igloo index ink island ivory jacket jaguar jelly jewel jockey joke judge juice jungle kayak kettle kiwi knee koala ladder lagoon lamp laser lava lemon level lilac lime linen lizard lobby lotus lucky lunar lunch magic mango maple marble market meadow melon mercy metal meteor mint mirror model monkey moose mosaic motor mouse muffin mural music napkin nectar nerve noble noodle north novel nugget oasis ocean olive omega onion opera orbit otter outer owl oyster paddle palm panda paper parade parrot pasta peach pearl pebble pencil pepper piano pickle pilot pixel pizza planet plaza plum poem polar pony potato prism pumpkin puzzle quail quartz quest quiet quilt rabbit radar radio raft rainy raven razor relay ribbon river robin robot rocket rodeo rose royal ruby rugby saddle safari salad salmon salsa sandal satin scarf scout shark shelf shell shiny silver skate sketch sleet slope smile snack sneaker solar sonic spark spice spider spoon spring squid stamp steam stone storm studio sugar summer sunny surf swamp swift syrup table taco talent tango tea teapot tennis thorn thunder tiger timber toast tomato topaz torch tower trail train tulip tundra turtle tuxedo umbrella unicorn upper urban valley vanilla velvet venus violet violin visor vivid volcano voyage wafer waffle walnut walrus water wave whale wheat whisk willow window winter wizard wolf wombat yacht yogurt zebra zesty zigzag zipper".split(" ");
  const SETS = { lower: "abcdefghijklmnopqrstuvwxyz", upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits: "0123456789", symbols: "!@#$%^&*-_=+?.:;~" };
  const AMBIG = /[Il1O0o]/g;
  let state = TV.load(KEY, null) || {};
  state = { tab: "phrase", len: 20, lower: true, upper: true, digits: true, symbols: true, ambig: false, words: 6, sep: "-", cap: true, num: true, pinLen: 6, ...state };
  const save = () => TV.save(KEY, state);
  // unbiased random integer in [0, n)
  function rand(n) {
    const max = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= max);
    return buf[0] % n;
  }
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function genPassword() {
    let sets = ["lower", "upper", "digits", "symbols"].filter((k) => state[k]).map((k) => (state.ambig ? SETS[k].replace(AMBIG, "") : SETS[k]));
    if (!sets.length) sets = [SETS.lower];
    const all = sets.join("");
    const chars = sets.map((s) => s[rand(s.length)]); // at least one from each kind
    while (chars.length < state.len) chars.push(all[rand(all.length)]);
    return { text: shuffle(chars.slice(0, Math.max(state.len, sets.length))).join(""), bits: state.len * Math.log2(all.length) };
  }
  function genPhrase() {
    const w = [];
    for (let i = 0; i < state.words; i++) { let x = WORDS[rand(WORDS.length)]; if (state.cap) x = x[0].toUpperCase() + x.slice(1); w.push(x); }
    let bits = state.words * Math.log2(WORDS.length);
    if (state.num) { const pos = rand(w.length); w[pos] += rand(10); bits += Math.log2(10 * state.words); }
    return { text: w.join(state.sep), bits };
  }
  function genPin() {
    const BAD = /^(\d)\1+$|0123|1234|2345|3456|4567|5678|6789|9876|8765|7654|6543|5432|4321|3210|^(19|20)\d\d$/;
    let p;
    do { p = Array.from({ length: state.pinLen }, () => rand(10)).join(""); } while (BAD.test(p));
    return { text: p, bits: state.pinLen * Math.log2(10) };
  }
  // 10 billion guesses per second: a fast offline attack on a leaked database
  function crackTime(bits) {
    const s = Math.pow(2, bits) / 2 / 1e10;
    if (s < 1) return "instantly";
    const units = [["seconds", 60], ["minutes", 60], ["hours", 24], ["days", 365], ["years", 1000], ["thousand years", 1000], ["million years", 1000], ["billion years", 1e9]];
    let v = s, i = 0;
    while (i < units.length - 1 && v >= units[i][1]) { v /= units[i][1]; i++; }
    return i === units.length - 1 && v >= 1000 ? "longer than the age of the universe" : `about ${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[i][0]}`;
  }
  const level = (bits) => (bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4);
  const LEVEL = ["", "Weak", "Okay", "Strong", "Very strong"];
  function paint(text) {
    return [...text].map((ch) => (/[0-9]/.test(ch) ? `<span class="d">${ch}</span>` : state.tab === "pass" && /[^a-zA-Z0-9]/.test(ch) ? `<span class="s">${esc(ch)}</span>` : esc(ch))).join("");
  }
  let current = "";
  function gen() {
    const g = state.tab === "pass" ? genPassword : state.tab === "pin" ? genPin : genPhrase;
    const r = g();
    current = r.text;
    $("pw").innerHTML = paint(r.text);
    $("meter").className = "meter l" + level(r.bits);
    $("strength").textContent = state.tab === "pin" ? `${Math.round(r.bits)} bits. Fine for a phone or card, where wrong tries are limited. Never use a PIN as a password.` : `${LEVEL[level(r.bits)]} · ${Math.round(r.bits)} bits of randomness · a fast attacker would need ${crackTime(r.bits)}`;
    $("more").innerHTML = Array.from({ length: 4 }, () => g().text).map((t) => `<li><span>${paint(t)}</span><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-copy="${esc(t)}">Copy</button></li>`).join("");
  }
  function opts() {
    let h = "";
    if (state.tab === "pass") h = `<div class="range-row"><span class="tv-label" style="margin:0">Length</span><input type="range" min="8" max="64" id="o-len" value="${state.len}"><b>${state.len}</b></div>
      <div class="checks">${[["lower", "a–z"], ["upper", "A–Z"], ["digits", "0–9"], ["symbols", "!@#$"], ["ambig", "Skip look-alikes (l, 1, O, 0)"]].map(([k, l]) => `<label class="tv-check"><input type="checkbox" data-o="${k}" ${state[k] ? "checked" : ""}> ${l}</label>`).join("")}</div>`;
    if (state.tab === "phrase") h = `<div class="range-row"><span class="tv-label" style="margin:0">Words</span><input type="range" min="3" max="10" id="o-words" value="${state.words}" aria-label="Number of words"><b>${state.words}</b></div>
      <div class="checks"><label class="tv-check">Separator <select class="tv-select" id="o-sep" style="width:auto;height:34px">${[["-", "dash -"], [" ", "space"], [".", "dot ."], ["_", "underscore _"], ["", "none"]].map(([v, l]) => `<option value="${v}" ${state.sep === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="tv-check"><input type="checkbox" data-o="cap" ${state.cap ? "checked" : ""}> Capitals</label><label class="tv-check"><input type="checkbox" data-o="num" ${state.num ? "checked" : ""}> Add a number</label></div>
      <p class="tv-small" style="margin:0">${WORDS.length} words to pick from. Six words or more makes a strong password for most accounts.</p>`;
    if (state.tab === "pin") h = `<div class="range-row"><span class="tv-label" style="margin:0">Digits</span><input type="range" min="4" max="12" id="o-pin" value="${state.pinLen}"><b>${state.pinLen}</b></div><p class="tv-small" style="margin:0">Skips obvious PINs like 1234, 0000 and years.</p>`;
    $("opts").innerHTML = h;
  }
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === t));
    $("genCard").hidden = t === "check";
    $("checkCard").hidden = t !== "check";
    if (t === "check") { $("checkIn").focus(); return; }
    opts(); gen();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });
  $("opts").addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "o-len") state.len = +t.value;
    else if (t.id === "o-words") state.words = +t.value;
    else if (t.id === "o-pin") state.pinLen = +t.value;
    else if (t.id === "o-sep") state.sep = t.value;
    else if (t.dataset.o) {
      state[t.dataset.o] = t.checked;
      if (!["lower", "upper", "digits", "symbols"].some((k) => state[k])) { state.lower = true; opts(); }
    }
    const b = t.parentElement.querySelector("b");
    if (b && t.type === "range") b.textContent = t.value;
    save(); gen();
  });
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); TV.toast("Copied. Paste it, then clear your clipboard."); } catch (e) { TV.toast("Couldn't copy, select it instead"); }
  }
  $("copy").addEventListener("click", () => copy(current));
  $("regen").addEventListener("click", gen);
  $("more").addEventListener("click", (e) => { const b = e.target.closest("[data-copy]"); if (b) copy(b.dataset.copy); });
  document.addEventListener("keydown", (e) => { if (e.code === "Space" && state.tab !== "check" && !/input|select|textarea|button/i.test(e.target.tagName)) { e.preventDefault(); gen(); } });

  /* ---- strength check (estimate) ---- */
  const COMMON = "123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123 football monkey letmein 696969 shadow master 666666 qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou 2000 charlie robert thomas hockey ranger daniel starwars klaster 112233 george computer michelle jessica pepper 1111 zxcvbn 555555 11111111 131313 freedom 777777 pass maggie 159753 aaaaaa ginger princess joshua cheese amanda summer love ashley nicole chelsea biteme matthew access yankees 987654321 dallas austin thunder taylor matrix welkom wachtwoord geheim admin welcome login hello secret".split(" ");
  const KEYROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "azertyuiop", "qwertzuiop"];
  function check(pw) {
    const f = [];
    if (!pw) return { bits: 0, f };
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/\d/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
    if (/[^\x00-\x7f]/.test(pw)) pool += 100;
    let bits = pw.length * Math.log2(Math.max(pool, 2));
    const low = pw.toLowerCase();
    const base = low.replace(/[@4]/g, "a").replace(/3/g, "e").replace(/[1!|]/g, "i").replace(/0/g, "o").replace(/[5$]/g, "s").replace(/7/g, "t");
    const stripped = base.replace(/[^a-z]/g, "");
    const core = low.replace(/[^a-z]+$/, "").replace(/^[^a-z]+/, "");
    const coreBase = base.replace(/[^a-z]+$/, "").replace(/^[^a-z]+/, "");
    if (COMMON.includes(low) || COMMON.includes(base) || COMMON.includes(stripped)) { bits = Math.min(bits, 10); f.push(["bad", "This is one of the most used passwords. Attackers try it first."]); }
    else if (COMMON.includes(core) || COMMON.includes(coreBase) || COMMON.includes(stripped.replace(/i+$/, ""))) { bits = Math.min(bits, 16); f.push(["bad", "A common password with a few characters added. Attackers try those right away."]); }
    else if (COMMON.some((c) => c.length >= 5 && (base.includes(c)))) { bits -= 18; f.push(["bad", "It contains a very common password."]); }
    if (/(.)\1{2,}/.test(pw)) { bits -= 10; f.push(["bad", "Repeated characters (like aaa) add almost nothing."]); }
    const seqs = "abcdefghijklmnopqrstuvwxyz0123456789";
    let seqHit = false;
    for (let i = 0; i + 4 <= low.length; i++) { const s = low.slice(i, i + 4); if (seqs.includes(s) || seqs.split("").reverse().join("").includes(s) || KEYROWS.some((r) => r.includes(s) || r.split("").reverse().join("").includes(s))) seqHit = true; }
    if (seqHit) { bits -= 12; f.push(["bad", "It has a sequence or keyboard pattern (abcd, 1234, qwer)."]); }
    if (/(19|20)\d\d/.test(pw)) { bits -= 6; f.push(["bad", "It contains a year. Birthdays and years are easy to guess."]); }
    if (/^[A-Z][a-z]+\d+[!?.]?$/.test(pw)) { bits -= 12; f.push(["bad", "Word + numbers (+ !) is the most common pattern there is."]); }
    if (pw !== base && /[a-z]{3,}/.test(base)) f.push(["", "Swapping letters for look-alikes (a→@, o→0) barely helps; cracking tools try that."]);
    if (pw.length < 12) f.push(["bad", `Only ${pw.length} characters. Aim for at least 12, or 4–5 random words.`]);
    else if (pw.length >= 16) f.push(["good", `${pw.length} characters: nice and long.`]);
    bits = Math.max(0, bits);
    if (bits >= 70 && !f.some((x) => x[0] === "bad")) f.push(["good", "No obvious patterns found."]);
    return { bits, f };
  }
  $("checkIn").addEventListener("input", () => {
    const pw = $("checkIn").value;
    const r = check(pw);
    $("meter2").className = pw ? "meter l" + level(r.bits) : "meter";
    $("strength2").textContent = pw ? `${LEVEL[level(r.bits)]} · roughly ${Math.round(r.bits)} bits · a fast attacker would need ${crackTime(r.bits)}. This is an estimate.` : "";
    $("findings").innerHTML = r.f.map(([c, t]) => `<li class="${c}">${c === "bad" ? "⚠️" : c === "good" ? "✅" : "💡"} ${esc(t)}</li>`).join("");
  });
  async function pwnedCount(pw) {
    const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(pw));
    const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const res = await fetch(`https://api.pwnedpasswords.com/range/${hex.slice(0, 5)}`, { headers: { "Add-Padding": "true" } });
    if (!res.ok) throw new Error(res.status);
    const line = (await res.text()).split("\n").find((l) => l.startsWith(hex.slice(5)));
    return line ? parseInt(line.split(":")[1], 10) || 0 : 0;
  }
  $("checkIn").addEventListener("input", () => { $("pwned").disabled = !$("checkIn").value; $("pwnedOut").textContent = ""; });
  $("pwned").addEventListener("click", async () => {
    const pw = $("checkIn").value; if (!pw) return;
    $("pwnedOut").textContent = "Checking…";
    try {
      const n = await pwnedCount(pw);
      $("pwnedOut").innerHTML = n ? `<b style="color:var(--tv-danger)">⚠️ Found in ${n.toLocaleString()} leaked password lists.</b> Don't use it anywhere; change it where you do.` : `<b style="color:var(--tv-ok)">✅ Not found in known breaches.</b> That's good, but strength still matters.`;
    } catch (e) { $("pwnedOut").textContent = "Couldn't reach the breach service (are you offline?)."; }
  });
  $("peek").addEventListener("click", () => { const i = $("checkIn"); i.type = i.type === "password" ? "text" : "password"; $("peek").textContent = i.type === "password" ? "Show" : "Hide"; });
  window.TropPass = { check, genPassword, genPhrase, pwnedCount };
  tab(["phrase", "pass", "pin", "check"].includes(state.tab) ? state.tab : "phrase");
})();
