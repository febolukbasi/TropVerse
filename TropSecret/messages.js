/* TropSecret secret messages: coded links and words hidden in pictures. Everything happens on this device.
   The link carries the message after the "#", which browsers don't send to any server, and it never carries the key. */
(() => {
  "use strict";
  const C = window.CODES, TS = window.TS, TV = window.TropVerse;
  const { el, btn, card, esc, complete } = TS;
  const AREA = 'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';
  const MAX = 2000, ROUNDS = 600000, MAGIC = [84, 83, 49]; // "TS1"
  const enc = new TextEncoder(), dec = new TextDecoder();

  /* ---- the real lock: AES-256-GCM, key stretched from the password with PBKDF2 ---- */
  async function keyFrom(pass, salt) {
    const base = await crypto.subtle.importKey("raw", enc.encode(pass.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ROUNDS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function lock(text, pass) { // salt (16) + iv (12) + ciphertext
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(pass, salt), enc.encode(text)));
    const out = new Uint8Array(28 + data.length);
    out.set(salt); out.set(iv, 16); out.set(data, 28);
    return out;
  }
  async function unlock(bytes, pass) { // throws on a wrong key or a damaged message
    const key = await keyFrom(pass, bytes.slice(0, 16));
    return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(16, 28) }, key, bytes.slice(28)));
  }
  const b64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

  /* ---- the ways to code a note ---- */
  const METHODS = {
    lock: { name: "Real lock (secure)", hint: "A password only you and your friend know. Three random words are good.", placeholder: "e.g. otter lamp violin" },
    caesar: { name: "Caesar shift (for fun)", hint: "The key is the shift, 1 to 25.", placeholder: "e.g. 7", valid: (k) => /^\d+$/.test(k) && +k >= 1 && +k <= 25, enc: (t, k) => C.caesar(t, +k), dec: (t, k) => C.caesar(t, -k) },
    atbash: { name: "Atbash (for fun)", hint: "Atbash has no key: anyone who knows the trick can read it.", nokey: true, enc: (t) => C.atbash(t), dec: (t) => C.atbash(t) },
    vigenere: { name: "Vigenère (for fun)", hint: "The key is a word, letters only.", placeholder: "e.g. FALCON", valid: (k) => /^[a-z]+$/i.test(k), enc: (t, k) => C.vigenere(t, k), dec: (t, k) => C.vigenere(t, k, true) },
    rail: { name: "Rail fence (for fun)", hint: "The key is the number of rails, 2 to 6.", placeholder: "e.g. 3", valid: (k) => /^[2-6]$/.test(k), enc: (t, k) => C.rail(t, +k), dec: (t, k) => C.rail(t, +k, true) },
  };
  const linkFor = (obj) => location.href.split("#")[0] + "#messages/" + b64(enc.encode(JSON.stringify(obj)));
  const readLink = (payload) => {
    try {
      const o = JSON.parse(dec.decode(unb64(payload)));
      return o && typeof o.d === "string" && Object.prototype.hasOwnProperty.call(METHODS, o.m) ? o : null;
    } catch (e) { return null; }
  };
  const copy = (text, what) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => TV.toast(what + " copied"), () => TV.toast("Couldn't copy. Select it and copy by hand.", 4000));

  /* ---- hiding bytes in a picture: the lowest bit of red, green and blue ---- */
  const header = (n) => [...MAGIC, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  function embed(px, bytes) { // px: RGBA bytes
    const all = Uint8Array.from([...header(bytes.length), ...bytes]);
    if (all.length * 8 > (px.length / 4) * 3) return false;
    for (let i = 3; i < px.length; i += 4) px[i] = 255; // see-through pixels would lose their colour
    for (let bit = 0; bit < all.length * 8; bit++) {
      const at = Math.floor(bit / 3) * 4 + (bit % 3);
      px[at] = (px[at] & 254) | ((all[bit >> 3] >> (7 - (bit & 7))) & 1);
    }
    return true;
  }
  function extract(px) {
    const room = Math.floor(((px.length / 4) * 3) / 8);
    const byte = (n) => { let v = 0; for (let b = n * 8; b < n * 8 + 8; b++) v = (v << 1) | (px[Math.floor(b / 3) * 4 + (b % 3)] & 1); return v; };
    if (room < 7 || MAGIC.some((m, i) => byte(i) !== m)) return null;
    const n = byte(3) * 16777216 + byte(4) * 65536 + byte(5) * 256 + byte(6);
    if (n < 29 || n > room - 7) return null;
    return Uint8Array.from({ length: n }, (_, i) => byte(7 + i));
  }
  const loadImage = (file) => new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error("image")); };
    img.src = url;
  });
  function canvasOf(img, max) {
    const k = max ? Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)) : 1;
    const c = el("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return [c, g];
  }
  const pixels = async (file) => { const [c, g] = canvasOf(await loadImage(file)); return g.getImageData(0, 0, c.width, c.height).data; };

  /* ---- pages ---- */
  const status = () => { const p = el("p", "ts-say"); p.setAttribute("role", "status"); return p; };
  const fail = (p, t) => { p.innerHTML = `<b class="ts-no">${esc(t)}</b>`; };
  const good = (p, t) => { p.innerHTML = `<b class="ts-ok">${esc(t)}</b>`; };

  function reader(box, payload) {
    const o = readLink(payload);
    if (!o) return box.append(card('<p style="margin:0">This link is damaged or cut off. Ask your friend to copy the whole link and send it again.</p><p style="margin:10px 0 0"><a href="#messages">Write a message of your own</a></p>'));
    const m = METHODS[o.m];
    let coded = o.d;
    const c = card(`<h3>Someone sent you a secret</h3><p class="tv-small">Coded with: ${m.name}</p>${o.m === "lock" ? "" : `<p class="ts-mono ts-secret">${esc(coded)}</p>`}
      <form>${m.nokey ? "" : `<label>Key<input class="tv-input" ${AREA} placeholder="Ask the sender for it"></label><p class="tv-small">${m.hint}</p>`}<button class="tv-btn tv-btn--primary">Unlock</button></form>`);
    const say = status(), out = el("p", "ts-secret ts-big");
    c.append(say, out);
    c.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const key = m.nokey ? "" : c.querySelector("input").value.trim();
      out.textContent = "";
      if (!m.nokey && !key) return fail(say, "Type the key first.");
      if (o.m === "lock") {
        say.textContent = "Unlocking…";
        try { out.textContent = await unlock(unb64(coded), key); } catch (x) { return fail(say, "That key doesn't open it. Check the spelling, capitals and spaces."); }
        good(say, "Opened.");
      } else {
        if (m.valid && !m.valid(key)) return fail(say, m.hint);
        out.textContent = m.dec(coded, key);
        good(say, "Decoded. If it reads as nonsense, the key is wrong.");
      }
      complete("m:open", "Opened a secret message");
    });
    box.append(c);
    box.append(card('<p style="margin:0"><a href="#messages">Write a secret message back →</a></p>'));
  }

  function writer(box) {
    const c = card(`<h3>Send a coded note</h3><form>
      <label>How to code it<select class="tv-input">${Object.entries(METHODS).map(([k, m]) => `<option value="${k}">${m.name}</option>`).join("")}</select></label>
      <label>Message<textarea class="tv-input" rows="3" maxlength="${MAX}" placeholder="Meet by the old clock at seven"></textarea></label>
      <label data-keyrow>Key<input class="tv-input" ${AREA}></label><p class="tv-small" data-hint></p>
      <button class="tv-btn tv-btn--primary">Make the link</button></form>`);
    const q = (s) => c.querySelector(s), say = status(), out = el("div");
    c.append(say, out);
    const method = () => METHODS[q("select").value];
    const paint = () => { const m = method(); q("[data-keyrow]").hidden = !!m.nokey; q("[data-hint]").textContent = m.hint; q("input").placeholder = m.placeholder || ""; out.textContent = ""; say.textContent = ""; };
    q("select").addEventListener("change", paint);
    c.querySelector("form").addEventListener("input", () => { out.textContent = ""; say.textContent = ""; });
    paint();
    q("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      out.textContent = "";
      const id = q("select").value, m = method(), text = q("textarea").value, key = q("input").value.trim();
      if (!text.trim()) return fail(say, "Write a message first.");
      if (!m.nokey && !key) return fail(say, "Pick a key first.");
      if (id === "lock" && key.length < 4) return fail(say, "Use at least 4 characters. Longer is much harder to guess.");
      if (m.valid && !m.valid(key)) return fail(say, m.hint);
      say.textContent = "Locking…";
      let data;
      try { data = id === "lock" ? b64(await lock(text, key)) : m.enc(text, key); } catch (x) { return fail(say, "This browser couldn't lock the message. Try an up to date browser."); }
      const link = linkFor({ m: id, d: data });
      good(say, m.nokey ? "Ready. Send the link." : "Ready. Send the link, and tell your friend the key another way (out loud is best).");
      out.innerHTML = '<label>Link<textarea class="tv-input ts-mono" rows="3" readonly></textarea></label><div class="ts-row"></div>';
      out.querySelector("textarea").value = link;
      const row = out.querySelector(".ts-row");
      row.append(btn("Copy link", "tv-btn--primary", () => copy(link, "Link")));
      if (navigator.share) row.append(btn("Share…", "", () => navigator.share({ title: "A secret for you", url: link }).catch(() => {})));
      const a = el("a", "tv-btn", "Try opening it"); a.href = link.slice(link.indexOf("#")); row.append(a);
      complete("m:note", "Wrote a secret message");
    });
    box.append(c);
    box.append(card('<p class="tv-small" style="margin:0"><b>What is safe?</b> “Real lock” uses your browser\'s own encryption (AES-256), and without the password the message can\'t be read, so a weak password is the weak spot. The others are old hand ciphers: great for games, <b>not secure</b>. Nothing you type here is sent to a server.</p>'));
  }

  function hider(box) {
    const c = card(`<h3>Hide a message in a picture</h3><p class="tv-small">The picture looks the same, but carries your locked message inside.</p><form>
      <label>Picture<input class="tv-input" type="file" accept="image/*"></label>
      <label>Message<textarea class="tv-input" rows="3" maxlength="${MAX}"></textarea></label>
      <label>Password<input class="tv-input" ${AREA} placeholder="e.g. otter lamp violin"></label>
      <button class="tv-btn tv-btn--primary">Hide it</button></form>`);
    const say = status(), out = el("div");
    c.append(say, out);
    let url = null;
    const clear = () => { out.textContent = ""; say.textContent = ""; if (url) URL.revokeObjectURL(url); url = null; };
    TS.onLeave(clear);
    c.querySelector("form").addEventListener("input", clear);
    c.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      clear();
      const [fileBox, passBox] = c.querySelectorAll("input"), file = fileBox.files[0], text = c.querySelector("textarea").value, pass = passBox.value.trim();
      if (!file) return fail(say, "Choose a picture first.");
      if (!text.trim()) return fail(say, "Write a message first.");
      if (pass.length < 4) return fail(say, "Pick a password of at least 4 characters.");
      say.textContent = "Hiding…";
      try {
        const [cv, g] = canvasOf(await loadImage(file), 1600);
        const img = g.getImageData(0, 0, cv.width, cv.height);
        if (!embed(img.data, await lock(text, pass))) return fail(say, "This picture is too small for that message. Pick a bigger one or write less.");
        g.putImageData(img, 0, 0);
        const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
        // read the finished file back, so a browser that alters pixels can't hand out a broken picture
        const back = extract(await pixels(blob));
        if (!back || (await unlock(back, pass)) !== text) return fail(say, "This browser changes picture pixels (private browsing can do that). Try a normal window.");
        url = URL.createObjectURL(blob);
        good(say, "Done. Send it as a FILE: apps that shrink or compress photos destroy the message.");
        out.innerHTML = '<img class="ts-pic" alt="Your picture with the hidden message"><div class="ts-row"></div>';
        out.querySelector("img").src = url;
        const row = out.querySelector(".ts-row"), a = el("a", "tv-btn tv-btn--primary", "Save picture");
        a.href = url; a.download = "picture.png"; row.append(a);
        const f = new File([blob], "picture.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) row.append(btn("Share…", "", () => navigator.share({ files: [f] }).catch(() => {})));
        complete("m:hide", "Hid a message in a picture");
      } catch (x) { fail(say, "Couldn't use that picture. Try a JPG or PNG."); }
    });
    box.append(c);

    const r = card(`<h3>Read a hidden message</h3><form>
      <label>The picture you were sent<input class="tv-input" type="file" accept="image/*"></label>
      <label>Password<input class="tv-input" ${AREA}></label>
      <button class="tv-btn tv-btn--primary">Read it</button></form>
      <p class="tv-small">On an iPhone, save it to the Files app and pick it from there with “Choose File”, so Photos doesn't change it.</p>`);
    const said = status(), found = el("p", "ts-secret ts-big");
    r.append(said, found);
    r.querySelector("form").addEventListener("input", () => { said.textContent = ""; found.textContent = ""; });
    r.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      found.textContent = "";
      const [fileBox, passBox] = r.querySelectorAll("input"), file = fileBox.files[0];
      if (!file) return fail(said, "Choose the picture first.");
      said.textContent = "Looking…";
      let bytes;
      try { bytes = extract(await pixels(file)); } catch (x) { return fail(said, "Couldn't open that picture."); }
      if (!bytes) return fail(said, "No TropSecret message in this picture. If there should be one, the app it came through compressed it: ask for it as a file.");
      try { found.textContent = await unlock(bytes, passBox.value.trim()); } catch (x) { return fail(said, "That password doesn't open it, or the picture was changed."); }
      good(said, "Found it.");
      complete("m:read", "Read a hidden message");
    });
    box.append(r);
  }

  TS.add({
    id: "messages",
    home(v) {
      v.append(el("h2", "ts-h", "Secret messages"));
      const ul = el("ul", "ts-grid"), li = el("li"), a = el("a", "tv-card tv-card--pad tv-card--link", "<h3>Write or read a secret</h3><p>Send a coded link, or hide words inside a picture.</p>");
      a.href = "#messages"; li.append(a); ul.append(li); v.append(ul);
    },
    page(payload) {
      return payload
        ? { title: "A secret message", kicker: "Secret messages", render: (box) => reader(box, payload) }
        : { title: "Secret messages", kicker: "Code it or hide it", render: (box) => { writer(box); hider(box); } };
    },
  });
})();
