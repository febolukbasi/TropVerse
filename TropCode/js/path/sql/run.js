/* One run of a SQL script. Shared by the browser worker and the Node checker. */
(function (root) {
"use strict";
const MAX_ROWS = 200;
function all(db, sql) {
  const sets = [];
  for (const st of db.iterateStatements(sql)) {
    const cols = st.getColumnNames(), rows = [];
    let more = 0;
    while (st.step()) { if (rows.length < MAX_ROWS) rows.push(st.get()); else if (++more > 100000) throw new Error("That query returns far too many rows. Is a recursive query missing its stop rule?"); }
    if (cols.length) sets.push({ cols, rows, more, sql: st.getSQL() });
  }
  return sets;
}
root.runSql = function (SQL, setup, sql, probe) {
  const db = new SQL.Database();
  const res = { sets: [], error: "", changes: 0, probe: null };
  try {
    db.run("PRAGMA foreign_keys = ON;" + (setup || ""));
    const before = db.exec("SELECT total_changes()")[0].values[0][0];
    try { res.sets = all(db, sql || ""); }
    catch (e) { res.error = String(e && e.message || e); }
    res.changes = db.exec("SELECT total_changes()")[0].values[0][0] - before;
    if (probe && !res.error) {
      try { res.probe = all(db, probe); }
      catch (e) { res.probeError = String(e && e.message || e); }
    }
  } finally { db.close(); }
  return res;
};
})(typeof self !== "undefined" ? self : globalThis);
