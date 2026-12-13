/* TropFit — local storage (IndexedDB, with an in-memory fallback) */
(function () {
  'use strict';
  const TF = (window.TF = window.TF || {});
  const DB = 'tropfit', VERSION = 1, STORES = ['items', 'outfits'];
  const mem = { items: new Map(), outfits: new Map() };
  const api = { memory: false };
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      let req;
      try { req = indexedDB.open(DB, VERSION); } catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        STORES.forEach((s) => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((err) => {
      api.memory = true;
      console.warn('TropFit: IndexedDB unavailable, data will only last for this visit.', err);
      return null;
    });
    return dbp;
  }

  function run(db, store, mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      let out;
      if (req) req.onsuccess = () => { out = req.result; };
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
    });
  }

  api.getAll = async (s) => {
    const db = await open();
    if (!db) return [...mem[s].values()];
    return (await run(db, s, 'readonly', (os) => os.getAll())) || [];
  };
  api.put = async (s, obj) => api.putMany(s, [obj]);
  api.putMany = async (s, arr) => {
    if (!arr.length) return;
    const db = await open();
    if (!db) { arr.forEach((o) => mem[s].set(o.id, o)); return; }
    await run(db, s, 'readwrite', (os) => { arr.forEach((o) => os.put(o)); });
  };
  api.del = async (s, id) => api.delMany(s, [id]);
  api.delMany = async (s, ids) => {
    if (!ids.length) return;
    const db = await open();
    if (!db) { ids.forEach((id) => mem[s].delete(id)); return; }
    await run(db, s, 'readwrite', (os) => { ids.forEach((id) => os.delete(id)); });
  };
  api.clear = async (s) => {
    const db = await open();
    if (!db) { mem[s].clear(); return; }
    await run(db, s, 'readwrite', (os) => { os.clear(); });
  };
  api.ready = open;

  TF.store = api;
})();
