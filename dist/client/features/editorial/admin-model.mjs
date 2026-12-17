import { stageIndex, validTrack } from '../../goals-model.mjs';

export const stageText = { draft: 'Bản nháp', review: 'Chờ duyệt', published: 'Đã đăng' };
export const actionText = {
  create: 'Tạo bản nháp',
  save: 'Lưu bản sửa',
  review: 'Gửi duyệt',
  publish: 'Xuất bản',
  unpublish: 'Gỡ khỏi lớp',
};
export const maxLengths = { prompt: 640, choice: 220, explanation: 1000, source: 240 };
export const inCourse = (track, level) =>
  typeof track === 'string' &&
  validTrack(track) &&
  typeof level === 'string' &&
  stageIndex(track, level) >= 0;
export const exact = (o, keys) =>
  o !== null &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  Object.keys(o).length === keys.length &&
  keys.every((k) => Object.hasOwn(o, k));

// Keep all display text in NFC for Vietnamese and CJK. Use a stricter
// comparison on prompts and choices, so half-width and full-width repeats are caught.
const clean = (v) => (typeof v === 'string' ? v.normalize('NFC').trim().replace(/\s+/gu, ' ') : '');
export const normalized = (v) =>
  clean(
    clean(v)
      .normalize('NFKC')
      .toLowerCase()
      .replace(/\p{Default_Ignorable_Code_Point}/gu, ''),
  );
const printable = (v, min, max) =>
  v.length <= max &&
  normalized(v).trim().length >= min &&
  !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(v);

export function checkEditorial(item) {
  if (
    !exact(item, ['track', 'level', 'prompt', 'choices', 'answer', 'explanation', 'source']) ||
    !inCourse(item.track, item.level)
  )
    return { error: 'Môn hoặc mốc học chưa hợp lệ.' };
  const { track, level, answer } = item;
  const prompt = clean(item.prompt),
    explanation = clean(item.explanation),
    source = clean(item.source);
  if (!printable(prompt, 3, maxLengths.prompt))
    return { error: 'Viết câu hỏi từ 3 đến 640 ký tự.' };
  if (!Array.isArray(item.choices) || ![3, 4].includes(item.choices.length))
    return { error: 'Cần ba hoặc bốn lựa chọn.' };
  const choices = Array.from(item.choices, clean);
  if (choices.some((v) => !printable(v, 1, maxLengths.choice)))
    return { error: 'Điền đủ các phương án. Mỗi phương án tối đa 220 ký tự.' };
  if (new Set(choices.map(normalized)).size !== choices.length)
    return { error: 'Các phương án đang bị trùng. Hãy viết mỗi lựa chọn một lần.' };
  if (!Number.isInteger(answer) || answer < 0 || answer >= choices.length)
    return { error: 'Chọn đúng một đáp án có nội dung.' };
  if (!printable(explanation, 12, maxLengths.explanation))
    return { error: 'Giải thích vì sao chọn đáp án này trong 12 đến 1.000 ký tự.' };
  if (!printable(source, 3, maxLengths.source))
    return { error: 'Ghi nguồn hoặc ghi rõ câu hỏi do bạn tự soạn.' };
  return { value: { track, level, prompt, choices, answer, explanation, source } };
}

export function editorialTransition(current, action) {
  if (action === 'save') return { status: 'draft', liveVersion: current.liveVersion };
  if (action === 'review' && current.status === 'draft')
    return { status: 'review', liveVersion: current.liveVersion };
  if (action === 'publish' && current.status === 'review')
    return { status: 'published', liveVersion: current.version + 1 };
  if (action === 'unpublish' && current.liveVersion != null)
    return { status: 'draft', liveVersion: null };
  return null;
}
