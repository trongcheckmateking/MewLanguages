import { topicSources } from './source-links.mjs';
import { slotFor, updateSlot } from './materials.mjs';
import { remoteIdea } from './club-practice.mjs';
import { practiceFor, interests } from './answers.mjs';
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
// A cue points at language the learner can find in the current answer.
// Only show short phrases. Form answers are short enough to give away in full.
function anchor(entry, index, answer) {
  if (entry.part === 'w1')
    return ['Tên riêng', 'Quê quán', 'Nghề nghiệp', 'Người giới thiệu', 'Chi tiết của câu lạc bộ'][
      index
    ];
  if (entry.part === 'w4') {
    const i = entry.index - 1;
    const { idea } = writingKey(i, clubs[i][1]);
    return (index ? 'Dear Club Manager' : 'Hi Mai') + ' · ' + idea;
  }
  const parts = answer.split(/(?<=[.?!])\s+/);
  const i = entry.index - 1;
  if (entry.part === 'w2') return interests[i];
  if (entry.part === 'w3')
    return [interests[i], writingKey(i, clubs[i][1]).idea, remoteIdea(i)][index];
  if (entry.part === 's4') return parts.slice(0, 3).join(' · ');
  if (entry.part === 's3') {
    if (index === 0) return parts[0];
    if (index === 1) return parts[0].split(' because ')[0].replace(/^I’d prefer /, '');
    return parts[0].replace(/^One practical solution would be /, '');
  }
  if (parts.length === 1) return answer;
  return (
    parts.filter((p) => p.split(/\s+/).length >= 4).sort((a, b) => a.length - b.length)[0] ||
    parts[0]
  );
}
export function keyHint(entry, index) {
  return anchor(entry, index, practiceFor(entry).questions[index].answer);
}
const strategies = {
  s1: [
    'Trả lời ngay trong câu đầu. Chọn thêm một chi tiết có thật để người nghe hình dung được.',
    'Thử cách kể thứ hai. Giữ ý chính nhưng đổi người, địa điểm hoặc kỷ niệm cho đúng với bạn.',
  ],
  s2: [
    'Nêu ai, ở đâu, đang làm gì. Chỉ suy đoán sau khi đã nói rõ điều nhìn thấy.',
    'Trả lời câu hỏi bằng một ý chính và giải thích vì sao. Dùng một tình huống cụ thể để minh họa.',
    'Xác định mốc thời gian trong câu hỏi. Nếu kể một lần đã qua, dùng quá khứ và chốt bằng kết quả.',
  ],
  s3: [
    'Nêu điểm chung rồi dùng “whereas” hoặc “while” để làm nổi bật một khác biệt.',
    'Nói lựa chọn trước, sau đó thêm một lý do gắn với trải nghiệm của bạn.',
    'Mô tả một hành động cụ thể rồi giải thích nó giúp giải quyết vấn đề thế nào.',
  ],
  s4: ['Kể theo ba mốc trong key. Thêm một câu miêu tả cảm xúc và kết thúc bằng điều bạn đã học.'],
  w1: [
    'Ghi tên gọi, viết hoa chữ đầu.',
    'Dùng tên thành phố hoặc quê quán.',
    'Dùng “a” hoặc “an” trước nghề nghiệp số ít.',
    'Ghi người hoặc nơi giới thiệu bạn.',
    'Chỉ điền thông tin được hỏi. Kiểm tra giới hạn năm từ.',
  ],
  w2: [
    'Nối một trải nghiệm với lý do tham gia. Kết thúc bằng điều bạn muốn học từ các thành viên.',
  ],
  w3: [
    'Nêu mục tiêu, thời gian tập luyện và rủ Sam cùng tham gia.',
    'Dùng “I suggest we” kèm động từ nguyên mẫu. Chốt bằng câu hỏi xin ý kiến Kim.',
    'Đề xuất cách Alex có thể đóng góp từ xa. Nêu rõ ai sẽ tiếp nhận và cách phản hồi.',
  ],
  w4: [
    'Viết như đang kể tin cho bạn. Nhắc đến thay đổi, nêu cảm xúc và rủ bạn cùng thực hiện một việc.',
    'Dùng lời chào trang trọng. Nêu đề xuất, lợi ích cụ thể và kết thư lịch sự.',
  ],
};
export function answerTip(entry, index) {
  const { answer, question } = practiceFor(entry).questions[index];
  const task = strategies[entry.part][index];
  if (entry.part === 'w1') return task + ' Tự điền thông tin của bạn cho câu “' + question + '”';
  const parts = anchor(entry, index, answer).split(' · ');
  const first = (entry.part === 'w4' ? parts[1] : parts[0]).replace(/[.!?]$/, '');
  return task + ' Che bài mẫu và thử diễn đạt lại ý “' + first + '” bằng lời của bạn.';
}
function builtin(entry, index) {
  const { question, answer, range } = practiceFor(entry).questions[index];
  return `<h2 lang="en" id="ap-heading">${esc(question)}</h2>
 <aside class="ap-key-note"><strong>Key gợi nhớ</strong>
 <p lang="${entry.part === 'w1' ? 'vi' : 'en'}">${esc(keyHint(entry, index))}</p></aside>
 <button type="button" class="textlink" data-mask-model aria-expanded="true" aria-controls="ap-model">Che bài mẫu để tự ôn</button>
 <p id="ap-model" class="at-verbatim" lang="en">${esc(answer)}</p>
 <details class="ap-answer-tip"><summary>Mẹo ghi nhớ</summary><p>${esc(answerTip(entry, index))}</p></details>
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
  ${topicSources(entry)}
  <a class="textlink" href="#compare/${entry.id}-${index + 1}">Ghi vào sổ đối chiếu</a>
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
    if (b.hasAttribute('data-mask-model')) {
      const model = dialog.querySelector('#ap-model');
      model.hidden = !model.hidden;
      b.setAttribute('aria-expanded', String(!model.hidden));
      b.textContent = model.hidden ? 'Hiện lại bài mẫu' : 'Che bài mẫu để tự ôn';
      return;
    }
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
