/* TropPick — Coin, dice, wheel and team maker. Data stays in this browser (localStorage "troppick.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "troppick.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  function rand(n) { const max = Math.floor(0x100000000 / n) * n; const b = new Uint32Array(1); do { crypto.getRandomValues(b); } while (b[0] >= max); return b[0] % n; }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lines = (id) => $(id).value.split("\n").map((s) => s.trim()).filter(Boolean);
  let state = TV.load(KEY, null) || {};
  state = { tab: "wheel", wheel: "Pizza\nSushi\nBurgers\nPasta\nTacos\nSalad", removed: [], teams: "Anna\nBram\nCem\nDewi\nEmma\nFenna\nGijs\nHuda", order: "Anna\nBram\nCem\nDewi", coin: [], removeWin: false, ...state };
  const save = () => TV.save(KEY, state);
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === t));
    document.querySelectorAll("[data-p]").forEach((p) => { p.hidden = p.dataset.p !== t; });
    if (t === "wheel") drawWheel();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) tab(b.dataset.tab); });

  /* ---- wheel ---- */
  const COLORS = ["#ffc35c", "#5fd3a5", "#8fb4ff", "#ff7eb6", "#c3a6ff", "#64d2ff", "#ff8f70", "#9fe07a", "#f7a8c8", "#ffd479", "#7fe3d0", "#e0a878"];
  const cv = $("wheel"), ctx = cv.getContext("2d");
  let angle = 0, spinning = false;
  const items = () => lines("wheelText");
  function drawWheel() {
    const it = items();
    const W = cv.width, R = W / 2 - 8;
    ctx.clearRect(0, 0, W, W);
    ctx.save(); ctx.translate(W / 2, W / 2);
    if (!it.length) { ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--tv-text-3"); ctx.font = "600 34px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Add some options →", 0, 10); ctx.restore(); return; }
    const seg = (Math.PI * 2) / it.length;
    it.forEach((label, i) => {
      const a0 = angle + i * seg - Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a0 + seg); ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length] + (it.length > 1 && i === it.length - 1 && i % COLORS.length === 0 ? "cc" : "");
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.rotate(a0 + seg / 2); ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = "#1a1d1f";
      const fs = Math.max(16, Math.min(46, 900 / it.length, R * seg * 0.55));
      ctx.font = `700 ${fs}px Outfit, system-ui, sans-serif`;
      let txt = label;
      while (ctx.measureText(txt).width > R - 70 && txt.length > 2) txt = txt.slice(0, -2) + "…";
      ctx.fillText(txt, R - 26, 0);
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fillStyle = "#11171b"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.restore();
  }
  function spin() {
    const it = items();
    if (spinning || it.length < 2) { if (it.length < 2) TV.toast("Add at least two options"); return; }
    spinning = true; $("winner").textContent = "";
    const seg = (Math.PI * 2) / it.length;
    const win = rand(it.length);
    // pointer is at the top: segment i is centred at angle + i*seg + seg/2 (from the top), so rotate it to 0
    const jitter = (rand(1000) / 1000 - 0.5) * seg * 0.8;
    const targetBase = -(win * seg + seg / 2) + jitter;
    const turns = 5 + rand(3);
    const start = angle, current = ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let delta = ((targetBase - current) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) + turns * 2 * Math.PI;
    const dur = 4200 + rand(1200), t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 4);
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      angle = start + delta * ease(p);
      drawWheel();
      if (p < 1) return requestAnimationFrame(step);
      spinning = false;
      $("winner").textContent = `🎉 ${it[win]}`;
      TV.log("troppick", "Spun the wheel", it[win]);
      if ($("removeWin").checked) {
        state.removed.push(it[win]);
        const rest = it.slice(); rest.splice(win, 1);
        setTimeout(() => { $("wheelText").value = rest.join("\n"); state.wheel = $("wheelText").value; save(); drawWheel(); }, 1200);
      }
    })(t0);
  }
  $("spin").addEventListener("click", spin);
  $("wheel").addEventListener("click", spin);
  $("wheelText").value = state.wheel;
  $("wheelText").addEventListener("input", () => { state.wheel = $("wheelText").value; save(); drawWheel(); });
  $("removeWin").checked = !!state.removeWin;
  $("removeWin").addEventListener("change", (e) => { state.removeWin = e.target.checked; save(); });
  // wheels you keep: "where to eat", "who cooks"…
  function renderSaved(pick) {
    const list = state.wheels || [];
    $("wheelSaved").innerHTML = `<option value="">Saved wheels (${list.length})</option>` + list.map((w, i) => `<option value="${i}" translate="no">${esc(w.name)}</option>`).join("");
    $("wheelSaved").value = pick == null ? "" : pick;
    $("wheelDel").hidden = pick == null;
  }
  $("wheelSave").addEventListener("click", () => {
    if (items().length < 2) return TV.toast("Add at least two options");
    const at = $("wheelSaved").value, name = (prompt("Name this wheel", at === "" ? "" : state.wheels[at].name) || "").trim().slice(0, 40);
    if (!name) return;
    state.wheels = state.wheels || [];
    let i = state.wheels.findIndex((w) => w.name.toLowerCase() === name.toLowerCase());
    if (i < 0) i = state.wheels.push({ name }) - 1;
    state.wheels[i] = { name, text: $("wheelText").value };
    save(); renderSaved(i); TV.toast(`Saved “${name}”`);
  });
  $("wheelSaved").addEventListener("change", () => {
    const w = (state.wheels || [])[$("wheelSaved").value];
    if (w) { state.removed = []; state.wheel = $("wheelText").value = w.text; save(); drawWheel(); }
    renderSaved(w ? $("wheelSaved").value : null);
  });
  $("wheelDel").addEventListener("click", () => {
    const w = state.wheels[$("wheelSaved").value];
    if (w && confirm(`Delete “${w.name}”?`)) { state.wheels.splice($("wheelSaved").value, 1); save(); renderSaved(); }
  });
  renderSaved();
  $("wheelShuffle").addEventListener("click", () => { $("wheelText").value = shuffle(items()).join("\n"); state.wheel = $("wheelText").value; save(); drawWheel(); });
  $("wheelReset").addEventListener("click", () => { if (!state.removed.length) return TV.toast("Nothing was removed"); $("wheelText").value = [...items(), ...state.removed].join("\n"); state.removed = []; state.wheel = $("wheelText").value; save(); drawWheel(); });

  /* ---- coin ---- */
  function renderCoin() {
    const h = state.coin.filter((x) => x === "H").length, t = state.coin.length - h;
    $("coinStat").textContent = state.coin.length ? `Heads ${h} · Tails ${t} · ${state.coin.length} flips` : "";
    $("coinHist").innerHTML = state.coin.slice(-40).map((x) => `<span>${x}</span>`).join("");
  }
  $("flip").addEventListener("click", () => {
    const c = $("coin");
    c.classList.remove("flip"); void c.offsetWidth; c.classList.add("flip");
    c.textContent = "";
    const r = rand(2) ? "H" : "T";
    setTimeout(() => { c.textContent = r === "H" ? "Heads" : "Tails"; state.coin.push(r); state.coin = state.coin.slice(-500); save(); renderCoin(); }, 850);
  });

  /* ---- dice ---- */
  $("roll").addEventListener("click", () => {
    const n = Math.max(1, Math.min(20, parseInt($("dN").value, 10) || 1)), s = +$("dS").value, mod = parseInt($("dMod").value, 10) || 0;
    const r = Array.from({ length: n }, () => rand(s) + 1);
    const FACES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    $("dice").innerHTML = r.map((v) => `<span class="die roll" title="d${s}">${v}</span>`).join("");
    const sum = r.reduce((a, b) => a + b, 0) + mod;
    $("dTotal").innerHTML = `Total <b>${sum}</b>${mod ? ` (${r.join(" + ")} ${mod > 0 ? "+" : "−"} ${Math.abs(mod)})` : n > 1 ? ` (${r.join(" + ")})` : ""}`;
    void FACES;
  });

  /* ---- numbers ---- */
  let lastNums = [];
  $("draw").addEventListener("click", () => {
    let lo = parseInt($("nMin").value, 10), hi = parseInt($("nMax").value, 10);
    if (!isFinite(lo) || !isFinite(hi)) return TV.toast("Enter two whole numbers");
    if (lo > hi) [lo, hi] = [hi, lo];
    const span = hi - lo + 1;
    let n = Math.max(1, Math.min(500, parseInt($("nCount").value, 10) || 1));
    const unique = $("nUnique").checked;
    if (unique && n > span) { n = span; TV.toast(`Only ${span} different numbers fit in that range`); }
    let out;
    if (unique) {
      if (span <= 100000) out = shuffle(Array.from({ length: span }, (_, i) => lo + i)).slice(0, n);
      else { const set = new Set(); while (set.size < n) set.add(lo + rand(span)); out = [...set]; }
    } else out = Array.from({ length: n }, () => lo + rand(span));
    if ($("nSort").checked) out.sort((a, b) => a - b);
    lastNums = out;
    $("nums").className = "nums" + (out.length > 3 ? " many" : "");
    $("nums").textContent = out.join(out.length > 3 ? ", " : "  ");
  });
  $("copyNums").addEventListener("click", () => navigator.clipboard.writeText(lastNums.join(", ")).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy")));

  /* ---- teams ---- */
  let lastTeams = [];
  $("teamText").value = state.teams;
  $("teamText").addEventListener("input", () => { state.teams = $("teamText").value; save(); });
  $("makeTeams").addEventListener("click", () => {
    const names = shuffle(lines("teamText"));
    if (names.length < 2) return TV.toast("Add at least two names");
    const v = Math.max(1, parseInt($("tVal").value, 10) || 2);
    const k = Math.max(1, Math.min(names.length, $("tMode").value === "n" ? v : Math.ceil(names.length / v)));
    const teams = Array.from({ length: k }, () => []);
    names.forEach((n, i) => teams[i % k].push(n));
    lastTeams = teams;
    $("teams").innerHTML = teams.map((t, i) => `<div class="team"><b>Team ${i + 1} · ${t.length}</b><ol>${t.map((n) => `<li translate="no">${esc(n)}</li>`).join("")}</ol></div>`).join("");
  });
  $("copyTeams").addEventListener("click", () => navigator.clipboard.writeText(lastTeams.map((t, i) => `Team ${i + 1}: ${t.join(", ")}`).join("\n")).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy")));

  /* ---- shuffle ---- */
  $("orderText").value = state.order;
  $("orderText").addEventListener("input", () => { state.order = $("orderText").value; save(); });
  let lastOrder = [];
  $("shuffle").addEventListener("click", () => { lastOrder = shuffle(lines("orderText")); $("order").innerHTML = lastOrder.map((x) => `<li translate="no">${esc(x)}</li>`).join(""); });
  $("copyOrder").addEventListener("click", () => navigator.clipboard.writeText(lastOrder.map((x, i) => `${i + 1}. ${x}`).join("\n")).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy")));

  window.TropPick = { rand };
  renderCoin();
  /* ---- yes / no ---- */
  const BALL = ["It is certain.", "Without a doubt.", "Yes, definitely.", "Most likely.", "Signs point to yes.", "Ask again later.", "Better not tell you now.", "Cannot predict now.", "Don't count on it.", "My reply is no.", "Very doubtful.", "Outlook not so good."];
  state.askMode = state.askMode || "yn"; let askLog = [];
  const askUI = () => $("askMode").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === state.askMode));
  $("askMode").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) { state.askMode = b.dataset.m; save(); askUI(); } });
  $("askGo").addEventListener("click", () => {
    const opts = state.askMode === "ball" ? BALL : state.askMode === "ynm" ? ["Yes", "No", "Maybe"] : ["Yes", "No"];
    const a = opts[rand(opts.length)], el = $("askA"); el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
    el.style.fontSize = a.length > 6 ? "16px" : "30px"; setTimeout(() => (el.textContent = a), 350);
    const q = $("askQ").value.trim(); askLog.unshift(q ? `${q} → ${a}` : a); askLog = askLog.slice(0, 6);
    setTimeout(() => ($("askHist").textContent = askLog.join("  ·  ")), 360);
  });
  askUI();
  /* ---- letter ---- */
  let letUsed = [];
  $("letGo").addEventListener("click", () => {
    let pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""); if ($("letHard").checked) pool = pool.filter((c) => !"QXZY".includes(c));
    if ($("letNoRep").checked) { const left = pool.filter((c) => !letUsed.includes(c)); if (!left.length) letUsed = []; else pool = left; }
    const l = pool[rand(pool.length)]; letUsed.push(l); const el = $("letA"); el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
    setTimeout(() => (el.textContent = l), 350); setTimeout(() => ($("letHist").textContent = `Used: ${letUsed.join(" ")}`), 360);
  });
  tab(["wheel", "coin", "dice", "num", "teams", "order", "ask", "letter"].includes(state.tab) ? state.tab : "wheel");
})();
