import { esc, icon, dayKey } from '../../ui.js';
import { profile, readDoc, saveDoc } from '../account/account.js';
import { levelOf } from '../../course.mjs';
import { label } from '../../goals-model.mjs';
import { optionOrder } from '../exams/exam-engine.mjs';
import { stopVoice } from '../../media.js';
import { chessIcon } from '../../quick.js';
import { names, square } from '../../chess-engine.mjs';
import { lessons, companions } from './curriculum-lessons.mjs';
import {
  curricula,
  levelStatus,
  beginRound,
  submitAnswer,
  nextQuestion,
  isRight,
  remainingSet,
  passScore,
  scoreSize,
} from './curriculum-model.mjs';

const subject = {
  toeic: 'TOEIC',
  aptis: 'Aptis',
  hsk: 'Tiếng Trung',
  jlpt: 'Tiếng Nhật',
  chess: 'Cờ vua',
};
const locales = { toeic: 'en-US', aptis: 'en-GB', hsk: 'zh-CN', jlpt: 'ja-JP' };
const status = {
  complete: 'Đã đạt',
  new: 'Chưa học',
  resume: 'Đang làm',
  review: 'Cần sửa',
  practice: 'Luyện lại',
};
const voice = (locale, text, slow = false) =>
  `<button class="btn" data-voice="${locale}" data-text="${esc(text)}" data-slow="${slow}">${icon('volume')}${slow ? 'Nghe chậm' : 'Nghe mẫu'}</button>`;
const href = (track, id) => '#curriculum/' + track + '/' + id;
const action = (id, text, primary = false) =>
  `<button type="button" class="btn${primary ? ' primary' : ''}" data-cu="${id}">${text}</button>`;

function overview(lesson, row, data) {
  const { track, level, title, goal, ready, phrase, reading, meaning, create } = lesson;
  const ids = curricula[track],
    idx = ids.indexOf(level),
    next = ids[idx + 1],
    state = levelStatus(row);
  const done = ids.filter((i) => levelStatus(data[i]) === 'complete').length;
  const today = readDoc('study')?.days?.[dayKey()] || {};
  const logged =
    today['curriculum-' + track + '-' + level] === true ||
    today['curriculum-review-' + track + '-' + level] === true;
  const cta =
    state === 'resume'
      ? action('go', 'Học tiếp', true)
      : (state === 'review' ? action('review', 'Sửa ' + row.wrong.length + ' câu sai', true) : '') +
        (state === 'complete' && next
          ? `<a class="btn primary" href="${href(track, next)}">Sang ${label(track, next)} ${icon('arrow')}</a>`
          : '') +
        action(
          'go',
          row?.attempts ? 'Làm lại 6 câu' : 'Bắt đầu 6 câu',
          state !== 'review' && (state !== 'complete' || !next),
        );
  const result = row?.attempts
    ? `<div class="cu-report"><strong>${row.last}/${scoreSize} · ${status[state]}</strong>
  <span>Tốt nhất ${row.best}/${scoreSize} · ${row.attempts} lượt trọn bộ</span>
  <p>${
    state === 'review'
      ? 'Còn ' + row.wrong.length + ' câu cần sửa. Ôn riêng giữ nguyên điểm cả lượt.'
      : state === 'complete'
        ? next
          ? 'Bạn đã đạt mục tiêu bài này. Hãy thử mốc tiếp theo.'
          : 'Bạn đã đạt mục tiêu bài cuối. Thử vận dụng vào bài luyện bên dưới nhé.'
        : state === 'practice'
          ? 'Bạn đã sửa hết lỗi. Hãy làm lại cả lượt để đạt 5/6 câu.'
          : 'Bạn có một lượt đang làm dở.'
  }</p></div>`
    : '';
  const locale = locales[track];
  return `<div class="cu-heading"><div><small>${subject[track]} · ${done}/${ids.length} mốc đã đạt</small><h1>Chương trình học</h1></div><a class="btn" href="#workshop/${track}/${level}">Bài từ giáo viên</a></div>
 <nav class="cu-levels" aria-label="Các mốc học">${ids
   .map((i) => {
     const s = levelStatus(data[i]);
     return `<a href="${href(track, i)}" ${i === level ? 'aria-current="page"' : ''}><strong>${label(track, i)}</strong><small>${s === 'complete' ? '✓ ' : ''}${status[s]}</small></a>`;
   })
   .join('')}</nav>
 <section class="panel cu-main">
   <div class="cu-focus"><small>Mốc ${idx + 1} · ${label(track, level)}</small><h2>${esc(title)}</h2>
    <p>${esc(goal)}</p>
    ${result}
    ${logged ? `<p class="cu-hint">✓ Đã ghi nhận hôm nay · <a href="#goals/${track}">Xem lịch học</a></p>` : ''}
    <div class="cu-actions">${cta}</div>
    <p class="cu-hint">Đạt khi đúng ít nhất ${passScore}/${scoreSize} câu trong một lượt trọn bộ và đã sửa hết lỗi.</p>
   </div>
   <aside class="cu-aside"><small>${locale ? 'Cụm từ trong bài' : 'Ghi nhớ'}</small>
    <h3 lang="${locale || 'vi'}">${esc(phrase)}</h3>
    ${reading ? `<span>${esc(reading)}</span>` : ''}<p>${esc(meaning)}</p>
    ${locale ? voice(locale, phrase) : ''}
   </aside>
 </section>
 <section class="panel cu-more"><h2>Học theo từng bước</h2>
 <div><strong>1 · Trước khi làm</strong><p>${esc(ready)}</p>
 <div class="cu-actions">${idx ? `<a href="${href(track, ids[idx - 1])}">Ôn ${label(track, ids[idx - 1])}</a>` : ''}
 ${companions(lesson)
   .map(([path, name]) => `<a href="${path}">${name}</a>`)
   .join('')}</div></div>
 <div><strong>2 · Thử sức</strong><p>${locale ? 'Nghe, điền từ, đọc hiểu, xếp ý và chọn đáp án. Mỗi câu có giải thích và bạn có thể ôn riêng câu sai.' : 'Quan sát sáu thế cờ. Tìm nước đi cho Trắng và kiểm tra lời giải sau mỗi lần chọn.'}</p></div>
 <div><strong>3 · Tự vận dụng</strong><p>${esc(create)}</p>
 ${locale ? `<label class="cu-hint" for="cu-draft">Viết nháp để nghe và đọc theo. Nội dung chỉ hiện đến khi rời bài.</label><textarea id="cu-draft" lang="${locale}" rows="3" maxlength="600"></textarea><button class="btn" data-voice="${locale}" data-read="cu-draft">${icon('volume')}Nghe câu của bạn</button>` : ''}</div>
 </section><p class="cu-hint">${track === 'chess' ? 'Bài tập tự luyện theo chủ đề.' : 'Mew biên soạn để tự luyện. Kết quả chỉ phản ánh bài này, không dự báo điểm thi.'}</p>`;
}

function diagram({ board }) {
  const description = board
    .map((p, i) =>
      p === '.'
        ? ''
        : names[p.toLowerCase()] + (p === p.toUpperCase() ? ' trắng ' : ' đen ') + square(i),
    )
    .filter(Boolean)
    .join(', ');
  return `<div class="mini-board" role="img" aria-label="${description}">${board
    .map((p, i) => {
      const [file, rank] = square(i);
      return `<div aria-hidden="true" class="square ${(Number(rank) + i) % 2 ? 'blue-square' : 'pale-square'}">${p === '.' ? '' : chessIcon(p.toUpperCase(), p !== p.toUpperCase())}${file === 'a' ? '<span class="rank">' + rank + '</span>' : ''}${rank === '1' ? '<span class="file">' + file + '</span>' : ''}</div>`;
    })
    .join('')}</div>`;
}
function question(lesson, row, chunks) {
  const { track, level } = lesson,
    { seed, review, answers, checked } = row.run;
  const set = remainingSet(row),
    step = answers.length - Number(checked),
    i = set[step],
    q = lesson.questions[i];
  const locale = locales[track],
    order = optionOrder(seed + '-' + level + '-' + i, q.options.length);
  const selected = answers[step],
    sorted = q.kind === 'order',
    listening = q.kind === 'listen';
  const correctText = sorted
    ? q.options.join(track === 'hsk' || track === 'jlpt' ? '' : ' ')
    : q.options[0];
  const listeningTools = listening
    ? `<div class="cu-actions">${voice(locale, q.source)}${voice(locale, q.source, true)}</div>
  <details ${checked ? 'open' : ''}><summary>Hiện lời nghe</summary><p lang="${locale}">${esc(q.source)}</p></details>`
    : '';
  const answerBlock = sorted
    ? orderPanel(q, order, checked ? selected : chunks, checked)
    : `<div class="cu-picks">${order
        .map(
          (
            k,
            j,
          ) => `<button class="cu-option ${checked ? (k === 0 ? 'cu-right' : k === selected ? 'cu-miss' : '') : ''}" data-cu="pick" data-id="${k}" ${checked ? 'disabled' : ''}>
   <b>${'ABC'[j]}</b><span>${esc(q.options[k])}</span>${checked && k === selected ? '<small>Bạn chọn</small>' : ''}</button>`,
        )
        .join('')}</div>`;
  const feedback = checked
    ? `<section tabindex="-1" class="cu-feedback ${isRight(selected) ? 'cu-right' : 'cu-miss'}">
  <strong>${isRight(selected) ? 'Chính xác' : 'Cùng sửa nhé'}</strong><p>Đáp án đúng · ${esc(correctText)}</p>
  <p>${esc(q.why)}</p>
  <div class="cu-actions">${locale && !listening ? voice(locale, sorted ? correctText : q.source.replace('___', q.options[0])) : ''}
  ${action('next', step + 1 === set.length ? 'Xem kết quả' : 'Câu tiếp theo', true)}</div></section>`
    : '';
  return `<header class="cu-heading"><div><small>${subject[track]} · ${label(track, level)} · ${review ? 'Ôn lỗi' : 'Tự luyện'}</small>
  <h1>${esc(lesson.title)}</h1></div>${action('back', 'Xem lộ trình')}</header>
 <section class="panel cu-quiz"><small>Câu ${step + 1}/${set.length} · ${q.skill}</small>
 <progress value="${step + Number(checked)}" max="${set.length}" aria-label="Tiến độ làm bài"></progress>
 <h2 tabindex="-1">${esc(q.ask)}</h2>${listeningTools}
 ${q.kind === 'pick' ? `<p class="cu-text" lang="${locale}">${esc(q.source)}</p>` : ''}
 <div class="${q.position ? 'cu-board' : ''}">${q.position ? diagram(q.position) : ''}${answerBlock}</div>${feedback}</section>`;
}
function orderPanel(q, order, chunks, checked) {
  if (isRight(order)) order.push(order.shift());
  return `<div class="cu-sort"><p class="cu-hint">${checked ? 'Thứ tự bạn chọn' : 'Chọn từng mảnh theo thứ tự. Bấm lại một mảnh đã xếp để bỏ.'}</p>
 <div class="cu-stack" aria-live="polite">${chunks.map((k, j) => `<button class="cu-option" data-cu="drop" data-id="${k}" ${checked ? 'disabled' : ''}><b>${j + 1}</b>${esc(q.options[k])}</button>`).join('') || '<small>Chưa xếp mảnh nào</small>'}</div>
 ${
   checked
     ? ''
     : `<div class="cu-picks">${order
         .filter((k) => !chunks.includes(k))
         .map(
           (k) =>
             `<button class="cu-option" data-cu="add" data-id="${k}">${esc(q.options[k])}</button>`,
         )
         .join('')}</div>
 <div class="cu-actions">${action('clear', 'Xếp lại')}<button class="btn primary" data-cu="check" ${chunks.length === 4 ? '' : 'disabled'}>Kiểm tra</button></div>`
 }</div>`;
}
export function mountCurriculum(root, route, log) {
  const [, track, requested] = route;
  if (!Object.hasOwn(curricula, track)) {
    root.innerHTML =
      '<p>Chọn môn học để xem lộ trình.</p><a class="btn" href="#home">Về trang chủ</a>';
    return;
  }
  const fallback = track === 'chess' ? readDoc('goals')?.chess?.start : levelOf(profile(), track);
  const ids = curricula[track],
    level = [requested, fallback].find((i) => ids.includes(i)) || ids[0];
  const lesson = lessons[level];
  let row = readDoc('curriculum')?.[level],
    paused = false,
    chunks = [];
  function paint(focus = '') {
    const active = row?.run && !paused;
    root.innerHTML = `<div class="cu-page">${active ? question(lesson, row, chunks) : overview(lesson, row, readDoc('curriculum') || {})}</div>`;
    if (focus) root.querySelector(focus)?.focus();
  }
  root.onclick = (e) => {
    const b = e.target.closest('[data-cu]');
    if (!b || b.disabled) return;
    const { cu, id } = b.dataset,
      k = Number(id);
    const before = row;
    stopVoice();
    if (cu === 'back') {
      paused = true;
      paint('.cu-main .btn');
      return;
    }
    if (cu === 'go' || cu === 'review') {
      paused = false;
      row = beginRound(row, cu === 'review');
    } else if (!row?.run) return;
    else if (['add', 'drop', 'clear'].includes(cu)) {
      if (cu === 'add' && !chunks.includes(k)) chunks.push(k);
      if (cu === 'drop') chunks = chunks.filter((i) => i !== k);
      if (cu === 'clear') chunks = [];
      paint(chunks.length === 4 ? '[data-cu=check]' : '[data-cu=add]');
      return;
    } else if (cu === 'next') {
      row = nextQuestion(row);
      chunks = [];
    } else if (cu === 'pick' || cu === 'check')
      row = submitAnswer(level, row, cu === 'check' ? chunks.slice() : k);
    if (row !== before) {
      saveDoc('curriculum', { ...readDoc('curriculum'), [level]: row });
      if (before?.run && !row.run)
        log('curriculum-' + (before.run.review ? 'review-' : '') + track + '-' + level);
    }
    paint(!row.run ? '.cu-main .btn' : row.run.checked ? '.cu-feedback' : '.cu-quiz h2');
  };
  paint();
}
