/* TropCards — special characters pad.
   Converters: pinyin numbers → tone marks (ni3 hao3 → nǐ hǎo), romaji → hiragana / katakana.
   Palettes insert into the last field you clicked (any input or textarea with data-pad). */
(() => {
  "use strict";

  /* ---------- pinyin: ni3 hao3 → nǐ hǎo ---------- */
  const TONES = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", "ü": "ǖǘǚǜ" };
  function markSyllable(syl, tone) {
    let s = syl.replace(/u:|v/g, "ü").replace(/U:|V/g, "Ü");
    if (tone < 1 || tone > 4) return s; // 5 / 0 = neutral tone
    const low = s.toLowerCase();
    // rule: a or e takes the mark; in "ou" the o does; otherwise the last vowel
    let idx = low.indexOf("a");
    if (idx < 0) idx = low.indexOf("e");
    if (idx < 0 && low.includes("ou")) idx = low.indexOf("o");
    if (idx < 0) for (let i = low.length - 1; i >= 0; i--) if ("aeiouü".includes(low[i])) { idx = i; break; }
    if (idx < 0) return s;
    const ch = low[idx];
    let marked = TONES[ch][tone - 1];
    if (s[idx] !== ch) marked = marked.toUpperCase();
    return s.slice(0, idx) + marked + s.slice(idx + 1);
  }
  function pinyin(text) {
    return text.replace(/([A-Za-zÜü:]+?)([0-5])(?![0-9])/g, (m, syl, t) => (/[aeiouvüAEIOUVÜ]/.test(syl) ? markSyllable(syl, +t) : m));
  }

  /* ---------- romaji → kana ---------- */
  const H = {
    a: "あ", i: "い", u: "う", e: "え", o: "お",
    ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ", ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
    sa: "さ", shi: "し", si: "し", su: "す", se: "せ", so: "そ", za: "ざ", ji: "じ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
    ta: "た", chi: "ち", ti: "ち", tsu: "つ", tu: "つ", te: "て", to: "と", da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
    na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
    ha: "は", hi: "ひ", fu: "ふ", hu: "ふ", he: "へ", ho: "ほ", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ", pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
    ma: "ま", mi: "み", mu: "む", me: "め", mo: "も", ya: "や", yu: "ゆ", yo: "よ",
    ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wo: "を",
    kya: "きゃ", kyu: "きゅ", kyo: "きょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
    sha: "しゃ", shu: "しゅ", she: "しぇ", sho: "しょ", sya: "しゃ", syu: "しゅ", syo: "しょ",
    ja: "じゃ", ju: "じゅ", je: "じぇ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ",
    cha: "ちゃ", chu: "ちゅ", che: "ちぇ", cho: "ちょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ",
    nya: "にゃ", nyu: "にゅ", nyo: "にょ", hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", bya: "びゃ", byu: "びゅ", byo: "びょ", pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ",
    mya: "みゃ", myu: "みゅ", myo: "みょ", rya: "りゃ", ryu: "りゅ", ryo: "りょ",
    fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", va: "ゔぁ", vi: "ゔぃ", vu: "ゔ", ve: "ゔぇ", vo: "ゔぉ",
    "-": "ー", ".": "。", ",": "、", "?": "？", "!": "！",
  };
  const toKata = (s) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  function kana(text, katakana) {
    const src = text.toLowerCase();
    let out = "";
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      // double consonant → small tsu (kk, tt, ss, pp… but not nn)
      if (c === src[i + 1] && /[bcdfghjklmpqrstvwxyz]/.test(c) && c !== "n") { out += "っ"; i++; continue; }
      // tch → っち
      if (src.startsWith("tch", i)) { out += "っ"; i++; continue; }
      // n: ん unless a vowel or y follows (na, ni, nya…); nn and n' also give ん
      if (c === "n") {
        const n1 = src[i + 1] || "";
        if (n1 === "'") { out += "ん"; i += 2; continue; }
        if (n1 === "n") { out += "ん"; i += /[aiueoy]/.test(src[i + 2] || "") ? 1 : 2; continue; }
        if (!/[aiueoy]/.test(n1)) { out += "ん"; i++; continue; }
      }
      let hit = null;
      for (let len = 3; len >= 1; len--) {
        const part = src.substr(i, len);
        if (H[part]) { hit = part; break; }
      }
      if (hit) { out += H[hit]; i += hit.length; continue; }
      out += text[i];
      i++;
    }
    return katakana ? toKata(out) : out;
  }

  /* ---------- palettes ---------- */
  const PALETTES = {
    Pinyin: "ā á ǎ à ē é ě è ī í ǐ ì ō ó ǒ ò ū ú ǔ ù ǖ ǘ ǚ ǜ ü Ā Á Ǎ À Ē É Ě È Ō Ó Ǒ Ò",
    Greek: "α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ ς τ υ φ χ ψ ω Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω ά έ ή ί ό ύ ώ",
    Cyrillic: "а б в г д е ё ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я А Б В Г Д Е Ё Ж З И Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я і ї є ґ",
    Hiragana: "あ い う え お か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ ら り る れ ろ わ を ん が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ ぢ づ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ ゃ ゅ ょ っ ー",
    Katakana: "ア イ ウ エ オ カ キ ク ケ コ サ シ ス セ ソ タ チ ツ テ ト ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ マ ミ ム メ モ ヤ ユ ヨ ラ リ ル レ ロ ワ ヲ ン ガ ギ グ ゲ ゴ ザ ジ ズ ゼ ゾ ダ ヂ ヅ デ ド バ ビ ブ ベ ボ パ ピ プ ペ ポ ャ ュ ョ ッ ー",
    Accents: "á à â ä ã å æ ç é è ê ë í ì î ï ñ ó ò ô ö õ ø œ ß ú ù û ü ý ÿ ğ ı ş Á À Â Ä Ç É È Ê Ë Í Î Ñ Ó Ô Ö Ø Ú Û Ü Ğ İ Ş ¿ ¡",
    Symbols: "→ ← ↔ ⇒ ≈ ≠ ≤ ≥ ± × ÷ ° ² ³ √ ∞ π ∑ ∫ ∆ µ € £ ¥ ₺ • … « » „ “ ” ‘ ’ — –",
  };
  const TABS = ["Pinyin", "Kana", "Greek", "Cyrillic", "Hiragana", "Katakana", "Accents", "Symbols"];

  let lastField = null;
  document.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches("[data-pad]")) lastField = e.target; });

  function insert(text) {
    const visible = (el) => el && document.body.contains(el) && el.getClientRects().length > 0;
    const f = visible(lastField) ? lastField : [...document.querySelectorAll("[data-pad]:not([disabled])")].find(visible);
    if (!f) return;
    const s = f.selectionStart ?? f.value.length, e = f.selectionEnd ?? f.value.length;
    f.value = f.value.slice(0, s) + text + f.value.slice(e);
    f.focus();
    f.setSelectionRange(s + text.length, s + text.length);
    f.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function convertField(fn) {
    const f = lastField && document.body.contains(lastField) ? lastField : null;
    if (!f || !f.value) return false;
    const s = f.selectionStart, e = f.selectionEnd;
    if (s !== e) f.value = f.value.slice(0, s) + fn(f.value.slice(s, e)) + f.value.slice(e);
    else f.value = fn(f.value);
    f.dispatchEvent(new Event("input", { bubbles: true }));
    f.focus();
    return true;
  }

  function panelHTML(tab) {
    if (tab === "Pinyin") {
      return `<div class="pad-conv"><input class="tv-input" data-conv="pinyin" placeholder="Type with numbers: ni3 hao3, lv4, xie4xie5" aria-label="Pinyin with tone numbers"><output class="pad-out" data-out="pinyin"></output><button class="tv-btn tv-btn--sm" type="button" data-use="pinyin">Insert</button><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-fix="pinyin" title="Turns numbers into tone marks in the field you last clicked">Fix numbers in my field</button></div>
        <p class="tv-small pad-note">1 = flat ā · 2 = rising á · 3 = dip ǎ · 4 = falling à · 5 = neutral. Use v for ü (lv4 → lǜ).</p>` + chars("Pinyin");
    }
    if (tab === "Kana") {
      return `<div class="pad-conv"><input class="tv-input" data-conv="kana" placeholder="Type romaji: konnichiwa, arigatou, kitte" aria-label="Romaji"><output class="pad-out" data-out="kana"></output><button class="tv-btn tv-btn--sm" type="button" data-use="hira">Insert あ</button><button class="tv-btn tv-btn--sm" type="button" data-use="kata">Insert ア</button></div>
        <p class="tv-small pad-note">Double letters give っ (kitte → きって), nn or n' gives ん, a dash gives ー. For the particle は type ha (konnichiha → こんにちは).</p>`;
    }
    return chars(tab);
  }
  const chars = (tab) => `<div class="pad-chars">${PALETTES[tab].split(" ").map((c) => `<button type="button" class="pad-key" data-ch="${c}">${c}</button>`).join("")}</div>`;

  function mount(host) {
    if (!host || host.querySelector(".pad")) return;
    const tpl = document.getElementById("padTpl");
    host.appendChild(tpl.content.cloneNode(true));
    const pad = host.querySelector(".pad");
    const tabs = pad.querySelector(".pad-tabs");
    const panel = pad.querySelector(".pad-panel");
    let current = "Pinyin";
    const show = (t) => {
      current = t;
      tabs.innerHTML = TABS.map((x) => `<button type="button" class="tv-chip" data-tab="${x}" aria-pressed="${x === t}">${x}</button>`).join("");
      panel.innerHTML = panelHTML(t);
    };
    show(current);
    pad.addEventListener("mousedown", (e) => { if (e.target.closest(".pad-key,[data-use],[data-fix],.tv-chip")) e.preventDefault(); }); // keep focus in the field
    pad.addEventListener("click", (e) => {
      const t = e.target.closest("[data-tab]");
      if (t) return show(t.dataset.tab);
      const k = e.target.closest("[data-ch]");
      if (k) return insert(k.dataset.ch);
      const u = e.target.closest("[data-use]");
      if (u) {
        const v = panel.querySelector("[data-conv]").value;
        if (!v) return;
        insert(u.dataset.use === "pinyin" ? pinyin(v) : kana(v, u.dataset.use === "kata"));
        panel.querySelector("[data-conv]").value = "";
        panel.querySelector(".pad-out").textContent = "";
        return;
      }
      if (e.target.closest("[data-fix]") && !convertField(pinyin)) window.TropVerse && TropVerse.toast("Click in a field first");
    });
    pad.addEventListener("input", (e) => {
      const c = e.target.closest("[data-conv]");
      if (!c) return;
      const out = panel.querySelector(".pad-out");
      out.textContent = c.dataset.conv === "pinyin" ? pinyin(c.value) : c.value ? `${kana(c.value, false)}  ·  ${kana(c.value, true)}` : "";
    });
    pad.addEventListener("keydown", (e) => {
      const c = e.target.closest("[data-conv]");
      if (c && e.key === "Enter") { e.preventDefault(); panel.querySelector("[data-use]").click(); }
    });
  }

  window.ScriptPad = { mount, pinyin, kana };
})();
