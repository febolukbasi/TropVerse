// mandarin: merged into Tropyglot from TropVerse's TropMandarin. Mounted in a shadow root by pages/courses.js.
// Saved progress stays in localStorage under the old key, so nothing is lost.
export const STYLE = "\n    \n    .kp { margin-bottom: 16px; }\n    .tabs { margin-bottom: 16px; }\n    .zh { font-family: \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif; }\n    .big { font-weight: 700; font-size: clamp(44px, 10vw, 76px); line-height: 1.1; }\n    .mid { font-weight: 600; font-size: clamp(26px, 5vw, 36px); line-height: 1.25; }\n    .py { font: 600 20px var(--tv-mono); color: var(--tv-text-2); }\n    .en { color: var(--tv-text-3); }\n    .arena { display: grid; place-items: center; gap: 12px; padding: 24px 12px 28px; text-align: center; min-height: 300px; align-content: center; }\n    .arena .tv-row { justify-content: center; }\n    .dots { display: grid; grid-template-columns: repeat(15, minmax(0, 1fr)); gap: 6px; margin: 4px 0 14px; }\n    .dot { aspect-ratio: 1; min-height: 26px; border-radius: 8px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text-2); font: 600 12px var(--tv-mono); cursor: pointer; padding: 0; }\n    .dot.done { background: var(--tv-accent); border-color: var(--tv-accent); color: var(--tv-accent-ink); }\n    .dot.cur { outline: 2px solid var(--tv-accent); outline-offset: 1px; color: var(--tv-text); }\n    .dayhead { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n    .dayhead h2 { margin: 0; font-size: 24px; font-weight: 800; flex: 1; min-width: 200px; }\n    .lessons { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); margin: 14px 0; }\n    .lessons h3 { margin: 0 0 6px; font-size: 14px; color: var(--tv-text-2); }\n    .lessons p { margin: 0; }\n    .check { padding: 10px 14px; border-radius: 12px; background: var(--tv-accent-soft); margin: 0 0 14px; }\n    .words { display: grid; gap: 8px; }\n    .w { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 4px 12px; align-items: center; padding: 10px 12px; border: 1px solid var(--tv-line); border-radius: 12px; background: var(--tv-raised); }\n    .w .zh { font-size: 22px; font-weight: 600; }\n    .w small { display: block; color: var(--tv-text-3); font-size: 13px; }\n    .w .py { font-size: 14px; }\n    .blocks { display: grid; gap: 8px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); margin: 12px 0; }\n    .blk { padding: 12px; border-radius: 12px; border: 1px solid var(--tv-line); background: var(--tv-surface); }\n    .blk b { display: block; font-size: 22px; } .blk span { font-size: 13px; color: var(--tv-text-2); }\n    .timer { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: var(--tv-accent-soft); border: 1px solid var(--tv-accent); margin-bottom: 14px; }\n    .timer b { font: 700 22px var(--tv-mono); }\n    .timer span { flex: 1; min-width: 140px; }\n    .picks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; width: min(100%, 560px); }\n    .picks.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n    .pick { min-height: 64px; padding: 10px 6px; border-radius: 14px; border: 1px solid var(--tv-line-strong); background: var(--tv-raised); color: var(--tv-text); cursor: pointer; font: inherit; display: grid; gap: 2px; justify-items: center; align-content: center; }\n    .pick b { font-size: 20px; } .pick span { font-size: 12px; color: var(--tv-text-3); }\n    .pick svg { width: 54px; height: 22px; }\n    .pick.right { background: var(--tv-ok-soft); border-color: var(--tv-ok); }\n    .pick.wrong { background: var(--tv-danger-soft); border-color: var(--tv-danger); }\n    .rates { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; width: min(100%, 520px); }\n    .rates button small { display: block; font-size: 11px; opacity: .7; }\n    .mic.on { background: var(--tv-danger); color: #fff; border-color: var(--tv-danger); }\n    .result { min-height: 24px; display: grid; gap: 4px; justify-items: center; }\n    .result .zh { font-size: 26px; letter-spacing: .04em; }\n    .ok { color: var(--tv-ok); } .miss { color: var(--tv-danger); text-decoration: underline wavy; }\n    .score { font: 700 15px var(--tv-mono); color: var(--tv-text-2); }\n    .pairs { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }\n    .pair h3 { margin: 0 0 8px; font-size: 16px; }\n    .pair p { margin: 8px 0 0; font-size: 14px; color: var(--tv-text-2); }\n    .pair .tv-row button { flex: 1; }\n    .chat { display: grid; gap: 10px; margin: 14px 0; }\n    .msg { max-width: 85%; padding: 10px 14px; border-radius: 16px; background: var(--tv-raised); border: 1px solid var(--tv-line); }\n    .msg.you { justify-self: end; background: var(--tv-accent-soft); border-color: var(--tv-accent); }\n    .msg .zh { font-size: 22px; font-weight: 600; }\n    .msg .py { font-size: 14px; }\n    .msg .en { font-size: 14px; }\n    .turn { padding: 14px; border-radius: 14px; border: 1px dashed var(--tv-accent); display: grid; gap: 10px; }\n    .turn .prompt { font-size: 18px; font-weight: 600; }\n    .note { font-size: 13px; color: var(--tv-text-3); }\n    .links { display: grid; gap: 8px; }\n    .hideen .en, .hidepy .py { visibility: hidden; }\n    h2.sec { margin: 26px 0 10px; font-size: 20px; font-weight: 800; }\n    .warn { padding: 10px 14px; border-radius: 12px; background: var(--tv-warn-soft); font-size: 14px; margin: 0 0 14px; }\n    @media (max-width: 560px) { .dots { grid-template-columns: repeat(10, minmax(0, 1fr)); } .picks { grid-template-columns: repeat(2, minmax(0, 1fr)); } .rates { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n  ";
export const HTML = "\n    <div class=\"tv-kpis kp\" id=\"kpis\"></div>\n    <nav class=\"tv-tabs tabs\" id=\"tabs\" aria-label=\"Sections\">\n      <button type=\"button\" data-tab=\"today\">Today</button>\n      <button type=\"button\" data-tab=\"tones\">Tones</button>\n      <button type=\"button\" data-tab=\"sounds\">Sounds</button>\n      <button type=\"button\" data-tab=\"cards\">Flashcards</button>\n      <button type=\"button\" data-tab=\"speak\">Shadowing</button>\n      <button type=\"button\" data-tab=\"roleplay\">Role-play</button>\n      <button type=\"button\" data-tab=\"listen\">Listening</button>\n    </nav>\n    <div class=\"timer\" id=\"timer\" hidden>\n      <span id=\"tmLabel\"></span><b id=\"tmLeft\"></b>\n      <button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"tmGo\">Go there</button>\n      <button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"tmPause\">Pause</button>\n      <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"tmSkip\">Next block</button>\n      <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"tmStop\">Stop</button>\n    </div>\n    <p class=\"warn\" id=\"noVoice\" hidden>Your browser has no Chinese voice, so audio can't play. Use Chrome or Edge, or add Chinese (Mandarin) in your system's speech settings.</p>\n\n    <section data-view=\"today\">\n      <div class=\"tv-card tv-card--pad\">\n        <div class=\"dots\" id=\"dots\" aria-label=\"30 days\"></div>\n        <div class=\"dayhead\">\n          <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"prevDay\" aria-label=\"Previous day\">‹</button>\n          <h2 id=\"dayTitle\"></h2>\n          <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"nextDay\" aria-label=\"Next day\">›</button>\n        </div>\n        <p class=\"tv-small\" id=\"weekLabel\" style=\"margin:4px 0 0\"></p>\n        <div class=\"lessons\">\n          <div class=\"blk\"><h3>New material · 20 min</h3><p id=\"material\"></p></div>\n          <div class=\"blk\"><h3>Speaking practice</h3><p id=\"practice\"></p></div>\n        </div>\n        <p class=\"check\" id=\"checkpoint\" hidden></p>\n        <div class=\"blocks\" id=\"blocks\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"startHour\">Start my 60 minutes</button>\n          <button class=\"tv-btn\" type=\"button\" id=\"markDone\"></button>\n        </div>\n      </div>\n      <h2 class=\"sec\" id=\"wordsTitle\">Today's words</h2>\n      <div class=\"tv-row\" style=\"margin-bottom:10px\"><button class=\"tv-btn tv-btn--sm\" type=\"button\" id=\"playAll\">Play all</button><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"hideEnToday\">Hide English</button></div>\n      <div class=\"words\" id=\"todayWords\"></div>\n    </section>\n\n    <section data-view=\"tones\" hidden>\n      <div class=\"tv-segmented\" id=\"toneMode\" style=\"margin-bottom:12px\"><button type=\"button\" data-v=\"single\">Single syllables</button><button type=\"button\" data-v=\"words\">Words from your lessons</button></div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"toneArena\">\n        <div class=\"score\" id=\"toneScore\"></div>\n        <div class=\"zh big\" id=\"toneHz\"></div>\n        <div class=\"py\" id=\"tonePy\"></div>\n        <div class=\"en\" id=\"toneEn\"></div>\n        <div class=\"picks\" id=\"tonePicks\"></div>\n        <div class=\"tv-row\"><button class=\"tv-btn\" type=\"button\" id=\"toneReplay\">Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"toneSlow\">Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"toneNext\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div></div>\n      <h2 class=\"sec\">The four tones</h2>\n      <div class=\"picks\" id=\"toneRef\" style=\"width:100%\"></div>\n      <p class=\"note\" style=\"margin-top:12px\">Tap a tone to hear 妈 麻 马 骂. Tone changes: two 3rd tones in a row become 2 + 3 (你好 sounds ní hǎo); 不 becomes bú before a 4th tone; 一 becomes yí before a 4th tone and yì before the others. Want to check your own tones with the microphone? <a href=\"#/tones\">Tones</a> has a “Say it” mode.</p>\n    </section>\n\n    <section data-view=\"sounds\" hidden>\n      <p class=\"tv-lead\" style=\"margin:0 0 14px;font-size:16px\">The sounds English speakers mix up. Tap each to hear it, then press Test: you hear one of the two and pick which.</p>\n      <div class=\"pairs\" id=\"pairs\"></div>\n    </section>\n\n    <section data-view=\"cards\" hidden>\n      <div class=\"tv-row\" style=\"margin-bottom:12px\">\n        <div class=\"tv-segmented\" id=\"cardDir\"><button type=\"button\" data-v=\"say\">Say it (English → Chinese)</button><button type=\"button\" data-v=\"hear\">Hear it</button><button type=\"button\" data-v=\"read\">Read it</button></div>\n      </div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"cardArena\"></div></div>\n      <div class=\"tv-row\" style=\"margin-top:12px\">\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"moreNew\">10 more new cards</button>\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"toCards\">Copy all words to TropCards</button>\n      </div>\n      <h2 class=\"sec\">All your words</h2>\n      <input class=\"tv-input\" type=\"search\" id=\"wordSearch\" placeholder=\"Search Chinese, pinyin or English\" aria-label=\"Search words\" style=\"margin-bottom:10px\">\n      <div class=\"words\" id=\"allWords\"></div>\n    </section>\n\n    <section data-view=\"speak\" hidden>\n      <div class=\"tv-row\" style=\"margin-bottom:12px\">\n        <div class=\"tv-segmented\" id=\"spWeek\"><button type=\"button\" data-v=\"1\">Week 1</button><button type=\"button\" data-v=\"2\">Week 2</button><button type=\"button\" data-v=\"3\">Week 3</button><button type=\"button\" data-v=\"4\">Week 4</button></div>\n        <button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"spHide\">Hide pinyin</button>\n      </div>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"spArena\">\n        <div class=\"score\" id=\"spCount\"></div>\n        <div class=\"zh big\" id=\"spHz\"></div>\n        <div class=\"py\" id=\"spPy\"></div>\n        <div class=\"en\" id=\"spEn\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn\" type=\"button\" id=\"spPlay\">Play <span class=\"tv-kbd\">R</span></button>\n          <button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"spSlow\">Slower</button>\n          <button class=\"tv-btn mic\" type=\"button\" id=\"spMic\">Check my pronunciation</button>\n        </div>\n        <div class=\"result\" id=\"spResult\"></div>\n        <div class=\"tv-row\">\n          <button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"spPrev\">Previous</button>\n          <button class=\"tv-btn\" type=\"button\" id=\"spAuto\">Auto-shadow</button>\n          <button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"spNext\">Next <span class=\"tv-kbd\">Enter</span></button>\n        </div>\n      </div></div>\n      <p class=\"note\" style=\"margin-top:10px\">Shadowing: listen, then repeat out loud straight away, copying the melody. Auto-shadow plays each phrase and leaves you a pause to repeat it. The pronunciation check uses your browser's speech recognition (Chrome, Edge or Safari); it may write a different character that sounds the same.</p>\n    </section>\n\n    <section data-view=\"roleplay\" hidden>\n      <div class=\"tv-chips\" id=\"rpPick\" style=\"margin-bottom:12px\"></div>\n      <div class=\"tv-card tv-card--pad\">\n        <div class=\"tv-row\"><b id=\"rpTitle\" style=\"flex:1\"></b><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"rpEn\">Hide English</button><button class=\"tv-btn tv-btn--sm tv-btn--ghost\" type=\"button\" id=\"rpRestart\">Start over</button></div>\n        <div class=\"chat\" id=\"rpChat\"></div>\n        <div id=\"rpTurn\"></div>\n      </div>\n      <p class=\"note\" style=\"margin-top:10px\">Your lines are shown in English. Say them in Chinese, check with the microphone, or show the answer. For a real person to talk to, try HelloTalk or Tandem (both free).</p>\n    </section>\n\n    <section data-view=\"listen\" hidden>\n      <div class=\"tv-card\"><div class=\"arena\" id=\"lsArena\">\n        <div class=\"score\" id=\"lsScore\"></div>\n        <div class=\"zh mid\" id=\"lsHz\"></div>\n        <div class=\"py\" id=\"lsPy\"></div>\n        <div class=\"picks two\" id=\"lsPicks\"></div>\n        <div class=\"tv-row\"><button class=\"tv-btn\" type=\"button\" id=\"lsReplay\">Play again <span class=\"tv-kbd\">R</span></button><button class=\"tv-btn tv-btn--ghost\" type=\"button\" id=\"lsSlow\">Slower</button><button class=\"tv-btn tv-btn--primary\" type=\"button\" id=\"lsNext\">Next <span class=\"tv-kbd\">Enter</span></button></div>\n      </div></div>\n      <h2 class=\"sec\">Free listening outside TropVerse</h2>\n      <div class=\"links\">\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=yoyo+chinese+pinyin+tones\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Yoyo Chinese</span><span class=\"tv-item__meta\">Pinyin and tone lessons (week 1)</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=mandarin+corner+beginner\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Mandarin Corner</span><span class=\"tv-item__meta\">Real conversations with subtitles (weeks 3-4)</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.youtube.com/results?search_query=chinese+zero+to+hero+hsk1\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Chinese Zero to Hero</span><span class=\"tv-item__meta\">HSK 1 lessons</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.hellotalk.com\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">HelloTalk</span><span class=\"tv-item__meta\">Free language exchange with native speakers</span></span></a>\n        <a class=\"tv-item\" href=\"https://www.tandem.net\" target=\"_blank\" rel=\"noopener\"><span class=\"tv-item__main\"><span class=\"tv-item__title\">Tandem</span><span class=\"tv-item__meta\">Free language exchange, voice and video calls</span></span></a>\n      </div>\n    </section>\n  ";

export function mount(root, opts = {}) {
  const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

  const TV = window.TropVerse;
  const $ = (id) => root.getElementById(id);
  const esc = TV.esc;
  const KEY = "tropmandarin.v1";
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  /* ---------- the 30-day plan: [title, new material, speaking practice] ---------- */
  const WEEKS = ["Week 1 · Sounds and first words", "Week 2 · Small talk with people", "Week 3 · Travelling in China", "Week 4 · Real conversations"];
  const CHECKS = { 7: "Checkpoint: you can greet someone, say your name and where you're from, and thank them, with correct tones.", 14: "Checkpoint: you can ask and answer name, country, age, job, languages, family and hobbies, and ask someone to repeat.", 21: "Checkpoint: you can order food, pay, take a taxi, ask directions and check into a hotel without English.", 30: "Final checkpoint: a 10-minute chat with a stranger, and a travel day in Mandarin, slowly but without English." };
  const PLAN = [
    ["The four tones", "Learn the four tones and the light neutral tone. Use the Tones tab until you score 8 out of 10 on single syllables.", "Say mā má mǎ mà while drawing each tone in the air."],
    ["Initials and puffs of air", "Initials b p m f d t n l g k h. Mandarin b, d, g have no puff of air; p, t, k have a strong one. Finals a o e i u ü.", "Sounds tab: drill b/p, d/t, g/k. Hold paper in front of your mouth: it only moves for p, t, k."],
    ["The hard sounds", "j q x, z c s, zh ch sh r. These are the sounds English doesn't have.", "Sounds tab: test yourself on x/sh, q/ch, j/zh until you get them right."],
    ["Finals and tone changes", "ai ei ao ou, an en ang eng ong. Two 3rd tones in a row: the first becomes 2nd. 不 and 一 change too.", "Tones tab, “Words from your lessons”: 20 rounds."],
    ["Greetings and numbers", "Hello, thanks, sorry, goodbye, and 1 to 10.", "Shadowing tab: repeat each phrase 5 times."],
    ["Who you are", "Your name, where you're from, nice to meet you.", "Say your 3-sentence introduction 10 times. Check it with the microphone."],
    ["Review", "Review day: 30 minutes is fine. Flashcards plus a tone quiz.", "Role-play: “Meeting someone”, just the first few lines."],
    ["First questions people ask", "Country, name, age, job: what Chinese people ask first.", "Answer each question out loud without looking."],
    ["Languages", "Which languages you speak, and that you're learning Chinese. Learn to answer compliments modestly.", "Shadow the week 2 phrases. Practise 哪里哪里 until it's automatic."],
    ["Where you live and have been", "Where you live, where you come from, places you have been.", "Role-play: “Meeting someone”, all the way through."],
    ["Family and friends", "Family members and how many people are in your family.", "Describe your family in 5 sentences, out loud."],
    ["Hobbies", "Likes and hobbies, and asking back with 你呢?", "Answer, then ask something back, every time."],
    ["Rescue phrases", "What to say when you get lost in a conversation. Then your first live chat: 15 minutes on HelloTalk or Tandem.", "Use every rescue phrase at least once."],
    ["Review", "Review day: 30 minutes.", "Role-play “Meeting someone” again, with English hidden."],
    ["Numbers and money", "Numbers up to 1000, prices, paying by phone.", "Say 15 random prices out loud, fast."],
    ["Restaurant", "Ordering food and drinks, how spicy, the bill.", "Role-play: “Restaurant”."],
    ["Taxi", "Talking to the driver, stopping, arriving.", "Role-play: “Taxi”."],
    ["Directions and metro", "Left, right, straight on, the metro, the toilet.", "Role-play: “Lost in the city”."],
    ["Trains and hotels", "Tickets, departure times, check-in and check-out.", "Role-play: “Hotel check-in”."],
    ["When something goes wrong", "Lost, unwell, asking for help.", "Say each problem sentence out loud 5 times."],
    ["Review", "Review day: 30 minutes.", "A full travel day: Taxi, then Hotel, then Restaurant role-plays in a row."],
    ["Opinions and feelings", "I think…, tired, hungry, beautiful, the weather.", "Give your opinion on 5 things out loud."],
    ["Past and plans", "了 (done), 过 (ever), 打算 (plan to).", "Tell about a past trip and a future trip, out loud."],
    ["Keeping a chat going", "Reactions and follow-up questions.", "Role-play with English hidden; add one follow-up question per line."],
    ["Travel marathon", "No new words. Every travel role-play in one go.", "Taxi, Hotel, Restaurant, Market, Lost: English hidden."],
    ["Small-talk marathon", "A few phrases for ending a chat well.", "“Meeting someone” twice, then a 10-minute exchange on HelloTalk or Tandem."],
    ["Live chat", "20 minutes with a native speaker on HelloTalk or Tandem.", "Write down what you couldn't say, then learn it."],
    ["Listening", "Listening tab, then a short beginner video with no subtitles.", "Shadow the parts you missed."],
    ["Weak spots", "Flashcards: the cards you pressed Again on most come first today.", "Drill your worst tones in the Tones tab."],
    ["Final test", "20 minutes Mandarin only: small talk plus a travel role-play.", "Check yourself against all four checkpoints."],
  ];

  /* ---------- words: [day, hanzi, pinyin, English] ---------- */
  const V = [
    [1, "妈", "mā", "mom"], [1, "麻", "má", "numb"], [1, "马", "mǎ", "horse"], [1, "骂", "mà", "to scold"], [1, "吗", "ma", "(question word)"],
    [2, "爸", "bà", "dad"], [2, "怕", "pà", "afraid"], [2, "大", "dà", "big"], [2, "他", "tā", "he"], [2, "渴", "kě", "thirsty"], [2, "好", "hǎo", "good"], [2, "不", "bù", "not"],
    [3, "谢谢", "xièxie", "thank you"], [3, "吃", "chī", "to eat"], [3, "是", "shì", "to be"], [3, "中国", "Zhōngguó", "China"], [3, "人", "rén", "person"], [3, "去", "qù", "to go"], [3, "喝", "hē", "to drink"],
    [4, "你好", "nǐ hǎo", "hello"], [4, "很好", "hěn hǎo", "very good"], [4, "不是", "bú shì", "is not"], [4, "不对", "bú duì", "not right"], [4, "一个", "yí ge", "one (thing)"], [4, "一起", "yìqǐ", "together"], [4, "我", "wǒ", "I, me"], [4, "你", "nǐ", "you"],
    [5, "您好", "nín hǎo", "hello (polite)"], [5, "不客气", "bú kèqi", "you're welcome"], [5, "对不起", "duìbuqǐ", "sorry"], [5, "没关系", "méi guānxi", "no problem, it's OK"], [5, "再见", "zàijiàn", "goodbye"],
    [5, "一", "yī", "one"], [5, "二", "èr", "two"], [5, "三", "sān", "three"], [5, "四", "sì", "four"], [5, "五", "wǔ", "five"], [5, "六", "liù", "six"], [5, "七", "qī", "seven"], [5, "八", "bā", "eight"], [5, "九", "jiǔ", "nine"], [5, "十", "shí", "ten"],
    [6, "我叫…", "wǒ jiào…", "my name is…"], [6, "我是美国人", "Wǒ shì Měiguó rén.", "I'm American."], [6, "我是英国人", "Wǒ shì Yīngguó rén.", "I'm British."], [6, "认识你很高兴", "Rènshi nǐ hěn gāoxìng.", "Nice to meet you."],
    [6, "你好吗？", "Nǐ hǎo ma?", "How are you?"], [6, "我很好", "Wǒ hěn hǎo.", "I'm fine."], [6, "有", "yǒu", "to have"], [6, "没有", "méiyǒu", "not have"], [6, "她", "tā", "she"],
    [8, "你是哪国人？", "Nǐ shì nǎ guó rén?", "Which country are you from?"], [8, "你叫什么名字？", "Nǐ jiào shénme míngzi?", "What's your name?"], [8, "你多大？", "Nǐ duō dà?", "How old are you?"], [8, "我二十五岁", "Wǒ èrshíwǔ suì.", "I'm 25 years old."],
    [8, "你做什么工作？", "Nǐ zuò shénme gōngzuò?", "What do you do for work?"], [8, "我是学生", "Wǒ shì xuésheng.", "I'm a student."], [8, "我在公司工作", "Wǒ zài gōngsī gōngzuò.", "I work at a company."], [8, "什么", "shénme", "what"],
    [9, "我会说英语", "Wǒ huì shuō Yīngyǔ.", "I can speak English."], [9, "法语", "Fǎyǔ", "French"], [9, "西班牙语", "Xībānyáyǔ", "Spanish"], [9, "英语", "Yīngyǔ", "English"], [9, "中文", "Zhōngwén", "Chinese (language)"],
    [9, "我在学中文", "Wǒ zài xué Zhōngwén.", "I'm learning Chinese."], [9, "中文很难，可是很有意思", "Zhōngwén hěn nán, kěshì hěn yǒu yìsi.", "Chinese is hard, but very interesting."], [9, "你的中文很好！", "Nǐ de Zhōngwén hěn hǎo!", "Your Chinese is good!"],
    [9, "哪里哪里", "nǎli nǎli", "oh, not really (modest reply)"], [9, "还差得远", "hái chà de yuǎn", "I still have a long way to go"],
    [10, "我住在伦敦", "Wǒ zhù zài Lúndūn.", "I live in London."], [10, "我是从美国来的", "Wǒ shì cóng Měiguó lái de.", "I come from the United States."], [10, "你是哪里人？", "Nǐ shì nǎli rén?", "Where (in China) are you from?"],
    [10, "我去过北京", "Wǒ qùguo Běijīng.", "I've been to Beijing."], [10, "我没去过上海", "Wǒ méi qùguo Shànghǎi.", "I haven't been to Shanghai."], [10, "住", "zhù", "to live"], [10, "来", "lái", "to come"],
    [11, "爸爸", "bàba", "dad"], [11, "妈妈", "māma", "mom"], [11, "哥哥", "gēge", "older brother"], [11, "姐姐", "jiějie", "older sister"], [11, "弟弟", "dìdi", "younger brother"], [11, "妹妹", "mèimei", "younger sister"], [11, "朋友", "péngyou", "friend"],
    [11, "你有兄弟姐妹吗？", "Nǐ yǒu xiōngdì jiěmèi ma?", "Do you have brothers or sisters?"], [11, "我家有四口人", "Wǒ jiā yǒu sì kǒu rén.", "There are four people in my family."],
    [12, "你喜欢做什么？", "Nǐ xǐhuan zuò shénme?", "What do you like to do?"], [12, "我喜欢看电影", "Wǒ xǐhuan kàn diànyǐng.", "I like watching films."], [12, "听音乐", "tīng yīnyuè", "listen to music"], [12, "踢足球", "tī zúqiú", "play football"],
    [12, "旅游", "lǚyóu", "to travel"], [12, "做饭", "zuò fàn", "to cook"], [12, "爱好", "àihào", "hobby"], [12, "你呢？", "Nǐ ne?", "And you?"],
    [13, "我听不懂", "Wǒ tīng bu dǒng.", "I don't understand (what I hear)."], [13, "请再说一遍", "Qǐng zài shuō yí biàn.", "Please say it again."], [13, "请说慢一点", "Qǐng shuō màn yìdiǎn.", "Please speak a bit slower."],
    [13, "…用中文怎么说？", "… yòng Zhōngwén zěnme shuō?", "How do you say … in Chinese?"], [13, "什么意思？", "Shénme yìsi?", "What does it mean?"], [13, "我不知道", "Wǒ bù zhīdào.", "I don't know."],
    [15, "多少钱？", "Duōshao qián?", "How much is it?"], [15, "块", "kuài", "yuan (spoken)"], [15, "二十", "èrshí", "twenty"], [15, "一百", "yìbǎi", "one hundred"], [15, "一千", "yìqiān", "one thousand"], [15, "两个", "liǎng ge", "two (things)"],
    [15, "太贵了", "tài guì le", "too expensive"], [15, "便宜一点吧", "piányi yìdiǎn ba", "a bit cheaper, please"], [15, "可以用支付宝吗？", "Kěyǐ yòng Zhīfùbǎo ma?", "Can I pay with Alipay?"], [15, "微信", "Wēixìn", "WeChat"],
    [16, "服务员", "fúwùyuán", "waiter, waitress"], [16, "菜单", "càidān", "menu"], [16, "我要这个", "Wǒ yào zhège.", "I'd like this one."], [16, "不要辣", "bú yào là", "not spicy"], [16, "微辣", "wēi là", "mildly spicy"],
    [16, "我不吃猪肉", "Wǒ bù chī zhūròu.", "I don't eat pork."], [16, "水", "shuǐ", "water"], [16, "茶", "chá", "tea"], [16, "米饭", "mǐfàn", "rice"], [16, "面", "miàn", "noodles"], [16, "鸡肉", "jīròu", "chicken"], [16, "好吃", "hǎochī", "tasty"], [16, "买单", "mǎidān", "the bill, please"],
    [17, "师傅", "shīfu", "driver (polite address)"], [17, "我去这个地址", "Wǒ qù zhège dìzhǐ.", "I'm going to this address."], [17, "到了吗？", "Dào le ma?", "Are we there?"], [17, "在这里停", "Zài zhèlǐ tíng.", "Stop here."],
    [17, "我在门口", "Wǒ zài ménkǒu.", "I'm at the entrance."], [17, "远吗？", "Yuǎn ma?", "Is it far?"], [17, "出租车", "chūzūchē", "taxi"], [17, "酒店", "jiǔdiàn", "hotel"],
    [18, "地铁站在哪里？", "Dìtiězhàn zài nǎlǐ?", "Where is the metro station?"], [18, "左边", "zuǒbian", "left"], [18, "右边", "yòubian", "right"], [18, "一直走", "yìzhí zǒu", "go straight on"],
    [18, "洗手间在哪里？", "Xǐshǒujiān zài nǎlǐ?", "Where is the toilet?"], [18, "怎么去？", "Zěnme qù?", "How do I get there?"], [18, "近", "jìn", "near"], [18, "远", "yuǎn", "far"],
    [19, "火车站", "huǒchēzhàn", "train station"], [19, "高铁", "gāotiě", "high-speed train"], [19, "票", "piào", "ticket"], [19, "几点出发？", "Jǐ diǎn chūfā?", "What time does it leave?"], [19, "我订了房间", "Wǒ dìng le fángjiān.", "I booked a room."],
    [19, "护照", "hùzhào", "passport"], [19, "入住", "rùzhù", "to check in"], [19, "退房", "tuìfáng", "to check out"], [19, "有Wi-Fi吗？", "Yǒu Wi-Fi ma?", "Is there Wi-Fi?"], [19, "今天", "jīntiān", "today"], [19, "明天", "míngtiān", "tomorrow"], [19, "现在几点？", "Xiànzài jǐ diǎn?", "What time is it now?"],
    [20, "有别的吗？", "Yǒu bié de ma?", "Do you have anything else?"], [20, "请帮帮我", "Qǐng bāngbang wǒ.", "Please help me."], [20, "我迷路了", "Wǒ mílù le.", "I'm lost."], [20, "我不舒服", "Wǒ bù shūfu.", "I don't feel well."],
    [20, "请帮我叫车", "Qǐng bāng wǒ jiào chē.", "Please call a car for me."], [20, "医院", "yīyuàn", "hospital"], [20, "没问题", "méi wèntí", "no problem"],
    [22, "我觉得…", "Wǒ juéde…", "I think…"], [22, "漂亮", "piàoliang", "beautiful"], [22, "有意思", "yǒu yìsi", "interesting"], [22, "我累了", "Wǒ lèi le.", "I'm tired."], [22, "我饿了", "Wǒ è le.", "I'm hungry."], [22, "高兴", "gāoxìng", "happy"],
    [22, "今天天气很好", "Jīntiān tiānqì hěn hǎo.", "The weather is nice today."],
    [23, "我吃了", "Wǒ chī le.", "I've eaten."], [23, "昨天", "zuótiān", "yesterday"], [23, "我打算去北京", "Wǒ dǎsuàn qù Běijīng.", "I plan to go to Beijing."], [23, "明年", "míngnián", "next year"], [23, "想", "xiǎng", "to want to, would like"], [23, "要", "yào", "to want, will"],
    [24, "是吗？", "Shì ma?", "Is that so?"], [24, "真的吗？", "Zhēn de ma?", "Really?"], [24, "那你呢？", "Nà nǐ ne?", "And what about you?"], [24, "为什么？", "Wèishénme?", "Why?"], [24, "然后呢？", "Ránhòu ne?", "And then?"], [24, "太好了", "tài hǎo le", "great"], [24, "对", "duì", "right, correct"],
    [26, "加微信吧", "jiā Wēixìn ba", "let's add each other on WeChat"], [26, "下次见", "xià cì jiàn", "see you next time"], [26, "干杯", "gānbēi", "cheers"], [26, "一路平安", "yílù píng'ān", "have a safe trip"],
  ].map(([d, h, p, e]) => ({ d, h, p, e }));

  /* ---------- role-plays: p = the other person, y = you ---------- */
  const RP = [
    { id: "meet", name: "Meeting someone", day: 10, lines: [
      ["p", "你好！你是哪国人？", "Nǐ hǎo! Nǐ shì nǎ guó rén?", "Hi! Which country are you from?"],
      ["y", "你好！我是美国人。", "Nǐ hǎo! Wǒ shì Měiguó rén.", "Hi! I'm American."],
      ["p", "你的中文很好！你叫什么名字？", "Nǐ de Zhōngwén hěn hǎo! Nǐ jiào shénme míngzi?", "Your Chinese is good! What's your name?"],
      ["y", "哪里哪里！你叫什么名字？", "Nǎli nǎli! Nǐ jiào shénme míngzi?", "Oh, not really! What's your name?"],
      ["p", "我叫王明。你做什么工作？", "Wǒ jiào Wáng Míng. Nǐ zuò shénme gōngzuò?", "I'm Wang Ming. What do you do?"],
      ["y", "我是学生。我会说一点儿中文。", "Wǒ shì xuésheng. Wǒ huì shuō yìdiǎnr Zhōngwén.", "I'm a student. I speak a little Chinese."],
      ["p", "真的吗？太好了！你喜欢中国吗？", "Zhēn de ma? Tài hǎo le! Nǐ xǐhuan Zhōngguó ma?", "Really? Great! Do you like China?"],
      ["y", "很喜欢！中国菜很好吃。", "Hěn xǐhuan! Zhōngguó cài hěn hǎochī.", "I really like it! Chinese food is delicious."],
      ["p", "我们加微信吧！", "Wǒmen jiā Wēixìn ba!", "Let's add each other on WeChat!"],
      ["y", "好啊！认识你很高兴。", "Hǎo a! Rènshi nǐ hěn gāoxìng.", "Sure! Nice to meet you."],
    ] },
    { id: "food", name: "Restaurant", day: 16, lines: [
      ["p", "你好，几位？", "Nǐ hǎo, jǐ wèi?", "Hello, how many people?"],
      ["y", "一位。请给我菜单。", "Yí wèi. Qǐng gěi wǒ càidān.", "Just one. The menu, please."],
      ["p", "好的。你想吃什么？", "Hǎo de. Nǐ xiǎng chī shénme?", "OK. What would you like to eat?"],
      ["y", "我要一个宫保鸡丁和米饭。", "Wǒ yào yí ge gōngbǎo jīdīng hé mǐfàn.", "I'll have kung pao chicken and rice."],
      ["p", "要辣吗？", "Yào là ma?", "Do you want it spicy?"],
      ["y", "微辣。我不能吃太辣。", "Wēi là. Wǒ bù néng chī tài là.", "Mildly. I can't eat very spicy food."],
      ["p", "喝什么？", "Hē shénme?", "What would you like to drink?"],
      ["y", "一杯茶，谢谢。", "Yì bēi chá, xièxie.", "A cup of tea, thanks."],
      ["p", "还要别的吗？", "Hái yào bié de ma?", "Anything else?"],
      ["y", "不要了。服务员，买单！", "Bú yào le. Fúwùyuán, mǎidān!", "No, thanks. Waiter, the bill please!"],
      ["p", "一共五十八块。", "Yígòng wǔshíbā kuài.", "58 yuan in total."],
      ["y", "可以用支付宝吗？", "Kěyǐ yòng Zhīfùbǎo ma?", "Can I pay with Alipay?"],
    ] },
    { id: "taxi", name: "Taxi", day: 17, lines: [
      ["p", "你好，去哪儿？", "Nǐ hǎo, qù nǎr?", "Hello, where to?"],
      ["y", "师傅，我去这个酒店。", "Shīfu, wǒ qù zhège jiǔdiàn.", "I'm going to this hotel. (show the address)"],
      ["p", "好的。你是第一次来北京吗？", "Hǎo de. Nǐ shì dì yī cì lái Běijīng ma?", "OK. Is this your first time in Beijing?"],
      ["y", "对，第一次。远吗？", "Duì, dì yī cì. Yuǎn ma?", "Yes, the first time. Is it far?"],
      ["p", "不远，二十分钟。", "Bù yuǎn, èrshí fēnzhōng.", "Not far, twenty minutes."],
      ["y", "好的。请开慢一点。", "Hǎo de. Qǐng kāi màn yìdiǎn.", "OK. Please drive a bit slower."],
      ["p", "到了。", "Dào le.", "We're here."],
      ["y", "在这里停。多少钱？", "Zài zhèlǐ tíng. Duōshao qián?", "Stop here. How much is it?"],
      ["p", "四十二块。", "Sìshí'èr kuài.", "42 yuan."],
      ["y", "谢谢师傅，再见！", "Xièxie shīfu, zàijiàn!", "Thank you, goodbye!"],
    ] },
    { id: "lost", name: "Lost in the city", day: 18, lines: [
      ["p", "你好，需要帮忙吗？", "Nǐ hǎo, xūyào bāngmáng ma?", "Hi, do you need help?"],
      ["y", "对，我迷路了。地铁站在哪里？", "Duì, wǒ mílù le. Dìtiězhàn zài nǎlǐ?", "Yes, I'm lost. Where is the metro station?"],
      ["p", "一直走，然后左边。", "Yìzhí zǒu, ránhòu zuǒbian.", "Go straight on, then it's on the left."],
      ["y", "远吗？", "Yuǎn ma?", "Is it far?"],
      ["p", "不远，走路五分钟。", "Bù yuǎn, zǒulù wǔ fēnzhōng.", "Not far, five minutes on foot."],
      ["y", "请说慢一点。", "Qǐng shuō màn yìdiǎn.", "Please speak a bit slower."],
      ["p", "一直走，五分钟，在左边。", "Yìzhí zǒu, wǔ fēnzhōng, zài zuǒbian.", "Straight on, five minutes, on the left."],
      ["y", "明白了，谢谢你！", "Míngbai le, xièxie nǐ!", "Got it, thank you!"],
    ] },
    { id: "hotel", name: "Hotel check-in", day: 19, lines: [
      ["p", "您好，欢迎！", "Nín hǎo, huānyíng!", "Hello, welcome!"],
      ["y", "你好，我订了房间。", "Nǐ hǎo, wǒ dìng le fángjiān.", "Hi, I booked a room."],
      ["p", "请给我您的护照。", "Qǐng gěi wǒ nín de hùzhào.", "Your passport, please."],
      ["y", "给你。", "Gěi nǐ.", "Here you go."],
      ["p", "您住三个晚上，对吗？", "Nín zhù sān ge wǎnshang, duì ma?", "You're staying three nights, right?"],
      ["y", "对。有Wi-Fi吗？", "Duì. Yǒu Wi-Fi ma?", "Yes. Is there Wi-Fi?"],
      ["p", "有，密码在这里。", "Yǒu, mìmǎ zài zhèlǐ.", "Yes, the password is here."],
      ["y", "早饭几点？", "Zǎofàn jǐ diǎn?", "What time is breakfast?"],
      ["p", "七点到十点。", "Qī diǎn dào shí diǎn.", "From seven to ten."],
      ["y", "几点退房？", "Jǐ diǎn tuìfáng?", "What time is check-out?"],
      ["p", "中午十二点。", "Zhōngwǔ shí'èr diǎn.", "Twelve noon."],
      ["y", "好的，谢谢！", "Hǎo de, xièxie!", "OK, thanks!"],
    ] },
    { id: "market", name: "Market", day: 15, lines: [
      ["p", "你好，看看吧！", "Nǐ hǎo, kànkan ba!", "Hi, have a look!"],
      ["y", "这个多少钱？", "Zhège duōshao qián?", "How much is this?"],
      ["p", "八十块。", "Bāshí kuài.", "80 yuan."],
      ["y", "太贵了！便宜一点吧。", "Tài guì le! Piányi yìdiǎn ba.", "Too expensive! A bit cheaper, please."],
      ["p", "七十块，怎么样？", "Qīshí kuài, zěnmeyàng?", "70, how about that?"],
      ["y", "五十块，可以吗？", "Wǔshí kuài, kěyǐ ma?", "50, is that OK?"],
      ["p", "六十块，不能再便宜了。", "Liùshí kuài, bù néng zài piányi le.", "60, I can't go any lower."],
      ["y", "好吧，我要两个。", "Hǎo ba, wǒ yào liǎng ge.", "Fine, I'll take two."],
      ["p", "两个一百块。", "Liǎng ge yìbǎi kuài.", "Two for 100."],
      ["y", "太好了！谢谢。", "Tài hǎo le! Xièxie.", "Great! Thanks."],
    ] },
  ];

  /* ---------- sounds that get mixed up ---------- */
  const PAIRS = [
    ["x or sh", ["西", "xī", "west"], ["诗", "shī", "poem"], "x: smile, tongue tip down behind your lower teeth: a soft hiss between s and sh. sh: tongue tip curled up and back, deeper than English sh."],
    ["q or ch", ["七", "qī", "seven"], ["吃", "chī", "to eat"], "q: like the ch in “cheese” said with a smile and the tongue tip down, plus a puff of air. ch: like English ch with the tongue curled back."],
    ["j or zh", ["鸡", "jī", "chicken"], ["知", "zhī", "to know"], "j: like q without the puff of air. zh: like a hard “dj” with the tongue curled back."],
    ["s or sh", ["四", "sì", "four"], ["是", "shì", "to be"], "Easy to blur in fast speech. s is sharp and hissing, sh is darker with the tongue back."],
    ["z or zh", ["字", "zì", "character"], ["纸", "zhǐ", "paper"], "z: like the ds in “beds”, with no puff of air. zh: tongue curled back."],
    ["c or ch", ["擦", "cā", "to wipe"], ["插", "chā", "to insert"], "c: like the ts in “cats” plus a puff of air. ch: tongue curled back."],
    ["b or p", ["爸", "bà", "dad"], ["怕", "pà", "afraid"], "Mandarin b is not a voiced b: it sounds like the p in “spin”, with no air. p has a strong puff of air, like the p in “pin”."],
    ["d or t", ["弟", "dì", "younger brother"], ["替", "tì", "instead of"], "d is like the t in “stop”, no air. t has a strong puff of air, like the t in “top”."],
    ["g or k", ["哥", "gē", "older brother"], ["科", "kē", "subject"], "g is like the k in “skin”, no air. k has a strong puff of air, like the k in “kin”."],
    ["ü or u", ["绿", "lǜ", "green"], ["路", "lù", "road"], "English has no ü: say “ee”, then round your lips as for “oo” without moving your tongue."],
    ["-i after s or sh", ["四", "sì", "four"], ["西", "xī", "west"], "After z c s zh ch sh r the i is not “ee”: hold the consonant and let it buzz, like a long “zz” or “rr”. After x q j it's a normal “ee”."],
    ["en or eng", ["门", "mén", "door"], ["梦", "mèng", "dream"], "en ends on the tongue tip, like “-en” in “taken”. eng ends at the back, like the ng in “sung”."],
  ];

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
  function touch() { if (!state.log[dayKey()]) { state.log[dayKey()] = 1; TV.log("tropyglot", "Practised", "Day " + state.day); } }
  function streak() { let n = 0; const d = new Date(); if (!state.log[dayKey(d)]) d.setDate(d.getDate() - 1); while (state.log[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const weekOf = (d) => Math.min(4, Math.ceil(d / 7));

  /* ---------- speech out ---------- */
  let voice = null;
  function findVoice() {
    const vs = ("speechSynthesis" in window) ? speechSynthesis.getVoices() : [];
    voice = vs.find((v) => /zh[-_]CN/i.test(v.lang) && /google|xiaoxiao|yunxi|natural|online|tingting/i.test(v.name)) || vs.find((v) => /zh[-_]CN/i.test(v.lang)) || vs.find((v) => /^zh/i.test(v.lang) && !/HK|yue|TW/i.test(v.lang)) || null;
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
      u.lang = "zh-CN"; if (voice) u.voice = voice;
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
  const norm = (s) => String(s).replace(/\d+/g, (m) => (+m < 10000 ? n2z(+m) : m)).replace(/[她它]/g, "他").replace(/两/g, "二").replace(/[那]/g, "哪").replace(/[^\u4e00-\u9fff]/g, "");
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
    r.lang = "zh-CN"; r.interimResults = false; r.maxAlternatives = 4;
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
  const TABS = ["today", "tones", "sounds", "cards", "speak", "roleplay", "listen"];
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
  const wordRow = (v) => `<div class="w"><button class="tv-icon-btn" type="button" data-say="${esc(v.h)}" aria-label="Play">▶</button><div><span class="zh" lang="zh-CN">${esc(v.h)}</span> <span class="py">${esc(v.p)}</span><small class="en">${esc(v.e)}</small></div><button class="tv-icon-btn" type="button" data-say="${esc(v.h)}" data-slow aria-label="Play slowly" title="Slowly">½</button></div>`;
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
    const front = state.dir === "say" ? `<div class="mid">${esc(cur.e)}</div><div class="note">Say it in Chinese out loud, then show the answer.</div>`
      : state.dir === "hear" ? `<button class="tv-btn" type="button" data-say="${esc(cur.h)}">▶ Play</button><div class="note">What does it mean?</div>`
      : `<div class="zh big" lang="zh-CN">${esc(cur.h)}</div><div class="note">Read it out loud. What does it mean?</div>`;
    A.innerHTML = `<div class="score">${queue.length} left${isNew ? " · new card" : ""}</div>${front}<div id="back"></div><div class="tv-row" id="cardBtns"><button class="tv-btn tv-btn--primary" type="button" id="reveal">Show answer <span class="tv-kbd">Space</span></button></div>`;
    if (state.dir === "hear") setTimeout(() => say(cur.h), 200);
    $("reveal").onclick = reveal;
    renderKpis();
  }
  function reveal() {
    if (!cur || shown) return; shown = true;
    $("back").innerHTML = `<div class="zh big" lang="zh-CN">${esc(cur.h)}</div><div class="py">${esc(cur.p)}</div><div class="en">${esc(cur.e)}</div><div class="tv-row" style="margin-top:8px"><button class="tv-btn tv-btn--sm" type="button" data-say="${esc(cur.h)}">▶ Play</button><button class="tv-btn tv-btn--sm tv-btn--ghost" type="button" data-say="${esc(cur.h)}" data-slow>Slowly</button>${micBtn("tv-btn--sm", "cardMic")}</div><div class="result" id="cardRes"></div>`;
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
    if (!d) { d = { id: uid(), name: "Mandarin in 30 days", icon: "中", lang: "zh-CN", dir: "fb", newPerDay: 10, lib: "tropmandarin", cards: [] }; tc.decks.push(d); }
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
  function lineHtml(l) { return `<div class="msg ${l[0] === "y" ? "you" : ""}"><div class="zh" lang="zh-CN">${esc(l[1])} <button class="tv-icon-btn" type="button" data-say="${esc(l[1])}" aria-label="Play">▶</button></div><div class="py">${esc(l[2])}</div><div class="en">${esc(l[3])}</div></div>`; }
  function drawRP() {
    $("rpTitle").textContent = `${rp.s.name} · from day ${rp.s.day}`;
    $("rpEn").textContent = state.rpEn ? "Hide English" : "Show English";
    $("rpChat").innerHTML = rp.s.lines.slice(0, rp.k).map(lineHtml).join("");
    $("rpChat").classList.toggle("hideen", !state.rpEn);
    const l = rp.s.lines[rp.k], T = $("rpTurn");
    if (!l) { T.innerHTML = `<div class="turn"><b>Finished ✓</b><span class="note">Run it again with English hidden, or pick another scene.</span><div class="tv-row"><button class="tv-btn tv-btn--primary" type="button" id="rpAgain">Again</button></div></div>`; $("rpAgain").onclick = () => startRP(rp.s.id); return; }
    if (l[0] === "p") { T.innerHTML = ""; return; }
    T.innerHTML = `<div class="turn"><span class="note">Your turn. Say this in Chinese:</span><div class="prompt">${esc(l[3])}</div><div class="py" id="rpHint" hidden>${esc(l[2])}</div><div class="tv-row">${micBtn("", "rpMic")}<button class="tv-btn tv-btn--ghost" type="button" id="rpHintBtn">Hint (pinyin)</button><button class="tv-btn" type="button" id="rpShow">Show answer</button></div><div class="result" id="rpRes"></div></div>`;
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
