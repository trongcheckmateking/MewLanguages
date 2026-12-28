import { esc, icon } from '../../ui.js';
import { subjects, summary, dueItems, plusDays, choiceOrder } from './schedule.mjs';
import { heading, insight } from './deck.mjs';
import { chessIcon } from '../chess/pieces.mjs';
import { activityWeek, compareWeeks, topicStats } from './review.mjs';

const escapeDate = (s) => s.split('-').reverse().join('/');
export const titleFor = (t, level) => esc(heading(t, level));
const tab = (href, name, on) => `<a href="#${href}" ${on ? 'aria-current="page"' : ''}>${name}</a>`;
export const top = (
  t,
  view,
) => `<header class="dy-top"><a href="#home" class="textlink">${icon('home')} Trang chủ</a>
<nav class="dy-tabs" aria-label="Học và ôn tập">${[
  ['', 'Hôm nay'],
  ['book', 'Sổ ôn tập'],
  ['stats', 'Phân tích'],
]
  .map(([id, label]) => tab('today/' + t + (id ? '/' + id : ''), label, view === id))
  .join('')}</nav></header>
<nav class="dy-pills dy-subjects" aria-label="Chọn môn">${Object.entries(subjects)
  .map(([k, v]) => tab('today/' + k + (view ? '/' + view : ''), v, t === k))
  .join('')}</nav>`;
const dateLabel = (day) =>
  new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(day));
export function week(t, days, today) {
  const rows = activityWeek(t, days, today);
  const max = Math.max(1, ...rows.map((r) => r.n));
  return `<section class="dy-panel dy-week"><div class="dy-between"><h2>7 ngày gần đây</h2><b>${rows.filter((r) => r.n).length}/7 ngày</b></div>
  <ol aria-label="Hoạt động theo ngày">${rows
    .map(
      ({
        date,
        n,
      }) => `<li aria-label="${escapeDate(date)}, ${n} hoạt động" title="${escapeDate(date)} · ${n} hoạt động">
    <b>${n}</b><span><i style="height:${Math.round((100 * n) / max)}%"></i></span><small>${date === today ? 'Nay' : date.slice(8) + '/' + date.slice(5, 7)}</small></li>`,
    )
    .join('')}</ol>
  <p class="dy-muted">Số hoạt động ${subjects[t]} riêng biệt mỗi ngày, gồm cả các bài ngoài buổi học.</p></section>`;
}
export function extraLinks(t, d, view = '') {
  const count = Object.keys(d.exams?.mistakes || {}).length;
  const aptis = Object.entries(d.aptis || {}).filter(
    ([k, v]) => k.startsWith('result-') && !v,
  ).length;
  const route = {
    toeic: [
      ['exams/mistakes', 'Câu sai trong đề TOEIC' + (count ? ' · ' + count : '')],
      ['vocab-due', 'Từ đến lịch ôn'],
      ['exams/toeic', 'Phòng thi'],
    ],
    aptis: [
      ['keys/wrong', 'Bài cần ôn · ' + aptis],
      ['compare', 'Sổ đối chiếu'],
      ['keys', 'Aptis Key'],
    ],
    hsk: [
      ['hsk/review', 'Ôn chữ Hán'],
      ['hsk/write', 'Tập viết'],
      ['learn/zh', 'Bài HSK'],
    ],
    jlpt: [
      ['start/ja', 'Bảng Kana'],
      ['plan/jlpt', 'Bài JLPT'],
      ['learn/ja', 'Tiếng Nhật'],
    ],
    chess: [
      ['chess/book', 'Sách cờ vua'],
      ['endgame/chess', 'Tàn cuộc'],
      ['board', 'Bàn cờ'],
    ],
  };
  return `<nav class="dy-tools" aria-label="Luyện thêm">${t !== 'chess' ? `<a class="textlink" href="#dictionary/${t}">Tra từ</a>` : ''}${route[
    t
  ]
    .filter(([href]) => view !== 'book' || href !== 'exams/mistakes')
    .map(([href, label]) => `<a class="textlink" href="#${href}">${esc(label)}</a>`)
    .join('')}</nav>`;
}
function advice(t, doc, bank) {
  const s = insight(doc, bank, t);
  return s
    ? `<section class="dy-panel dy-suggest"><h2>${icon('target')} Ưu tiên ôn</h2><p>Bạn còn ${s.ids.length} câu chưa sửa trong nhóm <strong>${esc(s.name)}</strong>. ${s.next ? 'Thử thêm một câu mới cùng dạng để xem bạn đã nắm được cách làm chưa.' : 'Thử lại trước khi mở lời giải.'}</p><button class="btn" data-begin="target">Luyện nhóm này</button></section>`
    : '';
}
export function planner({ t, level, minutes, day, doc, bank, run, plan, docs, earlier, guest }) {
  const due = dueItems(doc, t, day).filter((k) => bank.has(k)).length;
  const count = summary(doc, t);
  const n = run ? run.ids.length - run.picks.length : plan.ids.length;
  const label = titleFor(t, run?.level || level);
  const goal =
    t === 'toeic' && docs.goals?.toeic?.target ? ' · Mục tiêu ' + esc(docs.goals.toeic.target) : '';
  const desc = run
    ? 'Còn ' + n + ' câu. Tiếp tục đúng chỗ bạn đã dừng.'
    : due
      ? 'Ưu tiên ' + Math.min(n, due) + ' câu đến lịch ôn, bắt đầu với những câu chưa sửa.'
      : earlier.length
        ? 'Mở đầu với câu bạn từng làm sai ở bài trước.'
        : 'Làm từng câu, xem lý do rồi lưu lại điểm dễ nhầm.';
  const note =
    t === 'aptis'
      ? 'Câu trích từ bài luyện MEW. Kết quả ở đây được tính riêng với bài đầy đủ.'
      : t === 'chess'
        ? 'Luyện cách bắt quân trên bàn cờ thu nhỏ.'
        : 'Câu mới lấy từ chặng bạn đã chọn. Câu đến hạn có thể thuộc chặng cũ.';
  return `<div class="dy-layout"><div class="dy-stack">
    <section class="dy-panel dy-lead"><div class="dy-dateline">${icon('calendar')} ${dateLabel(day)}</div>
    <h1>${label}${goal}</h1><p>${desc}</p>
    ${
      run
        ? `<progress max="${run.ids.length}" value="${run.picks.length}" aria-label="Buổi đang học"></progress>`
        : `<div class="dy-duration" role="group" aria-label="Thời gian dành cho buổi học">${[15, 30, 45].map((v) => `<button data-minutes="${v}" aria-pressed="${v === minutes}">${v} phút</button>`).join('')}</div>`
    }
    <button class="btn primary" data-begin="main">${icon('play')} ${run ? 'Học tiếp' : 'Bắt đầu'} · ${n} ${t === 'chess' ? 'thế cờ' : 'câu'}</button>
    <p class="dy-muted">${note}</p></section>
    <section class="dy-panel"><h2>Buổi học của bạn</h2>
      <div class="dy-step">${icon('cards')}<div><strong>${run ? 'Hoàn thành lượt đang học' : due ? 'Ôn trước, luyện sau' : 'Thực hành theo chủ đề'}</strong><small>${esc(bank.get((run || plan).ids[run?.picks.length || 0]).from)} · ${n} ${t === 'chess' ? 'thế cờ' : 'câu'}</small></div></div>
      <a class="dy-step" href="#today/${t}/book">${icon('book')}<div><strong>Sổ ôn tập</strong><small>${count.errors ? count.errors + ' câu cần sửa' : 'Lưu lời giải và ghi chú riêng của bạn'}</small></div></a>
      <a class="dy-step" href="#${t === 'aptis' ? 'keys/round' : 'mentor/' + t}">${icon('chat')}<div><strong>${t === 'aptis' ? 'Nhớ lại 8 key' : 'Vận dụng cùng gia sư'}</strong><small>${t === 'aptis' ? 'Tự nhớ từ khóa trước khi mở mẹo' : 'Luyện thêm theo mục tiêu hiện tại'}</small></div></a>
    </section>
  </div><aside class="dy-stack">${week(t, docs.study?.days, day)}
    ${run ? '' : advice(t, doc, bank)}
    ${t === 'toeic' && !run ? `<section class="dy-panel"><h2>TOEIC Part 5</h2><p class="dy-muted">10 câu hoàn thành câu theo chặng điểm. Mỗi câu có giải thích bằng tiếng Việt.</p><button data-begin="grammar" class="btn">Luyện riêng Part 5</button></section>` : ''}
    ${guest ? '<p class="dy-muted">Khách chỉ lưu tiến độ trong thẻ này. <a class="textlink" href="#login">Đăng nhập để đồng bộ</a></p>' : ''}</aside></div>`;
}
function trends(t, days, day, doc, bank) {
  const { now, previous } = compareWeeks(t, days, day);
  const topics = topicStats(bank, doc);
  const difference = now.total - previous.total;
  const line = !previous.total
    ? 'Chưa ghi nhận hoạt động trong 7 ngày trước đó.'
    : difference === 0
      ? 'Số hoạt động bằng 7 ngày trước.'
      : (difference > 0 ? 'Tăng ' : 'Giảm ') +
        Math.abs(difference) +
        ' hoạt động so với 7 ngày trước.';
  return `<div class="dy-layout dy-trends">
 <section class="dy-panel"><h2>So sánh hai tuần</h2>
 ${[
   [now, '7 ngày gần đây'],
   [previous, '7 ngày trước đó'],
 ]
   .map(
     ([
       period,
       title,
     ]) => `<div class="dy-period"><div class="dy-between"><strong>${title}</strong><span>${period.active} ngày học</span></div>
 <progress aria-label="${title} · ${period.total} hoạt động" value="${period.total}" max="${Math.max(1, now.total, previous.total)}"></progress><small>${period.total} hoạt động</small></div>`,
   )
   .join('')}
 <p class="dy-muted">${line}</p></section>
 <section class="dy-panel"><h2>Ôn theo chủ đề</h2>${
   topics.length
     ? topics
         .slice(0, 5)
         .map(
           ({ tag, wrong, total, hits, tries }) =>
             `<a class="dy-step" href="#today/${t}/book/${encodeURIComponent(tag)}"><div><strong>${esc(tag)}</strong><small>${total} câu · ${hits}/${tries} lượt đúng${wrong ? ' · ' + wrong + ' câu cần sửa' : ''}</small></div>${icon('book')}</a>`,
         )
         .join('')
     : '<p class="dy-muted">Trả lời câu đầu tiên để xem chủ đề cần ôn.</p>'
 }</section></div>`;
}
export function analytics({ doc, t, bank, day, docs, run }) {
  const s = summary(doc, t),
    rate = s.tries ? Math.round((s.hits * 100) / s.tries) + '%' : '—';
  const due = dueItems(doc, t, day).length;
  return `<h1>Tiến độ · ${subjects[t]}</h1><p class="dy-muted">Số liệu câu trả lời tính từ Buổi học hôm nay và Học nhanh kể từ khi có sổ ôn.</p>
  <div class="dy-counts">${[
    [rate, 'Tỷ lệ đúng'],
    [s.tries, 'Lượt trả lời'],
    [s.fixed, 'Câu đã sửa'],
    [due, 'Đến hạn'],
  ]
    .map(([v, k]) => `<div><strong>${v}</strong><span>${k}</span></div>`)
    .join('')}</div>
  <div class="dy-layout">${week(t, docs.study?.days, day)}
  <section class="dy-panel"><h2>Lịch ôn sắp tới</h2>${Array.from({ length: 7 }, (_, i) =>
    plusDays(day, i + 1),
  )
    .map((date) => {
      const n = Object.entries(doc.items).filter(
        ([k, v]) => k.startsWith(t + ':') && v.due === date,
      ).length;
      return `<div class="dy-between dy-next"><span>${escapeDate(date)}</span><b>${n} câu</b></div>`;
    })
    .join('')}</section></div>
  ${trends(t, docs.study?.days, day, doc, bank)}
  ${t === 'toeic' ? '<a class="dy-step dy-panel" href="#exams/mistakes"><div><strong>Phân tích đề TOEIC</strong><small>So sánh hai tuần theo Nghe, Đọc và từng Part</small></div>' + icon('arrow') + '</a>' : ''}
  ${run ? '' : advice(t, doc, bank)}
  <div class="actions"><a class="btn primary" href="#today/${t}">Mở buổi học</a><a class="btn" href="#today/${t}/book">Xem sổ ôn</a></div>`;
}
function board(c, choice) {
  const q = c.diagram;
  if (!q) return '';
  const done = choice != null;
  let squares = '';
  for (let r = 8; r > 0; r--)
    for (let col = 0; col < 8; col++) {
      const pos = 'abcdefgh'[col] + r,
        i = c.choices.indexOf(pos);
      const label =
        i >= 0
          ? chessIcon('P', true)
          : pos === q.from
            ? chessIcon(q.piece)
            : pos === q.block
              ? chessIcon('P')
              : '';
      const cell = `<span>${label}</span><small>${pos}</small>`;
      const color = (r + col) % 2 ? 'dy-dark' : 'dy-light';
      squares +=
        i >= 0
          ? `<button class="${color} ${done && i === c.right ? 'dy-hit' : choice === i ? 'dy-miss' : ''}" data-select="${i}" aria-label="Bắt tốt đen ở ${pos}" ${done ? 'disabled' : ''}>${cell}</button>`
          : `<div class="${color}" aria-hidden="true">${cell}</div>`;
    }
  return `<div class="dy-board" role="group" aria-label="${esc(c.ask)} ${q.block ? 'Tốt trắng ở ' + q.block : ''}">${squares}</div>`;
}
export function noteEditor(c, doc) {
  return `<details class="dy-note" ${doc.notes[c.id]?.text ? 'open' : ''}><summary>${icon('edit')} Ghi chú của tôi</summary>
  <label>Điểm dễ nhầm<textarea maxlength="240" data-note="${c.id}" rows="2" placeholder="Ghi lại dấu hiệu giúp bạn nhớ…">${esc(doc.notes[c.id]?.text)}</textarea></label>
  <div class="dy-between dy-note-foot"><small role="status" data-note-status></small><small data-length>${doc.notes[c.id]?.text?.length || 0}/240</small><button type="button" class="textlink" data-note-done>Xong</button></div></details>`;
}
const voice = (c) =>
  c.sound
    ? `<div class="dy-audio"><button class="btn" data-voice="${esc(c.voice)}" data-text="${esc(c.sound)}">${icon('volume')} Nghe từ</button><details><summary>Xem chữ</summary>${esc(c.sound)}</details></div>`
    : '';
const when = (row, day) =>
  row.due <= day
    ? 'Cần ôn lại'
    : row.due === plusDays(day, 1)
      ? 'Ôn ngày mai'
      : 'Ôn ngày ' + escapeDate(row.due);
const reviewText = (c, choice) =>
  `<p>${choice !== c.right ? 'Bạn chọn <strong>' + esc(c.choices[choice]) + '</strong>. ' : ''}Đáp án đúng là <strong>${esc(c.choices[c.right])}</strong>.</p><p>${esc(c.why)}</p>`;
export function question(c, run, doc, day, index, hint) {
  const choice = run.picks[index],
    answered = choice != null,
    correct = choice === c.right,
    last = index === run.ids.length - 1;
  const options = choiceOrder(c, run.seed);
  const btn = options
    .map((n, i) => {
      const state = answered ? (n === c.right ? 'dy-hit' : n === choice ? 'dy-miss' : '') : '';
      return `<button data-select="${n}" class="dy-option ${state}" ${answered ? 'disabled' : ''}><span>${String.fromCharCode(65 + i)}</span>${esc(c.choices[n])}${state ? icon(n === c.right ? 'check' : 'repeat') : ''}</button>`;
    })
    .join('');
  const feedback = answered
    ? `<section tabindex="-1" data-feedback class="dy-feedback ${correct ? '' : 'dy-retry'}" role="status">
      <div class="dy-between"><h3>${correct ? 'Chính xác' : 'Cùng xem lại'}</h3><span>${when(doc.items[c.id], day)}</span></div>
      ${reviewText(c, choice)}<a class="textlink" href="#${esc(c.link)}">${c.track === 'aptis' ? 'Mở bài đầy đủ' : 'Xem bài cùng chủ đề'}</a>
    </section><div class="dy-forward"><button class="btn" data-add-note>${icon('edit')} Ghi chú</button><button class="btn primary dy-next-btn" data-forward>${last ? 'Xem kết quả' : 'Câu tiếp theo'}</button></div>${noteEditor(c, doc)}`
    : `<details class="dy-hint"><summary>Gợi ý từ Mew</summary><p>${esc(hint)}</p></details>`;
  const lines = c.body
    ? `<div class="dy-passage">${esc(c.body)}${c.reading ? `<small>${esc(c.reading)}</small>` : ''}</div>`
    : '';
  return `<div class="dy-lab"><div class="dy-between"><a href="#today/${c.track}" class="textlink">${icon('clock')} Buổi học</a>
    <div class="dy-clock"><time></time><button class="textlink" data-clock>Bấm giờ</button><span role="status"></span></div></div>
    <div class="dy-between"><strong>${titleFor(c.track, c.level)}</strong><div class="dy-position">${index > 0 ? '<button class="textlink" data-previous>‹ Câu trước</button>' : ''}<span>Câu ${index + 1}/${run.ids.length}</span></div></div>
    <progress value="${run.picks.length}" max="${run.ids.length}" aria-label="Số câu đã trả lời"></progress>
    <section class="dy-panel dy-question" data-daily-question><div class="dy-dateline">${esc(c.from)}${c.part ? ' · Ý ' + c.part : ''}</div>
    ${lines}<h1 tabindex="-1">${esc(c.ask)}</h1>${voice(c)}
    ${c.diagram ? board(c, choice) : `<div class="dy-options">${btn}</div>`}
    ${feedback}</section>
    <p class="dy-muted">Bài tự luyện của MEW · Đồng hồ chỉ nhắc giờ nghỉ. Mỗi lựa chọn được lưu ngay.</p></div>`;
}
export function result({ t, run, bank, doc, day }) {
  const wrong = run.ids.filter((id, i) => bank.get(id).right !== run.picks[i]);
  return `<div class="dy-lab"><section class="dy-panel dy-lead">
    <div class="dy-dateline">${icon('check')} Hoàn thành · ${subjects[t]}</div><h1 tabindex="-1">${run.ids.length - wrong.length}/${run.ids.length} câu đúng</h1>
    <p>${wrong.length ? 'Các câu sai trong buổi học đã vào sổ ôn. Xem lời giải rồi làm lại.' : 'Đã lên lịch ôn. Bạn có thể xem ngày ôn của từng câu trong sổ.'}</p>
    <div class="actions">${wrong.length ? `<button data-begin="retry" class="btn primary">Sửa ${wrong.length} câu sai</button>` : ''}
    <a class="btn" href="#today/${t}/book">Sổ ôn buổi học</a><a class="btn" href="#today/${t}">Về buổi học</a></div></section>
    ${run.ids.map((id, i) => bookRow(bank.get(id), doc, day, run.picks[i])).join('')}</div>`;
}
export function bookRow(c, doc, day, choice = doc.items[c.id].pick) {
  const row = doc.items[c.id];
  return `<details class="dy-row"><summary><div><small>${esc(c.from)} · ${when(row, day)}</small><strong>${esc(c.sound || c.ask)}</strong></div><span class="${c.right === choice ? 'dy-ok' : 'dy-bad'}">${c.right === choice ? 'Đúng' : 'Sai'}</span></summary>
    ${c.body ? `<p class="dy-passage">${esc(c.body)}</p>` : ''}${board(c, choice)}${reviewText(c, choice)}
    ${row.miss != null && choice === c.right ? `<p>Lần trước bạn nhầm với “${esc(c.choices[row.miss])}”.</p>` : ''}
    <p class="dy-muted">${row.hits}/${row.tries} lượt đúng · ${esc(c.tag)}</p>
    ${noteEditor(c, doc)}<div class="actions"><a class="textlink" href="#${esc(c.link)}">Mở bài liên quan</a></div>
  </details>`;
}
