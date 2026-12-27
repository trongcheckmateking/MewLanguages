import { card, check } from '../mentor/chat-model.mjs';
// Bind only authored prompts to the tutor. User notes and selections stay out.
const prompts = new WeakMap();
export const questionContext = (el) => prompts.get(el);
export function guideFor(c) {
  if (c.diagram)
    return 'Xác định hướng di chuyển rồi loại những ô bị quân trắng chặn. Mã có thể nhảy qua quân khác.';
  if (c.sound) return 'Nghe một lần trước. Tự nhắc lại từ vừa nghe rồi mới so với các nghĩa.';
  if (c.id.includes(':p-'))
    return (
      'Dạng ' + c.tag.toLowerCase() + '. Tìm chủ ngữ và cụm từ đứng sát chỗ trống trước khi chọn.'
    );
  if (c.track === 'aptis')
    return c.id.includes(':a-order-')
      ? 'Tìm đại từ, mốc thời gian hoặc liên từ nối với câu cuối.'
      : 'Tìm ý được diễn đạt lại trong câu hỏi. Đọc cả câu phía sau để kiểm tra có thay đổi ý hay không.';
  return 'Tự diễn đạt lại ý chính bằng tiếng Việt rồi đối chiếu từng lựa chọn.';
}
export function bindGuide(el, c, answered) {
  if (!el) return;
  const text = [c.body, c.sound, c.ask].filter(Boolean).join(' ');
  const distractor = c.choices.find((_, i) => i !== c.right);
  const hint = guideFor(c);
  prompts.set(
    el,
    card(
      c.from + ' · ' + c.tag,
      answered ? c.why : hint,
      answered ? c.choices[c.right] : text,
      check(text, c.choices[c.right], distractor, c.why),
      text.slice(0, 420),
    ),
  );
}
