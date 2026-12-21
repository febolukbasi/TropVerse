// korean: 30-day Korean course, same engine as mandarin.js. Mounted in a shadow root by pages/courses.js.
// Saved progress stays in localStorage under the old key, so nothing is lost.
export const STYLE = "\n    \n    .kp { margin-bottom: 16px; }\n    .tabs { margin-bottom: 16px; }\n    .zh { font-family: \"Hiragino Sans\", \"Yu Gothic\", \"Apple SD Gothic Neo\", \"Malgun Gothic\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif; }\n    .big { font-weight: 700; font-size: clamp(44px, 10vw, 76px); line-height: 1.1; }\n    .mid { font-weight: 600; font-size: clamp(26px, 5vw, 36px); line-height: 1.25; }\n    .py { font: 600 20px var(--tv-mono); color: var(--tv-text-2); }\n    .en { color: var(--tv-text-3); }\n    .arena { display: grid; place-items: center; gap: 12px; padding: 24px 12px 28px; text-align: center; min-height: 300px; align-content: center; }\n    .arena .tv-row { justify-content: center; }\n    .dots { display: grid; grid-template-columns: repeat(15, minmax(0, 1fr)); gap: 6px; margin: 4px 0 14px; }\n    .dot { aspect-ratio: 1; min-height: 26px; border-radius: 8px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text-2); font: 600 12px var(--tv-mono); cursor: pointer; padding: 0; }\n    .dot.done { background: var(--tv-accent); border-color: var(--tv-accent); color: var(--tv-accent-ink); }\n    .dot.cur { outline: 2px solid var(--tv-accent); outline-offset: 1px; color: var(--tv-text); }\n    .dayhead { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n    .dayhead h2 { margin: 0; font-size: 24px; font-weight: 800; flex: 1; min-width: 200px; }\n    .lessons { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); margin: 14px 0; }\n    .lessons h3 { margin: 0 0 6px; font-size: 14px; color: var(--tv-text-2); }\n    .lessons p { margin: 0; }\n    .check { padding: 10px 14px; border-radius: 12px; background: var(--tv-accent-soft); margin: 0 0 14px; }\n    .words { display: grid; gap: 8px; }\n    .w { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 4px 12px; align-items: center; padding: 10px 12px; border: 1px solid var(--tv-line); border-radius: 12px; background: var(--tv-raised); }\n    .w .zh { font-size: 22px; font-weight: 600; }\n    .w small { display: block; color: var(--tv-text-3); font-size: 13px; }\n    .w .py { font-size: 14px; }\n    .blocks { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); margin: 12px 0; }\n    .blk { padding: 12px; border-radius: 12px; border: 1px solid var(--tv-line); background: var(--tv-surface); }\n    .blk b { display: block; font-size: 22px; } .blk span { font-size: 13px; color: var(--tv-text-2); }\n    .timer { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: var(--tv-accent-soft); border: 1px solid var(--tv-accent); margin-bottom: 14px; }\n    .timer b { font: 700 22px var(--tv-mono); }\n    .timer span { flex: 1; min-width: 140px; }\n    .picks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; width: min(100%, 560px); }\n    .picks.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    .pick { min-height: 64px; padding: 10px 6px; border-radius: 14px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text); cursor: pointer; font: inherit; display: grid; gap: 2px; justify-items: center; align-content: center; }\n    .pick b { font-size: 20px; } .pick span { font-size: 12px; color: var(--tv-text-3); }\n    .pick svg { width: 54px; height: 22px; }\n    .pick.right { background: var(--tv-ok-soft); border-color: var(--tv-ok); }\n    .pick.wrong { background: var(--tv-danger-soft); border-color: var(--tv-danger); }\n    .rates { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; width: min(100%, 520px); }\n    .rates button small { display: block; font-size: 11px; opacity: .7; }\n    .mic.on { background: var(--tv-danger); color: #fff; border-color: var(--tv-danger); }\n    .result { min-height: 24px; display: grid; gap: 4px; justify-items: center; }\n    .result .zh { font-size: 26px; letter-spacing: .04em; }\n    .ok { color: var(--tv-ok); } .miss { color: var(--tv-danger); text-decoration: underline wavy; }\n    .score { font: 700 15px var(--tv-mono); color: var(--tv-text-2); }\n    .pairs { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }\n    .pair h3 { margin: 0 0 8px; font-size: 16px; }\n    .pair p { margin: 8px 0 0; font-size: 14px; color: var(--tv-text-2); }\n    .pair .tv-row button { flex: 1; }\n    .chat { display: grid; gap: 10px; margin: 14px 0; }\n    .msg { max-width: 85%; padding: 10px 14px; border-radius: 16px; background: var(--tv-raised); border: 1px solid var(--tv-line); }\n    .msg.you { justify-self: end; background: var(--tv-accent-soft); border-color: var(--tv-accent); }\n    .msg .zh { font-size: 22px; font-weight: 600; }\n    .msg .py { font-size: 14px; }\n    .msg .en { font-size: 14px; }\n    .turn { padding: 14px; border-radius: 14px; border: 1px dashed var(--tv-accent); display: grid; gap: 10px; }\n    .turn .prompt { font-size: 18px; font-weight: 600; }\n    .note { font-size: 13px; color: var(--tv-text-3); }\n    .links { display: grid; gap: 8px; }\n    .hideen .en, .hidepy .py { visibility: hidden; }\n    h2.sec { margin: 26px 0 10px; font-size: 20px; font-weight: 800; }\n    .warn { padding: 10px 14px; border-radius: 12px; background: var(--tv-warn-soft); font-size: 14px; margin: 0 0 14px; }\n    @media (max-width: 560px) { .dots { grid-template-columns: repeat(10, minmax(0, 1fr)); } .picks { grid-template-columns: repeat(2, minmax(0, 1fr)); } .rates { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n  ";
export const HTML = "\n    <div class=\"tv-kpis kp\" id=\"kpis\"></div>\n    <nav class=\"tv-tabs tabs\" id=\"tabs\" aria-label=\"Sections\">\n      <button type=\"button\" data-tab=\"today\">Today</button>\n      \n      <button type=\"button\" data-tab=\"sounds\">Sounds</button>\n      <button type=\"button\" data-tab=\"cards\">Flashcards</button>\n      <button type=\"button\" data-tab=\"speak\">Shadowing</button>\n      <button type=\"button\" data-tab=\"roleplay\">Role-play</button>\n      <button type=\"button\" data-tab=\"listen\">Listening</button>\n    </nav>\n    <div class=\"timer\" id=\"timer\" hidden>\n      <span id=\"tmLabel\"></span><b id=\"tmLeft\"></b>\n      <button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"tmGo\">Go there</button>\n      <button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"tmPause\">Pause</button>\n      <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"tmSkip\">Next block</button>\n      <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"tmStop\">Stop</button>\n    </div>\n    <p class=\"warn\" id=\"noVoice\" hidden>Your browser has no Korean voice, so audio can't play. Use Chrome or Edge, or add Korean in your system's speech settings.</p>\n\n    <section data-view=\"today\">\n      <div class=\"tv-card tv-card--pad\">\n        <div class=\"dots\" id=\"dots\" aria-label=\"30 days\"></div>\n        <div class=\"dayhead\">\n          <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"prevDay\" aria-label=\"Previous day\">‹</button>\n          <h2 id=\"dayTitle\"></h2>\n          <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"nextDay\" aria-label=\"Next day\">›</button>\n        </div>\n        <p class=\"tv-small\" id=\"weekLabel\" style=\"margin:4px 0 0\"></p>\n        <div class=\"lessons\">\n          <div class=\"blk\"><h3>New material · 20 min</h3><p id=\"material\"></p></div>\n          <div class=\"blk\"><h3>Speaking practice</h3><p id=\"practice\"></p></div>\n        </div>\n        <p class=\"check\" id=\"checkpoint\" hidden></p>\n        <div class=\"blocks\" id=\"blocks\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"startHour\">Start my 60 minutes</button>\n          <button class=\"tv-btn\" type=\"button\" id=\"markDone\"></button>\n          <a class=\"tv-btn tv-btn--ghost\" href=\"#/scripts?s=hangul\">Hangul trainer</a>\n        </div>\n      </div>\n      <h2 class=\"sec\" id=\"wordsTitle\">Today's words</h2>\n      <div class=\"tv-row\" style=\"margin-bottom:10px\"><button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"playAll\">Play all</button><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"hideEnToday\">Hide English</button></div>\n      <div class=\"words\" id=\"todayWords\"></div>\n    </section>\n\n    <section data-view=\"tones\" hidden>\n      <div class=\"tv-segmented\" id=\"toneMode\" style=\"margin-bottom:12px\"><button type=\"button\" data-v=\"single\">Single syllables</button><button type=\"button\" data-v=\"words\">Words from your lessons</button></div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"toneArena\">\n        <div class=\"score\" id=\"toneScore\"></div>\n        <div class=\"zh big\" id=\"toneHz\"></div>\n        <div class=\"py\" id=\"tonePy\"></div>\n        <div class=\"en\" id=\"toneEn\"></div>\n        <div class=\"picks\" id=\"tonePicks\"></div>\n        <div class=\"tv-row\"><button class=\"tv-btn\" type=\"button\" id=\"toneReplay\">Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"toneSlow\">Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"toneNext\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div></div>\n      <h2 class=\"sec\">The four tones</h2>\n      <div class=\"picks\" id=\"toneRef\" style=\"width:100%\"></div>\n      <p class=\"note\" style=\"margin-top:12px\">Tap a tone to hear 妈 麻 马 骂. Tone changes: two 3rd tones in a row become 2 + 3 (你好 sounds ní hǎo); 不 becomes bú before a 4th tone; 一 becomes yí before a 4th tone and yì before the others. Want to check your own tones with the microphone? <a href=\"#/tones\">Tones</a> has a “Say it” mode.</p>\n    </section>\n\n    <section data-view=\"sounds\" hidden>\n      <p class=\"tv-lead\" style=\"margin:0 0 14px;font-size:16px\">The sounds English speakers mix up. Tap each to hear it, then press Test: you hear one of the two and pick which.</p>\n      <div class=\"pairs\" id=\"pairs\"></div>\n    </section>\n\n    <section data-view=\"cards\" hidden>\n      <div class=\"tv-row\" style=\"margin-bottom:12px\">\n        <div class=\"tv-segmented\" id=\"cardDir\"><button type=\"button\" data-v=\"say\">Say it (English → Korean)</button><button type=\"button\" data-v=\"hear\">Hear it</button><button type=\"button\" data-v=\"read\">Read it</button></div>\n      </div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"cardArena\"></div></div>\n      <div class=\"tv-row\" style=\"margin-top:12px\">\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"moreNew\">10 more new cards</button>\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"toCards\">Copy all words to TropCards</button>\n      </div>\n      <h2 class=\"sec\">All your words</h2>\n      <input class=\"tv-input\" type=\"search\" id=\"wordSearch\" placeholder=\"Search Korean, romanization or English\" aria-label=\"Search words\" style=\"margin-bottom:10px\">\n      <div class=\"words\" id=\"allWords\"></div>\n    </section>\n\n    <section data-view=\"speak\" hidden>\n      <div class=\"tv-row\" style=\"margin-bottom:12px\">\n        <div class=\"tv-segmented\" id=\"spWeek\"><button type=\"button\" data-v=\"1\">Week 1</button><button type=\"button\" data-v=\"2\">Week 2</button><button type=\"button\" data-v=\"3\">Week 3</button><button type=\"button\" data-v=\"4\">Week 4</button></div>\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"spHide\">Hide pinyin</button>\n      </div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"spArena\">\n        <div class=\"score\" id=\"spCount\"></div>\n        <div class=\"zh big\" id=\"spHz\"></div>\n        <div class=\"py\" id=\"spPy\"></div>\n        <div class=\"en\" id=\"spEn\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn\" type=\"button\" id=\"spPlay\">Play <span class=\"tv-kbd\">R</span></button>\n          <button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"spSlow\">Slower</button>\n          <button class=\"tv-btn mic\" type=\"button\" id=\"spMic\">Check my pronunciation</button>\n        </div>\n        <div class=\"result\" id=\"spResult\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"spPrev\">Previous</button>\n          <button class=\"tv-btn\" type=\"button\" id=\"spAuto\">Auto-shadow</button>\n          <button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"spNext\">Next <span class=\"tv-kbd\">Enter</span></button>\n        </div>\n      </div></div>\n      <p class=\"note\" style=\"margin-top:10px\">Shadowing: listen, then repeat out loud straight away, copying the melody. Auto-shadow plays each phrase and leaves you a pause to repeat it. The pronunciation check uses your browser's speech recognition (Chrome, Edge or Safari); it may write a different character that sounds the same.</p>\n    </section>\n\n    <section data-view=\"roleplay\" hidden>\n      <div class=\"tv-chips\" id=\"rpPick\" style=\"margin-bottom:12px\"></div>\n      <div class=\"tv-card tv-card--pad\">\n        <div class=\"tv-row\"><b id=\"rpTitle\" style=\"flex:1\"></b><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"rpEn\">Hide English</button><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"rpRestart\">Start over</button></div>\n        <div class=\"chat\" id=\"rpChat\"></div>\n        <div id=\"rpTurn\"></div>\n      </div>\n      <p class=\"note\" style=\"margin-top:10px\">Your lines are shown in English. Say them in Korean, check with the microphone, or show the answer. For a real person to talk to, try HelloTalk or Tandem (both free).</p>\n    </section>\n\n    <section data-view=\"listen\" hidden>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"lsArena\">\n        <div class=\"score\" id=\"lsScore\"></div>\n        <div class=\"zh mid\" id=\"lsHz\"></div>\n        <div class=\"py\" id=\"lsPy\"></div>\n        <div class=\"picks two\" id=\"lsPicks\"></div>\n        <div class=\"tv-row\"><button class=\"tv-btn\" type=\"button\" id=\"lsReplay\">Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"lsSlow\">Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"lsNext\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div></div>\n      <h2 class=\"sec\">Free listening outside TropVerse</h2>\n      <div class=\"links\">\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=talk+to+me+in+korean+beginner\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Talk To Me In Korean</span><span class=\"tv-item__meta\">Lessons for absolute beginners</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=go+billy+korean+hangul\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Go! Billy Korean</span><span class=\"tv-item__meta\">Hangul and grammar explained in English</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=korean+unnie+beginner\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Korean Unnie</span><span class=\"tv-item__meta\">Everyday Korean phrases</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.hellotalk.com\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">HelloTalk</span><span class=\"tv-item__meta\">Free language exchange with native speakers</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.tandem.net\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Tandem</span><span class=\"tv-item__meta\">Free language exchange, voice and video calls</span></span></a>\n      </div>\n    </section>\n  ";

export function mount(root, opts = {}) {
  const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

  const TV = window.TropVerse;
  const $ = (id) => root.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropkorean.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  /* ---------- course data (Korean) ---------- */
  const WEEKS = ["Week 1 · Hangul and first words", "Week 2 · Small talk with people", "Week 3 · Travelling in Korea", "Week 4 · Real conversations"];
  const CHECKS = {"7": "Checkpoint: you can read Hangul and introduce yourself politely.", "14": "Checkpoint: you can ask and answer name, country, job, languages and hobbies, and ask someone to repeat.", "21": "Checkpoint: you can order food and coffee, take a taxi and check into a hotel.", "30": "Final checkpoint: a 10-minute chat and a travel day in Korean, slowly but without English."};
  const PLAN = [["Hangul vowels", "Open Hangul in Alphabets: the basic vowels ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ.", "Say each vowel aloud while you practise."], ["Hangul consonants", "The basic consonants ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅎ.", "Build 10 syllable blocks like 가, 나, 마."], ["Strong consonants", "Aspirated ㅋ ㅌ ㅍ ㅊ and tense ㄲ ㄸ ㅃ ㅆ ㅉ. Sounds tab: hear the three kinds.", "Test yourself on the triplets."], ["Final consonants", "Bottom consonants (받침): 밥, 한, 국. Sounds tab: the endings.", "Read 20 syllables aloud."], ["Greetings", "Hello, thanks, sorry, goodbye, and 1 to 10 (Korean numbers).", "Shadow each phrase 5 times."], ["Who you are", "Your name, where you're from, nice to meet you.", "Say your introduction 10 times."], ["Review", "Review day: 30 minutes. Flashcards plus Hangul practice.", "Role-play “Meeting someone”, the first lines."], ["Questions people ask", "Country, job, age.", "Answer each question aloud without looking."], ["Languages", "What you speak, that you're learning Korean, modest replies.", "Shadow the week 2 phrases."], ["Where you're from", "Where you live and how long you're staying.", "Role-play “Meeting someone”."], ["Family and hobbies", "Family words and what you like doing.", "Describe your family and hobbies in 5 sentences."], ["Polite endings", "～요 and ～습니다: polite sentence endings.", "Turn 5 sentences into questions."], ["Rescue phrases", "What to say when you get lost in a conversation.", "Use each rescue phrase once in a chat."], ["Review", "Review day: 30 minutes.", "“Meeting someone” with English hidden."], ["Numbers and money", "Sino-Korean numbers (일, 이, 삼) for prices in won.", "Say 15 random prices aloud."], ["Restaurant", "Ordering, spicy or not, the bill.", "Role-play “Restaurant”."], ["Café and shops", "Ordering coffee, paying by card.", "Role-play “Café”."], ["Taxi and directions", "Where to, stop here, left, right.", "Role-play “Taxi”."], ["Hotel", "Check-in, check-out, Wi-Fi.", "Say each hotel sentence 5 times."], ["Problems", "Lost, unwell, asking for help.", "Run 3 problem scenarios aloud."], ["Review", "Review day: 30 minutes.", "Restaurant, Café and Taxi role-plays in a row."], ["Opinions and feelings", "Delicious, fun, tired, I think…", "Give your opinion on 5 things."], ["Past and plans", "～았어요 (did) and ～고 싶어요 (want to).", "Talk about yesterday and your plans."], ["Keeping a chat going", "Reactions: 그래요?, 진짜요?, 좋네요.", "Role-play with English hidden; react to every line."], ["Travel marathon", "No new words: every travel role-play in one go.", "English hidden."], ["Small-talk marathon", "Phrases for ending a chat.", "“Meeting someone” twice, then a chat on HelloTalk or Tandem."], ["Live chat", "20 minutes with a native speaker.", "Write down what you couldn't say, then learn it."], ["Listening", "Listening tab, then a short beginner video.", "Shadow the parts you missed."], ["Weak spots", "Flashcards you missed most come first today.", "Drill the consonant triplets again."], ["Final test", "20 minutes Korean only: small talk plus a travel role-play.", "Check yourself against all four checkpoints."]];
  const V = [[1, "아", "a", "a (vowel)"], [1, "어", "eo", "eo (vowel)"], [1, "오", "o", "o (vowel)"], [1, "우", "u", "u (vowel)"], [1, "으", "eu", "eu (vowel)"], [1, "이", "i", "i (vowel)"], [1, "아이", "ai", "child"], [1, "우유", "uyu", "milk"], [2, "나", "na", "I (casual)"], [2, "물", "mul", "water"], [2, "밥", "bap", "rice, meal"], [2, "사람", "saram", "person"], [2, "나라", "nara", "country"], [2, "집", "jip", "house"], [3, "가다", "gada", "to go"], [3, "카드", "kadeu", "card"], [3, "까다", "kkada", "to peel"], [3, "불", "bul", "fire"], [3, "풀", "pul", "grass"], [3, "뿔", "ppul", "horn"], [4, "한국", "Hanguk", "Korea"], [4, "책", "chaek", "book"], [4, "옷", "ot", "clothes"], [4, "꽃", "kkot", "flower"], [5, "안녕하세요", "annyeonghaseyo", "hello"], [5, "감사합니다", "gamsahamnida", "thank you"], [5, "고마워요", "gomawoyo", "thanks"], [5, "죄송합니다", "joesonghamnida", "I'm sorry"], [5, "괜찮아요", "gwaenchanayo", "it's OK"], [5, "안녕히 가세요", "annyeonghi gaseyo", "goodbye (to someone leaving)"], [5, "안녕히 계세요", "annyeonghi gyeseyo", "goodbye (when you leave)"], [5, "네", "ne", "yes"], [5, "아니요", "aniyo", "no"], [5, "하나", "hana", "one"], [5, "둘", "dul", "two"], [5, "셋", "set", "three"], [5, "넷", "net", "four"], [5, "다섯", "daseot", "five"], [5, "여섯", "yeoseot", "six"], [5, "일곱", "ilgop", "seven"], [5, "여덟", "yeodeol", "eight"], [5, "아홉", "ahop", "nine"], [5, "열", "yeol", "ten"], [6, "저는 …예요", "jeoneun … yeyo", "I am …"], [6, "미국 사람이에요", "Miguk saramieyo.", "I'm American."], [6, "영국 사람이에요", "Yeongguk saramieyo.", "I'm British."], [6, "만나서 반가워요", "mannaseo bangawoyo", "nice to meet you"], [6, "이름이 뭐예요?", "ireumi mwoyeyo?", "what's your name?"], [6, "잘 지냈어요?", "jal jinaesseoyo?", "how have you been?"], [8, "어느 나라 사람이에요?", "eoneu nara saramieyo?", "which country are you from?"], [8, "무슨 일 하세요?", "museun il haseyo?", "what do you do?"], [8, "학생이에요", "haksaengieyo", "I'm a student"], [8, "회사원이에요", "hoesawonieyo", "I'm an office worker"], [8, "몇 살이에요?", "myeot sarieyo?", "how old are you?"], [9, "영어를 해요", "yeongeoreul haeyo", "I speak English"], [9, "한국어를 배우고 있어요", "hangugeoreul baeugo isseoyo", "I'm learning Korean"], [9, "한국어 잘하시네요", "hangugeo jalhasineyo", "your Korean is good"], [9, "아니에요, 아직 멀었어요", "anieyo, ajik meoreosseoyo", "no, I still have a long way to go"], [9, "조금요", "jogeumyo", "a little"], [10, "런던에 살아요", "Reondeone sarayo", "I live in London"], [10, "얼마나 있어요?", "eolmana isseoyo?", "how long are you staying?"], [10, "일주일이요", "iljuiriyo", "one week"], [10, "서울", "Seoul", "Seoul"], [11, "가족", "gajok", "family"], [11, "엄마", "eomma", "mom"], [11, "아빠", "appa", "dad"], [11, "친구", "chingu", "friend"], [11, "취미가 뭐예요?", "chwimiga mwoyeyo?", "what are your hobbies?"], [11, "영화를 좋아해요", "yeonghwareul joahaeyo", "I like films"], [11, "여행", "yeohaeng", "travel"], [12, "가요", "gayo", "go"], [12, "먹어요", "meogeoyo", "eat"], [12, "마셔요", "masyeoyo", "drink"], [12, "좋아요", "joayo", "good, I like it"], [12, "있어요", "isseoyo", "there is, I have"], [12, "없어요", "eopseoyo", "there isn't, I don't have"], [13, "다시 한번 말해 주세요", "dasi hanbeon malhae juseyo", "please say it again"], [13, "천천히 말해 주세요", "cheoncheonhi malhae juseyo", "please speak slowly"], [13, "이해 못 했어요", "ihae mot haesseoyo", "I didn't understand"], [13, "…는 한국어로 뭐예요?", "…neun hangugeoro mwoyeyo?", "what is … in Korean?"], [13, "알겠어요", "algesseoyo", "I understand, got it"], [15, "얼마예요?", "eolmayeyo?", "how much is it?"], [15, "천", "cheon", "thousand"], [15, "만", "man", "ten thousand"], [15, "원", "won", "won"], [15, "비싸요", "bissayo", "it's expensive"], [15, "싸요", "ssayo", "it's cheap"], [15, "일", "il", "one (in prices)"], [15, "이", "i", "two (in prices)"], [15, "삼", "sam", "three (in prices)"], [16, "몇 분이세요?", "myeot buniseyo?", "how many people?"], [16, "한 명이요", "han myeongiyo", "one person"], [16, "메뉴 주세요", "menyu juseyo", "the menu, please"], [16, "이거 주세요", "igeo juseyo", "this one, please"], [16, "안 맵게 해 주세요", "an maepge hae juseyo", "not spicy, please"], [16, "맛있어요", "masisseoyo", "it's delicious"], [16, "계산해 주세요", "gyesanhae juseyo", "the bill, please"], [16, "잘 먹겠습니다", "jal meokgesseumnida", "(said before eating)"], [17, "아메리카노 한 잔 주세요", "amerikano han jan juseyo", "one americano, please"], [17, "카드 돼요?", "kadeu dwaeyo?", "can I pay by card?"], [17, "여기서 드세요?", "yeogiseo deuseyo?", "for here?"], [17, "가져갈게요", "gajyeogalgeyo", "to take away"], [18, "…로 가 주세요", "…ro ga juseyo", "to …, please"], [18, "여기서 세워 주세요", "yeogiseo sewo juseyo", "stop here, please"], [18, "오른쪽", "oreunjjok", "right"], [18, "왼쪽", "oenjjok", "left"], [18, "직진", "jikjin", "straight on"], [18, "지하철역이 어디예요?", "jihacheollyeogi eodiyeyo?", "where is the subway station?"], [18, "화장실이 어디예요?", "hwajangsiri eodiyeyo?", "where is the toilet?"], [19, "예약했어요", "yeyakhaesseoyo", "I have a reservation"], [19, "여권", "yeogwon", "passport"], [19, "체크아웃은 몇 시예요?", "chekeuauseun myeot siyeyo?", "what time is check-out?"], [19, "와이파이 있어요?", "waipai isseoyo?", "is there Wi-Fi?"], [19, "오늘", "oneul", "today"], [19, "내일", "naeil", "tomorrow"], [20, "도와주세요", "dowajuseyo", "please help me"], [20, "길을 잃었어요", "gireul ireosseoyo", "I'm lost"], [20, "몸이 안 좋아요", "momi an joayo", "I feel unwell"], [20, "병원", "byeongwon", "hospital"], [22, "재미있어요", "jaemiisseoyo", "it's fun"], [22, "예뻐요", "yeppeoyo", "it's pretty"], [22, "피곤해요", "pigonhaeyo", "I'm tired"], [22, "배고파요", "baegopayo", "I'm hungry"], [22, "…것 같아요", "… geot gatayo", "I think …"], [23, "어제", "eoje", "yesterday"], [23, "부산에 갔어요", "Busane gasseoyo", "I went to Busan"], [23, "제주도에 가고 싶어요", "Jejudoe gago sipeoyo", "I want to go to Jeju"], [23, "내년", "naenyeon", "next year"], [24, "그래요?", "geuraeyo?", "is that so?"], [24, "진짜요?", "jinjjayo?", "really?"], [24, "좋네요", "jonneyo", "that's nice"], [24, "왜요?", "waeyo?", "why?"], [24, "그리고요?", "geurigoyo?", "and then?"], [26, "또 만나요", "tto mannayo", "see you again"], [26, "건배", "geonbae", "cheers"], [26, "조심히 가세요", "josimhi gaseyo", "get home safely"]].map(([d, h, p, e]) => ({ d, h, p, e }));
  const RP = [{"id": "meet", "name": "Meeting someone", "day": 10, "lines": [["p", "안녕하세요! 어느 나라 사람이에요?", "Annyeonghaseyo! Eoneu nara saramieyo?", "Hello! Which country are you from?"], ["y", "미국 사람이에요. 만나서 반가워요.", "Miguk saramieyo. Mannaseo bangawoyo.", "I'm American. Nice to meet you."], ["p", "한국어 잘하시네요!", "Hangugeo jalhasineyo!", "Your Korean is good!"], ["y", "아니에요, 아직 멀었어요.", "Anieyo, ajik meoreosseoyo.", "No, I still have a long way to go."], ["p", "무슨 일 하세요?", "Museun il haseyo?", "What do you do?"], ["y", "학생이에요. 한국어를 배우고 있어요.", "Haksaengieyo. Hangugeoreul baeugo isseoyo.", "I'm a student. I'm learning Korean."], ["p", "그래요? 한국에 얼마나 있어요?", "Geuraeyo? Hanguge eolmana isseoyo?", "Really? How long are you in Korea?"], ["y", "일주일이요.", "Iljuiriyo.", "One week."], ["p", "재미있게 보내세요!", "Jaemiitge bonaeseyo!", "Have fun!"], ["y", "감사합니다. 또 만나요!", "Gamsahamnida. Tto mannayo!", "Thank you. See you again!"]]}, {"id": "food", "name": "Restaurant", "day": 16, "lines": [["p", "어서 오세요! 몇 분이세요?", "Eoseo oseyo! Myeot buniseyo?", "Welcome! How many people?"], ["y", "한 명이요.", "Han myeongiyo.", "One person."], ["p", "이쪽으로 앉으세요.", "Ijjogeuro anjeuseyo.", "Please sit here."], ["y", "메뉴 주세요.", "Menyu juseyo.", "The menu, please."], ["p", "여기 있어요.", "Yeogi isseoyo.", "Here you are."], ["y", "비빔밥 주세요. 안 맵게 해 주세요.", "Bibimbap juseyo. An maepge hae juseyo.", "Bibimbap, please. Not spicy, please."], ["p", "네, 알겠습니다.", "Ne, algesseumnida.", "Yes, understood."], ["y", "물 주세요.", "Mul juseyo.", "Water, please."], ["p", "맛있게 드세요!", "Masitge deuseyo!", "Enjoy your meal!"], ["y", "계산해 주세요.", "Gyesanhae juseyo.", "The bill, please."]]}, {"id": "cafe", "name": "Café", "day": 17, "lines": [["p", "어서 오세요. 주문하시겠어요?", "Eoseo oseyo. Jumunhasigesseoyo?", "Welcome. Ready to order?"], ["y", "아메리카노 한 잔 주세요.", "Amerikano han jan juseyo.", "One americano, please."], ["p", "여기서 드세요?", "Yeogiseo deuseyo?", "For here?"], ["y", "가져갈게요.", "Gajyeogalgeyo.", "To take away."], ["p", "사천오백 원입니다.", "Sacheon-obaek wonimnida.", "4,500 won."], ["y", "카드 돼요?", "Kadeu dwaeyo?", "Can I pay by card?"], ["p", "네, 돼요.", "Ne, dwaeyo.", "Yes, you can."], ["y", "감사합니다.", "Gamsahamnida.", "Thank you."]]}, {"id": "taxi", "name": "Taxi", "day": 18, "lines": [["p", "어디로 가세요?", "Eodiro gaseyo?", "Where to?"], ["y", "서울역으로 가 주세요.", "Seoullyeogeuro ga juseyo.", "To Seoul Station, please."], ["p", "네. 한국 처음이에요?", "Ne. Hanguk cheoeumieyo?", "OK. First time in Korea?"], ["y", "네, 처음이에요. 멀어요?", "Ne, cheoeumieyo. Meoreoyo?", "Yes, first time. Is it far?"], ["p", "아니요, 이십 분쯤 걸려요.", "Aniyo, isip bunjjeum geollyeoyo.", "No, about twenty minutes."], ["y", "천천히 말해 주세요.", "Cheoncheonhi malhae juseyo.", "Please speak slowly."], ["p", "도착했어요.", "Dochakhaesseoyo.", "We've arrived."], ["y", "여기서 세워 주세요. 얼마예요?", "Yeogiseo sewo juseyo. Eolmayeyo?", "Stop here, please. How much is it?"], ["p", "만 이천 원이에요.", "Man icheon wonieyo.", "12,000 won."], ["y", "감사합니다. 안녕히 계세요!", "Gamsahamnida. Annyeonghi gyeseyo!", "Thank you. Goodbye!"]]}];
  const PAIRS = [["Plain, aspirated, tense: k", ["가", "ga", "(plain)"], ["카", "ka", "(with air)"], "Korean has three kinds: plain ㄱ (soft, like the k in “skin”), aspirated ㅋ (a puff, like “kin”), tense ㄲ (tight, no air, a hard k)."], ["Plain or tense: b/pp", ["불", "bul", "fire"], ["뿔", "ppul", "horn"], "Tense ㅃ is said with a tight throat and no air, sharper than English p."], ["Plain or aspirated: b/p", ["불", "bul", "fire"], ["풀", "pul", "grass"], "ㅍ has a strong puff of air like the p in “pin”; ㅂ is softer, like the p in “spin”."], ["eo or o", ["어", "eo", "eo"], ["오", "o", "o"], "ㅓ is an open “uh”, like the o in “hot” said without rounding. ㅗ is a rounded “oh”."], ["eu or u", ["으", "eu", "eu"], ["우", "u", "u"], "ㅡ has no English equivalent: say “oo” but with flat, spread lips."], ["s or ss", ["사", "sa", "sa"], ["싸", "ssa", "ssa"], "ㅆ is a tense, hissing s; ㅅ is softer. 사다 means buy, 싸다 means cheap."]];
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
  function touch() { if (!state.log[dayKey()]) { state.log[dayKey()] = 1; TV.log("tropyglot", "Practised", "Korean day " + state.day); } }
  function streak() { let n = 0; const d = new Date(); if (!state.log[dayKey(d)]) d.setDate(d.getDate() - 1); while (state.log[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const weekOf = (d) => Math.min(4, Math.ceil(d / 7));

  /* ---------- speech out ---------- */
  let voice = null;
  function findVoice() {
    const vs = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /ko[-_]KR/i.test(v.lang) && /google|sunhi|injoon|natural|online|yuna/i.test(v.name)) || vs.find((v) => /^ko/i.test(v.lang)) || null;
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
      u.lang = "ko-KR"; if (voice) u.voice = voice;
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
  const norm = (s) => String(s).replace(/[^\uac00-\ud7a30-9]/g, "");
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
    r.lang = "ko-KR"; r.interimResults = false; r.maxAlternatives = 4;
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
  const wordRow = (v) => `<div class="w"><button class="tv-icon-btn" type="button" data-say="${esc(v.h)}" aria-label="Play">▶</button><div><span class="zh" lang="ko-KR">${esc(v.h)}</span> <span class="py">${esc(v.p)}</span><small class="en">${esc(v.e)}</small></div><button class="tv-icon-btn" type="button" data-say="${esc(v.h)}" data-slow aria-label="Play slowly" title="Slowly">½</button></div>`;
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
    const front = state.dir === "say" ? `<div class="mid">${esc(cur.e)}</div><div class="note">Say it in Korean out loud, then show the answer.</div>`
      : state.dir === "hear" ? `<button class="tv-btn" type="button" data-say="${esc(cur.h)}">▶ Play</button><div class="note">What does it mean?</div>`
      : `<div class="zh big" lang="ko-KR">${esc(cur.h)}</div><div class="note">Read it out loud. What does it mean?</div>`;
    A.innerHTML = `<div class="score">${queue.length} left${isNew ? " · new card" : ""}</div>${front}<div id="back"></div><div class="tv-row" id="cardBtns"><button class="tv-btn tv-btn--primary" type="button" id="reveal">Show answer <span class="tv-kbd">Space</span></button></div>`;
    if (state.dir === "hear") setTimeout(() => say(cur.h), 200);
    $("reveal").onclick = reveal;
    renderKpis();
  }
  function reveal() {
    if (!cur || shown) return; shown = true;
    $("back").innerHTML = `<div class="zh big" lang="ko-KR">${esc(cur.h)}</div><div class="py">${esc(cur.p)}</div><div class="en">${esc(cur.e)}</div><div class="tv-row" style="margin-top:8px"><button class="tv-btn tv-btn--sm" type="button" data-say="${esc(cur.h)}">▶ Play</button><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-say="${esc(cur.h)}" data-slow>Slowly</button>${micBtn("tv-btn--sm", "cardMic")}</div><div class="result" id="cardRes"></div>`;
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
    if (!d) { d = { id: uid(), name: "Korean in 30 days", icon: "한", lang: "ko-KR", dir: "fb", newPerDay: 10, lib: "tropkorean", cards: [] }; tc.decks.push(d); }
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
  function lineHtml(l) { return `<div class="msg ${l[0] === "y" ? "you" : ""}"><div class="zh" lang="ko-KR">${esc(l[1])} <button class="tv-icon-btn" type="button" data-say="${esc(l[1])}" aria-label="Play">▶</button></div><div class="py">${esc(l[2])}</div><div class="en">${esc(l[3])}</div></div>`; }
  function drawRP() {
    $("rpTitle").textContent = `${rp.s.name} · from day ${rp.s.day}`;
    $("rpEn").textContent = state.rpEn ? "Hide English" : "Show English";
    $("rpChat").innerHTML = rp.s.lines.slice(0, rp.k).map(lineHtml).join("");
    $("rpChat").classList.toggle("hideen", !state.rpEn);
    const l = rp.s.lines[rp.k], T = $("rpTurn");
    if (!l) { T.innerHTML = `<div class="turn"><b>Finished ✓</b><span class="note">Run it again with English hidden, or pick another scene.</span><div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" id="rpAgain">Again</button></div></div>`; $("rpAgain").onclick = () => startRP(rp.s.id); return; }
    if (l[0] === "p") { T.innerHTML = ""; return; }
    T.innerHTML = `<div class="turn"><span class="note">Your turn. Say this in Korean:</span><div class="prompt">${esc(l[3])}</div><div class="py" id="rpHint" hidden>${esc(l[2])}</div><div class="tv-row">${micBtn("", "rpMic")}<button class="tv-btn tv-btn--ghost" type="button" id="rpHintBtn">Hint (pinyin)</button><button class="tv-btn" type="button" id="rpShow">Show answer</button></div><div class="result" id="rpRes"></div></div>`;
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
