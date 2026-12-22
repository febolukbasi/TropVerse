/* TropCreator calendar. localStorage "tropcreatorplan.v1" = {items}, synced with the account. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const KEY = "tropcreatorplan.v1";
  const STATUS = ["Idea", "Script", "Film", "Edit", "Posted"];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const pad = (n) => String(n).padStart(2, "0");
  const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const get = () => { const v = (TV.load(KEY, {}) || {}).items; return Array.isArray(v) ? v.filter((x) => x && typeof x.title === "string") : []; };
  const put = (items) => TV.save(KEY, { items });
  const nice = (s) => new Date(s + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  let month = new Date(); month.setDate(1);
  let day = "", editing = "";
  const form = $("form"), f = form.elements;

  function drawMonth() {
    const items = get(), y = month.getFullYear(), m = month.getMonth();
    $("mname").textContent = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const cells = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => el("span", "", d));
    for (let i = (month.getDay() + 6) % 7; i > 0; i--) cells.push(el("span"));
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      const k = key(new Date(y, m, d)), n = items.filter((x) => x.date === k).length;
      const b = el("button", (k === key(new Date()) ? "today " : "") + (n ? "has" : ""), String(d));
      b.type = "button"; b.dataset.day = k; b.setAttribute("aria-pressed", k === day);
      b.setAttribute("aria-label", nice(k) + (n ? `, ${n} planned` : ""));
      cells.push(b);
    }
    $("month").replaceChildren(...cells);
  }
  function drawList() {
    const items = get(), today = key(new Date());
    const order = (x) => (x.status === "Posted" ? 3 : !x.date ? 2 : x.date < today ? 0 : 1);
    const shown = (day ? items.filter((x) => x.date === day) : items.slice()).sort((a, b) => order(a) - order(b) || String(a.date + a.time).localeCompare(String(b.date + b.time)));
    $("listh").textContent = day ? nice(day) : "Coming up";
    $("allBtn").hidden = !day;
    const posted = items.filter((x) => x.status === "Posted" && String(x.date).startsWith(today.slice(0, 7))).length;
    $("stat").textContent = items.length ? `${posted} posted this month · ${items.filter((x) => x.status !== "Posted").length} in the works` : "";
    $("list").replaceChildren(...shown.map((x) => {
      const li = el("li", x.status === "Posted" ? "done" : ""), info = el("div");
      const late = x.date && x.date < today && x.status !== "Posted";
      info.append(el("b", "", x.title), el("span", "meta", [x.platform, x.date ? nice(x.date) + (x.time ? " " + x.time : "") : "no date", late ? "overdue" : ""].filter(Boolean).join(" · ")));
      if (x.notes) info.append(el("span", "meta", x.notes));
      const sel = el("select", "tv-select"); sel.setAttribute("aria-label", "Stage of " + x.title);
      STATUS.forEach((s) => sel.append(new Option(s, s))); sel.value = STATUS.includes(x.status) ? x.status : "Idea";
      sel.onchange = () => {
        put(get().map((i) => (i.id === x.id ? { ...i, status: sel.value, date: sel.value === "Posted" && !i.date ? today : i.date } : i)));
        if (sel.value === "Posted") TV.log("tropcreator", "Posted", x.title);
        draw();
      };
      const edit = el("button", "tv-btn tv-btn--sm", "Edit"), del = el("button", "tv-btn tv-btn--sm tv-btn--danger", "Delete");
      edit.type = del.type = "button";
      edit.setAttribute("aria-label", "Edit " + x.title); del.setAttribute("aria-label", "Delete " + x.title);
      edit.onclick = () => {
        editing = x.id; f.what.value = x.title; f.platform.value = x.platform || "Other"; f.date.value = x.date || ""; f.time.value = x.time || ""; f.notes.value = x.notes || "";
        $("formh").textContent = "Edit"; $("submit").textContent = "Save changes"; $("cancel").hidden = false;
        form.scrollIntoView({ block: "nearest" }); f.what.focus();
      };
      del.onclick = () => { if (confirm(`Delete “${x.title}”?`)) { put(get().filter((i) => i.id !== x.id)); if (editing === x.id) reset(); draw(); } };
      li.append(info, sel, edit, del);
      return li;
    }));
    $("empty").hidden = shown.length > 0;
  }
  const draw = () => { drawMonth(); drawList(); };
  function reset() { editing = ""; form.reset(); f.date.value = day; $("formh").textContent = "Add something"; $("submit").textContent = "Add"; $("cancel").hidden = true; }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = f.what.value.trim(); if (!title) return;
    const data = { title, platform: f.platform.value, date: f.date.value, time: f.time.value, notes: f.notes.value.trim() };
    let items = get();
    if (editing && items.some((i) => i.id === editing)) items = items.map((i) => (i.id === editing ? { ...i, ...data } : i));
    else items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), status: "Idea", t: Date.now(), ...data });
    put(items); TV.toast(editing ? "Saved" : "Added"); reset(); draw();
  });
  $("cancel").onclick = reset;
  $("month").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]"); if (!b) return;
    day = day === b.dataset.day ? "" : b.dataset.day;
    if (!editing) f.date.value = day;
    draw();
    const again = $("month").querySelector(`[data-day="${b.dataset.day}"]`); if (again) again.focus();
  });
  $("allBtn").onclick = () => { day = ""; if (!editing) f.date.value = ""; draw(); };
  $("prev").onclick = () => { month.setMonth(month.getMonth() - 1); drawMonth(); };
  $("next").onclick = () => { month.setMonth(month.getMonth() + 1); drawMonth(); };

  const ical = (s) => String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  $("ics").onclick = () => {
    const items = get().filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.status !== "Posted");
    if (!items.length) return TV.toast("Give something a date first");
    const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    const events = items.map((x) => {
      const d = x.date.replace(/-/g, "");
      let when;
      if (/^\d{2}:\d{2}$/.test(x.time)) when = [`DTSTART:${d}T${x.time.replace(":", "")}00`, "DURATION:PT1H"];
      else { const n = new Date(x.date + "T12:00:00"); n.setDate(n.getDate() + 1); when = [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${key(n).replace(/-/g, "")}`]; }
      return ["BEGIN:VEVENT", `UID:${x.id}@tropcreator`, `DTSTAMP:${stamp}`, ...when, `SUMMARY:${ical(x.platform + ": " + x.title)}`, ...(x.notes ? [`DESCRIPTION:${ical(x.notes)}`] : []), "END:VEVENT"].join("\r\n");
    });
    TV.download("tropcreator.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//TropVerse//TropCreator//EN", ...events, "END:VCALENDAR", ""].join("\r\n"), "text/calendar");
  };
  document.addEventListener("tropverse:synced", draw);
  window.addEventListener("storage", (e) => { if (e.key === KEY) draw(); });
  draw();
})();
