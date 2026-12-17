import { replay, legal, code, play, initial, ending } from './chess-engine.mjs';

export const profiles = [
  { title: 'Nhanh · Lite', depth: 9, ms: 400 },
  { title: 'Kỹ · Lite', depth: 15, ms: 1600 },
  { title: 'Chuyên sâu · Full, tải khoảng 95 MiB', depth: 21, ms: 5200, full: true },
];
export function enginePanel(canReview) {
  return `<div class="engine-panel">
 <label>Stockfish 19 · Độ sâu tối đa<select data-power>${profiles.map((p, i) => `<option value="${i}">${p.title} · ${p.depth}</option>`).join('')}</select></label>
 <div class="actions"><button class="btn" data-board="analyse">Phân tích vị trí</button>
 ${canReview ? '<button class="btn" data-board="scan">Rà cả ván</button>' : ''}<button class="btn" data-stop hidden>Dừng</button></div>
 <div data-output role="status"></div>
 <small>Chạy trên thiết bị. Độ sâu thực tế tùy máy và thời gian. <a href="/engine/SOURCE.txt" target="_blank" rel="noopener">Mã nguồn</a> · <a href="/engine/GPL.txt" target="_blank" rel="noopener">GPLv3</a></small></div>`;
}
export function engineInfo(text, s) {
  const info = text.match(/^info depth (\d+).*? score (cp|mate) (-?\d+).*? pv (.+)$/);
  if (!info) return null;
  const [, depth, kind, value, pv] = info,
    n = Number(value),
    moves = [];
  let pos = s;
  for (const raw of pv.trim().split(/\s+/).slice(0, 6)) {
    const move = legal(pos).find((m) => code(m) === raw);
    if (!move) break;
    moves.push(raw);
    pos = play(pos, move);
  }
  if (!moves.length) return null;
  const score = kind === 'cp' ? n : Math.sign(n) * (100000 - Math.abs(n));
  return {
    depth,
    white: s.turn * score,
    moves,
    display:
      kind === 'cp'
        ? ((score * s.turn) / 100).toFixed(2) + ' tốt'
        : (score * s.turn > 0 ? 'Trắng' : 'Đen') + ' chiếu hết sau ' + Math.abs(n) + ' nước',
  };
}
export function reviewLoss(before, after, i) {
  if (before == null || after == null) return null;
  const delta = (before - after) * (i % 2 ? -1 : 1);
  return delta < 80
    ? null
    : delta > 5000
      ? 'Đổi thế chiếu hết'
      : 'Giảm khoảng ' + (delta / 100).toFixed(1) + ' tốt';
}
let cancel;
export function cancelAnalysis() {
  cancel?.();
}
export function analyse(button, moves, scan = false) {
  cancelAnalysis();
  const box = button.closest('.engine-panel'),
    out = box.querySelector('[data-output]'),
    select = box.querySelector('select');
  const profile = profiles[+select.value] || profiles[0],
    stop = box.querySelector('[data-stop]');
  const controls = [select, ...box.querySelectorAll('[data-board]')];
  let worker,
    timer,
    closed = false,
    info = null,
    idx = scan ? 0 : moves.length,
    prev = null,
    events = [];
  let pos = scan ? initial() : replay(moves).s;
  const finish = (message) => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    worker?.terminate();
    window.removeEventListener('hashchange', cancelAnalysis);
    cancel = null;
    stop.hidden = true;
    controls.forEach((b) => (b.disabled = false));
    out.textContent = message;
  };
  const fail = () =>
    finish('Chưa chạy được máy phân tích. Hãy thử chế độ Nhanh hoặc dùng gợi ý của Mew.');
  cancel = () => finish('Đã dừng phân tích.');
  stop.hidden = false;
  stop.onclick = cancel;
  controls.forEach((b) => (b.disabled = true));
  window.addEventListener('hashchange', cancelAnalysis);
  out.textContent = profile.full ? 'Đang tải Stockfish Full…' : 'Đang mở Stockfish Lite…';
  const complete = () => {
    finish(
      events.length
        ? 'Các nước nên xem lại · Đánh giá ước lượng từ phía Trắng'
        : 'Chưa thấy nước nào làm giảm ít nhất 0,8 tốt ở độ sâu đã dùng.',
    );
    events.sort((a, b) => b.delta - a.delta);
    for (const e of events.slice(0, 8)) {
      const jump = document.createElement('button');
      jump.className = 'btn';
      jump.dataset.seek = String(e.i);
      jump.textContent =
        e.i +
        1 +
        ' · ' +
        (e.i % 2 ? 'Đen' : 'Trắng') +
        ' ' +
        moves[e.i] +
        ' · ' +
        e.label +
        '. Thử ' +
        e.better;
      out.append(jump);
    }
  };
  const accept = () => {
    if (!scan) {
      if (!info) return fail();
      finish(
        'Độ sâu ' +
          info.depth +
          ' · ' +
          info.display +
          ' theo Trắng. ' +
          (pos.turn === 1 ? 'Trắng' : 'Đen') +
          ' nên thử ' +
          info.moves.join(' → '),
      );
      return;
    }
    if (prev && info) {
      const label = reviewLoss(prev.white, info.white, idx - 1);
      if (label)
        events.push({
          i: idx - 1,
          label,
          better: prev.moves[0],
          delta: Math.abs(prev.white - info.white),
        });
    }
    if (idx === moves.length) return complete();
    prev = info;
    const next = legal(pos).find((m) => code(m) === moves[idx++]);
    if (!next) return fail();
    pos = play(pos, next);
    search();
  };
  const search = () => {
    if (!button.isConnected) return finish('');
    info = null;
    const end = ending(pos);
    if (end) {
      if (!scan) return finish(end);
      info = { white: end.includes('chiếu hết') ? -pos.turn * 100000 : 0, moves: [] };
      return accept();
    }
    clearTimeout(timer);
    timer = setTimeout(fail, profile.ms + 12000);
    out.textContent = scan
      ? 'Đang rà vị trí ' + (idx + 1) + '/' + (moves.length + 1)
      : 'Đang tìm nước đi…';
    worker.postMessage(
      'position startpos' + (idx ? ' moves ' + moves.slice(0, idx).join(' ') : ''),
    );
    worker.postMessage(
      'go depth ' + profile.depth + ' movetime ' + (scan ? Math.floor(profile.ms / 4) : profile.ms),
    );
  };
  try {
    worker = new Worker('/engine/stockfish-19-' + (profile.full ? '' : 'lite-') + 'single.js');
    timer = setTimeout(fail, profile.full ? 150000 : 30000);
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (closed) return;
      if (!button.isConnected) return finish('');
      if (data === 'uciok') {
        worker.postMessage('isready');
        return;
      }
      if (data === 'readyok') return search();
      if (data.startsWith('info depth')) info = engineInfo(data, pos) || info;
      if (data.startsWith('bestmove')) {
        if (!info || !legal(pos).some((m) => code(m) === data.split(' ')[1])) return fail();
        accept();
      }
    };
    worker.postMessage('uci');
  } catch {
    fail();
  }
}
