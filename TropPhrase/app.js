/* TropPhrase — Travel phrases that speak. Data stays in this browser (localStorage "tropphrase.v1"). */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropphrase.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const L = { es: ["Español", "es-ES", "🇪🇸"], fr: ["Français", "fr-FR", "🇫🇷"], de: ["Deutsch", "de-DE", "🇩🇪"], it: ["Italiano", "it-IT", "🇮🇹"], pt: ["Português", "pt-PT", "🇵🇹"], nl: ["Nederlands", "nl-NL", "🇳🇱"], tr: ["Türkçe", "tr-TR", "🇹🇷"], ja: ["日本語", "ja-JP", "🇯🇵"], zh: ["中文", "zh-CN", "🇨🇳"], ko: ["한국어", "ko-KR", "🇰🇷"], el: ["Ελληνικά", "el-GR", "🇬🇷"] };
  const ORDER = Object.keys(L);
  // English | es | fr | de | it | pt | nl | tr | ja | zh | ko | el   (non-Latin: "text~romanization")
  const P = `Hello|Hola|Bonjour|Hallo|Ciao / Buongiorno|Olá|Hallo|Merhaba|こんにちは~konnichiwa|你好~nǐ hǎo|안녕하세요~annyeonghaseyo|Γεια σας~Yia sas
Good morning|Buenos días|Bonjour|Guten Morgen|Buongiorno|Bom dia|Goedemorgen|Günaydın|おはようございます~ohayō gozaimasu|早上好~zǎoshang hǎo|좋은 아침입니다~joeun achimimnida|Καλημέρα~Kaliméra
Thank you|Gracias|Merci|Danke|Grazie|Obrigado / Obrigada|Dank je wel|Teşekkür ederim|ありがとうございます~arigatō gozaimasu|谢谢~xièxie|감사합니다~gamsahamnida|Ευχαριστώ~Efcharistó
Please|Por favor|S'il vous plaît|Bitte|Per favore|Por favor|Alstublieft|Lütfen|お願いします~onegai shimasu|请~qǐng|부탁합니다~butakhamnida|Παρακαλώ~Parakaló
Yes / No|Sí / No|Oui / Non|Ja / Nein|Sì / No|Sim / Não|Ja / Nee|Evet / Hayır|はい / いいえ~hai / iie|是 / 不是~shì / bú shì|네 / 아니요~ne / aniyo|Ναι / Όχι~Ne / Óchi
Excuse me|Disculpe|Excusez-moi|Entschuldigung|Mi scusi|Com licença|Pardon|Affedersiniz|すみません~sumimasen|打扰一下~dǎrǎo yíxià|실례합니다~sillyehamnida|Συγγνώμη~Signómi
Sorry|Lo siento|Désolé / Désolée|Es tut mir leid|Mi dispiace|Desculpe|Sorry / Het spijt me|Özür dilerim|ごめんなさい~gomen nasai|对不起~duìbuqǐ|죄송합니다~joesonghamnida|Λυπάμαι~Lypámai
Goodbye|Adiós|Au revoir|Auf Wiedersehen / Tschüss|Arrivederci|Adeus / Tchau|Tot ziens|Hoşça kal|さようなら~sayōnara|再见~zàijiàn|안녕히 계세요~annyeonghi gyeseyo|Αντίο~Andío
I don't understand|No entiendo|Je ne comprends pas|Ich verstehe nicht|Non capisco|Não entendo|Ik begrijp het niet|Anlamıyorum|わかりません~wakarimasen|我听不懂~wǒ tīng bu dǒng|이해 못 했어요~ihae mot haesseoyo|Δεν καταλαβαίνω~Den katalavéno
Do you speak English?|¿Habla inglés?|Parlez-vous anglais ?|Sprechen Sie Englisch?|Parla inglese?|Fala inglês?|Spreekt u Engels?|İngilizce konuşuyor musunuz?|英語を話せますか~eigo o hanasemasu ka|你会说英文吗？~nǐ huì shuō Yīngwén ma|영어 할 줄 아세요?~yeongeo hal jul aseyo|Μιλάτε αγγλικά;~Miláte angliká?
How much is it?|¿Cuánto cuesta?|C'est combien ?|Wie viel kostet das?|Quanto costa?|Quanto custa?|Hoeveel kost het?|Bu ne kadar?|いくらですか~ikura desu ka|多少钱？~duōshao qián|얼마예요?~eolmayeyo|Πόσο κάνει;~Póso kánei?
Where is the toilet?|¿Dónde está el baño?|Où sont les toilettes ?|Wo ist die Toilette?|Dov'è il bagno?|Onde fica a casa de banho?|Waar is het toilet?|Tuvalet nerede?|トイレはどこですか~toire wa doko desu ka|洗手间在哪里？~xǐshǒujiān zài nǎlǐ|화장실이 어디예요?~hwajangsiri eodiyeyo|Πού είναι η τουαλέτα;~Pou íne i toualéta?
The bill, please|La cuenta, por favor|L'addition, s'il vous plaît|Die Rechnung, bitte|Il conto, per favore|A conta, por favor|De rekening, alstublieft|Hesap lütfen|お会計お願いします~okaikei onegai shimasu|买单~mǎidān|계산해 주세요~gyesanhae juseyo|Τον λογαριασμό, παρακαλώ~Ton logariazmó, parakaló
A table for two, please|Una mesa para dos, por favor|Une table pour deux, s'il vous plaît|Einen Tisch für zwei, bitte|Un tavolo per due, per favore|Uma mesa para dois, por favor|Een tafel voor twee, alstublieft|İki kişilik bir masa lütfen|二人です~futari desu|两位~liǎng wèi|두 명이요~du myeongiyo|Ένα τραπέζι για δύο, παρακαλώ~Éna trapézi ya dío, parakaló
Water, please|Agua, por favor|De l'eau, s'il vous plaît|Wasser, bitte|Acqua, per favore|Água, por favor|Water, alstublieft|Su lütfen|お水をください~omizu o kudasai|请给我水~qǐng gěi wǒ shuǐ|물 주세요~mul juseyo|Νερό, παρακαλώ~Neró, parakaló
Help!|¡Socorro!|Au secours !|Hilfe!|Aiuto!|Socorro!|Help!|İmdat!|助けて！~tasukete!|救命！~jiùmìng!|도와주세요!~dowajuseyo!|Βοήθεια!~Voíthia!
I need a doctor|Necesito un médico|J'ai besoin d'un médecin|Ich brauche einen Arzt|Ho bisogno di un medico|Preciso de um médico|Ik heb een dokter nodig|Doktora ihtiyacım var|医者が必要です~isha ga hitsuyō desu|我需要医生~wǒ xūyào yīshēng|의사가 필요해요~uisaga piryohaeyo|Χρειάζομαι γιατρό~Chriázome yatró
Where is the station?|¿Dónde está la estación?|Où est la gare ?|Wo ist der Bahnhof?|Dov'è la stazione?|Onde fica a estação?|Waar is het station?|Tren istasyonu nerede?|駅はどこですか~eki wa doko desu ka|火车站在哪里？~huǒchēzhàn zài nǎlǐ|역이 어디예요?~yeogi eodiyeyo|Πού είναι ο σταθμός;~Pou íne o stathmós?
How do I get to …?|¿Cómo llego a …?|Comment aller à … ?|Wie komme ich zu …?|Come arrivo a …?|Como chego a …?|Hoe kom ik bij …?|…'e nasıl gidebilirim?|…へはどう行けばいいですか~… e wa dō ikeba ii desu ka|…怎么走？~… zěnme zǒu|…에 어떻게 가요?~…e eotteoke gayo|Πώς πάω στο …;~Pos páo sto …?
Cheers!|¡Salud!|Santé !|Prost!|Salute! / Cin cin!|Saúde!|Proost!|Şerefe!|乾杯！~kanpai!|干杯！~gānbēi!|건배!~geonbae!|Στην υγειά μας!~Stin iyiá mas!
Delicious!|¡Delicioso!|C'est délicieux !|Lecker!|Buonissimo!|Delicioso!|Lekker!|Çok lezzetli!|おいしい！~oishii!|好吃！~hǎochī!|맛있어요!~masisseoyo!|Νόστιμο!~Nóstimo!
Can I pay by card?|¿Puedo pagar con tarjeta?|Je peux payer par carte ?|Kann ich mit Karte zahlen?|Posso pagare con la carta?|Posso pagar com cartão?|Kan ik pinnen?|Kartla ödeyebilir miyim?|カードで払えますか~kādo de haraemasu ka|可以刷卡吗？~kěyǐ shuākǎ ma|카드 돼요?~kadeu dwaeyo|Μπορώ να πληρώσω με κάρτα;~Boró na pliróso me kárta?
Nice to meet you|Encantado / Encantada|Enchanté / Enchantée|Freut mich|Piacere|Muito prazer|Aangenaam|Memnun oldum|はじめまして~hajimemashite|很高兴认识你~hěn gāoxìng rènshi nǐ|만나서 반갑습니다~mannaseo bangapseumnida|Χάρηκα~Chárika
My name is …|Me llamo …|Je m'appelle …|Ich heiße …|Mi chiamo …|Chamo-me …|Ik heet …|Benim adım …|私は…です~watashi wa … desu|我叫…~wǒ jiào …|제 이름은 …예요~je ireumeun …yeyo|Με λένε …~Me léne …`.split("\n").map((line) => { const p = line.split("|"); const o = { en: p[0] }; ORDER.forEach((k, i) => { const [t, r] = p[i + 1].split("~"); o[k] = { t, r: r || "" }; }); return o; });
  let state = TV.load(KEY, null) || {};
  state = { lang: "es", slow: false, stars: [], ...state };
  const save = () => TV.save(KEY, state);
  let voices = [];
  const lv = () => { voices = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : []; };
  if ("speechSynthesis" in window) { lv(); speechSynthesis.onvoiceschanged = lv; }
  function say(text, lang) {
    if (!("speechSynthesis" in window)) return TV.toast("Your browser can't speak");
    speechSynthesis.cancel();
    const clean = text.split(" / ")[0].replace(/…/g, "").replace(/[¿¡]/g, "").trim();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = lang;
    const v = voices.find((x) => x.lang.replace("_", "-") === lang) || voices.find((x) => x.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    u.rate = state.slow ? 0.55 : 0.9;
    speechSynthesis.speak(u);
  }
  function render() {
    $("langs").innerHTML = ORDER.map((k) => `<button type="button" class="tv-chip" data-lang="${k}" aria-pressed="${k === state.lang}">${L[k][2]} ${L[k][0]}</button>`).join("");
    const q = $("q").value.trim().toLowerCase();
    $("list").innerHTML = P.map((p, i) => ({ p, i })).filter(({ p }) => !q || `${p.en} ${p[state.lang].t} ${p[state.lang].r}`.toLowerCase().includes(q))
      .sort((a, b) => state.stars.includes(b.i) - state.stars.includes(a.i))
      .map(({ p, i }) => { const x = p[state.lang]; return `<div class="ph ${state.stars.includes(i) ? "star" : ""}"><div class="en">${esc(p.en)}</div><div class="tr" lang="${L[state.lang][1]}">${esc(x.t)}${x.r ? `<span class="ro">${esc(x.r)}</span>` : ""}</div><div class="tv-row" style="flex-wrap:nowrap"><button class="tv-icon-btn" type="button" data-say="${i}" aria-label="Play">🔊</button><button class="tv-icon-btn" type="button" data-star="${i}" aria-label="Star" title="Keep at the top">${state.stars.includes(i) ? "★" : "☆"}</button></div></div>`; }).join("");
  }
  $("langs").addEventListener("click", (e) => { const b = e.target.closest("[data-lang]"); if (b) { state.lang = b.dataset.lang; save(); render(); if (!$("quizCard").hidden) quiz(); } });
  $("list").addEventListener("click", (e) => {
    const s = e.target.closest("[data-say]"), st = e.target.closest("[data-star]");
    if (s) say(P[+s.dataset.say][state.lang].t, L[state.lang][1]);
    if (st) { const i = +st.dataset.star; state.stars = state.stars.includes(i) ? state.stars.filter((x) => x !== i) : [...state.stars, i]; save(); render(); }
  });
  $("q").addEventListener("input", render);
  $("slowly").checked = state.slow;
  $("slowly").addEventListener("change", (e) => { state.slow = e.target.checked; save(); });
  let qz = null;
  function quiz() {
    const i = Math.floor(Math.random() * P.length);
    const others = P.map((_, k) => k).filter((k) => k !== i).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [i, ...others].sort(() => Math.random() - 0.5);
    qz = { i };
    const x = P[i][state.lang];
    $("quiz").innerHTML = `<div class="tv-small">What does this mean?</div><div class="q" lang="${L[state.lang][1]}">${esc(x.t)}${x.r ? `<div class="tv-small">${esc(x.r)}</div>` : ""}</div><div class="opts">${opts.map((k) => `<button type="button" data-o="${k}">${esc(P[k].en)}</button>`).join("")}</div><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-hear>🔊 Hear it</button>`;
    say(x.t, L[state.lang][1]);
  }
  $("quiz").addEventListener("click", (e) => {
    if (e.target.closest("[data-hear]")) return say(P[qz.i][state.lang].t, L[state.lang][1]);
    const b = e.target.closest("[data-o]");
    if (!b || qz.done) return;
    qz.done = true;
    $("quiz").querySelectorAll("[data-o]").forEach((x) => { if (+x.dataset.o === qz.i) x.classList.add("right"); else if (x === b) x.classList.add("wrong"); });
    setTimeout(quiz, +b.dataset.o === qz.i ? 700 : 1600);
  });
  $("quizBtn").addEventListener("click", () => { const h = !$("quizCard").hidden; $("quizCard").hidden = h; $("quizBtn").textContent = h ? "Quiz me" : "Stop quiz"; if (!h) quiz(); });
  $("toCards").addEventListener("click", () => {
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    const lib = "tropphrase-" + state.lang;
    if (tc.decks.some((d) => d.lib === lib)) return TV.toast("That deck is already in TropCards");
    tc.decks.push({ id: uid(), name: `Travel phrases: ${L[state.lang][0]}`, icon: L[state.lang][2], lang: L[state.lang][1], dir: "bf", newPerDay: 10, lib, cards: P.map((p) => ({ id: uid(), f: p[state.lang].t, r: p[state.lang].r, b: p.en, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 })) });
    TV.save("tropcards.v1", tc); TV.toast(`Added ${P.length} ${L[state.lang][0]} phrases to TropCards`);
  });
  window.TropPhrase = { P };
  render();
})();
