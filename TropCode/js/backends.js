/* TropCode storage backends.
   - claude:   when running as a Claude artifact (Claude accounts, shared database)
   - firebase: when TROP_CONFIG.firebase is set (Google / email sign-in, Firestore)
   - local:    default; several players on one device, saved in localStorage
   Every backend exposes: kind, me, canWrite, label, load(), save(state), subscribe(cb). */
(function () {
  "use strict";
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const clean = s => JSON.parse(JSON.stringify(s));

  async function sha(text) {
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("tropcode:" + text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    } catch (e) { return "plain:" + text; }
  }

  /* ---------- local ---------- */
  function localBackend() {
    const KEY = "tropcode:local";
    let store = lsGet(KEY);
    if (!store || typeof store !== "object" || !store.profiles) {
      store = { current: null, profiles: {}, pins: {} };
      const old = lsGet("tropcode:guest"); // progress from TropCode v1
      if (old && typeof old === "object" && old.xp) { const id = rid(); store.profiles[id] = old; store.current = id; }
      lsSet(KEY, store);
    }
    const subs = new Set();
    const others = () => { const o = {}; for (const [id, p] of Object.entries(store.profiles)) if (id !== store.current) o[id] = p; return o; };
    const emit = () => subs.forEach(cb => cb(others()));
    window.addEventListener("storage", e => { if (e.key === KEY) { store = lsGet(KEY) || store; emit(); } });
    return {
      kind: "local", canWrite: true, label: "Saved on this device",
      get me() { return store.current; },
      async load() { return store.current ? store.profiles[store.current] || null : null; },
      async save(state) {
        if (!store.current) return;
        store.profiles[store.current] = clean(state);
        if (!lsSet(KEY, store)) throw { code: "quota_exceeded" };
        emit();
      },
      subscribe(cb) { subs.add(cb); cb(others()); },
      list() { return Object.entries(store.profiles).map(([id, p]) => ({ id, handle: p.handle || "Player", color: p.color || 0, xp: p.xp || 0, locked: !!store.pins[id] })); },
      create(state, pinHash) { const id = rid(); store.profiles[id] = clean(state); if (pinHash) store.pins[id] = pinHash; store.current = id; lsSet(KEY, store); emit(); return id; },
      switchTo(id) { if (store.profiles[id]) { store.current = id; lsSet(KEY, store); emit(); } },
      remove(id) { delete store.profiles[id]; delete store.pins[id]; if (store.current === id) store.current = Object.keys(store.profiles)[0] || null; lsSet(KEY, store); emit(); },
      hasPin(id) { return !!store.pins[id]; },
      async checkPin(id, pin) { return !store.pins[id] || store.pins[id] === await sha(pin); },
      async setPin(id, pin) { if (pin) store.pins[id] = await sha(pin); else delete store.pins[id]; lsSet(KEY, store); },
      hash: sha,
    };
  }

  /* ---------- Claude artifact ---------- */
  async function claudeBackend() {
    if (!window.claude || typeof window.claude.use !== "function") return null;
    let user = null, db = null;
    try { user = await window.claude.use("user"); db = await window.claude.use("db"); } catch (e) { return null; }
    if (!user || !db) return null;
    const me = await user.id();
    if (!me) return null;
    const ref = db.collection("players").doc(me);
    let first;
    try { first = await Promise.race([ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000))]); }
    catch (e) { return null; }
    const can = await user.can("data.write");
    const be = {
      kind: "claude", me, canWrite: can !== false, label: "Signed in with Claude",
      async load() { return first && first.exists ? first.data() : null; },
      async save(state) {
        try { await ref.set(clean(state)); }
        catch (e) { if (e && e.code === "invalid_argument") be.canWrite = false; throw e; }
      },
      subscribe(cb) {
        db.collection("players").onSnapshot(qs => {
          const o = {};
          for (const d of qs.docs) if (d.id !== me && d.exists) { const v = d.data(); if (v && typeof v === "object") o[d.id] = v; }
          cb(o);
        }, () => {});
      },
      async suggestName() { try { return ((await user.name()) || "").split(" ")[0]; } catch (e) { return ""; } },
      async names(ids) { try { const ps = await user.profiles(ids); const o = {}; for (const id of ids) o[id] = (ps[id] && ps[id].name) || ""; return o; } catch (e) { return {}; } },
    };
    return be;
  }

  /* ---------- Firebase ---------- */
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Couldn't load " + src)); document.head.appendChild(s); });
  }
  async function firebaseBackend(cfg) {
    const V = "10.12.2", base = "https://www.gstatic.com/firebasejs/" + V + "/";
    await loadScript(base + "firebase-app-compat.js");
    await loadScript(base + "firebase-auth-compat.js");
    await loadScript(base + "firebase-firestore-compat.js");
    const fb = window.firebase;
    if (!fb.apps.length) fb.initializeApp(cfg);
    const auth = fb.auth(), fs = fb.firestore();
    let unsub = null;
    const be = {
      kind: "firebase", me: null, canWrite: true, label: "Signed in", email: "",
      async load() { const s = await fs.collection("players").doc(be.me).get(); return s.exists ? s.data() : null; },
      async save(state) { await fs.collection("players").doc(be.me).set(clean(state)); },
      subscribe(cb) {
        if (unsub) unsub();
        unsub = fs.collection("players").onSnapshot(qs => { const o = {}; qs.forEach(d => { if (d.id !== be.me) o[d.id] = d.data(); }); cb(o); }, () => {});
      },
      signInGoogle() { return auth.signInWithPopup(new fb.auth.GoogleAuthProvider()); },
      signInEmail(email, pw, create) { return create ? auth.createUserWithEmailAndPassword(email, pw) : auth.signInWithEmailAndPassword(email, pw); },
      resetPassword(email) { return auth.sendPasswordResetEmail(email); },
      signOut() { if (unsub) unsub(); return auth.signOut(); },
      onAuth(cb) { auth.onAuthStateChanged(u => { be.me = u ? u.uid : null; be.email = u ? (u.email || u.displayName || "") : ""; be.label = u ? "Signed in as " + be.email : "Signed out"; cb(u); }); },
      async suggestName() { const u = auth.currentUser; return u ? ((u.displayName || (u.email || "").split("@")[0] || "").split(" ")[0]) : ""; },
    };
    return be;
  }

  window.TropBackends = { localBackend, claudeBackend, firebaseBackend, rid };
})();
