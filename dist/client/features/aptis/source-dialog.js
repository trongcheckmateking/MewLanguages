import { slotFor, updateSlot, audioTypes } from './materials.mjs';
import { practiceFor } from './answers.mjs';
import { topicFor, topicLink } from './catalog.mjs';
import { esc, icon } from '../../ui.js';

export function privateAnswer(slot, entry, index) {
  const { answer, prompt, tip, audio } = slot;
  return `<section class="ap-private">
  <h2 id="ap-heading">${esc(entry.title)} · ${esc(entry.fields[index])}</h2>
  ${prompt ? `<p class="at-verbatim">${esc(prompt)}</p>` : ''}
  ${answer ? `<p lang="en" class="at-verbatim">${esc(answer)}</p>` : '<p>Ô này chưa có đáp án riêng.</p>'}
  ${audio ? `<strong>Phát bản thu của bạn</strong><audio controls preload="metadata" aria-label="Bản thu đã chọn"></audio>` : '<p>Chưa có bản thu riêng. MEW sẽ không tự thay bằng giọng máy.</p>'}
  ${tip ? `<strong>Mẹo của bạn</strong><p class="at-verbatim">${esc(tip)}</p>` : ''}
  <details ${answer || audio ? '' : 'open'}><summary>${answer || audio ? 'Chỉnh sửa' : 'Thêm đáp án hoặc giọng đọc'}</summary>
  <p>Tệp và văn bản chỉ mở trong thẻ này, tự gỡ khi tải lại hoặc đổi tài khoản. Bạn có thể dùng tệp được phép sử dụng mà không cần đổi tên.</p>
  <label>Đề chung của bài<textarea data-slot-prompt rows="2" maxlength="64000">${esc(prompt)}</textarea></label>
  <label>Đáp án · ${esc(entry.fields[index])}<textarea data-slot-answer lang="en" rows="4" maxlength="64000">${esc(answer)}</textarea></label>
  <label>Giọng đọc của đáp án này · tối đa 20 MB<input type="file" accept="${audioTypes}" data-slot-audio></label>
  ${audio ? '<label><input type="checkbox" data-remove-audio> Gỡ bản thu hiện tại</label>' : ''}
  <label>Mẹo chung của bài<textarea data-slot-tip rows="2" maxlength="64000">${esc(tip)}</textarea></label>
  <button class="btn primary" data-save-slot>Áp dụng cho thẻ này</button>
  </details><p role="status" data-slot-message></p></section>`;
}
function builtin(entry, index) {
  const { question, answer, range } = practiceFor(entry).questions[index];
  return `<h2 lang="en" id="ap-heading">${esc(question)}</h2>
 <p class="at-verbatim" lang="en">${esc(answer)}</p>
 ${range ? `<small>${answer.trim().split(/\s+/).length} từ</small>` : ''}
 <div class="actions"><button class="btn" data-voice="en-GB" data-text="${esc(answer)}">${icon('volume')} Nghe mẫu · giọng máy</button>${entry.k < 4 ? `<button class="btn" data-voice="en-GB" data-text="${esc(answer)}" data-slow="true">${icon('clock')} Nghe chậm</button>` : ''}</div>`;
}

export function bindAnswers(root, t, p, { files, replace, stopVoice }) {
  const dialog = root.querySelector('dialog');
  let entry, index, activeUrl;
  function cleanup() {
    stopVoice();
    dialog.querySelector('audio')?.pause();
    if (activeUrl) {
      URL.revokeObjectURL(activeUrl);
      activeUrl = null;
    }
  }
  function render(local) {
    cleanup();
    const slot = slotFor(files(), entry, index);
    dialog.innerHTML = `<article><div class="key-title"><small>${entry.id} · ${entry.fields[index]}</small><button type="button" class="btn" data-dismiss aria-label="Đóng">✕</button></div>
  <div class="ap-source-bar" role="group" aria-label="Chọn nguồn đáp án"><button data-source="mew" aria-pressed="${!local}">Mẫu MEW</button><button data-source="own" aria-pressed="${local}">Tài liệu của tôi</button></div>
  ${local ? privateAnswer(slot, entry, index) : builtin(entry, index)}
  <div class="actions">${!t ? `<a class="btn primary" href="${topicLink(entry)}">Tự nói</a>` : ''}<button class="btn" data-dismiss>Quay lại</button></div></article>`;
    dialog.scrollTop = 0;
    const player = dialog.querySelector('audio');
    if (player) {
      activeUrl = URL.createObjectURL(slot.audio);
      player.onerror = () => {
        if (player.isConnected)
          dialog.querySelector('[data-slot-message]').textContent =
            'Thiết bị chưa đọc được bản thu này. Thử chọn tệp MP3 khác.';
      };
      player.onplay = stopVoice;
      player.src = activeUrl;
    }
    if (dialog.open) dialog.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  }
  dialog.onclose = () => {
    cleanup();
    dialog.replaceChildren();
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
        file: q('[data-slot-audio]').files[0],
        removeAudio: q('[data-remove-audio]')?.checked,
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
      button.textContent = caption + (slot.answer || slot.audio ? ' · Tệp riêng' : '');
      button.setAttribute(
        'aria-label',
        'Xem đáp án ' +
          (i + 1) +
          ' · ' +
          row.title +
          (slot.answer || slot.audio ? ' · Tệp riêng' : ''),
      );
      button.onclick = () => {
        entry = row;
        index = i;
        root.querySelectorAll('audio').forEach((a) => a.pause());
        render(slotFor(files(), row, i).active);
        dialog.showModal();
      };
    }
  }
  refresh();
  return { refresh, cleanup };
}
