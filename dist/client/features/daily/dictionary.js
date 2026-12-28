import { modules } from '../../modules.mjs';
import { esc, icon, fold } from '../../ui.js';
import { profile, readDoc } from '../account/account.js';
import { levels, levelName } from '../../hsk-model.mjs';
import { toggleHskPin } from '../../hsk.js';
import { englishBookmarks, localeFor } from './lookup.js';
import { recap, persist } from './store.js';

const languages = { en: 'Tiếng Anh', zh: 'Tiếng Trung', ja: 'Tiếng Nhật' };
const cache = new Map();
async function data(file) {
  const res = await fetch('/data/' + file + '.json');
  if (!res.ok) throw Error('unavailable');
  return res.json();
}
const normalized = (s) =>
  fold(String(s || '').normalize('NFKC'))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
export async function dictionary(lang, load = data) {
  let words;
  if (lang === 'zh')
    words = (await Promise.all(levels.map((_, i) => load('hsk/v' + (i + 1))))).flatMap((list, k) =>
      list.map(([id, word, reading, vi, pos], n) => ({
        id,
        word,
        reading,
        vi,
        label: levelName(levels[k]) + ' · ' + pos,
        path: 'hsk/study/' + levels[k] + '/w' + n,
      })),
    );
  else if (lang === 'ja')
    words = modules
      .filter((u) => u.track === 'jlpt')
      .flatMap((u) =>
        u.words.map(([word, vi, reading], i) => ({
          id: u.id + '-' + i,
          word,
          vi,
          reading,
          label: u.level.toUpperCase() + ' · ' + u.title,
          path: 'unit/' + u.id,
          example: u.source,
          translation: u.meaning,
        })),
      );
  else
    words = (await Promise.all(['work', 'commerce', 'life'].map(load))).flat().map((w, i) => ({
      ...w,
      id: w.word.toLowerCase(),
      label: w.topic + ' · ' + w.pos,
      path: 'word/' + i,
    }));
  return words.map((w) => {
    const keys = [w.word, w.reading, w.vi].map(normalized);
    return { ...w, keys, compactReading: keys[1].replaceAll(' ', '') };
  });
}
export function findWords(rows, query) {
  const value = normalized(query);
  if (!value) return rows;
  const hit = [[], [], [], []];
  const compact = value.replaceAll(' ', ''),
    phrase = ' ' + value + ' ';
  for (const w of rows) {
    const [term, reading, vi] = w.keys;
    if (term === value || reading === value || vi === value || w.compactReading === compact)
      hit[0].push(w);
    else if (term.startsWith(value) || reading.startsWith(value)) hit[1].push(w);
    else if (term.includes(value) || w.compactReading.includes(compact) || vi.includes(value))
      hit[2].push(w);
    else if (value.length >= 3 && term.length > 1 && phrase.includes(' ' + term + ' '))
      hit[3].push(w);
  }
  return hit.flat();
}
function saved(lang, w) {
  return lang === 'en'
    ? englishBookmarks().saved(w.id)
    : lang === 'zh'
      ? !!readDoc('hsk')?.pins?.[w.id]
      : !!recap().japanese[w.id]?.on;
}
function toggle(lang, w) {
  if (lang === 'en') englishBookmarks().toggle(w.id);
  else if (lang === 'zh') toggleHskPin(w.id);
  else {
    const d = recap();
    persist({ ...d, japanese: { ...d.japanese, [w.id]: { at: Date.now(), on: !saved(lang, w) } } });
  }
}
function markButton(lang, w, i) {
  const on = saved(lang, w);
  return `<button class="btn" data-add-word="${i}" aria-pressed="${on}" aria-label="${on ? 'Bỏ lưu' : 'Lưu'} ${esc(w.word)}">${icon('bookmark')} ${on ? 'Đã lưu' : 'Lưu từ'}</button>`;
}
export function lookup(root, initial, query = '') {
  let lang = initial,
    only = false,
    rows = [],
    visible = [],
    count = 12,
    rev = 0;
  root.innerHTML = `<nav class="dy-pills" aria-label="Ngôn ngữ tra cứu">${Object.entries(languages)
    .map(([id, title]) => `<button data-dict="${id}">${title}</button>`)
    .join('')}</nav>
    <input type="search" maxlength="80" class="dy-search" aria-label="Tra từ" placeholder="Tìm từ, cách đọc hoặc nghĩa tiếng Việt">
    <div class="dy-between"><p class="dy-muted" role="status"></p><button class="textlink" data-fav aria-pressed="false">Chỉ xem từ đã lưu</button></div>
    <div data-words></div>`;
  const search = root.querySelector('input'),
    box = root.querySelector('[data-words]'),
    status = root.querySelector('[role=status]');
  search.value = query;
  function render() {
    if (!rows) return;
    const data = findWords(only ? rows.filter((w) => saved(lang, w)) : rows, search.value);
    visible = data.slice(0, count);
    status.textContent = data.length.toLocaleString('vi-VN') + ' mục trong kho MEW';
    box.innerHTML =
      visible
        .map(
          (w, i) => `<article class="dy-panel dy-definition">
    <div class="dy-between"><div><small>${esc(w.label)}</small><h2 lang="${lang}">${esc(w.word)} <small>${esc(w.reading)}</small></h2></div>${markButton(lang, w, i)}</div>
    <p>${esc(w.vi)}</p>
    ${w.example ? `<details><summary>Ví dụ trong bài</summary><p lang="${lang}">${esc(w.example)}</p><p>${esc(w.translation)}</p></details>` : ''}
    <a href="#${esc(w.path)}" class="textlink">Mở bài học</a></article>`,
        )
        .join('') +
        (visible.length < data.length ? '<button class="btn" data-more>Xem thêm</button>' : '') ||
      `<p>${only ? 'Chưa có từ đã lưu phù hợp.' : 'Không tìm thấy mục phù hợp. Thử chọn từ ngắn hơn hoặc đổi ngôn ngữ.'}</p>`;
  }
  async function load() {
    const call = ++rev,
      code = lang;
    rows = null;
    box.replaceChildren();
    count = 12;
    root
      .querySelectorAll('[data-dict]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dict === code)));
    status.textContent = 'Đang mở kho từ…';
    if (!cache.has(code))
      cache.set(
        code,
        dictionary(code).catch((e) => {
          cache.delete(code);
          throw e;
        }),
      );
    try {
      const data = await cache.get(code);
      if (call === rev && root.isConnected) {
        rows = data;
        render();
      }
    } catch {
      if (call === rev) {
        status.textContent = 'Không tải được kho từ.';
        box.innerHTML = '<button class="btn" data-again>Thử lại</button>';
      }
    }
  }
  let frame;
  function searchNow(e) {
    if (e.isComposing) return;
    count = 12;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (root.isConnected) render();
    });
  }
  search.oninput = searchNow;
  search.oncompositionend = searchNow;
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dict) {
      lang = b.dataset.dict;
      load();
    } else if (b.hasAttribute('data-again')) load();
    else if (b.hasAttribute('data-more')) {
      count += 12;
      render();
    } else if (b.hasAttribute('data-fav')) {
      only = !only;
      b.setAttribute('aria-pressed', String(only));
      b.textContent = only ? 'Xem tất cả' : 'Chỉ xem từ đã lưu';
      count = 12;
      render();
    } else if (b.dataset.addWord !== undefined) {
      const i = Number(b.dataset.addWord),
        w = visible[i];
      toggle(lang, w);
      if (only) render();
      else {
        b.outerHTML = markButton(lang, w, i);
        root.querySelector('[data-add-word="' + i + '"]')?.focus({ preventScroll: true });
      }
    }
  };
  load();
}
export function mountDictionary(root, route = []) {
  root.innerHTML = `<div class="dy dy-lab"><h1>Tra từ</h1><p class="dy-muted">Tra trong học liệu MEW. Khi đang đọc bài, chọn một từ hoặc cụm ngắn để xem nghĩa ngay tại chỗ.</p><section></section></div>`;
  lookup(root.querySelector('section'), localeFor(route[1] || profile().track));
}
