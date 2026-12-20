import { slotFor, updateSlot } from './materials.mjs';
import { practiceFor } from './answers.mjs';
import { writingKey } from '../../writing-keys.mjs';
import { clubs, topicFor, topicLink } from './catalog.mjs';
import { esc } from '../../ui.js';

export function privateAnswer(slot, entry, index) {
  const { answer, prompt, tip } = slot;
  return `<section class="ap-private">
  <h2 id="ap-heading">${esc(entry.title)} · ${esc(entry.fields[index])}</h2>
  ${prompt ? `<p class="at-verbatim">${esc(prompt)}</p>` : ''}
  ${answer ? `<p lang="en" class="at-verbatim">${esc(answer)}</p>` : '<p>Ô này chưa có đáp án riêng.</p>'}
  ${tip ? `<strong>Mẹo của bạn</strong><p class="at-verbatim">${esc(tip)}</p>` : ''}
  <details ${answer ? '' : 'open'}><summary>${answer ? 'Chỉnh sửa' : 'Thêm đáp án hoặc mẹo'}</summary>
  <p>Tệp và văn bản chỉ mở trong thẻ này, tự gỡ khi tải lại hoặc đổi tài khoản. Điền văn bản bạn muốn dùng để ôn tập.</p>
  <label>Đề chung của bài<textarea data-slot-prompt rows="2" maxlength="64000">${esc(prompt)}</textarea></label>
  <label>Đáp án · ${esc(entry.fields[index])}<textarea data-slot-answer lang="en" rows="4" maxlength="64000">${esc(answer)}</textarea></label>
  <label>Mẹo chung của bài<textarea data-slot-tip rows="2" maxlength="64000">${esc(tip)}</textarea></label>
  <button class="btn primary" data-save-slot>Áp dụng cho thẻ này</button>
  </details><p role="status" data-slot-message></p></section>`;
}
export function keyHint(entry, index) {
  if (entry.phrase) return entry.phrase;
  if (entry.part === 'w1') return 'Trả lời trực tiếp bằng 1–5 từ';
  if (entry.part === 'w2') return 'Lý do tham gia · Kinh nghiệm · Điều muốn học';
  if (entry.part === 'w3')
    return [
      'Mục tiêu · Kế hoạch · Lời mời',
      'Đề xuất · Cách làm · Hỏi ý kiến',
      'Khảo sát · Thu ý kiến · Phản hồi',
    ][index];
  const i = entry.index - 1,
    { hook, idea } = writingKey(i, clubs[i][1]);
  return hook + ' · ' + idea;
}
function builtin(entry, index) {
  const { question, answer, range } = practiceFor(entry).questions[index];
  return `<h2 lang="en" id="ap-heading">${esc(question)}</h2>
 <aside class="ap-key-note"><strong>Key gợi nhớ</strong>
 <p lang="${entry.phrase || entry.part === 'w4' ? 'en' : 'vi'}">${esc(keyHint(entry, index))}</p></aside>
 <p class="at-verbatim" lang="en">${esc(answer)}</p>
 <details class="ap-answer-tip"><summary>Mẹo ghi nhớ</summary><p>${esc(entry.tip)}</p></details>
 ${range ? `<small>${answer.trim().split(/\s+/).length} từ</small>` : ''}`;
}

export function bindAnswers(root, t, p, { files, replace }) {
  const dialog = root.querySelector('dialog');
  let entry, index;
  function render(local) {
    const slot = slotFor(files(), entry, index);
    dialog.innerHTML = `<article><div class="key-title"><small>${entry.id} · ${entry.fields[index]}</small><button type="button" class="btn" data-dismiss aria-label="Đóng">✕</button></div>
  <div class="ap-source-bar" role="group" aria-label="Chọn nguồn đáp án"><button data-source="mew" aria-pressed="${!local}">Mẫu MEW</button><button data-source="own" aria-pressed="${local}">Tài liệu của tôi</button></div>
  ${local ? privateAnswer(slot, entry, index) : builtin(entry, index)}
  <div class="actions">${!t ? `<a class="btn primary" href="${topicLink(entry)}">Mở bài</a>` : ''}<button class="btn" data-dismiss>Quay lại</button></div></article>`;
    dialog.scrollTop = 0;
    if (dialog.open) dialog.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  }
  dialog.onclose = () => {
    if (!dialog.open) dialog.replaceChildren();
  };
  dialog.onclick = async (e) => {
    if (e.target === dialog || e.target.closest('[data-dismiss]')) {
      dialog.close();
      return;
    }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-source')) {
      if (b.getAttribute('aria-pressed') !== 'true') render(b.dataset.source === 'own');
      return;
    }
    if (!b.hasAttribute('data-save-slot')) return;
    const q = (sel) => dialog.querySelector(sel),
      msg = q('[data-slot-message]');
    try {
      const next = await updateSlot(files(), entry, index, {
        answer: q('[data-slot-answer]').value,
        prompt: q('[data-slot-prompt]').value,
        tip: q('[data-slot-tip]').value,
      });
      if (!b.isConnected || !replace(next)) return;
      render(true);
      q('[data-slot-message]').textContent = 'Đã cập nhật tài liệu trong thẻ này.';
    } catch (error) {
      msg.textContent = error.message;
    }
  };
  function refresh() {
    for (const button of root.querySelectorAll('[data-answer]')) {
      const row = topicFor(p, button.dataset.answer),
        i = Number(button.dataset.model);
      const slot = slotFor(files(), row, i);
      const caption = 'Xem đáp án' + (row.k === 0 ? ' ' + (i + 1) : '');
      button.textContent = caption + (slot.answer ? ' · Key riêng' : '');
      button.setAttribute(
        'aria-label',
        'Xem đáp án ' + (i + 1) + ' · ' + row.title + (slot.answer ? ' · Key riêng' : ''),
      );
      button.onclick = () => {
        entry = row;
        index = i;
        render(slotFor(files(), row, i).active);
        dialog.showModal();
      };
    }
  }
  refresh();
  return { refresh };
}
