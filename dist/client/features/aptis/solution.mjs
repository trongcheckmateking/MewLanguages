import { exercise } from '../../aptis-practice.mjs';
import { cue, cardUrl } from '../../aptis-cues.mjs';
import { esc } from '../../ui.js';
import { sourceLink } from './source-links.mjs';

// The recall deck summarizes a different set of prompts. Never use the
// deck's answer or its option order to explain a graded exercise.
const gapTips = [
  'Sau “thank you” dùng “for” với động từ thêm -ing. Sau “can” dùng động từ nguyên mẫu.',
  '“Last week” báo hiệu quá khứ. Dùng “by” trước tên phương tiện khi không có mạo từ.',
  '“Would you like” dùng để mời. “Already” trong câu cuối đi với hiện tại hoàn thành.',
  'Để ý “it” số ít và “two keys” số nhiều. Sau “have you” cần quá khứ phân từ.',
  '“Closed” chỉ trạng thái đóng cửa. Khi nói thời hạn mượn đã được gia hạn, dùng “have been” với quá khứ phân từ.',
  'Sau “should” dùng động từ nguyên mẫu. “Notes” là danh từ đếm được số nhiều.',
  'Cụm so sánh “less than” nói về thời gian. “The return fare” là chủ ngữ số ít.',
  '“Than” đi với so sánh hơn. Cụm “ready for” dẫn vào người sẽ dùng căn phòng.',
  '“Free for” chỉ người được miễn phí. “As early as possible” nghĩa là sớm nhất có thể.',
];
const endingTips = [
  'Sau “let” dùng đại từ tân ngữ.',
  'Trong “look forward to”, “to” là giới từ nên theo sau là động từ thêm -ing.',
  'Dùng “in the morning” để nói về buổi sáng.',
  'Sau “hope to” dùng động từ nguyên mẫu.',
  'Dùng “by” để chỉ hạn chót.',
];
const longTips = [
  'Đọc sau “It was” để tìm yếu tố chính, rồi tìm kết quả sau “the evidence points instead to”.',
  '“The turning point” cho biết nguyên nhân. Sau “As a direct result” là kết quả thực tế.',
  'Bỏ hai ý sau “rule out”. Đọc tiếp “crucial factor” và “clearest effect” để lấy hai đáp án.',
];
export function practiceSolution(group, i, male = false) {
  const q = exercise(group, i, male);
  if (!q) return null;
  const rows = q.questions.map(({ code, choices, question }) => {
    const [, answer] = choices.find(([id]) => id === code);
    return { code, answer, question };
  });
  let tip;
  if (group === 'gaps')
    tip = gapTips[i % gapTips.length] + ' ' + endingTips[Math.floor(i / gapTips.length)];
  else if (group === 'long') tip = longTips[i % longTips.length];
  else if (group === 'order' && q.why) tip = q.why;
  else tip = cue(group, i, male)?.tip ?? q.clue;
  return { rows, tip, code: rows.map((r) => r.code).join(q.order || q.memory ? ' · ' : '') };
}
export function solutionHtml(group, i, male = false) {
  const explanation = practiceSolution(group, i, male);
  if (!explanation) return '';
  const { rows, tip, code } = explanation;
  const items = rows
    .map(({ answer, question, code }) => {
      const detail =
        group === 'gaps'
          ? esc(question).replace('___', '<strong>' + esc(answer) + '</strong>')
          : answer === code
            ? esc(question) + ' · <strong>' + esc(answer) + '</strong>'
            : '<strong>' + esc(answer) + '</strong>';
      return (
        '<li>' +
        (answer !== code && group !== 'order' ? '<b>' + esc(code) + '</b> ' : '') +
        detail +
        '</li>'
      );
    })
    .join('');
  return `<h3>Đáp án bài này · ${esc(code)}</h3>
    <ol class="ak-solution" lang="${group === 'headings' ? 'vi' : 'en'}">${items}</ol>
    <p>${esc(tip)}</p>
    <p class="helper">Mã chỉ áp dụng cho bài MEW này. Thẻ tham khảo có thể dùng đề và từ khóa khác.</p>
    <div class="actions"><a class="textlink" href="${cardUrl(group, i)}">Thẻ tham khảo</a>${sourceLink(group, i)}<a class="textlink" href="#compare/${group}-${i}">Sổ đối chiếu</a></div>`;
}
