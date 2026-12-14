/* TropStats — Mean, median and more. Data stays in this browser (localStorage "tropstats.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropstats.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  let state = TV.load(KEY, null) || {};
  state = { src: "", sample: true, bins: 0, ...state };
  const save = () => TV.save(KEY, state);
  const SAMPLE = "Hours studied, score\n1 52\n2 55\n2 61\n3 60\n4 68\n4 70\n5 73\n6 79\n6 77\n7 85\n8 88\n9 92";
  const toNum = (t) => { t = t.trim().replace(/[€$£%]/g, ""); if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "").replace(",", "."); else if (/^-?\d+,\d+$/.test(t)) t = t.replace(",", "."); else t = t.replace(/,/g, ""); const v = parseFloat(t); return isFinite(v) && /^-?[\d.]+(e-?\d+)?$/i.test(t) ? v : NaN; };
  function parse(src) {
    const lines = src.split(/\n/).map((l) => l.trim()).filter(Boolean);
    // two columns if most lines have exactly two numbers (tab, space or ; separated)
    const pairs = lines.map((l) => l.split(/[\t;]+|\s+|,\s+/).map(toNum).filter((v) => !isNaN(v)));
    const two = pairs.filter((p) => p.length === 2).length >= Math.max(3, lines.length * 0.7);
    if (two) { const xy = pairs.filter((p) => p.length === 2); return { xs: xy.map((p) => p[0]), ys: xy.map((p) => p[1]), vals: xy.map((p) => p[1]) }; }
    const vals = src.split(/[\s,;|]+/).map(toNum).filter((v) => !isNaN(v));
    return { vals };
  }
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  function quantile(sorted, q) { const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos); return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo); }
  function describe(v, sample) {
    const n = v.length, s = [...v].sort((a, b) => a - b), mean = sum(v) / n;
    const ss = sum(v.map((x) => (x - mean) ** 2));
    const variance = n > 1 ? ss / (sample ? n - 1 : n) : 0;
    const counts = new Map(); v.forEach((x) => counts.set(x, (counts.get(x) || 0) + 1));
    const maxC = Math.max(...counts.values());
    const modes = maxC > 1 ? [...counts].filter(([, c]) => c === maxC).map(([x]) => x).sort((a, b) => a - b) : [];
    const q1 = quantile(s, 0.25), q3 = quantile(s, 0.75), iqr = q3 - q1;
    const sd = Math.sqrt(variance);
    const skew = n > 2 && sd ? sum(v.map((x) => ((x - mean) / sd) ** 3)) / n : 0;
    return { n, sum: sum(v), mean, median: quantile(s, 0.5), modes, min: s[0], max: s[n - 1], range: s[n - 1] - s[0], variance, sd, q1, q3, iqr, sorted: s, skew, outliers: v.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr), se: sd / Math.sqrt(n) };
  }
  const f = (x, d = 4) => (isFinite(x) ? (+x.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d }) : "—");
  function render() {
    const p = parse(state.src);
    const v = p.vals;
    $("parsed").textContent = v.length ? `${v.length} numbers found${p.xs ? " in two columns (using the second for the stats)" : ""}` : "No numbers yet.";
    if (!v.length) { $("stats").innerHTML = ""; $("hist").innerHTML = ""; $("box").innerHTML = ""; $("outl").textContent = ""; $("regCard").hidden = true; return; }
    const d = describe(v, state.sample);
    $("stats").innerHTML = [["Count", d.n], ["Mean (average)", f(d.mean)], ["Median", f(d.median)], ["Mode", d.modes.length ? d.modes.map((x) => f(x)).join(", ") : "none"], ["Std deviation", f(d.sd)], ["Variance", f(d.variance)], ["Minimum", f(d.min)], ["Maximum", f(d.max)], ["Range", f(d.range)], ["Q1 (25%)", f(d.q1)], ["Q3 (75%)", f(d.q3)], ["IQR", f(d.iqr)], ["Sum", f(d.sum)], ["Std error", f(d.se)], ["Skew", f(d.skew, 3)]].map(([k, x]) => `<div><span>${k}</span><b>${x}</b></div>`).join("");
    // histogram
    const bins = state.bins || Math.max(3, Math.min(20, Math.ceil(Math.log2(d.n) + 1)));
    $("bins").value = bins;
    const lo = d.min, hi = d.max === d.min ? d.min + 1 : d.max, w = (hi - lo) / bins;
    const counts = Array(bins).fill(0);
    v.forEach((x) => { counts[Math.min(bins - 1, Math.floor((x - lo) / w))]++; });
    const mc = Math.max(...counts);
    const bw = 600 / bins;
    $("hist").innerHTML = counts.map((c, i) => `<g><rect x="${i * bw + 2}" y="${200 - (c / mc) * 180}" width="${bw - 4}" height="${(c / mc) * 180}" rx="4" fill="var(--tv-accent)"><title>${f(lo + i * w, 3)} – ${f(lo + (i + 1) * w, 3)}: ${c}</title></rect>${c ? `<text x="${i * bw + bw / 2}" y="${195 - (c / mc) * 180}" text-anchor="middle" font-size="12" fill="var(--tv-text-2)">${c}</text>` : ""}</g>`).join("") + `<text x="2" y="216" font-size="11" fill="var(--tv-text-3)">${f(lo, 3)}</text><text x="598" y="216" text-anchor="end" font-size="11" fill="var(--tv-text-3)">${f(hi, 3)}</text>`;
    // box plot
    const X = (x) => 20 + ((x - d.min) / (d.range || 1)) * 560;
    const wl = Math.max(d.min, d.q1 - 1.5 * d.iqr), wh = Math.min(d.max, d.q3 + 1.5 * d.iqr);
    const inl = d.sorted.filter((x) => x >= d.q1 - 1.5 * d.iqr && x <= d.q3 + 1.5 * d.iqr);
    const wl2 = inl[0] ?? wl, wh2 = inl[inl.length - 1] ?? wh;
    $("box").innerHTML = `<line x1="${X(wl2)}" x2="${X(d.q1)}" y1="40" y2="40" stroke="var(--tv-text-2)" stroke-width="2"/><line x1="${X(d.q3)}" x2="${X(wh2)}" y1="40" y2="40" stroke="var(--tv-text-2)" stroke-width="2"/><line x1="${X(wl2)}" x2="${X(wl2)}" y1="28" y2="52" stroke="var(--tv-text-2)" stroke-width="2"/><line x1="${X(wh2)}" x2="${X(wh2)}" y1="28" y2="52" stroke="var(--tv-text-2)" stroke-width="2"/><rect x="${X(d.q1)}" y="20" width="${Math.max(1, X(d.q3) - X(d.q1))}" height="40" rx="6" fill="var(--tv-accent-soft)" stroke="var(--tv-accent)" stroke-width="2"/><line x1="${X(d.median)}" x2="${X(d.median)}" y1="20" y2="60" stroke="var(--tv-accent)" stroke-width="3"/>${d.outliers.map((o) => `<circle cx="${X(o)}" cy="40" r="4" fill="var(--tv-danger)"><title>${o}</title></circle>`).join("")}<text x="${X(d.min)}" y="82" font-size="11" fill="var(--tv-text-3)" text-anchor="start">${f(d.min, 3)}</text><text x="${X(d.median)}" y="82" font-size="11" fill="var(--tv-text-2)" text-anchor="middle">median ${f(d.median, 3)}</text><text x="${X(d.max)}" y="82" font-size="11" fill="var(--tv-text-3)" text-anchor="end">${f(d.max, 3)}</text>`;
    $("outl").textContent = d.outliers.length ? `Possible outliers (more than 1.5 × IQR from the box): ${d.outliers.map((x) => f(x)).join(", ")}` : "No outliers (1.5 × IQR rule).";
    // two columns
    if (p.xs && p.xs.length >= 3) {
      const xs = p.xs, ys = p.ys, n = xs.length, mx = sum(xs) / n, my = sum(ys) / n;
      const sxy = sum(xs.map((x, i) => (x - mx) * (ys[i] - my))), sxx = sum(xs.map((x) => (x - mx) ** 2)), syy = sum(ys.map((y) => (y - my) ** 2));
      const b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy);
      const strength = Math.abs(r) > 0.8 ? "strong" : Math.abs(r) > 0.5 ? "moderate" : Math.abs(r) > 0.3 ? "weak" : "very weak or none";
      $("regCard").hidden = false;
      $("reg").innerHTML = [["Pairs", n], ["Correlation r", f(r, 4)], ["R²", f(r * r, 4)], ["Trend line", `y = ${f(b, 4)}x ${a < 0 ? "−" : "+"} ${f(Math.abs(a), 4)}`], ["Relationship", `${strength}, ${r >= 0 ? "positive" : "negative"}`]].map(([k, x]) => `<div><span>${k}</span><b style="font-size:15px">${x}</b></div>`).join("");
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const SX = (x) => 40 + ((x - minX) / ((maxX - minX) || 1)) * 540, SY = (y) => 270 - ((y - minY) / ((maxY - minY) || 1)) * 250;
      $("scatter").innerHTML = `<line x1="40" y1="270" x2="580" y2="270" stroke="var(--tv-line)"/><line x1="40" y1="20" x2="40" y2="270" stroke="var(--tv-line)"/>` + xs.map((x, i) => `<circle cx="${SX(x)}" cy="${SY(ys[i])}" r="5" fill="var(--tv-accent)"><title>(${x}, ${ys[i]})</title></circle>`).join("") + `<line x1="${SX(minX)}" y1="${SY(a + b * minX)}" x2="${SX(maxX)}" y2="${SY(a + b * maxX)}" stroke="var(--tv-warn)" stroke-width="2.5" stroke-dasharray="6 4"/><text x="40" y="290" font-size="11" fill="var(--tv-text-3)">${f(minX, 3)}</text><text x="580" y="290" text-anchor="end" font-size="11" fill="var(--tv-text-3)">${f(maxX, 3)}</text><text x="34" y="270" text-anchor="end" font-size="11" fill="var(--tv-text-3)">${f(minY, 3)}</text><text x="34" y="26" text-anchor="end" font-size="11" fill="var(--tv-text-3)">${f(maxY, 3)}</text>`;
    } else $("regCard").hidden = true;
  }
  $("src").value = state.src || SAMPLE; state.src = $("src").value;
  $("src").addEventListener("input", () => { state.src = $("src").value.slice(0, 500000); save(); render(); });
  $("sample").addEventListener("click", () => { $("src").value = SAMPLE; state.src = SAMPLE; save(); render(); });
  $("sample2").checked = state.sample;
  $("sample2").addEventListener("change", (e) => { state.sample = e.target.checked; save(); render(); });
  $("bins").addEventListener("change", () => { state.bins = Math.max(2, Math.min(50, +$("bins").value || 0)); save(); render(); });
  window.TropStats = { describe, parse };
  render();
})();
