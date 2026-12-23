// Everyday conversations. The lines live with TropCards (TropCards/library/talk-*.txt, built from
// dev/tropcards/talk/), so the same phrases can be practised here and saved there as a deck.
export const TALK_LANGS = [['es', 'es'], ['fr', 'fr'], ['de', 'de'], ['it', 'it'], ['pt', 'pt'], ['nl', 'nl'], ['tr', 'tr'], ['ru', 'ru'],
  ['zh', 'zh-CN'], ['ja', 'ja'], ['ko', 'ko'], ['en', 'en']]; // [file, language]
export const TALK_SCENES = [['meet', '👋'], ['cafe', '☕'], ['way', '🧭'], ['shop', '🧥'], ['doctor', '🩺'], ['phone', '📞'], ['hotel', '🛎️'], ['plans', '📅']];

/** "es-cafe" → { id, scene, lang, lines: [{ text, reading, en }] } */
export async function loadTalk(id) {
  const [code, scene] = String(id).split('-');
  const entry = TALK_LANGS.find(([c]) => c === code);
  const missing = () => Object.assign(new Error('Lesson not found'), { code: 'paste_missing' });
  if (!entry || !TALK_SCENES.some(([s]) => s === scene)) throw missing();
  const res = await fetch(`../TropCards/library/talk-${code}.txt`);
  if (!res.ok) throw new Error(res.status);
  const lines = [];
  let inside = false;
  for (const row of (await res.text()).split('\n')) {
    if (row.startsWith('## ')) inside = row.slice(3).trim() === `talk-${code}-${scene}`;
    else if (inside && row) { const [text, reading, en] = row.split('|').map((x) => x.trim()); lines.push({ text, reading, en }); }
  }
  if (!lines.length) throw missing();
  return { id: `${code}-${scene}`, scene, lang: entry[1], lines };
}
