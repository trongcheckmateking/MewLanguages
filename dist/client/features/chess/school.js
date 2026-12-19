import { esc } from '../../ui.js';
import { lessons, stages, lineFor, position, isCorrectTarget } from './course.mjs';
import { readDoc, saveDoc } from '../account/account.js';
import { side, square, legal, names, code, ending, check } from '../../chess-engine.mjs';
import { chessIcon } from './pieces.mjs';
import { bindBoard, colors, animateMove } from './board.js';

const url = (l) => '#chess/' + l.id;
const count = (n) => String(n).padStart(2, '0');
const bar = (done, total) =>
  `<progress value="${done}" max="${total}" aria-label="Đã xong ${done} trong ${total}"></progress>`;
const art = (p) => (p === '.' ? '' : chessIcon(p.toUpperCase(), side(p) < 0));
const shade = (i) => (((i >> 3) + i) % 2 ? 'blue-square' : 'pale-square');
const describe = (p) =>
  p === '.' ? 'trống' : names[p.toLowerCase()] + (side(p) > 0 ? ' trắng' : ' đen');
const extras = `<div class="cb-links"><a href="#board">Chơi và phân tích ván</a><a href="#board/italian">Thư viện khai cuộc</a><a href="#endgame/chess">Luyện tàn cuộc</a><a href="#arena/chess">Đấu trực tuyến</a></div>`;
export function schoolHome(done = {}, goal) {
  const total = lessons.filter((l) => done[l.id]).length,
    next = lessons.find((l) => !done[l.id]) || lessons[0];
  const preview = position(next)
    .board.map((p, i) => `<span class="square ${shade(i)}">${art(p)}</span>`)
    .join('');
  return `<section class="cb-school">
 <header class="cb-hero"><div>
 <small>CỜ VUA &nbsp; / &nbsp; CHẶNG ${count(next.stage + 1)}</small><h1>${next.title}</h1>
 <p>${stages[next.stage][1]}</p>
 <a class="cb-go" href="${url(next)}">${total === lessons.length ? 'Ôn lại' : total ? 'Học tiếp' : 'Bắt đầu học'} &nbsp; →</a>
 <div class="cb-progress">${bar(total, lessons.length)}<small>${total}/${lessons.length} bài</small></div>
 </div><div class="mini-board cb-preview" aria-hidden="true">${preview}</div></header>
 ${extras}
 ${Number.isInteger(goal?.minutes) ? `<a href="#goals/chess">Mục tiêu · ${goal.minutes} phút hôm nay →</a>` : ''}
 <h2>Lộ trình học cờ</h2><div class="cb-stages">
 ${stages
   .map(([title, text, piece], i) => {
     const set = lessons.filter((l) => l.stage === i),
       n = set.filter((l) => done[l.id]).length;
     return `<article><div class="cb-row"><span class="cb-piece">${art(piece)}</span><small>CHẶNG ${count(i + 1)}</small><small>${n}/${set.length} bài</small></div><h3>${title}</h3><p>${text}</p>
 ${set.map((l) => `<a class="cb-row ${next === l && !done[l.id] ? 'cb-current' : ''}" href="${url(l)}"><span>${count(lessons.indexOf(l) + 1)}</span> ${l.title}<b aria-label="${done[l.id] ? 'Đã xong' : 'Vào học'}">${done[l.id] ? '✓' : '→'}</b></a>`).join('')}</article>`;
   })
   .join('')}</div></section>`;
}
export function mountSchool(root, [, id], log) {
  const l = lessons.find((row) => row.id === id);
  bindBoard(root);
  if (!l) {
    root.innerHTML = schoolHome(readDoc('chesspath') || {}, readDoc('goals')?.chess);
    return;
  }
  const line = lineFor(l),
    i = lessons.indexOf(l),
    next = lessons[i + 1],
    prev = lessons[i - 1];
  let state, step, selected, hint, promotion, busy, last, msg, correct, timer;
  function start() {
    clearTimeout(timer);
    state = position(l);
    step = 0;
    selected = -1;
    hint = false;
    promotion = null;
    busy = false;
    last = null;
    msg = '';
    correct = -1;
    draw();
  }
  function draw(move) {
    const done = step === l.tasks.length,
      wanted = line[step * 2]?.move;
    const opts = selected < 0 ? [] : legal(state, selected);
    const cells = state.board
      .map((p, j) => {
        const sq = square(j),
          can = opts.some((m) => m.to === j);
        const mark =
          hint && (l.targets ? isCorrectTarget(state, l.targets[step], j) : wanted?.to === j);
        const css = [
          'square',
          shade(j),
          selected === j || (hint && wanted?.from === j) ? 'at-source' : '',
          mark ? 'suggested' : '',
          can ? (p === '.' ? 'can-step' : 'can-take') : '',
          j === correct || (last && (j === last.from || j === last.to)) ? 'was-moved' : '',
          side(p) === state.turn && p.toLowerCase() === 'k' && check(state) ? 'in-check' : '',
        ].join(' ');
        return `<button class="${css}" data-cell="${j}" aria-label="${sq} ${describe(p)}${can ? ', có thể đi tới' : ''}" aria-pressed="${j === selected}" ${done || busy || promotion ? 'disabled' : ''}>${art(p)}${j % 8 ? '' : `<span class="rank">${sq[1]}</span>`}${j < 56 ? '' : `<span class="file">${sq[0]}</span>`}</button>`;
      })
      .join('');
    const label = done
      ? 'Hoàn thành'
      : busy
        ? 'Đối thủ đang đi…'
        : l.targets
          ? 'Chạm ô trên bàn'
          : state.turn > 0
            ? 'Trắng đi'
            : 'Đen đi';
    const hintText = hint
      ? l.targets
        ? state.board
            .map((_, j) => (isCorrectTarget(state, l.targets[step], j) ? square(j) : null))
            .filter(Boolean)
            .join(', ')
        : `${describe(state.board[wanted.from])} · ${square(wanted.from)} → ${square(wanted.to)}${wanted.promo ? ' · ' + names[wanted.promo] : ''}`
      : '';
    root.innerHTML = `<section class="cb-school"><div class="cb-row"><a href="#chess">← Lộ trình cờ vua</a>${colors()}</div>
 <div class="cb-lesson"><div><div class="cb-row"><strong>${label}</strong><small>Bài ${count(i + 1)} / ${lessons.length}</small></div>
 <div class="mini-board live-board" ${l.targets ? '' : 'data-drag'}>${cells}</div>
 <div class="cb-row cb-tools"><button data-reset>↺ Làm lại</button>${done ? '' : `<button data-hint ${busy || promotion ? 'disabled' : ''}>${hint ? 'Ẩn gợi ý' : 'Gợi ý'}</button>`}</div></div>
 <article><small>CHẶNG ${count(l.stage + 1)} · ${stages[l.stage][0]}</small><h1>${l.title}</h1>
 ${bar(step, l.tasks.length)}<p>${l.rule}</p>
 <div class="cb-prompt" role="status" data-coach-board="${state.turn > 0 ? 'Trắng' : 'Đen'} đi · ${state.board
   .map((piece, j) => (piece === '.' ? '' : piece + square(j)))
   .filter(Boolean)
   .join(
     ' ',
   )}" data-coach-rule="${esc(l.rule)}" data-coach-example="${esc(l.why)}"><small>${done ? '✓ Xong bài' : `BƯỚC ${Math.min(l.tasks.length, step + 1)} / ${l.tasks.length}`}</small>
 <h3>${done ? ending(state) || 'Chính xác!' : busy ? 'Quan sát nước đáp trả' : l.tasks[step]}</h3>
 ${done ? l.why : msg}${hint ? `<p>${hintText}</p>` : ''}</div>
 ${promotion ? `<div class="cb-links">${promotion.map((m) => `<button data-promote="${m.promo}">${names[m.promo]}</button>`).join('')}</div>` : ''}
 ${done ? `<a class="cb-go" href="${next ? url(next) : '#board'}">${next ? 'Bài tiếp · ' + next.title : 'Chơi và phân tích ván'} →</a>` : ''}
 <div class="cb-row cb-tools">${prev ? `<a href="${url(prev)}">← Bài trước</a>` : '<a href="#chess">Tất cả bài</a>'}${!done && next ? `<a href="${url(next)}">Bài sau →</a>` : ''}</div></article></div>${extras}</section>`;
    animateMove(root, move);
  }
  function advance() {
    step++;
    hint = false;
    busy = false;
    selected = -1;
    msg = 'Đúng rồi. Tiếp tục nhé!';
    if (step === l.tasks.length) {
      saveDoc('chesspath', { ...readDoc('chesspath'), [l.id]: Date.now() });
      log('chess:school-' + l.id);
    }
  }
  function tryMove(m) {
    const idx = step * 2;
    promotion = null;
    selected = -1;
    if (code(m) !== l.moves[idx]) {
      msg = 'Nước này hợp lệ. Hãy thử lại theo mục tiêu của bài.';
      draw();
      return;
    }
    state = line[idx].after;
    last = m;
    hint = false;
    msg = '';
    const reply = line[idx + 1];
    if (!reply) {
      advance();
      draw(m);
      return;
    }
    busy = true;
    draw(m);
    timer = setTimeout(() => {
      if (!root.isConnected) return;
      last = reply.move;
      state = reply.after;
      advance();
      draw(last);
    }, 600);
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-reset')) return start();
    if (busy || step === l.tasks.length) return;
    if (b.hasAttribute('data-hint')) {
      hint = !hint;
      draw();
      return;
    }
    if (promotion) {
      const m = promotion.find((m) => m.promo === b.dataset.promote);
      if (m) tryMove(m);
      return;
    }
    if (!b.hasAttribute('data-cell')) return;
    const j = Number(b.dataset.cell),
      p = state.board[j];
    if (l.targets) {
      if (isCorrectTarget(state, l.targets[step], j)) {
        correct = j;
        advance();
      } else msg = `${square(j)} · ${describe(p)}. Thử lại nhé.`;
    } else if (side(p) === state.turn) {
      selected = selected === j ? -1 : j;
      msg =
        selected !== -1 && !legal(state, selected).length
          ? 'Quân này chưa đi được. Hãy chọn quân khác.'
          : '';
    } else if (selected !== -1) {
      const options = legal(state, selected).filter((m) => m.to === j);
      if (options.length === 1) return tryMove(options[0]);
      if (options.length) {
        promotion = options;
        msg = 'Chọn quân phong cấp.';
      } else msg = 'Nước đi chưa hợp lệ. Chọn một ô được đánh dấu.';
    } else msg = 'Chọn quân của bạn trước, sau đó chọn ô đến.';
    draw();
    root.querySelector('[data-cell="' + j + '"]')?.focus({ preventScroll: true });
  });
  start();
}
