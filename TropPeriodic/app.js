/* TropPeriodic — Periodic table and molar mass. Data stays in this browser (localStorage "tropperiodic.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropperiodic.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const RAW = "H Hydrogen 1.008|He Helium 4.0026|Li Lithium 6.94|Be Beryllium 9.0122|B Boron 10.81|C Carbon 12.011|N Nitrogen 14.007|O Oxygen 15.999|F Fluorine 18.998|Ne Neon 20.180|Na Sodium 22.990|Mg Magnesium 24.305|Al Aluminium 26.982|Si Silicon 28.085|P Phosphorus 30.974|S Sulfur 32.06|Cl Chlorine 35.45|Ar Argon 39.948|K Potassium 39.098|Ca Calcium 40.078|Sc Scandium 44.956|Ti Titanium 47.867|V Vanadium 50.942|Cr Chromium 51.996|Mn Manganese 54.938|Fe Iron 55.845|Co Cobalt 58.933|Ni Nickel 58.693|Cu Copper 63.546|Zn Zinc 65.38|Ga Gallium 69.723|Ge Germanium 72.630|As Arsenic 74.922|Se Selenium 78.971|Br Bromine 79.904|Kr Krypton 83.798|Rb Rubidium 85.468|Sr Strontium 87.62|Y Yttrium 88.906|Zr Zirconium 91.224|Nb Niobium 92.906|Mo Molybdenum 95.95|Tc Technetium 98|Ru Ruthenium 101.07|Rh Rhodium 102.91|Pd Palladium 106.42|Ag Silver 107.87|Cd Cadmium 112.41|In Indium 114.82|Sn Tin 118.71|Sb Antimony 121.76|Te Tellurium 127.60|I Iodine 126.90|Xe Xenon 131.29|Cs Caesium 132.91|Ba Barium 137.33|La Lanthanum 138.91|Ce Cerium 140.12|Pr Praseodymium 140.91|Nd Neodymium 144.24|Pm Promethium 145|Sm Samarium 150.36|Eu Europium 151.96|Gd Gadolinium 157.25|Tb Terbium 158.93|Dy Dysprosium 162.50|Ho Holmium 164.93|Er Erbium 167.26|Tm Thulium 168.93|Yb Ytterbium 173.05|Lu Lutetium 174.97|Hf Hafnium 178.49|Ta Tantalum 180.95|W Tungsten 183.84|Re Rhenium 186.21|Os Osmium 190.23|Ir Iridium 192.22|Pt Platinum 195.08|Au Gold 196.97|Hg Mercury 200.59|Tl Thallium 204.38|Pb Lead 207.2|Bi Bismuth 208.98|Po Polonium 209|At Astatine 210|Rn Radon 222|Fr Francium 223|Ra Radium 226|Ac Actinium 227|Th Thorium 232.04|Pa Protactinium 231.04|U Uranium 238.03|Np Neptunium 237|Pu Plutonium 244|Am Americium 243|Cm Curium 247|Bk Berkelium 247|Cf Californium 251|Es Einsteinium 252|Fm Fermium 257|Md Mendelevium 258|No Nobelium 259|Lr Lawrencium 266|Rf Rutherfordium 267|Db Dubnium 268|Sg Seaborgium 269|Bh Bohrium 270|Hs Hassium 277|Mt Meitnerium 278|Ds Darmstadtium 281|Rg Roentgenium 282|Cn Copernicium 285|Nh Nihonium 286|Fl Flerovium 289|Mc Moscovium 290|Lv Livermorium 293|Ts Tennessine 294|Og Oganesson 294";
  const CATS = { alkali: ["Alkali metal", "#ffb4a2"], alkaline: ["Alkaline earth metal", "#ffd8a8"], transition: ["Transition metal", "#ffe9a8"], post: ["Post-transition metal", "#c8e6c9"], metalloid: ["Metalloid", "#b2dfdb"], nonmetal: ["Reactive nonmetal", "#b3e5fc"], halogen: ["Halogen", "#a5d6ff"], noble: ["Noble gas", "#d1c4e9"], lanthanide: ["Lanthanide", "#f8bbd0"], actinide: ["Actinide", "#e1bee7"], unknown: ["Unknown properties", "#e0e0e0"] };
  const E = RAW.split("|").map((x, i) => { const [s, n, m] = x.split(" "); return { z: i + 1, s, n, m: +m, synthetic: !m.includes(".") }; });
  function cat(z) {
    if ([3, 11, 19, 37, 55, 87].includes(z)) return "alkali";
    if ([4, 12, 20, 38, 56, 88].includes(z)) return "alkaline";
    if (z >= 57 && z <= 71) return "lanthanide";
    if (z >= 89 && z <= 103) return "actinide";
    if ([5, 14, 32, 33, 51, 52].includes(z)) return "metalloid";
    if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return "nonmetal";
    if ([9, 17, 35, 53].includes(z)) return "halogen";
    if ([2, 10, 18, 36, 54, 86].includes(z)) return "noble";
    if ([13, 31, 49, 50, 81, 82, 83, 84].includes(z)) return "post";
    if (z >= 109) return "unknown";
    if ([85].includes(z)) return "halogen";
    return "transition";
  }
  function pos(z) { // [row, col] in an 18-column table, f-block in rows 9 and 10
    if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
    const P = [[3, 10, 2], [11, 18, 3], [19, 36, 4], [37, 54, 5], [55, 86, 6], [87, 118, 7]];
    if (z >= 57 && z <= 71) return [9, z - 57 + 3];
    if (z >= 89 && z <= 103) return [10, z - 89 + 3];
    for (const [a, b, row] of P) if (z >= a && z <= b) {
      const k = z - a;
      if (row <= 3) return [row, k < 2 ? k + 1 : k + 11];
      if (row <= 5) return [row, k + 1];
      if (k < 2) return [row, k + 1];
      return [row, z - a - 14 + 1];
    }
  }
  function period(z) { return [2, 10, 18, 36, 54, 86, 118].findIndex((b) => z <= b) + 1; }
  function group(z) { if ((z >= 57 && z <= 71) || (z >= 89 && z <= 103)) return "f-block"; return pos(z)[1]; }
  E.forEach((e) => { e.cat = cat(e.z); e.pos = pos(e.z); });
  let sel = 26, filter = "";
  function render() {
    const q = $("q").value.trim().toLowerCase();
    let h = "";
    const cells = {};
    E.forEach((e) => { cells[e.pos.join(",")] = e; });
    for (let r = 1; r <= 10; r++) {
      if (r === 8) { h += `<div style="grid-column:1/-1;height:8px"></div>`; continue; }
      for (let c = 1; c <= 18; c++) {
        const e = cells[`${r},${c}`];
        if (e) {
          const match = (!q || e.n.toLowerCase().includes(q) || e.s.toLowerCase() === q || String(e.z) === q) && (!filter || e.cat === filter);
          h += `<button type="button" class="el ${match ? "" : "dim"}" data-z="${e.z}" aria-pressed="${e.z === sel}" style="background:${CATS[e.cat][1]}" title="${e.n}"><small>${e.z}</small><b>${e.s}</b></button>`;
        } else if ((r === 6 || r === 7) && c === 3) h += `<span class="ph">${r === 6 ? "57–71" : "89–103"}</span>`;
        else h += `<span></span>`;
      }
    }
    $("pt").innerHTML = h;
    $("legend").innerHTML = Object.entries(CATS).map(([k, [n, c]]) => `<button type="button" data-cat="${k}" aria-pressed="${filter === k}"><i style="background:${c}"></i>${n}</button>`).join("");
    info();
  }
  function info() {
    const e = E[sel - 1];
    $("info").innerHTML = `<div class="info"><div class="bigel" style="background:${CATS[e.cat][1]}"><small>${e.z}</small><b>${e.s}</b></div><div><h2 style="margin:0">${e.n}</h2><div class="tv-muted">${CATS[e.cat][0]}</div></div></div>
      <div class="facts" style="margin-top:14px"><div><span>Atomic number</span><br><b>${e.z}</b></div><div><span>Atomic mass</span><br><b>${e.m}${e.synthetic ? " (most stable isotope)" : ""} u</b></div><div><span>Period</span><br><b>${period(e.z)}</b></div><div><span>Group</span><br><b>${group(e.z)}</b></div></div>
      <div class="tv-row" style="margin-top:12px"><button class="tv-btn tv-btn--sm" type="button" id="addMM">Add ${e.s} to the formula</button><a class="tv-btn tv-btn--sm tv-btn--ghost" href="https://en.wikipedia.org/wiki/${encodeURIComponent(e.n)}" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a></div>`;
  }
  $("pt").addEventListener("click", (e) => { const b = e.target.closest("[data-z]"); if (b) { sel = +b.dataset.z; render(); } });
  $("legend").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { filter = filter === b.dataset.cat ? "" : b.dataset.cat; render(); } });
  $("q").addEventListener("input", () => { const q = $("q").value.trim().toLowerCase(); const m = E.find((e) => e.s.toLowerCase() === q || e.n.toLowerCase() === q || String(e.z) === q); if (m) sel = m.z; render(); });
  $("info").addEventListener("click", (e) => { if (e.target.id === "addMM") { $("formula").value += E[sel - 1].s; mm(); } });

  /* molar mass: formula parser with brackets and hydrates */
  const BY = Object.fromEntries(E.map((e) => [e.s, e]));
  function parse(f) {
    const parts = f.replace(/\s/g, "").split(/[·.*•]/).filter(Boolean);
    const total = {};
    parts.forEach((part) => {
      let mult = 1;
      const m = part.match(/^(\d+)(.*)$/);
      if (m) { mult = +m[1]; part = m[2]; }
      const counts = group1(part);
      Object.entries(counts).forEach(([k, v]) => { total[k] = (total[k] || 0) + v * mult; });
    });
    return total;
  }
  function group1(s) {
    const stack = [{}];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === "(" || c === "[") { stack.push({}); i++; continue; }
      if (c === ")" || c === "]") {
        if (stack.length < 2) throw new Error("Unmatched bracket");
        const top = stack.pop(); i++;
        let n = ""; while (/\d/.test(s[i] || "")) n += s[i++];
        const k = n ? +n : 1;
        Object.entries(top).forEach(([el, v]) => { stack[stack.length - 1][el] = (stack[stack.length - 1][el] || 0) + v * k; });
        continue;
      }
      const m = s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
      if (!m) throw new Error(`Can't read “${s.slice(i, i + 3)}”`);
      if (!BY[m[1]]) throw new Error(`Unknown element: ${m[1]}`);
      const k = m[2] ? +m[2] : 1;
      stack[stack.length - 1][m[1]] = (stack[stack.length - 1][m[1]] || 0) + k;
      i += m[0].length;
    }
    if (stack.length !== 1) throw new Error("Missing a closing bracket");
    return stack[0];
  }
  function mm() {
    const f = $("formula").value.trim();
    if (!f) { $("mmout").textContent = ""; $("mmtab").innerHTML = ""; return; }
    try {
      const c = parse(f);
      const total = Object.entries(c).reduce((a, [el, n]) => a + BY[el].m * n, 0);
      if (!total) throw new Error("Type a formula");
      $("mmout").textContent = `${total.toFixed(3)} g/mol`;
      $("mmtab").innerHTML = `<tr><th>Element</th><th>Atoms</th><th>Mass</th><th>% of mass</th></tr>` + Object.entries(c).map(([el, n]) => `<tr><td>${BY[el].n} (${el})</td><td>${n}</td><td>${(BY[el].m * n).toFixed(3)}</td><td>${((BY[el].m * n * 100) / total).toFixed(2)}%</td></tr>`).join("");
    } catch (err) { $("mmout").innerHTML = `<span style="font-size:15px;color:var(--tv-danger)">${esc(err.message)}</span>`; $("mmtab").innerHTML = ""; }
  }
  $("formula").addEventListener("input", mm);
  window.TropPeriodic = { E, parse, mass: (f) => Object.entries(parse(f)).reduce((a, [el, n]) => a + BY[el].m * n, 0) };
  render(); mm();
})();
