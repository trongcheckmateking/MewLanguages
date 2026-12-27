import { courseTools } from './design.js';
import { storyRibbon } from './features/stories/story-link.js';
import { beginnerPath } from './intro.js';
import { readDoc, saveDoc } from './features/account/account.js';
import { icon, esc, dayKey, toast } from './ui.js';
import { recordBlock, mountRecorder, stopVoice } from './media.js';
import {
  levels,
  levelName,
  wordCounts,
  listenCounts,
  wordLevel,
  groupSize,
  topics,
  normalize,
  foldSearch,
  rate,
  due,
  sceneCode,
  shuffled,
  choices,
  matchReading,
} from './hsk-model.mjs';

const cache = new Map();
const getFile = (name) => {
  if (!cache.has(name))
    cache.set(
      name,
      fetch('/data/hsk/' + name + '.json')
        .then((r) => {
          if (!r.ok) throw Error('HSK data');
          return r.json();
        })
        .catch((error) => {
          cache.delete(name);
          throw error;
        }),
    );
  return cache.get(name);
};
const store = () => readDoc('hsk') || {};
function update(patch) {
  const next = { ...store(), ...patch };
  if (new TextEncoder().encode(JSON.stringify(next)).length > 1399000) {
    toast('Sổ câu đã đầy. Hãy rút ngắn một số câu đã lưu.');
    return false;
  }
  saveDoc('hsk', next);
  return true;
}
export function toggleHskPin(id) {
  const pins = { ...store().pins };
  if (pins[id]) delete pins[id];
  else pins[id] = true;
  if (!update({ pins })) return false;
  document.querySelectorAll('[data-h-pin="' + id + '"]').forEach((b) => {
    b.setAttribute('aria-pressed', String(!!pins[id]));
    b.setAttribute('aria-label', pins[id] ? 'Bỏ lưu' : 'Lưu từ');
  });
  return true;
}
const mark = (key, id) => update({ [key]: { ...store()[key], [id]: true } });
const nfmt = (x) => x.toLocaleString('vi-VN');
const levelIndex = (l) => levels.indexOf(l);
const book = (l) => levelIndex(l) + 1;
const size = (l) => wordCounts[levelIndex(l)];
const known = (id) => store().cards?.[id]?.[0] > 0;
const tally = (obj, filter) =>
  Object.keys(obj || {})
    .map(Number)
    .filter(filter).length;
function totals(l) {
  const d = store(),
    same = (i) => wordLevel(i) === l;
  return {
    done: tally(d.cards, (i) => same(i) && known(i)),
    due: tally(d.cards, (i) => same(i) && due(d.cards[i])),
    pins: tally(d.pins, same),
    heard: tally(d.heard, (i) => Math.floor(i / 10000) === book(l)),
    grammar: tally(d.grammar, (i) => Math.floor(i / 16) === levelIndex(l)),
  };
}
const meter = (a, b) => `<progress aria-label="Tiến độ" value="${a}" max="${b}"></progress>`;
const root = (mode, l, arg) => '#hsk/' + mode + '/' + l + (arg === undefined ? '' : '/' + arg);
const jump = (to, name, g = '', primary = false) =>
  `<a class="btn${primary ? ' primary' : ''}" href="${to}">${g ? icon(g) : ''}${esc(name)}</a>`;
const button = (cmd, name, g = '', style = '') =>
  `<button type="button" class="btn ${style}" data-h="${cmd}">${g ? icon(g) : ''}${esc(name)}</button>`;
const talk = (zh, label = '', audio = '', slow = false) =>
  `<button type="button" class="btn hz-say" aria-label="${esc(label || 'Nghe phát âm')}" data-voice="zh-CN" data-text="${esc(zh)}" data-hsk-audio="${esc(audio)}" data-slow="${slow}">${icon('volume')}${esc(label)}</button>`;
const foot = `<div class="hz-credit"><a href="/data/hsk/credits.txt" target="_blank" rel="noopener">Học liệu và giấy phép</a><span>Mew Languages · 中文</span></div>`;
const levelTabs = (l, m) =>
  `<nav class="hz-levels" aria-label="Cấp HSK">${levels.map((k) => `<a href="${root(m, k)}" ${k === l ? 'aria-current="page"' : ''}>${levelName(k)}</a>`).join('')}</nav>`;
const tile = (to, g, t, s, cls = '') =>
  `<a href="${to}" class="hz-tile ${cls}"><i>${icon(g)}</i><div><strong>${t}</strong><small>${s}</small></div></a>`;
const firstUnit = (l) => '#unit/h' + l.replace('-', '');
const levelData = (l, t = totals(l)) =>
  `<div class="hz-progress"><div><strong>${nfmt(t.done)} / ${nfmt(size(l))} từ đã nhớ</strong><span>${Math.min(t.done < size(l) ? 99 : 100, Math.round((t.done * 100) / size(l)))}%</span></div>${meter(t.done, size(l))}</div>`;
const today = () => (store().daily?.date === dayKey() ? store().daily.count : 0);
const goal = () => store().goal || 10;
const title = (h, desc, back = '#learn/zh', label = 'Tiếng Trung') =>
  `<div class="hz-title"><a href="${back}">${label}</a><h1>${h}</h1>${desc ? `<p>${desc}</p>` : ''}</div>`;

function labSummary(l) {
  const lab = readDoc('hsklab') || {},
    score = lab.history?.[l]?.[0]?.score;
  return {
    count: Object.keys(lab.written || {}).length,
    check: lab.pending?.[l]
      ? 'Tiếp tục bài đang làm'
      : score != null
        ? 'Gần nhất · ' + score + '/12 câu đúng'
        : '12 câu · 4 dạng bài',
  };
}
export function hskContinuation(l) {
  const { done, due: dueCount } = totals(l),
    total = size(l);
  const quiz = readDoc('hsklab')?.pending?.[l];
  const next = quiz
    ? [
        'Kiểm tra nhanh · Câu ' + (quiz.position + 1) + '/12',
        'hsk/check/' + l,
        'Làm tiếp bài kiểm tra',
      ]
    : dueCount
      ? [dueCount + ' từ đến hạn ôn', 'hsk/study/' + l + '/due', 'Ôn ngay']
      : ['', 'learn/zh', 'Vào học'];
  return {
    done,
    total,
    title:
      'Từ vựng · Đã nhớ ' +
      nfmt(done) +
      '/' +
      nfmt(total) +
      ' từ' +
      (next[0] ? ' · ' + next[0] : ''),
    url: next[1],
    action: next[2],
  };
}
import { packs } from './packs.mjs';
export function hskHome(l) {
  const quick = Object.entries(packs).find(([, v]) => v.track === 'hsk' && v.level === l);
  const lab = labSummary(l);
  const t = totals(l),
    d = store(),
    now = today(),
    i = levelIndex(l),
    cursor = d.cursor?.[l] || 0;
  return `<div class="hz">
 <div class="hz-welcome"><div><h1>Tiếng Trung</h1><p>${t.due ? 'Bạn có ' + t.due + ' từ đến lịch ôn ở cấp này.' : 'Chọn cấp độ và bắt đầu buổi học hôm nay.'}</p></div>
 <a href="#home" class="textlink">Đổi ngôn ngữ</a></div>
 ${levelTabs(l, 'home')}
 ${courseTools('hsk')}
 <section class="hz-hero">
 <div class="hz-banner"><span class="hz-kicker">${levelName(l)}　·　${size(l) / groupSize} nhóm từ</span>
 <h2>${t.due ? 'Ôn lại từ đã học' : t.done === size(l) ? 'Củng cố vốn từ' : t.done ? 'Tiếp tục học từ' : 'Học ' + goal() + ' từ đầu tiên'}</h2>
 ${levelData(l, t)}
 <div class="hz-actions">${jump(root('study', l, t.due ? 'due' : 'new'), t.due ? 'Bắt đầu ôn' : t.done ? 'Học tiếp' : 'Bắt đầu học', 'play', true)}${jump(root('vocab', l, Math.floor(cursor / groupSize)), 'Xem bộ từ', 'cards')}${jump('#sentences/' + l, 'Ghép câu', 'headphone')}${quick ? jump('#sprint/' + quick[0], 'Luyện nhanh · ' + levelName(l), 'zap') : ''}</div></div>
 </section>
 ${storyRibbon('hsk', l)}<div class="hz-daily"><div class="hz-ring" style="--pc:${Math.min(100, (now / goal()) * 100)}%">${icon('target')}</div>
 <div><strong>Hôm nay · ${now}/${goal()} từ mới</strong><small>${now >= goal() ? 'Đã đạt mục tiêu trong ngày' : 'Còn ' + (goal() - now) + ' từ để đạt mục tiêu'}</small></div>
 <label>Mục tiêu <select data-h-goal aria-label="Mục tiêu từ mới mỗi ngày">${[5, 10, 20, 30, 50].map((n) => `<option ${goal() === n ? 'selected' : ''} value="${n}">${n} từ</option>`).join('')}</select></label></div>
 <div class="hz-heading"><h2>Góc luyện tập</h2><a class="textlink" href="#plan/hsk">Lộ trình HSK</a></div>
 <div class="hz-grid">${tile('#start/zh', 'grid', 'Pinyin & thanh điệu', 'Học âm, ghép chữ và đọc câu', 'hz-amber')}
 ${tile(root('vocab', l), 'cards', 'Từ vựng', nfmt(size(l)) + ' từ · 20 từ mỗi nhóm')}
 ${tile(root('write', l), 'edit', 'Viết chữ Hán', lab.count ? 'Đã luyện ' + nfmt(lab.count) + ' chữ trong kho' : 'Xem từng nét và viết theo', 'hz-blue')}
 ${tile(root('roots', l), 'grid', 'Bộ thủ', '24 bộ thường gặp · 72 ví dụ', 'hz-lilac')}
 ${tile(root('listen', l), 'headphone', 'Nghe chép', t.heard + '/' + nfmt(listenCounts[i]) + ' câu đã nghe đúng', 'hz-blue')}
 ${tile(root('grammar', l), 'book', 'Ngữ pháp', t.grammar + '/16 câu đã xếp đúng', 'hz-lilac')}
 ${tile(root('check', l), 'target', 'Kiểm tra nhanh', lab.check, 'hz-amber')}
 ${tile(root('review', l), 'repeat', 'Ôn tập', t.due + ' từ đến hạn · ' + t.pins + ' đã lưu', 'hz-rose')}
 ${tile('#skills', 'mic', 'Luyện kỹ năng', 'Đọc, viết, nghe và luyện nói', 'hz-blue')}</div>
 ${beginnerPath('zh')}
 <div class="hz-heading"><h2>Vận dụng trong câu</h2></div>
 <div class="hz-actions">${jump(firstUnit(l), 'Học theo tình huống', 'book')}${jump('#coach', 'Luyện theo mục tiêu', 'target')}${jump('#exams', 'Kiểm tra', 'flag')}</div>${foot}</div>`;
}
export function hskOverview(l) {
  const t = totals(l);
  return `<section class="hz panel hz-summary"><div class="hz-heading"><h2>${levelName(l)} · Tiến độ tự học</h2><a class="textlink" href="#learn/zh">Góc học</a></div>${levelData(l, t)}
 <div class="hz-actions">${jump(root('vocab', l), 'Kho từ', 'cards')}${jump(root('listen', l), 'Đã nghe đúng ' + t.heard + ' câu', 'headphone')}${jump(root('grammar', l), 'Xếp đúng ' + t.grammar + '/16 câu', 'book')}${jump(root('review', l), 'Ôn tập · ' + t.due, 'repeat')}${jump(root('write', l), 'Đã tập viết ' + labSummary(l).count + ' chữ', 'edit')}${jump(root('check', l), labSummary(l).check, 'target')}</div></section>`;
}
let view,
  recordDay = () => {},
  leaveLab;
const labPages = ['write', 'roots', 'check'];
const studyModes = ['study', 'quiz', 'ear', 'pinyin'];
const sections = ['vocab', 'listen', 'grammar', 'review'];
export function hskPage(mode, l, part) {
  if (labPages.includes(mode)) {
    const text = {
      write: ['Viết chữ Hán', 'Xem thứ tự nét, viết theo mẫu rồi thử viết từ trí nhớ.'],
      roots: [
        'Bộ thủ',
        '24 bộ thường gặp. Chọn một chữ để xem bộ thủ được tô màu trên trang tập viết.',
      ],
      check: ['Kiểm tra nhanh', 'Luyện 12 câu theo cấp độ và xem lại từng đáp án.'],
    }[mode];
    return `<div class="hz hz-lab">${title(...text)}${mode === 'roots' ? '' : levelTabs(l, mode)}
  <div id="hz-root" data-mode="${mode}" data-l="${l}" data-part="${/^\d{1,5}(?:-\d{1,4})?$/.test(part) ? part : ''}">${waiting()}</div>${foot}</div>`;
  }
  if (mode === 'home' || ![...sections, ...studyModes, 'sentence', 'pattern'].includes(mode))
    return hskHome(l);
  const m =
    mode === 'pattern'
      ? 'grammar'
      : mode === 'sentence'
        ? 'listen'
        : studyModes.includes(mode)
          ? 'vocab'
          : mode;
  const captions = {
    vocab: ['Từ vựng HSK', '11.000 mục từ có pinyin, nghĩa tiếng Việt và câu ví dụ.'],
    listen: ['Nghe chép', 'Nghe câu, gõ lại chữ Hán rồi kiểm tra từng chữ.'],
    grammar: ['Ngữ pháp', 'Xem cấu trúc và ghép các cụm từ thành câu.'],
    review: ['Ôn tập', 'Ôn theo lịch hoặc mở các từ bạn đã lưu.'],
  };
  const main = sections.includes(mode);
  return `<div class="hz">${main ? title(...captions[m]) + levelTabs(l, m) : ''}
 <div id="hz-root" data-mode="${mode}" data-l="${l}" data-part="${/^(?:w?\d{1,5}|new|due|pin)$/.test(part) ? part : '0'}"><p role="status">Đang mở bài học…</p></div>
 ${main ? `<div class="hz-actions hz-related">${jump(firstUnit(l), 'Từ vựng trong bài tình huống', 'book')}${jump('#start/zh', 'Ôn Pinyin', 'grid')}</div>` : ''}${foot}</div>`;
}
const pageNumber = (n, max) => (Number.isInteger(+n) && +n >= 0 && +n < max ? +n : 0);
const waiting = () => `<p role="status">Đang mở bài học…</p>`;
const empty = (note) => `<p class="hz-empty">${note}</p>`;
const q = (s) => view.el.querySelector(s);
const render = (html) => {
  view.el.innerHTML = html;
};
const wordFile = (l) => getFile('v' + book(l));
const sceneFile = (b, i) => getFile('s' + b + '-' + Math.floor(i / 1200));
async function scene(k) {
  if (Array.isArray(k)) return [...k, '', 1];
  const { book: b, index } = sceneCode(k);
  return (await sceneFile(b, index))[index % 1200];
}
export async function hskLookup(input, level, lookup) {
  const books = new Set([levels.includes(level) ? level : '1', '1']);
  for (const l of books) {
    const list = await wordFile(l);
    const found = lookup(
      input,
      list.map(([, word, reading, vi, kind, code]) => ({ word, reading, vi, code })),
    );
    if (found) {
      const line = await scene(found.code);
      return { ...found, example: line[0], translation: line[2] };
    }
  }
}
async function corpus(l) {
  const b = book(l),
    n = Math.ceil(listenCounts[b - 1] / 1200);
  return (await Promise.all(Array.from({ length: n }, (_, j) => sceneFile(b, j * 1200)))).flat();
}
function go(href) {
  if (href === location.hash) mountHsk();
  else location.hash = href;
}
function errorBox() {
  return (
    empty('Chưa tải được học liệu. Hãy kiểm tra kết nối.') + button('retry', 'Tải lại', 'repeat')
  );
}
export async function mountHsk() {
  leaveLab?.();
  leaveLab = null;
  const el = document.querySelector('#hz-root');
  view = null;
  if (!el) return;
  const { mode, l, part } = el.dataset;
  const v = (view = { el, mode, l, part, sub: 'all', text: '', pg: 0, round: 0 });
  try {
    if (labPages.includes(mode)) {
      const { startLab } = await import('./hsk-lab.js');
      if (v !== view) return;
      leaveLab = startLab({ el, mode, l, part, getFile, wordFile, scene, corpus, talk, recordDay });
    } else if (mode === 'listen' || mode === 'sentence') {
      v.scenes = await corpus(l);
      if (v !== view) return;
      if (mode === 'sentence') {
        v.number = pageNumber(part, v.scenes.length);
        showListening();
      } else {
        v.pg = pageNumber(part, Math.ceil(v.scenes.length / 15));
        showLibrary();
      }
    } else if (mode === 'grammar' || mode === 'pattern') {
      v.patterns = (await getFile('grammar')).filter((item) => item.level === l);
      if (v !== view) return;
      if (mode === 'pattern') {
        v.number = pageNumber(part, 16);
        showGrammar();
      } else showLibrary();
    } else {
      v.words = await wordFile(l);
      if (v !== view) return;
      if (studyModes.includes(mode)) beginRound();
      else if (mode === 'review') showReview();
      else {
        v.pg = pageNumber(part, v.words.length / groupSize);
        showLibrary();
      }
    }
  } catch (error) {
    if (v === view) render(errorBox());
  }
}

function finder(placeholder, filter) {
  return `<div class="hz-tools"><label>${icon('search')}<input type="search" placeholder="${placeholder}" aria-label="${placeholder}" data-h-search></label>${filter || ''}</div><div id="hz-list"></div>`;
}
const filterBy = (options) =>
  `<select aria-label="Bộ lọc" data-h-filter>${options.map(([key, name]) => `<option value="${key}">${name}</option>`).join('')}</select>`;
function showLibrary() {
  const { mode, scenes, words, l, patterns } = view;
  if (mode === 'listen') {
    const keys = [...new Set(scenes.map((r) => r[3]))];
    render(
      finder(
        'Tìm chủ đề, chữ Hán hoặc pinyin',
        filterBy([
          ['all', 'Mọi chủ đề'],
          ['todo', 'Chưa hoàn thành'],
          ['done', 'Đã hoàn thành'],
          ...keys.map((k) => [k, topics[k]]),
        ]),
      ),
    );
    view.source = scenes.map(([zh, py, tr, k], i) => ({
      i,
      zh,
      py,
      tr,
      k,
      search: foldSearch([zh, py, tr, topics[k]].join(' ')),
    }));
  } else if (mode === 'grammar') {
    render(finder('Tìm cấu trúc, tên bài, chữ Hán hoặc pinyin'));
    view.source = patterns.map((p, i) => ({
      i,
      ...p,
      search: foldSearch([p.title, p.note, p.pattern, ...p.lines.flat(2)].join(' ')),
    }));
  } else {
    render(
      `<div class="hz-actions hz-start">${jump(root('study', l, 'new'), 'Học từ mới', 'play', true)}${jump(root('review', l), 'Ôn tập và từ đã lưu', 'repeat')}</div>` +
        finder(
          'Chữ Hán, pinyin hoặc nghĩa tiếng Việt',
          filterBy([
            ['all', levelName(l)],
            ['allLevels', 'Tất cả cấp'],
            ['new', 'Chưa học'],
            ['pin', 'Đã lưu'],
            ['due', 'Đến hạn'],
            ['known', 'Đã nhớ'],
          ]),
        ),
    );
    view.source = indexWords(words, l);
  }
  drawList();
}
function indexWords(rows, l) {
  return rows.map(([id, zh, py, tr, pos], i) => ({
    id,
    zh,
    py,
    tr,
    pos,
    i,
    l,
    search: foldSearch([zh, py, tr].join(' ')),
  }));
}
function star(id) {
  const on = !!store().pins?.[id];
  return `<button type="button" class="hz-star" data-h-pin="${id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ lưu' : 'Lưu từ'}">${icon('bookmark')}</button>`;
}
function wordRow(w) {
  return `<div class="hz-word">${talk(w.zh)}<a href="${root('study', w.l, 'w' + w.i)}"><span lang="zh-Hans">${esc(w.zh)}</span><span>${esc(w.py)}</span><span>${esc(w.tr)}</span><small>${levelName(w.l)}${known(w.id) ? ' · Đã nhớ' : ''}</small></a>${star(w.id)}</div>`;
}
const listenId = (l, i) => book(l) * 10000 + i + 1;
const grammarId = (l, n) => levelIndex(l) * 16 + n;
const pad = (n) => String(n).padStart(2, '0');
const isHeard = (l, i) => !!store().heard?.[listenId(l, i)];
function drawList() {
  const { l, sub, text, mode, source } = view,
    d = store(),
    query = foldSearch(text);
  const matches = (w) => {
    if (query && !w.search.includes(query)) return false;
    switch (sub) {
      case 'all':
      case 'allLevels':
        return true;
      case 'due':
        return due(d.cards?.[w.id]);
      case 'pin':
        return d.pins?.[w.id];
      case 'new':
        return !d.cards?.[w.id];
      case 'known':
        return known(w.id);
      case 'done':
        return isHeard(l, w.i);
      case 'todo':
        return !isHeard(l, w.i);
      default:
        return w.k === sub;
    }
  };
  const list = source.filter(matches);
  if (query)
    list.sort(
      (a, b) => Number(foldSearch(b.zh || '') === query) - Number(foldSearch(a.zh || '') === query),
    );
  const step = mode === 'listen' ? 15 : groupSize,
    count = Math.ceil(list.length / step),
    page = (view.pg = pageNumber(view.pg, count));
  const rows = list.slice(page * step, (page + 1) * step);
  const grouped = !text && sub === 'all' && mode === 'vocab';
  const pager =
    count > 1
      ? `<div class="hz-pager"><button class="btn" data-h-page="${page - 1}" ${page === 0 ? 'disabled' : ''}>Trước</button>
 <label>${grouped ? 'Nhóm' : 'Trang'} <select aria-label="Chọn trang" data-h-jump>${Array.from({ length: count }, (_, i) => `<option value="${i}" ${page === i ? 'selected' : ''}>${i + 1}</option>`).join('')}</select> / ${count}</label>
 <button class="btn" data-h-page="${page + 1}" ${page === count - 1 ? 'disabled' : ''}>Sau</button></div>`
      : '';
  const caption = mode === 'grammar' ? 'cấu trúc' : mode === 'listen' ? 'câu nghe' : 'mục từ';
  const header = `<div class="hz-heading"><strong>${nfmt(list.length)} ${caption}</strong>${pager}</div>`;
  let content = '';
  if (mode === 'vocab' || mode === 'review')
    content =
      (grouped
        ? `<div class="hz-actions hz-start">${jump(root('study', l, page), 'Học nhóm ' + (page + 1), 'cards') + jump(root('quiz', l, page), 'Chọn nghĩa', 'list') + jump(root('ear', l, page), 'Nghe chọn', 'headphone')}</div>`
        : '') + rows.map(wordRow).join('');
  if (mode === 'listen')
    content = rows
      .map(
        ({ i, k }) =>
          `<a class="hz-soundrow" href="${root('sentence', l, i)}"><i>${icon(isHeard(l, i) ? 'check' : 'play')}</i><span><strong>${topics[k]}</strong><small>Câu ${i + 1} · ${isHeard(l, i) ? 'Đã hoàn thành' : 'Nghe và viết lại'}</small></span><b class="hz-wave">${wave()}</b></a>`,
      )
      .join('');
  if (mode === 'grammar')
    content = `<div class="hz-grammar-grid">${rows
      .map(({ i, title, pattern, lines }) => {
        const n = 2 * i,
          done = [n, n + 1].filter((j) => d.grammar?.[grammarId(l, j)]).length;
        return `<a class="panel" href="${root('pattern', l, n + Number(done === 1 && !!d.grammar[grammarId(l, n)]))}"><small>Bài ${pad(i + 1)} · ${done}/2 câu</small><h2>${esc(title)}</h2><span>${esc(pattern)}</span><p lang="zh-Hans">${esc(lines[0][0].join(''))}</p></a>`;
      })
      .join('')}</div>`;
  q('#hz-list').innerHTML =
    header + (list.length ? content : empty('Không có kết quả. Thử đổi bộ lọc hoặc từ khóa.'));
}
const wave = () =>
  [12, 19, 28, 15, 34, 20, 12, 26, 38, 29, 19, 10, 21, 30, 14, 8]
    .map((h) => `<i style="height:${h}px"></i>`)
    .join('');
function showReview() {
  const { words, l } = view,
    t = totals(l),
    d = store();
  const saved = words.filter((w) => d.cards?.[w[0]] || d.pins?.[w[0]] || d.sentences?.[w[0]]);
  const next = saved
    .map((r) => d.cards?.[r[0]]?.[1])
    .filter((t) => t > Date.now() / 1000)
    .sort((a, b) => a - b)[0];
  render(
    `<section class="panel hz-summary">${levelData(l, t)}
 <p>${t.due ? t.due + ' từ cần ôn hôm nay.' : next ? 'Lịch ôn kế tiếp · ' + new Date(next * 1000).toLocaleString('vi-VN') : 'Học một nhóm từ để tạo lịch ôn đầu tiên.'}</p>
 <div class="hz-actions">${t.due ? jump(root('study', l, 'due'), 'Ôn ' + t.due + ' từ', 'repeat', true) : jump(root('study', l, 'new'), 'Học tiếp', 'play', true)}
 ${t.pins ? jump(root('study', l, 'pin'), 'Học ' + t.pins + ' từ đã lưu', 'bookmark') : ''}
 ${jump(root('vocab', l), 'Kho từ', 'cards')}</div>
 <p class="helper">Chọn “Chưa nhớ” để ôn sau 10 phút. Khi bạn nhớ đúng, lịch ôn tăng từ 1 ngày lên 3, 7, 14, 30 và 60 ngày.</p></section>
 <div class="hz-heading"><h2>Từ đã học và đã lưu</h2></div>` +
      finder(
        'Tìm trong sổ từ',
        filterBy([
          ['all', 'Tất cả'],
          ['pin', 'Đã lưu'],
          ['due', 'Đến hạn'],
          ['known', 'Đã nhớ'],
        ]),
      ),
  );
  view.source = indexWords(words, l).filter(
    (w) => d.cards?.[w.id] || d.pins?.[w.id] || d.sentences?.[w.id],
  );
  drawList();
}
function beginRound() {
  const v = view,
    { l, words, part } = v,
    d = store();
  const index = pageNumber(part, words.length / groupSize),
    cursor = d.cursor?.[l] || 0;
  v.start = index * groupSize;
  if (part === 'due')
    v.deck = words
      .filter(([id]) => due(d.cards?.[id]))
      .sort((a, b) => d.cards[a[0]][1] - d.cards[b[0]][1]);
  else if (part === 'pin') v.deck = words.filter(([id]) => d.pins?.[id]);
  else if (part === 'new') {
    const ordered = words.slice(cursor).concat(words.slice(0, cursor));
    const fresh = ordered.filter(([id]) => !d.cards?.[id]);
    v.deck = (fresh.length ? fresh : ordered).slice(
      0,
      Math.max(1, goal() - today() > 0 ? goal() - today() : goal()),
    );
  } else if (/^w\d+$/.test(part)) {
    v.start = pageNumber(part.slice(1), words.length);
    v.deck = words.slice(v.start, v.start + 1);
  } else v.deck = words.slice(v.start, v.start + groupSize);
  v.returnPage = Math.floor(
    (words.indexOf(v.deck[0]) >= 0 ? words.indexOf(v.deck[0]) : v.start) / groupSize,
  );
  v.pos = 0;
  v.score = 0;
  v.wrong = [];
  if (!v.deck.length) {
    render(empty('Chưa có từ trong nhóm này.') + jump(root('vocab', l), 'Xem kho từ', 'cards'));
    return;
  }
  showWord();
}
const sample = (line, code) =>
  `<div class="hz-sample"><div class="hz-heading"><b>Câu ví dụ</b>${talk(line[0], 'Nghe câu', typeof code === 'number' ? sceneCode(code).id : '')}</div><p lang="zh-Hans">${esc(line[0])}</p><p>${esc(line[1])}</p><p><small>${line[4] ? 'Tiếng Việt' : 'Tiếng Anh'}</small> ${esc(line[2])}</p></div>`;
function showWord() {
  stopVoice();
  const v = view,
    { deck, pos, mode, l, part, returnPage } = v;
  const exit = root('vocab', l, returnPage);
  if (pos >= deck.length) {
    const missed = new Set(v.wrong.map((w) => w[0]));
    const retryRows = missed.size
      ? indexWords(v.words, l)
          .filter((w) => missed.has(w.id))
          .map(wordRow)
          .join('')
      : '';
    render(
      `<div class="hz-finish panel"><i>${icon('check')}</i><h1>Hoàn tất lượt học</h1><p>${mode === 'study' ? 'Đã nhớ' : 'Trả lời đúng'} ${v.score}/${deck.length} từ. ${v.wrong.length ? 'Ôn lại các từ bên dưới để củng cố.' : 'Bạn có thể chuyển sang nghe chép.'}</p>
  <div class="hz-actions">${v.wrong.length ? button('mistakes', 'Ôn lại ' + v.wrong.length + ' từ', 'repeat', 'primary') : jump(root('listen', l), 'Nghe chép', 'headphone', true)}
  ${jump(exit, 'Kho từ', 'cards')}${part.startsWith('w') && v.start + 1 < v.words.length ? jump(root('study', l, 'w' + (v.start + 1)), 'Từ tiếp theo') : jump(root('home', l), 'Góc học', 'home')}</div></div>` +
        retryRows,
    );
    return;
  }
  const item = deck[pos],
    [id, zh, py, tr, type, code] = item;
  v.shown = false;
  v.locked = false;
  v.item = item;
  const options = mode === 'quiz' || mode === 'ear' ? choices(item, v.words) : [];
  v.options = options;
  const stage = store().cards?.[id]?.[0];
  const direct = part.startsWith('w');
  render(`<div class="hz-study"><div class="hz-heading"><a class="textlink" href="${exit}">${levelName(l)} · Kho từ</a>
 <span>${pos + 1} / ${deck.length}</span></div>${meter(pos + 1, deck.length)}
 <nav class="hz-choose" aria-label="Cách học">${[
   ['study', 'Thẻ nhớ'],
   ['quiz', 'Chọn nghĩa'],
   ['ear', 'Nghe chọn'],
   ['pinyin', 'Gõ pinyin'],
 ]
   .map(
     ([k, name]) =>
       `<a href="${root(k, l, part)}" ${k === mode ? 'aria-current="page"' : ''}>${name}</a>`,
   )
   .join('')}</nav>
 <section class="hz-card panel" data-tutor-word="${esc(zh)}" data-tutor-reading="${esc(py)}" data-tutor-gloss="${esc(tr)}"><div class="hz-heading"><span>${stage === undefined ? 'Từ mới' : stage ? 'Đã nhớ · Mốc ' + stage : 'Cần ôn lại'}</span>${star(id)}</div>
 <div class="hz-face">
 ${mode === 'ear' ? `<p>Nghe và chọn nghĩa đúng</p><div class="hz-wave">${wave()}</div>` : `<strong lang="zh-Hans">${esc(zh)}</strong>`}
 ${mode !== 'pinyin' ? talk(zh, mode === 'ear' ? 'Nghe từ' : 'Phát âm') : ''}
 ${mode === 'ear' ? `<details><summary>Gợi ý pinyin</summary><span>${esc(py)}</span></details>` : ''}
 ${mode === 'study' ? button('flip', 'Lật thẻ', 'cards', 'primary') : ''}</div>
 ${options.length ? `<div class="hz-answers">${options.map((str, n) => `<button type="button" data-h-choice="${n}"><b>${n + 1}</b>${esc(str)}</button>`).join('')}</div>` : ''}
 ${mode === 'pinyin' ? `<form data-h-form="pinyin" class="hz-sentence"><label for="hz-py">Nhập pinyin có dấu hoặc không dấu</label><div><input id="hz-py" autocomplete="off" maxlength="100" required><button type="submit" class="btn primary">Kiểm tra</button></div></form>` : ''}
 <div class="hz-feedback" role="status"></div>
 <div class="hz-reveal" hidden><div class="hz-answer">
 <div><b lang="zh-Hans">${esc(zh)}</b><span>${esc(py)}</span>${talk(zh, 'Nghe chậm', '', true)}</div>
 <h2>${esc(tr)}</h2><small>${esc(type)}</small></div>
 <div class="hz-result-actions"></div><div class="hz-actions lab-word"><span>Tập viết</span>${[...new Set(zh)].map((c) => jump(root('write', l, c.codePointAt(0) + '-' + v.words.indexOf(item)), c, 'edit')).join('')}</div><div class="hz-example">${waiting()}</div>
 <details class="hz-compose" ${store().sentences?.[id] ? 'open' : ''}><summary>Đặt câu với ${esc(zh)}</summary>
 <textarea rows="2" id="hz-write" lang="zh-Hans" placeholder="Viết câu của bạn…" aria-label="Đặt câu" maxlength="240">${esc(store().sentences?.[id] || '')}</textarea>
 <div class="hz-actions">${button('save', 'Lưu câu', 'check')}<button type="button" class="btn" data-read="hz-write" data-voice="zh-CN">${icon('volume')} Nghe câu vừa viết</button></div><p role="status" class="hz-write-feedback"></p></details></div></section>
 ${direct ? `<div class="hz-actions">${v.start ? jump(root(mode, l, 'w' + (v.start - 1)), 'Từ trước') : ''}${v.start + 1 < v.words.length ? jump(root(mode, l, 'w' + (v.start + 1)), 'Từ tiếp theo') : ''}</div>` : ''}
 <small class="hz-shortcut">${mode === 'study' ? 'Phím cách để lật · 1 chưa nhớ · 2 đã nhớ' : options.length ? 'Chọn bằng phím 1–4 · Enter để tiếp tục' : 'Nhấn Enter để kiểm tra'}</small></div>`);
  if (direct && mode === 'study') reveal();
  if (mode === 'pinyin') q('#hz-py').focus({ preventScroll: true });
}
function reveal() {
  const v = view;
  if (v.shown) return;
  v.shown = true;
  q('.hz-reveal').hidden = false;
  q('.hz-face').hidden = true;
  const code = v.item[5];
  const out = q('.hz-example');
  scene(code)
    .then((s) => {
      if (out.isConnected) out.innerHTML = sample(s, code);
    })
    .catch(() => {
      if (out.isConnected) out.innerHTML = button('example', 'Tải lại câu mẫu', 'repeat');
    });
  const bar = q('.hz-result-actions');
  bar.innerHTML =
    v.mode === 'study'
      ? button('forget', 'Chưa nhớ', 'repeat') + button('know', 'Đã nhớ', 'check', 'primary')
      : button('next', v.pos + 1 < v.deck.length ? 'Tiếp tục' : 'Xem kết quả', 'check', 'primary');
}
function score(correct) {
  const v = view;
  if (v.locked) return;
  v.locked = true;
  const d = store(),
    id = v.item[0],
    wasNew = !d.cards?.[id],
    newCard = rate(d.cards?.[id], correct);
  if (correct) v.score++;
  else v.wrong.push(v.item);
  const cursor = { ...d.cursor };
  if (v.part === 'new') cursor[v.l] = (v.words.indexOf(v.item) + 1) % v.words.length;
  const daily = { date: dayKey(), count: today() + Number(wasNew) };
  if (update({ cards: { ...d.cards, [id]: newCard }, cursor, daily }))
    recordDay('hsk:words:' + v.l);
}
function checkChoice(index) {
  const v = view;
  if (v.shown || v.locked || !v.options[index]) return;
  const ok = v.options[index] === v.item[3];
  score(ok);
  v.el.querySelectorAll('[data-h-choice]').forEach((b, i) => {
    b.disabled = true;
    if (v.item[3] === v.options[i]) b.classList.add('hz-ok');
    else if (i === index) b.classList.add('hz-bad');
  });
  q('.hz-feedback').textContent = ok ? 'Đúng rồi!' : 'Chưa đúng. Hãy đọc lại nghĩa và câu ví dụ.';
  reveal();
}
const picker = (l, mode, n, max) =>
  `<div class="hz-actions">${n > 0 ? jump(root(mode, l, n - 1), 'Câu trước') : ''}${n + 1 < max ? jump(root(mode, l, n + 1), 'Câu tiếp theo', '', true) : jump(root(mode === 'pattern' ? 'grammar' : 'listen', l), 'Về danh sách', 'list', true)}</div>`;
function showListening() {
  const { l, number: n, scenes } = view;
  const [zh, py, tr, topic, vi] = scenes[n],
    code = listenId(l, n),
    audio = sceneCode(code).id;
  view.line = zh;
  view.checked = false;
  render(
    title(
      topics[topic],
      levelName(l) + ' · Câu ' + (n + 1) + ' / ' + nfmt(scenes.length),
      root('listen', l, Math.floor(n / 15)),
      'Danh sách câu nghe',
    ) +
      `<section class="panel hz-sheet">
 <div class="hz-player"><div class="hz-wave">${wave()}${wave()}</div><div class="hz-actions">${talk(zh, 'Nghe câu', audio)}${talk(zh, 'Nghe chậm', audio, true)}</div></div>
 <form data-h-form="listen" class="hz-sentence"><label for="hz-listen">Viết lại câu bằng chữ Hán</label><textarea maxlength="350" rows="3" id="hz-listen" autocomplete="off" lang="zh-Hans" placeholder="Bỏ qua dấu câu và khoảng trắng"></textarea>
 <div class="hz-actions"><button type="submit" class="btn primary">Kiểm tra</button>${button('hint', 'Gợi ý pinyin')}${button('show', 'Xem đáp án')}</div></form>
 <p class="hz-hint" hidden>${esc(py)}</p><div role="status" class="hz-feedback">${isHeard(l, n) ? 'Đã hoàn thành câu này.' : ''}</div>
 <div class="hz-sample" hidden><p lang="zh-Hans">${esc(zh)}</p><p>${esc(py)}</p><p><small>${vi ? 'Tiếng Việt' : 'Tiếng Anh'}</small> ${esc(tr)}</p>${button('again', 'Làm lại', 'repeat')}</div>
 <details class="hz-compose"><summary>Thu âm và nghe lại</summary>${recordBlock('hsk-listen-' + code)}</details>
 </section>${picker(l, 'sentence', n, scenes.length)}`,
  );
  mountRecorder();
}
function listenCheck(see = false) {
  const v = view,
    input = q('#hz-listen'),
    result = q('.hz-feedback');
  if (v.checked) return;
  const typed = normalize(input.value),
    expected = normalize(v.line);
  if (!see && !typed) {
    result.textContent = 'Hãy nhập câu vừa nghe.';
    input.focus();
    return;
  }
  if (!see && !matchReading(input.value, v.line)) {
    const x = Array.from(expected),
      y = Array.from(typed),
      at = x.findIndex((c, i) => c !== y[i]);
    result.textContent =
      at < 0
        ? 'Câu trả lời có chữ thừa ở cuối. Hãy nghe lại.'
        : 'Chưa khớp từ chữ thứ ' +
          (at + 1) +
          '. Bạn đã viết đúng ' +
          at +
          '/' +
          x.length +
          ' chữ đầu.';
    return;
  }
  v.checked = true;
  input.readOnly = true;
  q('[data-h-form="listen"] .hz-actions').hidden = true;
  q('.hz-hint').hidden = true;
  q('.hz-sample').hidden = false;
  if (!see) {
    mark('heard', listenId(v.l, v.number));
    recordDay('hsk:listen:' + v.l);
    result.textContent = 'Chính xác! Đã ghi nhận câu nghe.';
  } else result.textContent = 'Đang xem đáp án. Làm lại để ghi nhận kết quả.';
}
function showGrammar() {
  const v = view,
    { l, number: n } = v,
    idx = Math.floor(n / 2),
    p = v.patterns[idx],
    line = p.lines[n % 2];
  const [chunks, py, tr] = line,
    zh = chunks.join('') + (/[。！？]$/.test(chunks.at(-1)) ? '' : '。');
  let pool = shuffled(chunks);
  if (pool.join('') === chunks.join('')) pool = pool.slice(1).concat(pool[0]);
  Object.assign(v, { pool, picks: [], line: chunks.join(''), checked: false });
  render(
    title(
      esc(p.title),
      levelName(l) + ' · Bài ' + pad(idx + 1) + ' · Câu ' + ((n % 2) + 1) + '/2',
      root('grammar', l),
      'Ngữ pháp',
    ) +
      `<section class="panel hz-sheet"><div class="hz-rule"><strong>${esc(p.pattern)}</strong><p>${esc(p.note)}</p></div>
 <h2>Ghép câu theo nghĩa</h2><p>${esc(tr)}</p>
 <div id="hz-order"></div><div class="hz-feedback" role="status"></div>
 <div class="hz-sample" hidden><p lang="zh-Hans">${esc(zh)}</p><p>${esc(py)}</p><div class="hz-actions">${talk(zh, 'Nghe câu') + button('again', 'Làm lại', 'repeat')}</div></div>
 </section>${picker(l, 'pattern', n, 16)}`,
  );
  drawOrder();
}
function drawOrder() {
  const { pool, picks } = view;
  const chip = (i, chosen) =>
    `<button type="button" lang="zh-Hans" data-h-tile="${i}" ${chosen ? 'aria-label="Bỏ ' + esc(pool[i]) + '"' : picks.includes(i) ? 'disabled' : ''}>${esc(pool[i])}</button>`;
  q('#hz-order').innerHTML =
    `<div class="hz-tiles hz-slots">${picks.map((i) => chip(i, true)).join('') || '<span>Chạm vào từng cụm từ để ghép câu</span>'}</div>
 <div class="hz-tiles">${pool.map((_, i) => chip(i, false)).join('')}</div>
 <div class="hz-actions">${button('order', 'Kiểm tra', 'check', 'primary') + button('undo', 'Xếp lại', 'repeat') + button('show', 'Xem đáp án')}</div>`;
}
function orderCheck(see = false) {
  const v = view;
  if (!see && v.picks.map((i) => v.pool[i]).join('') !== v.line) {
    q('.hz-feedback').textContent =
      v.picks.length < v.pool.length
        ? 'Hãy dùng hết các cụm từ.'
        : 'Chưa khớp câu mẫu. Chạm vào cụm từ cần đổi để đưa về hàng dưới.';
    return;
  }
  if (!see) {
    mark('grammar', grammarId(v.l, v.number));
    recordDay('hsk:grammar:' + v.l);
  }
  v.checked = true;
  q('#hz-order').hidden = true;
  q('.hz-sample').hidden = false;
  q('.hz-feedback').textContent = see
    ? 'Đang xem câu mẫu. Làm lại để tự kiểm tra.'
    : 'Đúng thứ tự! Bạn có thể nghe lại câu vừa ghép.';
}
function command(cmd) {
  const v = view;
  if (cmd === 'retry') {
    mountHsk();
    return;
  }
  if (cmd === 'again') {
    stopVoice();
    v.mode === 'sentence' ? showListening() : showGrammar();
    return;
  }
  if (cmd === 'show') {
    v.mode === 'sentence' ? listenCheck(true) : orderCheck(true);
    return;
  }
  if (cmd === 'hint') {
    q('.hz-hint').hidden = !q('.hz-hint').hidden;
    return;
  }
  if (cmd === 'undo') {
    v.picks = [];
    drawOrder();
    q('.hz-feedback').textContent = '';
    return;
  }
  if (cmd === 'order') {
    orderCheck();
    return;
  }
  if (cmd === 'mistakes') {
    v.deck = v.wrong;
    v.wrong = [];
    v.pos = v.score = 0;
    showWord();
    return;
  }
  if (!v.item) return;
  if (cmd === 'flip') reveal();
  if (cmd === 'example') {
    v.shown = false;
    reveal();
  }
  if (cmd === 'save') {
    const text = q('#hz-write').value.trim(),
      [id, zh] = v.item;
    const out = q('.hz-write-feedback');
    if (text && (!text.includes(zh) || normalize(text) === zh)) {
      out.textContent = 'Hãy viết một câu dài hơn có chứa “' + zh + '”.';
      return;
    }
    const sentences = { ...store().sentences };
    if (text) sentences[id] = text;
    else delete sentences[id];
    if (new TextEncoder().encode(JSON.stringify(sentences)).length > 800000) {
      out.textContent = 'Sổ câu đã đầy. Hãy rút ngắn một số câu đã lưu.';
      return;
    }
    if (update({ sentences })) out.textContent = text ? 'Đã lưu câu của bạn.' : 'Đã xóa câu.';
  }
  if (['know', 'forget', 'next'].includes(cmd) && v.shown) {
    if (cmd !== 'next') score(cmd === 'know');
    v.pos++;
    v.item = null;
    showWord();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}
export function setupHsk(log) {
  recordDay = log;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#hz-root button');
    if (!b || b.disabled || !view) return;
    const v = view;
    if (b.dataset.hPin) {
      const id = b.dataset.hPin;
      if (toggleHskPin(id)) {
        const pins = store().pins;
        if (v.mode === 'review') {
          v.text = '';
          v.sub = 'all';
          v.pg = 0;
          showReview();
          return;
        }
        if (v.sub === 'pin') {
          drawList();
          return;
        }
        b.setAttribute('aria-pressed', String(!!pins[id]));
        b.setAttribute('aria-label', pins[id] ? 'Bỏ lưu' : 'Lưu từ');
      }
    } else if (b.dataset.hChoice !== undefined) checkChoice(+b.dataset.hChoice);
    else if (b.dataset.hTile !== undefined) {
      const i = +b.dataset.hTile;
      if (v.picks.includes(i)) v.picks.splice(v.picks.indexOf(i), 1);
      else v.picks.push(i);
      drawOrder();
      q('.hz-feedback').textContent = '';
    } else if (b.dataset.h) command(b.dataset.h);
    else if (b.dataset.hPage !== undefined) {
      v.pg = +b.dataset.hPage;
      drawList();
    }
  });
  document.addEventListener('input', (e) => {
    if (!view) return;
    if (e.target.matches('#hz-write')) {
      const previous = store().sentences?.[view.item[0]] || '';
      q('.hz-write-feedback').textContent =
        e.target.value.trim() === previous
          ? ''
          : 'Nhấn “Lưu câu” trước khi chuyển từ để giữ phần vừa viết.';
      return;
    }
    if (!e.target.matches('[data-h-search]')) return;
    view.text = e.target.value.trim();
    view.pg = 0;
    drawList();
  });
  document.addEventListener('change', async (e) => {
    const el = e.target,
      v = view;
    if (el.matches('[data-h-goal]')) {
      if (update({ goal: +el.value })) {
        const host = el.closest('.hz'),
          l = host.querySelector('.hz-levels [aria-current]').hash.split('/').at(-1);
        host.outerHTML = hskHome(l);
      }
    } else if (el.matches('[data-h-jump]') && v) {
      v.pg = +el.value;
      drawList();
    } else if (el.matches('[data-h-filter]') && v) {
      v.sub = el.value;
      v.pg = 0;
      if (v.mode === 'vocab') {
        if (v.sub === 'allLevels') {
          q('#hz-list').innerHTML = waiting();
          try {
            const all = await Promise.all(levels.map(wordFile));
            if (v !== view || v.sub !== 'allLevels') return;
            v.source = all.flatMap((rows, i) => indexWords(rows, levels[i]));
          } catch {
            if (v === view) q('#hz-list').innerHTML = errorBox();
            return;
          }
        } else v.source = indexWords(v.words, v.l);
      }
      drawList();
    }
  });
  document.addEventListener('submit', (e) => {
    const form = e.target.dataset.hForm;
    if (!form || !view) return;
    e.preventDefault();
    if (form === 'listen') {
      listenCheck();
      return;
    }
    const v = view,
      py = q('#hz-py').value.trim();
    if (v.locked) {
      if (v.shown) command('next');
      return;
    }
    if (!py) return;
    const clean = (s) => foldSearch(s.toLowerCase().replace(/u:|ü|ǖ|ǘ|ǚ|ǜ/g, 'v'));
    const marked = /[\u0300\u0301\u0304\u030c]/.test(py.normalize('NFD'));
    const ok = marked ? normalize(py) === normalize(v.item[2]) : clean(py) === clean(v.item[2]);
    score(ok);
    q('#hz-py').readOnly = true;
    e.target.querySelector('button').hidden = true;
    q('.hz-shortcut').textContent = 'Nhấn Enter để tiếp tục';
    q('.hz-feedback').textContent = ok ? 'Chính xác!' : 'Cách đọc đúng là ' + v.item[2] + '.';
    reveal();
  });
  document.addEventListener('keydown', (e) => {
    const v = view;
    if (
      !v?.item ||
      e.defaultPrevented ||
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest('input,textarea,select,button,summary,a,[contenteditable]')
    )
      return;
    if (v.mode === 'study') {
      if (e.code === 'Space' && !v.shown) {
        e.preventDefault();
        reveal();
      } else if (v.shown && ['1', '2'].includes(e.key)) command(e.key === '2' ? 'know' : 'forget');
    } else if (v.shown && e.key === 'Enter') command('next');
    else if (!v.shown && /^[1-4]$/.test(e.key) && v.options.length) checkChoice(+e.key - 1);
  });
}
