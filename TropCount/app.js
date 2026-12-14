/* TropCount — Countdowns, birthdays and date maths. Data stays in this browser (localStorage "tropcount.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropcount.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.events)) state = { events: [] };
  state.events = state.events.filter((e) => e && e.id && e.name && /^\d{4}-\d{2}-\d{2}$/.test(e.date));
  const save = () => TV.save(KEY, state);
  const EMO = ["🎉", "✈️", "🎂", "📚", "💍", "🎄", "🏖️", "🎮", "🎓", "❤️", "🏃", "⭐"];
  let emoji = EMO[0], editing = null;
  const drawEmo = () => { $("emo").innerHTML = EMO.map((e) => `<button type="button" aria-pressed="${e === emoji}" data-e="${e}">${e}</button>`).join(""); };
  drawEmo();
  $("emo").addEventListener("click", (e) => { const b = e.target.closest("[data-e]"); if (b) { emoji = b.dataset.e; drawEmo(); } });
  const t0 = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const daysBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const fmtDate = (d, opt) => d.toLocaleDateString(undefined, opt || { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  // the moment an event happens next (yearly ones roll over); Feb 29 falls on Feb 28 in other years
  function occurrence(ev) {
    const [y, m, d] = ev.date.split("-").map(Number);
    const [hh, mm] = (ev.time || "00:00").split(":").map(Number);
    const at = (yy) => { const last = new Date(yy, m, 0).getDate(); return new Date(yy, m - 1, Math.min(d, last), hh, mm); };
    if (!ev.yearly) return { when: at(y), years: 0 };
    const now = new Date();
    let yy = now.getFullYear();
    if (at(yy) < t0() || (ev.time && at(yy) < now && daysBetween(t0(), at(yy)) !== 0)) yy++;
    return { when: at(yy), years: yy - y };
  }
  function clockText(t) {
    const ms = Math.max(0, t - Date.now());
    if (!ms) return "it's time! 🎉";
    const h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4), s = Math.floor((ms % 6e4) / 1000);
    return `${h}h ${pad2(m)}m ${pad2(s)}s to go`;
  }
  function render() {
    const items = state.events.map((ev) => ({ ev, ...occurrence(ev) })).sort((a, b) => {
      const pa = a.when < t0(), pb = b.when < t0();
      if (pa !== pb) return pa ? 1 : -1;
      return pa ? b.when - a.when : a.when - b.when;
    });
    $("list").innerHTML = items.map(({ ev, when, years }) => {
      const days = daysBetween(t0(), when);
      const past = days < 0, today = days === 0;
      const clock = !past && days < 3 && (ev.time || !today) ? `<div class="ev__clock" data-when="${when.getTime()}">${clockText(when.getTime())}</div>` : "";
      const big = today ? `<b>Today!</b>` : past ? `<b>${-days}</b><span>day${days === -1 ? "" : "s"} ago</span>` : `<b>${days}</b><span>day${days === 1 ? "" : "s"} to go</span>`;
      const weeks = !past && days >= 14 ? ` · about ${Math.round(days / 7)} weeks` : "";
      return `<article class="tv-card tv-card--pad ev ${today ? "is-today" : ""} ${past ? "is-past" : ""}" data-id="${ev.id}">
        <div class="ev__top"><span class="ev__emo">${esc(ev.emoji || "🎉")}</span>
          <div class="ev__name"><b>${esc(ev.name)}</b><span class="tv-small">${fmtDate(when)}${ev.time ? " · " + ev.time : ""}${ev.yearly ? ` · turns ${years}` : ""}${weeks}</span></div>
          <button class="tv-icon-btn" type="button" data-act="edit" aria-label="Edit">✎</button><button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="del" aria-label="Delete">✕</button></div>
        <div class="ev__big">${big}</div>${clock}</article>`;
    }).join("");
    $("empty").hidden = items.length > 0;
  }
  const form = $("form");
  function resetForm() {
    editing = null; form.reset(); emoji = EMO[0]; drawEmo();
    $("formTitle").textContent = "New countdown"; $("saveBtn").textContent = "Add countdown"; $("cancelEdit").hidden = true;
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const data = { name: f.ename.value.trim().slice(0, 60), date: f.edate.value, time: f.etime.value || "", yearly: f.eyearly.checked, emoji };
    if (!data.name || !data.date) return;
    if (editing) Object.assign(state.events.find((x) => x.id === editing), data);
    else { state.events.push({ id: uid(), ...data }); TV.log("tropcount", "Added a countdown", data.name); }
    save(); resetForm(); render();
  });
  $("cancelEdit").addEventListener("click", resetForm);
  $("list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const ev = state.events.find((x) => x.id === b.closest("[data-id]").dataset.id);
    if (b.dataset.act === "del") { if (confirm(`Delete “${ev.name}”?`)) { state.events = state.events.filter((x) => x !== ev); save(); render(); } return; }
    editing = ev.id;
    const f = form.elements;
    f.ename.value = ev.name; f.edate.value = ev.date; f.etime.value = ev.time || ""; f.eyearly.checked = !!ev.yearly;
    emoji = ev.emoji || EMO[0]; drawEmo();
    $("formTitle").textContent = "Edit countdown"; $("saveBtn").textContent = "Save"; $("cancelEdit").hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $("icsBtn").addEventListener("click", () => {
    if (!state.events.length) return TV.toast("Add a countdown first");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const icsEsc = (s) => s.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    const ev = state.events.map((e) => {
      const d = e.date.replace(/-/g, "");
      const next = new Date(+e.date.slice(0, 4), +e.date.slice(5, 7) - 1, +e.date.slice(8) + 1);
      const start = e.time ? `DTSTART:${d}T${e.time.replace(":", "")}00` : `DTSTART;VALUE=DATE:${d}`;
      const end = e.time ? "DURATION:PT1H" : `DTEND;VALUE=DATE:${dayKey(next).replace(/-/g, "")}`;
      return ["BEGIN:VEVENT", `UID:${e.id}@tropcount`, `DTSTAMP:${stamp}`, start, end, `SUMMARY:${icsEsc(e.name)}`, e.yearly ? "RRULE:FREQ=YEARLY" : "", "END:VEVENT"].filter(Boolean).join("\r\n");
    });
    TV.download("tropcount.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TropVerse//TropCount//EN", ...ev, "END:VCALENDAR"].join("\r\n"), "text/calendar");
  });
  $("backupBtn").addEventListener("click", () => TV.download(`tropcount-${dayKey()}.json`, JSON.stringify(state, null, 1), "application/json"));
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!Array.isArray(j.events)) throw 0; state = j; save(); render(); TV.toast("Imported"); }
    catch (err) { TV.toast("That file isn't a TropCount backup"); }
  });

  /* ---- date calculator ---- */
  const val = (id) => ($(id).value ? parseDay($(id).value) : null);
  function isoWeek(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return { week: Math.ceil(((t - y0) / 864e5 + 1) / 7), year: t.getUTCFullYear() };
  }
  function diffYMD(a, b) {
    let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
    if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    return { y, m, d };
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  function calcBetween() {
    const a = val("b1"), b = val("b2");
    if (!a || !b) { $("bOut").innerHTML = `<span class="tv-muted">Pick two dates.</span>`; return; }
    let n = daysBetween(a, b);
    const sign = n < 0 ? -1 : 1;
    if ($("bIncl").checked) n += sign;
    const [lo, hi] = a <= b ? [a, b] : [b, a];
    let work = 0;
    for (let d = new Date(lo); d < hi; d.setDate(d.getDate() + 1)) if (d.getDay() % 6 !== 0) work++;
    if ($("bIncl").checked && hi.getDay() % 6 !== 0) work++;
    const ymd = diffYMD(lo, hi);
    $("bOut").innerHTML = `<b>${plural(Math.abs(n), "day")}</b><br>${plural(ymd.y, "year")}, ${plural(ymd.m, "month")}, ${plural(ymd.d, "day")} · ${(Math.abs(n) / 7).toFixed(1)} weeks · ${work} working days`;
  }
  function calcAdd() {
    const a = val("a1"), n = parseInt($("aN").value, 10);
    if (!a || isNaN(n)) { $("aOut").innerHTML = `<span class="tv-muted">Pick a date and an amount.</span>`; return; }
    let r = new Date(a);
    const u = $("aU").value;
    if (u === "d") r.setDate(r.getDate() + n);
    if (u === "w") r.setDate(r.getDate() + n * 7);
    if (u === "m" || u === "y") {
      const months = u === "m" ? n : n * 12;
      const target = new Date(a.getFullYear(), a.getMonth() + months, 1);
      target.setDate(Math.min(a.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()));
      r = target;
    }
    if (u === "bd") { let left = Math.abs(n); const step = n < 0 ? -1 : 1; while (left > 0) { r.setDate(r.getDate() + step); if (r.getDay() % 6 !== 0) left--; } }
    const w = isoWeek(r);
    $("aOut").innerHTML = `<b>${fmtDate(r, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b><br>week ${w.week} · ${plural(Math.abs(daysBetween(t0(), r)), "day")} ${daysBetween(t0(), r) < 0 ? "ago" : "from today"}`;
  }
  function calcAge() {
    const b = val("g1");
    if (!b) { $("gOut").innerHTML = `<span class="tv-muted">Enter a date of birth.</span>`; return; }
    if (b > t0()) { $("gOut").innerHTML = "That date is in the future."; return; }
    const a = diffYMD(b, t0());
    const next = occurrence({ date: dayKey(b), yearly: true });
    const left = daysBetween(t0(), next.when);
    $("gOut").innerHTML = `<b>${plural(a.y, "year")}</b>, ${plural(a.m, "month")}, ${plural(a.d, "day")}<br>${daysBetween(b, t0()).toLocaleString()} days alive · born on a ${fmtDate(b, { weekday: "long" })}<br>${left === 0 ? "🎂 Happy birthday!" : `Turns ${next.years} in ${plural(left, "day")}`}`;
  }
  function calcAbout() {
    const d = val("w1");
    if (!d) { $("wOut").innerHTML = `<span class="tv-muted">Pick a date.</span>`; return; }
    const w = isoWeek(d);
    const dayOfYear = daysBetween(new Date(d.getFullYear(), 0, 1), d) + 1;
    const leap = new Date(d.getFullYear(), 1, 29).getDate() === 29;
    const rel = daysBetween(t0(), d);
    $("wOut").innerHTML = `<b>${fmtDate(d, { weekday: "long" })}</b>, week ${w.week}${w.year !== d.getFullYear() ? ` of ${w.year}` : ""}<br>day ${dayOfYear} of ${leap ? 366 : 365}${leap ? " (leap year)" : ""} · quarter ${Math.floor(d.getMonth() / 3) + 1}<br>${rel === 0 ? "that's today" : `${plural(Math.abs(rel), "day")} ${rel < 0 ? "ago" : "from now"}`}`;
  }
  $("b1").value = dayKey(); $("a1").value = dayKey(); $("w1").value = dayKey();
  $("b2").value = dayKey(new Date(new Date().getFullYear(), 11, 31));
  ["b1", "b2", "bIncl"].forEach((id) => $(id).addEventListener("input", calcBetween));
  ["a1", "aN", "aU"].forEach((id) => $(id).addEventListener("input", calcAdd));
  $("g1").addEventListener("input", calcAge);
  $("w1").addEventListener("input", calcAbout);
  calcBetween(); calcAdd(); calcAge(); calcAbout();
  window.TropCount = { occurrence, isoWeek, diffYMD };
  render();
  let lastMin = new Date().getMinutes();
  setInterval(() => {
    document.querySelectorAll(".ev__clock[data-when]").forEach((el) => { el.textContent = clockText(+el.dataset.when); });
    if (new Date().getMinutes() !== lastMin) { lastMin = new Date().getMinutes(); if (!form.contains(document.activeElement)) render(); }
  }, 1000);
})();
