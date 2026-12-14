/* TropReact — Reaction time and aim trainer. Data stays in this browser (localStorage "tropreact.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropreact.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { tab: "react", react: [], aim: [], mem: [], ...state };
  const save = () => TV.save(KEY, state);
  const now = () => performance.now();
  /* ---------- reaction ---------- */
  let rPhase = "idle", rTimer = 0, rStart = 0, rTimes = [];
  function setPad(cls, html) { const p = $("pad"); p.className = "pad " + cls; p.innerHTML = `<div>${html}</div>`; }
  function rNext() { rPhase = "wait"; setPad("wait", `<h2>Wait for green…</h2><p>Round ${rTimes.length + 1} of 5</p>`); rTimer = setTimeout(() => { rPhase = "go"; rStart = now(); setPad("go", "<h2>CLICK!</h2>"); }, 1200 + Math.random() * 2800); }
  function rHit() {
    if (rPhase === "idle" || rPhase === "done") { rTimes = []; rNext(); return; }
    if (rPhase === "wait") { clearTimeout(rTimer); rPhase = "early"; setPad("res", `<h2>Too early!</h2><p>Wait for green. Click to try this round again.</p>`); return; }
    if (rPhase === "early") { rNext(); return; }
    if (rPhase === "go") {
      const ms = Math.round(now() - rStart); rTimes.push(ms);
      if (rTimes.length >= 5) {
        const avg = Math.round(rTimes.reduce((a, b) => a + b, 0) / rTimes.length);
        state.react.push({ v: avg, d: Date.now() }); save(); TV.log("tropreact", "Reaction time", `${avg} ms`);
        rPhase = "done";
        setPad("res", `<h2>${avg} ms average</h2><p>${rTimes.join(" · ")} ms</p><p class="rank">${rankReact(avg)}</p><p>Click to go again</p>`);
        stats();
      } else { rPhase = "between"; setPad("res", `<h2>${ms} ms</h2><p>Click for round ${rTimes.length + 1}</p>`); }
      return;
    }
    if (rPhase === "between") rNext();
  }
  const rankReact = (ms) => (ms < 200 ? "Lightning fast — top tier." : ms < 250 ? "Faster than most people (the typical average is around 250–275 ms)." : ms < 300 ? "About average." : ms < 400 ? "A bit slow — try with a mouse instead of a touchpad, and stay focused." : "Slow — tired, or on a laggy device?");
  $("pad").addEventListener("pointerdown", (e) => { e.preventDefault(); rHit(); });
  $("pad").addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); rHit(); } });
  /* ---------- aim ---------- */
  let aOn = false, aLeft = 0, aHits = 0, aMiss = 0, aT0 = 0, aRaf = 0;
  function aPlace() {
    $("arena").querySelectorAll(".target").forEach((t) => t.remove());
    const r = $("arena").getBoundingClientRect();
    const t = document.createElement("div"); t.className = "target";
    t.style.left = 40 + Math.random() * Math.max(10, r.width - 80) + "px";
    t.style.top = 60 + Math.random() * Math.max(10, r.height - 100) + "px";
    $("arena").appendChild(t);
  }
  function aStart() { aOn = true; aLeft = 30; aHits = 0; aMiss = 0; aT0 = now(); $("aStart").hidden = true; aHud(); aPlace(); const tick = () => { if (!aOn) return; $("aTime").textContent = ((now() - aT0) / 1000).toFixed(2) + " s"; aRaf = requestAnimationFrame(tick); }; tick(); }
  function aHud() { $("aLeft").textContent = `${aLeft} left`; }
  function aEnd() {
    aOn = false; cancelAnimationFrame(aRaf);
    $("arena").querySelectorAll(".target").forEach((t) => t.remove());
    const total = now() - aT0, per = Math.round(total / 30), acc = Math.round((aHits / (aHits + aMiss)) * 100);
    state.aim.push({ v: per, acc, d: Date.now() }); save(); TV.log("tropreact", "Aim trainer", `${per} ms per target`);
    $("aStart").hidden = false;
    $("aStart").innerHTML = `<div><h2 style="margin:0">${per} ms per target</h2><p class="tv-muted">${(total / 1000).toFixed(2)} s total · ${acc}% accuracy (${aMiss} missed)</p><button class="tv-btn tv-btn--primary" type="button" id="aGo">Again</button></div>`;
    $("aLeft").textContent = ""; $("aTime").textContent = "";
    stats();
  }
  $("arena").addEventListener("pointerdown", (e) => {
    if (e.target.closest("#aGo")) { e.preventDefault(); aStart(); return; }
    if (!aOn) return;
    e.preventDefault();
    if (e.target.classList.contains("target")) { aHits++; aLeft--; aHud(); if (aLeft <= 0) aEnd(); else aPlace(); }
    else aMiss++;
  });
  /* ---------- number memory ---------- */
  let mLevel = 1, mNum = "", mTimer = 0;
  function mIntro() { $("mBox").innerHTML = `<div><h2 style="margin:0">Number memory</h2><p class="tv-muted">Remember the number, then type it. Each level adds a digit.</p><button class="tv-btn tv-btn--primary" type="button" id="mGo">Start</button></div>`; }
  function mShow() {
    mNum = Array.from({ length: mLevel }, (_, i) => (i === 0 ? 1 + Math.floor(Math.random() * 9) : Math.floor(Math.random() * 10))).join("");
    const ms = 1000 + mLevel * 600;
    $("mBox").innerHTML = `<div style="width:100%"><div class="tv-small">Level ${mLevel}</div><div class="digits">${mNum}</div><div class="tv-progress" style="--p:100%;margin:16px auto 0;max-width:320px" id="mBar"><i></i></div></div>`;
    const bar = $("mBar"), t0 = now();
    const step = () => { const p = Math.max(0, 1 - (now() - t0) / ms); bar.style.setProperty("--p", p * 100 + "%"); if (p > 0) mTimer = requestAnimationFrame(step); else mAsk(); };
    mTimer = requestAnimationFrame(step);
  }
  function mAsk() { $("mBox").innerHTML = `<form id="mForm" style="width:min(100%,360px)" class="tv-stack"><div class="tv-small">What was the number?</div><input class="tv-input" id="mIn" inputmode="numeric" autocomplete="off" style="font:700 24px var(--tv-mono);text-align:center;height:56px" aria-label="Number"><button class="tv-btn tv-btn--primary" type="submit">Submit</button></form>`; $("mIn").focus(); }
  function mCheck(v) {
    const ok = v.replace(/\D/g, "") === mNum;
    if (ok) { $("mBox").innerHTML = `<div><div class="tv-small">Level ${mLevel}</div><h2 style="margin:4px 0;color:var(--tv-ok)">Correct!</h2><div class="digits" style="font-size:28px">${mNum}</div><button class="tv-btn tv-btn--primary" type="button" id="mNext" style="margin-top:12px">Next level</button></div>`; mLevel++; $("mNext").focus(); }
    else {
      const reached = mLevel - 1;
      state.mem.push({ v: reached, d: Date.now() }); save(); TV.log("tropreact", "Number memory", `${reached} digits`);
      $("mBox").innerHTML = `<div><h2 style="margin:0">${reached} digit${reached === 1 ? "" : "s"}</h2><p class="tv-muted">The number was <b style="font-family:var(--tv-mono)">${mNum}</b><br>you typed <b style="font-family:var(--tv-mono)">${esc(v) || "nothing"}</b></p><p class="rank">Most people manage about 7 digits.</p><button class="tv-btn tv-btn--primary" type="button" id="mGo">Try again</button></div>`;
      stats();
    }
  }
  $("mBox").addEventListener("click", (e) => { if (e.target.closest("#mGo")) { mLevel = 1; mShow(); } else if (e.target.closest("#mNext")) mShow(); });
  $("mBox").addEventListener("submit", (e) => { e.preventDefault(); mCheck($("mIn").value); });
  /* ---------- stats ---------- */
  function stats() {
    const t = state.tab, list = state[t] || [];
    const lowerBetter = t !== "mem";
    const vals = list.map((x) => x.v);
    const best = vals.length ? (lowerBetter ? Math.min(...vals) : Math.max(...vals)) : null;
    const last5 = vals.slice(-5);
    const avg5 = last5.length ? Math.round(last5.reduce((a, b) => a + b, 0) / last5.length) : null;
    const unit = t === "mem" ? " digits" : " ms";
    $("kpis").innerHTML = `<div class="tv-kpi"><span>Best</span><b>${best === null ? "—" : best + unit}</b></div><div class="tv-kpi"><span>Last 5 average</span><b>${avg5 === null ? "—" : avg5 + unit}</b></div><div class="tv-kpi"><span>Tries</span><b>${vals.length}</b></div>${t === "aim" && list.length ? `<div class="tv-kpi"><span>Last accuracy</span><b>${list[list.length - 1].acc}%</b></div>` : ""}`;
    const h = vals.slice(-30), mx = Math.max(1, ...h);
    $("hist").innerHTML = h.map((v) => `<i style="height:${(v / mx) * 100}%" title="${v}${unit}"></i>`).join("");
    $("histLabel").textContent = h.length ? `Last ${h.length} tries (${lowerBetter ? "lower" : "higher"} is better)` : "No scores yet";
  }
  $("reset").addEventListener("click", () => { if (!confirm("Delete all scores for this test?")) return; state[state.tab] = []; save(); stats(); });
  function tab(t) {
    state.tab = t; save();
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === t));
    ["react", "aim", "mem"].forEach((k) => ($(k).hidden = k !== t));
    if (t !== "react") { clearTimeout(rTimer); rPhase = "idle"; setPad("idle", "<h2>Click to start</h2><p>When the red box turns green, click as fast as you can. 5 rounds.</p>"); }
    if (t !== "aim" && aOn) { aOn = false; cancelAnimationFrame(aRaf); $("arena").querySelectorAll(".target").forEach((x) => x.remove()); $("aStart").hidden = false; }
    if (t !== "mem") cancelAnimationFrame(mTimer);
    if (t === "mem") mIntro();
    stats();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) tab(b.dataset.v); });
  window.TropReact = { rankReact };
  tab(["react", "aim", "mem"].includes(state.tab) ? state.tab : "react");
})();
