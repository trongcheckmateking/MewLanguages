import { esc, icon } from './ui.js';

export function shuffledOrder(questions, previous = [], random = Math.random) {
  const solution = questions.map((q) => q.code),
    items = solution.slice();
  const same = (other) => items.every((id, i) => other[i] === id);
  for (let end = items.length - 1; end > 0; end--) {
    const at = Math.floor(random() * (end + 1));
    [items[at], items[end]] = [items[end], items[at]];
  }
  // With five unique sentences at most two rotations can be excluded.
  for (let n = 0; n < 2 && (same(solution) || same(previous)); n++) items.push(items.shift());
  return items;
}
export function moveSentence(items, from, to, swap = false) {
  const copy = items.slice();
  if (![from, to].every((i) => Number.isInteger(i) && i >= 0 && i < items.length)) return copy;
  if (swap) [copy[from], copy[to]] = [copy[to], copy[from]];
  else copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}

const grip = `<svg viewBox="0 0 16 24" width="16" height="24" fill="currentColor" aria-hidden="true">
 <circle cx="5" cy="6" r="1.65"/><circle cx="11" cy="6" r="1.65"/>
 <circle cx="5" cy="12" r="1.65"/><circle cx="11" cy="12" r="1.65"/>
 <circle cx="5" cy="18" r="1.65"/><circle cx="11" cy="18" r="1.65"/></svg>`;
const ready = 'Kéo để xếp câu hoặc chạm hai câu để đổi chỗ.';
export function orderBoard(q, { picks, checked }) {
  const byCode = new Map(q.questions.map((row, i) => [row.code, i]));
  return `<div class="ao-board">
  <div class="ao-intro"><b>${icon('book')} Câu mở đầu</b><p lang="en">${esc(q.intro)}</p></div>
  <div class="ao-tools">${checked ? '<b>Thứ tự của bạn</b>' : `<span role="status" id="ao-status">${ready}</span><button data-mix>${icon('repeat')} Trộn lại</button>`}</div>
  <ol class="ao-lines" aria-label="Xếp năm câu thành đoạn văn">
  ${picks
    .map((code, i) => {
      const correct = byCode.get(code),
        right = correct === i;
      return `<li><button type="button" class="ao-line ${checked ? (right ? 'yes' : 'no') : ''}" data-line="${i}"
     ${checked ? 'disabled' : 'aria-pressed="false" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"'}>
     <span class="ao-rank">${i + 1}</span><span lang="en">${esc(q.sentences[correct])}</span>
     ${checked ? `<strong>${right ? 'Đúng' : 'Vị trí ' + (correct + 1)}</strong>` : `<span class="ao-handle" aria-hidden="true">${grip}</span>`}
    </button></li>`;
    })
    .join('')}</ol>
 </div>`;
}
export function orderResult(q, report) {
  return `<div class="ak-feedback ao-result ${report.perfect ? 'yes' : 'no'}">
 <b>${report.perfect ? 'Chính xác! ' : ''}${report.correct}/5 câu đúng vị trí</b>
 <p>${esc(q.why)}</p>
 ${report.perfect ? '' : '<button class="btn" data-fix-order>Chỉnh lại bài vừa làm</button>'}
 </div>
 <div class="ao-solution"><div><b>Đoạn văn đúng</b><button data-voice="en-GB" data-text="${esc([q.intro, ...q.sentences].join(' '))}">${icon('volume')} Nghe cả đoạn</button></div>
 <p lang="en">${esc([q.intro, ...q.sentences].join(' '))}</p>
 <details><summary>Xem key theo từng câu</summary><ol>${q.questions.map(({ code }, i) => `<li><code>${esc(code)}</code> <span lang="en">${esc(q.sentences[i])}</span></li>`).join('')}</ol></details>
 </div>`;
}

// The order of the buttons is the learner's current answer. A tap swaps
// positions, a drag inserts at the target. The grip leaves touch scrolling
// available on the rest of each card.
export function bindOrderBoard(board, commit) {
  if (!board) return;
  const lines = [...board.querySelectorAll('.ao-line')],
    status = board.querySelector('#ao-status');
  if (!status) return;
  let picked = -1,
    drag = null,
    frame = 0;
  const select = (index) => {
    picked = index;
    lines.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    status.textContent =
      index < 0 ? ready : `Đã chọn câu ${index + 1}. Chạm một câu khác để đổi chỗ.`;
  };
  const move = (from, to, swap = false, keyboard = false) => {
    if (from === to || to < 0 || to >= lines.length) return;
    select(-1);
    commit(from, to, swap);
    const next = document.querySelectorAll('.ao-line');
    const message = swap
      ? `Đã đổi chỗ câu ${from + 1} và ${to + 1}.`
      : `Đã chuyển câu ${from + 1} đến vị trí ${to + 1}.`;
    document.querySelector('#ao-status').textContent = message;
    if (keyboard) next[to]?.focus();
  };
  const paint = () => {
    if (!drag) return;
    const { line, y, from, origin, startScroll } = drag;
    line.style.transform = 'translateY(' + (y - origin + window.scrollY - startScroll) + 'px)';
    let to = from;
    for (const [i, button] of lines.entries()) {
      if (from === i) continue;
      const r = button.getBoundingClientRect(),
        mid = r.top + r.height / 2;
      if (i < from && y <= mid) to = Math.min(to, i);
      if (i > from && y >= mid) to = Math.max(to, i);
    }
    if (to !== drag.to) {
      lines[drag.to].classList.remove('insert-after', 'insert-before');
      drag.to = to;
      if (to !== from) lines[to].classList.add(to > from ? 'insert-after' : 'insert-before');
      status.textContent = `Thả câu ${from + 1} vào vị trí ${to + 1}.`;
    }
  };
  const scroll = () => {
    if (!drag || !board.isConnected) return;
    const { y } = drag,
      delta = y < 70 ? -10 : y > window.innerHeight - 70 ? 10 : 0;
    const bounds = board.getBoundingClientRect();
    if (delta && (delta > 0 ? bounds.bottom > window.innerHeight - 10 : bounds.top < 10)) {
      window.scrollBy({ top: delta, behavior: 'instant' });
      paint();
    }
    frame = requestAnimationFrame(scroll);
  };
  const finish = (cancel = false) => {
    if (!drag) return;
    const { line, from, to, moved } = drag;
    drag = null;
    cancelAnimationFrame(frame);
    line.style.transform = '';
    line.classList.remove('moving');
    lines[to].classList.remove('insert-before', 'insert-after');
    if (!moved) return;
    // Suppress the compatibility click that follows a pointer drag.
    const ignore = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    board.addEventListener('click', ignore, { capture: true, once: true });
    setTimeout(() => board.removeEventListener('click', ignore, true), 0);
    select(-1);
    if (!cancel) move(from, to);
  };
  lines.forEach((button, i) => {
    button.addEventListener('click', (e) => {
      if (picked < 0 || picked === i) select(picked === i ? -1 : i);
      else move(picked, i, true, e.detail === 0);
    });
    button.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        finish(true);
        select(-1);
      }
      if (!e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      move(i, i + (e.key === 'ArrowUp' ? -1 : 1), false, true);
    });
    button.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0 || !e.isPrimary) return;
      if (e.pointerType === 'touch' && !e.target.closest('.ao-handle')) return;
      button.setPointerCapture(e.pointerId);
      drag = {
        line: button,
        from: i,
        to: i,
        pointer: e.pointerId,
        y: e.clientY,
        origin: e.clientY,
        startScroll: window.scrollY,
        moved: false,
      };
    });
    button.addEventListener('pointermove', (e) => {
      if (!drag || drag.pointer !== e.pointerId) return;
      if (!drag.moved) {
        if (Math.abs(e.clientY - drag.origin) < 5) return;
        select(-1);
        drag.moved = true;
        button.classList.add('moving');
        frame = requestAnimationFrame(scroll);
      }
      drag.y = e.clientY;
      paint();
    });
    button.addEventListener('pointerup', (e) => {
      if (drag?.pointer === e.pointerId) finish();
    });
    for (const name of ['lostpointercapture', 'pointercancel'])
      button.addEventListener(name, (e) => {
        if (drag?.pointer === e.pointerId) finish(true);
      });
  });
}
