// Courses: structured practice per language. The Mandarin course, the tone trainer and the
// kana drill (formerly TropMandarin, TropTones and TropKana) run in a shadow root so their
// TropVerse styles and Tropyglot's styles never mix.
import { store } from '../store.js';
import { esc } from '../ui.js';
import { t } from '../i18n.js';
import { langName } from '../languages.js';
import { TALK_LANGS, TALK_SCENES } from '../talk.js';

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
      <div class="btn-row wrap"><a class="btn btn-primary" href="${href}">Open</a>${extra}</div></article>`;
  const ghost = (href, label) => `<a class="btn btn-ghost" href="${href}">${label}</a>`;
  view.innerHTML = `<div class="page-head"><h1>Courses</h1><p class="muted">Step-by-step practice for Mandarin, Japanese and Korean. Everything you do here counts toward your XP and streak.</p></div>
    <div class="course-grid">
      ${card('zh-CN', '中文', 'Mandarin', 'A 30-day course with flashcards, shadowing and role-plays, plus the tone trainer with a microphone pitch check.', `${zhStatus}<br>${tnStatus}`, '#/mandarin', ghost('#/tones', 'Tone trainer'))}
      ${card('ja', '日本語', 'Japanese', 'A 30-day course from kana to real conversations, plus the kana drill and a chart for writing practice.', `${st('tropjapanese.v1', 140)}<br>${knStatus}`, '#/japanese', ghost('#/kana', 'Kana drill') + ghost('#/scripts?s=hiragana', 'Chart and writing'))}
      ${card('ko', '한국어', 'Korean', 'A 30-day course from Hangul to real conversations, plus the Hangul chart with writing practice.', st('tropkorean.v1', 135), '#/korean', ghost('#/scripts?s=hangul', 'Hangul chart'))}
    </div>
    <section class="talk" id="talk"></section>`;
  talk(view.querySelector('#talk'));
}

/* everyday conversations: pick a language, then a situation */
function talk(box) {
  const known = (c) => TALK_LANGS.some(([, l]) => l === c);
  const mine = readJSON('tg.talkLang') || store.data.targetLangs.find(known) || 'es';
  const code = (TALK_LANGS.find(([, l]) => l === mine) || TALK_LANGS[0])[0];
  box.innerHTML = `<h2>${t('talkTitle')}</h2><p class="muted">${t('talkSub')}</p>
    <div class="talk-langs" role="group">${TALK_LANGS.map(([, l]) => `<button type="button" class="btn btn-sm ${l === mine ? 'btn-primary' : 'btn-ghost'}" data-l="${l}" aria-pressed="${l === mine}">${esc(langName(l))}</button>`).join('')}</div>
    <div class="talk-grid">${TALK_SCENES.map(([s, emoji]) => `<a class="card talk-card" href="#/study?talk=${code}-${s}"><span aria-hidden="true">${emoji}</span><strong>${t('talk_' + s)}</strong></a>`).join('')}</div>
    ${code === 'en' ? '' : `<p class="small"><a class="link" href="../TropCards/">${t('talkCards')}</a></p>`}`;
  box.onclick = (e) => {
    const b = e.target.closest('[data-l]');
    if (!b) return;
    try { localStorage.setItem('tg.talkLang', JSON.stringify(b.dataset.l)); } catch { /* */ }
    talk(box);
    box.querySelector(`[data-l="${b.dataset.l}"]`).focus();
  };
}

/* each language is one course: its extra drills sit next to the 30-day plan */
const GROUPS = [
  [['mandarin', '30-day course'], ['tones', 'Tone trainer']],
  [['japanese', '30-day course'], ['kana', 'Kana drill'], ['scripts?s=hiragana', 'Chart and writing']],
  [['korean', '30-day course'], ['scripts?s=hangul', 'Hangul chart']],
];
const parts = (key) => `<nav class="btn-row wrap course-parts" aria-label="Parts of this course">${GROUPS.find((g) => g.some(([k]) => k === key))
  .map(([k, label]) => `<a class="btn btn-sm ${k === key ? 'btn-primary' : 'btn-ghost'}" ${k === key ? 'aria-current="page" ' : ''}href="#/${k}">${label}</a>`).join('')}</nav>`;

async function host(key, view, params) {
  const T = TOOLS[key];
  view.innerHTML = `<div class="page-head"><a class="muted small back-link" href="#/courses">← Courses</a><h1>${esc(T.title)}</h1><p class="muted">${esc(T.sub)}</p></div>${parts(key)}<div class="tool-host"></div>`;
  const shadow = view.querySelector('.tool-host').attachShadow({ mode: 'open' });
  const m = await T.load();
  if (!view.isConnected) return null;
  shadow.innerHTML = `<link rel="stylesheet" href="../assets/tropverse.css"><style>:host{display:block;color:var(--tv-text)}[hidden]{display:none!important}${m.STYLE}</style><div class="tool-root">${m.HTML}</div>`;
  if (window.TropI18n) window.TropI18n.watch(shadow);
  return m.mount(shadow, { tab: params.tab, xp: (n) => store.addXP(T.lang, n) });
}

export const mandarin = (view, params) => host('mandarin', view, params);
export const tones = (view, params) => host('tones', view, params);
export const japanese = (view, params) => host('japanese', view, params);
export const korean = (view, params) => host('korean', view, params);
export const kana = (view, params) => host('kana', view, params);
