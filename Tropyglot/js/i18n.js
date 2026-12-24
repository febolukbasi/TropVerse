// Interface text. Tropyglot's interface is English only; the "translate to" language
// (subtitles, word meanings) is separate and still works for every language.
import { EN } from './i18n-en.js';

export const BUILTIN_UI = ['en'];
export const uiLang = () => 'en';
/** The TropVerse site language, for language names, dates and numbers shown on screen. */
export const siteLang = () => (window.TropI18n && window.TropI18n.lang) || 'en';

export function t(key, vars) {
  let s = EN[key] ?? key;
  if (vars) {
    if (s.includes('|') && 'n' in vars) {
      const parts = s.split('|');
      s = Number(vars.n) === 1 ? parts[0] : parts[1];
    }
    s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  } else if (s.includes('|')) s = s.split('|')[1];
  return s;
}

/** Kept for callers: the interface is always English, left to right. */
export function setUiLang() {
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  return null;
}
