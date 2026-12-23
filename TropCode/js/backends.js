/* TropCode storage backends.
   - claude:   when running as a Claude artifact (Claude accounts, shared database)
   - firebase: when TROP_CONFIG.firebase is set (Google / email sign-in, Firestore)
   - local:    default; one save on this device, which assets/cloud.js also keeps in your TropVerse account
   Every backend exposes: kind, me, canWrite, label, load(), save(state), subscribe(cb). */
(function () {
  "use strict";
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const clean = s => JSON.parse(JSON.stringify(s));

  /* ---------- this device, and your TropVerse account ----------
     One save, in "tropcode.v1". Signed in to TropVerse, assets/cloud.js keeps it the same on all your devices.
     "tropcode:local" holds the players from before (there were several per device). It is kept as a backup. */
  const hasProgress = s => !!s && (s.xp > 0 || s.runs > 0 || (Array.isArray(s.friends) && s.friends.length > 0) ||
    ["s", "r", "read", "path", "proj", "pages", "daily", "mbest", "lbest", "ach", "review"].some(k => s[k] && typeof s[k] === "object" && Object.keys(s[k]).length > 0));

  function localBackend() {
    const KEY = "tropcode.v1", OLD = "tropcode:local", PREFS = "tropcode.prefs";
    const oldStore = () => { const o = lsGet(OLD); return o && typeof o === "object" && o.profiles ? o : null; };
    if (!oldStore() && !lsGet(KEY)) {
      const v1 = lsGet("tropcode:guest"); // progress from TropCode v1
      if (v1 && typeof v1 === "object" && v1.xp) lsSet(OLD, { current: "v1", profiles: { v1 }, pins: {} });
    }
    return {
      kind: "local", canWrite: true, me: "me",
      get label() { return lsGet("tropverse.auth") ? "Saved to your account" : "Saved on this device"; },
      saved() { return lsGet(KEY); },
      async load() { return lsGet(KEY) || lsGet(PREFS); },
      async save(state) {
        // nothing is stored as progress until there is some, so an empty start never competes with your account
        const real = !!lsGet(KEY) || hasProgress(state);
        if (!lsSet(real ? KEY : PREFS, clean(state))) throw { code: "quota_exceeded" };
      },
      subscribe(cb) { cb({}); },
      /* the players from before who have something to keep, the last one to play first */
      old() {
        const o = oldStore(); if (!o) return [];
        return Object.entries(o.profiles).filter(([, p]) => hasProgress(p))
          .sort(([a], [b]) => (b === o.current) - (a === o.current))
          .map(([id, p]) => ({ id, handle: p.handle || "Player", color: p.color || 0, xp: p.xp || 0, solved: Object.keys(p.s || {}).length }));
      },
      /* make one of them your progress; what you had is added to the backup first */
      adopt(id) {
        const o = oldStore(), p = o && o.profiles[id]; if (!p) return false;
        const now = lsGet(KEY);
        if (hasProgress(now)) { o.profiles[rid()] = now; if (!lsSet(OLD, o)) return false; }
        return lsSet(KEY, Object.assign(clean(p), { from: id }));
      },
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
