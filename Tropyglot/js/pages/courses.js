// Courses: structured practice per language. The Mandarin course, the tone trainer and the
// kana drill (formerly TropMandarin, TropTones and TropKana) run in a shadow root so their
// TropVerse styles and Tropyglot's styles never mix.
import { store } from '../store.js';
import { esc } from '../ui.js';

const TOOLS = {
  mandarin: { load: () => import('../tools/mandarin.js'), lang: 'zh-CN', title: 'Speak Mandarin in 30 days', sub: 'One hour a day for small talk and travel in China: today\'s lesson and timer, tones, tricky sounds, flashcards, shadowing, role-plays and listening.' },
  tones: { load: () => import('../tools/tones.js'), lang: 'zh-CN', title: 'Mandarin tones', sub: 'mā, má, mǎ and mà are four different words. Listen and pick the tone, read pinyin, practise tone pairs, or say a tone into your microphone.' },
  japanese: { load: () => import('../tools/japanese.js'), lang: 'ja', title: 'Speak Japanese in 30 days', sub: 'One hour a day for small talk and travel in Japan: kana, today\'s lesson and timer, tricky sounds, flashcards, shadowing, role-plays and listening.' },
  korean: { load: () => import('../tools/korean.js'), lang: 'ko', title: 'Speak Korean in 30 days', sub: 'One hour a day for small talk and travel in Korea: Hangul, today\'s lesson and timer, tricky sounds, flashcards, shadowing, role-plays and listening.' },
  kana: { load: () => import('../tools/kana.js'), lang: 'ja', title: 'Kana drill', sub: 'Type the romaji, pick the kana or read real Japanese words. Characters you miss come back more often. Tap any kana in the chart to hear it.' },
};

const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };

export async function courses(view) {
  const zh = readJSON('tropmandarin.v1');
  const zhStatus = zh && zh.sum ? `Day ${zh.sum.day} of 30 · ${esc(zh.sum.title)}${zh.sum.due ? ` · ${zh.sum.due} cards due` : ''}` : '30 days · about 190 words and phrases';
  const tn = readJSON('troptones.v1');
  const tnStatus = tn && tn.total ? `${tn.right} of ${tn.total} right so far` : 'Four tones, tone pairs, pitch check';
  const kn = readJSON('tropkana.v1');
  const knSeen = kn && kn.stats ? Object.keys(kn.stats).length : 0;
  const st = (k, n) => { const x = readJSON(k); return x && x.sum ? `Day ${x.sum.day} of 30 · ${esc(x.sum.title)}${x.sum.due ? ` · ${x.sum.due} cards due` : ''}` : `30 days · about ${n} words and phrases`; };
  const knStatus = knSeen ? `${knSeen} kana practised` : 'Hiragana, katakana and real words';
  const card = (flag, native, name, text, status, href, extra = '') => `<article class="card course-card">
      <div class="course-top"><span class="course-native" lang="${flag}">${native}</span><div><h2>${name}</h2><p class="muted small">${status}</p></div></div>
      <p>${text}</p>
      <div class="btn-row"><a class="btn btn-primary" href="${href}">Open</a>${extra}</div></article>`;
  view.innerHTML = `<div class="page-head"><h1>Courses</h1><p class="muted">Step-by-step practice for Mandarin, Japanese and Korean. Everything you do here counts toward your XP and streak.</p></div>
    <div class="course-grid">
      ${card('zh-CN', '中文', 'Mandarin in 30 days', 'A daily plan with a 60-minute timer, flashcards, shadowing with a pronunciation check, travel and small-talk role-plays, and listening.', zhStatus, '#/mandarin')}
      ${card('zh-CN', '声调', 'Mandarin tones', 'Hear it, read it, tone pairs, and say it: your microphone shows the pitch line of your tone.', tnStatus, '#/tones')}
      ${card('ja', '日本語', 'Japanese in 30 days', 'Kana in week 1, then small talk, travel and real conversations, with flashcards, shadowing, role-plays and listening.', st('tropjapanese.v1', 140), '#/japanese')}
      ${card('ko', '한국어', 'Korean in 30 days', 'Hangul in week 1, then small talk, travel and real conversations, with flashcards, shadowing, role-plays and listening.', st('tropkorean.v1', 135), '#/korean')}
      ${card('ja', 'かな', 'Japanese kana', 'Learn hiragana and katakana: type romaji, pick the kana, and read real words.', knStatus, '#/kana', '<a class="btn btn-ghost" href="#/scripts?s=hiragana">Chart and writing</a>')}
      ${card('ko', '한글', 'Korean Hangul', 'Learn the Korean alphabet: how letters build syllable blocks, with a chart, practice and writing.', 'Letters and syllable blocks', '#/scripts?s=hangul')}
    </div>`;
}

async function host(key, view, params) {
  const T = TOOLS[key];
  view.innerHTML = `<div class="page-head"><a class="muted small back-link" href="#/courses">← Courses</a><h1>${esc(T.title)}</h1><p class="muted">${esc(T.sub)}</p></div><div class="tool-host"></div>`;
  const shadow = view.querySelector('.tool-host').attachShadow({ mode: 'open' });
  const m = await T.load();
  if (!view.isConnected) return null;
  shadow.innerHTML = `<link rel="stylesheet" href="../assets/tropverse.css"><style>:host{display:block;color:var(--tv-text)}[hidden]{display:none!important}${m.STYLE}</style><div class="tool-root">${m.HTML}</div>`;
  return m.mount(shadow, { tab: params.tab, xp: (n) => store.addXP(T.lang, n) });
}

export const mandarin = (view, params) => host('mandarin', view, params);
export const tones = (view, params) => host('tones', view, params);
export const japanese = (view, params) => host('japanese', view, params);
export const korean = (view, params) => host('korean', view, params);
export const kana = (view, params) => host('kana', view, params);
