/* TropZone — clocks and meeting planner. Data: localStorage "tropzone.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropzone.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;

  const HOME = Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Amsterdam";
  let ALL = [];
  try { ALL = Intl.supportedValuesOf("timeZone"); } catch (e) { ALL = [HOME, "UTC", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "Asia/Kolkata", "Australia/Sydney"]; }
  if (!ALL.includes("UTC")) ALL.push("UTC");
  // Common names that are not a time zone city
  // Browsers use either the new or the old name for some zones (Asia/Kolkata = Asia/Calcutta)
  const SAME = [["Asia/Kolkata", "Asia/Calcutta"], ["Asia/Kathmandu", "Asia/Katmandu"], ["Asia/Ho_Chi_Minh", "Asia/Saigon"], ["Europe/Kyiv", "Europe/Kiev"], ["Asia/Yangon", "Asia/Rangoon"], ["America/Nuuk", "America/Godthab"], ["Atlantic/Faroe", "Atlantic/Faeroe"], ["Pacific/Kanton", "Pacific/Enderbury"]];
  const real = (tz) => { if (ALL.includes(tz)) return tz; const pair = SAME.find((p) => p.includes(tz)); return pair ? pair.find((z) => ALL.includes(z)) || tz : tz; };
  const ALIASES = { "new york": "America/New_York", "nyc": "America/New_York", "san francisco": "America/Los_Angeles", "la": "America/Los_Angeles", "seattle": "America/Los_Angeles", "boston": "America/New_York", "miami": "America/New_York", "washington": "America/New_York", "toronto": "America/Toronto", "beijing": "Asia/Shanghai", "mumbai": "Asia/Kolkata", "delhi": "Asia/Kolkata", "new delhi": "Asia/Kolkata", "bangalore": "Asia/Kolkata", "kolkata": "Asia/Kolkata", "calcutta": "Asia/Kolkata", "kathmandu": "Asia/Kathmandu", "ho chi minh": "Asia/Ho_Chi_Minh", "saigon": "Asia/Ho_Chi_Minh", "kyiv": "Europe/Kyiv", "kiev": "Europe/Kyiv", "yangon": "Asia/Yangon", "nuuk": "America/Nuuk", "ankara": "Europe/Istanbul", "rotterdam": "Europe/Amsterdam", "utrecht": "Europe/Amsterdam", "barcelona": "Europe/Madrid", "milan": "Europe/Rome", "munich": "Europe/Berlin", "frankfurt": "Europe/Berlin", "geneva": "Europe/Zurich", "edinburgh": "Europe/London", "manchester": "Europe/London", "osaka": "Asia/Tokyo", "kyoto": "Asia/Tokyo", "bali": "Asia/Makassar", "abu dhabi": "Asia/Dubai", "rio": "America/Sao_Paulo", "rio de janeiro": "America/Sao_Paulo", "melbourne": "Australia/Melbourne", "auckland": "Pacific/Auckland", "gmt": "UTC", "las vegas": "America/Los_Angeles", "san diego": "America/Los_Angeles", "portland": "America/Los_Angeles", "vancouver": "America/Vancouver", "dallas": "America/Chicago", "houston": "America/Chicago", "austin": "America/Chicago", "atlanta": "America/New_York", "philadelphia": "America/New_York", "montreal": "America/Toronto", "ottawa": "America/Toronto", "orlando": "America/New_York", "san jose": "America/Los_Angeles", "cancun": "America/Cancun", "buenos aires": "America/Argentina/Buenos_Aires", "medellin": "America/Bogota", "cusco": "America/Lima", "marrakech": "Africa/Casablanca", "cape town": "Africa/Johannesburg", "nairobi": "Africa/Nairobi", "zanzibar": "Africa/Dar_es_Salaam", "cappadocia": "Europe/Istanbul", "antalya": "Europe/Istanbul", "izmir": "Europe/Istanbul", "the hague": "Europe/Amsterdam", "eindhoven": "Europe/Amsterdam", "antwerp": "Europe/Brussels", "porto": "Europe/Lisbon", "seville": "Europe/Madrid", "florence": "Europe/Rome", "venice": "Europe/Rome", "naples": "Europe/Rome", "hamburg": "Europe/Berlin", "cologne": "Europe/Berlin", "zurich": "Europe/Zurich", "krakow": "Europe/Warsaw", "st petersburg": "Europe/Moscow", "dubrovnik": "Europe/Zagreb", "santorini": "Europe/Athens", "reykjavik": "Atlantic/Reykjavik", "tbilisi": "Asia/Tbilisi", "almaty": "Asia/Almaty", "astana": "Asia/Almaty", "ulaanbaatar": "Asia/Ulaanbaatar", "doha": "Asia/Qatar", "phuket": "Asia/Bangkok", "chiang mai": "Asia/Bangkok", "hanoi": "Asia/Ho_Chi_Minh", "busan": "Asia/Seoul", "sapporo": "Asia/Tokyo", "shenzhen": "Asia/Shanghai", "guangzhou": "Asia/Shanghai", "chengdu": "Asia/Shanghai", "perth": "Australia/Perth", "brisbane": "Australia/Brisbane", "adelaide": "Australia/Adelaide", "queenstown": "Pacific/Auckland", "honolulu": "Pacific/Honolulu", "hawaii": "Pacific/Honolulu", "anchorage": "America/Anchorage" };
  const MODERN = { "Asia/Calcutta": "Kolkata", "Asia/Katmandu": "Kathmandu", "Asia/Saigon": "Ho Chi Minh", "Europe/Kiev": "Kyiv", "Asia/Rangoon": "Yangon", "America/Godthab": "Nuuk", "Atlantic/Faeroe": "Faroe" };
  const cityOf = (tz) => (tz === "UTC" ? "UTC" : MODERN[tz] || tz.split("/").pop().replace(/_/g, " "));
  const regionOf = (tz) => (tz.includes("/") ? tz.split("/")[0].replace(/_/g, " ") : "");

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.zones)) state = { zones: [HOME, "America/New_York", "Asia/Tokyo"], ws: 9, we: 17 };
  state.zones = [...new Set(state.zones.map(real))].filter((z) => ALL.includes(z) || z === HOME);
  if (!state.zones.length) state.zones = [HOME];
  const save = () => TV.save(KEY, { zones: state.zones, ws: state.ws, we: state.we });

  /* ---- time zone maths (no libraries) ---- */
  const dtfCache = {};
  const partsFmt = (tz) => dtfCache[tz] || (dtfCache[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  function wall(tz, ts) {
    const p = {};
    partsFmt(tz).formatToParts(new Date(ts)).forEach((x) => { p[x.type] = x.value; });
    return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
  }
  // minutes ahead of UTC at a moment
  function offsetMin(tz, ts) {
    const w = wall(tz, ts);
    return Math.round((Date.UTC(w.y, w.mo - 1, w.d, w.h, w.mi, w.s) - Math.floor(ts / 1000) * 1000) / 60000);
  }
  // the moment that is y-m-d h:mi on the wall clock in tz
  function zonedToUtc(tz, y, m, d, h, mi) {
    const guess = Date.UTC(y, m - 1, d, h, mi);
    let ts = guess - offsetMin(tz, guess) * 60000;
    ts = guess - offsetMin(tz, ts) * 60000;
    return ts;
  }
  const fmtOffset = (min) => {
    if (min === 0) return "same time";
    const sign = min > 0 ? "+" : "−";
    const a = Math.abs(min);
    return `${sign}${Math.floor(a / 60)}${a % 60 ? ":" + String(a % 60).padStart(2, "0") : ""} h`;
  };
  const gmt = (min) => `UTC${min >= 0 ? "+" : "−"}${Math.floor(Math.abs(min) / 60)}${Math.abs(min) % 60 ? ":" + String(Math.abs(min) % 60).padStart(2, "0") : ""}`;
  const timeFmt = (tz, opts) => new Intl.DateTimeFormat(undefined, { timeZone: tz, ...opts });

  /* ---- clocks ---- */
  function renderClocks() {
    const now = Date.now();
    const homeOff = offsetMin(state.zones[0], now);
    $("clocks").innerHTML = state.zones.map((tz, i) => {
      const w = wall(tz, now);
      const off = offsetMin(tz, now);
      const icon = w.h >= 7 && w.h < 19 ? "☀️" : "🌙";
      return `<article class="tv-card clock${i === 0 ? " is-home" : ""}" data-tz="${esc(tz)}">
        <div class="clock__city">${icon} ${esc(cityOf(tz))}</div>
        <div class="clock__time">${timeFmt(tz, { hour: "2-digit", minute: "2-digit" }).format(now)}</div>
        <div class="clock__meta">${timeFmt(tz, { weekday: "short", day: "numeric", month: "short" }).format(now)} · ${gmt(off)}${i === 0 ? " · home" : " · " + fmtOffset(off - homeOff)}</div>
        <div class="clock__tools">
          ${i ? `<button class="tv-icon-btn" data-act="home" title="Make this home" aria-label="Make ${esc(cityOf(tz))} home">⌂</button>` : ""}
          ${state.zones.length > 1 ? `<button class="tv-icon-btn tv-icon-btn--danger" data-act="del" title="Remove" aria-label="Remove ${esc(cityOf(tz))}">✕</button>` : ""}
        </div>
      </article>`;
    }).join("");
  }
  $("clocks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const tz = b.closest("[data-tz]").dataset.tz;
    if (b.dataset.act === "del") state.zones = state.zones.filter((z) => z !== tz);
    if (b.dataset.act === "home") state.zones = [tz, ...state.zones.filter((z) => z !== tz)];
    save(); renderAll();
  });

  /* ---- add a place ---- */
  $("zoneList").innerHTML = ALL.map((z) => `<option value="${esc(cityOf(z))} — ${esc(regionOf(z) || "UTC")}"></option>`).join("");
  function resolve(q) {
    q = q.trim().toLowerCase().replace(/\s+—.*$/, "");
    if (!q) return null;
    if (ALIASES[q]) return real(ALIASES[q]);
    const exact = ALL.find((z) => z.toLowerCase() === q || cityOf(z).toLowerCase() === q);
    if (exact) return exact;
    return ALL.find((z) => cityOf(z).toLowerCase().startsWith(q)) || ALL.find((z) => z.toLowerCase().includes(q.replace(/ /g, "_"))) || null;
  }
  $("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const tz = resolve($("zoneInput").value);
    if (!tz) return TV.toast("Couldn't find that place. Try a big city nearby.");
    if (state.zones.includes(tz)) return TV.toast(`${cityOf(tz)} is already there`);
    if (state.zones.length >= 10) return TV.toast("10 places at most");
    state.zones.push(tz);
    $("zoneInput").value = "";
    save(); renderAll();
  });

  /* ---- planner ---- */
  const pad = (n) => String(n).padStart(2, "0");
  const todayIso = () => { const w = wall(state.zones[0], Date.now()); return `${w.y}-${pad(w.mo)}-${pad(w.d)}`; };
  $("date").value = todayIso();
  let sel = wall(state.zones[0], Date.now()).h;
  $("ws").value = state.ws; $("we").value = state.we;

  function kind(h) {
    if (h >= state.ws && h < state.we) return "work";
    if (h >= 7 && h < 22) return "edge";
    return "night";
  }
  function moments() {
    const [y, m, d] = $("date").value.split("-").map(Number);
    return Array.from({ length: 24 }, (_, h) => zonedToUtc(state.zones[0], y, m, d, h, 0));
  }
  function renderPlanner() {
    const ms = moments();
    const best = ms.map((ts) => state.zones.every((tz) => kind(wall(tz, ts).h) === "work"));
    const rows = state.zones.map((tz, i) => {
      const cells = ms.map((ts, h) => {
        const w = wall(tz, ts);
        const local = timeFmt(tz, { hour: "2-digit", minute: w.mi ? "2-digit" : undefined, hourCycle: "h23" }).format(ts);
        const dayShift = i && (w.d !== wall(state.zones[0], ts).d) ? `<small>${timeFmt(tz, { weekday: "short" }).format(ts)}</small>` : "";
        return `<button class="cell ${kind(w.h)}${h === sel ? " sel" : ""}${best[h] ? " best" : ""}" data-h="${h}" title="${esc(cityOf(tz))}: ${timeFmt(tz, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(ts)}">${local.replace(/:00$/, "")}${dayShift}</button>`;
      }).join("");
      return `<div class="prow"><div class="lab">${i === 0 ? "⌂ " : ""}${esc(cityOf(tz))}</div>${cells}</div>`;
    }).join("");
    $("planner").innerHTML = rows;
    renderSummary(ms[sel], best.some(Boolean) ? best : null);
  }
  function renderSummary(ts, best) {
    $("selTitle").textContent = `Selected: ${timeFmt(state.zones[0], { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(ts)} (${cityOf(state.zones[0])})`;
    const tips = best ? `<div><span class="tv-muted">Times that work for everyone</span><b>${best.map((b, h) => (b ? pad(h) + ":00" : null)).filter(Boolean).join(", ")}</b></div>` : `<div><span class="tv-muted">No hour is inside everyone's work hours. Look for the lightest column.</span><span></span></div>`;
    $("summary").innerHTML = state.zones.map((tz) => {
      const w = wall(tz, ts);
      return `<div><span>${esc(cityOf(tz))}</span><b>${timeFmt(tz, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(ts)} <span class="tv-small">${{ work: "work hours", edge: "early/late", night: "night" }[kind(w.h)]}</span></b></div>`;
    }).join("") + tips;
  }
  $("planner").addEventListener("click", (e) => {
    const c = e.target.closest(".cell");
    if (!c) return;
    sel = +c.dataset.h;
    renderPlanner();
  });
  $("date").addEventListener("change", () => { if (!$("date").value) $("date").value = todayIso(); renderPlanner(); });
  [$("ws"), $("we")].forEach((inp) => inp.addEventListener("change", () => {
    let ws = Math.max(0, Math.min(23, parseInt($("ws").value, 10) || 0));
    let we = Math.max(ws + 1, Math.min(24, parseInt($("we").value, 10) || 17));
    state.ws = ws; state.we = we; $("ws").value = ws; $("we").value = we;
    save(); renderPlanner();
  }));
  $("copyBtn").addEventListener("click", async () => {
    const ts = moments()[sel];
    const text = state.zones.map((tz) => `${cityOf(tz)}: ${timeFmt(tz, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(ts)}`).join("\n");
    try { await navigator.clipboard.writeText(text); TV.toast("Times copied"); } catch (e) { TV.toast("Couldn't copy here"); }
  });

  /* share a moment by link, and add it to a calendar */
  $("shareBtn").addEventListener("click", async () => {
    const ts = moments()[sel];
    const url = location.href.split("#")[0] + `#t=${Math.round(ts / 60000)}&z=${encodeURIComponent(state.zones.join(","))}`;
    try { if (navigator.share) { await navigator.share({ title: "Meeting time", text: "Here's the time in every place", url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); TV.toast("Link copied: it shows the time in each person's own time zone"); } catch (e) { prompt("Copy this link", url); }
  });
  $("icsBtn").addEventListener("click", () => {
    const ts = moments()[sel], z = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const title = prompt("Name of the event", "Meeting"); if (title === null) return;
    const desc = state.zones.map((tz) => `${cityOf(tz)}: ${timeFmt(tz, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(ts)}`).join("\\n");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TropVerse//TropZone//EN", "BEGIN:VEVENT", `UID:${Date.now()}@tropverse`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(ts)}`, `DTEND:${z(ts + 3600000)}`, `SUMMARY:${(title || "Meeting").replace(/[,;\\]/g, " ")}`, `DESCRIPTION:${desc}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    TV.download("meeting.ics", ics, "text/calendar");
  });
  $("sendBtn").addEventListener("click", (e) => TV.sendMenu(e.currentTarget, () => {
    const ts = moments()[sel];
    const when = timeFmt(state.zones[0], { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(ts);
    return { kind: "event", title: `Meeting · ${when}`, text: "## Times\n" + state.zones.map((tz) => `- ${cityOf(tz)}: ${timeFmt(tz, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(ts)}`).join("\n") + "\n\n## Agenda\n- \n\n#meeting" };
  }, ["event", "link"]));
  function readShared() {
    const m = location.hash.match(/#t=(\d+)&z=([^&]+)/); if (!m) return;
    const ts = +m[1] * 60000, zones = decodeURIComponent(m[2]).split(",").filter((z) => { try { timeFmt(z, {}); return true; } catch (e) { return false; } });
    const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const row = (tz, you) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--tv-line)"><span>${you ? "<b>You</b> · " : ""}${esc(cityOf(tz))}</span><b>${timeFmt(tz, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(ts)}</b></div>`;
    $("shared").innerHTML = `<section class="tv-card tv-card--pad" style="margin-bottom:16px;border-color:var(--tv-accent)"><div class="tv-card__head"><h2>Someone shared a time with you</h2><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" id="sharedClose">Close</button></div>${row(mine, true)}${zones.filter((z) => z !== mine).map((z) => row(z)).join("")}<div class="tv-row" style="margin-top:10px"><button class="tv-btn tv-btn--sm" type="button" id="sharedAdd">Add these places to mine</button></div></section>`;
    $("sharedClose").addEventListener("click", () => { $("shared").innerHTML = ""; history.replaceState(null, "", location.pathname); });
    $("sharedAdd").addEventListener("click", () => { zones.forEach((z) => { if (!state.zones.includes(z)) state.zones.push(z); }); save(); renderAll(); TV.toast("Places added"); });
  }
  function renderAll() { renderClocks(); renderPlanner(); }
  readShared();
  // the clocks for a trip (TravelTropia's trip mode): right after home
  TV.receive("tropzone", (m) => {
    const x = m.data; if (m.kind !== "zones" || !x || !Array.isArray(x.zones)) return false;
    const fresh = !TV.load(KEY, null), known = (z) => ALL.includes(z), home = real(x.home || "");
    if (fresh) state.zones = [known(home) ? home : HOME]; // the example cities make room
    const want = [...new Set(x.zones.map(real))].filter(known), add = want.filter((z) => !state.zones.includes(z));
    if (!want.length) return { ok: false, info: "This browser doesn't know that time zone." };
    if (!add.length) return `${want.map(cityOf).join(", ")}: already on your clocks`;
    const room = 10 - state.zones.length, put = add.slice(0, Math.max(0, room));
    if (!put.length) return { ok: false, info: "You already have 10 clocks. Remove one in TropZone first." };
    state.zones.splice(1, 0, ...put); save();
    return `Clock${put.length === 1 ? "" : "s"} for ${put.map(cityOf).join(", ")}${put.length < add.length ? ". The rest didn't fit: 10 clocks at most" : ""}`;
  });
  renderAll();
  // keep the clocks live, on the minute
  setInterval(renderClocks, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) renderClocks(); });
})();
