/* TropVerse account window: sign in, your name, picture and colour, email, password, sign out, delete.
   Opened by the button in the top bar (TropVerse.openAccount in tropverse.js). The account itself is assets/cloud.js.
   The profile lives in localStorage "tropverse.profile" and syncs like everything else. */
(function () {
  "use strict";
  if (window.TropAccount || !window.TropVerse || !window.TropCloud) return;
  const TV = window.TropVerse, C = window.TropCloud, esc = TV.esc, KEY = "tropverse.profile";
  const COLORS = [["#ff8a5c", "Orange"], ["#f2879b", "Pink"], ["#c194f0", "Purple"], ["#959cf6", "Indigo"], ["#6fa3f2", "Blue"], ["#5cc0e0", "Sky"], ["#5bd0b0", "Teal"], ["#86cf6e", "Green"], ["#e5c55a", "Yellow"], ["#a6bbc9", "Grey"]];
  const EMOJI = ["🦊", "🐼", "🐸", "🦁", "🐙", "🦉", "🐯", "🐧", "🌴", "🌍", "🚀", "🪐", "🎧", "🎮", "⚽", "🍕"];

  /* every rule starts with .tv-acc:not(#x), so a tool's own button and input styles can't change this window */
  const CSS = `
& { width: min(460px, calc(100vw - 24px)); max-width: none; max-height: calc(100dvh - 24px); margin: auto; padding: 0; border: 1px solid var(--tv-line-strong); border-radius: 24px; background: var(--tv-surface); color: var(--tv-text); box-shadow: var(--tv-shadow-lg); font: 400 15px/1.5 var(--tv-font); letter-spacing: normal; text-align: left; overflow: hidden auto; overscroll-behavior: contain; }
&::backdrop { background: rgba(4, 8, 10, .55); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
&[open] { animation: tv-acc-in .22s var(--tv-ease); }
& * { box-sizing: border-box; }
& [hidden], & [data-tv-levels]:empty { display: none; }
& .a-in { padding: 22px; display: grid; gap: 18px; grid-template-columns: minmax(0, 1fr); }
& .a-x { position: absolute; top: 14px; right: 14px; width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--tv-raised); color: var(--tv-text-2); cursor: pointer; padding: 0; margin: 0; z-index: 1; }
& .a-x:hover { background: var(--tv-hover); color: var(--tv-text); }
& h2 { margin: 0; padding: 0 44px 0 0; font: 800 22px/1.25 var(--tv-font); letter-spacing: -.02em; color: var(--tv-text); }
& h3 { margin: 0; font: 700 14px/1.4 var(--tv-font); letter-spacing: 0; text-transform: none; color: var(--tv-text); }
& p { margin: 0; font-size: 14px; color: var(--tv-text-2); max-width: none; }
& form, & .a-col { display: grid; gap: 12px; margin: 0; padding: 0; grid-template-columns: minmax(0, 1fr); }
& label.a-f { display: grid; gap: 6px; margin: 0; font: 600 13px/1.4 var(--tv-font); color: var(--tv-text-2); text-transform: none; letter-spacing: 0; }
& input.a-i { width: 100%; height: 46px; margin: 0; padding: 0 14px; border: 1px solid var(--tv-line-strong); border-radius: 12px; background: var(--tv-raised); color: var(--tv-text); font: 500 16px var(--tv-font); outline: none; box-shadow: none; }
& input.a-i:focus { border-color: var(--tv-accent); box-shadow: 0 0 0 3px var(--tv-focus); }
& .a-pw { position: relative; display: block; }
& .a-pw input.a-i { padding-right: 66px; }
& .a-pw button { position: absolute; right: 6px; top: 6px; height: 34px; padding: 0 10px; margin: 0; border: 0; border-radius: 8px; background: none; color: var(--tv-text-2); font: 600 13px var(--tv-font); cursor: pointer; }
& .a-pw button:hover { color: var(--tv-text); background: var(--tv-hover); }
& .a-b { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 42px; width: auto; margin: 0; padding: 0 16px; border: 1px solid var(--tv-line-strong); border-radius: 12px; background: var(--tv-raised); color: var(--tv-text); font: 700 14.5px/1.2 var(--tv-font); letter-spacing: 0; text-transform: none; text-decoration: none; cursor: pointer; box-shadow: none; }
& .a-b:hover { background: var(--tv-hover); }
& .a-b--go { background: var(--tv-accent); border-color: transparent; color: var(--tv-accent-ink); }
& .a-b--go:hover { background: var(--tv-accent-hover); }
& .a-b--bad { color: var(--tv-danger); }
& .a-b--red { background: #b5473a; border-color: transparent; color: #fff; }
& .a-b--red:hover { background: #9c3a2f; }
& .a-b--wide { width: 100%; min-height: 48px; font-size: 15.5px; }
& .a-b:disabled { opacity: .5; cursor: default; }
& .a-link { justify-self: start; border: 0; background: none; padding: 4px 0; margin: 0; color: var(--tv-text-2); font: 600 14px var(--tv-font); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
& .a-link:hover { color: var(--tv-text); }
& .a-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
& .a-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 14px; background: var(--tv-raised); }
& .a-tabs button { height: 40px; margin: 0; border: 0; border-radius: 10px; background: none; color: var(--tv-text-2); font: 700 14.5px var(--tv-font); cursor: pointer; }
& .a-tabs button[aria-pressed="true"] { background: var(--tv-surface); color: var(--tv-text); box-shadow: 0 1px 4px rgba(0, 0, 0, .2); }
& .a-msg { padding: 10px 12px; border-radius: 10px; background: var(--tv-danger-soft); color: var(--tv-text); font-size: 14px; }
& .a-msg.is-ok { background: var(--tv-ok-soft); }
& .a-who { display: flex; align-items: center; gap: 16px; padding-right: 40px; }
& .a-who .tv-avatar { width: 76px; height: 76px; font-size: 34px; }
& .a-who > div { min-width: 0; }
& .a-who h2 { padding: 0; overflow-wrap: anywhere; }
& .a-who p { overflow-wrap: anywhere; }
& .a-sec { display: grid; gap: 12px; padding-top: 18px; border-top: 1px solid var(--tv-line); grid-template-columns: minmax(0, 1fr); }
& .a-sw { display: grid; grid-template-columns: repeat(10, 1fr); gap: 8px; }
& .a-sw button { aspect-ratio: 1; width: 100%; max-width: 34px; min-width: 0; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 50%; background: var(--c); cursor: pointer; }
& .a-sw button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--tv-surface), 0 0 0 4px var(--tv-text); }
& .a-em { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
& .a-em button { aspect-ratio: 1; min-width: 0; min-height: 0; margin: 0; padding: 0; border: 1px solid transparent; border-radius: 12px; background: var(--tv-raised); font-size: 21px; line-height: 1; cursor: pointer; }
& .a-em button:hover { background: var(--tv-hover); }
& .a-em button[aria-pressed="true"] { border-color: var(--tv-accent); background: var(--tv-accent-soft); }
& button:focus-visible, & a:focus-visible, & .a-b:focus-within { outline: 2px solid var(--tv-accent); outline-offset: 2px; }
& details { border: 1px solid var(--tv-line); border-radius: 14px; background: none; margin: 0; padding: 0; }
& summary { display: flex; align-items: center; justify-content: space-between; min-height: 46px; padding: 0 14px; font: 600 14.5px var(--tv-font); color: var(--tv-text); cursor: pointer; list-style: none; }
& summary::-webkit-details-marker { display: none; }
& summary::after { content: ""; width: 8px; height: 8px; margin-right: 3px; border: solid var(--tv-text-3); border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-2px, -2px); }
& details[open] summary::after { transform: rotate(225deg) translate(-2px, -2px); }
& details form { padding: 2px 14px 14px; }
& .a-crop { display: grid; gap: 14px; justify-items: center; }
& .a-crop canvas { width: 240px; height: 240px; border-radius: 50%; background: #fff; cursor: grab; touch-action: none; }
& .a-crop input[type="range"] { width: 240px; margin: 0; accent-color: var(--tv-accent); }
& .a-file { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; }
@keyframes tv-acc-in { from { opacity: 0; transform: translateY(10px) scale(.985); } }
@media (max-width: 420px) { & .a-in { padding: 18px 16px; } & .a-sw { grid-template-columns: repeat(5, 1fr); justify-items: center; } & .a-sw button { max-width: 38px; } }`;
  const style = document.createElement("style");
  style.textContent = CSS.replace(/&/g, ".tv-acc:not(#x)");
  document.head.appendChild(style);

  const box = document.createElement("dialog");
  box.className = "tv-acc";
  box.setAttribute("aria-labelledby", "tvAccH");
  document.body.appendChild(box);
  const $ = (s) => box.querySelector(s), all = (s) => box.querySelectorAll(s);
  let making = false, crop = null, timer = 0, working = false;

  const X = '<button type="button" class="a-x" data-do="close" aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 2l10 10M12 2L2 12"/></svg></button>';
  const field = (label, name, type, more) => `<label class="a-f">${label}<input class="a-i" type="${type}" name="${name}" ${more || ""}></label>`;
  const pw = (label, name, auto, more) => `<label class="a-f">${label}<span class="a-pw"><input class="a-i" type="password" name="${name}" autocomplete="${auto}" required ${more || ""}><button type="button" data-do="eye" aria-label="Show password">Show</button></span></label>`;
  const msg = (form, text, ok) => {
    let m = form.querySelector(".a-msg");
    if (!text) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement("p"); m.className = "a-msg"; m.setAttribute("role", "alert"); form.insertBefore(m, form.querySelector(".a-b")); }
    m.textContent = text; m.classList.toggle("is-ok", !!ok);
  };

  /* ---- your profile ---- */
  function change(patch) {
    const now = TV.load(KEY, null) || {};
    TV.save(KEY, { ...now, ...patch });
    document.dispatchEvent(new CustomEvent("tropverse:profile"));
    const a = $(".a-who .tv-avatar"); if (a) a.outerHTML = TV.avatar();
    const p = TV.profile(), h = $("#tvAccH"); if (h && $(".a-who")) h.textContent = p.name || "Your account";
    marks();
    clearTimeout(timer); timer = setTimeout(() => { timer = 0; C.sync(); }, 900);
  }
  function marks() {
    const p = TV.profile();
    all("[data-color]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.color === p.color));
    all("[data-emoji]").forEach((b) => b.setAttribute("aria-pressed", p.look === "emoji" && b.dataset.emoji === p.emoji));
    const rm = $('[data-do="letter"]'); if (rm) rm.hidden = p.look === "letter";
  }
  const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : new Date(t).toLocaleDateString(); };
  function syncLine() {
    const el = $("#tvAccSync"); if (!el) return;
    const st = C.status(), names = st.big.map((k) => (TV.sites.find((s) => k.startsWith(s.id)) || { name: k }).name);
    el.textContent = st.error || (names.length ? `Too big to sync: ${names.join(", ")}.` : st.busy ? "Syncing…" : st.at ? `Everything is synced. Last time: ${ago(st.at)}.` : "Not synced yet.");
    const b = $('[data-do="sync"]'); if (b) b.disabled = st.busy;
  }

  /* ---- screens ---- */
  function drawOut(text) {
    const mail = ($('input[name="email"]') || {}).value || "", p = ($('input[name="password"]') || {}).value || "";
    box.innerHTML = `${X}<div class="a-in">
      <h2 id="tvAccH">${making ? "Create your account" : "Sign in to TropVerse"}</h2>
      <p>One account for every tool. Your lists, notes, trips and progress are the same on your phone and laptop.</p>
      <div class="a-tabs"><button type="button" data-do="in" aria-pressed="${!making}">Sign in</button><button type="button" data-do="new" aria-pressed="${making}">Create account</button></div>
      <form data-form="enter">
        ${making ? field("Your name", "name", "text", 'autocomplete="given-name" maxlength="40" placeholder="Optional"') : ""}
        ${field("Email", "email", "email", 'autocomplete="username" autocapitalize="none" spellcheck="false" required')}
        ${pw("Password", "password", making ? "new-password" : "current-password", making ? 'minlength="6" placeholder="At least 6 characters"' : "")}
        <button class="a-b a-b--go a-b--wide">${making ? "Create account" : "Sign in"}</button>
        ${making ? "" : '<button type="button" class="a-link" data-do="forgot">Forgot your password?</button>'}
      </form>
      <p>Not synced: TropPass, TropQR, TropDev, TropText, drawings and closet photos. They stay on each device.</p></div>`;
    $('input[name="email"]').value = mail; $('input[name="password"]').value = p;
    if (text) msg($("form"), text);
    $(making ? 'input[name="name"]' : 'input[name="email"]').focus();
  }
  function drawIn() {
    const p = TV.profile();
    box.innerHTML = `${X}<div class="a-in">
      <div class="a-who">${TV.avatar()}<div><h2 id="tvAccH">${esc(p.name || "Your account")}</h2><p>${esc(p.email)}</p></div></div>
      <div data-tv-levels></div>
      <div class="a-col">
        ${field("Name", "name", "text", 'maxlength="40" autocomplete="given-name" placeholder="What should we call you?" data-name')}
        <h3>Picture</h3>
        <div class="a-row"><label class="a-b">Upload a photo<input class="a-file" type="file" accept="image/*" data-photo></label><button type="button" class="a-b" data-do="letter">Use my initial</button></div>
        <div class="a-em" role="group" aria-label="Or pick an emoji">${EMOJI.map((e) => `<button type="button" data-emoji="${e}" aria-label="Use ${e}">${e}</button>`).join("")}</div>
        <h3>Colour</h3>
        <div class="a-sw" role="group" aria-label="Colour">${COLORS.map(([c, n]) => `<button type="button" data-color="${c}" style="--c:${c}" aria-label="${n}" title="${n}"></button>`).join("")}</div>
      </div>
      <div class="a-sec"><h3>Themes</h3><p>Colours, logo animations and frames for your picture. You unlock more as you level up.</p><div class="a-row"><button type="button" class="a-b" data-do="themes">Choose a theme</button></div></div>
      <div class="a-sec"><h3>Sync</h3><p id="tvAccSync" role="status"></p><div class="a-row"><button type="button" class="a-b" data-do="sync">Sync now</button><a class="a-b" href="${TV.base}#backup" data-do="backup">Back up my data</a></div>
        <p>Not synced: TropPass, TropQR, TropDev, TropText, drawings and closet photos.</p></div>
      <div class="a-sec"><h3>Account</h3>
        <details name="tvacc"><summary>Change password</summary><form data-form="password"><input type="hidden" autocomplete="username" value="${esc(p.email)}">${pw("Current password", "old", "current-password")}${pw("New password", "password", "new-password", 'minlength="6" placeholder="At least 6 characters"')}<p>Your other devices will ask you to sign in again.</p><button class="a-b a-b--go">Change password</button></form></details>
        <details name="tvacc"><summary>Change email</summary><form data-form="email">${field("New email", "email", "email", 'autocomplete="email" autocapitalize="none" spellcheck="false" required')}${pw("Password", "old", "current-password")}<button class="a-b a-b--go">Send the link</button></form></details>
        <details name="tvacc"><summary>Delete account</summary><form data-form="delete"><p>This removes everything your account has online: synced data from every tool, your trips (also shared ones you own), friends and meet-ups. What's saved on this device stays. It can't be undone.</p>${pw("Password", "old", "current-password")}<button class="a-b a-b--red">Delete my account</button></form></details>
        <div class="a-row" data-out><button type="button" class="a-b a-b--bad" data-do="out">Sign out</button></div>
      </div></div>`;
    $("[data-name]").value = p.name;
    marks(); syncLine();
  }
  const draw = (text) => (C.user() ? drawIn() : drawOut(text));

  /* tools read the account when they open, so they start again after signing in or out; the home page just redraws */
  function restart(text) {
    let next = ""; try { next = sessionStorage.getItem("tropverse.next") || ""; sessionStorage.removeItem("tropverse.next"); } catch (e) {}
    const hub = !TV.site || TV.site.id === "trophub", back = next && next.startsWith(TV.base) && C.user();
    if (hub && !back) { TV.toast(text); return; }
    try { sessionStorage.setItem("tropverse.toast", text); } catch (e) {}
    if (back) location.href = next; else location.reload();
  }

  /* ---- choosing the round part of a photo ---- */
  async function startCrop(file) {
    const url = URL.createObjectURL(file), img = new Image();
    try { img.src = url; await img.decode(); if (!img.naturalWidth) throw 0; } catch (e) { URL.revokeObjectURL(url); TV.toast("That file isn't a picture this browser can open."); return; }
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), pic = document.createElement("canvas");
    pic.width = Math.max(1, Math.round(img.naturalWidth * k)); pic.height = Math.max(1, Math.round(img.naturalHeight * k));
    pic.getContext("2d").drawImage(img, 0, 0, pic.width, pic.height); URL.revokeObjectURL(url);
    crop = { pic, zoom: 1, x: pic.width / 2, y: pic.height / 2 };
    box.innerHTML = `${X}<div class="a-in"><h2 id="tvAccH">Place your photo</h2><p>Drag it into place and zoom with the slider.</p>
      <div class="a-crop"><canvas width="256" height="256" aria-label="Your photo"></canvas><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Zoom"></div>
      <div class="a-row"><button type="button" class="a-b a-b--go" data-do="use">Use this photo</button><button type="button" class="a-b" data-do="back">Cancel</button></div></div>`;
    const cv = $("canvas"), range = $('input[type="range"]'); let at = null;
    range.addEventListener("input", () => { crop.zoom = +range.value; paint(cv); });
    cv.addEventListener("pointerdown", (e) => { at = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => { if (!at) return; const f = side() / cv.clientWidth; crop.x -= (e.clientX - at[0]) * f; crop.y -= (e.clientY - at[1]) * f; at = [e.clientX, e.clientY]; paint(cv); });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { at = null; }));
    paint(cv); range.focus();
  }
  const side = () => Math.min(crop.pic.width, crop.pic.height) / crop.zoom;
  function paint(cv) {
    const s = side(), h = s / 2, g = cv.getContext("2d");
    crop.x = Math.min(crop.pic.width - h, Math.max(h, crop.x)); crop.y = Math.min(crop.pic.height - h, Math.max(h, crop.y));
    g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256); g.imageSmoothingQuality = "high";
    g.drawImage(crop.pic, crop.x - h, crop.y - h, s, s, 0, 0, 256, 256);
  }

  /* ---- what the buttons do ---- */
  const DO = {
    close: () => box.close(),
    in: () => { making = false; drawOut(); },
    new: () => { making = true; drawOut(); },
    eye: (b) => { const i = b.previousElementSibling, show = i.type === "password"; i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show"; b.setAttribute("aria-label", show ? "Hide password" : "Show password"); },
    forgot: async () => {
      const f = $("form"), m = f.elements.email.value.trim(); if (!m) { msg(f, "Type your email first, then press this again."); f.elements.email.focus(); return; }
      try { await C.reset(m); msg(f, "If there's an account for that email, a link to pick a new password is on its way. Check your spam folder too.", true); } catch (e) { msg(f, e.message); }
    },
    letter: () => change({ look: "letter", photo: "", emoji: "" }),
    use: () => { const url = $("canvas").toDataURL("image/jpeg", 0.86); crop = null; change({ look: "photo", photo: url, emoji: "" }); drawIn(); },
    back: () => { crop = null; drawIn(); },
    sync: () => C.sync(),
    themes: () => { TV.openThemes(); },
    backup: () => box.close(),
    out: () => { $("[data-out]").innerHTML = '<p>Your data stays on this device and in your account.</p><button type="button" class="a-b a-b--red" data-do="really">Sign out</button><button type="button" class="a-b" data-do="stay">Stay signed in</button>'; $('[data-do="really"]').focus(); },
    stay: () => drawIn(),
    really: async (b) => { b.disabled = true; b.textContent = "One moment…"; working = true; try { await C.signOut(); } finally { working = false; } making = false; box.close(); restart("Signed out"); }
  };
  const SEND = {
    enter: async (f) => {
      const name = f.elements.name ? f.elements.name.value.trim() : "", fresh = making;
      await C[fresh ? "signUp" : "signIn"](f.elements.email.value, f.elements.password.value, name);
      making = false; box.close(); restart(fresh ? "Welcome to TropVerse" + (name ? ", " + name : "") : "Signed in");
    },
    password: async (f) => { await C.confirm(f.elements.old.value); await C.setPassword(f.elements.password.value); drawIn(); TV.toast("Password changed"); },
    email: async (f) => { await C.confirm(f.elements.old.value); const to = f.elements.email.value.trim(); await C.changeEmail(to); f.reset(); msg(f, `We sent a link to ${to}. Press it, then sign in here with your new email. Until then nothing changes.`, true); },
    delete: async (f) => { await C.confirm(f.elements.old.value); await C.deleteAccount(); box.close(); restart("Your account is deleted"); }
  };
  box.addEventListener("click", (e) => {
    if (e.target === box) { const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { if (!working) box.close(); } return; }
    const b = e.target.closest("button, a"); if (!b) return;
    if (b.dataset.color) change({ color: b.dataset.color });
    else if (b.dataset.emoji) change({ look: "emoji", emoji: b.dataset.emoji, photo: "" });
    else if (b.dataset.do && !(working && b.dataset.do !== "eye")) DO[b.dataset.do](b);
  });
  box.addEventListener("submit", async (e) => {
    e.preventDefault(); if (working) return;
    const f = e.target, b = f.querySelector(".a-b"), was = b.textContent;
    working = true; b.disabled = true; b.textContent = "One moment…"; msg(f, "");
    try { await SEND[f.dataset.form](f); } catch (err) { msg(f, err.code || !err.status ? err.message : "That didn't work. Try again later."); }
    working = false; b.disabled = false; b.textContent = was;
  });
  box.addEventListener("change", (e) => { const i = e.target; if (i.matches("[data-photo]") && i.files[0]) { startCrop(i.files[0]); i.value = ""; } });
  box.addEventListener("input", (e) => { if (e.target.matches("[data-name]")) change({ name: e.target.value.trim().slice(0, 40) }); });
  box.addEventListener("cancel", (e) => { if (working) e.preventDefault(); });
  box.addEventListener("close", () => { crop = null; box.innerHTML = ""; if (timer) { clearTimeout(timer); timer = 0; C.sync(); } }); // passwords don't stay in the page
  ["keydown", "keyup", "keypress", "paste", "drop"].forEach((t) => box.addEventListener(t, (e) => e.stopPropagation())); // a tool's shortcuts stay quiet while you type here

  document.addEventListener("tropverse:skin", () => { const a = $(".a-who .tv-avatar"); if (a) a.outerHTML = TV.avatar(); });
  let was = !!C.user();
  document.addEventListener("tropverse:sync", () => {
    const now = !!C.user();
    if (box.open && now !== was && !working) draw(C.status().error);
    was = now; syncLine();
  });

  window.TropAccount = {
    open(view) {
      if (box.open) return;
      if (view === "new") making = true;
      box.innerHTML = ""; draw(C.status().error);
      box.showModal(); box.scrollTop = 0;
      const first = $(C.user() ? ".a-x" : making ? 'input[name="name"]' : 'input[name="email"]'); if (first) first.focus({ preventScroll: true });
    }
  };
})();
