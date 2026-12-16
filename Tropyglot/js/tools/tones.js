// tones: merged into Tropyglot from TropVerse's TropTones. Mounted in a shadow root by pages/courses.js.
// Saved progress stays in localStorage under the old key, so nothing is lost.
export const STYLE = "\n    \n    .contours { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr)); }\n    .ct { padding: 12px 14px; border-radius: 14px; border: 1px solid var(--tv-line); background: var(--tv-surface); cursor: pointer; text-align: left; color: var(--tv-text); font: inherit; }\n    .ct:hover { border-color: var(--tv-accent); }\n    .ct svg { width: 100%; height: 56px; display: block; margin: 6px 0; }\n    .ct b { font-size: 16px; } .ct span { display: block; font-size: 13px; color: var(--tv-text-2); line-height: 1.4; }\n    .modes { margin: 18px 0 12px; }\n    .arena { display: grid; place-items: center; gap: 14px; padding: 26px 12px 30px; text-align: center; }\n    .hanzi { font: 700 clamp(72px, 16vw, 120px)/1 \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif; }\n    .py { font: 700 30px var(--tv-mono); color: var(--tv-text-2); min-height: 40px; }\n    .mean { color: var(--tv-text-3); min-height: 22px; }\n    .picks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; width: min(100%, 560px); }\n    .pick { padding: 12px 6px; border-radius: 14px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text); cursor: pointer; font: inherit; display: grid; gap: 2px; justify-items: center; }\n    .pick b { font-size: 26px; font-family: var(--tv-mono); } .pick span { font-size: 12px; color: var(--tv-text-3); }\n    .pick svg { width: 54px; height: 22px; }\n    .pick.right { background: var(--tv-ok-soft); border-color: var(--tv-ok); }\n    .pick.wrong { background: var(--tv-danger-soft); border-color: var(--tv-danger); }\n    .pairsel { display: flex; gap: 18px; flex-wrap: wrap; justify-content: center; }\n    .pairsel .picks { width: auto; grid-template-columns: repeat(4, 56px); }\n    .pairsel .pick { padding: 8px 4px; }\n    .pairsel .pick.sel { border-color: var(--tv-accent); background: var(--tv-accent-soft); }\n    .score { display: flex; gap: 22px; font: 700 16px var(--tv-mono); color: var(--tv-text-2); }\n    .score b { color: var(--tv-accent); }\n    .matrix { border-collapse: separate; border-spacing: 4px; font-variant-numeric: tabular-nums; }\n    .matrix td, .matrix th { width: 52px; height: 38px; text-align: center; border-radius: 8px; font-size: 14px; }\n    .matrix td { background: var(--tv-raised); }\n    .matrix th { color: var(--tv-text-3); font-size: 12px; }\n    .rules { margin: 0; padding-left: 20px; line-height: 1.7; color: var(--tv-text-2); }\n    .rules b { color: var(--tv-text); }\n    .warn { padding: 10px 14px; border-radius: 12px; background: var(--tv-warn-soft); color: var(--tv-text); font-size: 14px; }\n    h2.sec { margin: 30px 0 12px; font-size: 20px; font-weight: 800; }\n    .two { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); }\n    .sayplot { width: min(100%, 420px); height: 150px; display: block; margin: 6px auto 0; }\n    .saybox { display: grid; gap: 10px; justify-items: center; width: 100%; }\n    .rec.on { background: var(--tv-danger); color: #fff; border-color: var(--tv-danger); }\n  ";
export const HTML = "\n    <div class=\"contours\" id=\"contours\"></div>\n    <div class=\"tv-segmented modes\" id=\"modes\"><button type=\"button\" data-m=\"hear\">🎧 Hear it</button><button type=\"button\" data-m=\"read\">👀 Read it</button><button type=\"button\" data-m=\"pair\">🎧 Tone pairs</button><button type=\"button\" data-m=\"say\">🎙 Say it</button></div>\n    <p class=\"warn\" id=\"noVoice\" hidden>Your browser has no Chinese voice, so “Hear it” can't play sound. Try Chrome or Edge, or add Chinese in your system's speech settings. “Read it” works everywhere.</p>\n    <section class=\"tv-card\">\n      <div class=\"arena\" id=\"arena\">\n        <div class=\"score\" id=\"score\"></div>\n        <div class=\"hanzi\" id=\"hz\" lang=\"zh-CN\"></div>\n        <div class=\"py\" id=\"py\"></div>\n        <div class=\"mean\" id=\"mean\"></div>\n        <div id=\"answer\"></div>\n        <div class=\"tv-row\" style=\"justify-content:center\"><button class=\"tv-btn\" type=\"button\" id=\"play\">🔊 Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"slow\">🐢 Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"next\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div>\n    </section>\n    <div class=\"two\" style=\"margin-top:16px\">\n      <section class=\"tv-card tv-card--pad\">\n        <div class=\"tv-card__head\"><h2>What you mix up</h2><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"resetStats\">Reset</button></div>\n        <table class=\"matrix\" id=\"matrix\"></table>\n        <p class=\"tv-small\" id=\"matrixNote\" style=\"margin:10px 0 0\"></p>\n      </section>\n      <section class=\"tv-card tv-card--pad\">\n        <div class=\"tv-card__head\"><h2>Rules that change tones</h2></div>\n        <ul class=\"rules\">\n          <li><b>3 + 3 → 2 + 3.</b> Two third tones in a row: the first becomes a rising tone. 你好 nǐ hǎo sounds like “ní hǎo”.</li>\n          <li><b>不 bù → bú</b> before a 4th tone: 不是 búshì, 不要 búyào.</li>\n          <li><b>一 yī</b> becomes yí before a 4th tone (一个 yígè) and yì before tones 1, 2 and 3 (一天 yìtiān).</li>\n          <li><b>Half third tone.</b> In normal speech a 3rd tone before another tone only dips low and doesn't rise again.</li>\n          <li><b>Neutral tone</b> (no mark) is short and light: 谢谢 xièxie, 朋友 péngyou.</li>\n        </ul>\n        <div class=\"tv-row\" style=\"margin-top:12px\"><button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"toCards\">Add these words to TropCards</button></div>\n      </section>\n    </div>\n  ";

export function mount(root, opts = {}) {
  const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

  const TV = window.TropVerse;
  const $ = (id) => root.getElementById(id);
  const esc = TV.esc;
  const KEY = "troptones.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  // [hanzi, pinyin, tone, meaning]
  const SINGLE = [
    ["妈", "mā", 1, "mom"], ["麻", "má", 2, "numb / hemp"], ["马", "mǎ", 3, "horse"], ["骂", "mà", 4, "to scold"],
    ["八", "bā", 1, "eight"], ["拔", "bá", 2, "to pull out"], ["把", "bǎ", 3, "to hold"], ["爸", "bà", 4, "dad"],
    ["汤", "tāng", 1, "soup"], ["糖", "táng", 2, "sugar"], ["躺", "tǎng", 3, "to lie down"], ["烫", "tàng", 4, "scalding hot"],
    ["书", "shū", 1, "book"], ["熟", "shú", 2, "ripe / familiar"], ["鼠", "shǔ", 3, "mouse"], ["树", "shù", 4, "tree"],
    ["衣", "yī", 1, "clothes"], ["姨", "yí", 2, "aunt"], ["椅", "yǐ", 3, "chair"], ["意", "yì", 4, "meaning"],
    ["七", "qī", 1, "seven"], ["骑", "qí", 2, "to ride"], ["起", "qǐ", 3, "to rise"], ["气", "qì", 4, "air / anger"],
    ["吃", "chī", 1, "to eat"], ["迟", "chí", 2, "late"], ["尺", "chǐ", 3, "ruler"], ["翅", "chì", 4, "wing"],
    ["飞", "fēi", 1, "to fly"], ["肥", "féi", 2, "fat"], ["匪", "fěi", 3, "bandit"], ["费", "fèi", 4, "fee"],
    ["搭", "dā", 1, "to put up"], ["答", "dá", 2, "to answer"], ["打", "dǎ", 3, "to hit"], ["大", "dà", 4, "big"],
    ["通", "tōng", 1, "to go through"], ["同", "tóng", 2, "same"], ["桶", "tǒng", 3, "bucket"], ["痛", "tòng", 4, "pain"],
    ["风", "fēng", 1, "wind"], ["逢", "féng", 2, "to meet"], ["讽", "fěng", 3, "to mock"], ["凤", "fèng", 4, "phoenix"],
    ["汪", "wāng", 1, "woof"], ["王", "wáng", 2, "king"], ["网", "wǎng", 3, "net"], ["忘", "wàng", 4, "to forget"],
    ["妻", "qī", 1, "wife"], ["钱", "qián", 2, "money"], ["浅", "qiǎn", 3, "shallow"], ["欠", "qiàn", 4, "to owe"],
    ["天", "tiān", 1, "sky / day"], ["甜", "tián", 2, "sweet"], ["舔", "tiǎn", 3, "to lick"], ["电", "diàn", 4, "electricity"],
    ["花", "huā", 1, "flower"], ["华", "huá", 2, "splendid"], ["火", "huǒ", 3, "fire"], ["画", "huà", 4, "painting"],
    ["说", "shuō", 1, "to speak"], ["学", "xué", 2, "to study"], ["水", "shuǐ", 3, "water"], ["去", "qù", 4, "to go"],
    ["开", "kāi", 1, "to open"], ["来", "lái", 2, "to come"], ["好", "hǎo", 3, "good"], ["看", "kàn", 4, "to look"],
    ["高", "gāo", 1, "tall"], ["茶", "chá", 2, "tea"], ["我", "wǒ", 3, "I"], ["是", "shì", 4, "to be"],
    ["猫", "māo", 1, "cat"], ["人", "rén", 2, "person"], ["狗", "gǒu", 3, "dog"], ["肉", "ròu", 4, "meat"],
  ];
  const PAIRS = [
    ["中国", "zhōng guó", [1, 2], "China"], ["飞机", "fēi jī", [1, 1], "airplane"], ["咖啡", "kā fēi", [1, 1], "coffee"], ["天气", "tiān qì", [1, 4], "weather"],
    ["工作", "gōng zuò", [1, 4], "work"], ["今年", "jīn nián", [1, 2], "this year"], ["医生", "yī shēng", [1, 1], "doctor"], ["商店", "shāng diàn", [1, 4], "shop"],
    ["明天", "míng tiān", [2, 1], "tomorrow"], ["银行", "yín háng", [2, 2], "bank"], ["苹果", "píng guǒ", [2, 3], "apple"], ["学校", "xué xiào", [2, 4], "school"],
    ["时间", "shí jiān", [2, 1], "time"], ["牛奶", "niú nǎi", [2, 3], "milk"], ["同学", "tóng xué", [2, 2], "classmate"], ["白菜", "bái cài", [2, 4], "Chinese cabbage"],
    ["北京", "běi jīng", [3, 1], "Beijing"], ["火车", "huǒ chē", [3, 1], "train"], ["米饭", "mǐ fàn", [3, 4], "rice"], ["手机", "shǒu jī", [3, 1], "phone"],
    ["女儿", "nǚ ér", [3, 2], "daughter"], ["考试", "kǎo shì", [3, 4], "exam"], ["以前", "yǐ qián", [3, 2], "before"], ["好看", "hǎo kàn", [3, 4], "good-looking"],
    ["电脑", "diàn nǎo", [4, 3], "computer"], ["汉语", "hàn yǔ", [4, 3], "Chinese language"], ["地图", "dì tú", [4, 2], "map"], ["电视", "diàn shì", [4, 4], "TV"],
    ["汽车", "qì chē", [4, 1], "car"], ["上班", "shàng bān", [4, 1], "go to work"], ["大学", "dà xué", [4, 2], "university"], ["面条", "miàn tiáo", [4, 2], "noodles"],
  ];
  const TONE = { 1: ["High and flat", "Like singing one long note: mā"], 2: ["Rising", "Like asking “what?”: má"], 3: ["Low, dipping", "Dips down, then up a bit: mǎ"], 4: ["Falling", "Short and sharp, like “no!”: mà"] };
  const CONTOUR = { 1: [[0, 5], [100, 5]], 2: [[0, 3], [100, 5]], 3: [[0, 2], [40, 1], [100, 4]], 4: [[0, 5], [100, 1]] };
  const svg = (t, w = 100, h = 56) => `<svg viewBox="-6 -4 112 ${h + 8}" preserveAspectRatio="none" aria-hidden="true">${[1, 2, 3, 4, 5].map((l) => `<line x1="0" x2="100" y1="${h - (l - 1) * (h / 4)}" y2="${h - (l - 1) * (h / 4)}" stroke="var(--tv-line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("")}<polyline fill="none" stroke="var(--tv-accent)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${CONTOUR[t].map(([x, y]) => `${x},${h - (y - 1) * (h / 4)}`).join(" ")}"/></svg>`;
  const strip = (p) => p.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ü/g, "ü").normalize("NFC");
  const plainPy = (p) => p.normalize("NFD").replace(/[̄́̌̀]/g, "").normalize("NFC");

  let state = TV.load(KEY, null) || {};
  state = { mode: "hear", conf: {}, right: 0, total: 0, ...state };
  const save = () => TV.save(KEY, state);
  let cur = null, answered = false, streak = 0, pairPick = [0, 0], rate = 0.85;

  $("contours").innerHTML = [1, 2, 3, 4].map((t) => `<button type="button" class="ct" data-say="${t}"><b>Tone ${t} · ${TONE[t][0]}</b>${svg(t)}<span>${TONE[t][1]}</span></button>`).join("");

  /* speech */
  let voice = null;
  function findVoice() {
    const vs = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /zh[-_]CN/i.test(v.lang) && /google|xiaoxiao|yunxi|natural|online/i.test(v.name)) || vs.find((v) => /zh[-_]CN/i.test(v.lang)) || vs.find((v) => /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang)) || null;
    $("noVoice").hidden = !!voice || !vs.length;
    return voice;
  }
  if ("speechSynthesis" in window) { findVoice(); speechSynthesis.onvoiceschanged = () => { findVoice(); }; setTimeout(() => { if (!findVoice()) $("noVoice").hidden = false; }, 1500); } else $("noVoice").hidden = false;
  function say(text, r) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN"; if (voice) u.voice = voice;
    u.rate = r || rate;
    speechSynthesis.speak(u);
  }
  $("contours").addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (b) say(["妈", "麻", "马", "骂"][b.dataset.say - 1]); });

  /* rounds */
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  /* ---------- Say it: record your voice, track the pitch, compare the contour ---------- */
  function detectPitch(buf, rate) {
    const n = buf.length; let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    if (Math.sqrt(rms / n) < 0.012) return -1;
    const minLag = Math.floor(rate / 450), maxLag = Math.floor(rate / 70);
    const c = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) { let s2 = 0; for (let i = 0; i < n - lag; i++) s2 += buf[i] * buf[i + lag]; c[lag] = s2; }
    let best = -1; const th = Math.max(...c.slice(minLag)) * 0.88;
    for (let lag = minLag + 1; lag <= maxLag; lag++) if (c[lag] > c[lag - 1] && c[lag] >= c[lag + 1] && c[lag] >= th) { best = lag; break; }
    if (best < 0) return -1;
    const a = c[best - 1], b2 = c[best], d = c[best + 1];
    return rate / (best + ((a - d) / (2 * (a - 2 * b2 + d)) || 0));
  }
  // pitch track (Hz, -1 = silence) -> tone guess with a contour in semitones
  function classify(track) {
    const v = track.filter((x) => x > 0);
    if (v.length < 6) return { tone: 0, why: "I couldn't hear a clear voice. Speak a bit louder, close to the mic." };
    // keep the longest voiced stretch and drop wild octave jumps
    let runs = [], curRun = [];
    track.forEach((x) => { if (x > 0) curRun.push(x); else { if (curRun.length) runs.push(curRun); curRun = []; } });
    if (curRun.length) runs.push(curRun);
    let r = runs.sort((p, q) => q.length - p.length)[0];
    const med = [...r].sort((p, q) => p - q)[Math.floor(r.length / 2)];
    r = r.filter((x) => Math.abs(12 * Math.log2(x / med)) < 7);
    if (r.length < 5) return { tone: 0, why: "Too short. Hold the syllable a little longer." };
    const st = r.map((x) => 12 * Math.log2(x / med));
    const sm = st.map((_, i) => { const w = st.slice(Math.max(0, i - 2), i + 3); return w.reduce((p, q) => p + q, 0) / w.length; });
    const k = Math.max(1, Math.floor(sm.length * 0.2));
    const start = sm.slice(0, k).reduce((p, q) => p + q, 0) / k, end = sm.slice(-k).reduce((p, q) => p + q, 0) / k;
    const mid = sm.slice(k, sm.length - k), low = mid.length ? Math.min(...mid) : Math.min(start, end);
    const range = Math.max(...sm) - Math.min(...sm), delta = end - start;
    let tone;
    if (low < start - 1.2 && low < end - 1.2) tone = 3;
    else if (range < 1.8) tone = 1;
    else if (delta > 1.4) tone = 2;
    else if (delta < -1.8) tone = 4;
    else tone = range < 2.6 ? 1 : low < Math.min(start, end) - 0.6 ? 3 : delta > 0 ? 2 : 4;
    return { tone, sm, start, end, range };
  }
  let recStream = null;
  async function recordSay() {
    const btn = $("recBtn");
    if (recStream) return;
    try { recStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { $("sayFb").textContent = "Microphone blocked. Allow it in your browser's site settings."; return; }
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const src = ac.createMediaStreamSource(recStream), an = ac.createAnalyser(); an.fftSize = 2048; src.connect(an);
    const buf = new Float32Array(an.fftSize), track = [];
    btn.classList.add("on"); btn.textContent = "● Listening… say it now";
    $("sayFb").textContent = "";
    const t0 = performance.now();
    await new Promise((res) => { const step = () => { an.getFloatTimeDomainData(buf); track.push(detectPitch(buf, ac.sampleRate)); if (performance.now() - t0 < 1800) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    recStream.getTracks().forEach((t) => t.stop()); recStream = null; ac.close();
    btn.classList.remove("on"); btn.textContent = "🎙 Record again";
    const res = classify(track);
    drawSay(res);
    if (!res.tone) { $("sayFb").textContent = res.why; return; }
    const ok = res.tone === cur[2];
    const k = `${cur[2]}>${res.tone}`; state.conf[k] = (state.conf[k] || 0) + 1;
    state.total++; if (ok) { state.right++; streak++; if (opts.xp) opts.xp(1); } else streak = 0;
    save(); renderScore(); renderMatrix();
    $("sayFb").innerHTML = ok ? `<span style="color:var(--tv-ok)">✓ That sounded like tone ${res.tone}.</span> Nice!` : `<span style="color:var(--tv-danger)">That sounded more like tone ${res.tone}</span> (${TONE[res.tone][0].toLowerCase()}). Tone ${cur[2]} is ${TONE[cur[2]][0].toLowerCase()}: listen and try again.`;
    TV.log("tropyglot", "Said a tone", `${cur[1]} → ${ok ? "right" : "tone " + res.tone}`);
  }
  function drawSay(res) {
    const W = 100, H = 56, tgt = CONTOUR[cur[2]];
    let user = "";
    if (res && res.sm && res.sm.length > 1) {
      const lo = Math.min(...res.sm), hi = Math.max(...res.sm), span = Math.max(4, hi - lo);
      user = `<polyline fill="none" stroke="var(--tv-danger)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="${res.sm.map((v, i) => `${(i / (res.sm.length - 1)) * W},${H - 6 - ((v - lo + (span - (hi - lo)) / 2) / span) * (H - 12)}`).join(" ")}"/>`;
    }
    $("sayPlot").innerHTML = [1, 2, 3, 4, 5].map((l) => `<line x1="0" x2="${W}" y1="${H - (l - 1) * (H / 4)}" y2="${H - (l - 1) * (H / 4)}" stroke="var(--tv-line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("") +
      `<polyline fill="none" stroke="var(--tv-accent)" stroke-width="5" opacity=".55" vector-effect="non-scaling-stroke" stroke-linecap="round" points="${tgt.map(([x, y]) => `${x},${H - (y - 1) * (H / 4)}`).join(" ")}"/>` + user;
  }
  function newRound() {
    answered = false; pairPick = [0, 0];
    const m = state.mode;
    if (m === "say") {
      cur = pick(SINGLE.filter((c) => !cur || c[0] !== cur[0]));
      $("hz").textContent = cur[0]; $("py").textContent = cur[1]; $("mean").textContent = cur[3];
      $("play").hidden = false; $("slow").hidden = false;
      $("answer").innerHTML = `<div class="saybox"><svg class="sayplot" id="sayPlot" viewBox="-4 -4 108 64" preserveAspectRatio="none" aria-label="Your pitch (red) against the tone shape (colour)"></svg><div class="tv-small">Thick line: tone ${cur[2]}. Red line: your voice.</div><button class="tv-btn tv-btn--primary rec" type="button" id="recBtn">🎙 Record (2 s)</button><div id="sayFb" style="min-height:22px;text-align:center"></div><button class="tv-btn tv-btn--ghost tv-btn--sm" type="button" id="sayNext">Next word →</button></div>`;
      drawSay(null);
      $("recBtn").addEventListener("click", recordSay);
      $("sayNext").addEventListener("click", newRound);
      renderScore();
      setTimeout(() => say(cur[0]), 150);
      return;
    }
    let c;
    do { c = m === "pair" ? pick(PAIRS) : pick(SINGLE); } while (cur && c[0] === cur[0]);
    cur = c;
    $("hz").textContent = m === "read" ? cur[0] : "?";
    $("py").textContent = m === "read" ? plainPy(cur[1]) : "";
    $("mean").textContent = m === "read" ? cur[3] : "";
    $("play").hidden = m === "read"; $("slow").hidden = m === "read";
    if (m === "pair") {
      $("answer").innerHTML = `<div class="pairsel">${[0, 1].map((s) => `<div><div class="tv-small" style="margin-bottom:4px">Syllable ${s + 1}</div><div class="picks" data-slot="${s}">${[1, 2, 3, 4].map((t) => `<button type="button" class="pick" data-t="${t}"><b>${t}</b></button>`).join("")}</div></div>`).join("")}</div>`;
    } else {
      $("answer").innerHTML = `<div class="picks">${[1, 2, 3, 4].map((t) => `<button type="button" class="pick" data-t="${t}"><b>${t}</b>${svg(t, 100, 20).replace("<svg", '<svg style="width:54px;height:22px"')}<span>${TONE[t][0]}</span></button>`).join("")}</div>`;
    }
    renderScore();
    if (m !== "read") setTimeout(() => say(cur[0]), 150);
  }
  function reveal(ok, chosen) {
    answered = true;
    $("hz").textContent = cur[0];
    $("py").textContent = cur[1];
    $("mean").textContent = cur[3];
    state.total++; if (ok) { state.right++; streak++; if (opts.xp) opts.xp(1); } else streak = 0;
    save(); renderScore(); renderMatrix();
    if (state.mode !== "read") say(cur[0]);
    if (!ok) TV.toast(state.mode === "pair" ? `It was ${cur[2].join(" + ")}` : `It was tone ${cur[2]}`);
    void chosen;
  }
  $("answer").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]");
    if (!b || answered) return;
    const t = +b.dataset.t;
    if (state.mode === "pair") {
      const slot = +b.closest("[data-slot]").dataset.slot;
      pairPick[slot] = t;
      b.parentElement.querySelectorAll(".pick").forEach((x) => x.classList.toggle("sel", x === b));
      if (pairPick[0] && pairPick[1]) {
        const ok = pairPick[0] === cur[2][0] && pairPick[1] === cur[2][1];
        [0, 1].forEach((s) => {
          const tr = cur[2][s], ch = pairPick[s];
          const k = `${tr}>${ch}`; state.conf[k] = (state.conf[k] || 0) + 1;
          $("answer").querySelectorAll(`[data-slot="${s}"] .pick`).forEach((x) => { const v = +x.dataset.t; if (v === tr) x.classList.add("right"); else if (v === ch) x.classList.add("wrong"); });
        });
        reveal(ok);
      }
      return;
    }
    const ok = t === cur[2];
    const k = `${cur[2]}>${t}`; state.conf[k] = (state.conf[k] || 0) + 1;
    $("answer").querySelectorAll(".pick").forEach((x) => { const v = +x.dataset.t; if (v === cur[2]) x.classList.add("right"); else if (v === t) x.classList.add("wrong"); });
    reveal(ok, t);
    if (ok && state.mode !== "pair") setTimeout(() => { if (answered) newRound(); }, 1100);
  });
  function renderScore() {
    const pct = state.total ? Math.round((state.right / state.total) * 100) : 0;
    $("score").innerHTML = `<span>streak <b>${streak}</b></span><span>correct <b>${state.right}/${state.total}</b></span><span><b>${pct}%</b></span>`;
  }
  function renderMatrix() {
    let h = `<tr><th>heard ↓ / picked →</th>${[1, 2, 3, 4].map((t) => `<th>${t}</th>`).join("")}</tr>`;
    let worst = null;
    [1, 2, 3, 4].forEach((r) => {
      const row = [1, 2, 3, 4].map((c) => state.conf[`${r}>${c}`] || 0);
      const tot = row.reduce((a, b) => a + b, 0);
      h += `<tr><th>tone ${r}</th>${row.map((v, i) => {
        const p = tot ? v / tot : 0;
        const good = i + 1 === r;
        if (!good && v && (!worst || p > worst.p)) worst = { r, c: i + 1, p };
        return `<td style="${tot ? `background:color-mix(in srgb, ${good ? "var(--tv-ok)" : "var(--tv-danger)"} ${Math.round(p * 80)}%, var(--tv-raised))` : ""}">${tot ? Math.round(p * 100) + "%" : "·"}</td>`;
      }).join("")}</tr>`;
    });
    $("matrix").innerHTML = h;
    $("matrixNote").textContent = worst && worst.p >= 0.15 ? `You often hear tone ${worst.r} as tone ${worst.c}. Tap their pictures at the top and compare them a few times.` : state.total ? "Rows show what was said, columns what you picked. Green on the diagonal is good." : "Play a few rounds to see which tones you confuse.";
  }
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]");
    if (!b) return;
    state.mode = b.dataset.m; save();
    $("modes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    newRound();
  });
  $("play").addEventListener("click", () => say(cur[0]));
  $("slow").addEventListener("click", () => say(cur[0], 0.5));
  $("next").addEventListener("click", newRound);
  on(document, "keydown", (e) => {
    if (/input|textarea|select/i.test(((e.composedPath && e.composedPath()[0]) || e.target).tagName || "") || e.ctrlKey || e.metaKey) return;
    if (e.key === "Enter") { e.preventDefault(); newRound(); }
    else if (e.key === "r" || e.key === "R") say(cur[0]);
    else if (/^[1-4]$/.test(e.key) && state.mode !== "pair" && !answered) { const b = $("answer").querySelector(`[data-t="${e.key}"]`); if (b) b.click(); }
  });
  $("resetStats").addEventListener("click", () => { if (confirm("Reset your tone statistics?")) { state.conf = {}; state.right = 0; state.total = 0; streak = 0; save(); renderScore(); renderMatrix(); } });
  $("toCards").addEventListener("click", () => {
    const KEYC = "tropcards.v1";
    const tc = TV.load(KEYC, null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    if (tc.decks.some((d) => d.lib === "troptones")) { TV.toast("Already in TropCards"); return; }
    const cards = [...SINGLE, ...PAIRS].map(([f, r, , b]) => ({ id: uid(), f, r, b, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 }));
    tc.decks.push({ id: uid(), name: "Mandarin tone words", icon: "声", lang: "zh-CN", dir: "fb", newPerDay: 15, lib: "troptones", cards });
    TV.save(KEYC, tc);
    TV.toast(`Added ${cards.length} cards to TropCards`);
  });
  $("modes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.m === state.mode));
  window.TropTones = { classify, detectPitch, SINGLE, PAIRS, strip };
  renderMatrix();
  newRound();

  return () => {
    offs.forEach((f) => f());
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
    try { if (typeof recStream !== "undefined" && recStream) recStream.getTracks().forEach((t) => t.stop()); } catch (e) { /* */ }
  };
}
