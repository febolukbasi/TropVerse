/* TropChef — recipe scaler, kitchen converter, shopping list. Data: localStorage "tropchef.v1" */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const KEY = "tropchef.v1";
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;

  let state = TV.load(KEY, null) || {};
  state.text = typeof state.text === "string" ? state.text : "";
  state.name = state.name || "";
  state.from = state.from || 4;
  state.to = state.to || 6;
  state.metric = !!state.metric;
  state.recipes = Array.isArray(state.recipes) ? state.recipes : [];
  state.shop = Array.isArray(state.shop) ? state.shop : [];
  const save = () => TV.save(KEY, state);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---- units ---- */
  // type: v = volume (ml), m = mass (g), c = count-like (not converted)
  const UNITS = {
    tsp: { t: "v", f: 4.929, names: ["tsp", "tsps", "teaspoon", "teaspoons", "tl"] },
    tbsp: { t: "v", f: 14.787, names: ["tbsp", "tbsps", "tbs", "tablespoon", "tablespoons", "el"] },
    cup: { t: "v", f: 236.59, names: ["cup", "cups", "c"] },
    "fl oz": { t: "v", f: 29.574, names: ["fl oz", "floz", "fluid ounce", "fluid ounces"] },
    ml: { t: "v", f: 1, names: ["ml", "milliliter", "milliliters", "millilitre", "millilitres"] },
    cl: { t: "v", f: 10, names: ["cl"] },
    dl: { t: "v", f: 100, names: ["dl"] },
    l: { t: "v", f: 1000, names: ["l", "liter", "liters", "litre", "litres"] },
    g: { t: "m", f: 1, names: ["g", "gr", "gram", "grams", "gramme", "grammes"] },
    kg: { t: "m", f: 1000, names: ["kg", "kilo", "kilos", "kilogram", "kilograms"] },
    oz: { t: "m", f: 28.35, names: ["oz", "ounce", "ounces"] },
    lb: { t: "m", f: 453.59, names: ["lb", "lbs", "pound", "pounds"] },
    pinch: { t: "c", names: ["pinch", "pinches"] },
    clove: { t: "c", names: ["clove", "cloves"] },
    can: { t: "c", names: ["can", "cans", "tin", "tins"] },
    slice: { t: "c", names: ["slice", "slices"] },
    handful: { t: "c", names: ["handful", "handfuls"] },
    bunch: { t: "c", names: ["bunch", "bunches"] },
  };
  const UNIT_RE = Object.entries(UNITS).flatMap(([k, u]) => u.names.map((n) => [n, k])).sort((a, b) => b[0].length - a[0].length);
  // grams per millilitre, for cups <-> grams
  const DENSITY = {
    "water": 1, "milk": 1.03, "cream": 1.0, "yogurt": 1.03, "oil": 0.92, "butter": 0.96, "honey": 1.42, "maple syrup": 1.32,
    "flour": 0.53, "whole wheat flour": 0.51, "sugar": 0.85, "brown sugar": 0.93, "powdered sugar": 0.51, "cocoa powder": 0.36,
    "rice": 0.78, "oats": 0.38, "salt": 1.2, "baking powder": 0.9, "grated cheese": 0.42, "chopped nuts": 0.5, "chocolate chips": 0.72, "breadcrumbs": 0.45,
  };
  const DENSITY_KEYS = Object.keys(DENSITY).sort((a, b) => b.length - a.length);
  const guessDensity = (text) => { const t = text.toLowerCase(); const k = DENSITY_KEYS.find((d) => t.includes(d)) || (t.includes("icing sugar") ? "powdered sugar" : null); return k ? DENSITY[k] : null; };

  /* ---- the site language (recipes and measures are kept in English underneath) ---- */
  const T = (s) => (window.TropI18n ? window.TropI18n.t(s) : s);
  const unitName = (w) => { const k = "unit " + w, r = T(k); return r === k ? w : r; };

  /* ---- numbers ---- */
  const VULGAR = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875, "⅕": 0.2 };
  const NUM = "(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s*[½¼¾⅓⅔⅛⅜⅝⅞⅕]?|[½¼¾⅓⅔⅛⅜⅝⅞⅕])";
  const LINE_RE = new RegExp(`^\\s*(?:[-*•]\\s*)?(${NUM})(?:\\s*(?:-|–|to)\\s*(${NUM}))?\\s*(.*)$`, "i");
  function num(s) {
    s = s.trim().replace(",", ".");
    let m;
    if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return +m[1] + m[2] / m[3];
    if ((m = s.match(/^(\d+)\/(\d+)$/))) return m[2] > 0 ? m[1] / m[2] : NaN;
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*([½¼¾⅓⅔⅛⅜⅝⅞⅕])$/))) return +m[1] + VULGAR[m[2]];
    if (VULGAR[s] != null) return VULGAR[s];
    return parseFloat(s);
  }
  function parseLine(line) {
    const m = line.match(LINE_RE);
    if (!m) return { plain: line.trim() };
    const q = num(m[1]);
    if (!isFinite(q)) return { plain: line.trim() };
    const q2 = m[2] ? num(m[2]) : null;
    let rest = m[3] || "";
    let unit = null;
    const low = rest.toLowerCase();
    for (const [name, key] of UNIT_RE) {
      if (low.startsWith(name) && !/[a-z]/i.test(low.charAt(name.length))) {
        unit = key;
        rest = rest.slice(name.length).replace(/^\.?\s*(of\s+)?/i, "");
        break;
      }
    }
    return { q, q2, unit, rest: rest.trim() };
  }

  const FRACS = [[0, ""], [1 / 8, "⅛"], [1 / 4, "¼"], [1 / 3, "⅓"], [3 / 8, "⅜"], [1 / 2, "½"], [5 / 8, "⅝"], [2 / 3, "⅔"], [3 / 4, "¾"], [7 / 8, "⅞"], [1, ""]];
  function nice(x, unit) {
    const u = unit && UNITS[unit];
    if (u && u.t !== "c" && ["g", "ml", "kg", "l", "cl", "dl"].includes(unit)) {
      if (x >= 100) return String(Math.round(x / 5) * 5);
      if (x >= 10) return String(Math.round(x));
      return String(Math.round(x * 10) / 10).replace(".", ".");
    }
    if (x >= 20) return String(Math.round(x));
    let whole = Math.floor(x);
    const frac = x - whole;
    let best = FRACS[0];
    FRACS.forEach((f) => { if (Math.abs(frac - f[0]) < Math.abs(frac - best[0])) best = f; });
    if (best[0] === 1) { whole += 1; best = FRACS[0]; }
    if (!whole && !best[1]) return String(Math.round(x * 100) / 100);
    return `${whole || ""}${best[1]}`;
  }
  function toMetric(q, unit, rest) {
    const u = UNITS[unit];
    if (!u || u.t === "c" || ["g", "kg", "ml", "l", "cl", "dl"].includes(unit)) return [q, unit];
    if (u.t === "m") { const g = q * u.f; return g >= 1000 ? [g / 1000, "kg"] : [g, "g"]; }
    const ml = q * u.f;
    const d = guessDensity(rest);
    // dry things in cups are better in grams; liquids stay in ml
    if (d && !/water|milk|cream|yogurt|oil|syrup/i.test(rest) && unit === "cup") return [ml * d, "g"];
    if (ml < 15) return [q, unit]; // keep spoons: easier than 4.9 ml
    return ml >= 1000 ? [ml / 1000, "l"] : [ml, "ml"];
  }

  // "3 cups", "2 cloves", but "1 cup" and "½ cup"
  const PLURAL = { cup: "cups", pinch: "pinches", clove: "cloves", can: "cans", slice: "slices", handful: "handfuls", bunch: "bunches" };
  const unitWord = (u, n) => (n > 1.05 && PLURAL[u]) || u;

  // an ingredient line as it is shown: same amount, translated measure and food
  function showLine(line) {
    const p = parseLine(line);
    if (p.plain != null || !p.rest || !line.endsWith(p.rest)) return T(line);
    const head = line.slice(0, -p.rest.length).replace(/[a-z]+(?= )/gi, (w) => unitName(w.toLowerCase()) === w.toLowerCase() ? w : unitName(w.toLowerCase()));
    return head + T(p.rest);
  }

  /* ---- scale ---- */
  let scaled = [];
  function renderScale() {
    const from = Math.max(1, parseFloat($("from").value) || 1);
    const to = Math.max(1, parseFloat($("to").value) || 1);
    const k = to / from;
    $("factor").textContent = `× ${Math.round(k * 100) / 100}`;
    const lines = $("rText").value.split("\n").map((l) => l.trim()).filter(Boolean);
    scaled = lines.map((line) => {
      const p = parseLine(line);
      if (p.plain != null) return { text: T(p.plain), q: "", plain: true };
      let q = p.q * k, q2 = p.q2 != null ? p.q2 * k : null, unit = p.unit;
      if ($("metric").checked && unit) {
        const [mq, mu] = toMetric(q, unit, p.rest);
        if (q2 != null) q2 = q ? (q2 * mq) / q : toMetric(q2, unit, p.rest)[0]; // same unit as the first number
        q = mq; unit = mu;
      }
      const isCount = !unit;
      const qs = isCount && q < 20 ? nice(Math.round(q * 2) / 2 || q) : nice(q, unit);
      const qty = `${qs}${q2 != null ? "–" + nice(q2, unit) : ""}${unit ? " " + unitName(unitWord(unit, q2 != null ? q2 : q)) : ""}`;
      return { q: qty, text: T(p.rest), plain: false };
    });
    $("out").innerHTML = scaled.map((s) => s.plain ? `<li class="plain" translate="no">${esc(s.text)}</li>` : `<li><span class="q">${esc(s.q)}</span><span translate="no">${esc(s.text)}</span></li>`).join("");
    $("outEmpty").hidden = scaled.length > 0;
    state.text = $("rText").value; state.from = from; state.to = to; state.metric = $("metric").checked; state.name = $("rName").value;
    save();
  }
  ["rText", "from", "to", "metric", "rName"].forEach((id) => $(id).addEventListener("input", renderScale));
  $("exampleBtn").addEventListener("click", () => {
    $("rName").value = "Banana pancakes";
    $("rText").value = "1 1/2 cups flour\n2 tsp baking powder\n1 tbsp sugar\n½ tsp salt\n1 ¼ cups milk\n2 eggs\n3 tbsp melted butter\n2 ripe bananas\nMaple syrup, to serve";
    $("from").value = 4; $("to").value = 6;
    renderScale();
  });
  const scaledText = () => scaled.map((s) => (s.plain ? s.text : `${s.q} ${s.text}`.trim())).join("\n");
  $("copyScaled").addEventListener("click", async () => {
    if (!scaled.length) return;
    try { await navigator.clipboard.writeText(($("rName").value ? $("rName").value + ` (${$("to").value} servings)\n` : "") + scaledText()); TV.toast("Copied"); } catch (e) { TV.toast("Couldn't copy here"); }
  });
  $("methodBtn").addEventListener("click", () => {
    if (!scaled.length) return TV.toast("Paste ingredients first");
    TV.askClaude(`Write short numbered cooking steps, with times and temperatures in °C, for ${$("rName").value.trim() || "a dish"} for ${$("to").value} people, using these ingredients:\n${scaledText()}\nNo introduction.`);
  });
  $("toShop").addEventListener("click", () => {
    const items = scaled.map((s) => (s.plain ? s.text : `${s.q} ${s.text}`.trim()));
    if (!items.length) return TV.toast("Nothing to add yet");
    items.forEach((t) => state.shop.push({ id: uid(), text: t, done: false }));
    save(); renderShop();
    TV.toast(`${items.length} items added to your shopping list`);
  });

  $("sendRecipe").addEventListener("click", (e) => TV.sendMenu(e.currentTarget, (to) => {
    const items = scaled.map((s) => (s.plain ? s.text : `${s.q} ${s.text}`.trim())).filter(Boolean);
    if (!items.length) return null;
    const name = $("rName").value.trim() || "Recipe";
    return to === "tropnotes"
      ? { kind: "text", title: `${name} (${$("to").value} servings)`, text: "## Ingredients\n" + items.map((x) => `- [ ] ${x}`).join("\n") + "\n\n#recipe" }
      : { kind: "items", title: name, items, text: items.join("\n") };
  }, ["items"]));
  function renderRecipes() {
    $("recipes").innerHTML = `<option value="">Saved recipes (${state.recipes.length})</option>` + state.recipes.map((r) => `<option value="${r.id}" translate="no">${esc(r.name)}</option>`).join("");
    $("delRecipe").hidden = true;
  }
  $("saveRecipe").addEventListener("click", () => {
    const text = $("rText").value.trim();
    if (!text) return TV.toast("Paste some ingredients first");
    const name = $("rName").value.trim() || "Recipe " + (state.recipes.length + 1);
    const existing = state.recipes.find((r) => r.name.toLowerCase() === name.toLowerCase());
    if (existing) Object.assign(existing, { text, servings: parseFloat($("from").value) || 4 });
    else state.recipes.push({ id: uid(), name, text, servings: parseFloat($("from").value) || 4 });
    $("rName").value = name;
    save(); renderRecipes(); TV.toast(`Saved “${name}”`);
    TV.log("tropchef", "Saved a recipe", name);
  });
  $("recipes").addEventListener("change", (e) => {
    const r = state.recipes.find((x) => x.id === e.target.value);
    $("delRecipe").hidden = !r;
    if (!r) return;
    $("rName").value = r.name; $("rText").value = r.text; $("from").value = r.servings;
    renderScale();
  });
  $("delRecipe").addEventListener("click", () => {
    const r = state.recipes.find((x) => x.id === $("recipes").value);
    if (r && confirm(`Delete “${r.name}”?`)) { state.recipes = state.recipes.filter((x) => x !== r); save(); renderRecipes(); }
  });

  /* ---- recipe library (recipes.js) ---- */
  const DIET = { vegan: "Vegan", veg: "Vegetarian", fish: "Fish and seafood", meat: "Meat" };
  const LIB = String(window.TC_RECIPES || "").split(/^@/m).slice(1).map((block) => {
    const [head, ing, ...steps] = block.trim().split("\n");
    const [name, cuisine, diet, cost, mins, servings, allergens] = head.split("|");
    return { name, cuisine, diet, cost: +cost, mins: +mins, servings: +servings, allergens: (allergens || "").split(",").filter(Boolean), ing: ing.split(";").map((x) => x.trim()), steps };
  });
  const PAGE = 24;
  let libShown = PAGE, libLoaded = "";
  $("libCuisine").innerHTML = `<option value="">Any cuisine</option>` + [...new Set(LIB.map((r) => r.cuisine))].sort().map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  function libMatches() {
    const q = $("libQ").value.trim().toLowerCase(), c = $("libCuisine").value, d = $("libDiet").value, t = +$("libTime").value, cost = +$("libCost").value;
    return LIB.map((r, i) => [r, i]).filter(([r]) => (!c || r.cuisine === c) && (!d || r.diet === d || (d === "veg" && r.diet === "vegan")) && (!t || r.mins <= t) && (!cost || r.cost <= cost) && (!q || `${r.name} ${r.cuisine} ${r.ing.join(" ")} ${T(r.name)} ${T(r.cuisine)} ${r.ing.map(showLine).join(" ")}`.toLowerCase().includes(q)));
  }
  function renderLib() {
    const list = libMatches();
    $("libCount").textContent = `${list.length} recipes`;
    $("lib").innerHTML = list.slice(0, libShown).map(([r, i]) => `<details class="tv-card" data-i="${i}">
      <summary><b translate="no">${esc(T(r.name))}</b><span class="tv-small"><span translate="no">${esc(T(r.cuisine))}</span> · <span>${DIET[r.diet]}</span> · <span>${r.mins} min</span> · <span translate="no">${"€".repeat(r.cost)}</span> · <span>Serves ${r.servings}</span></span></summary>
      <p class="tv-small" style="margin:10px 0 0">${r.allergens.length ? `<span>Contains:</span> <span translate="no">${r.allergens.map(T).join(", ")}</span>` : "No common allergens in the ingredients as listed."}</p>
      <ul translate="no">${r.ing.map((x) => `<li>${esc(showLine(x))}</li>`).join("")}</ul>
      <ol translate="no">${r.steps.map((x) => `<li>${esc(T(x))}</li>`).join("")}</ol>
      <div class="tv-row"><button class="tv-btn tv-btn--sm tv-btn--primary" type="button" data-act="scale">Scale this recipe</button><button class="tv-btn tv-btn--sm" type="button" data-act="shop">Add to shopping list</button></div></details>`).join("") || `<p class="tv-small">No recipes match. Try fewer filters.</p>`;
    $("libMore").hidden = list.length <= libShown;
  }
  ["libQ", "libCuisine", "libDiet", "libTime", "libCost"].forEach((id) => $(id).addEventListener("input", () => { libShown = PAGE; renderLib(); }));
  $("libMore").addEventListener("click", () => { libShown += PAGE; renderLib(); });
  $("lib").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const r = LIB[b.closest("[data-i]").dataset.i];
    if (b.dataset.act === "shop") {
      r.ing.forEach((t) => state.shop.push({ id: uid(), text: showLine(t), done: false }));
      save(); renderShop();
      return TV.toast(`${r.ing.length} items added to your shopping list`);
    }
    const typed = $("rText").value.trim();
    if (typed && typed !== libLoaded && !state.recipes.some((x) => x.text.trim() === typed) && !confirm("Replace the ingredients you have in the scaler? They are not saved.")) return;
    libLoaded = r.ing.join("\n");
    $("rName").value = T(r.name); $("rText").value = libLoaded; $("from").value = r.servings; $("to").value = r.servings;
    renderScale(); showTab("scale"); window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---- convert ---- */
  const CONV = ["tsp", "tbsp", "cup", "fl oz", "ml", "l", "g", "kg", "oz", "lb"];
  $("cFrom").innerHTML = CONV.map((u) => `<option value="${u}" ${u === "cup" ? "selected" : ""}>${u}</option>`).join("");
  $("cTo").innerHTML = CONV.map((u) => `<option value="${u}" ${u === "g" ? "selected" : ""}>${u}</option>`).join("");
  $("cIng").innerHTML = Object.keys(DENSITY).map((k) => `<option value="${k}" ${k === "flour" ? "selected" : ""}>${k}</option>`).join("");
  function renderConvert() {
    const a = parseFloat($("cAmt").value);
    const f = UNITS[$("cFrom").value], t = UNITS[$("cTo").value];
    const d = DENSITY[$("cIng").value];
    if (!isFinite(a)) { $("cOut").textContent = "—"; return; }
    let base = a * f.f; // ml or g
    let note = "";
    if (f.t !== t.t) {
      base = f.t === "v" ? base * d : base / d;
      note = `Using ${$("cIng").value}: 1 cup ≈ ${Math.round(236.59 * d)} g.`;
    }
    const out = base / t.f;
    const shown = out >= 100 ? Math.round(out) : out >= 10 ? Math.round(out * 10) / 10 : Math.round(out * 100) / 100;
    $("cOut").textContent = `${shown.toLocaleString()} ${$("cTo").value}`;
    $("cNote").textContent = note || (f.t === "v" ? "Volume to volume, no ingredient needed." : "Weight to weight, no ingredient needed.");
    $("cIng").closest(".tv-field").style.opacity = f.t !== t.t ? 1 : 0.5;
  }
  ["cAmt", "cFrom", "cTo", "cIng"].forEach((id) => $(id).addEventListener("input", renderConvert));
  const QUICK = [[1, "cup", "g", "flour"], [1, "cup", "g", "sugar"], [1, "cup", "g", "butter"], [1, "tbsp", "g", "butter"], [100, "g", "cup", "oats"], [1, "lb", "g", "water"]];
  $("quick").innerHTML = QUICK.map((q, i) => `<button class="tv-chip" type="button" data-i="${i}">${q[0]} ${q[1]} ${q[3]} → ${q[2]}</button>`).join("");
  $("quick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    const q = QUICK[b.dataset.i];
    $("cAmt").value = q[0]; $("cFrom").value = q[1]; $("cTo").value = q[2]; $("cIng").value = q[3];
    renderConvert();
  });
  const OVENS = [[120, 100, 250, "½", "Very low"], [140, 120, 275, 1, "Low"], [150, 130, 300, 2, "Low"], [160, 140, 325, 3, "Moderate"], [180, 160, 350, 4, "Moderate"], [190, 170, 375, 5, "Moderately hot"], [200, 180, 400, 6, "Hot"], [220, 200, 425, 7, "Hot"], [230, 210, 450, 8, "Very hot"], [240, 220, 475, 9, "Very hot"]];
  $("ovens").innerHTML = OVENS.map((o) => `<tr><td><b>${o[0]}</b></td><td>${o[1]}</td><td>${o[2]}</td><td>${o[3]}</td><td class="tv-small">${o[4]}</td></tr>`).join("");

  /* ---- shop ---- */
  function renderShop() {
    $("shop").innerHTML = state.shop.map((s) => `<li class="tv-item${s.done ? " is-done" : ""}" data-id="${s.id}">
      <input type="checkbox" ${s.done ? "checked" : ""} aria-label="Got ${esc(s.text)}">
      <div class="tv-item__main"><div class="tv-item__title" style="font-weight:600" translate="no">${esc(s.text)}</div></div>
      <button class="tv-icon-btn tv-icon-btn--danger" aria-label="Remove ${esc(s.text)}">✕</button></li>`).join("");
    const left = state.shop.filter((s) => !s.done).length;
    $("shopCount").textContent = left ? `(${left})` : "";
    $("shopEmpty").hidden = state.shop.length > 0;
  }
  $("shopForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = e.target.elements.newItem.value.trim();
    if (!t) return;
    state.shop.push({ id: uid(), text: t, done: false });
    e.target.elements.newItem.value = "";
    save(); renderShop();
  });
  $("shop").addEventListener("click", (e) => {
    const li = e.target.closest("[data-id]");
    if (!li) return;
    const s = state.shop.find((x) => x.id === li.dataset.id);
    if (e.target.closest(".tv-icon-btn")) state.shop = state.shop.filter((x) => x !== s);
    else if (e.target.type === "checkbox") s.done = e.target.checked;
    else return;
    save(); renderShop();
  });
  $("clearShop").addEventListener("click", () => { state.shop = state.shop.filter((s) => !s.done); save(); renderShop(); });
  $("copyShop").addEventListener("click", async () => {
    const text = state.shop.filter((s) => !s.done).map((s) => "• " + s.text).join("\n");
    if (!text) return TV.toast("Nothing left to buy");
    try { await navigator.clipboard.writeText(text); TV.toast("List copied"); } catch (e) { TV.toast("Couldn't copy here"); }
  });

  /* ---- tabs ---- */
  function showTab(name) {
    document.querySelectorAll("#tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === name));
    document.querySelectorAll(".panel").forEach((p) => { p.hidden = p.dataset.panel !== name; });
    history.replaceState(null, "", "#" + name);
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); });

  // the example amounts stay in English, which is what the scaler reads
  $("rText").placeholder = T("One ingredient per line, for example:") + "\n2 cups flour\n1 1/2 tsp baking powder\n3 eggs\n200 g butter\n½ cup sugar";
  $("rText").value = state.text; $("rName").value = state.name;
  $("from").value = state.from; $("to").value = state.to; $("metric").checked = state.metric;
  renderScale(); renderRecipes(); renderConvert(); renderShop(); renderLib();
  if (["scale", "ideas", "convert", "shop"].includes(location.hash.slice(1))) showTab(location.hash.slice(1));
  // a recipe sent from the Claude chat
  TV.receive("tropchef", (m) => {
    const x = m.data; if (m.kind !== "recipe" || !x || !x.text) return false;
    const have = state.recipes.find((r) => r.name.toLowerCase() === x.name.toLowerCase()), r = { name: x.name, text: x.text, servings: x.servings };
    if (have) Object.assign(have, r); else state.recipes.push({ id: uid(), ...r });
    state.name = $("rName").value = x.name; state.text = $("rText").value = x.text; state.from = $("from").value = x.servings;
    renderScale(); save(); renderRecipes(); TV.log("tropchef", "Saved a recipe", x.name);
    return `Saved “${x.name}” for ${x.servings}`;
  });
})();
