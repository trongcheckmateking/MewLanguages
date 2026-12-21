// Only reviewed paths. Opening a reference is a learner action. No student
// state, credentials or query parameters are sent with these links.
const pages = {
  short: 'listening_question1_13',
  pairs: 'listening_question14',
  speakers: 'listening_question15',
  long: 'listening_question16_17',
  gaps: 'reading_question1',
  order: 'reading_question2',
  people: 'reading_question4',
  headings: 'reading_question5',
};
function link(path, label) {
  return `<a class="textlink" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="https://aptis.aixstores.com/${path}.html">${label}</a>`;
}
export function sourceLink(group, index) {
  if (!Object.hasOwn(pages, group) || !Number.isInteger(index) || index < 0) return '';
  return link(pages[group], 'Aptis Free · tìm mục ' + (index + 1));
}
export function topicSources(entry) {
  const speaking = entry.k < 4;
  const n = String(entry.index).padStart(3, '0');
  const part = entry.part[1];
  const page = speaking ? 'speaking_question' + part : 'writingkey' + n;
  const where = speaking
    ? 'Part ' + part + ' · chọn mục ' + entry.index
    : 'Bộ #' + n + ' · phần ' + part;
  const hint = speaking
    ? 'Chọn đúng số thứ tự để xem đáp án gốc.'
    : part === '1'
      ? 'Mở bộ đề rồi chọn “Xem đáp án”.'
      : 'Mở bộ đề rồi bấm Next ' + (Number(part) - 1) + ' lần để đến phần này.';
  return `<div class="ap-reference"><div>${link(page, 'Đối chiếu Aptis Free · ' + where)}${link(speaking ? 'speaking_meo' : 'writing_meo', 'Mẹo trên Aptis Free')}</div><p>${hint} Trang nguồn mở ở thẻ mới và có thể yêu cầu đăng nhập.</p></div>`;
}
