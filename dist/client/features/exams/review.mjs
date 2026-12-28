import { parts, outcome } from './exam-engine.mjs';
import { esc } from '../../ui.js';

const groups = { all: 'Tất cả', listening: 'Nghe', reading: 'Đọc' };
const numbers = [1, 2, 3, 4, 5, 6, 7];
const section = (p) => (p < 5 ? 'listening' : 'reading');
export function reviewScope(key) {
  if (Object.hasOwn(groups, key)) return key;
  return typeof key === 'string' && /^[1-7]$/.test(key) ? key : 'all';
}
const title = (key) => groups[key] ?? 'Part ' + key;
const matches = (p, key) =>
  numbers.includes(p) && (key === 'all' || section(p) === key || String(p) === key);

// One source for the count, the list, and the questions actually sent to practice.
export function mistakesFor(mistakes, bank, value) {
  const key = reviewScope(value);
  const counts = {
    all: 0,
    listening: 0,
    reading: 0,
    ...Object.fromEntries(numbers.map((n) => [n, 0])),
  };
  const ids = [];
  for (const [id, row] of Object.entries(mistakes)) {
    const p = bank.get(id)?.g.part;
    if (!numbers.includes(p) || !row) continue;
    counts.all++;
    counts[section(p)]++;
    counts[p]++;
    if (matches(p, key)) ids.push(id);
  }
  ids.sort((a, b) => mistakes[b].last - mistakes[a].last || a.localeCompare(b));
  return { key, ids, counts, retry: ids.slice(0, 20), label: title(key) };
}

// Half-open ranges in the learner's local calendar, including today's submissions.
export function examWeeks(history, bank, value, now = new Date()) {
  const key = reviewScope(value);
  const dateAt = (delta) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + delta);
  const start = dateAt(-6),
    earlier = dateAt(-13),
    tomorrow = dateAt(1);
  const dateLabel = (d) => d.getDate() + '/' + (d.getMonth() + 1);
  const period = (from, to) => ({
    dates: dateLabel(from) + ' – ' + dateLabel(to),
    correct: 0,
    wrong: 0,
    blank: 0,
    total: 0,
    legacy: 0,
  });
  const recent = period(start, now),
    previous = period(earlier, dateAt(-7));
  for (const a of history) {
    if (
      !Number.isFinite(a?.end) ||
      a.end < earlier ||
      a.end >= tomorrow ||
      !Array.isArray(a.ids) ||
      !a.answers
    )
      continue;
    const row = a.end >= start ? recent : previous;
    for (const [i, id] of a.ids.entries()) {
      const item = bank.get(id);
      if (!item || !matches(item.g.part, key)) continue;
      row.total++;
      row[outcome(a, item, i)]++;
      if (!Number.isInteger(a.answerKey?.[i])) row.legacy++;
    }
  }
  return [recent, previous];
}

export function reviewHeader(selection, periods) {
  const { key, counts, label } = selection;
  const option = (k, name) =>
    `<a href="#exams/mistakes${k === 'all' ? '' : '/' + k}" ${key === k ? 'aria-current="page"' : ''}>${esc(name)} <b>${counts[k]}</b></a>`;
  const rows = periods
    .map(
      ({ dates, total, correct, wrong, blank }, i) => `<div class="exam-week">
      <div><b>${i ? '7 ngày trước đó' : '7 ngày gần đây'}</b> <small>${dates}</small></div>
      ${
        total
          ? `<strong>${correct}/${total} đúng</strong>
      <progress value="${correct}" max="${total}" aria-label="${dates} · ${correct} trên ${total} câu đúng"></progress>
      <small>${wrong} sai · ${blank} bỏ trống</small>`
          : '<small>Chưa có bài đã nộp trong nhóm này.</small>'
      }
    </div>`,
    )
    .join('');
  const detail =
    key === '4'
      ? ' · Bài nói ngắn và nghe chi tiết'
      : numbers.includes(Number(key))
        ? ' · ' + parts[key]
        : '';
  return `<section class="panel exam-review">
    <p class="exam-filter-title">Số câu đang cần sửa</p>
    <nav aria-label="Câu cần sửa theo kỹ năng">${Object.entries(groups)
      .map(([k, name]) => option(k, name))
      .join('')}</nav>
    <nav aria-label="Câu cần sửa theo Part">${numbers.map((n) => option(String(n), 'Part ' + n)).join('')}</nav>
    <h2>Kết quả đã nộp · ${label}${esc(detail)}</h2>
    <div class="exam-weeks">${rows}</div>
    <p class="helper">Tính cả lượt luyện lại và câu bỏ trống. Mỗi câu sai chỉ nằm trong sổ một lần, đến khi bạn trả lời đúng.${periods.some((p) => p.legacy) ? ' Lượt cũ thiếu đáp án đã lưu được tính theo đáp án hiện tại.' : ''}</p>
  </section>`;
}
