import { chapters, sections } from './chapters.mjs';
import { lineFor, lessons, position } from './course.mjs';
import { square, side, names, check, legal } from '../../chess-engine.mjs';
import { moveNote } from './analysis.mjs';
import { chessIcon } from './pieces.mjs';
import { animateMove } from './board.js';

import { esc, icon } from '../../ui.js';

const number = (n) => String(n).padStart(2, '0');
const chapterLink = (c) => '#chess/book/' + c.id;
const known = (id) => chapters.some((c) => c.id === id);
const lessonFor = (id) => lessons.find((l) => l.id === id);
export function readingState(value) {
  const clean = (ids) => (Array.isArray(ids) ? [...new Set(ids.filter(known))] : []);
  return {
    read: clean(value?.read),
    marked: clean(value?.marked),
    large: value?.large === true,
    last: known(value?.last) ? value.last : '',
    step: Number.isSafeInteger(value?.step) && value.step >= 0 ? value.step : 0,
  };
}
function read(key) {
  try {
    return readingState(JSON.parse(localStorage.getItem(key)));
  } catch {
    return readingState();
  }
}
// Algebraic notation for the chapter diagrams, including captures and promotion.
export function notation({ before, after, move }) {
  const { from, to, promo } = move,
    piece = before.board[from].toUpperCase(),
    start = square(from);
  const suffix = check(after) ? (legal(after).length ? '+' : '#') : '';
  if (piece === 'K' && Math.abs(to - from) === 2) return (to > from ? 'O-O' : 'O-O-O') + suffix;
  const capture = before.board[to] !== '.' || (piece === 'P' && to === before.ep);
  const others = legal(before).filter(
    (m) => m.to === to && m.from !== from && before.board[m.from] === before.board[from],
  );
  let lead = piece === 'P' ? (capture ? start[0] : '') : piece;
  if (piece !== 'P' && others.length) {
    const shared = (i) => others.some((m) => square(m.from)[i] === start[i]);
    lead += !shared(0) ? start[0] : !shared(1) ? start[1] : start;
  }
  return (
    lead + (capture ? 'x' : '') + square(to) + (promo ? '=' + promo.toUpperCase() : '') + suffix
  );
}
export function pages(c) {
  const l = lessonFor(c.id),
    initial = position(l),
    line = lineFor(l);
  return c.notes.map((note, i) => {
    const row = line[i - 1],
      target = l.targets?.[i];
    return {
      state: row?.after ?? initial,
      move: row?.move,
      label: target ?? (row ? notation(row) : 'Đầu'),
      heading: target
        ? 'Tọa độ ' + target
        : row
          ? moveNote(row)
          : initial.turn === 1
            ? 'Trắng đi trước'
            : 'Đen đi trước',
      note,
      focus: target ? [target] : row ? [square(row.move.from), square(row.move.to)] : c.focus,
    };
  });
}
function diagram(frame) {
  const description = frame.state.board
    .flatMap((p, i) =>
      p === '.' ? [] : [names[p.toLowerCase()] + (side(p) > 0 ? ' trắng ' : ' đen ') + square(i)],
    )
    .join(', ');
  return `<div class="mini-board bk-board" role="img" aria-label="${esc(frame.heading + ' · ' + description)}">
 ${frame.state.board
   .map((p, i) => {
     const sq = square(i);
     return `<span data-cell="${i}" class="square ${((i >> 3) + i) % 2 ? 'blue-square' : 'pale-square'} ${frame.focus.includes(sq) ? 'bk-focus' : ''}">
 ${p === '.' ? '' : chessIcon(p.toUpperCase(), side(p) < 0)}${i % 8 ? '' : `<span class="rank">${sq[1]}</span>`}${i < 56 ? '' : `<span class="file">${sq[0]}</span>`}</span>`;
   })
   .join('')}</div>`;
}
function entry(c, state) {
  const n = chapters.indexOf(c) + 1;
  return `<a href="${chapterLink(c)}"><small>${number(n)}</small><span>${esc(c.title)}</span>${state.marked.includes(c.id) ? icon('bookmark') : ''}${state.read.includes(c.id) ? '<span aria-label="Đã đọc">✓</span>' : ''}</a>`;
}
export function bookHome(state) {
  const last = chapters.find((c) => c.id === state.last),
    bookmarks = chapters.filter((c) => state.marked.includes(c.id));
  return `<section class="bk-view">
 <nav class="bk-bar"><a href="#chess">${icon('chess')} Lớp cờ vua</a><span>${state.read.length} / ${chapters.length} chương đã đọc</span></nav>
 <header class="bk-cover"><div><small>SÁCH CỜ VUA &nbsp; · &nbsp; MEW</small><h1>Đọc thế cờ</h1>
 <p>Học cách nhìn bàn cờ qua ${chapters.length} chương, từ ô vuông đầu tiên đến những đòn thí Hậu. Dừng lại trước mỗi nước đi và thử đoán lời giải.</p>
 <a class="btn" href="${chapterLink(last || chapters[0])}">${last ? 'Đọc tiếp · Chương ' + number(chapters.indexOf(last) + 1) : 'Đọc chương đầu'}</a></div>
 <div class="bk-jacket" aria-hidden="true">${chessIcon('N')}</div></header>
 ${bookmarks.length ? `<section class="bk-saved"><h2>Chương đã đánh dấu</h2>${bookmarks.map((c) => entry(c, state)).join('')}</section>` : ''}
 <h2>Mục lục</h2>
 <div class="bk-index">${sections
   .map(
     (name, i) =>
       `<section><small>PHẦN ${i + 1}</small><h3>${name}</h3>${chapters
         .filter((c) => c.section === i)
         .map((c) => entry(c, state))
         .join('')}</section>`,
   )
   .join('')}</div>
 <details class="bk-legend"><summary>Đọc ký hiệu trong sách</summary>
 <p>K là Vua, Q là Hậu, R là Xe, B là Tượng và N là Mã. Tốt đi không ghi chữ cái chỉ quân. Dấu x chỉ bắt quân, + chỉ chiếu và # chỉ chiếu hết. O-O là nhập thành gần, O-O-O là nhập thành xa. Dấu = cho biết quân được phong.</p><p>Ví dụ Nf3 nghĩa là Mã tới f3. Qxh7+ nghĩa là Hậu bắt quân ở h7 kèm chiếu.</p></details>
 <p class="helper">Dấu trang và vị trí đọc lưu trên trình duyệt này, riêng cho từng hồ sơ. Bài thực hành có tiến độ riêng.</p></section>`;
}
export function reader(c, state, frames) {
  const n = chapters.indexOf(c),
    prev = chapters[n - 1],
    next = chapters[n + 1];
  return `<section class="bk-view" data-large="${state.large}">
 <nav class="bk-bar"><a href="#chess/book">${icon('book')} Mục lục</a>
 <button data-font aria-pressed="${state.large}">Aa · Chữ lớn</button><button data-mark aria-pressed="${state.marked.includes(c.id)}">${icon('bookmark')} Đánh dấu</button></nav>
 <div class="bk-spread"><article class="bk-text"><small>CHƯƠNG ${number(n + 1)} &nbsp; / &nbsp; ${sections[c.section].toUpperCase()}</small>
 <h1>${esc(c.title)}</h1><p class="bk-intro">${esc(c.lead)}</p>
 ${c.body.map((p) => `<p>${esc(p)}</p>`).join('')}
 <aside><b>Dễ nhầm</b><p>${esc(c.trap)}</p></aside></article>
 <section class="bk-figure" aria-label="Minh họa từng bước">
 <div class="bk-diagram"></div>
 <div class="bk-turns" role="group" aria-label="Chọn vị trí trên bàn cờ">${frames.map((f, i) => `<button data-position="${i}" aria-label="${esc(f.label + ' · ' + f.heading)}">${f.label}</button>`).join('')}</div>
 <div class="bk-bar"><button data-skip="-1">Trước</button><span data-page></span><button data-skip="1">Tiếp</button></div>
 <div class="bk-note" role="status"></div>
 </section></div>
 <section class="bk-check"><small>TỰ KIỂM TRA</small><h2>${esc(c.question)}</h2>
 <div>${c.choices.map((v, i) => `<button data-pick-book="${i}"><b>${'ABC'[i]}</b> ${esc(v)}</button>`).join('')}</div><p role="status" data-reason></p>
 <nav class="bk-practice"><a href="#chess/${c.id}">${icon('chess')} Thực hành thế này</a><a href="#chess/${c.related}">Bài liên quan · ${esc(lessonFor(c.related).title)}</a></nav></section>
 <nav class="bk-bar bk-end"><a href="${prev ? chapterLink(prev) : '#chess/book'}">${prev ? 'Chương trước' : 'Mục lục'}</a>
 <button data-complete-book aria-pressed="${state.read.includes(c.id)}">${state.read.includes(c.id) ? '✓ Đã đọc' : 'Đánh dấu đã đọc'}</button>
 <a href="${next ? chapterLink(next) : '#chess/book'}">${next ? 'Chương sau' : 'Mục lục'}</a></nav>
 <p data-book-save role="status"></p></section>`;
}
export function mountBook(root, id, scope) {
  const key = 'mew-book-v1-' + scope,
    state = read(key),
    c = chapters.find((x) => x.id === id);
  if (!c) {
    root.innerHTML = bookHome(state);
    return;
  }
  const frames = pages(c),
    q = (s) => root.querySelector(s);
  let index = c.id === state.last && state.step < frames.length ? state.step : 0;
  state.last = c.id;
  root.innerHTML = reader(c, state, frames);
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      q('[data-book-save]').textContent =
        'Trình duyệt không lưu được dấu trang. Bạn vẫn có thể đọc tiếp.';
    }
  }
  function show(step) {
    const previous = index;
    index = Math.max(0, Math.min(step, frames.length - 1));
    const f = frames[index];
    q('.bk-diagram').innerHTML = diagram(f);
    q('.bk-note').innerHTML = `<b>${esc(f.heading)}</b><p>${esc(f.note)}</p>`;
    q('[data-page]').textContent = `Bước ${index + 1} / ${frames.length}`;
    q('[data-skip="-1"]').disabled = index === 0;
    q('[data-skip="1"]').disabled = index === frames.length - 1;
    for (const b of root.querySelectorAll('[data-position]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.position) === index));
    if (previous + 1 === index) animateMove(root, f.move);
    state.step = index;
    save();
  }
  show(index);
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('position' in d) return show(Number(d.position));
    if ('skip' in d) return show(index + Number(d.skip));
    if ('pickBook' in d) {
      const correct = Number(d.pickBook) === c.correct;
      for (const option of root.querySelectorAll('[data-pick-book]'))
        option.removeAttribute('data-result');
      b.dataset.result = correct ? 'yes' : 'no';
      q('[data-reason]').textContent = correct
        ? 'Đúng rồi. ' + c.reason
        : 'Thử lại nhé. ' + c.reason;
      return;
    }
    if ('font' in d) {
      state.large = !state.large;
      q('.bk-view').dataset.large = String(state.large);
      b.setAttribute('aria-pressed', String(state.large));
    } else if ('mark' in d || 'completeBook' in d) {
      const field = 'mark' in d ? 'marked' : 'read',
        has = state[field].includes(id);
      state[field] = has ? state[field].filter((x) => x !== id) : [...state[field], id];
      b.setAttribute('aria-pressed', String(!has));
      if (field === 'read') b.textContent = has ? 'Đánh dấu đã đọc' : '✓ Đã đọc';
      q('[data-book-save]').textContent =
        field === 'marked'
          ? has
            ? 'Đã bỏ dấu trang.'
            : 'Đã lưu chương này trong mục lục.'
          : has
            ? 'Đã bỏ đánh dấu đã đọc.'
            : 'Đã ghi nhận chương đã đọc.';
    } else return;
    save();
  };
}
