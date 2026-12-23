/* TropVerse sync: one account, the same data on every device.
   Talks to Firebase (project "tropverse") over plain HTTPS, so there is no big library to load.

   Each tool keeps saving to localStorage as before. This script compares those keys with the copies in
   users/<you>/data/<key> and brings both sides together:
   - changed here only  -> sent
   - changed there only -> put here
   - changed on both    -> merged item by item, using the last version both sides had
   The values below are not secret. Access is guarded by dev/cloud/firestore.rules. */
(function () {
  "use strict";
  if (window.TropCloud || !window.TropVerse) return;
  const TV = window.TropVerse;
  const API_KEY = "AIzaSyCU91FdEKFWo2mMqOsTJR8l7lZ2NcHG5IU", PROJECT = "tropverse";
  const ID = "https://identitytoolkit.googleapis.com/v1/accounts:";
  const ROOT = `projects/${PROJECT}/databases/(default)/documents`, FS = "https://firestore.googleapis.com/v1/" + ROOT;
  const AUTH = "tropverse.auth", META = "tropverse.sync", PROFILE = "tropverse.profile", MAX = 900000;

  /* key -> the tool that owns it. Left out on purpose: TropPass, TropQR, TropDev and TropText (they can hold
     passwords or private text), drawings and closet photos (too big), TravelTropia (it saves its trips to the same account by itself). */
  const KEYS = {
    "tropgym.v1": "tropgym", "tropbudget.v1": "tropmoney", "tropnotes.v1": "tropnotes", "tropshop.v1": "tropshop", "tropcards.v1": "tropcards",
    "tropchef.v1": "tropchef", "tropsave.v1": "tropmoney", "tropsplit.v1": "tropmoney", "troppack.v1": "troppack", "trally.v1": "tropmoney",
    "tropzone.v1": "tropzone", "tropunits.v1": "tropunits", "troptype.v1": "troptype", "troptrivia.v1": "tropgames", "tropsudoku.v1": "tropgames", "tropdaily.v1": "tropgames",
    "troppick.v1": "troppick", "tropmusic.v1": "tropmusic", "tropgeo.v1": "tropmeta", "tropchess.v1": "tropmeta", "tropbench.v1": "tropbench", "tropgames.v1": "tropgames", "tropcreator.v1": "tropcreator", "tropcreatorplan.v1": "tropcreator", "tropsecret.v1": "tropsecret",
    "tropcss.v1": "tropcss", "px-em-rem-settings": "tralue", "tropcode:local": "tropcode", "tropcode.v1": "tropcode",
    "tropmandarin.v1": "tropyglot", "tropjapanese.v1": "tropyglot", "tropkorean.v1": "tropyglot", "tropkana.v1": "tropyglot", "troptones.v1": "tropyglot", "tg.data.guest": "tropyglot",
    "tropverse.profile": "", "tropverse.skin": "", "tropverse.favs": "", "tropverse.xp": "", "tropverse.battles": "", "tropverse.collections": "", "tropverse.chatseen": ""
  };
  const HERE = TV.site ? TV.site.id : "";
  const BY = { "tropgym.v1/workouts": "date", "tropgym.v1/weights": "date" }; // one per day, whatever the id
  const HIGHEST = /^tropcode\.v1\/(xp|bestCombo|reveals|runs|mplays|reviewed|learned|(lbest|lplays)\/\w+)$/; // counters: two devices both changed them, so keep the higher one

  /* ---- small helpers ---- */
  const proto = Storage.prototype, rawSet = proto.setItem, rawDel = proto.removeItem;
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const readJ = (k, d) => { try { return JSON.parse(get(k)) || d; } catch (e) { return d; } };
  const put = (k, v) => rawSet.call(localStorage, k, v);
  const plain = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  function canon(x) {
    if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
    if (plain(x)) return "{" + Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + canon(x[k])).join(",") + "}";
    return JSON.stringify(x === undefined ? null : x);
  }
  const eq = (a, b) => a === b || canon(a) === canon(b);
  function hash(s) {
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (b >>> 0).toString(36) + (a >>> 0).toString(36);
  }
  const memo = {};
  function print(raw, k) { // fingerprint of the content, so a different key order is not a change
    if (raw === null || raw === undefined) return "";
    if (k && memo[k] && memo[k].raw === raw) return memo[k].h;
    let h; try { h = hash(canon(JSON.parse(raw))); } catch (e) { h = hash(raw); }
    if (k) memo[k] = { raw, h };
    return h;
  }

  /* ---- the last version both sides had, per key (IndexedDB, so it doesn't eat the tools' storage) ---- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok) => {
    try { const r = indexedDB.open("tropverse-sync", 1); r.onupgradeneeded = () => r.result.createObjectStore("base"); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); }
  }));
  const idb = async (mode, fn) => { const d = await db(); if (!d) return undefined; return new Promise((ok) => { try { const t = d.transaction("base", mode), q = fn(t.objectStore("base")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => ok(undefined); } catch (e) { ok(undefined); } }); };
  const baseGet = (k) => idb("readonly", (s) => s.get(k));
  const basePut = (k, v) => idb("readwrite", (s) => (v === null ? s.delete(k) : s.put(v, k)));

  /* ---- merging ---- */
  const blank = (v) => v === null || v === undefined || v === "" || (Array.isArray(v) && !v.length) || (plain(v) && !Object.keys(v).length);
  const uniq = (a, f) => new Set(a.map(f)).size === a.length;
  function idOf(arrs, path) {
    return [BY[path], "id", "date", "t", "ex", "name"].filter(Boolean).find((c) => arrs.every((a) => a.every((x) => plain(x) && (typeof x[c] === "string" || typeof x[c] === "number")) && uniq(a, (x) => x[c])));
  }
  const bare = (x) => { const { id, created, updated, t, ...rest } = x; return canon(rest); };
  function mergeList(b, l, r, win, path) {
    const all = [l, r].concat(b ? [b] : []), words = all.every((a) => a.every((x) => typeof x === "string") && uniq(a, (x) => x));
    const c = words ? "" : idOf(all, path); if (!words && !c) return undefined;
    if (!b && c === "id") { // first time together: "Groceries" here and "Groceries" there are the same list
      const box = (x) => typeof x.name === "string" && Object.values(x).some(Array.isArray), nm = (x) => x.name.trim().toLowerCase(), ids = new Set(r.map((x) => x.id)), free = new Map(r.filter(box).map((x) => [nm(x), x.id]));
      l.forEach((x) => { if (box(x) && ids.has(x.id)) free.delete(nm(x)); });
      l = l.map((x) => { if (ids.has(x.id) || !box(x) || !free.has(nm(x))) return x; const id = free.get(nm(x)); free.delete(nm(x)); return { ...x, id }; });
    }
    const key = words ? (x) => x : (x) => x[c], map = (a) => new Map((a || []).map((x) => [key(x), x])), B = map(b), L = map(l), R = map(r), keep = new Map();
    new Set([...L.keys(), ...R.keys()]).forEach((k) => {
      if (L.has(k) && R.has(k)) keep.set(k, words ? k : merge(B.get(k), L.get(k), R.get(k), win, path));
      else { const x = L.has(k) ? L.get(k) : R.get(k); if (!B.has(k) || !eq(B.get(k), x)) keep.set(k, x); } // gone on one side and untouched on the other: stays gone
    });
    if (!b && !words) { const have = new Set(r.map(bare)); l.forEach((x) => { if (!R.has(key(x)) && have.has(bare(x))) keep.delete(key(x)); }); } // both devices made the same starter item
    const first = win === "l" ? l : r, other = win === "l" ? r : l, out = first.map(key).filter((k) => keep.has(k));
    other.map(key).forEach((k, i, a) => { if (!keep.has(k) || out.includes(k)) return; let p = i - 1; while (p >= 0 && !out.includes(a[p])) p--; out.splice(p < 0 ? 0 : out.indexOf(a[p]) + 1, 0, k); });
    return out.map((k) => keep.get(k));
  }
  function merge(b, l, r, win, path) {
    if (eq(l, r)) return l;
    if (b !== undefined) { if (eq(l, b)) return r; if (eq(r, b)) return l; }
    if (typeof l === "number" && typeof r === "number" && HIGHEST.test(path)) return Math.max(l, r);
    if (plain(l) && plain(r)) {
      const out = {};
      new Set([...Object.keys(l), ...Object.keys(r)]).forEach((k) => {
        if (k === "__proto__") return;
        const inL = k in l, inR = k in r, inB = plain(b) && k in b, bv = inB ? b[k] : undefined;
        if (inL && inR) out[k] = merge(bv, l[k], r[k], win, path + "/" + k);
        else { const v = inL ? l[k] : r[k]; if (!inB || !eq(v, bv)) out[k] = v; }
      });
      return out;
    }
    if (Array.isArray(l) && Array.isArray(r)) { const m = mergeList(Array.isArray(b) ? b : null, l, r, win, path); if (m) return m; }
    if (b === undefined) { if (blank(l)) return r; if (blank(r)) return l; }
    return win === "l" ? l : r;
  }

  /* ---- account ---- */
  const WORDS = {
    EMAIL_EXISTS: "There's already an account with this email. Sign in instead.", INVALID_EMAIL: "That email address doesn't look right.", MISSING_EMAIL: "Type your email address.",
    INVALID_LOGIN_CREDENTIALS: "That email and password don't match.", EMAIL_NOT_FOUND: "That email and password don't match.", INVALID_PASSWORD: "That email and password don't match.", MISSING_PASSWORD: "Type your password.",
    WEAK_PASSWORD: "Use at least 6 characters.", PASSWORD_DOES_NOT_MEET_REQUIREMENTS: "Pick a stronger password.", TOO_MANY_ATTEMPTS_TRY_LATER: "Too many tries. Wait a few minutes.", USER_DISABLED: "This account is switched off.",
    OPERATION_NOT_ALLOWED: "New accounts are switched off, or Email/Password isn't on in Firebase.", PASSWORD_LOGIN_DISABLED: "Email/Password sign-in isn't on in Firebase yet.", ADMIN_ONLY_OPERATION: "New accounts are switched off."
  };
  let auth = readJ(AUTH, null);
  if (!auth || !auth.uid || !auth.rt) auth = null;
  // signing out also takes your name and picture off this device, so they never end up in someone else's account
  const saveAuth = (a) => { auth = a; if (a) put(AUTH, JSON.stringify(a)); else { rawDel.call(localStorage, AUTH); rawDel.call(localStorage, PROFILE); } };
  const session = (j) => ({ uid: j.localId || auth.uid, email: j.email || auth.email, rt: j.refreshToken, id: j.idToken, exp: Date.now() + (+j.expiresIn - 120) * 1000 });
  async function post(url, body, opt) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...((opt && opt.headers) || {}) }, body: JSON.stringify(body), keepalive: !!(opt && opt.keep) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(((Array.isArray(j) ? j[0] : j).error || {}).message || "HTTP " + r.status); e.status = r.status; e.code = ((Array.isArray(j) ? j[0] : j).error || {}).status || ""; throw e; }
    return j;
  }
  async function account(what, body) {
    try { return await post(`${ID}${what}?key=${API_KEY}`, body); }
    catch (e) { const c = String(e.message).split(/[ :]/)[0], n = new Error(WORDS[c] || (e.status ? "That didn't work. Try again later." : "No connection. Try again when you're online.")); n.code = c; throw n; }
  }
  async function enter(what, email, password, name) {
    const j = await account(what, { email: String(email).trim(), password, returnSecureToken: true });
    forget(); rawDel.call(localStorage, PROFILE); saveAuth(session(j));
    if (name) put(PROFILE, JSON.stringify({ name }));
    watch(); tell(); return sync();
  }
  async function token(force) {
    const now = readJ(AUTH, null); if (!now || !now.rt) { auth = null; throw Object.assign(new Error("signed out"), { gone: true }); }
    auth = now; if (!force && auth.id && auth.exp > Date.now()) return auth.id;
    const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(auth.rt) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const m = (j.error && j.error.message) || ""; if (/TOKEN_EXPIRED|USER_|INVALID_REFRESH|INVALID_GRANT/.test(m)) { saveAuth(null); status.error = "You've been signed out. Sign in again to keep syncing."; throw Object.assign(new Error(m), { gone: true }); } throw Object.assign(new Error(m || "token"), { status: r.status }); }
    saveAuth({ ...auth, rt: j.refresh_token, id: j.id_token, exp: Date.now() + (+j.expires_in - 120) * 1000 });
    return auth.id;
  }
  function forget() { rawDel.call(localStorage, META); idb("readwrite", (s) => s.clear()); }

  /* ---- one round of syncing ---- */
  const status = { busy: false, error: "", at: 0, big: [] };
  const tell = () => document.dispatchEvent(new CustomEvent("tropverse:sync"));
  let touched = false, waiting = false;
  ["pointerdown", "keydown", "input"].forEach((t) => window.addEventListener(t, (e) => { if (e.isTrusted) touched = true; }, true));

  async function once(keep) {
    const tok = await token(), headers = { Authorization: "Bearer " + tok }, uid = auth.uid;
    let meta = readJ(META, null); if (!meta || meta.uid !== uid) { meta = { uid, cur: 0, k: {}, at: 0 }; await idb("readwrite", (s) => s.clear()); }
    const M = (k) => meta.k[k] || (meta.k[k] = { h: "", ut: "" });
    const save = () => { const now = readJ(META, null); if (now && now.k) Object.keys(now.k).forEach((k) => { if (now.k[k].c && meta.k[k]) meta.k[k].c = now.k[k].c; }); put(META, JSON.stringify(meta)); };
    // everything vanished at once: that's the browser cleaning up, not you deleting. Fetch it all again.
    const had = Object.keys(meta.k).filter((k) => meta.k[k].h); if (had.length >= 3 && had.every((k) => get(k) === null)) { meta.k = {}; meta.cur = 0; }

    let reload = false, hold = false, changed = false; const site = new Set();
    // 1. what's new online
    const q = { from: [{ collectionId: "data" }], orderBy: [{ field: { fieldPath: "u" } }] };
    if (meta.cur) q.where = { fieldFilter: { field: { fieldPath: "u" }, op: "GREATER_THAN", value: { timestampValue: new Date(meta.cur - 10000).toISOString() } } };
    const rows = await post(`${FS}/users/${uid}:runQuery`, { structuredQuery: q }, { headers, keep });
    let cur = meta.cur;
    for (const row of rows) {
      const d = row.document; if (!d) continue;
      const k = decodeURIComponent(d.name.split("/").pop()), F = d.fields || {}, u = Date.parse((F.u || {}).timestampValue || d.updateTime);
      if (!(k in KEYS)) continue;
      const m = M(k); if (m.ut === d.updateTime) { cur = Math.max(cur, u); continue; }
      const gone = !!(F.del && F.del.booleanValue), rem = gone ? null : (F.v || {}).stringValue ?? null, rh = print(rem);
      const base = await baseGet(k), loc = get(k), lh = print(loc, k); // read again right before writing: nothing may run in between
      if (lh !== rh) {
        if (HERE && KEYS[k] === HERE && touched) { hold = true; continue; } // you're using this tool: ask first
        let next = rem;
        if (lh !== m.h && loc !== null) { // changed here as well
          if (rem === null) next = loc;
          else try {
            const known = base !== undefined && print(base) === m.h, L = JSON.parse(loc), R = JSON.parse(rem);
            next = JSON.stringify(merge(known ? JSON.parse(base) : undefined, L, R, known ? ((m.c || Infinity) >= u ? "l" : "r") : loc.length > rem.length ? "l" : "r", k));
          } catch (e) { next = (m.c || Infinity) >= u ? loc : rem; }
        }
        if (next !== loc) {
          try { if (next === null) rawDel.call(localStorage, k); else put(k, next); } catch (e) { status.error = "This browser's storage is full."; hold = true; continue; }
          changed = true; if (KEYS[k]) site.add(KEYS[k]);
          if (HERE && KEYS[k] === HERE) reload = true;
        }
      }
      m.h = rh; m.ut = d.updateTime; delete m.c; cur = Math.max(cur, u);
      if (reload) TV.freeze(); // the open page still holds the old data and must not save it
      put(META, JSON.stringify(meta)); await basePut(k, rem);
    }
    if (!hold) meta.cur = cur;
    waiting = hold; put(META, JSON.stringify(meta));
    if (site.size) { const c = readJ("tropverse.changed", {}); site.forEach((s) => (c[s] = Date.now())); put("tropverse.changed", JSON.stringify(c)); } // open tabs reload

    // 2. what's new here
    let clash = false; status.big = [];
    for (const k of Object.keys(KEYS)) {
      const loc = get(k), m = meta.k[k], lh = print(loc, k);
      if (lh === (m ? m.h : "")) continue;
      if (hold && KEYS[k] === HERE) continue;
      if (loc !== null && new Blob([loc]).size > MAX) { status.big.push(k); continue; }
      const write = { update: { name: `${ROOT}/users/${uid}/data/${encodeURIComponent(k)}`, fields: loc === null ? { del: { booleanValue: true } } : { v: { stringValue: loc } } }, updateTransforms: [{ fieldPath: "u", setToServerValue: "REQUEST_TIME" }], currentDocument: m && m.ut ? { updateTime: m.ut } : { exists: false } };
      let res;
      try { res = await post(`${FS}:commit`, { writes: [write] }, { headers, keep: keep && loc !== null && loc.length < 50000 }); }
      catch (e) { if (["FAILED_PRECONDITION", "ALREADY_EXISTS", "ABORTED", "NOT_FOUND"].includes(e.code)) { clash = true; if (e.code !== "ABORTED") meta.cur = 0; continue; } throw e; }
      const n = M(k); n.h = lh; n.ut = res.writeResults[0].updateTime; if (get(k) === loc) delete n.c;
      put(META, JSON.stringify(meta)); await basePut(k, loc);
    }
    meta.at = Date.now(); put(META, JSON.stringify(meta));
    return { reload, clash, changed };
  }

  let running = null, again = false, timer = 0;
  const locked = (fn) => (navigator.locks && navigator.locks.request ? navigator.locks.request("tropverse-sync", fn) : fn());
  function sync(keep) {
    if (!readJ(AUTH, null)) { auth = null; return Promise.resolve(false); }
    if (running) { again = true; return running; }
    clearTimeout(timer); status.busy = true; status.error = ""; tell();
    running = locked(async () => {
      let r, changed = false;
      for (let i = 0; i < 4; i++) { r = await once(keep); changed = changed || r.changed; if (r.reload || !r.clash) break; }
      return { ...r, changed };
    }).then((r) => {
      status.at = Date.now();
      if (r.reload) { location.reload(); return true; }
      if (r.changed) document.dispatchEvent(new CustomEvent("tropverse:synced"));
      if (waiting) TV.updateBar("There's newer data from your other device.", "Update", () => { touched = false; sync(); }); else TV.updateBar(null, "data");
      return true;
    }, (e) => {
      if (!e.gone) status.error = !navigator.onLine || !e.status ? "Offline. It syncs when you're back online." : e.status === 429 ? "The free daily limit is used up. It continues tomorrow." : e.status === 403 ? "The database refused this. Check the rules in Firebase." : "Couldn't sync just now. It tries again by itself.";
      if (e.status) console.warn("TropVerse sync:", e.message);
      return false;
    }).then((ok) => { status.busy = false; running = null; tell(); if (again) { again = false; soon(); } return ok; });
    return running;
  }
  // a few seconds after a change, and at most every 15 seconds while you're busy (a running timer saves all the time)
  const soon = () => { if (!auth) return; clearTimeout(timer); timer = setTimeout(() => sync(), Math.max(2500, 15000 - (Date.now() - status.at))); };

  /* ---- when ---- */
  let on = false, awayAt = 0;
  function note(k) { if (!(k in KEYS) || !auth) return; const m = readJ(META, null); if (m && m.k && m.k[k]) { m.k[k].c = Date.now(); put(META, JSON.stringify(m)); } soon(); }
  function watch() {
    if (on) return; on = true;
    proto.setItem = function (k, v) { const was = this === localStorage && k in KEYS ? get(k) : v; if (TV.isFrozen() && this === localStorage) return; rawSet.call(this, k, v); if (this === localStorage && was !== String(v)) note(String(k)); };
    proto.removeItem = function (k) { rawDel.call(this, k); if (this === localStorage) note(String(k)); };
    window.addEventListener("storage", (e) => { if (e.key === AUTH) { auth = readJ(AUTH, null); tell(); } else if (e.key in KEYS && !document.hidden) soon(); });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { awayAt = Date.now(); if (timer) sync(true); return; }
      const el = document.activeElement, typing = el && /^(input|textarea|select)$/i.test(el.tagName);
      if (Date.now() - awayAt > 30000 && !typing) touched = false;
      sync();
    });
    window.addEventListener("online", () => sync());
    setInterval(() => { if (!document.hidden && navigator.onLine) sync(); }, 120000);
  }

  /* everything online that belongs to this account, TravelTropia's trips, friends and meet-ups included */
  async function wipe(uid, headers) {
    const find = async (where, q) => (await post(`${FS}${where}:runQuery`, { structuredQuery: q }, { headers })).map((r) => r.document).filter(Boolean);
    const test = (f, op, v) => ({ fieldFilter: { field: { fieldPath: f }, op, value: { stringValue: v } } }), gone = (d) => ({ delete: d.name });
    const commit = async (writes) => { for (let i = 0; i < writes.length; i += 200) await post(`${FS}:commit`, { writes: writes.slice(i, i + 200) }, { headers }); };
    const leave = (d, field, value) => ({ transform: { document: d.name, fieldTransforms: [{ fieldPath: field, removeAllFromArray: { values: [value] } }] } });
    const [data, handles, trips, friends, meets] = await Promise.all([
      find(`/users/${uid}`, { from: [{ collectionId: "data" }], select: { fields: [{ fieldPath: "u" }] } }),
      find("", { from: [{ collectionId: "handles" }], where: test("uid", "EQUAL", uid) }),
      find("", { from: [{ collectionId: "trips" }], where: test("members", "ARRAY_CONTAINS", uid) }),
      find("", { from: [{ collectionId: "friendships" }], where: test("members", "ARRAY_CONTAINS", uid) }),
      find("", { from: [{ collectionId: "meetups" }] })
    ]);
    for (const t of trips) { // chat messages first: they can't be reached any more once the trip is gone
      const own = t.fields.owner.stringValue === uid;
      try { await commit((await find("/trips/" + t.name.split("/").pop(), { from: [{ collectionId: "messages" }], ...(own ? {} : { where: test("uid", "EQUAL", uid) }) })).map(gone)); }
      catch (e) { if (e.status !== 403) throw e; } // older database rules don't allow this yet
    }
    const writes = [...data, ...handles, ...friends].map(gone);
    trips.forEach((t) => writes.push(t.fields.owner.stringValue === uid ? gone(t) : leave(t, "members", { stringValue: uid })));
    meets.forEach((m) => {
      if ((m.fields.hostId || {}).stringValue === uid) { writes.push(gone(m)); return; }
      const me = (((m.fields.attendees || {}).arrayValue || {}).values || []).find((a) => a.mapValue && ((a.mapValue.fields || {}).id || {}).stringValue === uid);
      if (me) writes.push(leave(m, "attendees", me));
    });
    const mine = await fetch(`${FS}/users/${uid}`, { headers }).then((r) => (r.ok ? r.json() : {}));
    const days = (((mine.fields || {}).trivia || {}).mapValue || {}).fields;
    Object.keys(days || {}).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).forEach((d) => writes.push({ delete: `${ROOT}/trivia/${d}/scores/${uid}` }));
    writes.push({ delete: `${ROOT}/profiles/${uid}` }, { delete: `${ROOT}/users/${uid}` });
    await commit(writes);
  }

  window.TropCloud = {
    user: () => (auth ? { email: auth.email } : null),
    uid: () => (auth ? auth.uid : null),
    token,
    status: () => ({ ...status, at: status.at || readJ(META, {}).at || 0, waiting }),
    signIn: (e, p) => enter("signInWithPassword", e, p),
    signUp: (e, p, name) => enter("signUp", e, p, name),
    /* type your password again before something important; also makes the sign-in recent, which Firebase asks for */
    confirm: async (password) => {
      let j; try { j = await account("signInWithPassword", { email: auth.email, password, returnSecureToken: true }); }
      catch (e) { if (/^INVALID_(LOGIN|PASSWORD)/.test(e.code)) e.message = "That's not your current password."; throw e; }
      saveAuth(session(j));
    },
    setPassword: async (password) => { saveAuth(session(await account("update", { idToken: await token(), password, returnSecureToken: true }))); },
    /* the address only changes after you press the link in the mail that goes to the new one */
    changeEmail: async (newEmail) => account("sendOobCode", { requestType: "VERIFY_AND_CHANGE_EMAIL", idToken: await token(), newEmail: String(newEmail).trim() }),
    reset: (email) => account("sendOobCode", { requestType: "PASSWORD_RESET", email: String(email).trim() }),
    signOut: async () => { await sync(); clearTimeout(timer); saveAuth(null); forget(); status.at = 0; status.error = ""; tell(); },
    /* everything this account has in users/<you>/data, then the account. Data on this device stays. */
    canDelete: async () => {
      const id = await token();
      const at = JSON.parse(atob(id.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).auth_time * 1000;
      if (Date.now() - at > 4 * 60000) throw Object.assign(new Error("For safety, sign out, sign in again and then delete your account."), { code: "auth/requires-recent-login" });
    },
    deleteAccount: async () => {
      const id = await token(), uid = auth.uid, headers = { Authorization: "Bearer " + id };
      await window.TropCloud.canDelete();
      clearTimeout(timer);
      await wipe(uid, headers);
      await account("delete", { idToken: id });
      rawDel.call(localStorage, "traveltropia.cloud." + uid);
      clearTimeout(timer); saveAuth(null); forget(); status.at = 0; status.error = ""; tell();
    },
    sync, merge
  };
  if (auth) { watch(); sync(); }
  tell();
})();
