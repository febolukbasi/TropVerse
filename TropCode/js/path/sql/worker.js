/* Runs SQL with SQLite (sql.js) off the main thread, so a runaway query can be stopped.
   Each run gets a fresh in-memory database: setup, then the learner's script, then an optional probe. */
importScripts("sql-wasm.js", "run.js");
const ready = initSqlJs({ locateFile: f => f });
onmessage = async e => {
  const { id, jobs } = e.data;
  let out;
  try { const SQL = await ready; out = jobs.map(j => runSql(SQL, j.setup, j.sql, j.probe)); }
  catch (err) { out = { fatal: String(err && err.message || err) }; }
  postMessage({ id, out });
};
