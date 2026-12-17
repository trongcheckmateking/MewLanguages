import { signedIn, learnerHeader, readDoc } from './features/account/account.js';
import { icon, toast, esc } from './ui.js';
import { tracks } from './features/mentor/mentor-model.mjs';
import { chessIcon } from './quick.js';
import { play, side, square, replay, legal, ending, code, names } from './chess-engine.mjs';
import { endgames } from './endgames.mjs';
function board(slot, s, reverse, disabled, send) {
  let selected = null;
  const draw = () => {
    const choices = selected === null ? [] : legal(s, selected);
    slot.innerHTML =
      '<div class="mini-board live-board" aria-label="Bàn cờ" role="group">' +
      s.board
        .map((_, i) => {
          const idx = reverse ? 63 - i : i,
            p = s.board[idx],
            pos = square(idx),
            available = choices.some((m) => m.to === idx);
          const label =
            pos +
            (p === '.' ? '' : ' ' + names[p.toLowerCase()] + (side(p) > 0 ? ' trắng' : ' đen'));
          return `<button class="square ${((idx >> 3) + idx) % 2 ? 'blue-square' : 'pale-square'} ${selected === idx ? 'at-source' : available ? (p === '.' ? 'can-step' : 'can-take') : ''}" data-square="${idx}" aria-label="${label}" ${disabled ? 'disabled' : ''}>
   ${p === '.' ? '' : chessIcon(p.toUpperCase(), side(p) < 0)}${i % 8 ? '' : '<span class="rank">' + pos[1] + '</span>'}${i < 56 ? '' : '<span class="file">' + pos[0] + '</span>'}</button>`;
        })
        .join('') +
      '</div><div class="actions" data-promotion></div>';
    for (const b of slot.querySelectorAll('[data-square]'))
      b.onclick = () => {
        const idx = +b.dataset.square,
          matches = choices.filter((m) => m.to === idx);
        if (matches.length > 1) {
          const zone = slot.querySelector('[data-promotion]');
          zone.innerHTML = matches
            .map((m) => `<button class="btn">${names[m.promo]}</button>`)
            .join('');
          [...zone.children].forEach((b, i) => (b.onclick = () => send(matches[i])));
          return;
        }
        if (matches.length) return send(matches[0]);
        selected = side(s.board[idx]) === s.turn && selected !== idx ? idx : null;
        draw();
      };
  };
  draw();
}
function endings(el, log) {
  const done = (i) => Object.values(readDoc('study')?.days || {}).some((d) => d['ending-' + i]);
  let i = Math.max(
    0,
    endgames.findIndex((_, k) => !done(k)),
  );
  function draw() {
    const { s, title, tip } = endgames[i];
    el.innerHTML = `<header><small>Cờ vua · ${endgames.filter((_, k) => done(k)).length}/${endgames.length} thế đã giải</small><h1>${title}</h1></header>
   <div class="ac-split"><div data-board-area></div><section class="panel"><h2>Trắng chiếu hết trong một nước</h2><p aria-live="polite">Chạm quân trắng rồi chọn ô đích.</p>
   <details><summary>Gợi ý</summary>${tip}</details><label>Chọn nhóm thế cờ <select data-puzzle-set>${['Làm quen', 'Hai quân', 'Phối hợp', 'Tìm nước chiếu', 'Bài thử thách'].map((v, k) => `<option value="${k}" ${Math.floor(i / 12) === k ? 'selected' : ''}>${v} · ${1 + k * 12}–${12 + k * 12}</option>`).join('')}</select></label><div class="actions">${endgames.map((_, k) => (Math.floor(i / 12) !== Math.floor(k / 12) ? '' : `<button class="btn" data-pos="${k}" aria-pressed="${k === i}">${done(k) ? '✓ ' : ''}${k + 1}</button>`)).join('')}</div>
   <a class="textlink" href="#board">Về bàn cờ tập luyện</a></section></div>`;
    const area = el.querySelector('[data-board-area]'),
      status = el.querySelector('p');
    board(area, s, false, false, (m) => {
      const next = play(s, m),
        result = ending(next);
      if (!result.includes('chiếu hết')) {
        const reply = legal(next)[0];
        status.textContent = reply
          ? 'Đen còn có thể đi ' + code(reply) + '. Thử lại nhé.'
          : result + '. Tìm nước chiếu vua nhé.';
        return;
      }
      log('ending-' + i);
      board(area, next, false, true);
      status.innerHTML =
        'Đúng rồi · ' + code(m) + ' chiếu hết. <button class="btn primary">Thế tiếp theo</button>';
      status.querySelector('button').onclick = () => {
        i = (i + 1) % endgames.length;
        draw();
      };
    });
    el.querySelector('[data-puzzle-set]').onchange = (e) => {
      i = 12 * Number(e.target.value);
      draw();
    };
    for (const b of el.querySelectorAll('[data-pos]'))
      b.onclick = () => {
        i = +b.dataset.pos;
        draw();
      };
  }
  draw();
}
export async function arena(el, t, log, solo) {
  if (!el.isConnected) return;
  if (solo) return endings(el, log);
  const chess = t === 'chess';
  el.innerHTML = `<header><small>${tracks[t]} · Phòng riêng</small><h1>${chess ? 'Đấu cờ trực tuyến' : 'Thử thách 6 câu'}</h1></header><div data-pane></div><p role="status"></p>`;
  const pane = el.querySelector('[data-pane]'),
    msg = el.querySelector('[role=status]');
  if (!signedIn()) {
    pane.innerHTML =
      '<div class="panel"><h2>Học cùng bạn</h2><p>Hai người cần có tài khoản và quyền vào trang này. Mã phòng không cấp quyền truy cập Alpha.</p><a class="btn primary" href="#login">Đăng nhập</a></div>';
    return;
  }
  let room,
    busy = false,
    timer;
  const api = async (action, more = {}) => {
    const r = await fetch('/api/rooms', {
      method: 'POST',
      headers: { ...learnerHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, track: t, ...more }),
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  };
  function lobby(data) {
    room = null;
    pane.innerHTML = `<div class="ac-split"><section class="panel ac-tint"><h2>${chess ? 'Elo nội bộ · ' + data.points : 'Học cùng một người bạn'}</h2>
    <p>${chess ? 'Chủ phòng đi Trắng. Mỗi ván hoàn tất cập nhật điểm của cả hai.' : 'Mỗi người làm cùng 6 câu, xem đáp án khi cả hai nộp xong.'} Phòng hết hạn sau 24 giờ. Chỉ gửi mã cho người bạn muốn mời đã có quyền vào web.</p>
    <button class="btn primary" data-create>Tạo phòng</button></section>
    <section class="panel ac-form"><label>Mã phòng ${tracks[t]}<input autocomplete="off" placeholder="Dán mã phòng" maxlength="32"></label><button class="btn" data-join>Tham gia</button></section></div>
    ${data.recent.length ? '<h2>Phòng gần đây</h2>' : ''}${data.recent.map((r) => `<button class="ac-choice" data-rejoin="${r.token}">${r.token.slice(0, 7)} · ${r.done ? 'Kết thúc' : r.paired ? 'Đang chơi' : 'Chờ bạn'}</button>`).join('')}`;
    pane.querySelector('[data-create]').onclick = () => run('create');
    pane.querySelector('[data-join]').onclick = () =>
      run('join', { token: pane.querySelector('input').value.trim() });
    for (const b of pane.querySelectorAll('[data-rejoin]'))
      b.onclick = () => run('poll', { token: b.dataset.rejoin });
  }
  function draw(r) {
    room = r;
    const me = r.seat,
      turn = r.moves?.length % 2 === me;
    pane.innerHTML = `<div class="ac-line"><button class="btn" data-list>Phòng của tôi</button><small>Hết hạn ${new Date(r.expires * 1000).toLocaleString('vi-VN')}</small></div><div data-match></div>`;
    pane.querySelector('[data-list]').onclick = () => run('list');
    const body = pane.querySelector('[data-match]');
    if (!r.paired) {
      body.innerHTML = `<section class="panel ac-tint"><h2>Chờ người thứ hai</h2><p>Gửi mã này để bạn của bạn mở phòng trong mục ${tracks[t]}. Cả hai cần có quyền truy cập trang.</p><code>${r.token}</code> <button class="btn">Sao chép mã</button></section>`;
      body.querySelector('button').onclick = async () => {
        try {
          await navigator.clipboard.writeText(r.token);
          toast('Đã sao chép mã phòng.');
        } catch {
          toast('Chọn mã rồi sao chép thủ công.');
        }
      };
      return;
    }
    if (r.end) log('arena-' + t);
    if (chess) {
      const s = replay(r.moves).s;
      body.innerHTML = `<div class="ac-split"><div data-position></div><section class="panel"><h2>${esc(r.end) || (turn ? 'Đến lượt bạn' : 'Đang chờ đối phương')}</h2>
     <p>Bạn cầm ${me ? 'Đen' : 'Trắng'} · Elo ${r.points} ${r.end ? '(' + (r.change >= 0 ? '+' : '') + r.change + ')' : ''}</p>
     <p>${r.moves.slice(-10).join(' · ')}</p>${r.end ? '' : '<button class="btn">Xin thua</button>'}</section></div>`;
      board(body.querySelector('[data-position]'), s, !!me, !turn || !!r.end, (m) =>
        run('move', { move: code(m) }),
      );
      if (!r.end)
        body.querySelector('section button').onclick = () => {
          if (confirm('Xin thua và kết thúc ván này?')) run('resign');
        };
    } else if (r.end) {
      body.innerHTML = `<h2>Bạn ${r.scores[me]} · Đối phương ${r.scores[1 - me]}</h2>${r.review.map((q) => `<details class="panel"><summary>${q.ok ? '✓' : '✗'} ${esc(q.ask)}</summary><b>${esc(q.correct)}</b><p>${esc(q.why)}</p></details>`).join('')}`;
    } else {
      const q = r.question;
      body.innerHTML = `<section class="panel"><p>Bạn đã làm ${r.i}/6 · Đối phương ${r.theirCount}/6</p>${q ? `<h2>${esc(q.ask)}</h2>${q.answers.map((a, j) => `<button class="ac-choice" data-vote="${j}">${esc(a)}</button>`).join('')}` : 'Đang chờ người kia hoàn thành.'}</section>`;
      for (const b of body.querySelectorAll('[data-vote]'))
        b.onclick = () => run('answer', { answer: +b.dataset.vote, index: r.i });
    }
  }
  async function run(action, more = {}) {
    if (!el.isConnected || busy) return;
    busy = true;
    clearTimeout(timer);
    try {
      const data = await api(action, { token: room?.token, revision: room?.revision, ...more });
      if (!el.isConnected) return;
      msg.textContent = '';
      if (action === 'list') lobby(data);
      else if (!room || room.token !== data.token || room.revision !== data.revision) draw(data);
    } catch (e) {
      msg.textContent =
        {
          404: 'Không tìm thấy phòng phù hợp, phòng đã đầy hoặc hết hạn.',
          400: 'Kiểm tra mã hoặc nước đi vừa chọn.',
          409: 'Phòng vừa thay đổi. Chờ cập nhật rồi thử lại.',
          429: 'Bạn đã tạo đủ 12 phòng trong ngày.',
        }[e.message] || 'Chưa kết nối được. Vui lòng thử lại.';
      if (e.message === '404') room = null;
      if (!room) {
        const retry = document.createElement('button');
        retry.className = 'btn';
        retry.textContent = 'Danh sách phòng';
        retry.onclick = () => run('list');
        msg.append(retry);
      }
    } finally {
      busy = false;
      if (room && !room.end && el.isConnected)
        timer = setTimeout(() => run('poll'), document.hidden ? 20000 : 4500);
    }
  }
  await run('list');
}
