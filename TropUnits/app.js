/* TropUnits — Convert any unit. Data stays in this browser (localStorage "tropunits.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropunits.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const lin = (f) => ({ to: (v) => v * f, from: (v) => v / f });
  const U = {
    length: { name: "Length", units: { mm: ["millimetre", 0.001, "mm millimeter millimeters millimetres"], cm: ["centimetre", 0.01, "cm centimeter centimeters centimetres"], m: ["metre", 1, "m meter meters metres"], km: ["kilometre", 1000, "km kilometer kilometers kilometres kms"], in: ["inch", 0.0254, "in inch inches \""], ft: ["foot", 0.3048, "ft foot feet '"], yd: ["yard", 0.9144, "yd yard yards"], mi: ["mile", 1609.344, "mi mile miles"], nmi: ["nautical mile", 1852, "nmi nm"] } },
    mass: { name: "Weight", units: { mg: ["milligram", 1e-6, "mg milligram milligrams"], g: ["gram", 0.001, "g gram grams gr"], kg: ["kilogram", 1, "kg kilo kilos kilogram kilograms"], t: ["tonne", 1000, "t ton tons tonne tonnes"], oz: ["ounce", 0.028349523125, "oz ounce ounces"], lb: ["pound", 0.45359237, "lb lbs pound pounds"], st: ["stone", 6.35029318, "st stone stones"] } },
    temp: { name: "Temperature", units: { c: ["Celsius", null, "c °c celsius centigrade"], f: ["Fahrenheit", null, "f °f fahrenheit"], k: ["Kelvin", null, "k kelvin"] } },
    volume: { name: "Volume", units: { ml: ["millilitre", 0.001, "ml milliliter milliliters millilitres"], cl: ["centilitre", 0.01, "cl"], dl: ["decilitre", 0.1, "dl"], l: ["litre", 1, "l liter liters litre litres"], m3: ["cubic metre", 1000, "m3 m³"], tsp: ["teaspoon", 0.00492892159375, "tsp teaspoon teaspoons"], tbsp: ["tablespoon", 0.01478676478125, "tbsp tablespoon tablespoons"], floz: ["US fluid ounce", 0.0295735295625, "floz fl.oz fluid-ounce"], cup: ["US cup", 0.2365882365, "cup cups"], pt: ["US pint", 0.473176473, "pt pint pints"], qt: ["US quart", 0.946352946, "qt quart quarts"], gal: ["US gallon", 3.785411784, "gal gallon gallons"], ukpt: ["UK pint", 0.56826125, "ukpt"], ukgal: ["UK gallon", 4.54609, "ukgal"] } },
    area: { name: "Area", units: { mm2: ["square millimetre", 1e-6, "mm2 mm²"], cm2: ["square centimetre", 1e-4, "cm2 cm²"], m2: ["square metre", 1, "m2 m² sqm"], ha: ["hectare", 1e4, "ha hectare hectares"], km2: ["square kilometre", 1e6, "km2 km²"], in2: ["square inch", 0.00064516, "in2 sqin"], ft2: ["square foot", 0.09290304, "ft2 sqft ft²"], yd2: ["square yard", 0.83612736, "yd2"], ac: ["acre", 4046.8564224, "ac acre acres"], mi2: ["square mile", 2589988.110336, "mi2 sqmi"] } },
    speed: { name: "Speed", units: { ms: ["metre per second", 1, "m/s ms mps"], kmh: ["kilometre per hour", 1 / 3.6, "km/h kmh kph"], mph: ["mile per hour", 0.44704, "mph mi/h"], kn: ["knot", 1852 / 3600, "kn kt knot knots"], fts: ["foot per second", 0.3048, "ft/s fps"] } },
    time: { name: "Time", units: { ms: ["millisecond", 0.001, "ms millisecond milliseconds"], s: ["second", 1, "s sec secs second seconds"], min: ["minute", 60, "min mins minute minutes"], h: ["hour", 3600, "h hr hrs hour hours"], d: ["day", 86400, "d day days"], wk: ["week", 604800, "wk week weeks"], mo: ["month (average)", 2629746, "mo month months"], yr: ["year (average)", 31556952, "y yr yrs year years"] } },
    data: { name: "Data", units: { bit: ["bit", 1 / 8, "bit bits b"], B: ["byte", 1, "byte bytes B"], KB: ["kilobyte", 1e3, "kb kilobyte kilobytes"], MB: ["megabyte", 1e6, "mb megabyte megabytes"], GB: ["gigabyte", 1e9, "gb gigabyte gigabytes"], TB: ["terabyte", 1e12, "tb terabyte terabytes"], KiB: ["kibibyte", 1024, "kib"], MiB: ["mebibyte", 1048576, "mib"], GiB: ["gibibyte", 1073741824, "gib"], TiB: ["tebibyte", 1099511627776, "tib"] } },
    energy: { name: "Energy", units: { J: ["joule", 1, "j joule joules"], kJ: ["kilojoule", 1000, "kj kilojoule kilojoules"], cal: ["calorie", 4.184, "cal calorie calories"], kcal: ["kilocalorie", 4184, "kcal kilocalorie kilocalories"], Wh: ["watt-hour", 3600, "wh"], kWh: ["kilowatt-hour", 3.6e6, "kwh"], BTU: ["BTU", 1055.05585262, "btu"] } },
    pressure: { name: "Pressure", units: { Pa: ["pascal", 1, "pa pascal"], kPa: ["kilopascal", 1000, "kpa"], bar: ["bar", 1e5, "bar bars"], atm: ["atmosphere", 101325, "atm"], psi: ["psi", 6894.757293168, "psi"], mmHg: ["mmHg", 133.322387415, "mmhg torr"] } },
    power: { name: "Power", units: { W: ["watt", 1, "w watt watts"], kW: ["kilowatt", 1000, "kw kilowatt kilowatts"], hp: ["horsepower", 745.69987158227022, "hp horsepower"], PS: ["metric horsepower", 735.49875, "ps pk"] } },
    angle: { name: "Angle", units: { deg: ["degree", Math.PI / 180, "deg degree degrees °"], rad: ["radian", 1, "rad radian radians"], grad: ["gradian", Math.PI / 200, "grad gon"], turn: ["turn", 2 * Math.PI, "turn turns rev"] } },
    freq: { name: "Frequency", units: { Hz: ["hertz", 1, "hz hertz"], kHz: ["kilohertz", 1e3, "khz kilohertz"], MHz: ["megahertz", 1e6, "mhz megahertz"], GHz: ["gigahertz", 1e9, "ghz gigahertz"], rpm: ["revolutions per minute", 1 / 60, "rpm"], bpm: ["beats per minute", 1 / 60, "bpm"] } },
    force: { name: "Force", units: { N: ["newton", 1, "n newton newtons"], kN: ["kilonewton", 1000, "kn kilonewton"], kgf: ["kilogram-force", 9.80665, "kgf kp kilopond"], lbf: ["pound-force", 4.4482216152605, "lbf pound-force"], dyn: ["dyne", 1e-5, "dyn dyne dynes"] } },
    torque: { name: "Torque", units: { "N·m": ["newton metre", 1, "nm n·m newton-metre newton meter"], "kgf·m": ["kilogram-force metre", 9.80665, "kgfm kgf·m"], "lb·ft": ["pound-foot", 1.3558179483314, "lbft lb-ft lbf·ft ft-lb foot-pound pound-foot"], "lb·in": ["pound-inch", 0.1129848290276, "lbin lb-in in-lb inch-pound"] } },
    density: { name: "Density", units: { "kg/m³": ["kilogram per cubic metre", 1, "kg/m3 kg/m³"], "g/cm³": ["gram per cubic centimetre", 1000, "g/cm3 g/cm³ g/ml"], "g/L": ["gram per litre", 1, "g/l"], "lb/ft³": ["pound per cubic foot", 16.018463373960138, "lb/ft3 lb/ft³ pcf"], "lb/gal": ["pound per US gallon", 119.82642731689663, "lb/gal ppg"] } },
    fuel: { name: "Fuel economy", units: { l100: ["litres per 100 km", null, "l/100km l/100"], kml: ["kilometres per litre", null, "km/l kml"], mpgus: ["miles per gallon (US)", null, "mpg mpgus"], mpguk: ["miles per gallon (UK)", null, "mpguk"] } },
  };
  // conversion to/from the category base
  function conv(cat, unit) {
    const u = U[cat].units[unit];
    if (u[1] != null) return lin(u[1]);
    if (cat === "temp") return { c: { to: (v) => v, from: (v) => v }, f: { to: (v) => ((v - 32) * 5) / 9, from: (v) => (v * 9) / 5 + 32 }, k: { to: (v) => v - 273.15, from: (v) => v + 273.15 } }[unit];
    if (cat === "fuel") return { kml: { to: (v) => v, from: (v) => v }, l100: { to: (v) => 100 / v, from: (v) => 100 / v }, mpgus: { to: (v) => v * 0.425143707, from: (v) => v / 0.425143707 }, mpguk: { to: (v) => v * 0.354006189, from: (v) => v / 0.354006189 } }[unit];
  }
  const convert = (cat, v, a, b) => conv(cat, b).from(conv(cat, a).to(v));
  function show(n) {
    if (!isFinite(n)) return "—";
    if (n === 0) return "0";
    const a = Math.abs(n);
    if (a >= 1e15 || a < 1e-6) return n.toExponential(6).replace(/\.?0+e/, "e");
    return (+n.toPrecision(10)).toLocaleString(undefined, { maximumFractionDigits: 10 });
  }
  const plain = (n) => (!isFinite(n) ? "" : Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-6 && n !== 0) ? n.toExponential(6) : String(+n.toPrecision(10)));
  const parseNum = (s) => { s = String(s).trim().replace(/\s/g, ""); if (/^-?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else if (/^-?\d{1,3}(,\d{3}){2,}$/.test(s)) s = s.replace(/,/g, ""); else if (/^-?\d{1,3}(\.\d{3}){2,}$/.test(s)) s = s.replace(/\./g, ""); else s = s.replace(/,/g, s.includes(".") ? "" : "."); const v = parseFloat(s); return isFinite(v) ? v : NaN; };

  let state = TV.load(KEY, null) || {};
  state = { cat: "length", u1: "ft", u2: "cm", v: "1", ...state };
  if (!U[state.cat]) state = { cat: "length", u1: "ft", u2: "cm", v: "1" };
  const save = () => TV.save(KEY, state);
  $("cats").innerHTML = Object.entries(U).map(([k, c]) => `<button type="button" class="tv-chip" data-cat="${k}">${c.name}</button>`).join("");
  function fillUnits() {
    const opts = Object.entries(U[state.cat].units).map(([k, u]) => `<option value="${k}">${u[0]} (${k.replace(/^uk/, "UK ").replace(/2$/, "²").replace(/3$/, "³")})</option>`).join("");
    $("u1").innerHTML = opts; $("u2").innerHTML = opts;
    const keys = Object.keys(U[state.cat].units);
    if (!keys.includes(state.u1)) state.u1 = keys[0];
    if (!keys.includes(state.u2)) state.u2 = keys[1] || keys[0];
    $("u1").value = state.u1; $("u2").value = state.u2;
    $("cats").querySelectorAll("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === state.cat));
  }
  function calc(from) {
    const cat = state.cat;
    if (from === 2) {
      const v = parseNum($("v2").value);
      $("v1").value = isFinite(v) ? plain(convert(cat, v, state.u2, state.u1)) : "";
      state.v = $("v1").value;
    } else {
      const v = parseNum($("v1").value);
      $("v2").value = isFinite(v) ? plain(convert(cat, v, state.u1, state.u2)) : "";
      state.v = $("v1").value;
    }
    const v = parseNum($("v1").value);
    const one = convert(cat, 1, state.u1, state.u2);
    $("formula").textContent = U[cat].units[state.u1][1] != null && U[cat].units[state.u2][1] != null ? `1 ${state.u1} = ${show(one)} ${state.u2}` : cat === "temp" ? { cf: "°F = °C × 9/5 + 32", fc: "°C = (°F − 32) × 5/9", ck: "K = °C + 273.15", kc: "°C = K − 273.15", fk: "K = (°F − 32) × 5/9 + 273.15", kf: "°F = (K − 273.15) × 9/5 + 32" }[state.u1 + state.u2] || "" : "";
    $("all").innerHTML = Object.entries(U[cat].units).map(([k, u]) => `<tr data-u="${k}" class="${k === state.u2 ? "on" : ""}"><td>${u[0]}</td><td>${isFinite(v) ? show(convert(cat, v, state.u1, k)) + " " + k.replace(/^uk/, "UK ") : "—"}</td></tr>`).join("");
    save();
  }
  $("cats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { state.cat = b.dataset.cat; fillUnits(); calc(1); } });
  $("v1").addEventListener("input", () => calc(1));
  $("v2").addEventListener("input", () => calc(2));
  $("u1").addEventListener("change", () => { state.u1 = $("u1").value; calc(1); });
  $("u2").addEventListener("change", () => { state.u2 = $("u2").value; calc(1); });
  $("swap").addEventListener("click", () => { [state.u1, state.u2] = [state.u2, state.u1]; $("u1").value = state.u1; $("u2").value = state.u2; calc(1); });
  $("all").addEventListener("click", (e) => { const r = e.target.closest("[data-u]"); if (r) { state.u2 = r.dataset.u; $("u2").value = state.u2; calc(1); } });

  /* "5 ft to cm" */
  const ALIAS = {};
  Object.entries(U).forEach(([cat, c]) => Object.entries(c.units).forEach(([k, u]) => {
    new Set([k, ...u[2].split(" ")].map((x) => x.toLowerCase())).forEach((x) => { (ALIAS[x] = ALIAS[x] || []).push({ cat, k }); });
  }));
  const lookup = (x) => ALIAS[x.toLowerCase()] || [];
  function ask() {
    const q = $("ask").value.trim();
    if (!q) { $("askOut").textContent = ""; return; }
    const m = q.match(/^(-?[\d.,]+(?:e-?\d+)?)\s*([^\s\d][^\s]*?)\s+(?:to|in|into|->|=|naar)\s+([^\s]+)$/i);
    if (!m) { $("askOut").innerHTML = `<span class="tv-small">Type it like: 12 kg to lb</span>`; return; }
    const v = parseNum(m[1]);
    const A = lookup(m[2]), B = lookup(m[3]);
    let pair = null;
    A.forEach((a) => B.forEach((b) => { if (!pair && a.cat === b.cat) pair = [a, b]; }));
    if (!pair || !isFinite(v)) { $("askOut").innerHTML = `<span class="tv-small">I don't know how to convert “${esc(m[2])}” to “${esc(m[3])}”.</span>`; return; }
    const r = convert(pair[0].cat, v, pair[0].k, pair[1].k);
    $("askOut").innerHTML = `${show(v)} ${esc(U[pair[0].cat].units[pair[0].k][0])} = <b>${show(r)} ${esc(pair[1].k)}</b>`;
    return pair;
  }
  $("ask").addEventListener("input", ask);
  $("askForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = ask();
    if (!p) return;
    const m = $("ask").value.match(/^(-?[\d.,]+(?:e-?\d+)?)/);
    state.cat = p[0].cat; state.u1 = p[0].k; state.u2 = p[1].k;
    fillUnits(); $("v1").value = m[1]; calc(1);
  });
  window.TropUnits = { convert };
  fillUnits();
  $("v1").value = state.v || "1";
  calc(1);
})();
