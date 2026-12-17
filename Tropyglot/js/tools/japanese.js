// japanese: 30-day Japanese course, same engine as mandarin.js. Mounted in a shadow root by pages/courses.js.
// Saved progress stays in localStorage under the old key, so nothing is lost.
export const STYLE = "\n    \n    .kp { margin-bottom: 16px; }\n    .tabs { margin-bottom: 16px; }\n    .zh { font-family: \"Hiragino Sans\", \"Yu Gothic\", \"Apple SD Gothic Neo\", \"Malgun Gothic\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif; }\n    .big { font-weight: 700; font-size: clamp(44px, 10vw, 76px); line-height: 1.1; }\n    .mid { font-weight: 600; font-size: clamp(26px, 5vw, 36px); line-height: 1.25; }\n    .py { font: 600 20px var(--tv-mono); color: var(--tv-text-2); }\n    .en { color: var(--tv-text-3); }\n    .arena { display: grid; place-items: center; gap: 12px; padding: 24px 12px 28px; text-align: center; min-height: 300px; align-content: center; }\n    .arena .tv-row { justify-content: center; }\n    .dots { display: grid; grid-template-columns: repeat(15, minmax(0, 1fr)); gap: 6px; margin: 4px 0 14px; }\n    .dot { aspect-ratio: 1; min-height: 26px; border-radius: 8px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text-2); font: 600 12px var(--tv-mono); cursor: pointer; padding: 0; }\n    .dot.done { background: var(--tv-accent); border-color: var(--tv-accent); color: var(--tv-accent-ink); }\n    .dot.cur { outline: 2px solid var(--tv-accent); outline-offset: 1px; color: var(--tv-text); }\n    .dayhead { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n    .dayhead h2 { margin: 0; font-size: 24px; font-weight: 800; flex: 1; min-width: 200px; }\n    .lessons { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); margin: 14px 0; }\n    .lessons h3 { margin: 0 0 6px; font-size: 14px; color: var(--tv-text-2); }\n    .lessons p { margin: 0; }\n    .check { padding: 10px 14px; border-radius: 12px; background: var(--tv-accent-soft); margin: 0 0 14px; }\n    .words { display: grid; gap: 8px; }\n    .w { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 4px 12px; align-items: center; padding: 10px 12px; border: 1px solid var(--tv-line); border-radius: 12px; background: var(--tv-raised); }\n    .w .zh { font-size: 22px; font-weight: 600; }\n    .w small { display: block; color: var(--tv-text-3); font-size: 13px; }\n    .w .py { font-size: 14px; }\n    .blocks { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); margin: 12px 0; }\n    .blk { padding: 12px; border-radius: 12px; border: 1px solid var(--tv-line); background: var(--tv-surface); }\n    .blk b { display: block; font-size: 22px; } .blk span { font-size: 13px; color: var(--tv-text-2); }\n    .timer { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: var(--tv-accent-soft); border: 1px solid var(--tv-accent); margin-bottom: 14px; }\n    .timer b { font: 700 22px var(--tv-mono); }\n    .timer span { flex: 1; min-width: 140px; }\n    .picks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; width: min(100%, 560px); }\n    .picks.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    .pick { min-height: 64px; padding: 10px 6px; border-radius: 14px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text); cursor: pointer; font: inherit; display: grid; gap: 2px; justify-items: center; align-content: center; }\n    .pick b { font-size: 20px; } .pick span { font-size: 12px; color: var(--tv-text-3); }\n    .pick svg { width: 54px; height: 22px; }\n    .pick.right { background: var(--tv-ok-soft); border-color: var(--tv-ok); }\n    .pick.wrong { background: var(--tv-danger-soft); border-color: var(--tv-danger); }\n    .rates { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; width: min(100%, 520px); }\n    .rates button small { display: block; font-size: 11px; opacity: .7; }\n    .mic.on { background: var(--tv-danger); color: #fff; border-color: var(--tv-danger); }\n    .result { min-height: 24px; display: grid; gap: 4px; justify-items: center; }\n    .result .zh { font-size: 26px; letter-spacing: .04em; }\n    .ok { color: var(--tv-ok); } .miss { color: var(--tv-danger); text-decoration: underline wavy; }\n    .score { font: 700 15px var(--tv-mono); color: var(--tv-text-2); }\n    .pairs { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }\n    .pair h3 { margin: 0 0 8px; font-size: 16px; }\n    .pair p { margin: 8px 0 0; font-size: 14px; color: var(--tv-text-2); }\n    .pair .tv-row button { flex: 1; }\n    .chat { display: grid; gap: 10px; margin: 14px 0; }\n    .msg { max-width: 85%; padding: 10px 14px; border-radius: 16px; background: var(--tv-raised); border: 1px solid var(--tv-line); }\n    .msg.you { justify-self: end; background: var(--tv-accent-soft); border-color: var(--tv-accent); }\n    .msg .zh { font-size: 22px; font-weight: 600; }\n    .msg .py { font-size: 14px; }\n    .msg .en { font-size: 14px; }\n    .turn { padding: 14px; border-radius: 14px; border: 1px dashed var(--tv-accent); display: grid; gap: 10px; }\n    .turn .prompt { font-size: 18px; font-weight: 600; }\n    .note { font-size: 13px; color: var(--tv-text-3); }\n    .links { display: grid; gap: 8px; }\n    .hideen .en, .hidepy .py { visibility: hidden; }\n    h2.sec { margin: 26px 0 10px; font-size: 20px; font-weight: 800; }\n    .warn { padding: 10px 14px; border-radius: 12px; background: var(--tv-warn-soft); font-size: 14px; margin: 0 0 14px; }\n    @media (max-width: 560px) { .dots { grid-template-columns: repeat(10, minmax(0, 1fr)); } .picks { grid-template-columns: repeat(2, minmax(0, 1fr)); } .rates { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n  ";
export const HTML = "\n    <div class=\"tv-kpis kp\" id=\"kpis\"></div>\n    <nav class=\"tv-tabs tabs\" id=\"tabs\" aria-label=\"Sections\">\n      <button type=\"button\" data-tab=\"today\">Today</button>\n      \n      <button type=\"button\" data-tab=\"sounds\">Sounds</button>\n      <button type=\"button\" data-tab=\"cards\">Flashcards</button>\n      <button type=\"button\" data-tab=\"speak\">Shadowing</button>\n      <button type=\"button\" data-tab=\"roleplay\">Role-play</button>\n      <button type=\"button\" data-tab=\"listen\">Listening</button>\n    </nav>\n    <div class=\"timer\" id=\"timer\" hidden>\n      <span id=\"tmLabel\"></span><b id=\"tmLeft\"></b>\n      <button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"tmGo\">Go there</button>\n      <button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"tmPause\">Pause</button>\n      <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"tmSkip\">Next block</button>\n      <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"tmStop\">Stop</button>\n    </div>\n    <p class=\"warn\" id=\"noVoice\" hidden>Your browser has no Japanese voice, so audio can't play. Use Chrome or Edge, or add Japanese in your system's speech settings.</p>\n\n    <section data-view=\"today\">\n      <div class=\"tv-card tv-card--pad\">\n        <div class=\"dots\" id=\"dots\" aria-label=\"30 days\"></div>\n        <div class=\"dayhead\">\n          <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"prevDay\" aria-label=\"Previous day\">‹</button>\n          <h2 id=\"dayTitle\"></h2>\n          <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"nextDay\" aria-label=\"Next day\">›</button>\n        </div>\n        <p class=\"tv-small\" id=\"weekLabel\" style=\"margin:4px 0 0\"></p>\n        <div class=\"lessons\">\n          <div class=\"blk\"><h3>New material · 20 min</h3><p id=\"material\"></p></div>\n          <div class=\"blk\"><h3>Speaking practice</h3><p id=\"practice\"></p></div>\n        </div>\n        <p class=\"check\" id=\"checkpoint\" hidden></p>\n        <div class=\"blocks\" id=\"blocks\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"startHour\">Start my 60 minutes</button>\n          <button class=\"tv-btn\" type=\"button\" id=\"markDone\"></button>\n          <a class=\"tv-btn tv-btn--ghost\" href=\"#/kana\">Kana drill</a>\n        </div>\n      </div>\n      <h2 class=\"sec\" id=\"wordsTitle\">Today's words</h2>\n      <div class=\"tv-row\" style=\"margin-bottom:10px\"><button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"playAll\">Play all</button><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"hideEnToday\">Hide English</button></div>\n      <div class=\"words\" id=\"todayWords\"></div>\n    </section>\n\n    <section data-view=\"tones\" hidden>\n      <div class=\"tv-segmented\" id=\"toneMode\" style=\"margin-bottom:12px\"><button type=\"button\" data-v=\"single\">Single syllables</button><button type=\"button\" data-v=\"words\">Words from your lessons</button></div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"toneArena\">\n        <div class=\"score\" id=\"toneScore\"></div>\n        <div class=\"zh big\" id=\"toneHz\"></div>\n        <div class=\"py\" id=\"tonePy\"></div>\n        <div class=\"en\" id=\"toneEn\"></div>\n        <div class=\"picks\" id=\"tonePicks\"></div>\n        <div class=\"tv-row\"><button class=\"tv-btn\" type=\"button\" id=\"toneReplay\">Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"toneSlow\">Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"toneNext\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div></div>\n      <h2 class=\"sec\">The four tones</h2>\n      <div class=\"picks\" id=\"toneRef\" style=\"width:100%\"></div>\n      <p class=\"note\" style=\"margin-top:12px\">Tap a tone to hear 妈 麻 马 骂. Tone changes: two 3rd tones in a row become 2 + 3 (你好 sounds ní hǎo); 不 becomes bú before a 4th tone; 一 becomes yí before a 4th tone and yì before the others. Want to check your own tones with the microphone? <a href=\"#/tones\">Tones</a> has a “Say it” mode.</p>\n    </section>\n\n    <section data-view=\"sounds\" hidden>\n      <p class=\"tv-lead\" style=\"margin:0 0 14px;font-size:16px\">The sounds English speakers mix up. Tap each to hear it, then press Test: you hear one of the two and pick which.</p>\n      <div class=\"pairs\" id=\"pairs\"></div>\n    </section>\n\n    <section data-view=\"cards\" hidden>\n      <div class=\"tv-row\" style=\"margin-bottom:12px\">\n        <div class=\"tv-segmented\" id=\"cardDir\"><button type=\"button\" data-v=\"say\">Say it (English → Japanese)</button><button type=\"button\" data-v=\"hear\">Hear it</button><button type=\"button\" data-v=\"read\">Read it</button></div>\n      </div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"cardArena\"></div></div>\n      <div class=\"tv-row\" style=\"margin-top:12px\">\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"moreNew\">10 more new cards</button>\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"toCards\">Copy all words to TropCards</button>\n      </div>\n      <h2 class=\"sec\">All your words</h2>\n      <input class=\"tv-input\" type=\"search\" id=\"wordSearch\" placeholder=\"Search Japanese, romanization or English\" aria-label=\"Search words\" style=\"margin-bottom:10px\">\n      <div class=\"words\" id=\"allWords\"></div>\n    </section>\n\n    <section data-view=\"speak\" hidden>\n      <div class=\"tv-row\" style=\"margin-bottom:12px\">\n        <div class=\"tv-segmented\" id=\"spWeek\"><button type=\"button\" data-v=\"1\">Week 1</button><button type=\"button\" data-v=\"2\">Week 2</button><button type=\"button\" data-v=\"3\">Week 3</button><button type=\"button\" data-v=\"4\">Week 4</button></div>\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"spHide\">Hide pinyin</button>\n      </div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"spArena\">\n        <div class=\"score\" id=\"spCount\"></div>\n        <div class=\"zh big\" id=\"spHz\"></div>\n        <div class=\"py\" id=\"spPy\"></div>\n        <div class=\"en\" id=\"spEn\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn\" type=\"button\" id=\"spPlay\">Play <span class=\"tv-kbd\">R</span></button>\n          <button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"spSlow\">Slower</button>\n          <button class=\"tv-btn mic\" type=\"button\" id=\"spMic\">Check my pronunciation</button>\n        </div>\n        <div class=\"result\" id=\"spResult\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"spPrev\">Previous</button>\n          <button class=\"tv-btn\" type=\"button\" id=\"spAuto\">Auto-shadow</button>\n          <button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"spNext\">Next <span class=\"tv-kbd\">Enter</span></button>\n        </div>\n      </div></div>\n      <p class=\"note\" style=\"margin-top:10px\">Shadowing: listen, then repeat out loud straight away, copying the melody. Auto-shadow plays each phrase and leaves you a pause to repeat it. The pronunciation check uses your browser's speech recognition (Chrome, Edge or Safari); it may write a different character that sounds the same.</p>\n    </section>\n\n    <section data-view=\"roleplay\" hidden>\n      <div class=\"tv-chips\" id=\"rpPick\" style=\"margin-bottom:12px\"></div>\n      <div class=\"tv-card tv-card--pad\">\n        <div class=\"tv-row\"><b id=\"rpTitle\" style=\"flex:1\"></b><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"rpEn\">Hide English</button><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"rpRestart\">Start over</button></div>\n        <div class=\"chat\" id=\"rpChat\"></div>\n        <div id=\"rpTurn\"></div>\n      </div>\n      <p class=\"note\" style=\"margin-top:10px\">Your lines are shown in English. Say them in Japanese, check with the microphone, or show the answer. For a real person to talk to, try HelloTalk or Tandem (both free).</p>\n    </section>\n\n    <section data-view=\"listen\" hidden>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"lsArena\">\n        <div class=\"score\" id=\"lsScore\"></div>\n        <div class=\"zh mid\" id=\"lsHz\"></div>\n        <div class=\"py\" id=\"lsPy\"></div>\n        <div class=\"picks two\" id=\"lsPicks\"></div>\n        <div class=\"tv-row\"><button class=\"tv-btn\" type=\"button\" id=\"lsReplay\">Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"lsSlow\">Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"lsNext\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div></div>\n      <h2 class=\"sec\">Free listening outside TropVerse</h2>\n      <div class=\"links\">\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=japanese+ammo+with+misa+beginner\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Japanese Ammo with Misa</span><span class=\"tv-item__meta\">Grammar and pronunciation for beginners</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=comprehensible+japanese+complete+beginner\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Comprehensible Japanese</span><span class=\"tv-item__meta\">Easy listening for beginners</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=japanesepod101+absolute+beginner\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">JapanesePod101</span><span class=\"tv-item__meta\">Short lessons and dialogues</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.hellotalk.com\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">HelloTalk</span><span class=\"tv-item__meta\">Free language exchange with native speakers</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.tandem.net\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Tandem</span><span class=\"tv-item__meta\">Free language exchange, voice and video calls</span></span></a>\n      </div>\n    </section>\n  ";

export function mount(root, opts = {}) {
  const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

  const TV = window.TropVerse;
  const $ = (id) => root.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropjapanese.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  /* ---------- course data (Japanese) ---------- */
  const WEEKS = ["Week 1 · Kana and first words", "Week 2 · Small talk with people", "Week 3 · Travelling in Japan", "Week 4 · Real conversations"];
  const CHECKS = {"7": "Checkpoint: you can read hiragana and introduce yourself politely.", "14": "Checkpoint: you can ask and answer name, country, job, languages and hobbies, and ask someone to repeat.", "21": "Checkpoint: you can order food, shop, buy a train ticket and check into a hotel.", "30": "Final checkpoint: a 10-minute chat and a travel day in Japanese, slowly but without English."};
  const PLAN = [["Hiragana あ–そ", "Open the Kana drill and learn あいうえお to さしすせそ.", "Say each sound out loud as you answer."], ["Hiragana た–ほ", "Kana drill: たちつてと to はひふへほ.", "Watch out for し (shi), ち (chi), つ (tsu), ふ (fu)."], ["Hiragana ま–ん", "Kana drill: the rest of hiragana, plus ゛ (が, ざ, だ, ば) and ゜ (ぱ).", "Read 20 random kana aloud."], ["Sounds of Japanese", "Sounds tab: long vowels, small っ, the r sound. Every syllable gets the same length.", "Test yourself on each pair."], ["Greetings", "Hello, thanks, sorry, goodbye, and 1 to 10.", "Shadow each phrase 5 times."], ["Who you are", "Your name, where you're from, nice to meet you.", "Say your introduction 10 times."], ["Review", "Review day: 30 minutes. Flashcards plus the kana drill.", "Role-play “Meeting someone”, the first lines."], ["Katakana", "Kana drill, katakana: it's used for foreign words like コーヒー (coffee).", "Read the katakana words in today's list."], ["Questions people ask", "Country, job, how long you're staying.", "Answer each question aloud without looking."], ["Languages and Japan", "What you speak, that you're learning Japanese, modest replies.", "Role-play “Meeting someone”."], ["Family and hobbies", "Family words and what you like doing.", "Describe your family and hobbies in 5 sentences."], ["です and ます", "Polite sentence endings: ～です, ～ます, ～ません, ～ましたか.", "Turn 5 sentences into questions with か."], ["Rescue phrases", "What to say when you get lost in a conversation.", "Use each rescue phrase once in a chat."], ["Review", "Review day: 30 minutes.", "“Meeting someone” with English hidden."], ["Numbers and money", "Numbers to 10,000 and prices in yen.", "Say 15 random prices aloud."], ["Restaurant", "Ordering, asking for the bill.", "Role-play “Restaurant”."], ["Convenience store and shops", "Buying things, bags, paying by card.", "Role-play “Shop”."], ["Directions and trains", "Stations, left, right, which platform.", "Role-play “Train station”."], ["Hotel", "Check-in, check-out, Wi-Fi, breakfast.", "Say each hotel sentence 5 times."], ["Problems", "Lost, unwell, asking for help.", "Run 3 problem scenarios aloud."], ["Review", "Review day: 30 minutes.", "Restaurant, Shop and Train role-plays in a row."], ["Opinions and feelings", "Delicious, fun, tired, I think…", "Give your opinion on 5 things."], ["Past and plans", "～ました (did) and ～たいです (want to).", "Talk about yesterday and your plans."], ["Keeping a chat going", "Reactions: そうですか, 本当?, いいですね.", "Role-play with English hidden; react to every line."], ["Travel marathon", "No new words: every travel role-play in one go.", "English hidden."], ["Small-talk marathon", "Phrases for ending a chat.", "“Meeting someone” twice, then a chat on HelloTalk or Tandem."], ["Live chat", "20 minutes with a native speaker.", "Write down what you couldn't say, then learn it."], ["Listening", "Listening tab, then a short beginner video.", "Shadow the parts you missed."], ["Weak spots", "Flashcards you missed most come first today.", "Drill your hardest kana."], ["Final test", "20 minutes Japanese only: small talk plus a travel role-play.", "Check yourself against all four checkpoints."]];
  const V = [[1, "あ", "a", "a (vowel)"], [1, "い", "i", "i (vowel)"], [1, "う", "u", "u (vowel)"], [1, "え", "e", "e (vowel)"], [1, "お", "o", "o (vowel)"], [1, "あい", "ai", "love"], [1, "いえ", "ie", "house"], [2, "いいえ", "iie", "no"], [2, "はい", "hai", "yes"], [2, "ねこ", "neko", "cat"], [2, "いぬ", "inu", "dog"], [2, "すし", "sushi", "sushi"], [3, "みず", "mizu", "water"], [3, "ごはん", "gohan", "rice, meal"], [3, "やま", "yama", "mountain"], [3, "わたし", "watashi", "I, me"], [3, "あなた", "anata", "you"], [4, "おばさん", "obasan", "aunt"], [4, "おばあさん", "obāsan", "grandmother"], [4, "きって", "kitte", "stamp"], [4, "きて", "kite", "come"], [4, "ここ", "koko", "here"], [5, "こんにちは", "konnichiwa", "hello"], [5, "おはようございます", "ohayō gozaimasu", "good morning"], [5, "こんばんは", "konbanwa", "good evening"], [5, "ありがとうございます", "arigatō gozaimasu", "thank you"], [5, "すみません", "sumimasen", "excuse me, sorry"], [5, "さようなら", "sayōnara", "goodbye"], [5, "いち", "ichi", "one"], [5, "に", "ni", "two"], [5, "さん", "san", "three"], [5, "よん", "yon", "four"], [5, "ご", "go", "five"], [5, "ろく", "roku", "six"], [5, "なな", "nana", "seven"], [5, "はち", "hachi", "eight"], [5, "きゅう", "kyū", "nine"], [5, "じゅう", "jū", "ten"], [6, "はじめまして", "hajimemashite", "nice to meet you (first time)"], [6, "わたしは…です", "watashi wa … desu", "I am …"], [6, "アメリカ人です", "Amerika-jin desu.", "I'm American."], [6, "イギリス人です", "Igirisu-jin desu.", "I'm British."], [6, "よろしくおねがいします", "yoroshiku onegaishimasu", "pleased to meet you"], [6, "おげんきですか", "ogenki desu ka?", "how are you?"], [6, "げんきです", "genki desu", "I'm fine"], [8, "コーヒー", "kōhī", "coffee"], [8, "ホテル", "hoteru", "hotel"], [8, "タクシー", "takushī", "taxi"], [8, "トイレ", "toire", "toilet"], [8, "カード", "kādo", "card"], [8, "ビール", "bīru", "beer"], [9, "おくにはどちらですか", "okuni wa dochira desu ka?", "which country are you from?"], [9, "おしごとはなんですか", "oshigoto wa nan desu ka?", "what's your job?"], [9, "がくせいです", "gakusei desu", "I'm a student"], [9, "かいしゃいんです", "kaishain desu", "I'm an office worker"], [9, "どのくらいいますか", "dono kurai imasu ka?", "how long are you staying?"], [9, "いっしゅうかんです", "isshūkan desu", "one week"], [10, "えいごをはなします", "eigo o hanashimasu", "I speak English"], [10, "にほんごをべんきょうしています", "nihongo o benkyō shite imasu", "I'm studying Japanese"], [10, "にほんごがじょうずですね", "nihongo ga jōzu desu ne", "your Japanese is good"], [10, "いいえ、まだまだです", "iie, mada mada desu", "no, I still have a long way to go"], [10, "すこしだけ", "sukoshi dake", "just a little"], [11, "かぞく", "kazoku", "family"], [11, "ちち", "chichi", "my father"], [11, "はは", "haha", "my mother"], [11, "あに", "ani", "my older brother"], [11, "あね", "ane", "my older sister"], [11, "ともだち", "tomodachi", "friend"], [11, "しゅみはなんですか", "shumi wa nan desu ka?", "what are your hobbies?"], [11, "えいがが好きです", "eiga ga suki desu", "I like films"], [11, "りょこう", "ryokō", "travel"], [12, "いきます", "ikimasu", "go"], [12, "たべます", "tabemasu", "eat"], [12, "のみます", "nomimasu", "drink"], [12, "わかりません", "wakarimasen", "I don't understand"], [12, "いきましたか", "ikimashita ka?", "did you go?"], [13, "もういちどおねがいします", "mō ichido onegaishimasu", "once more, please"], [13, "ゆっくりおねがいします", "yukkuri onegaishimasu", "slowly, please"], [13, "…はにほんごでなんですか", "… wa nihongo de nan desu ka?", "how do you say … in Japanese?"], [13, "どういういみですか", "dō iu imi desu ka?", "what does it mean?"], [13, "わかりました", "wakarimashita", "I understand, got it"], [15, "いくらですか", "ikura desu ka?", "how much is it?"], [15, "ひゃく", "hyaku", "hundred"], [15, "せん", "sen", "thousand"], [15, "いちまん", "ichiman", "ten thousand"], [15, "えん", "en", "yen"], [15, "たかいです", "takai desu", "it's expensive"], [15, "やすいです", "yasui desu", "it's cheap"], [16, "なんめいさまですか", "nanmei-sama desu ka?", "how many people?"], [16, "ひとりです", "hitori desu", "one person"], [16, "メニューをください", "menyū o kudasai", "the menu, please"], [16, "これをください", "kore o kudasai", "this one, please"], [16, "おすすめはなんですか", "osusume wa nan desu ka?", "what do you recommend?"], [16, "おいしいです", "oishii desu", "it's delicious"], [16, "おかいけいおねがいします", "okaikei onegaishimasu", "the bill, please"], [16, "いただきます", "itadakimasu", "(said before eating)"], [16, "ごちそうさまでした", "gochisōsama deshita", "thank you for the meal"], [17, "ふくろはいりますか", "fukuro wa irimasu ka?", "do you need a bag?"], [17, "だいじょうぶです", "daijōbu desu", "I'm fine, no thanks"], [17, "カードでいいですか", "kādo de ii desu ka?", "is card OK?"], [17, "あたためますか", "atatamemasu ka?", "shall I heat it up?"], [17, "…はありますか", "… wa arimasu ka?", "do you have …?"], [18, "えきはどこですか", "eki wa doko desu ka?", "where is the station?"], [18, "みぎ", "migi", "right"], [18, "ひだり", "hidari", "left"], [18, "まっすぐ", "massugu", "straight on"], [18, "…までいくらですか", "… made ikura desu ka?", "how much to …?"], [18, "なんばんせんですか", "nanbansen desu ka?", "which platform?"], [18, "きっぷ", "kippu", "ticket"], [18, "トイレはどこですか", "toire wa doko desu ka?", "where is the toilet?"], [19, "よやくしています", "yoyaku shite imasu", "I have a reservation"], [19, "パスポート", "pasupōto", "passport"], [19, "チェックイン", "chekkuin", "check-in"], [19, "チェックアウトはなんじですか", "chekkuauto wa nanji desu ka?", "what time is check-out?"], [19, "WiFiはありますか", "waifai wa arimasu ka?", "is there Wi-Fi?"], [19, "きょう", "kyō", "today"], [19, "あした", "ashita", "tomorrow"], [20, "たすけてください", "tasukete kudasai", "please help me"], [20, "みちにまよいました", "michi ni mayoimashita", "I'm lost"], [20, "きぶんがわるいです", "kibun ga warui desu", "I feel unwell"], [20, "びょういん", "byōin", "hospital"], [20, "けいさつ", "keisatsu", "police"], [22, "たのしいです", "tanoshii desu", "it's fun"], [22, "きれいです", "kirei desu", "it's beautiful"], [22, "つかれました", "tsukaremashita", "I'm tired"], [22, "おなかがすきました", "onaka ga sukimashita", "I'm hungry"], [22, "…とおもいます", "… to omoimasu", "I think …"], [23, "きのう", "kinō", "yesterday"], [23, "きょうとにいきました", "Kyōto ni ikimashita", "I went to Kyoto"], [23, "ふじさんにいきたいです", "Fujisan ni ikitai desu", "I want to go to Mount Fuji"], [23, "らいねん", "rainen", "next year"], [24, "そうですか", "sō desu ka", "is that so?"], [24, "ほんとうですか", "hontō desu ka?", "really?"], [24, "いいですね", "ii desu ne", "that's nice"], [24, "なぜですか", "naze desu ka?", "why?"], [24, "それから?", "sorekara?", "and then?"], [26, "またあいましょう", "mata aimashō", "let's meet again"], [26, "かんぱい", "kanpai", "cheers"], [26, "きをつけて", "ki o tsukete", "take care"]].map(([d, h, p, e]) => ({ d, h, p, e }));
  const RP = [{"id": "meet", "name": "Meeting someone", "day": 10, "lines": [["p", "こんにちは!おくにはどちらですか。", "Konnichiwa! Okuni wa dochira desu ka?", "Hello! Which country are you from?"], ["y", "アメリカです。はじめまして。", "Amerika desu. Hajimemashite.", "America. Nice to meet you."], ["p", "はじめまして。にほんごがじょうずですね!", "Hajimemashite. Nihongo ga jōzu desu ne!", "Nice to meet you. Your Japanese is good!"], ["y", "いいえ、まだまだです。", "Iie, mada mada desu.", "No, I still have a long way to go."], ["p", "おしごとはなんですか。", "Oshigoto wa nan desu ka?", "What's your job?"], ["y", "がくせいです。にほんごをべんきょうしています。", "Gakusei desu. Nihongo o benkyō shite imasu.", "I'm a student. I'm studying Japanese."], ["p", "そうですか!どのくらいいますか。", "Sō desu ka! Dono kurai imasu ka?", "I see! How long are you staying?"], ["y", "いっしゅうかんです。", "Isshūkan desu.", "One week."], ["p", "たのしんでくださいね。", "Tanoshinde kudasai ne.", "Enjoy it!"], ["y", "ありがとうございます。よろしくおねがいします。", "Arigatō gozaimasu. Yoroshiku onegaishimasu.", "Thank you. Pleased to meet you."]]}, {"id": "food", "name": "Restaurant", "day": 16, "lines": [["p", "いらっしゃいませ!なんめいさまですか。", "Irasshaimase! Nanmei-sama desu ka?", "Welcome! How many people?"], ["y", "ひとりです。", "Hitori desu.", "Just one."], ["p", "こちらへどうぞ。", "Kochira e dōzo.", "This way, please."], ["y", "メニューをください。", "Menyū o kudasai.", "The menu, please."], ["p", "はい、どうぞ。", "Hai, dōzo.", "Here you are."], ["y", "おすすめはなんですか。", "Osusume wa nan desu ka?", "What do you recommend?"], ["p", "ラーメンがおすすめです。", "Rāmen ga osusume desu.", "The ramen."], ["y", "じゃあ、ラーメンをください。", "Jā, rāmen o kudasai.", "Then ramen, please."], ["p", "おのみものは?", "Onomimono wa?", "Something to drink?"], ["y", "おみずをください。", "Omizu o kudasai.", "Water, please."], ["p", "ありがとうございました!", "Arigatō gozaimashita!", "Thank you very much!"], ["y", "おかいけいおねがいします。", "Okaikei onegaishimasu.", "The bill, please."]]}, {"id": "shop", "name": "Shop", "day": 17, "lines": [["p", "いらっしゃいませ。", "Irasshaimase.", "Welcome."], ["y", "これはいくらですか。", "Kore wa ikura desu ka?", "How much is this?"], ["p", "せんえんです。", "Sen-en desu.", "1,000 yen."], ["y", "じゃあ、これをください。", "Jā, kore o kudasai.", "Then I'll take this."], ["p", "ふくろはいりますか。", "Fukuro wa irimasu ka?", "Do you need a bag?"], ["y", "だいじょうぶです。カードでいいですか。", "Daijōbu desu. Kādo de ii desu ka?", "No thanks. Is card OK?"], ["p", "はい、だいじょうぶです。", "Hai, daijōbu desu.", "Yes, that's fine."], ["y", "ありがとうございます。", "Arigatō gozaimasu.", "Thank you."]]}, {"id": "train", "name": "Train station", "day": 18, "lines": [["y", "すみません、えきはどこですか。", "Sumimasen, eki wa doko desu ka?", "Excuse me, where is the station?"], ["p", "まっすぐいって、みぎです。", "Massugu itte, migi desu.", "Go straight, then it's on the right."], ["y", "ゆっくりおねがいします。", "Yukkuri onegaishimasu.", "Slowly, please."], ["p", "まっすぐ、それからみぎです。", "Massugu, sorekara migi desu.", "Straight, then right."], ["y", "わかりました。ありがとうございます。", "Wakarimashita. Arigatō gozaimasu.", "Got it. Thank you."], ["p", "どういたしまして。", "Dō itashimashite.", "You're welcome."], ["y", "きょうとまでいくらですか。", "Kyōto made ikura desu ka?", "How much to Kyoto?"], ["p", "いちまんよんせんえんです。", "Ichiman yonsen-en desu.", "14,000 yen."], ["y", "なんばんせんですか。", "Nanbansen desu ka?", "Which platform?"], ["p", "じゅうよんばんせんです。", "Jūyonbansen desu.", "Platform 14."]]}];
  const PAIRS = [["Short or long vowel", ["おばさん", "obasan", "aunt"], ["おばあさん", "obāsan", "grandmother"], "Long vowels last twice as long and change the word. Count the beats: o-ba-sa-n (4) vs o-ba-a-sa-n (5)."], ["Small っ", ["きて", "kite", "come"], ["きって", "kitte", "stamp"], "Small っ is a short silent pause before the consonant, like the gap in “bookcase”."], ["Japanese r", ["ら", "ra", "ra"], ["だ", "da", "da"], "Japanese r is a quick tap of the tongue, between English r, l and d, like the tt in American “butter”."], ["tsu or su", ["つ", "tsu", "tsu"], ["す", "su", "su"], "tsu is like the ts in “cats”. su is a plain s; the u is often almost silent."], ["shi or chi", ["し", "shi", "shi"], ["ち", "chi", "chi"], "Like English “she” and “cheap”, but shorter."], ["fu or hu", ["ふ", "fu", "fu"], ["ほ", "ho", "ho"], "ふ is not an English f: blow air gently through rounded lips, like blowing out a candle."]];
  /* ---------- tones ---------- */
  const TSETS = [["妈", "麻", "马", "骂", "ma"], ["八", "拔", "把", "爸", "ba"], ["汤", "糖", "躺", "烫", "tang"], ["衣", "姨", "椅", "意", "yi"], ["七", "骑", "起", "气", "qi"], ["通", "同", "桶", "痛", "tong"], ["搭", "答", "打", "大", "da"], ["书", "熟", "鼠", "树", "shu"], ["飞", "肥", "匪", "费", "fei"]];
  const MARK = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", ü: "ǖǘǚǜ" };
  const withTone = (syl, t) => { const v = /a|e/.test(syl) ? syl.match(/a|e/)[0] : /ou/.test(syl) ? "o" : [...syl].reverse().find((c) => MARK[c]); return syl.replace(v, MARK[v][t - 1]); };
  const TNAME = ["High and flat", "Rising", "Low, dipping", "Falling"];
  const CONTOUR = { 1: [[0, 5], [100, 5]], 2: [[0, 3], [100, 5]], 3: [[0, 2], [40, 1], [100, 4]], 4: [[0, 5], [100, 1]] };
  const svgT = (t) => `<svg viewBox="-6 -4 112 64" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="var(--tv-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${CONTOUR[t].map(([x, y]) => `${x},${56 - (y - 1) * 14}`).join(" ")}"/></svg>`;
  const tonesOf = (py) => { const out = []; for (const ch of py.normalize("NFD")) { const k = "\u0304\u0301\u030c\u0300".indexOf(ch); if (k >= 0) out.push(k + 1); } return out; };
  const isHan = (s) => /^[\u4e00-\u9fff]+$/.test(s);
  const toneWords = () => unlocked().filter((v) => { if (!isHan(v.h) || v.h.length < 2 || v.h.length > 3) return false; const t = tonesOf(v.p); return t.length === v.h.length && !t.join("").includes("33"); });

  /* ---------- state ---------- */
  let state = TV.load(KEY, null) || {};
  state = { day: 1, done: {}, cards: {}, newDay: "", newCnt: 0, extra: 0, log: {}, tone: { r: 0, t: 0 }, ls: { r: 0, t: 0 }, rp: {}, dir: "say", toneMode: "single", spWeek: 1, hideEn: false, hidePy: false, rpEn: true, ...state };
  const dn = () => Math.round((parseDay(dayKey()) - new Date(2020, 0, 1)) / 864e5);
  const unlocked = () => V.filter((v) => v.d <= state.day);
  const dueCount = () => { const t = dn(); return unlocked().filter((v) => state.cards[v.h] && state.cards[v.h].d <= t).length; };
  const learned = () => Object.values(state.cards).filter((c) => c.i >= 1).length;
  function save() { state.sum = { day: state.day, title: PLAN[state.day - 1][0], due: dueCount() }; TV.save(KEY, state); }
  function touch() { if (!state.log[dayKey()]) { state.log[dayKey()] = 1; TV.log("tropyglot", "Practised", "Japanese day " + state.day); } }
  function streak() { let n = 0; const d = new Date(); if (!state.log[dayKey(d)]) d.setDate(d.getDate() - 1); while (state.log[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const weekOf = (d) => Math.min(4, Math.ceil(d / 7));

  /* ---------- speech out ---------- */
  let voice = null;
  function findVoice() {
    const vs = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /ja[-_]JP/i.test(v.lang) && /google|nanami|keita|natural|online|kyoko/i.test(v.name)) || vs.find((v) => /^ja/i.test(v.lang)) || null;
    if (voice || vs.length) $("noVoice").hidden = !!voice;
    return voice;
  }
  if ("speechSynthesis" in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; setTimeout(() => { if (!findVoice()) $("noVoice").hidden = false; }, 2000); } else $("noVoice").hidden = false;
  const hush = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  function say(text, slow) {
    return new Promise((res) => {
      if (!("speechSynthesis" in window)) return res();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/…/g, ""));
      u.lang = "ja-JP"; if (voice) u.voice = voice;
      u.rate = slow ? 0.55 : 0.85;
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + text.length * 700);
      speechSynthesis.speak(u);
    });
  }
  on(root, "click", (e) => { const b = e.target.closest("[data-say]"); if (b) say(b.dataset.say, b.hasAttribute("data-slow")); });

  /* ---------- speech in: check pronunciation ---------- */
  const DG = "零一二三四五六七八九";
  function n2z(n) {
    if (n < 10) return DG[n];
    if (n < 20) return "十" + (n % 10 ? DG[n % 10] : "");
    if (n < 100) return DG[Math.floor(n / 10)] + "十" + (n % 10 ? DG[n % 10] : "");
    if (n < 1000) { const r = n % 100; return DG[Math.floor(n / 100)] + "百" + (r ? (r < 10 ? "零" + DG[r] : (r < 20 ? "一" : "") + n2z(r)) : ""); }
    const r = n % 1000; return DG[Math.floor(n / 1000)] + "千" + (r ? (r < 100 ? "零" : "") + n2z(r) : "");
  }
  const norm = (s) => String(s).replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[^\u3040-\u309f\u4e00-\u9fff0-9]/g, "");
  function compare(expected, heard) {
    const a = [...norm(expected)], b = [...norm(heard)];
    const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = new Array(a.length).fill(false); let i = 0, j = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { hit[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { a, hit, score: a.length ? hit.filter(Boolean).length / a.length : 0 };
  }
  let recog = null;
  function check(expected, out, btn, onDone) {
    if (!SR) { out.innerHTML = `<span class="note">Your browser can't listen. Use Chrome, Edge or Safari, or say it out loud and press “Show answer”.</span>`; return; }
    if (recog) { try { recog.stop(); } catch (e) {} return; }
    hush();
    const r = new SR(); recog = r;
    r.lang = "ja-JP"; r.interimResults = false; r.maxAlternatives = 4;
    const label = btn.textContent; btn.classList.add("on"); btn.textContent = "Listening… speak now";
    out.innerHTML = "";
    r.onresult = (e) => {
      const alts = [...e.results[0]].map((x) => x.transcript);
      const best = alts.map((h) => ({ h, c: compare(expected, h) })).sort((x, y) => y.c.score - x.c.score)[0];
      const s = best.c.score, verdict = s >= 0.85 ? ["ok", "Spot on!"] : s >= 0.6 ? ["", "Close. Listen again and repeat."] : ["miss", "Not yet. Play it slowly and try again."];
      out.innerHTML = `<div class="zh">${best.c.a.map((ch, k) => `<span class="${best.c.hit[k] ? "ok" : "miss"}">${esc(ch)}</span>`).join("")}</div><div class="note">I heard: “${esc(best.h)}”</div><b class="${verdict[0]}">${verdict[1]}</b>`;
      if (s >= 0.6 && opts.xp) opts.xp(3);
      touch(); save();
      if (onDone) onDone(s);
    };
    r.onerror = (e) => { out.innerHTML = `<span class="note">${e.error === "not-allowed" || e.error === "service-not-allowed" ? "The microphone is blocked. Allow it in the address bar and try again." : e.error === "no-speech" ? "I didn't hear anything. Press the button and speak right away." : "Speech recognition didn't work (" + esc(e.error) + "). Check your internet connection."}</span>`; };
    r.onend = () => { recog = null; btn.classList.remove("on"); btn.textContent = label; };
    try { r.start(); } catch (e) { recog = null; btn.classList.remove("on"); btn.textContent = label; }
  }
  const micBtn = (cls, id) => SR ? `<button class="tv-btn mic ${cls || ""}" type="button" id="${id}">Check my pronunciation</button>` : "";

  /* ---------- tabs ---------- */
  const TABS = ["today", "sounds", "cards", "speak", "roleplay", "listen"];
  let view = "today";
  function show(v) {
    if (!TABS.includes(v)) v = "today";
    view = v;
    root.querySelectorAll("[data-view]").forEach((s) => (s.hidden = s.dataset.view !== v));
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === v));
    hush();
    stopAuto();
    ({ today: renderToday, tones: () => toneRound(true), sounds: renderPairs, cards: startCards, speak: renderSpeak, roleplay: renderRP, listen: () => lsRound(true) })[v]();
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) show(b.dataset.tab); });
  function seg(id, val, onPick) {
    const el = $(id);
    el.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(val))));
    el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); onPick(b.dataset.v); };
  }

  function renderKpis() {
    $("kpis").innerHTML = [[`Day ${state.day}`, "of 30"], [streak(), streak() === 1 ? "day streak" : "days streak"], [dueCount(), "cards due"], [learned(), "words learned"]].map(([b, s]) => `<div class="tv-kpi"><b>${b}</b><span>${s}</span></div>`).join("");
  }

  /* ---------- Today ---------- */
  const wordRow = (v) => `<div class="w"><button class="tv-icon-btn" type="button" data-say="${esc(v.h)}" aria-label="Play">▶</button><div><span class="zh" lang="ja-JP">${esc(v.h)}</span> <span class="py">${esc(v.p)}</span><small class="en">${esc(v.e)}</small></div><button class="tv-icon-btn" type="button" data-say="${esc(v.h)}" data-slow aria-label="Play slowly" title="Slowly">½</button></div>`;
  function renderToday() {
    const d = state.day, P = PLAN[d - 1];
    $("dots").innerHTML = PLAN.map((_, i) => `<button type="button" class="dot ${state.done[i + 1] ? "done" : ""} ${i + 1 === d ? "cur" : ""}" data-day="${i + 1}" aria-label="Day ${i + 1}${state.done[i + 1] ? ", done" : ""}">${i + 1}</button>`).join("");
    $("dayTitle").textContent = `Day ${d} · ${P[0]}`;
    $("weekLabel").textContent = WEEKS[weekOf(d) - 1];
    $("material").textContent = P[1];
    $("practice").textContent = P[2];
    $("checkpoint").hidden = !CHECKS[d]; $("checkpoint").textContent = CHECKS[d] || "";
    const short = [7, 14, 21].includes(d);
    $("blocks").innerHTML = BLOCKS.map(([n, m], i) => `<div class="blk"><b>${short && i ? Math.round(m / 2) : m} min</b><span>${i + 1}. ${n}</span></div>`).join("");
    $("markDone").textContent = state.done[d] ? "Done ✓ (undo)" : "Mark day done";
    const words = V.filter((v) => v.d === d);
    $("wordsTitle").textContent = words.length ? `Today's words (${words.length})` : "No new words today: review the earlier ones";
    $("todayWords").innerHTML = (words.length ? words : V.filter((v) => v.d < d && v.d > d - 7)).map(wordRow).join("");
    $("todayWords").classList.toggle("hideen", state.hideEn);
    $("hideEnToday").textContent = state.hideEn ? "Show English" : "Hide English";
    renderKpis();
  }
  $("dots").addEventListener("click", (e) => { const b = e.target.closest("[data-day]"); if (b) { state.day = +b.dataset.day; save(); renderToday(); } });
  $("prevDay").onclick = () => { if (state.day > 1) { state.day--; save(); renderToday(); } };
  $("nextDay").onclick = () => { if (state.day < 30) { state.day++; save(); renderToday(); } };
  $("markDone").onclick = () => {
    const d = state.day;
    if (state.done[d]) delete state.done[d];
    else { state.done[d] = 1; touch(); TV.toast(d === 30 ? "30 days done. 了不起! (amazing!)" : `Day ${d} done. See you tomorrow for day ${d + 1}.`); TV.log("tropyglot", "Finished", "Day " + d); if (opts.xp) opts.xp(20); if (d < 30) state.day = d + 1; }
    save(); renderToday();
  };
  $("hideEnToday").onclick = () => { state.hideEn = !state.hideEn; save(); renderToday(); };
  let playing = false;
  $("playAll").onclick = async () => {
    if (playing) { playing = false; hush(); $("playAll").textContent = "Play all"; return; }
    playing = true; $("playAll").textContent = "Stop";
    for (const b of $("todayWords").querySelectorAll(".w")) { if (!playing) break; b.style.borderColor = "var(--tv-accent)"; await say(b.querySelector("[data-say]").dataset.say); await new Promise((r) => setTimeout(r, 1800)); b.style.borderColor = ""; }
    playing = false; $("playAll").textContent = "Play all";
  };

  /* ---------- 60-minute timer ---------- */
  const BLOCKS = [["Flashcards", 15, "cards"], ["New material", 20, "today"], ["Speaking", 15, "speak"], ["Listening", 10, "listen"]];
  let tm = null;
  let actx = null;
  function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.2, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.6); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.6); } catch (e) {} }
  function blockLen(i) { return ([7, 14, 21].includes(state.day) && i ? Math.round(BLOCKS[i][1] / 2) : BLOCKS[i][1]) * 60; }
  function startBlock(i) {
    if (i >= BLOCKS.length) { stopTimer(); touch(); save(); TV.toast("Your hour is done. 很好! Mark the day done when you're ready.", 5000); return; }
    tm.i = i; tm.left = blockLen(i); tm.paused = false;
    show(BLOCKS[i][2]);
    drawTimer();
  }
  function drawTimer() {
    if (!tm) { $("timer").hidden = true; return; }
    $("timer").hidden = false;
    $("tmLabel").textContent = `Block ${tm.i + 1} of 4 · ${BLOCKS[tm.i][0]}`;
    $("tmLeft").textContent = `${Math.floor(tm.left / 60)}:${pad2(tm.left % 60)}`;
    $("tmPause").textContent = tm.paused ? "Resume" : "Pause";
  }
  function stopTimer() { if (tm) clearInterval(tm.iv); tm = null; drawTimer(); }
  offs.push(() => { if (tm) clearInterval(tm.iv); tm = null; });
  $("startHour").onclick = () => {
    beep(); stopTimer();
    tm = { i: 0, left: 0, paused: false, iv: setInterval(() => { if (!tm || tm.paused) return; tm.left--; if (tm.left <= 0) { beep(); TV.toast(`${BLOCKS[tm.i][0]} done`); startBlock(tm.i + 1); } else drawTimer(); }, 1000) };
    startBlock(0);
  };
  $("tmPause").onclick = () => { if (tm) { tm.paused = !tm.paused; drawTimer(); } };
  $("tmSkip").onclick = () => { if (tm) startBlock(tm.i + 1); };
  $("tmStop").onclick = stopTimer;
  $("tmGo").onclick = () => { if (tm) show(BLOCKS[tm.i][2]); };

  /* ---------- Tones ---------- */
  let tq = null;
  $("toneRef").innerHTML = [1, 2, 3, 4].map((t) => `<button class="pick" type="button" data-say="${TSETS[0][t - 1]}"><b>${t}</b>${svgT(t)}<span>${TNAME[t - 1]} · ${withTone("ma", t)}</span></button>`).join("");
  function toneRound(fresh) {
    seg("toneMode", state.toneMode, (v) => { state.toneMode = v; save(); toneRound(true); });
    $("toneScore").textContent = state.tone.t ? `${state.tone.r} / ${state.tone.t} right (${Math.round(state.tone.r / state.tone.t * 100)}%)` : "Listen, then pick the tone";
    if (!fresh && tq && !tq.done) return;
    const tw = toneWords();
    if (state.toneMode === "words" && tw.length) {
      const v = pick(tw), t = tonesOf(v.p), key = t.join("");
      const opts = new Set([key]);
      while (opts.size < 4) opts.add(Array.from({ length: t.length }, () => 1 + Math.floor(Math.random() * 4)).join(""));
      tq = { text: v.h, answer: key, hz: v.h, py: v.p, en: v.e, opts: shuffle([...opts]), done: false };
    } else {
      if (state.toneMode === "words") TV.toast("No two-syllable words unlocked yet: using single syllables");
      const set = pick(TSETS), t = 1 + Math.floor(Math.random() * 4);
      tq = { text: set[t - 1], answer: String(t), hz: set[t - 1], py: withTone(set[4], t), en: "", opts: ["1", "2", "3", "4"], done: false };
    }
    $("toneHz").textContent = "?"; $("tonePy").textContent = ""; $("toneEn").textContent = "";
    $("tonePicks").innerHTML = tq.opts.map((o) => `<button class="pick" type="button" data-t="${o}"><b>${[...o].join(" · ")}</b>${o.length === 1 ? svgT(+o) + `<span>${TNAME[o - 1]}</span>` : ""}</button>`).join("");
    setTimeout(() => say(tq.text), 250);
  }
  $("tonePicks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]"); if (!b || !tq || tq.done) return;
    tq.done = true; const ok = b.dataset.t === tq.answer;
    state.tone.t++; if (ok) state.tone.r++; if (ok && opts.xp) opts.xp(1);
    b.classList.add(ok ? "right" : "wrong");
    if (!ok) $("tonePicks").querySelector(`[data-t="${tq.answer}"]`).classList.add("right");
    $("toneHz").textContent = tq.hz; $("tonePy").textContent = tq.py; $("toneEn").textContent = tq.en;
    touch(); save(); toneRound(false);
  });
  $("toneReplay").onclick = () => tq && say(tq.text);
  $("toneSlow").onclick = () => tq && say(tq.text, true);
  $("toneNext").onclick = () => toneRound(true);

  /* ---------- Sounds ---------- */
  function renderPairs() {
    $("pairs").innerHTML = PAIRS.map(([name, a, b, hint], i) => `<div class="tv-card tv-card--pad pair" data-i="${i}"><h3>${esc(name)}</h3><div class="tv-row">${[a, b].map((x, k) => `<button class="pick" type="button" data-k="${k}"><b class="zh">${x[0]}</b><span class="py" style="font-size:15px">${x[1]}</span><span>${esc(x[2])}</span></button>`).join("")}</div><div class="tv-row" style="margin-top:8px"><button class="tv-btn tv-btn--sm" type="button" data-test>Test</button><span class="note" data-res></span></div><p>${esc(hint)}</p></div>`).join("");
  }
  $("pairs").addEventListener("click", (e) => {
    const card = e.target.closest(".pair"); if (!card) return;
    const P = PAIRS[card.dataset.i], res = card.querySelector("[data-res]");
    if (e.target.closest("[data-test]")) { card.dataset.ans = Math.random() < 0.5 ? 0 : 1; card.querySelectorAll(".pick").forEach((x) => x.classList.remove("right", "wrong")); res.textContent = "Which one did you hear?"; say(P[1 + +card.dataset.ans][0]); return; }
    const b = e.target.closest("[data-k]"); if (!b) return;
    if (card.dataset.ans !== undefined && card.dataset.ans !== "") {
      const ok = b.dataset.k === card.dataset.ans;
      b.classList.add(ok ? "right" : "wrong"); card.querySelector(`[data-k="${card.dataset.ans}"]`).classList.add("right");
      res.textContent = ok ? "Right! Press Test again." : "Not this time. Listen to both again.";
      card.dataset.ans = ""; touch(); save();
    } else say(P[1 + +b.dataset.k][0]);
  });

  /* ---------- Flashcards (spaced repetition) ---------- */
  let queue = [], cur = null, shown = false;
  function startCards() {
    seg("cardDir", state.dir, (v) => { state.dir = v; save(); drawCard(); });
    if (state.newDay !== dayKey()) { state.newDay = dayKey(); state.newCnt = 0; state.extra = 0; }
    const t = dn(), un = unlocked();
    const due = un.filter((v) => state.cards[v.h] && state.cards[v.h].d <= t).sort((a, b) => (state.cards[b.h].l || 0) - (state.cards[a.h].l || 0));
    const fresh = un.filter((v) => !state.cards[v.h]).slice(0, Math.max(0, 10 + state.extra - state.newCnt));
    queue = [...(state.day >= 29 ? due : shuffle(due)), ...fresh];
    drawCard(); renderWords();
  }
  function drawCard() {
    cur = queue[0]; shown = false;
    const A = $("cardArena");
    if (!cur) { A.innerHTML = `<div class="tv-empty"><strong>All done for now ✓</strong><span>${unlocked().some((v) => !state.cards[v.h]) ? "Press “10 more new cards” for extra, or come back tomorrow." : "You've seen every word up to day " + state.day + ". Come back tomorrow."}</span></div>`; renderKpis(); return; }
    const isNew = !state.cards[cur.h];
    const front = state.dir === "say" ? `<div class="mid">${esc(cur.e)}</div><div class="note">Say it in Japanese out loud, then show the answer.</div>`
      : state.dir === "hear" ? `<button class="tv-btn" type="button" data-say="${esc(cur.h)}">▶ Play</button><div class="note">What does it mean?</div>`
      : `<div class="zh big" lang="ja-JP">${esc(cur.h)}</div><div class="note">Read it out loud. What does it mean?</div>`;
    A.innerHTML = `<div class="score">${queue.length} left${isNew ? " · new card" : ""}</div>${front}<div id="back"></div><div class="tv-row" id="cardBtns"><button class="tv-btn tv-btn--primary" type="button" id="reveal">Show answer <span class="tv-kbd">Space</span></button></div>`;
    if (state.dir === "hear") setTimeout(() => say(cur.h), 200);
    $("reveal").onclick = reveal;
    renderKpis();
  }
  function reveal() {
    if (!cur || shown) return; shown = true;
    $("back").innerHTML = `<div class="zh big" lang="ja-JP">${esc(cur.h)}</div><div class="py">${esc(cur.p)}</div><div class="en">${esc(cur.e)}</div><div class="tv-row" style="margin-top:8px"><button class="tv-btn tv-btn--sm" type="button" data-say="${esc(cur.h)}">▶ Play</button><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-say="${esc(cur.h)}" data-slow>Slowly</button>${micBtn("tv-btn--sm", "cardMic")}</div><div class="result" id="cardRes"></div>`;
    if (state.dir !== "hear") say(cur.h);
    if ($("cardMic")) $("cardMic").onclick = () => check(cur.h, $("cardRes"), $("cardMic"));
    const c = state.cards[cur.h], next = (g) => { const x = sched(c, g); return x.i ? (x.i === 1 ? "1 day" : x.i + " days") : "again soon"; };
    $("cardBtns").innerHTML = `<div class="rates">${["Again", "Hard", "Good", "Easy"].map((n, g) => `<button class="tv-btn ${g === 2 ? "tv-btn--primary" : ""}" type="button" data-g="${g}">${n}<small>${next(g)} · ${g + 1}</small></button>`).join("")}</div>`;
  }
  function sched(c0, g) {
    const t = dn(); const c = c0 ? { ...c0 } : { i: 0, e: 2.5, n: 0, l: 0, d: t };
    if (g === 0) { c.n = 0; c.l = (c.l || 0) + 1; c.i = 0; c.e = Math.max(1.3, c.e - 0.2); c.d = t; }
    else {
      if (g === 1) { c.i = Math.max(1, Math.round(c.i * 1.2)); c.e = Math.max(1.3, c.e - 0.15); }
      else if (g === 2) c.i = c.n === 0 ? 1 : c.n === 1 ? 3 : Math.max(c.i + 1, Math.round(c.i * c.e));
      else { c.i = c.n === 0 ? 3 : Math.max(c.i + 2, Math.round(Math.max(c.i, 1) * c.e * 1.3)); c.e += 0.15; }
      c.n++; c.d = t + c.i;
    }
    return c;
  }
  function rate(g) {
    if (!cur || !shown) return;
    const isNew = !state.cards[cur.h];
    state.cards[cur.h] = sched(state.cards[cur.h], g);
    if (isNew) state.newCnt++;
    const v = queue.shift();
    if (g === 0) queue.splice(Math.min(queue.length, 4), 0, v);
    if (opts.xp) opts.xp(g ? 2 : 1);
    touch(); save(); drawCard();
  }
  $("cardArena").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) rate(+b.dataset.g); });
  $("moreNew").onclick = () => { state.extra += 10; save(); startCards(); };
  function renderWords() {
    const q = $("wordSearch").value.trim().toLowerCase();
    const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const list = unlocked().filter((v) => !q || v.h.includes(q) || plain(v.p).includes(plain(q)) || v.e.toLowerCase().includes(q));
    $("allWords").innerHTML = list.length ? list.map(wordRow).join("") : `<p class="note">No words found.</p>`;
  }
  $("wordSearch").addEventListener("input", renderWords);
  $("toCards").onclick = () => {
    const tc = TV.load("tropcards.v1", null) || { decks: [], history: {}, mode: "flip" };
    if (!Array.isArray(tc.decks)) tc.decks = [];
    let d = tc.decks.find((x) => x.lib === "tropmandarin");
    if (!d) { d = { id: uid(), name: "Japanese in 30 days", icon: "日", lang: "ja-JP", dir: "fb", newPerDay: 10, lib: "tropjapanese", cards: [] }; tc.decks.push(d); }
    const have = new Set(d.cards.map((c) => c.f));
    const add = V.filter((v) => !have.has(v.h)).map((v) => ({ id: uid(), f: v.h, r: v.p, b: v.e, s: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 }));
    d.cards.push(...add); TV.save("tropcards.v1", tc);
    TV.toast(add.length ? `Added ${add.length} words to TropCards` : "Already in TropCards");
  };

  /* ---------- Shadowing ---------- */
  let sp = 0, auto = false;
  const spList = () => { const w = +state.spWeek, list = V.filter((v) => weekOf(v.d) === w && v.d <= state.day); return list.length ? list : V.filter((v) => weekOf(v.d) === w); };
  function renderSpeak() {
    seg("spWeek", state.spWeek, (v) => { state.spWeek = +v; sp = 0; save(); renderSpeak(); });
    const L = spList(); sp = Math.max(0, Math.min(sp, L.length - 1)); const v = L[sp];
    $("spCount").textContent = `${sp + 1} / ${L.length}`;
    $("spHz").textContent = v.h; $("spPy").textContent = v.p; $("spEn").textContent = v.e;
    $("spArena").classList.toggle("hidepy", state.hidePy);
    $("spHide").textContent = state.hidePy ? "Show pinyin" : "Hide pinyin";
    $("spMic").hidden = !SR; $("spResult").innerHTML = "";
  }
  if (!state.spWeek || state.spWeek < weekOf(state.day)) state.spWeek = weekOf(state.day);
  const spCur = () => spList()[sp];
  $("spPlay").onclick = () => say(spCur().h);
  $("spSlow").onclick = () => say(spCur().h, true);
  $("spMic").onclick = () => check(spCur().h, $("spResult"), $("spMic"));
  $("spNext").onclick = () => { sp = (sp + 1) % spList().length; renderSpeak(); say(spCur().h); };
  $("spPrev").onclick = () => { sp = (sp - 1 + spList().length) % spList().length; renderSpeak(); say(spCur().h); };
  $("spHide").onclick = () => { state.hidePy = !state.hidePy; save(); renderSpeak(); };
  function stopAuto() { auto = false; $("spAuto").textContent = "Auto-shadow"; }
  $("spAuto").onclick = async () => {
    if (auto) { stopAuto(); hush(); return; }
    auto = true; $("spAuto").textContent = "Stop"; touch(); save();
    while (auto && view === "speak") {
      const v = spCur(); await say(v.h); if (!auto) break;
      await new Promise((r) => setTimeout(r, 1200 + [...v.h].length * 450)); if (!auto) break;
      sp = (sp + 1) % spList().length; renderSpeak();
    }
  };

  /* ---------- Role-play ---------- */
  let rp = null;
  function renderRP() {
    const cur = rp ? rp.s.id : (RP.filter((s) => s.day <= state.day).pop() || RP[0]).id;
    $("rpPick").innerHTML = RP.map((s) => `<button class="tv-chip" type="button" data-rp="${s.id}" aria-pressed="${s.id === cur}">${esc(s.name)}${state.rp[s.id] ? " ✓" : ""}</button>`).join("");
    if (!rp) startRP(cur); else drawRP();
  }
  function startRP(id) { rp = { s: RP.find((s) => s.id === id), k: 0, shown: false }; drawRP(); advanceRP(); }
  $("rpPick").addEventListener("click", (e) => { const b = e.target.closest("[data-rp]"); if (b) { startRP(b.dataset.rp); renderRP(); } });
  $("rpRestart").onclick = () => startRP(rp.s.id);
  $("rpEn").onclick = () => { state.rpEn = !state.rpEn; save(); drawRP(); };
  function lineHtml(l) { return `<div class="msg ${l[0] === "y" ? "you" : ""}"><div class="zh" lang="ja-JP">${esc(l[1])} <button class="tv-icon-btn" type="button" data-say="${esc(l[1])}" aria-label="Play">▶</button></div><div class="py">${esc(l[2])}</div><div class="en">${esc(l[3])}</div></div>`; }
  function drawRP() {
    $("rpTitle").textContent = `${rp.s.name} · from day ${rp.s.day}`;
    $("rpEn").textContent = state.rpEn ? "Hide English" : "Show English";
    $("rpChat").innerHTML = rp.s.lines.slice(0, rp.k).map(lineHtml).join("");
    $("rpChat").classList.toggle("hideen", !state.rpEn);
    const l = rp.s.lines[rp.k], T = $("rpTurn");
    if (!l) { T.innerHTML = `<div class="turn"><b>Finished ✓</b><span class="note">Run it again with English hidden, or pick another scene.</span><div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" id="rpAgain">Again</button></div></div>`; $("rpAgain").onclick = () => startRP(rp.s.id); return; }
    if (l[0] === "p") { T.innerHTML = ""; return; }
    T.innerHTML = `<div class="turn"><span class="note">Your turn. Say this in Japanese:</span><div class="prompt">${esc(l[3])}</div><div class="py" id="rpHint" hidden>${esc(l[2])}</div><div class="tv-row">${micBtn("", "rpMic")}<button class="tv-btn tv-btn--ghost" type="button" id="rpHintBtn">Hint (pinyin)</button><button class="tv-btn" type="button" id="rpShow">Show answer</button></div><div class="result" id="rpRes"></div></div>`;
    if ($("rpMic")) $("rpMic").onclick = () => check(l[1], $("rpRes"), $("rpMic"), (s) => { if (s >= 0.6) setTimeout(nextRP, 1600); });
    $("rpHintBtn").onclick = () => { $("rpHint").hidden = false; };
    $("rpShow").onclick = () => { say(l[1]).then(() => setTimeout(nextRP, 600)); $("rpRes").innerHTML = `<div class="zh">${esc(l[1])}</div><div class="py">${esc(l[2])}</div>`; };
    T.scrollIntoView({ block: "nearest" });
  }
  function nextRP() { if (!rp || !rp.s.lines[rp.k] || rp.s.lines[rp.k][0] !== "y") return; rp.k++; drawRP(); advanceRP(); }
  async function advanceRP() {
    const s = rp.s;
    while (rp && rp.s === s && s.lines[rp.k] && s.lines[rp.k][0] === "p") {
      const l = s.lines[rp.k]; rp.k++; drawRP();
      if (view === "roleplay") await say(l[1]);
    }
    if (rp && rp.s === s && rp.k >= s.lines.length) { state.rp[s.id] = (state.rp[s.id] || 0) + 1; if (opts.xp) opts.xp(10); touch(); save(); drawRP(); renderRPChips(); }
  }
  function renderRPChips() { $("rpPick").querySelectorAll("[data-rp]").forEach((b) => { const s = RP.find((x) => x.id === b.dataset.rp); b.textContent = s.name + (state.rp[s.id] ? " ✓" : ""); }); }

  /* ---------- Listening quiz ---------- */
  let lq = null;
  function lsRound(fresh) {
    $("lsScore").textContent = state.ls.t ? `${state.ls.r} / ${state.ls.t} right` : "Listen and pick the meaning";
    if (!fresh && lq && !lq.done) return;
    const un = unlocked().filter((v) => v.d > 1 || state.day === 1);
    const pool = un.filter((x) => !lq || x !== lq.v), v = pick(pool.length ? pool : un);
    const others = shuffle(unlocked().filter((x) => x.e !== v.e)).slice(0, 3);
    lq = { v, opts: shuffle([v, ...others]), done: false };
    $("lsHz").textContent = ""; $("lsPy").textContent = "";
    $("lsPicks").innerHTML = lq.opts.map((o, i) => `<button class="pick" type="button" data-o="${i}"><b style="font-size:16px">${esc(o.e)}</b></button>`).join("");
    setTimeout(() => say(v.h), 250);
  }
  $("lsPicks").addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]"); if (!b || !lq || lq.done) return;
    lq.done = true; const ok = lq.opts[b.dataset.o] === lq.v;
    state.ls.t++; if (ok) state.ls.r++; if (ok && opts.xp) opts.xp(1);
    b.classList.add(ok ? "right" : "wrong");
    if (!ok) $("lsPicks").querySelector(`[data-o="${lq.opts.indexOf(lq.v)}"]`).classList.add("right");
    $("lsHz").textContent = lq.v.h; $("lsPy").textContent = lq.v.p;
    touch(); save(); lsRound(false);
  });
  $("lsReplay").onclick = () => lq && say(lq.v.h);
  $("lsSlow").onclick = () => lq && say(lq.v.h, true);
  $("lsNext").onclick = () => lsRound(true);

  /* ---------- keys ---------- */
  on(document, "keydown", (e) => {
    if (/input|textarea|select/i.test(((e.composedPath && e.composedPath()[0]) || e.target).tagName || "") || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (view === "cards") { if (k === " " && !shown) { e.preventDefault(); reveal(); } else if (/^[1-4]$/.test(k) && shown) rate(+k - 1); }
    else if (view === "tones") { if (k === "Enter") { e.preventDefault(); toneRound(true); } else if (k === "r" || k === "R") tq && say(tq.text); else if (/^[1-4]$/.test(k) && tq && !tq.done) { const b = $("tonePicks").querySelectorAll(".pick")[+k - 1]; if (b) b.click(); } }
    else if (view === "listen") { if (k === "Enter") { e.preventDefault(); lsRound(true); } else if (k === "r" || k === "R") lq && say(lq.v.h); else if (/^[1-4]$/.test(k) && lq && !lq.done) { const b = $("lsPicks").querySelectorAll(".pick")[+k - 1]; if (b) b.click(); } }
    else if (view === "speak") { if (k === "Enter") { e.preventDefault(); $("spNext").click(); } else if (k === "r" || k === "R") $("spPlay").click(); }
  });
  on(window, "storage", (e) => { if (e.key === KEY) { state = { ...state, ...TV.load(KEY, state) }; renderKpis(); } });

  save();
  show(opts.tab || "today");

  return () => {
    offs.forEach((f) => f());
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
    auto = false; playing = false; if (recog) { try { recog.abort(); } catch (e) { /* */ } }
  };
}
