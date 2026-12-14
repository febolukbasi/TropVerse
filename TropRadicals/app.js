/* TropRadicals — Chinese character building blocks. Data stays in this browser (localStorage "tropradicals.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropradicals.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  // [radical, pinyin, meaning, [[char, pinyin, meaning]...]]
  const R = [
    ["亻人", "rén", "person", [["你", "nǐ", "you"], ["他", "tā", "he"], ["作", "zuò", "do, make"]]], ["口", "kǒu", "mouth", [["吃", "chī", "eat"], ["叫", "jiào", "call"], ["听", "tīng", "listen"]]],
    ["女", "nǚ", "woman", [["姓", "xìng", "surname"], ["姐", "jiě", "older sister"], ["妹", "mèi", "younger sister"]]], ["子", "zǐ", "child", [["孙", "sūn", "grandchild"], ["学", "xué", "study"], ["孩", "hái", "child"]]],
    ["忄心", "xīn", "heart, feeling", [["忙", "máng", "busy"], ["快", "kuài", "fast, happy"]]], ["扌手", "shǒu", "hand", [["打", "dǎ", "hit"], ["找", "zhǎo", "look for"], ["推", "tuī", "push"]]],
    ["氵水", "shuǐ", "water", [["汤", "tāng", "soup"], ["海", "hǎi", "sea"], ["洗", "xǐ", "wash"]]], ["灬火", "huǒ", "fire", [["灯", "dēng", "lamp"], ["烧", "shāo", "burn"], ["炒", "chǎo", "stir-fry"]]],
    ["木", "mù", "tree, wood", [["林", "lín", "woods"], ["树", "shù", "tree"], ["桌", "zhuō", "table"]]], ["日", "rì", "sun, day", [["晚", "wǎn", "evening"], ["早", "zǎo", "early"], ["时", "shí", "time"]]],
    ["月", "yuè", "moon; also body/flesh", [["朋", "péng", "friend"], ["胖", "pàng", "fat"], ["服", "fú", "clothes"]]], ["土", "tǔ", "earth, soil", [["地", "dì", "ground"], ["场", "chǎng", "field, place"], ["城", "chéng", "city"]]],
    ["钅金", "jīn", "metal, gold", [["钱", "qián", "money"], ["银", "yín", "silver"], ["铁", "tiě", "iron"]]], ["讠言", "yán", "speech", [["读", "dú", "read"], ["谁", "shéi", "who"], ["让", "ràng", "let"]]],
    ["饣食", "shí", "food", [["饭", "fàn", "meal"], ["饿", "è", "hungry"], ["饺", "jiǎo", "dumpling"]]], ["门", "mén", "door", [["闭", "bì", "close"], ["闹", "nào", "noisy"]]],
    ["车", "chē", "vehicle", [["辆", "liàng", "(measure for cars)"], ["轮", "lún", "wheel"], ["转", "zhuǎn", "turn"]]], ["马", "mǎ", "horse", [["驴", "lǘ", "donkey"], ["骗", "piàn", "cheat"]]],
    ["鸟", "niǎo", "bird", [["鸡", "jī", "chicken"], ["鹅", "é", "goose"]]], ["鱼", "yú", "fish", [["鲜", "xiān", "fresh"]]],
    ["虫", "chóng", "insect, small animal", [["蚊", "wén", "mosquito"], ["虾", "xiā", "shrimp"]]], ["⻊足", "zú", "foot", [["跑", "pǎo", "run"], ["跳", "tiào", "jump"], ["跟", "gēn", "follow"]]],
    ["走", "zǒu", "walk", [["起", "qǐ", "rise"], ["赶", "gǎn", "hurry"]]], ["辶", "chuò", "movement", [["进", "jìn", "enter"], ["远", "yuǎn", "far"], ["这", "zhè", "this"]]],
    ["宀", "mián", "roof", [["家", "jiā", "home"], ["完", "wán", "finish"]]], ["艹", "cǎo", "grass, plant", [["节", "jié", "festival"], ["芽", "yá", "sprout"], ["苹", "píng", "apple"]]],
    ["⺮竹", "zhú", "bamboo", [["笔", "bǐ", "pen"], ["第", "dì", "(ordinal)"], ["笑", "xiào", "laugh"]]], ["纟", "sī", "silk, thread", [["红", "hóng", "red"], ["线", "xiàn", "thread"], ["纸", "zhǐ", "paper"]]],
    ["目", "mù", "eye", [["眼", "yǎn", "eye"], ["睡", "shuì", "sleep"], ["盲", "máng", "blind"]]], ["耳", "ěr", "ear", [["聊", "liáo", "chat"], ["取", "qǔ", "take"]]],
    ["雨", "yǔ", "rain, weather", [["雪", "xuě", "snow"], ["需", "xū", "need"], ["零", "líng", "zero"]]], ["石", "shí", "stone", [["破", "pò", "broken"], ["研", "yán", "research"], ["碰", "pèng", "bump"]]],
    ["山", "shān", "mountain", [["峰", "fēng", "peak"], ["岁", "suì", "years old"], ["岸", "àn", "shore"]]], ["田", "tián", "field", [["男", "nán", "male"], ["画", "huà", "painting"], ["留", "liú", "stay"]]],
    ["力", "lì", "strength", [["办", "bàn", "handle"], ["动", "dòng", "move"], ["男", "nán", "male"]]], ["刂刀", "dāo", "knife", [["分", "fēn", "divide"], ["刚", "gāng", "just now"], ["刻", "kè", "quarter, carve"]]],
    ["犭", "quǎn", "animal (dog)", [["狼", "láng", "wolf"], ["狮", "shī", "lion"]]], ["礻", "shì", "spirit, ritual", [["礼", "lǐ", "gift, ritual"], ["视", "shì", "look"], ["神", "shén", "god"]]],
    ["衤", "yī", "clothing", [["衬", "chèn", "shirt"], ["被", "bèi", "quilt"], ["袜", "wà", "socks"]]], ["疒", "nè", "illness", [["病", "bìng", "illness"], ["疼", "téng", "hurt"], ["痛", "tòng", "pain"]]],
    ["广", "guǎng", "shelter, building", [["应", "yīng", "should"], ["度", "dù", "degree"], ["康", "kāng", "healthy"]]], ["阝", "fù", "hill (left) / town (right)", [["那", "nà", "that"], ["陈", "chén", "Chen (surname)"], ["限", "xiàn", "limit"]]],
    ["彳", "chì", "step, going", [["很", "hěn", "very"], ["行", "xíng", "go, OK"]]], ["王", "wáng", "king, jade", [["玩", "wán", "play"], ["球", "qiú", "ball"], ["现", "xiàn", "now"]]],
    ["贝", "bèi", "shell, money", [["贵", "guì", "expensive"], ["财", "cái", "wealth"], ["购", "gòu", "buy"]]], ["页", "yè", "page, head", [["顺", "shùn", "smooth"], ["顾", "gù", "look after"], ["颜", "yán", "colour, face"]]],
    ["米", "mǐ", "rice", [["粒", "lì", "grain"], ["粥", "zhōu", "porridge"], ["料", "liào", "material"]]], ["禾", "hé", "grain", [["秒", "miǎo", "second"], ["种", "zhǒng", "kind, seed"], ["租", "zū", "rent"]]],
    ["大", "dà", "big", [["天", "tiān", "sky, day"], ["太", "tài", "too"], ["夸", "kuā", "praise"]]], ["白", "bái", "white", [["的", "de", "('s)"], ["百", "bǎi", "hundred"]]],
  ];
  let state = TV.load(KEY, null) || {};
  state = { sel: 0, known: {}, qmode: "mean", ...state };
  const save = () => TV.save(KEY, state);
  const main = (r) => [...r[0]][0];
  let voice = null;
  const fv = () => { const vs = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : []; voice = vs.find((v) => /zh[-_]CN/i.test(v.lang)) || vs.find((v) => /^zh/i.test(v.lang)) || null; };
  if ("speechSynthesis" in window) { fv(); speechSynthesis.onvoiceschanged = fv; }
  const say = (t) => { if (!("speechSynthesis" in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "zh-CN"; if (voice) u.voice = voice; u.rate = 0.8; speechSynthesis.speak(u); };
  function grid() {
    const q = $("q").value.trim().toLowerCase();
    $("grid").innerHTML = R.map((r, i) => ({ r, i })).filter(({ r }) => !q || `${r[0]} ${r[1]} ${r[2]} ${r[3].map((x) => x.join(" ")).join(" ")}`.toLowerCase().includes(q) || r[1].normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q))
      .map(({ r, i }) => `<button type="button" class="rad ${state.known[i] ? "known" : ""}" data-i="${i}" aria-pressed="${i === state.sel}"><b>${esc([...r[0]].join(" "))}</b><span>${esc(r[2])}</span></button>`).join("") || `<p class="tv-muted">Nothing found.</p>`;
  }
  function detail() {
    const r = R[state.sel];
    $("detail").innerHTML = `<div class="detail"><div class="big" lang="zh-CN">${esc(main(r))}</div><div><b style="font-size:20px">${esc(r[2])}</b><div class="tv-muted">${esc(r[1])}${[...r[0]].length > 1 ? ` · also written ${esc([...r[0]].slice(1).join(" "))}` : ""}</div></div></div>
      <p class="tv-small" style="margin:12px 0 0">Appears in:</p><div class="ex">${r[3].map(([c, p, m]) => `<button type="button" data-say="${c}" lang="zh-CN"><b>${c}</b><span>${p} · ${esc(m)}</span></button>`).join("")}</div>
      <label class="tv-check" style="margin-top:12px"><input type="checkbox" id="knowIt" ${state.known[state.sel] ? "checked" : ""}> I know this one</label>`;
    $("known").textContent = `${Object.values(state.known).filter(Boolean).length} of ${R.length} known`;
  }
  $("grid").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; state.sel = +b.dataset.i; save(); grid(); detail(); say(R[state.sel][3][0][0]); });
  $("detail").addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (b) say(b.dataset.say); });
  $("detail").addEventListener("change", (e) => { if (e.target.id === "knowIt") { state.known[state.sel] = e.target.checked; save(); grid(); detail(); } });
  $("q").addEventListener("input", grid);
  let qz = null;
  const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
  function quiz() {
    const i = Math.floor(Math.random() * R.length), r = R[i];
    const others = shuffle(R.filter((x) => x !== r)).slice(0, 3);
    if (state.qmode === "mean") qz = { prompt: main(r), cjk: true, answer: r[2], opts: shuffle([r, ...others]).map((x) => x[2]), optCjk: false };
    else { const ex = r[3][Math.floor(Math.random() * r[3].length)]; const wrong = shuffle(R.filter((x) => !x[3].some((y) => y[0] === ex[0]))).slice(0, 3); qz = { prompt: ex[0], sub: `${ex[1]} · ${ex[2]}`, answer: main(r), opts: shuffle([r, ...wrong]).map(main), optCjk: true }; }
    $("quiz").innerHTML = `<div class="q" lang="zh-CN">${esc(qz.prompt)}</div>${qz.sub ? `<div class="tv-muted">${esc(qz.sub)} · which radical is in it?</div>` : `<div class="tv-muted">What does this radical mean?</div>`}<div class="opts">${qz.opts.map((o) => `<button type="button" class="${qz.optCjk ? "cjk" : ""}" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  }
  $("quiz").addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]");
    if (!b || $("quiz").dataset.lock) return;
    const ok = b.dataset.o === qz.answer;
    $("quiz").querySelectorAll("[data-o]").forEach((x) => { if (x.dataset.o === qz.answer) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    $("quiz").dataset.lock = 1;
    setTimeout(() => { delete $("quiz").dataset.lock; quiz(); }, ok ? 600 : 1500);
  });
  $("qmode").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; state.qmode = b.dataset.v; save(); $("qmode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); quiz(); });
  $("qmode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === state.qmode));
  $("toCards").addEventListener("click", () => {
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    if (tc.decks.some((d) => d.lib === "tropradicals")) return TV.toast("Already in TropCards");
    tc.decks.push({ id: uid(), name: "Chinese radicals", icon: "部", lang: "zh-CN", dir: "fb", newPerDay: 10, lib: "tropradicals", cards: R.map((r) => ({ id: uid(), f: [...r[0]].join(" "), r: r[1], b: `${r[2]} (e.g. ${r[3].map((x) => x[0]).join(" ")})`, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc);
    TV.toast(`Added ${R.length} cards to TropCards`);
  });
  window.TropRadicals = { R };
  grid(); detail(); quiz();
})();
