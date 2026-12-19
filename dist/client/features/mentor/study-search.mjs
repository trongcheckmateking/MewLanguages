// The search stays in this tab and loads only existing course files.
import { fold } from '../../ui.js';
import { lessons as beginner } from '../../intro-words.mjs';
import { modules } from '../../modules.mjs';
import { tips } from '../../aptis-guides.mjs';
import { lessons as chess } from '../chess/course.mjs';
import { lookup } from './chat-model.mjs';

const indexes = new Map();
function dictionary(lang) {
  if (!indexes.has(lang)) {
    const items = beginner[lang].map((w) => ({
      word: w.word,
      vi: w.meaning,
      example: w.sentence,
      translation: w.translation,
      reading: w.reading,
    }));
    for (const u of modules) {
      if ((u.track === 'hsk' ? 'zh' : u.track === 'jlpt' ? 'ja' : 'en') !== lang) continue;
      for (const [word, vi] of u.words)
        items.push({ word, vi, example: u.source, translation: u.meaning });
    }
    indexes.set(lang, items);
  }
  return indexes.get(lang);
}
export function reference(input, track) {
  const q = fold(input).replace(/[?!.]/g, '').trim();
  const skill = q.match(/\b(speaking|noi|writing|viet|reading|doc|listening|nghe)\b/)?.[1];
  if (skill && (track === 'aptis' || q.includes('aptis'))) {
    const name =
      { noi: 'speaking', viet: 'writing', doc: 'reading', nghe: 'listening' }[skill] || skill;
    const part = q.match(/(?:part|phan|cau)\s*(\d+)/)?.[1];
    let i = Number(part) - 1;
    if (q.includes('cau') && name === 'listening' && part)
      i = part <= 13 ? 0 : part <= 15 ? part - 13 : 3;
    if (q.includes('cau') && name === 'reading' && part) i = part <= 2 ? i : part - 2;
    const tip = tips[name]?.[i];
    if (tip) return tip.join('\n');
  }
  if (
    track === 'chess' ||
    /co vua|quan |nhap thanh|phong cap|chieu het|bat tot qua duong/.test(q)
  ) {
    const match = chess.find((l) => {
      const title = fold(l.title).replace(/ gan$/, '');
      return q.includes(title) || title.endsWith(' ' + q);
    });
    if (match) return [match.title, match.rule, match.why].join('\n');
  }
  const langs = track === 'jlpt' ? ['ja', 'zh', 'en'] : ['zh', 'ja', 'en'];
  for (const lang of langs) {
    const found = lookup(input, dictionary(lang));
    if (found) return describe(found);
  }
}
const describe = (w) =>
  [[w.word, w.reading, w.vi].filter(Boolean).join(' · '), w.example, w.translation]
    .filter(Boolean)
    .join('\n');
let english;
export async function studySearch(input, track, level, words) {
  const hit = reference(input, track);
  if (hit) return hit;
  if (track === 'hsk' || /[\u3400-\u9fff]/.test(input)) {
    const { hskLookup } = await import('../../hsk.js');
    const found = await hskLookup(input, level, lookup);
    if (found) return describe(found);
  }
  if (!words.length && !/[\u3040-\u9fff]/.test(input)) {
    english ??= Promise.all(
      ['work', 'commerce', 'life'].map(async (part) => {
        const res = await fetch('/data/' + part + '.json');
        if (!res.ok) throw Error('missing course file');
        return res.json();
      }),
    )
      .then((lists) => lists.flat())
      .catch((e) => {
        english = null;
        throw e;
      });
    const found = lookup(input, await english);
    if (found) return describe(found);
  }
}
