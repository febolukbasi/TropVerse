/* TropVerse connect: turns "2 eggs and toast", "€12 lunch" or an answer from the TropVerse chat into
   something in the right tool. Used by the hub, the Ctrl K panel on every tool, and add.html.

   An action is a small object: {a: "food" | "eat" | "water" | "weight" | "workout" | "spend" | "save" | "split" |
   "wish" | "note" | "shop" | "cards" | "recipe" | "pack" | "packtrip" | "budgettrip" | "zones" | "qr" | "open", …}. Every action goes through clean() first.
   deliver() puts it in the shared inbox and loads the tool in a hidden frame, so the tool itself saves it. */
(function () {
  "use strict";
  var TV = window.TropVerse, esc = TV.esc;
  var CHAT_URL = "https://claude.ai/artifact/Gr27scLB84z8Kt22rApSuo";
  var KEYS = { tropgym: "tropgym.v1", tropbudget: "tropbudget.v1", tropnotes: "tropnotes.v1", tropshop: "tropshop.v1", tropcards: "tropcards.v1", tropchef: "tropchef.v1", tropsave: "tropsave.v1", tropsplit: "tropsplit.v1", troppack: "troppack.v1", tropzone: "tropzone.v1", trally: "trally.v1" };
  var CATS = { groceries: "Groceries", housing: "Rent & housing", bills: "Bills & utilities", transport: "Transport", food: "Eating out", fun: "Going out & fun", shopping: "Shopping", subs: "Subscriptions", health: "Health & care", study: "Study", gifts: "Gifts", other: "Other", salary: "Salary", side: "Side income", giftin: "Gift", refund: "Refund", otherin: "Other income" };
  var INCOME = ["salary", "side", "giftin", "refund", "otherin"];
  var MEALS = ["breakfast", "lunch", "snack", "dinner"];

  /* ---- small helpers ---- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayKey(shift) { var d = new Date(); d.setDate(d.getDate() + (shift || 0)); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function str(v, n) { return typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, n) : ""; }
  function num(v, max) { var x = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(",", ".")); return isFinite(x) && x > 0 ? Math.min(x, max) : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function list(v, n) { return Array.isArray(v) ? v.slice(0, n) : []; }
  function date(v) {
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return dayKey();
    var d = new Date(v + "T12:00:00");
    return isNaN(d) || Math.abs(d - Date.now()) > 400 * 864e5 ? dayKey() : v;
  }
  function day(v) { return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ""; }
  function words(v) { return list(v, 12).map(function (w) { return str(w, 20); }).filter(function (w) { return /^[a-z]+$/.test(w); }); }
  function past(v) { var d = date(v); return d > dayKey() ? dayKey() : d; }
  function when(d) { return d === dayKey() ? "" : d === dayKey(-1) ? "yesterday" : new Date(d + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" }); }
  function cur(v) { v = str(v, 3).toUpperCase(); return /^[A-Z]{3}$/.test(v) ? v : ""; }
  function cash(n, c) { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: c || budgetCurrency() }).format(n); } catch (e) { return n + " " + c; } }
  function budgetCurrency() { var b = TV.load("tropbudget.v1", null); return (b && cur(b.currency)) || "EUR"; }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  /* ---- check an action; anything odd is dropped ---- */
  function clean(x) {
    if (!x || typeof x !== "object") return null;
    var o, items;
    switch (x.a) {
      case "food":
        items = list(x.items, 40).map(function (i) { return i && { name: str(i.name, 60), amt: str(i.amt, 40), kcal: Math.round(num(i.kcal, 9999)), p: r1(num(i.p, 999)), c: r1(num(i.c, 999)), f: r1(num(i.f, 999)) }; }).filter(function (i) { return i && i.name; });
        return items.length ? { a: "food", date: past(x.date), meal: MEALS.indexOf(x.meal) >= 0 ? x.meal : "", items: items } : null;
      case "eat": o = str(x.text, 300); return o ? { a: "eat", date: past(x.date), meal: MEALS.indexOf(x.meal) >= 0 ? x.meal : "", text: o } : null;
      case "water": o = Math.round(num(x.n, 10)); return o ? { a: "water", date: past(x.date), n: o } : null;
      case "weight": o = num(x.kg, 500); return o >= 30 && o <= 300 ? { a: "weight", date: past(x.date), kg: r1(o) } : null;
      case "workout":
        items = list(x.items, 20).map(function (i) { return i && { ex: str(i.ex, 60), sets: list(i.sets, 20).map(function (s) { return s && { r: Math.round(num(s.r, 999)), w: r2(num(s.w, 1000)) }; }).filter(function (s) { return s && s.r; }) }; }).filter(function (i) { return i && i.ex && i.sets.length; });
        return items.length ? { a: "workout", date: past(x.date), items: items } : null;
      case "spend":
        o = r2(num(x.amount, 1e7)); if (!o) return null;
        var kind = x.kind === "in" ? "in" : "out", cat = CATS[x.cat] && (INCOME.indexOf(x.cat) >= 0) === (kind === "in") ? x.cat : kind === "in" ? "otherin" : "other";
        return { a: "spend", amount: o, currency: cur(x.currency), kind: kind, cat: cat, note: str(x.note, 60), date: date(x.date) };
      case "save": o = r2(num(x.amount, 1e7)); return o ? { a: "save", amount: o, currency: cur(x.currency), goal: str(x.goal, 60), out: x.out === true } : null;
      case "split": o = r2(num(x.amount, 1e7)); return o ? { a: "split", amount: o, currency: cur(x.currency), title: str(x.title, 80) || "Expense", paidBy: str(x.paidBy, 40), people: list(x.people, 20).map(function (p) { return str(p, 40); }).filter(Boolean), group: str(x.group, 60), date: date(x.date) } : null;
      case "wish": o = str(x.name, 120); return o ? { a: "wish", name: o, price: r2(num(x.price, 1e7)), qty: Math.max(1, Math.round(num(x.qty, 999))), link: /^https?:\/\/\S+$/i.test(str(x.link, 500)) ? str(x.link, 500) : "", notes: str(x.notes, 300) } : null;
      case "note": o = str(x.text, 20000); return o || str(x.title, 1) ? { a: "note", title: str(x.title, 100) || o.split("\n")[0].slice(0, 60), text: o } : null;
      case "shop": items = list(x.items, 100).map(function (i) { return str(i, 80).replace(/\s+/g, " "); }).filter(Boolean); return items.length ? { a: "shop", items: items } : null;
      case "cards": items = list(x.cards, 300).map(function (c) { return c && { f: str(c.f, 300), r: str(c.r, 200), b: str(c.b, 600) }; }).filter(function (c) { return c && c.f && c.b; }); if (!items.length) return null;
        o = { a: "cards", title: str(x.title, 60) || "New cards", cards: items };
        if (/^[a-z]{2,3}(-[A-Z]{2})?$/.test(x.lang)) o.lang = x.lang;
        if (/^[\w-]{1,40}$/.test(x.lib)) o.lib = x.lib;
        if (["fb", "bf", "mix"].indexOf(x.dir) >= 0) o.dir = x.dir;
        if (str(x.icon, 8)) o.icon = str(x.icon, 8);
        if (num(x.perDay, 100)) o.perDay = Math.round(num(x.perDay, 100));
        return o;
      case "recipe": o = str(x.text, 6000); return o ? { a: "recipe", name: str(x.name, 80) || "Recipe", servings: Math.round(num(x.servings, 100)) || 4, text: o } : null;
      case "pack": items = list(x.items, 80).map(function (i) { return str(i, 80); }).filter(Boolean); return items.length ? { a: "pack", items: items } : null;
      // a whole trip from TravelTropia's trip mode
      case "packtrip":
        o = str(x.trip, 40); if (!o) return null;
        var swap = {}; Object.keys(x.swap || {}).slice(0, 10).forEach(function (k) { swap[k.slice(0, 80)] = str(x.swap[k], 80); });
        return { a: "packtrip", trip: o, name: str(x.name, 50) || "My trip", nights: Math.max(1, Math.round(num(x.nights, 60))), weather: words(x.weather), acts: words(x.acts), abroad: x.abroad === true, flying: x.flying === true, carry: x.carry === true, laundry: x.laundry === true, swap: swap, extra: list(x.extra, 30).map(function (i) { return str(i, 80); }).filter(Boolean) };
      case "budgettrip":
        o = str(x.trip, 40); if (!o || !cur(x.currency)) return null;
        var plan = {}; Object.keys(x.plan || {}).forEach(function (k) { if (CATS[k] && INCOME.indexOf(k) < 0 && num(x.plan[k], 1e7)) plan[k] = r2(num(x.plan[k], 1e7)); });
        return Object.keys(plan).length ? { a: "budgettrip", trip: o, name: str(x.name, 60) || "My trip", start: day(x.start), end: day(x.end), currency: cur(x.currency), plan: plan, limit: r2(num(x.limit, 1e7)) } : null;
      case "zones": items = list(x.zones, 9).map(function (z) { return str(z, 50); }).filter(function (z) { return /^[A-Za-z_]+(\/[A-Za-z_+-]+){1,2}$/.test(z); }); return items.length ? { a: "zones", home: str(x.home, 50), zones: items } : null;
      case "qr": o = str(x.text, 1500); return o ? { a: "qr", text: o } : null;
      case "open": o = TV.find(str(x.site, 20)); return o && o.id !== "trophub" ? { a: "open", site: o.id, why: str(x.why, 120) } : null;
    }
    return null;
  }

  /* ---- where it goes and how to say it ---- */
  function target(x) { return { food: "tropgym", eat: "tropgym", water: "tropgym", weight: "tropgym", workout: "tropgym", spend: "tropbudget", save: "tropsave", split: "tropsplit", wish: "trally", note: "tropnotes", shop: "tropshop", cards: "tropcards", recipe: "tropchef", pack: "troppack", packtrip: "troppack", budgettrip: "tropbudget", zones: "tropzone", qr: "tropqr", open: x.site }[x.a]; }
  function describe(x) {
    var d = x.date ? when(x.date) : "", tail = d ? " · " + d : "";
    switch (x.a) {
      case "food": var k = x.items.reduce(function (a, i) { return a + i.kcal; }, 0); return ["Log food", x.items.map(function (i) { return i.name; }).join(", ") + " · " + k + " kcal" + tail];
      case "eat": return ["Log food", x.text + (x.meal ? " · " + x.meal : "") + tail];
      case "water": return ["Log water", plural(x.n, "glass").replace("glasss", "glasses") + tail];
      case "weight": return ["Log weight", x.kg + " kg" + tail];
      case "workout": return ["Log sets", x.items.map(function (i) { return i.ex + " " + i.sets.length + "×" + i.sets[0].r + (i.sets[0].w ? " @ " + i.sets[0].w : ""); }).join(", ") + tail];
      case "spend": return [x.kind === "in" ? "Add income" : "Add expense", cash(x.amount, x.currency) + (x.note ? " " + x.note : "") + " · " + CATS[x.cat] + tail];
      case "save": return [x.out ? "Take from savings" : "Add to savings", cash(x.amount, x.currency) + (x.goal ? " · " + x.goal : "")];
      case "split": return ["Split a cost", x.title + " · " + cash(x.amount, x.currency) + (x.people.length ? " with " + x.people.join(", ") : "")];
      case "wish": return ["Add to price list", x.name + (x.price ? " · " + cash(x.price) : "")];
      case "note": return ["Save a note", x.title];
      case "shop": return ["Add to shopping list", x.items.slice(0, 6).join(", ") + (x.items.length > 6 ? " +" + (x.items.length - 6) : "")];
      case "cards": return ["Make flashcards", x.title + " · " + plural(x.cards.length, "card")];
      case "recipe": return ["Save a recipe", x.name];
      case "pack": return ["Add to packing list", x.items.slice(0, 6).join(", ") + (x.items.length > 6 ? " +" + (x.items.length - 6) : "")];
      case "packtrip": return ["Make a packing list", x.name + " · " + plural(x.nights, "night")];
      case "budgettrip": return ["Make a trip budget", x.name + " · " + cash(x.limit || Object.keys(x.plan).reduce(function (a, k) { return a + x.plan[k]; }, 0), x.currency)];
      case "zones": return ["Add clocks", x.zones.map(function (z) { return z.split("/").pop().replace(/_/g, " "); }).join(", ")];
      case "qr": return ["Make a QR code", x.text.slice(0, 60)];
      case "open": return ["Open " + TV.find(x.site).name, x.why || TV.find(x.site).desc];
    }
  }
  function message(x) {
    if (x.a === "note") return { kind: "text", title: x.title, text: x.text };
    if (x.a === "shop") return { kind: "items", title: "Shopping", items: x.items };
    if (x.a === "qr") return { kind: "text", title: "QR code", text: x.text };
    return { kind: x.a, title: describe(x)[1].slice(0, 80), data: x };
  }

  /* ---- deliver: one hidden frame per tool, one after the other ---- */
  function viaFrame(site, ids) {
    return new Promise(function (done) {
      var f = document.createElement("iframe"), timer;
      function finish(r) { clearTimeout(timer); window.removeEventListener("message", got); setTimeout(function () { f.remove(); }, 300); done(r); }
      function got(e) {
        if (e.origin !== location.origin || e.source !== f.contentWindow || !e.data || e.data.tropverse !== "received" || e.data.to !== site) return;
        finish(e.data.results || []);
      }
      window.addEventListener("message", got);
      f.setAttribute("aria-hidden", "true"); f.tabIndex = -1; f.inert = true; f.title = "Saving";
      f.style.cssText = "position:fixed;left:-3000px;top:0;width:1100px;height:800px;border:0;visibility:hidden;pointer-events:none";
      timer = setTimeout(function () { finish(null); }, 15000);
      f.src = TV.url(site);
      document.body.appendChild(f);
    });
  }
  function deliver(actions) {
    actions = actions.map(clean).filter(Boolean).slice(0, 20);
    var sites = [], before = {}, after = {}, sent = {}, res = [];
    actions.forEach(function (x, i) {
      var t = target(x); res[i] = { action: x, site: t, ok: true, info: "" };
      if (!KEYS[t]) return;
      if (sites.indexOf(t) < 0) { sites.push(t); before[t] = localStorage.getItem(KEYS[t]); }
      var id = TV.send(t, message(x), { stay: true });
      if (id) sent[id] = i; else { res[i].ok = false; res[i].info = "This browser's storage is full."; }
    });
    return sites.reduce(function (p, t) {
      return p.then(function () { return viaFrame(t); }).then(function (r) {
        if (!r) res.forEach(function (y) { if (y.site === t && y.ok) y.info = "Waiting: it's added when you open " + TV.find(t).name + "."; });
        else r.forEach(function (one) { var y = res[sent[one.id]]; if (y) { y.ok = one.ok; y.info = one.info || (one.ok ? "" : "That didn't work."); } });
        after[t] = localStorage.getItem(KEYS[t]);
      });
    }, Promise.resolve()).then(function () {
      return {
        results: res,
        undo: function () {
          var n = 0, box = TV.load("tropverse.inbox", []), left = Array.isArray(box) ? box.filter(function (m) { return !m || sent[m.id] === undefined; }) : [];
          if (left.length !== box.length) { TV.save("tropverse.inbox", left); n++; } // not picked up yet
          sites.forEach(function (t) {
            if (localStorage.getItem(KEYS[t]) !== after[t] || before[t] === after[t]) return;
            if (before[t] === null) localStorage.removeItem(KEYS[t]); else localStorage.setItem(KEYS[t], before[t]);
            TV.markChanged(t); n++;
          });
          return n;
        }
      };
    });
  }

  /* ---- answers from the chat: "TROP1." + base64url(JSON), pasted or in the address of add.html ---- */
  function decode(text) {
    var m = String(text || "").match(/TROP1\.([A-Za-z0-9_-]{8,200000})/);
    if (!m) return null;
    try {
      var bin = atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var j = JSON.parse(new TextDecoder().decode(bytes));
      var acts = list(j.actions, 20).map(clean).filter(Boolean);
      return acts.length ? { id: str(j.id, 40), actions: acts } : null;
    } catch (e) { return null; }
  }
  function seen(id, add) {
    if (!id) return false;
    var s = TV.load("tropverse.chatseen", []); if (!Array.isArray(s)) s = [];
    var was = s.indexOf(id) >= 0;
    if (add && !was) TV.save("tropverse.chatseen", s.concat(id).slice(-200));
    if (add === false) TV.save("tropverse.chatseen", s.filter(function (x) { return x !== id; }));
    return was;
  }

  /* =====================================================================
     READING PLAIN TEXT, on the device, without Claude
     ===================================================================== */
  var NUM = "\\d{1,3}(?:[.,]\\d{3})+(?:[.,]\\d{1,2})?(?!\\d)|\\d+(?:[.,]\\d{1,2})?";
  var SIGN = { "€": "EUR", "$": "USD", "£": "GBP", "₺": "TRY", euro: "EUR", euros: "EUR", eur: "EUR", dollar: "USD", dollars: "USD", usd: "USD", pound: "GBP", pounds: "GBP", gbp: "GBP", lira: "TRY", "try": "TRY" };
  var MONEY = new RegExp("([€$£₺])\\s*(" + NUM + ")|(" + NUM + ")\\s*(€|\\$|£|₺|(?:euros?|eur|dollars?|usd|gbp|lira)\\b)", "i");
  function toNum(s) {
    s = String(s);
    var m = s.match(/^(.*?)[.,](\d{1,2})$/);
    return m ? parseFloat(m[1].replace(/[.,]/g, "") + "." + m[2]) : parseFloat(s.replace(/[.,]/g, ""));
  }
  var CAT_WORDS = [
    ["subs", "netflix|spotify|disney\\+?|youtube premium|icloud|subscription|abonnement|prime|gym membership|hbo"],
    ["groceries", "groceries|grocery|supermarket|albert heijn|ah|jumbo|lidl|aldi|plus|dirk|boodschappen|market"],
    ["food", "lunch|dinner|breakfast|brunch|coffee|koffie|tea|pizza|burger|restaurant|take ?away|takeout|uber eats|thuisbezorgd|deliveroo|snacks?|kebab|kapsalon|sushi|mcdonald'?s?|kfc|starbucks|sandwich|ice cream|food|fries|friet"],
    ["fun", "beers?|drinks|bar|pub|club|party|festival|cinema|movies?|film|concert|games?|steam|bowling|museum|tickets?"],
    ["transport", "train|bus|tram|metro|ns|ov|uber|bolt|taxi|fuel|petrol|gas|benzine|parking|flights?|bike|car"],
    ["housing", "rent|huur|mortgage|furniture|ikea"],
    ["bills", "electricity|energy|internet|wifi|phone bill|phone|insurance|verzekering|water bill|bills?|tax"],
    ["health", "pharmacy|doctor|dentist|hair ?cut|barber|kapper|medicine|etos|kruidvat|gym|shampoo|physio"],
    ["study", "books?|course|tuition|school|university|exam|stationery"],
    ["gifts", "gifts?|present|cadeau|donation"],
    ["shopping", "clothes|shoes|sneakers|shirt|t-?shirt|jeans|jacket|amazon|bol(?:\\.com)?|zara|h&m|headphones|laptop|phone case|hema|action"]
  ].map(function (c) { return [c[0], new RegExp("(?:^|[^a-z])(?:" + c[1] + ")(?![a-z])", "i")]; });
  function guessCat(t) { for (var i = 0; i < CAT_WORDS.length; i++) if (CAT_WORDS[i][1].test(t)) return CAT_WORDS[i][0]; return "other"; }
  var FOODS = "eggs?|egg whites?|chicken|turkey|beef|steak|mince|ham|bacon|pork|salmon|tuna|cod|fish|prawns?|shrimps?|skyr|quark|yog(?:h)?urt|cheese|feta|mozzarella|halloumi|milk|whey|protein (?:shake|bar|powder)|shakes?|tofu|tempeh|lentils?|chickpeas?|beans|hummus|oats|oatmeal|porridge|rice|pasta|spaghetti|noodles|quinoa|couscous|potato(?:es)?|sweet potato(?:es)?|bread|toast|sandwich(?:es)?|bagels?|wraps?|bananas?|apples?|oranges?|berries|strawberries|blueberries|dates|honey|broccoli|spinach|salad|avocados?|peanut butter|butter|almonds?|nuts|chocolate|fries|pizza|burgers?|croissants?|crisps|chips|ice cream|cereal|cola|coke|beers?|wine|latte|cappuccino|orange juice|juice|olive oil";
  var QTY = "\\d+(?:[.,]\\d+)?|an?|one|two|three|four|five|six|half(?: an?)?";
  var FOODISH = new RegExp("^(?:(?:" + QTY + ")\\s*(?:x\\s*)?)?(?:g|gr|grams?|kg|ml|l|slices?|scoops?|glass(?:es)?|cups?|bowls?|plates?|tbsp|tsp|cans?|bars?|pieces?|handful)?\\s*(?:of\\s+)?(?:[a-z-]+\\s+){0,2}(?:" + FOODS + ")\\b", "i");
  function parts(t) { return t.split(/\s*(?:\n|;|,(?!\d)|\+|&|\s(?:and|en|plus|with)\s)\s*/i).map(function (x) { return x.trim(); }).filter(Boolean); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  function money(t, d) {
    var m = t.match(MONEY), verb = /^(?:i\s+)?(?:just\s+)?(spent|paid|earned|saved|save|put aside|set aside|split|salary|got paid)\b/i, amount, c = "", rest;
    if (m) { amount = toNum(m[2] || m[3]); c = SIGN[(m[1] || m[4]).toLowerCase()]; rest = t.replace(m[0], " "); }
    else if (verb.test(t) && (m = t.match(new RegExp("(?:^|\\s)(" + NUM + ")(?=\\s|$)")))) { amount = toNum(m[1]); rest = t.replace(m[0], " "); }
    else if ((m = t.match(new RegExp("\\bpaid\\s+(" + NUM + ")(?=\\s|$)", "i")))) { amount = toNum(m[1]); rest = t.replace(m[0], "paid "); }
    else if ((m = t.match(/^((?:\d{1,3}(?:\.\d{3})+,|\d{1,3}(?:,\d{3})+\.|\d+[.,])\d{2})\s+([a-z].*)$/i)) || (m = t.match(/^([a-z][a-z' ]*)\s+((?:\d{1,3}(?:\.\d{3})+,|\d{1,3}(?:,\d{3})+\.|\d+[.,])\d{2})$/i))) { var first = /^\d/.test(m[1]); amount = toNum(first ? m[1] : m[2]); rest = first ? m[2] : m[1]; }
    else return null;
    if (!(amount > 0) || /\?$|\b(convert|how much|how many|exchange rate)\b|^\s*(?:in|to|=)\s+[a-z]+\s*$/i.test(t) || /^\s*(?:in|to|=)\s+[a-z]+\s*$/i.test(rest)) return null;
    rest = rest.replace(/\s+/g, " ").trim();
    var tidy = function (s) { return cap(s.replace(/^(?:i\s+)?(?:just\s+)?(?:have\s+)?(?:spent|paid|bought|buy|got|earned|received|get|income|for|on|at|from|a|an|the|my|in|:|-|=|\s)+(?=\s|$)/i, "").replace(/\s+(?:for|on|at|from)$/i, "").replace(/^[\s:,-]+|[\s:,-]+$/g, "").trim()); };
    if (/^(?:i\s+)?(?:just\s+)?(?:saved?|put aside|set aside|deposit(?:ed)?)\b/i.test(t) || /\b(?:to|towards|into|in) (?:my )?savings\b/i.test(t)) {
      var g = rest.match(/\b(?:for|to|towards|into|in)\s+(?:my\s+|the\s+)?(.+)$/i);
      return { a: "save", amount: amount, currency: c, goal: g ? g[1].replace(/^savings?$/i, "") : "" };
    }
    if (/\bsplit\b/i.test(t)) {
      var w = rest.match(/\bwith\s+(.+)$/i), title = rest.replace(/\bwith\s+.+$/i, "").replace(/\bsplit\b/i, "").replace(/\b(?:the|a|for|of|on)\b/gi, "").replace(/\s+/g, " ").trim();
      return { a: "split", amount: amount, currency: c, title: cap(title) || "Expense", people: w ? parts(w[1]) : [], date: d };
    }
    if (/^(?:wish ?list|wish|i want|want|track)\b/i.test(t)) return { a: "wish", name: cap(rest.replace(/^(?:wish ?list|wish|i want|want|track)(?: to buy)?\b[:\s]*/i, "").replace(/\s+(?:for|at)$/i, "")), price: amount };
    if (/^(?:i\s+)?(?:just\s+)?(?:earned|got paid|received|salary|income|refund|payday)\b/i.test(t) || /\b(?:salary|refund)\b/i.test(t)) return { a: "spend", kind: "in", amount: amount, currency: c, cat: /refund/i.test(t) ? "refund" : /salary|paid|payday|wage/i.test(t) ? "salary" : "otherin", note: tidy(rest).replace(/^Paid\s*/i, "") || "", date: d };
    var note = tidy(rest);
    if (!note && !verb.test(t)) return null;
    return { a: "spend", kind: "out", amount: amount, currency: c, cat: guessCat(rest), note: note, date: d };
  }

  function parse(raw) {
    var t = String(raw || "").trim().replace(/[ \t]+/g, " "), out = [], m, d = dayKey(), meal = "";
    if (t.length < 3 || t.length > 600) return out;
    if (/\b(?:yesterday|gisteren)\b/i.test(t)) { d = dayKey(-1); t = t.replace(/\s*\b(?:yesterday|gisteren)\b[,:]?\s*/i, " ").trim(); }
    t = t.replace(/\s*\b(?:today|just now|vandaag)\b[,:]?\s*/i, " ").trim();
    var add = function (x) { x = clean(x); if (x) out.push(x); return !!x; };

    // notes first: "note: paid €20 to Sam" is a note
    if ((m = t.match(/^(?:notes?|remember(?: to)?|remind me(?: to)?|to-?do|idea|need to|have to|must)\b[:,\s]*([\s\S]+)$/i))) {
      var todo = /^(?:remember to|remind me|to-?do|need to|have to|must)/i.test(t), body = cap(m[1].trim());
      add({ a: "note", title: body.split("\n")[0].slice(0, 60), text: todo ? "- [ ] " + body : body }); return out;
    }
    if ((m = t.match(/^(?:qr|qr code)(?: for)?[:\s]+(.+)$/i))) { add({ a: "qr", text: m[1] }); return out; }
    if ((m = t.match(/^(?:flash ?cards?|cards?|word)[:\s]+(.+?)\s*(?:=|→|->|\s[-–]\s)\s*(.+)$/i)) || (m = t.match(/^([^=\d]{1,60}?)\s*=\s*([^=\d]{1,80})$/))) { add({ a: "cards", title: "Quick cards", cards: [{ f: m[1].trim(), b: m[2].trim() }] }); return out; }
    if ((m = t.match(/^(?:pack|packing(?: list)?)[:\s]+(?!for\b)(.+)$/i))) { add({ a: "pack", items: parts(m[1]).map(cap) }); return out; }

    // body
    if ((m = t.match(/^(?:i\s+)?(?:weigh(?:ed)?(?:\s+in)?|(?:my\s+)?(?:body ?)?weight|gewicht)(?:\s+(?:is|was|at|in at|today))*[:\s]*(\d{2,3}(?:[.,]\d{1,2})?)\s*(kg|kgs|kilos?|lbs?|pounds)?$/i))) {
      var kg = parseFloat(m[1].replace(",", ".")); if (/^(lb|pound)/i.test(m[2] || "")) kg /= 2.20462;
      if (add({ a: "weight", kg: kg, date: d })) return out;
    }
    if ((m = t.match(/^(?:i\s+)?(?:drank|had|drink)?\s*(\d+|an?|one|two|three|another)?\s*(?:big\s+)?(?:glass(?:es)?|cups?)\s+(?:of\s+)?water$/i))) { add({ a: "water", n: { one: 1, a: 1, an: 1, another: 1, two: 2, three: 3 }[(m[1] || "a").toLowerCase()] || +m[1], date: d }); return out; }
    if ((m = t.match(/^(?:did\s+)?([a-z][a-z' -]{2,40}?)[:\s]+(\d{1,2})\s*(?:x|×|sets? of)\s*(\d{1,3})(?:\s*(?:reps?)?\s*(?:@|at|with|x|×)?\s*(\d+(?:[.,]\d+)?)\s*(kgs?|lbs?)?)?$/i))) {
      var sets = []; for (var i = 0; i < Math.min(20, +m[2]); i++) sets.push({ r: +m[3], w: m[4] ? parseFloat(m[4].replace(",", ".")) : 0 });
      add({ a: "workout", date: d, items: [{ ex: cap(m[1].trim()), sets: sets }] }); return out;
    }

    // money, one or more: "€12 lunch and €3 coffee"
    var bits = parts(t);
    if (bits.length > 1 && bits.every(function (b) { return MONEY.test(b); })) { bits.forEach(function (b) { var y = money(b, d); if (y) add(y); }); if (out.length) { out.all = true; return out; } }
    // "2 eggs and €12 lunch": part food, part money
    if (bits.length > 1 && !/^(?:split|i want|want|wish|saved?)\b/i.test(t)) {
      var paid = bits.filter(function (b) { return MONEY.test(b); }), fed = bits.filter(function (b) { return !MONEY.test(b); });
      if (paid.length && fed.length && fed.every(function (b) { return /^(?:i\s+)?(?:ate|had|drank)\s/i.test(b) || (/^(?:\d|an?\s|one|two|three|half)/i.test(b) && FOODISH.test(b)); })) {
        add({ a: "eat", text: fed.map(function (b) { return b.replace(/^(?:i\s+)?(?:ate|had|drank)\s+/i, ""); }).join(", "), date: d });
        paid.forEach(function (b) { var y = money(b, d); if (y) add(y); });
        out.all = true; return out;
      }
    }
    m = money(t, d); if (m && add(m)) return out;

    // shopping
    if ((m = t.match(/^(?:buy|get some|shopping(?: list)?|shop|groceries|boodschappen|koop|we need|need|out of)\b[:\s]+(.+)$/i)) || (m = t.match(/^(?:add|put)\s+(.+?)\s+(?:to|on)\s+(?:the\s+|my\s+)?(?:shopping|grocery|groceries)(?:\s*list)?$/i))) { add({ a: "shop", items: parts(m[1]).map(function (x) { return x.replace(/^(?:some|the|more)\s+/i, ""); }) }); return out; }

    // food
    var ate = t.match(/^(?:i\s+)?(?:just\s+|also\s+)?(?:ate|had|have eaten|eaten|eat|drank|drink|food|log(?:ged)?)[:\s]+(.+)$/i), f = ate ? ate[1] : t;
    if ((m = f.match(/^(breakfast|lunch|dinner|snack)\s*[:-]\s*(.+)$/i))) { meal = m[1].toLowerCase(); f = m[2]; ate = true; }
    if ((m = f.match(/\s*\b(?:for|at|as(?: an?)?)\s+(?:my\s+)?(breakfast|lunch|dinner|snack)\b\s*/i))) { meal = m[1].toLowerCase(); f = f.replace(m[0], " ").trim(); ate = ate || FOODISH.test(f); }
    var grams = /^\d+\s*(?:g|gr|grams?|ml)\s+(?!to\b|in\b|=)(?:of\s+)?[a-z]/i.test(f);
    var qty = new RegExp("^(?:" + QTY + ")\\s", "i").test(f) || /^\d+\s*x/i.test(f);
    if (!/\?$/.test(t) && f && (ate || grams || (FOODISH.test(f) && (qty || parts(f).every(function (x) { return FOODISH.test(x); }))))) {
      // "2 eggs" was eaten, "milk, eggs, bread" is more likely a shopping list
      if (!ate && !qty && !grams) add({ a: "shop", items: parts(f) });
      add({ a: "eat", text: f, meal: meal, date: d });
      if (!ate && (qty || grams)) add({ a: "shop", items: parts(f) });
      return out;
    }
    // things that just need the right tool
    if (!/\b(?:usd|eur|euros?|dollars?|gbp|lira)\b/i.test(t) && /\bconvert\b|^\d+(?:[.,]\d+)?\s*[a-z°/²³]+\s+(?:to|in)\s+[a-z°/²³]+$/i.test(t)) add({ a: "open", site: "tropunits", why: "Convert it there" });
    else if (/\b(?:time (?:is it )?in|time zone)\b/i.test(t)) add({ a: "open", site: "tropzone", why: "See the time anywhere" });
    else if (/\b(?:visa|itinerary|trip to|holiday in|travel to|fly to)\b/i.test(t)) add({ a: "open", site: "traveltropia", why: "Plan the trip, check the visa" });
    return out;
  }

  /* =====================================================================
     THE BOX: suggestions under a search field, then the result with undo
     ===================================================================== */
  function dot(id) { var s = TV.find(id); return '<span class="tv-switcher__dot" style="background:' + s.color + '">' + TV.glyph(s) + "</span>"; }
  function resultRows(out) {
    return out.results.map(function (r) {
      var d = describe(r.action), s = TV.find(r.site), open = r.action.a === "open" || r.action.a === "qr";
      return '<div class="tv-do__row' + (r.ok ? "" : " is-bad") + '">' + dot(r.site) + '<span class="tv-switcher__hittext"><b>' + (open ? "" : r.ok ? "✓ " : "✕ ") + esc(open ? d[0] : r.ok ? "Added to " + s.name : "Not added to " + s.name) + "</b><small>" + esc(r.info || d[1]) + '</small></span><a class="tv-btn tv-btn--sm" data-go="' + (r.action.a === "qr" ? "qr" : "") + '" href="' + TV.url(r.site) + '">Open</a></div>';
    }).join("");
  }
  function hookQr(box, out) {
    var b = box.querySelector('[data-go="qr"]'), q = out.results.filter(function (r) { return r.action.a === "qr"; })[0];
    if (b && q) b.addEventListener("click", function (e) { e.preventDefault(); TV.send("tropqr", message(q.action)); });
  }
  function ask(text) {
    if (text && navigator.clipboard) navigator.clipboard.writeText(text).then(function () { TV.toast("Copied. Paste it in the chat."); }, function () {});
    window.open(CHAT_URL, "_blank", "noopener");
  }
  function attach(input, box, opts) {
    opts = opts || {};
    var rows = [], busy = false;
    function draw() {
      if (busy) return;
      var v = input.value, code = decode(v);
      if (code) { run(code.actions, code.id); return; }
      rows = parse(v);
      var known = opts.matches ? opts.matches(v) : TV.sites.some(function (s) { return (s.name + " " + s.desc).toLowerCase().indexOf(v.trim().toLowerCase()) >= 0; });
      var free = !rows.length && !known && v.trim().length > 2;
      if (free) rows = [clean({ a: "note", text: v }), clean({ a: "shop", items: parts(v) })].filter(Boolean);
      var html = rows.map(function (x, i) {
        var d = describe(x);
        return '<button type="button" class="tv-do__row" data-i="' + i + '">' + dot(target(x)) + '<span class="tv-switcher__hittext"><b>' + esc(d[0]) + "</b><small>" + esc(d[1]) + "</small></span>" + (i === 0 && !free ? '<span class="tv-kbd">Enter ↵</span>' : "") + "</button>";
      });
      var claude = '<button type="button" class="tv-do__row" data-ask><span class="tv-switcher__dot tv-do__ai">✦</span><span class="tv-switcher__hittext"><b>Ask Claude</b><small>Works out where it goes. Copies your text and opens the chat.</small></span></button>';
      if (free) html.unshift(claude); else if (rows.length) html.push(claude);
      box.innerHTML = html.join(""); box.hidden = !html.length;
    }
    function run(actions, id) {
      if (busy) return true;
      if (actions.length === 1 && actions[0].a === "open") { location.href = TV.url(actions[0].site); return true; }
      if (id && seen(id)) { box.hidden = false; box.innerHTML = '<div class="tv-do__row"><span class="tv-switcher__hittext"><b>Already added</b><small>You added this answer before, so nothing changed.</small></span></div>'; input.value = ""; return true; }
      busy = true; input.value = ""; box.hidden = false;
      box.innerHTML = '<div class="tv-do__row" role="status"><span class="tv-do__spin"></span><span class="tv-switcher__hittext"><b>Adding…</b></span></div>';
      input.dispatchEvent(new Event("input", { bubbles: true }));
      deliver(actions).then(function (out) {
        busy = false; if (id) seen(id, true);
        var ok = out.results.some(function (r) { return r.ok && KEYS[r.site]; }), bad = out.results.filter(function (r) { return !r.ok; });
        box.innerHTML = '<div role="status">' + resultRows(out) + "</div>" + '<div class="tv-do__foot">' + (ok ? '<button type="button" class="tv-btn tv-btn--sm" data-undo>Undo</button>' : "") + (bad.length ? '<button type="button" class="tv-btn tv-btn--sm" data-askbad>Ask Claude instead</button>' : "") + '<button type="button" class="tv-btn tv-btn--sm tv-btn--ghost" data-close>Done</button></div>';
        hookQr(box, out);
        var u = box.querySelector("[data-undo]"), k = box.querySelector("[data-askbad]");
        if (u) u.onclick = function () { var n = out.undo(); if (id) seen(id, false); box.hidden = true; TV.toast(n ? "Undone" : "Can't undo: it was changed since"); if (opts.after) opts.after(); };
        if (k) k.onclick = function () { ask(bad.map(function (r) { return r.action.text || describe(r.action)[1]; }).join(", ")); };
        box.querySelector("[data-close]").onclick = function () { box.hidden = true; input.focus(); };
        if (opts.after) opts.after();
      });
      return true;
    }
    input.addEventListener("input", draw);
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]"); if (b) { run(multi() ? rows.slice() : [rows[+b.getAttribute("data-i")]]); return; }
      if (e.target.closest("[data-ask]")) ask(input.value.trim());
    });
    // several expenses in one line are added together; food / shopping are alternatives
    function multi() { return !!rows.all && rows.length > 1; }
    draw();
    return {
      run: function () {
        if (busy) return true;
        if (!rows.length || !input.value.trim() || box.querySelector("[data-ask]:first-child")) return false;
        return run(multi() ? rows : [rows[0]]);
      },
      deliverCode: function (text) { var c = decode(text); if (c) run(c.actions, c.id); return !!c; }
    };
  }

  window.TropConnect = { clean: clean, parse: parse, describe: describe, deliver: deliver, decode: decode, attach: attach, resultRows: resultRows, hookQr: hookQr, seen: seen, ask: ask, chat: CHAT_URL };
})();
