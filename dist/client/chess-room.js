import { openings, findOpening, botTurn, undoGame } from './openings.mjs';
import { readDoc, saveDoc } from './features/account/account.js';
import { analyse, cancelAnalysis, enginePanel } from './analysis.js';
import {
  square,
  side,
  legal,
  play,
  code,
  replay,
  check,
  ending,
  names,
  recommend,
} from './chess-engine.mjs';
import { chessIcon } from './features/chess/pieces.mjs';
import { bindBoard, colors, animateMove } from './features/chess/board.js';
import { checkpoint } from './journey.mjs';
import { journey } from './journey.js';
import { icon, toast } from './ui.js';

const modes = { easy: 'Máy · Dễ', coach: 'Máy · Tập trung', duo: 'Hai người' };
const color = (p) => (p === 1 ? 'Trắng' : 'Đen');
const fresh = (mode, seat = 'white') => ({ mode, seat, moves: [], updated: Date.now() });
const piece = (p) => names[p.toLowerCase()] + ' ' + color(side(p)).toLowerCase();
function describe(s, m) {
  const p = s.board[m.from].toLowerCase(),
    dest = square(m.to);
  if (p === 'k' && Math.abs(m.to - m.from) === 2)
    return 'Nhập thành để đưa vua vào vị trí an toàn hơn.';
  if (check(play(s, m)))
    return 'Nước này chiếu vua đối phương. Hãy kiểm tra xem đối thủ có thể bắt lại quân chiếu không.';
  if (s.board[m.to] !== '.' || (p === 'p' && s.ep === m.to))
    return (
      'Có thể bắt quân ở ' + dest + '. Hãy tính nước bắt lại của đối thủ trước khi quyết định.'
    );
  if ('nb'.includes(p) && [0, 7].includes(m.from >> 3))
    return 'Đưa quân nhẹ ra khỏi hàng cuối để có thêm ô hoạt động.';
  if ('d4 e4 d5 e5'.includes(dest))
    return 'Kiểm soát trung tâm giúp quân của bạn tiếp cận cả hai cánh.';
  return 'Thử hình dung nước đáp trả của đối thủ và kiểm tra các quân đang bị đe dọa.';
}

export function mountBoard(root, log) {
  let game = readDoc('chess') || fresh('easy');
  const slug = location.hash.split('/')[1],
    line = Object.hasOwn(openings, slug) ? openings[slug] : null;
  const liveBlack = () => !line && game.seat === 'black' && game.mode !== 'duo';
  let selected = null,
    reverse = liveBlack(),
    hint = null,
    promote = null,
    confirmNew = false,
    engineTimer;
  let cursor = line ? 0 : null,
    guide = true;
  const player = (side) => (!line && botTurn(game, side) ? 'Máy · ' : '') + color(side);
  const library =
    () => `<details class="panel opening-list" ${line ? 'open' : ''}><summary>Học ${Object.keys(openings).length} khai cuộc</summary>
  <small>Di chuyển cả hai bên theo mẫu. Ván đang chơi được giữ nguyên.</small>
  ${Object.entries(openings)
    .map(
      ([id, v]) =>
        `<a href="#board/${id}" ${v === line ? 'aria-current="page"' : ''}><b>${v.title}</b><small>${v.aim}</small></a>`,
    )
    .join('')}</details>`;
  let state, moves, end, bot;
  const draw = () => {
    cancelAnalysis();
    clearTimeout(engineTimer);
    const viewing = cursor !== null,
      all = line?.moves || game.moves;
    const { s, history, repeats } = replay(viewing ? all.slice(0, cursor) : all);
    state = s;
    const movesLog = viewing ? replay(all).history : history;
    const opening = line?.title || findOpening(game.moves);
    const waiting = line && cursor < all.length;
    const target = waiting ? movesLog[cursor] : null;
    moves = legal(s);
    end =
      ending(s, repeats, moves) ||
      (history.length >= 500 ? 'Đã đạt giới hạn 500 lượt của phòng tập' : '');
    bot = !viewing && !end && botTurn(game, s.turn);
    const last = history.at(-1),
      threat = check(s);
    const options = moves.filter((m) => m.from === selected);
    const title =
      viewing && !line
        ? 'Xem lại · ' + cursor + '/' + all.length
        : line && !waiting
          ? 'Đã hoàn thành'
          : end ||
            (bot ? 'Máy đang tính…' : color(s.turn) + ' đi' + (threat ? ' · Đang bị chiếu' : ''));
    const cells = s.board
      .map((_, i) => {
        const idx = reverse ? 63 - i : i,
          p = s.board[idx],
          position = square(idx),
          can = options.some((m) => m.to === idx);
        const classes = ['square', ((idx >> 3) + idx) % 2 ? 'blue-square' : 'pale-square'];
        if (last && (last.from === idx || last.to === idx)) classes.push('was-moved');
        if (idx === selected || hint?.from === idx || (guide && target?.from === idx))
          classes.push('at-source');
        if (can) classes.push(p === '.' ? 'can-step' : 'can-take');
        if (threat && p.toLowerCase() === 'k' && side(p) === s.turn) classes.push('in-check');
        if (idx === hint?.to || (guide && target?.to === idx)) classes.push('suggested');
        const desc =
          position + (p === '.' ? ' trống' : ' ' + piece(p)) + (can ? ' · Có thể đi tới' : '');
        return `<button class="${classes.join(' ')}" aria-label="${desc}" aria-pressed="${idx === selected}" data-cell="${idx}" ${end || bot || promote || confirmNew || (viewing && !waiting) ? 'disabled' : ''}>
       ${p === '.' ? '' : chessIcon(p.toUpperCase(), side(p) < 0)}
       ${i % 8 ? '' : '<span class="rank">' + position[1] + '</span>'}${i < 56 ? '' : '<span class="file">' + position[0] + '</span>'}</button>`;
      })
      .join('');
    const list = (line && !guide ? history : movesLog)
      .map(
        (m, i) =>
          `<button data-seek="${i + 1}" ${i + 1 === (cursor ?? all.length) ? 'aria-current="step"' : ''} ${promote || confirmNew ? 'disabled' : ''}>${i % 2 ? '' : '<b>' + (i / 2 + 1) + '.</b>'}${square(m.from)}–${square(m.to)}${m.promo?.toUpperCase() || ''}</button>`,
      )
      .join('');
    const control = `<div class="replay-controls"><button class="btn" data-seek="0" ${cursor === 0 ? 'disabled' : ''}>Đầu ván</button>
    <button class="btn" data-seek="${(cursor ?? all.length) - 1}" ${cursor === 0 ? 'disabled' : ''}>Trước</button>
    <button class="btn" data-seek="${(cursor ?? all.length) + 1}" ${!viewing || cursor >= all.length || (line && !guide) ? 'disabled' : ''}>Tiếp</button>
    ${line ? '<a class="textlink" href="#board">Về ván đang chơi</a>' : viewing ? '<button class="textlink" data-board="live">Về ván đang chơi</button>' : ''}</div>`;
    const review = viewing
      ? `<div class="panel review-coach"><h2>${line ? line.title : 'Xem lại ván cờ'}</h2>
    <small>${cursor}/${all.length} lượt đi · ${line ? 'Thực hành cả Trắng và Đen' : 'Ván gốc được giữ nguyên'}</small>
    ${
      line
        ? `<p>${cursor ? line.notes[cursor - 1] : line.aim}</p>${
            waiting
              ? `<b>${guide ? piece(s.board[target.from]) + ' · ' + square(target.from) + ' đến ' + square(target.to) : 'Hãy nhớ lại nước đi tiếp theo.'}</b>
     <button class="textlink" data-board="guide">${guide ? 'Ẩn chỉ dẫn' : 'Hiện chỉ dẫn'}</button>`
              : '<b>Đã hết bài.</b><button class="textlink" data-board="practice">Tập lại không chỉ dẫn</button>'
          }`
        : `<p>${last ? piece(last.piece) + ' · ' + square(last.from) + ' đến ' + square(last.to) : 'Vị trí xuất phát'}</p>
     ${end ? `<b>${end}</b>` : hint ? `<b>Gợi ý cho ${color(s.turn)} · ${square(hint.from)} đến ${square(hint.to)}</b><p>${describe(s, hint)}</p>` : '<button class="btn" data-board="hint">Thử tìm nước khác</button>'}`
    }
    ${!line || guide ? enginePanel(!line && all.length > 0) : ''}
    </div>`
      : '';
    const label = game.seat === 'black' ? 'Đen' : 'Trắng';
    const prompts = promote
      ? `<div class="promotions"><b>Phong tốt thành</b>${promote.map((m) => `<button class="btn" data-promote="${m.promo}">${names[m.promo]}</button>`).join('')}<button class="textlink" data-board="cancel">Hủy</button></div>`
      : confirmNew
        ? `<div class="new-game"><p>Ván mới sẽ thay ván đang lưu. Bắt đầu lại?</p><div class="actions"><button data-board="yes" class="btn primary">Bắt đầu ván mới</button><button data-board="cancel" class="btn">Hủy</button></div></div>`
        : '';
    root.innerHTML = `<header class="fast-top"><div><a href="#chess" class="textlink">Phòng cờ vua</a><h1>${line ? 'Học khai cuộc' : 'Bàn cờ tập luyện'}</h1></div>
    <a class="btn" href="#mentor/chess">${icon('chat')} Gia sư Mew</a></header>
    <nav class="board-lanes"><a href="#board">Chơi cờ</a><a href="#endgame/chess">60 câu đố</a><a href="#board/italian">12 khai cuộc</a></nav>
    <div class="game-layout"><section>
     <div class="game-players"><b>${player(reverse ? 1 : -1)}</b>
      <span aria-live="polite" class="move-turn">${title}</span></div>
     <div role="group" data-drag class="mini-board live-board" aria-label="Bàn cờ vua">${cells}</div>
     <div class="game-players"><b>${player(reverse ? -1 : 1)}</b>${colors()}<button data-board="flip" class="textlink">${icon('repeat')} Xoay bàn</button></div>
     ${all.length && !promote && !confirmNew ? control : ''}
    </section><aside class="game-tools">
     ${
       viewing
         ? review
         : `<div class="panel"><h2>Chế độ chơi</h2><div class="game-modes">${Object.entries(modes)
             .map(
               ([id, name]) =>
                 `<button aria-pressed="${game.mode === id}" data-mode-board="${id}" ${promote || confirmNew ? 'disabled' : ''}>${name}</button>`,
             )
             .join('')}</div>
      ${game.mode === 'duo' ? '' : `<div class="game-modes">${['white', 'black'].map((seat, i) => `<button data-seat="${seat}" aria-pressed="${(game.seat || 'white') === seat}" ${confirmNew || promote ? 'disabled' : ''}>Cầm ${i ? 'Đen' : 'Trắng'}</button>`).join('')}</div>`}
      <p class="helper">${game.mode === 'duo' ? 'Hai người thay phiên trên cùng thiết bị.' : game.mode === 'easy' ? 'Bạn cầm ' + label + '. Máy chọn nước dựa trên thế quân hiện tại.' : 'Bạn cầm ' + label + '. Máy xem thêm một lượt đáp trả của bạn.'}</p>
      ${
        prompts ||
        `<div class="game-actions"><button class="btn" data-board="hint" ${bot || end ? 'disabled' : ''}>${icon('zap')} Gợi ý</button>
       <button class="btn" data-board="undo" ${undoGame(game, s.turn) === game.moves ? 'disabled' : ''}>${icon('history')} Đi lại</button>
       <button class="btn" data-board="reset">Ván mới</button></div>`
      }
     <div class="board-note" role="status">${hint ? '<b>' + piece(s.board[hint.from]) + ' · ' + square(hint.from) + ' → ' + square(hint.to) + '</b><p>' + describe(s, hint) + '</p>' : end || (selected !== null ? piece(s.board[selected]) + ' có ' + new Set(options.map((m) => m.to)).size + ' ô hợp lệ.' : bot ? 'Đến lượt máy.' : 'Chọn một quân rồi chạm ô được đánh dấu để đi.')}</div>
     </div>`
     }
     <div class="panel"><h2>${line ? 'Các nước mẫu' : 'Biên bản ván cờ'}</h2>${opening ? '<small>' + opening + '</small>' : ''}<div class="game-log">${list || (line ? '<small>Thử nhớ nước đầu tiên.</small>' : '<small>Chưa có nước đi.</small>')}</div><small>${line ? 'Chọn một nước để xem vị trí.' : 'Chọn một nước để xem lại. Ván đang chơi tự lưu.'}</small></div>${library()}
    </aside></div>`;
    const sheet = root.querySelector('.game-log');
    const current = sheet.querySelector('[aria-current]');
    sheet.scrollTop = current ? current.offsetTop - sheet.offsetTop - sheet.clientHeight / 2 : 0;
    if (bot && !confirmNew) {
      const expected = game;
      engineTimer = setTimeout(() => {
        if (!root.isConnected || expected !== game || location.hash.split('/')[0] !== '#board')
          return;
        commit(recommend(s, game.mode));
      }, 480);
    }
  };
  function persist(played = false) {
    saveDoc('chess', game);
    const d = journey();
    saveDoc(
      'journey',
      checkpoint(d, { route: 'board', track: 'chess', level: 'basic', time: game.updated }),
    );
    if (played) log('chess:board');
  }
  function clear() {
    hint = null;
    promote = null;
    selected = null;
    confirmNew = false;
  }
  function commit(move) {
    if (!move) return;
    const own = !bot;
    game = { ...game, moves: [...game.moves, code(move)], updated: Date.now() };
    clear();
    persist(own);
    draw();
    animateMove(root, move);
  }
  function reset(mode, seat) {
    clear();
    game = fresh(mode, seat);
    reverse = liveBlack();
    persist();
    draw();
  }
  bindBoard(root);
  root.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const { cell, modeBoard, board, promote: promotion, seat, seek } = el.dataset;
    if (seek !== undefined) {
      clear();
      cursor = Math.max(0, Math.min(Number(seek), (line?.moves || game.moves).length));
      return draw();
    }
    if (board === 'scan') return analyse(el, game.moves, true);
    if (board === 'analyse') return analyse(el, (line?.moves || game.moves).slice(0, cursor));
    if (board === 'live') {
      clear();
      cursor = null;
      return draw();
    }
    if (board === 'guide') {
      guide = !guide;
      return draw();
    }
    if (board === 'practice' && line) {
      cursor = 0;
      guide = false;
      clear();
      return draw();
    }
    if (cell !== undefined) {
      if (end || promote || bot || confirmNew) return;
      const to = Number(cell),
        opt = moves.filter((m) => m.from === selected && m.to === to);
      hint = null;
      if (line && opt.length) {
        if (code(opt[0]) !== line.moves[cursor]) {
          toast('Nước hợp lệ nhưng khác bài mẫu. Thử lại hoặc bật chỉ dẫn.');
          selected = null;
          return draw();
        }
        cursor++;
        clear();
        draw();
        animateMove(root, opt[0]);
        if (cursor === line.moves.length) log('opening:' + slug);
        return;
      }
      if (opt.length === 1) return commit(opt[0]);
      if (opt.length > 1) promote = opt;
      else if (side(state.board[to]) === state.turn) selected = selected === to ? null : to;
      else {
        toast('Chọn quân ' + color(state.turn).toLowerCase() + ' rồi chọn ô hợp lệ.');
        return;
      }
    } else if (promotion) return commit(promote?.find((m) => m.promo === promotion));
    else if (modeBoard || seat || board === 'reset') {
      if (modeBoard === game.mode || (seat && seat === (game.seat || 'white'))) return;
      const setup = { mode: modeBoard || game.mode, seat: seat || game.seat || 'white' };
      if (!game.moves.length) return reset(setup.mode, setup.seat);
      clear();
      confirmNew = setup;
    } else if (board === 'yes' && confirmNew) return reset(confirmNew.mode, confirmNew.seat);
    else if (board === 'flip') reverse = !reverse;
    else if (board === 'cancel') clear();
    else if (board === 'hint' && !end && !bot) {
      selected = null;
      hint = recommend(state);
    } else if (board === 'undo') {
      game = { ...game, moves: undoGame(game, state.turn), updated: Date.now() };
      clear();
      persist();
    } else return;
    draw();
    if (cell !== undefined)
      root.querySelector('[data-cell="' + cell + '"]')?.focus({ preventScroll: true });
    if (promote) root.querySelector('[data-promote]')?.focus();
  });
  draw();
}
