import { courseTools } from './design.js';
import { icon, esc, toast } from './ui.js';
import { packs } from './packs.mjs';
import { freshRun, wrongItems, move } from './journey.mjs';
import { journey, storeAttempt, recentInfo, togglePin } from './journey.js';
import { stopVoice } from './media.js';
import { chessScape } from './scenes.js';

const role = { chess: 'Cờ vua', toeic: 'TOEIC', aptis: 'Aptis', jlpt: 'JLPT', hsk: 'HSK' };
const jump = {
  chess: 'chess',
  toeic: 'learn/en',
  aptis: 'learn/en',
  hsk: 'learn/zh',
  jlpt: 'learn/ja',
};
const groupTitle = (t) =>
  ({
    chess: 'Cờ vua',
    toeic: 'Tiếng Anh',
    aptis: 'Tiếng Anh',
    jlpt: 'Tiếng Nhật',
    hsk: 'Tiếng Trung',
  })[t];
const head = (title, body) =>
  `<div class="page-head"><div><h1>${esc(title)}</h1><p>${esc(body)}</p></div></div>`;
const pin = (id, d) =>
  `<button class="fast-pin quiet" data-pin-pack="${id}" aria-label="${d.pins.includes(id) ? 'Bỏ lưu' : 'Lưu'} bài ${packs[id].title}" aria-pressed="${d.pins.includes(id)}" title="Lưu bài">${icon('bookmark')}</button>`;
const tags = { toeic: 'EN', aptis: 'Aa', hsk: '中', jlpt: 'あ', chess: '♞' };
const stamp = (t) => `<span aria-hidden="true" class="subject-stamp ${t}">${tags[t]}</span>`;

function card(id, d) {
  const p = packs[id],
    run = d.runs[id],
    n = p.questions.length;
  const stat = !run
    ? n + (p.track === 'chess' ? ' thế cờ' : ' câu')
    : run.at === run.order.length
      ? 'Tốt nhất ' + run.best + '/' + n
      : 'Đang làm · ' + (run.at + 1) + '/' + run.order.length;
  return `<article class="pack-row"><a href="#sprint/${id}">${stamp(p.track)}<span><b>${p.title}</b><small>${p.label} · ${stat}</small></span></a>${pin(id, d)}</article>`;
}
export function historyList(count) {
  const d = journey(),
    items = d.recent.slice(0, count);
  if (!items.length)
    return `<div class="nothing"><p>Bài học sẽ xuất hiện ở đây sau khi bạn trả lời câu hỏi hoặc lưu bài.</p><a href="#quick" class="textlink">Chọn bài học nhanh</a></div>`;
  return items
    .map((row, i) => {
      const info = recentInfo(row, d);
      return `<a class="mew-record" href="#resume/${i}">${stamp(row.track)}<span><b>${esc(info.title)}</b><small>${esc(info.detail)}</small></span><time>${new Date(row.time).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}</time></a>`;
    })
    .join('');
}
function collection(page, filter) {
  const d = journey(),
    chess = page === 'chess',
    saved = page === 'saved';
  const subject = chess ? 'chess' : page === 'quick' && Object.hasOwn(role, filter) ? filter : '';
  const ids = saved
    ? d.pins
    : Object.keys(packs).filter((id) => !subject || packs[id].track === subject);
  const filters =
    page !== 'quick'
      ? ''
      : `<nav class="mentor-prompts pack-filter" aria-label="Lọc bài theo môn">${['', 'toeic', 'aptis', 'hsk', 'jlpt', 'chess'].map((t) => `<a href="#quick${t ? '/' + t : ''}" ${subject === t ? 'aria-current="page"' : ''}>${role[t] || 'Tất cả'}</a>`).join('')}</nav>`;
  if (page === 'activity')
    return (
      head(
        'Lịch sử học',
        'Mở lại một trong 16 bài gần nhất. Xem một môn khác không làm mất vị trí đã lưu.',
      ) + `<section class="panel all-activity">${historyList(16)}</section>`
    );
  const start = chess
    ? `<section class="royal-banner">${chessScape()}<div><span>MEW CHESS</span><h1>Cờ vua</h1><p>Nhận biết đường đi và tìm quân có thể bắt trên bàn cờ.</p></div></section>${courseTools('chess')}<div class="actions chess-actions"><a class="btn primary" href="#board">${icon('chess')} Vào bàn cờ</a><a class="btn" href="#board/italian">${icon('book')} Học khai cuộc</a><a class="btn" href="#mentor/chess">${icon('spark')} Gia sư Mew</a></div><h2 class="fast-heading">Bài tập nhập môn</h2>`
    : saved
      ? head('Bài đã lưu', 'Các bài học nhanh bạn đánh dấu để luyện lại.')
      : head('Học nhanh', 'Chọn một bài ngắn, xem lời giải sau mỗi câu và luyện lại phần còn sai.');
  return (
    start +
    filters +
    (ids.length
      ? `<div class="pack-list">${ids.map((id) => card(id, d)).join('')}</div>`
      : `<div class="nothing panel"><p>Chạm biểu tượng dấu trang cạnh một bài để lưu tại đây.</p><a href="#quick" class="btn primary">Chọn bài học</a></div>`)
  );
}
// The pieces are drawn here so the board looks identical without a chess font.
const shapes = {
  P: '<path d="M13 39v-3c0-5 7-6 7-13a8 8 0 1 1 8 0c0 7 7 8 7 13v3Z"/><path d="M13 34h22"/>',
  R: '<path d="M9 9h6v6h6V9h6v6h6V9h6v10l-6 4v10l5 6H10l5-6V23l-6-4Z"/><path d="M15 23h18M15 33h18"/>',
  B: '<path d="M10 39l7-7h14l7 7Z"/><path d="M17 32Q5 24 24 7Q43 24 31 32ZM17 27h14M20 14l6 8"/><circle cx="24" cy="7" r="2.7"/>',
  N: '<path d="M10 39c1-9 12-11 13-18l-7 5-8-3 10-12V6l7 4Q40 10 37 39Z"/><path d="M14 34h23M30 16q5 6 3 13"/><circle cx="20" cy="16" r="1" fill="currentColor"/>',
  Q: '<path d="M8 15l8 8 8-12 8 12 8-8-8 17 4 7H12l4-7Z"/><path d="M16 32h16M14 28h20"/><circle cx="8" cy="14" r="3"/><circle cx="24" cy="10" r="3"/><circle cx="40" cy="14" r="3"/>',
  K: '<path d="M24 5v11m-5-7h10M24 22c-7-14-24-6-9 10l-3 7h24l-3-7c15-16-2-24-9-10Z"/><path d="M15 32h18M24 22v9"/>',
};
export const chessIcon = (piece, black) =>
  `<svg class="chess-man ${black ? 'ebony' : 'ivory'}" viewBox="0 0 48 48" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shapes[piece]}</svg>`;
function board(q, vote) {
  let html = '';
  for (let r = 8; r > 0; r--)
    for (let c = 0; c < 8; c++) {
      const sq = 'abcdefgh'[c] + r,
        isBlack = q.targets.includes(sq),
        ready = vote == null;
      const me = sq === q.from,
        white = sq === q.block;
      const name = me ? q.text + ' trắng' : isBlack ? 'Tốt đen' : white ? 'Tốt trắng' : '';
      const content =
        (name ? chessIcon(me ? q.piece : 'P', isBlack) : '') +
        (c ? '' : '<span class="rank">' + r + '</span>') +
        (r === 1 ? '<span class="file">' + sq[0] + '</span>' : '');
      const cls =
        'square ' +
        ((r + c) % 2 ? 'blue-square' : 'pale-square') +
        (me ? ' at-source' : '') +
        (ready ? '' : sq === q.right ? ' correct-target' : vote === sq ? ' bad-target' : '');
      html += isBlack
        ? `<button class="${cls}" data-sprint="answer" data-pick="${sq}" aria-label="Bắt tốt đen ở ${sq}" ${ready ? '' : 'disabled'}>${content}</button>`
        : `<div class="${cls}" aria-hidden="true">${content}</div>`;
    }
  return `<div class="mini-board" role="group" aria-label="${q.text} trắng tại ${q.from}, tốt trắng tại ${q.block}. Chọn một trong ba tốt đen.">${html}</div>`;
}
function results(id, pack, run) {
  const wrong = wrongItems(id, run),
    n = run.order.length;
  const review = run.order
    .map((ix, i) => {
      const q = pack.questions[ix],
        right = q.right === run.votes[i];
      const pick = (a) => (q.piece ? a : q.answers[a]);
      return `<details class="answer-card" ${right ? '' : 'open'}><summary><span class="${right ? 'yes' : 'no'}">${right ? 'Đúng' : 'Sai'}</span> ${q.piece ? q.text + ' ' + q.from : esc(q.text)}</summary><p>${right ? '' : 'Bạn chọn ' + esc(pick(run.votes[i])) + ' · '}Đáp án đúng <b>${esc(pick(q.right))}</b></p><p>${esc(q.why)}</p></details>`;
    })
    .join('');
  return `<div class="fast-summary panel"><span>${n === pack.questions.length ? 'Kết quả bài luyện' : 'Kết quả ôn lỗi'}</span><h2>${n - wrong.length}/${n} câu đúng</h2><p>${wrong.length ? 'Mở từng câu bên dưới để xem giải thích.' : 'Bạn đã trả lời đúng tất cả câu trong lượt này.'}</p><div class="actions">${wrong.length ? `<button class="btn primary" data-sprint="wrong">Ôn ${wrong.length} câu sai</button>` : ''}<button class="btn" data-sprint="again">${icon('repeat')}Làm lại toàn bài</button><a href="#${jump[pack.track]}" class="btn">${groupTitle(pack.track)}</a></div></div>${review}`;
}
function sprint(id) {
  if (!Object.hasOwn(packs, id)) return collection('quick');
  const d = journey(),
    pack = packs[id],
    run = d.runs[id] || freshRun(id),
    { at, votes, order } = run,
    n = order.length;
  const isChess = pack.track === 'chess',
    q = pack.questions[order[at]],
    v = votes[at],
    has = v != null;
  const heading = `<header class="fast-top"><div><a href="#${jump[pack.track]}" class="textlink">${pack.label}</a><h1>${pack.title}</h1></div>${pin(id, d)}</header>`;
  if (!q) return `<div class="fast-view">${heading}${results(id, pack, run)}</div>`;
  const progress = `<div class="fast-status"><progress max="${n}" value="${votes.length}" aria-label="Số câu đã trả lời"></progress><span>${isChess ? 'Thế' : 'Câu'} ${at + 1}/${n}</span></div>`;
  const response = has
    ? `<div role="status" class="fast-answer ${v === q.right ? 'yes' : 'no'}"><b>${v === q.right ? 'Chính xác!' : isChess ? 'Ô đúng là ' + q.right : 'Đáp án đúng là ' + esc(q.answers[q.right])}</b><p>${esc(q.why)}</p><a href="#mentor/${pack.track}/${id}/${order[at]}" class="textlink">${icon('spark')} Hỏi Mew về câu này</a></div>
 <button class="btn primary fast-next" data-sprint="next">${at === n - 1 ? 'Xem kết quả' : isChess ? 'Thế tiếp theo' : 'Câu tiếp theo'}</button>`
    : '';
  const puzzle = isChess
    ? `<div class="board-area">${board(q, v)}<div class="panel board-task"><span class="word-type">Trắng đi · ${q.text} ${q.from}</span><h2>Chạm vào quân đen mà ${q.text.toLowerCase()} trắng có thể bắt.</h2><p>${q.ask}</p>${response}</div></div>`
    : `<section class="panel micro-task"><div class="voice-line"><div><h2 lang="${pack.voice}">${esc(q.text)}</h2>${q.reading ? `<p>${esc(q.reading)}</p>` : ''}</div><button class="round" aria-label="Nghe câu" data-voice="${pack.voice}" data-text="${esc(q.text)}">${icon('volume')}</button></div>
  <h3>${esc(q.ask)}</h3><div class="choices">${q.answers.map((option, i) => `<button class="choice ${has ? (i === q.right ? 'correct' : v === i ? 'wrong' : '') : ''}" data-sprint="answer" data-pick="${i}" ${has ? 'disabled' : ''}><b>${'ABC'[i]}</b><span>${esc(option)}</span></button>`).join('')}</div>${response}</section>`;
  return `<div class="fast-view ${isChess ? 'is-chess' : ''}">${heading}${progress}${puzzle}</div>`;
}
export function quickPage(page, id) {
  if (page === 'sprint') return sprint(id);
  if (['chess', 'quick', 'saved', 'activity'].includes(page)) return collection(page, id);
  return null;
}
export function bindQuick({ render, log }) {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sprint],button[data-pin-pack]');
    if (!b || b.disabled) return;
    const [page, id] = location.hash.slice(1).split('/');
    if (b.hasAttribute('data-pin-pack')) {
      const added = togglePin(b.dataset.pinPack);
      if (page === 'saved') render();
      else b.outerHTML = pin(b.dataset.pinPack, journey());
      toast(added ? 'Đã lưu bài vào bộ sưu tập.' : 'Đã bỏ lưu bài.');
      return;
    }
    if (page !== 'sprint' || !Object.hasOwn(packs, id)) return;
    const pack = packs[id],
      old = journey().runs[id] || freshRun(id);
    const next = move(
      id,
      old,
      b.dataset.sprint,
      pack.track === 'chess' ? b.dataset.pick : Number(b.dataset.pick),
    );
    if (next === old) return;
    stopVoice();
    storeAttempt(id, next);
    if (b.dataset.sprint === 'answer') log('sprint:' + id + ':' + old.order[old.at]);
    render();
    const root = document.querySelector('.fast-view');
    const el = root.querySelector('.fast-next') || root.querySelector('[data-sprint]') || root;
    el.focus({ preventScroll: true });
    if (next.at === next.order.length) window.scrollTo(0, 0);
    else if (b.dataset.sprint === 'answer')
      root.querySelector('.fast-next')?.scrollIntoView({ block: 'nearest' });
    else root.scrollIntoView({ block: 'start' });
  });
}
