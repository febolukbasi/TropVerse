/* TropPack — packing lists. Data: localStorage "troppack.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "troppack.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;

  const WEATHER = [["hot", "☀️ Hot"], ["mild", "🌤 Mild"], ["cold", "🧣 Cold"], ["rain", "🌧 Rain"], ["snow", "❄️ Snow"]];
  const ACTS = [["city", "🏙 City"], ["beach", "🏖 Beach"], ["hiking", "🥾 Hiking"], ["business", "💼 Work"], ["ski", "⛷ Skiing"], ["camping", "⛺ Camping"], ["festival", "🎪 Festival"], ["dinner", "🍷 Going out"], ["sport", "🏃 Sport"], ["baby", "🍼 With a baby"]];
  const CATS = ["Documents", "Clothes", "Shoes", "Toiletries", "Health", "Tech", "Activity", "Extras"];

  /* One rule per item: when it is needed and how many. t = trip */
  const RULES = [
    // Documents
    ["Documents", "Passport or ID card", () => 1],
    ["Documents", "Tickets and bookings", () => 1],
    ["Documents", "Bank cards and some cash", () => 1],
    ["Documents", "Travel insurance details", (t) => t.abroad && 1],
    ["Documents", "Driving licence", (t) => (t.acts.camping || t.acts.ski) && 1],
    ["Documents", "Visa or entry permit (check if you need one)", (t) => t.abroad && 1],
    ["Documents", "Photo or copy of your passport (kept separately)", (t) => t.abroad && 1],
    ["Documents", "Pen for arrival forms", (t) => t.abroad && t.flying && 1],
    ["Documents", "Ski pass or lift booking", (t) => t.acts.ski && 1],
    // Clothes
    ["Clothes", "Underwear", (t) => t.pieces(1)],
    ["Clothes", "Socks", (t) => t.pieces(1)],
    ["Clothes", "T-shirts / tops", (t) => t.pieces(0.8)],
    ["Clothes", "Trousers / jeans", (t) => (t.w.cold || t.w.mild || t.w.snow || t.acts.city || !t.w.hot) && Math.max(1, Math.ceil(t.n / 4))],
    ["Clothes", "Shorts / skirts", (t) => (t.w.hot || t.acts.beach) && Math.max(1, Math.ceil(t.n / 3))],
    ["Clothes", "Sleepwear", () => 1],
    ["Clothes", "Sweater or hoodie", (t) => (t.w.mild || t.w.cold || t.w.snow) && (t.n > 5 ? 2 : 1)],
    ["Clothes", "Warm coat", (t) => (t.w.cold || t.w.snow) && 1],
    ["Clothes", "Hat, gloves and scarf", (t) => (t.w.cold || t.w.snow) && 1],
    ["Clothes", "Thermal base layers", (t) => (t.w.snow || t.acts.ski) && 2],
    ["Clothes", "Rain jacket", (t) => (t.w.rain || t.acts.hiking) && 1],
    ["Clothes", "Swimwear", (t) => (t.acts.beach || t.w.hot) && (t.acts.beach ? 2 : 1)],
    ["Clothes", "Sun hat", (t) => (t.w.hot || t.acts.beach) && 1],
    ["Clothes", "Smart outfit", (t) => (t.acts.business || t.acts.dinner) && (t.acts.business ? Math.min(5, Math.ceil(t.n / 2)) : 1)],
    ["Clothes", "Sportswear", (t) => (t.acts.sport || t.acts.hiking) && Math.min(4, Math.ceil(t.n / 3))],
    // Shoes
    ["Shoes", "Comfortable walking shoes", () => 1],
    ["Shoes", "Sandals / flip-flops", (t) => (t.w.hot || t.acts.beach) && 1],
    ["Shoes", "Hiking boots", (t) => t.acts.hiking && 1],
    ["Shoes", "Waterproof boots", (t) => (t.w.snow || (t.w.rain && t.w.cold)) && 1],
    ["Shoes", "Smart shoes", (t) => (t.acts.business || t.acts.dinner) && 1],
    ["Shoes", "Sports shoes", (t) => t.acts.sport && 1],
    // Toiletries
    ["Toiletries", "Toothbrush and toothpaste", () => 1],
    ["Toiletries", "Deodorant", () => 1],
    ["Toiletries", "Shampoo and shower gel", () => 1],
    ["Toiletries", "Skincare and moisturiser", () => 1],
    ["Toiletries", "Hairbrush / comb", () => 1],
    ["Toiletries", "Razor", (t) => t.n > 2 && 1],
    ["Toiletries", "Sunscreen", (t) => (t.w.hot || t.acts.beach || t.acts.ski || t.acts.hiking) && 1],
    ["Toiletries", "After-sun", (t) => t.acts.beach && 1],
    ["Toiletries", "Lip balm", (t) => (t.w.cold || t.w.snow || t.acts.ski) && 1],
    ["Toiletries", "Clear bag for liquids (100 ml bottles)", (t) => t.flying && t.carry && 1],
    // Health
    ["Health", "Your medication", () => 1],
    ["Health", "Painkillers", () => 1],
    ["Health", "Plasters", (t) => (t.acts.hiking || t.acts.camping || t.n > 4) && 1],
    ["Health", "Insect repellent", (t) => (t.w.hot || t.acts.camping || t.acts.hiking) && 1],
    ["Health", "Hand sanitiser", () => 1],
    ["Health", "Earplugs and eye mask", (t) => (t.flying || t.acts.festival || t.acts.camping) && 1],
    ["Health", "Small first-aid kit", (t) => (t.acts.hiking || t.acts.camping || t.acts.baby) && 1],
    ["Health", "Motion-sickness tablets", (t) => t.n > 2 && t.flying && 1],
    ["Health", "Baby thermometer and baby paracetamol", (t) => t.acts.baby && 1],
    // Tech
    ["Tech", "Phone and charger", () => 1],
    ["Tech", "Power bank", (t) => (t.flying || t.acts.festival || t.acts.hiking || t.acts.camping) && 1],
    ["Tech", "Headphones", () => 1],
    ["Tech", "Travel adapter", (t) => t.abroad && 1],
    ["Tech", "Laptop and charger", (t) => t.acts.business && 1],
    ["Tech", "Camera", (t) => (t.acts.city || t.acts.beach || t.acts.hiking) && 1],
    // Activity
    ["Activity", "Day bag", (t) => (t.acts.city || t.acts.beach || t.acts.festival) && 1],
    ["Activity", "Beach towel", (t) => t.acts.beach && 1],
    ["Activity", "Sunglasses", (t) => (t.w.hot || t.acts.beach || t.acts.ski || t.w.snow) && 1],
    ["Activity", "Daypack and water bottle", (t) => t.acts.hiking && 1],
    ["Activity", "Ski jacket and trousers", (t) => t.acts.ski && 1],
    ["Activity", "Goggles and helmet", (t) => t.acts.ski && 1],
    ["Activity", "Tent and sleeping bag", (t) => t.acts.camping && 1],
    ["Activity", "Sleeping mat and pillow", (t) => t.acts.camping && 1],
    ["Activity", "Camping stove, gas and lighter", (t) => t.acts.camping && !t.flying && 1],
    ["Activity", "Offline maps downloaded", (t) => (t.acts.hiking || t.acts.camping || t.abroad) && 1],
    ["Activity", "Ski gloves and neck warmer", (t) => t.acts.ski && 1],
    ["Activity", "Snorkel and mask", (t) => t.acts.beach && t.w.hot && 1],
    ["Activity", "Gym towel and lock", (t) => t.acts.sport && 1],
    ["Activity", "Head torch", (t) => (t.acts.camping || t.acts.festival) && 1],
    ["Activity", "Pocket knife (checked luggage only)", (t) => t.acts.camping && !t.carry && 1],
    ["Activity", "Festival ticket or wristband", (t) => t.acts.festival && 1],
    ["Activity", "Poncho", (t) => (t.acts.festival || (t.w.rain && t.acts.hiking)) && 1],
    ["Activity", "Notebook and pen", (t) => t.acts.business && 1],
    ["Activity", "Nappies and wipes", (t) => t.acts.baby && 1],
    ["Activity", "Baby food and bottles", (t) => t.acts.baby && 1],
    ["Activity", "Pram or carrier", (t) => t.acts.baby && 1],
    ["Activity", "Changing mat and spare baby clothes", (t) => t.acts.baby && 1],
    ["Activity", "Baby sunhat and sunscreen for kids", (t) => t.acts.baby && (t.w.hot || t.acts.beach) && 1],
    // Extras
    ["Extras", "Reusable water bottle", (t) => !t.acts.hiking && 1],
    ["Extras", "Snacks for the journey", () => 1],
    ["Extras", "Book or e-reader", (t) => (t.flying || t.n > 3) && 1],
    ["Extras", "Travel pillow", (t) => t.flying && t.n > 3 && 1],
    ["Extras", "Umbrella", (t) => t.w.rain && !t.acts.hiking && 1],
    ["Extras", "Laundry bag", (t) => t.n > 3 && 1],
    ["Extras", "Small padlock", (t) => (t.acts.festival || t.acts.camping) && 1],
    ["Extras", "Foldable tote or shopping bag", () => 1],
    ["Extras", "Cards or a small game", (t) => (t.acts.camping || t.acts.beach || t.n > 5) && 1],
    ["Extras", "Gaffer tape and a few zip ties", (t) => (t.acts.festival || t.acts.camping) && 1],
  ];

  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.lists)) state = { lists: [], active: null };
  const save = () => TV.save(KEY, state);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const current = () => state.lists.find((l) => l.id === state.active) || null;

  /* ---- form ---- */
  const form = $("form");
  const chips = (group, items, on) => {
    form.querySelector(`[data-group="${group}"]`).innerHTML = items
      .map(([k, l]) => `<button type="button" class="tv-chip" data-k="${k}" aria-pressed="${on.includes(k)}">${l}</button>`).join("");
  };
  chips("weather", WEATHER, ["mild"]);
  chips("acts", ACTS, ["city"]);
  form.addEventListener("click", (e) => {
    const c = e.target.closest(".tv-chip");
    if (c) c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true");
  });
  form.elements.nights.addEventListener("input", (e) => { $("nightsOut").textContent = e.target.value; });

  const picked = (group) => [...form.querySelectorAll(`[data-group="${group}"] [aria-pressed="true"]`)].map((b) => b.dataset.k);

  function build(trip) {
    const set = (arr) => Object.fromEntries(arr.map((k) => [k, true]));
    const t = {
      n: trip.nights, w: set(trip.weather), acts: set(trip.acts), abroad: trip.abroad, flying: trip.flying, carry: trip.carry,
      // clothes per day, fewer when you can wash or carry little
      pieces: (perDay) => {
        let q = Math.ceil(trip.nights * perDay) + (perDay >= 1 ? 1 : 0);
        if (trip.laundry) q = Math.min(q, perDay >= 1 ? 6 : 4);
        if (trip.carry) q = Math.min(q, perDay >= 1 ? 8 : 5);
        return Math.max(1, Math.min(q, perDay >= 1 ? 15 : 10));
      },
    };
    const items = [];
    RULES.forEach(([cat, name, fn]) => {
      const q = fn(t);
      if (q) items.push({ id: uid(), cat, name, qty: q, done: false });
    });
    return items;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const trip = {
      nights: parseInt(f.nights.value, 10) || 1,
      weather: picked("weather"), acts: picked("acts"),
      abroad: f.abroad.checked, flying: f.flying.checked, carry: f.carry.checked, laundry: f.laundry.checked,
    };
    const name = f.tname.value.trim() || `Trip of ${trip.nights} night${trip.nights === 1 ? "" : "s"}`;
    const list = { id: uid(), name, ...trip, items: build(trip), created: Date.now() };
    state.lists.unshift(list);
    state.lists = state.lists.slice(0, 20);
    state.active = list.id;
    save(); render();
    TV.log("troppack", "Made a packing list", name);
    $("listCard").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---- list ---- */
  $("addCat").innerHTML = CATS.map((c) => `<option>${c}</option>`).join("");

  function render() {
    const l = current();
    $("empty").hidden = !!l;
    $("listView").hidden = !l;
    $("savedBox").hidden = state.lists.length < 1;
    $("saved").innerHTML = state.lists.map((x) => {
      const done = x.items.filter((i) => i.done).length;
      return `<li class="tv-item" data-id="${x.id}" style="${x.id === state.active ? "border-color:var(--tv-accent)" : ""}">
        <button class="tv-item__main" data-act="open" style="all:unset;flex:1;cursor:pointer;min-width:0"><span class="tv-item__title" style="display:block" translate="no">${esc(x.name)}</span><span class="tv-item__meta" style="display:block">${x.nights} night${x.nights === 1 ? "" : "s"} · ${done}/${x.items.length} packed</span></button>
        <button class="tv-icon-btn tv-icon-btn--danger" data-act="del" aria-label="Delete ${esc(x.name)}" title="Delete list">✕</button></li>`;
    }).join("");
    if (!l) return;
    const lbl = (arr, all) => arr.map((k) => (all.find((a) => a[0] === k) || [k, k])[1]).join(", ");
    $("listTitle").textContent = l.name;
    $("listMeta").textContent = [`${l.nights} night${l.nights === 1 ? "" : "s"}`, lbl(l.weather, WEATHER), lbl(l.acts, ACTS), l.carry ? "hand luggage" : "", l.laundry ? "laundry" : ""].filter(Boolean).join(" · ");
    const done = l.items.filter((i) => i.done).length;
    $("bar").style.setProperty("--p", (l.items.length ? (done / l.items.length) * 100 : 0) + "%");
    $("count").textContent = `${done} / ${l.items.length}`;
    $("groups").innerHTML = CATS.map((cat) => {
      const its = l.items.filter((i) => i.cat === cat);
      if (!its.length) return "";
      return `<section class="pk-group"><h3><span>${cat}</span><span>${its.filter((i) => i.done).length}/${its.length}</span></h3><ul class="pk-items">${its.map((i) => `
        <li class="pk-item${i.done ? " is-done" : ""}" data-id="${i.id}">
          <label><input type="checkbox" ${i.done ? "checked" : ""}><span>${esc(i.name)}</span></label>
          ${i.qty > 1 ? `<span class="pk-qty">×${i.qty}</span>` : ""}
          <button class="tv-icon-btn tv-icon-btn--danger" type="button" aria-label="Remove ${esc(i.name)}" title="Remove">✕</button>
        </li>`).join("")}</ul></section>`;
    }).join("");
    if (done === l.items.length && l.items.length && !l.celebrated) { l.celebrated = true; save(); TV.toast("All packed. Have a great trip! ✈️", 3500); }
  }

  $("groups").addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;
    const l = current();
    const it = l.items.find((i) => i.id === e.target.closest("[data-id]").dataset.id);
    if (it) { it.done = e.target.checked; if (!it.done) l.celebrated = false; save(); render(); }
  });
  $("groups").addEventListener("click", (e) => {
    const b = e.target.closest(".tv-icon-btn");
    if (!b) return;
    const l = current();
    const id = b.closest("[data-id]").dataset.id, gone = l.items.find((i) => i.id === id);
    if (l.trip && gone && gone.auto) l.gone = [...(l.gone || []), gone.name]; // an update of the trip doesn't bring it back
    l.items = l.items.filter((i) => i.id !== id);
    save(); render();
  });
  $("addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const l = current();
    const name = e.target.elements.newItem.value.trim();
    if (!l || !name) return;
    l.items.push({ id: uid(), cat: e.target.elements.cat.value, name, qty: 1, done: false });
    e.target.elements.newItem.value = "";
    save(); render();
  });
  $("saved").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const id = b.closest("[data-id]").dataset.id;
    if (b.dataset.act === "open") state.active = id;
    if (b.dataset.act === "del") {
      const l = state.lists.find((x) => x.id === id);
      if (!confirm(`Delete “${l.name}”?`)) return;
      state.lists = state.lists.filter((x) => x.id !== id);
      if (state.active === id) state.active = state.lists[0] ? state.lists[0].id : null;
    }
    save(); render();
  });
  $("resetBtn").addEventListener("click", () => { const l = current(); l.items.forEach((i) => { i.done = false; }); l.celebrated = false; save(); render(); });
  $("forgotBtn").addEventListener("click", () => {
    const l = current(); if (!l) return TV.toast("Make a list first");
    TV.askClaude(`I'm packing for "${l.name}". My list: ${l.items.map((i) => i.name).join(", ")}.\nWhat am I likely forgetting? Name at most 8 things, one per line, with a few words why. Only things not on my list.`);
  });
  $("printBtn").addEventListener("click", () => window.print());
  $("sendBtn").addEventListener("click", (e) => TV.sendMenu(e.currentTarget, (to) => {
    const l = current(); if (!l) return null;
    const todo = l.items.filter((i) => !i.done).map((i) => i.name);
    return to === "tropshop" ? { kind: "items", title: `To buy for ${l.name}`, items: todo } : { kind: "items", title: `Packing: ${l.name}`, items: todo, text: todo.map((x) => `- [ ] ${x}`).join("\n") };
  }, ["items"]));
  $("copyBtn").addEventListener("click", async () => {
    const l = current();
    const text = `${l.name}\n` + CATS.map((cat) => {
      const its = l.items.filter((i) => i.cat === cat);
      return its.length ? `\n${cat}\n` + its.map((i) => `${i.done ? "[x]" : "[ ]"} ${i.name}${i.qty > 1 ? " ×" + i.qty : ""}`).join("\n") : "";
    }).join("");
    try { await navigator.clipboard.writeText(text); TV.toast("List copied"); } catch (err) { TV.toast("Couldn't copy here"); }
  });

  /* A trip from TravelTropia's trip mode: the same list as the form makes, plus what this trip needs.
     Sending the trip again updates its list: ticks, your own items and removed items stay as they are. */
  const wordsOf = (s) => s.toLowerCase().replace(/\(.*?\)/g, "").split(/[^a-z]+/).filter((w) => w.length > 3).map((w) => w.replace(/(es|s)$/, ""));
  function fromTrip(x) {
    const known = (arr, all) => (arr || []).filter((k) => all.some((a) => a[0] === k));
    const trip = { nights: Math.min(60, x.nights), weather: known(x.weather, WEATHER), acts: known(x.acts, ACTS), abroad: x.abroad, flying: x.flying, carry: x.carry, laundry: x.laundry };
    const swap = x.swap || {}, items = [];
    build(trip).forEach((i) => { const to = i.name in swap ? swap[i.name] : i.name; if (to) items.push({ ...i, name: to, auto: true }); });
    (x.extra || []).forEach((name) => {
      const w = wordsOf(name); // "Swimwear & flip-flops" is already covered by "Swimwear" and "Sandals / flip-flops"
      const have = new Set(items.flatMap((i) => wordsOf(i.name)));
      if (w.length && w.filter((y) => have.has(y)).length / w.length < 0.6) items.push({ id: uid(), cat: "Activity", name, qty: 1, done: false, auto: true });
    });
    const old = state.lists.find((l) => l.trip === x.trip);
    if (!old) {
      const l = { id: uid(), trip: x.trip, name: x.name, ...trip, items, created: Date.now() };
      state.lists.unshift(l); state.lists = state.lists.slice(0, 20); state.active = l.id;
      return { list: l, made: true };
    }
    const gone = new Set(old.gone || []), was = new Map(old.items.map((i) => [i.name.toLowerCase(), i]));
    const next = items.filter((i) => !gone.has(i.name)).map((i) => { const o = was.get(i.name.toLowerCase()); return o ? { ...i, id: o.id, done: o.done } : i; });
    const names = new Set(next.map((i) => i.name.toLowerCase()));
    old.items.forEach((i) => { if (!names.has(i.name.toLowerCase()) && (!i.auto || i.done)) next.push(i); });
    Object.assign(old, trip, { name: x.name, items: next, celebrated: false }); state.active = old.id;
    return { list: old, made: false };
  }
  const wanted = (location.hash.match(/^#trip=([\w-]+)$/) || [])[1], tripList = wanted && state.lists.find((l) => l.trip === wanted);
  if (tripList && state.active !== tripList.id) { state.active = tripList.id; save(); }

  render();
  // sent from the hub box, the Ctrl K panel or the Claude chat
  TV.receive("troppack", (m) => {
    const x = m.data;
    if (m.kind === "packtrip" && x && x.trip) {
      const { list, made } = fromTrip(x); save(); render();
      if (made) TV.log("troppack", "Made a packing list", list.name);
      return `${made ? "New list" : "Updated"} “${list.name}”: ${list.items.length} items`;
    }
    if (m.kind !== "pack" || !x || !x.items) return false;
    const l = current() || state.lists[state.lists.length - 1]; if (!l) return { ok: false, info: "Make a packing list in TropPack first." };
    const have = new Set(l.items.map((i) => i.name.toLowerCase())), add = x.items.filter((n) => !have.has(n.toLowerCase()));
    add.forEach((name) => l.items.push({ id: uid(), cat: "Extras", name, qty: 1, done: false }));
    if (!add.length) return { ok: false, info: `Already on “${l.name}”.` };
    state.active = l.id; save(); render(); return `${add.join(", ")} on “${l.name}”`;
  });
})();
