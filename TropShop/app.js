/* TropShop — Grocery lists sorted by aisle. Data stays in this browser (localStorage "tropshop.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropshop.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const AISLES = { veg: "🥦 Fruit & veg", bread: "🥖 Bread & bakery", dairy: "🧀 Dairy & eggs", meat: "🥩 Meat & fish", veggie: "🌱 Vegetarian", pantry: "🍝 Pasta, rice & tins", world: "🌶️ Spices & world food", breakfast: "🥣 Breakfast & spreads", snacks: "🍫 Snacks & sweets", drinks: "🥤 Drinks", frozen: "🧊 Frozen", care: "🧴 Personal care", home: "🧽 Household", baby: "🍼 Baby", pets: "🐾 Pets", other: "📦 Other" };
  const WORDS = {
    veg: "apple apples banana bananas pear orange oranges lemon lime grape grapes berries strawberries blueberries raspberries melon watermelon mango pineapple kiwi avocado tomato tomatoes cucumber lettuce salad spinach kale carrot carrots onion onions garlic potato potatoes sweet pepper peppers paprika zucchini courgette broccoli cauliflower cabbage leek mushroom mushrooms ginger herbs basil parsley coriander mint celery corn beans peas fruit veg vegetables appel appels banaan bananen peer sinaasappel citroen druiven aardbeien tomaat tomaten komkommer sla spinazie wortel wortels ui uien knoflook aardappel aardappelen aardappels paprika courgette broccoli bloemkool kool prei champignons gember peterselie groente fruit avocado mango",
    bread: "bread loaf baguette rolls buns croissant croissants bagel bagels wraps tortilla tortillas pita naan cake muffins brood stokbrood broodjes beschuit krentenbollen",
    dairy: "milk cheese butter yoghurt yogurt cream eggs egg quark skyr cottage feta mozzarella parmesan cheddar margarine kefir melk kaas boter roomboter yoghurt vla room eieren ei karnemelk kwark slagroom",
    meat: "chicken beef pork mince minced steak bacon ham sausage sausages salami turkey lamb fish salmon tuna shrimp prawns cod kip kipfilet gehakt rundvlees varkensvlees spek ham worst rookworst vis zalm tonijn garnalen kabeljauw",
    veggie: "tofu tempeh falafel seitan hummus vegetarian vegan beyond vegetarische",
    pantry: "pasta spaghetti penne macaroni noodles rice couscous quinoa flour sugar salt oil olive vinegar tin tins canned soup stock bouillon lentils chickpeas sauce ketchup mayo mayonnaise mustard pesto rijst meel bloem suiker zout olie azijn soep bouillonblokjes linzen kikkererwten saus mosterd pindakaas",
    world: "spices pepper cumin curry paprikapoeder soy sauce sriracha coconut salsa kruiden kerrie sojasaus sambal ketjap",
    breakfast: "cereal muesli granola oats oatmeal porridge jam honey peanut nutella chocolate spread hagelslag ontbijtkoek havermout cornflakes muesli honing jam",
    snacks: "chips crisps chocolate cookies biscuits candy sweets nuts popcorn crackers koekjes snoep drop nootjes chips chocola stroopwafels",
    drinks: "water juice coffee tea beer wine soda cola lemonade sparkling sap koffie thee bier wijn frisdrank limonade spa",
    frozen: "frozen ice icecream pizza fries ijs diepvries patat friet pizza's",
    care: "shampoo conditioner soap toothpaste toothbrush deodorant razor razors tissues plasters sunscreen lotion zeep tandpasta tandenborstel deo scheermesjes",
    home: "detergent dishwasher tablets washing liquid sponge sponges bin bags trash toilet paper kitchen roll foil cling batteries bulbs afwasmiddel wasmiddel vaatwastabletten sponsjes vuilniszakken wc-papier toiletpapier keukenrol folie batterijen",
    baby: "nappies diapers wipes formula babyfood luiers billendoekjes",
    pets: "cat dog food litter kattenvoer hondenvoer kattenbak",
  };
  const KEYW = {};
  Object.entries(WORDS).forEach(([a, w]) => w.split(" ").forEach((x) => { if (!KEYW[x]) KEYW[x] = a; }));
  let state = TV.load(KEY, null);
  if (!state || !Array.isArray(state.lists) || !state.lists.length) state = { lists: [{ id: uid(), name: "Groceries", items: [] }], cur: null, learned: {}, counts: {}, order: Object.keys(AISLES) };
  if (!state.lists.find((l) => l.id === state.cur)) state.cur = state.lists[0].id;
  state.order = (state.order || []).filter((k) => AISLES[k]);
  Object.keys(AISLES).forEach((k) => { if (!state.order.includes(k)) state.order.push(k); });
  state.learned = state.learned || {}; state.counts = state.counts || {};
  const save = () => TV.save(KEY, state);
  const L = () => state.lists.find((l) => l.id === state.cur);
  const norm = (s) => s.toLowerCase().trim().replace(/\s+/g, " ");

  function guess(name) {
    const n = norm(name);
    if (state.learned[n]) return state.learned[n];
    const PHRASES = { "peanut butter": "breakfast", "toilet paper": "home", "kitchen roll": "home", "ice cream": "frozen", "sweet potato": "veg", "sweet potatoes": "veg", "soy sauce": "world", "olive oil": "pantry", "orange juice": "drinks", "apple juice": "drinks", "cat food": "pets", "dog food": "pets", "chocolate milk": "dairy", "cream cheese": "dairy", "sour cream": "dairy", "frozen pizza": "frozen", "fish fingers": "frozen", "coconut milk": "world", "spring onion": "veg", "spring onions": "veg", "bin bags": "home", "washing up liquid": "home" };
    for (const [ph, a] of Object.entries(PHRASES)) if (n.includes(ph)) return a;
    const words = n.split(/[\s,/-]+/);
    for (let i = words.length - 1; i >= 0; i--) { const w = words[i]; if (KEYW[w]) return KEYW[w]; if (w.endsWith("s") && KEYW[w.slice(0, -1)]) return KEYW[w.slice(0, -1)]; if (w.endsWith("en") && KEYW[w.slice(0, -2)]) return KEYW[w.slice(0, -2)]; }
    for (const [k, a] of Object.entries(KEYW)) if (k.length > 4 && n.includes(k)) return a;
    return "other";
  }
  // "2 milk", "milk x2", "2x milk", "500g mince", "1.5 kg potatoes"
  function parse(raw) {
    let s = raw.trim().replace(/^[-*•]\s*/, "").replace(/^\[[ x]\]\s*/i, "");
    let qty = "";
    let m = s.match(/^(\d+(?:[.,]\d+)?\s*(?:x|×|kg|g|gr|l|ml|cl|pcs|st|stuks?|pack|packs|zakken?|bags?|bottles?|flessen?|cans?|blikken?)?)\s+(.+)$/i);
    if (m) { qty = m[1].replace(/\s+/g, ""); s = m[2]; }
    else if ((m = s.match(/^(.+?)\s*(?:x|×)\s*(\d+)$/i))) { s = m[1]; qty = m[2] + "x"; }
    qty = qty.replace(/^(\d+(?:[.,]\d+)?)x?$/i, (a, n) => (n === "1" ? "" : n + "×"));
    return { name: s.trim().slice(0, 60), qty };
  }
  function add(raw) {
    const lines = raw.split(/\n|;/).map((x) => x.trim()).filter(Boolean);
    lines.forEach((line0) => {
      // optional price at the end: "milk €1.29", "bread 2,50", "cheese $4"
      let price = null, line = line0;
      const pm = line0.match(/\s+(?:@\s*)?([€$£])\s?(\d+(?:[.,]\d{1,2})?)\s*$|\s+(?:@\s*)?(\d+[.,]\d{2})\s*([€$£])?\s*$/);
      if (pm) { price = parseFloat((pm[2] || pm[3]).replace(",", ".")); const sym = pm[1] || pm[4]; if (sym) state.cur$ = sym; line = line0.slice(0, pm.index).trim(); }
      const { name, qty } = parse(line);
      if (!name) return;
      const ex = L().items.find((i) => norm(i.name) === norm(name) && !i.done);
      if (ex) { if (qty) ex.qty = qty; if (price != null) ex.price = price; return; }
      L().items.push({ id: uid(), name: name[0].toUpperCase() + name.slice(1), qty, aisle: guess(name), done: false, t: Date.now(), ...(price != null ? { price } : {}) });
      state.counts[norm(name)] = (state.counts[norm(name)] || 0) + 1;
    });
    save(); render();
  }
  let render = function () {
    $("lists").innerHTML = state.lists.map((l) => `<button type="button" class="tv-chip" data-list="${l.id}" aria-pressed="${l.id === state.cur}"><span translate="no">${esc(l.name)}</span> <b style="opacity:.6">${l.items.filter((i) => !i.done).length}</b></button>`).join("") + `<button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" id="newList">＋ List</button>${state.lists.length > 1 ? `<button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" id="renList">Rename</button><button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" id="delList">Delete list</button>` : `<button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" id="renList">Rename</button>`}`;
    const items = L().items;
    const open = items.filter((i) => !i.done), done = items.filter((i) => i.done);
    const row = (i) => `<li class="it ${i.done ? "done" : ""}" data-id="${i.id}"><button type="button" class="box" data-act="tick" aria-label="${i.done ? "Untick" : "Tick"} ${esc(i.name)}${i.price != null ? ` <span class="qty" style="opacity:.75">${state.cur$ || "€"}${i.price.toFixed(2)}</span>` : ""}">✓</button><span class="name" data-act="tick" translate="no">${i.qty ? `<span class="qty">${esc(i.qty)}</span>` : ""}${esc(i.name)}</span>${i.done ? "" : `<select class="tv-select" data-act="aisle" aria-label="Aisle">${state.order.map((k) => `<option value="${k}" ${k === i.aisle ? "selected" : ""}>${AISLES[k]}</option>`).join("")}</select>`}<button class="tv-icon-btn tv-icon-btn--danger" type="button" data-act="del" aria-label="Remove">✕</button></li>`;
    let html = state.order.map((k) => { const its = open.filter((i) => i.aisle === k); return its.length ? `<div class="aisle"><h3>${AISLES[k]} <span>${its.length}</span></h3><ul class="items">${its.map(row).join("")}</ul></div>` : ""; }).join("");
    if (done.length) html += `<div class="aisle cart"><h3>🛒 In the cart <span>${done.length}</span></h3><ul class="items">${done.map(row).join("")}</ul></div>`;
    const money = (v) => `${state.cur$ || "€"}${v.toFixed(2)}`;
    const priced = items.filter((i) => i.price != null);
    if (priced.length) { const all = priced.reduce((a, i) => a + i.price, 0), left = priced.filter((i) => !i.done).reduce((a, i) => a + i.price, 0); html = `<div class="tv-small" style="display:flex;gap:14px;flex-wrap:wrap;margin:0 0 10px"><span>💶 Estimated total <b>${money(all)}</b></span><span>Still to buy <b>${money(left)}</b></span>${priced.length < items.length ? `<span>${items.length - priced.length} item${items.length - priced.length === 1 ? "" : "s"} without a price</span>` : ""}</div>` + html; }
    $("aisles").innerHTML = html;
    $("empty").hidden = items.length > 0;
    const have = new Set(open.map((i) => norm(i.name)));
    const usual = Object.entries(state.counts).filter(([n, c]) => c >= 2 && !have.has(n)).sort((a, b) => b[1] - a[1]).slice(0, 12);
    $("usual").innerHTML = usual.length ? `<span class="tv-small" style="align-self:center">Usual:</span>` + usual.map(([n]) => `<button type="button" class="tv-chip" data-usual="${esc(n)}" translate="no">＋ ${esc(n)}</button>`).join("") : "";
    $("order").innerHTML = state.order.map((k, idx) => `<li data-k="${k}"><span>${AISLES[k]}</span><button class="tv-icon-btn" type="button" data-mv="-1" ${idx === 0 ? "disabled" : ""} aria-label="Up">↑</button><button class="tv-icon-btn" type="button" data-mv="1" ${idx === state.order.length - 1 ? "disabled" : ""} aria-label="Down">↓</button></li>`).join("");
  }
  $("addForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("addIn").value; if (!v.trim()) return; add(v); $("addIn").value = ""; $("addIn").focus(); });
  $("addIn").addEventListener("paste", (e) => { const t = (e.clipboardData || window.clipboardData).getData("text"); if (t.includes("\n")) { e.preventDefault(); add(t); TV.toast("Added your list"); } });
  $("usual").addEventListener("click", (e) => { const b = e.target.closest("[data-usual]"); if (b) add(b.dataset.usual); });
  $("aisles").addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || el.tagName === "SELECT") return;
    const it = L().items.find((i) => i.id === el.closest("[data-id]").dataset.id);
    if (el.dataset.act === "tick") { it.done = !it.done; if (navigator.vibrate) navigator.vibrate(15); if (it.done && L().items.length > 1 && L().items.every((i) => i.done)) TV.log("tropshop", "Finished a list", L().name); }
    if (el.dataset.act === "del") L().items = L().items.filter((i) => i !== it);
    save(); render();
  });
  $("aisles").addEventListener("change", (e) => {
    if (e.target.dataset.act !== "aisle") return;
    const it = L().items.find((i) => i.id === e.target.closest("[data-id]").dataset.id);
    it.aisle = e.target.value;
    state.learned[norm(it.name)] = it.aisle; // remember for next time
    save(); render();
  });
  $("lists").addEventListener("click", (e) => {
    const b = e.target.closest("[data-list]");
    if (b) { state.cur = b.dataset.list; save(); render(); return; }
    if (e.target.closest("#newList")) { const n = (prompt("Name of the new list:", "Weekend") || "").trim(); if (n) { const l = { id: uid(), name: n.slice(0, 30), items: [] }; state.lists.push(l); state.cur = l.id; save(); render(); } }
    if (e.target.closest("#renList")) { const n = (prompt("New name:", L().name) || "").trim(); if (n) { L().name = n.slice(0, 30); save(); render(); } }
    if (e.target.closest("#delList")) { if (confirm(`Delete the list “${L().name}”?`)) { state.lists = state.lists.filter((l) => l !== L()); state.cur = state.lists[0].id; save(); render(); } }
  });
  $("order").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mv]");
    if (!b) return;
    const k = b.closest("[data-k]").dataset.k, i = state.order.indexOf(k), j = i + +b.dataset.mv;
    [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
    save(); render();
  });
  $("share").addEventListener("click", async () => {
    const open = L().items.filter((i) => !i.done);
    if (!open.length) return TV.toast("Nothing to share");
    const txt = `${L().name}\n` + state.order.map((k) => { const its = open.filter((i) => i.aisle === k); return its.length ? `\n${AISLES[k]}\n` + its.map((i) => `☐ ${i.qty ? i.qty + " " : ""}${i.name}`).join("\n") : ""; }).join("");
    try { await navigator.clipboard.writeText(txt.trim()); TV.toast("Copied. Paste it in WhatsApp or anywhere"); } catch (err) { TV.toast("Couldn't copy here"); }
  });
  $("clearDone").addEventListener("click", () => { L().items = L().items.filter((i) => !i.done); save(); render(); });
  $("clearAll").addEventListener("click", () => { if (L().items.length && confirm("Remove everything from this list?")) { L().items = []; save(); render(); } });
  /* progress, shopping mode, share link */
  function progress() {
    const items = L().items, done = items.filter((i) => i.done).length;
    $("prog").style.setProperty("--p", items.length ? (done / items.length) * 100 + "%" : "0%");
    $("progTxt").textContent = items.length ? `${done} of ${items.length} in the basket` : "";
  }
  let wake = null;
  async function shopMode(on) {
    document.body.classList.toggle("shopmode", on);
    $("modeBtn").textContent = on ? "✕ Done shopping" : "🛒 Shopping mode";
    try { if (on && "wakeLock" in navigator) wake = await navigator.wakeLock.request("screen"); else if (wake) { await wake.release(); wake = null; } } catch (e) {}
    if (on) window.scrollTo({ top: 0 });
  }
  $("dinners").addEventListener("click", () => {
    const items = L().items.map((i) => i.name);
    if (!items.length) return TV.toast("Add a few things first");
    TV.askClaude(`This is my shopping list: ${items.join(", ")}.\nSuggest 3 easy dinners that use it. For each: the name, the extra things I'd still need to buy (one item per line), and the time to cook. Keep it short.`);
  });
  $("modeBtn").addEventListener("click", () => shopMode(!document.body.classList.contains("shopmode")));
  document.addEventListener("visibilitychange", async () => { if (!document.hidden && document.body.classList.contains("shopmode") && "wakeLock" in navigator) { try { wake = await navigator.wakeLock.request("screen"); } catch (e) {} } });
  const b64 = (str) => btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64 = (str) => decodeURIComponent(escape(atob(str.replace(/-/g, "+").replace(/_/g, "/"))));
  $("link").addEventListener("click", async () => {
    const open = L().items.filter((i) => !i.done);
    if (!open.length) return TV.toast("Nothing on the list to share");
    const payload = b64(JSON.stringify({ n: L().name, i: open.map((i) => (i.qty ? i.qty + " " : "") + i.name) }));
    const url = location.href.split("#")[0] + "#list=" + payload;
    try { if (navigator.share) { await navigator.share({ title: L().name, text: `${L().name} (${open.length} items)`, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    navigator.clipboard?.writeText(url).then(() => TV.toast("Link copied: whoever opens it gets this list"), () => prompt("Copy this link", url));
  });
  function readShared() {
    const m = location.hash.match(/#list=([A-Za-z0-9_-]+)/); if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    try {
      const d = JSON.parse(unb64(m[1])); if (!Array.isArray(d.i)) throw 0;
      if (!confirm(`Someone shared “${d.n || "a list"}” with ${d.i.length} items. Add it as a new list?`)) return;
      const l = { id: uid(), name: (String(d.n || "List").slice(0, 30) + " (shared)"), items: [] };
      state.lists.push(l); state.cur = l.id; add(d.i.map(String).join("\n")); TV.toast("Shared list added");
    } catch (e) { TV.toast("That share link is broken"); }
  }
  const _render = render;
  render = function () { _render(); progress(); };
  window.TropShop = { parse, guess };
  render(); readShared();
  // things sent from other tools (TropGym, TropChef, TropNotes…) arrive through the TropVerse inbox
  TV.receive("tropshop", (m) => {
    const lines = m.items && m.items.length ? m.items : String(m.text || m.url || "").split("\n").map((l) => l.replace(/^\s*[-*+]\s*(\[[ x]\]\s*)?|^\s*\d+[.)]\s*/i, "").trim()).filter((l) => l && !/^#/.test(l));
    if (!lines.length) return false;
    add(lines.map(String).join("\n"));
  });
  try { // older direct inbox, kept for links made before the shared inbox existed
    const inbox = JSON.parse(localStorage.getItem("tropshop.inbox") || "[]");
    if (Array.isArray(inbox) && inbox.length) { localStorage.removeItem("tropshop.inbox"); add(inbox.map(String).join("\n")); }
  } catch (e) {}
  $("sendBtn").addEventListener("click", (e) => TV.sendMenu(e.currentTarget, () => { const open = L().items.filter((i) => !i.done); return { kind: "items", title: L().name, items: open.map((i) => (i.qty ? i.qty + " " : "") + i.name) }; }, ["items"]));
})();
