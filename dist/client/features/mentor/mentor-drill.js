import { esc, icon } from '../../ui.js';
import { choicesFor, stepPractice, startPractice } from './mentor-practice.mjs';

export function practiceView(plan, state) {
  const { cards, t, level } = plan;
  const [index] = state.todo,
    q = cards[index];
  if (!q) {
    const count = state.missed.length;
    const next = t === 'chess' ? 'board' : 'talk/' + t + '/' + level;
    return `<div class="mentor-finish" tabindex="-1">
     <span class="eyebrow">Kết quả lượt đầu</span>
     <h2>Đúng ${state.initial}/${cards.length} câu</h2>
     <p>${count ? 'Còn ' + count + ' câu cần ôn. Tự giải thích lại trước khi chọn.' : state.pass ? 'Bạn đã sửa được các câu sai. Điểm lượt đầu được giữ nguyên.' : t === 'chess' ? 'Thử tìm một nước bắt quân trong ván của bạn.' : 'Đọc lại câu mẫu và thay một chi tiết theo cách của bạn.'}</p>
     <div class="actions">${count ? ' <button class="btn primary" data-recall="retry">Ôn câu sai</button>' : '<a class="btn primary" href="#' + next + '">' + (t === 'chess' ? 'Vào bàn cờ' : 'Tập đối thoại') + '</a>'}
     <a class="textlink" href="#pet">Nhiệm vụ của Mew ${icon('arrow')}</a></div>
   </div>`;
  }
  const picked = state.picked,
    done = picked !== null,
    correct = picked === q.right;
  const text = q.sound
    ? `<p class="mentor-sample" lang="${esc(q.locale)}">${esc(q.sound)}</p>
   ${q.reading ? '<small>' + esc(q.reading) + '</small>' : ''}`
    : '';
  const audio = (slow) =>
    `<button class="btn" data-voice="${esc(q.locale)}" data-slow="${slow}" data-text="${esc(q.sound)}">${icon('volume')} ${slow ? 'Nghe chậm' : 'Nghe mẫu'}</button>`;
  return `<div class="mentor-card">
   <div tabindex="-1" class="mentor-question">
    <span class="eyebrow">${state.pass ? 'Ôn lại' : 'Luyện nhanh · ' + (index + 1) + '/' + cards.length} · ${esc(q.source)}</span>
    ${
      q.sound && q.locale
        ? `<div class="actions">${audio(false)}${audio(true)}</div>
      ${q.listen && !done ? '<details><summary>Xem lời đọc</summary>' + text + '</details>' : text}`
        : ''
    }
    <h2>${esc(q.ask)}</h2>
   </div>
   <div class="mentor-options">${choicesFor(plan, state)
     .map(
       (id, i) => `<button type="button" data-recall="${id}"
    ${done ? 'disabled' : ''} class="${done && id === q.right ? 'is-answer' : picked === id ? 'is-miss' : ''}">
    <span>${String.fromCharCode(65 + i)}</span><b>${esc(q.answers[id])}</b>${done && id === q.right ? icon('check') : picked === id ? '×' : ''}</button>`,
     )
     .join('')}</div>
   ${
     done
       ? `<div class="mentor-verdict" tabindex="-1">
     <strong>${correct ? 'Đúng rồi!' : 'Đáp án đúng là ' + esc(q.answers[q.right])}</strong>
     <p>${esc(q.why)}</p>
     ${q.listen ? '<p>Nghe lại một lần, rồi nhắc lại theo nhịp câu.</p>' : ''}
     <button class="btn primary" data-recall="next">${state.todo.length === 1 ? 'Xem kết quả' : 'Tiếp tục'} ${icon('arrow')}</button>
   </div>`
       : ''
   }
 </div>`;
}

export function mountPractice(el, plan, previous, log) {
  let state = previous || startPractice(plan.cards);
  el.innerHTML = practiceView(plan, state);
  el.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-recall]');
    if (!button || button.disabled) return;
    const value = button.dataset.recall,
      action = /^\d+$/.test(value) ? Number(value) : value;
    const next = stepPractice(plan.cards, state, action);
    if (state === next) return;
    if (state.initial === null && next.initial !== null)
      log('mentor-recall-' + plan.t + '-' + plan.band);
    state = next;
    el.innerHTML = practiceView(plan, state);
    el.querySelector('.mentor-verdict,.mentor-finish')?.focus();
    if (!el.querySelector('.mentor-verdict')) el.querySelector('.mentor-question')?.focus();
  });
  return () => state;
}
