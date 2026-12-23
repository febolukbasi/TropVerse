/* SQL for the learning path: real SQLite in a worker (path/sql/). A check compares what the learner's
   script returns, or leaves in the database, with what the model solution does. Each check is [label, spec]:
   spec.ref    model script (filled in by the unit files)
   spec.at     which result table to compare (default: the last one)
   spec.probe  a query run after the script, to look at what it changed
   spec.use    a pattern the learner's code must contain, with spec.say as the message
   spec.names  true when the column names matter */
(function () {
"use strict";
const P = window.TropPath = window.TropPath || {};
let worker = null, seq = 0;
const waiting = new Map();
function stop(message) {
  if (worker) worker.terminate();
  worker = null;
  for (const [, done] of waiting) done({ fatal: message });
  waiting.clear();
}
function start() {
  worker = new Worker("js/path/sql/worker.js");
  worker.onmessage = e => { const done = waiting.get(e.data.id); if (done) { waiting.delete(e.data.id); done(e.data.out); } };
  worker.onerror = () => stop("The database couldn't load. Check your connection and try again.");
}
function run(jobs) {
  if (!worker) start();
  return new Promise(resolve => {
    const id = ++seq;
    const timer = setTimeout(() => stop("This took too long, so it was stopped. Is a recursive query missing its stop rule?"), 20000);
    waiting.set(id, out => { clearTimeout(timer); resolve(out); });
    worker.postMessage({ id, jobs });
  });
}

const dbOf = name => (window.TropSql && window.TropSql.dbs[name]) || null;
const setupOf = name => (name ? window.TropSql.setup(name) : "");
const bare = code => String(code || "").replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, " ").replace(/'(?:[^']|'')*'/g, "''");

async function runChecks(item, code, checks) {
  const setup = setupOf(item.db);
  const jobs = [];
  for (const [, spec] of checks) jobs.push({ setup, sql: code, probe: spec.probe }, { setup, sql: spec.ref, probe: spec.probe });
  const out = await run(jobs);
  return checks.map(([label, spec], i) => Object.assign({ label }, out.fatal ? { ok: false, msg: out.fatal } : judge(spec, code, out[2 * i], out[2 * i + 1])));
}
function judge(spec, code, mine, ref) {
  const no = msg => ({ ok: false, msg });
  if (mine.error) return no("SQL error: " + mine.error);
  if (spec.use && !spec.use.test(bare(code))) return no(spec.say);
  if (spec.probe) {
    if (mine.probeError) return no("Looking at your database afterwards failed: " + mine.probeError);
    return compare(ref.probe[0], mine.probe[0], true, false, "What is in the database");
  }
  const at = spec.at == null ? -1 : spec.at;
  const want = ref.sets.at(at), got = mine.sets.at(at);
  if (!want) return no("This check is broken: the model answer has no result (" + (ref.error || "no table") + ").");
  if (!got) return no(mine.sets.length ? "I expected " + ref.sets.length + " result tables, but your script shows " + mine.sets.length + "." : "Your script didn't show a result. Write a query that starts with SELECT.");
  const ordered = /\border\s+by\b/i.test(want.sql.replace(/over\s*\([^)]*\)/gi, ""));
  return compare(want, got, ordered, !!spec.names, "Your result");
}
const norm = v => typeof v === "number" ? String(Math.round(v * 1e9) / 1e9) : v === null ? "\u0000NULL" : "s" + v;
function compare(want, got, ordered, names, what) {
  const no = msg => ({ ok: false, msg });
  if (!want || !got) return want === got ? { ok: true } : no(what + " is missing.");
  if (got.cols.length !== want.cols.length) return no(what + " should have " + want.cols.length + " column" + (want.cols.length === 1 ? "" : "s") + ", but it has " + got.cols.length + ".");
  if (names && got.cols.join().toLowerCase() !== want.cols.join().toLowerCase()) return no("The columns should be called " + want.cols.join(", ") + ".");
  if (got.rows.length !== want.rows.length) return no(what + " should have " + want.rows.length + " row" + (want.rows.length === 1 ? "" : "s") + ", but it has " + got.rows.length + ".");
  const key = r => r.map(norm).join("\u0001");
  const a = want.rows.map(key), b = got.rows.map(key);
  if (!ordered) { a.sort(); b.sort(); }
  const i = a.findIndex((x, n) => x !== b[n]);
  if (i < 0) return { ok: true };
  const sortedA = a.slice().sort().join("\u0002"), sortedB = b.slice().sort().join("\u0002");
  if (ordered && sortedA === sortedB) return no("The right rows, but in the wrong order.");
  return no(ordered ? "Row " + (i + 1) + " isn't what I expected." : "Some values aren't what I expected.");
}

/* ---------- showing results ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cell = v => v === null ? '<td class="null">NULL</td>' : `<td${typeof v === "number" ? ' class="num"' : ""}>${esc(v)}</td>`;
const table = (cols, rows) => `<div class="sq-scroll" translate="no"><table class="sq"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(cell).join("")}</tr>`).join("") : `<tr><td class="null" colspan="${cols.length}">no rows</td></tr>`}</tbody></table></div>`;
/* the tables of a sample database, as a fold-out */
function tables(name, open) {
  const db = dbOf(name);
  if (!db) return "";
  const list = Object.entries(db);
  return `<details class="sq-db"${open ? " open" : ""}><summary>The tables you're working with: ${list.map(([t]) => `<code>${esc(t)}</code>`).join(" ")}</summary>${list.map(([t, d]) => `<div class="previewlab">${esc(t)}</div>${table(d.cols.map(c => c.split(" ")[0]), d.rows)}`).join("")}</details>`;
}
let turn = 0;
async function live(item, code, frameBox, consoleBox) {
  const mine = ++turn;
  frameBox.classList.add("hidden");
  const note = (text, err) => { consoleBox.textContent = ""; consoleBox.classList.remove("hidden"); const d = document.createElement("div"); d.textContent = text; if (err) d.className = "err"; consoleBox.appendChild(d); };
  note("Running…");
  const out = await run([{ setup: setupOf(item.db), sql: code }]);
  if (mine !== turn && !consoleBox.isConnected) return;
  if (out.fatal) return note(out.fatal, true);
  const r = out[0];
  frameBox.innerHTML = r.sets.map(s => table(s.cols, s.rows) + (s.more ? `<p class="status">…and ${s.more} more rows</p>` : "")).join("");
  frameBox.classList.toggle("hidden", !r.sets.length);
  if (r.error) return note("SQL error: " + r.error, true);
  if (r.changes) return note(r.changes + " row" + (r.changes === 1 ? "" : "s") + " changed. Every run starts again with fresh tables.");
  if (!r.sets.length) return note("Done. There is nothing to show: add a SELECT to look at your tables.");
  consoleBox.textContent = ""; consoleBox.classList.add("hidden");
}
P.sql = { runChecks, live, tables, run };
})();
