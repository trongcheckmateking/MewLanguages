import { answerFor, answerSnapshot, recordedScore } from './scoring.mjs';
import { mistakesFor, examWeeks, reviewHeader } from './review.mjs';
import { firstEncounter } from './exam-engine.mjs';
import { examSummary, timeLeft } from '../../return-point.js';
import { supplement, paperTwo } from './paper-two.mjs';
import { paperThreeGroups, paperThreeIds } from './paper-three/index.mjs';
import { gradeSubmission } from '../../feedback.js';
import { esc, icon, sprite, toast } from '../../ui.js';
import {
  questionOrder,
  parts,
  minute,
  indexBank,
  newAttempt,
  sectionIds,
  moveToReading,
  advanceClock,
  outcome,
  summarize,
  miniIds,
} from './exam-engine.mjs';
import { readDoc, saveDoc, profile } from '../account/account.js';
import { practiceBank } from '../../course.mjs';
import { setGrid, setPage, nextStep } from './test-shelf.js';
let collection,
  baseBank,
  stages,
  paper = 1,
  partFilter = 0;

const labels = {
  correct: 'Đúng',
  wrong: 'Sai',
  blank: 'Bỏ trống',
  all: 'Tất cả',
  flag: 'Đánh dấu',
};
const fresh = () => ({ active: null, history: [], mistakes: {}, notes: {}, mini: 0 });
let data = fresh(),
  bank,
  groups,
  loadTask,
  loadError = '',
  tab = 'all',
  detailPage = 0,
  pending = '',
  partChoice = new Set([5]),
  timeChoice = 0;
let redraw = () => {},
  logStudy = () => {},
  words = [],
  expiryTimer;
const glyph = (n) => icon(n);
const a = (href, title, cls = 'btn', g = '') =>
  `<a class="${cls}" href="#${href}">${g ? glyph(g) : ''}${esc(title)}</a>`;
const b = (cmd, title, cls = 'btn', value = '', g = '', tail = '') =>
  `<button type="button" class="${cls}" data-ex="${cmd}" data-val="${esc(value)}" ${tail}>${g ? glyph(g) : ''}${esc(title)}</button>`;
const strip = () => location.hash.slice(1).split('/');
const isExam = () => profile().track === 'toeic' && strip()[0] === 'exams';
function write() {
  saveDoc('exams', data);
}
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .slice(s >= 3600 ? 0 : 1)
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
};
const date = (t) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(t);
const nums = (a) => Object.keys(a.answers).length;
const groupAudio = (g) =>
  `<audio controls preload="none" aria-label="Nghe tình huống Part ${g.part}" src="${esc(g.audio || '/audio-exam/' + g.id + '.mp3')}"></audio>`;
const prevNav = () => a('exams', 'Phòng luyện đề', 'subtle-link', 'list');
function loadBank() {
  if (!loadTask && !loadError)
    loadTask = fetch('/data/exam.json')
      .then(async (r) => {
        if (!r.ok) throw Error();
        groups = await r.json();
        baseBank = indexBank(groups);
        bank = indexBank([...groups, ...collection.groups, ...supplement, ...paperThreeGroups]);
      })
      .catch(() => {
        loadError = 'Chưa tải được ngân hàng câu hỏi. Kiểm tra kết nối và thử lại.';
      })
      .finally(() => {
        loadTask = null;
        if (isExam()) redraw();
      });
}
export function setupExams({ render, log, vocabulary, catalog, clips }) {
  redraw = render;
  logStudy = log;
  words = vocabulary;
  data = { ...fresh(), ...readDoc('exams') };
  stages = catalog.stages;
  collection = practiceBank(catalog, words, clips);

  window.addEventListener('hashchange', () => {
    pending = '';
    tab = 'all';
    detailPage = 0;
    partFilter = 0;
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  clearInterval(expiryTimer);
  expiryTimer = setInterval(tick, 500);
}
function finish(a, ended = Date.now()) {
  if (data.history.some((x) => x.id === a.id)) {
    data.active = null;
    write();
    return;
  }
  a.end = a.end || ended;
  for (const id of a.ids) {
    const item = bank.get(id);
    if (!item) continue;
    if (outcome(a, item) === 'correct') delete data.mistakes[id];
    else if (outcome(a, item) === 'wrong')
      data.mistakes[id] = { last: a.end, answer: a.answers[id] };
  }
  a.answerKey = answerSnapshot(a.ids, bank);
  a.score = summarize(a, bank).correct;
  gradeSubmission({ kind: 'exam', ids: a.ids, answers: a.answers })
    .then((report) => {
      if (
        !Array.isArray(report.answerKey) ||
        report.answerKey.length !== a.answerKey?.length ||
        !report.answerKey.every((value, i) => value === a.answerKey[i]) ||
        report.correct !== a.score
      )
        return;
      a.verified = true;
      write();
      const status = document.querySelector('[data-exam-status]');
      if (status && status.dataset.examStatus === a.id)
        status.textContent = 'Đã đối chiếu với đáp án trên máy chủ.';
    })
    .catch(() => {
      /* Offline practice keeps the same bundled answer key. */
    });
  data.history.unshift(a);
  data.active = null;
  write();
  logStudy('exam:' + a.id);
  pending = '';
}
function syncTime() {
  if (!bank || !data.active) return false;
  const a = data.active;
  if (!advanceClock(a, bank)) return false;
  if (a.end) {
    finish(a);
    if (isExam() && strip()[1] === 'run') location.replace('#exams/result/' + a.id);
  } else {
    pending = '';
    write();
    toast('Đã hết giờ Listening. Bắt đầu phần Reading.');
  }
  return true;
}
function tick() {
  const home = (strip()[0] || 'home') === 'home';
  if (home && data.active?.deadline) {
    const timer = document.querySelector('[data-home-clock]');
    if (timer) timer.textContent = timeLeft(examSummary(data.active)?.until - Date.now() || 0);
    if (!bank && Date.now() >= data.active.deadline && !loadError && !loadTask) loadBank();
  }
  if (!bank) return;
  if (syncTime() && (isExam() || home)) {
    redraw();
    return;
  }
  const el = document.getElementById('exam-clock'),
    a = data.active;
  if (el && a) {
    el.textContent = a.deadline ? clock(a.deadline - Date.now()) : clock(Date.now() - a.start);
    el.classList.toggle('low', Boolean(a.deadline && a.deadline - Date.now() < minute));
  }
}
function start(ids, title, mode, minutes) {
  if (data.active) {
    location.hash = 'exams/run';
    return;
  }
  if (!ids.length) {
    toast('Chọn ít nhất một Part để bắt đầu.');
    return;
  }
  data.active = newAttempt(ids, title, mode, minutes);
  if (mode === 'mini') data.mini++;
  write();
  pending = '';
  location.hash = 'exams/run';
}
function top(title, desc) {
  return `<div class="exam-intro"><div>${prevNav()}<h1>${esc(title)}</h1><p>${esc(desc)}</p></div></div>`;
}
function historyRow(attempt) {
  const s = summarize(attempt, bank);
  return `<a class="attempt-row" href="#exams/result/${encodeURIComponent(attempt.id)}"><div><b>${esc(attempt.title)}</b><small>${date(attempt.end)}</small></div><span>${recordedScore(attempt, s.correct)}/${attempt.ids.length} đúng</span></a>`;
}
function hub() {
  const m = miniIds(groups, baseBank, data.mini),
    n = mistakesFor(data.mistakes, bank).counts.all;
  return `<div class="exam-hero"><div><span class="eyebrow">LISTENING &amp; READING</span><h1>Phòng luyện đề</h1><p>Chọn một buổi luyện ngắn, tập trung vào Part còn yếu hoặc thử sức với đề 200 câu.</p></div><div class="exam-hero-art" aria-hidden="true">${sprite('reading', 82)}${sprite('writing', 48)}</div></div>
 ${data.active ? `<section class="exam-resume"><div><b>Đang làm · ${esc(data.active.title)}</b><small>Đã trả lời ${nums(data.active)}/${data.active.ids.length} câu. Đồng hồ có giới hạn vẫn chạy khi rời trang.</small></div>${a('exams/run', 'Tiếp tục làm bài', 'btn primary', 'play')}</section>` : ''}
 ${
   data.drafts?.length
     ? `<section class="panel section"><h2>Bài dở đã giữ lại</h2><p class="helper">Đổi bài sẽ giữ bài hiện tại để mở lại. Đồng hồ vẫn chạy theo hạn giờ cũ.</p>${data.drafts
         .map(
           (draft) =>
             `<div class="attempt-row"><div><b>${esc(draft.title)}</b><small>Đã trả lời ${nums(draft)}/${draft.ids.length} câu</small></div>${b('resume-draft', 'Tiếp tục', 'btn', draft.id)}</div>`,
         )
         .join('')}</section>`
     : ''
 }
 <div class="mode-grid">
 <article class="mode-card mini"><div class="mode-icon">${glyph('clock')}</div><span class="word-type">20 phút · ${m.length} câu</span><h2>Đề rút gọn</h2><p>Thử đủ 7 Part trong một buổi. Các lượt luyện luân phiên nhóm câu trong ngân hàng.</p>${b('mini', 'Làm đề rút gọn', 'btn primary', '', 'play', data.active ? 'disabled' : '')}</article>
 <article class="mode-card custom"><div class="mode-icon">${glyph('list')}</div><span class="word-type">Tự chọn thời gian</span><h2>Luyện theo Part</h2><p>Chọn một hoặc nhiều Part, nghe lại theo nhu cầu và đặt giới hạn thời gian riêng.</p>${a('exams/parts', 'Chọn Part', 'btn', 'grid')}</article>
 <article class="mode-card full"><div class="mode-icon">${glyph('flag')}</div><span class="word-type">120 phút · 200 câu</span><h2>Đề tổng hợp 01</h2><p>100 câu Listening trong 45 phút, sau đó 100 câu Reading trong 75 phút. Cậu chủ động phát audio.</p>${b('full', 'Làm đề 200 câu', 'btn', '', 'flag', data.active ? 'disabled' : '')}</article></div>
 <section class="panel section"><h2>Đề luyện 02 · 200 câu</h2><p class="helper">45 phút Nghe · 75 phút Đọc. Bộ câu hỏi riêng, dùng lại 6 ảnh từ đề 01 và 46 câu Part 5–6 từ đề 02 cũ. Giọng đọc tổng hợp. Part 4 có 10 bài nói, mỗi bài 3 câu hỏi.</p><p class="helper">${firstEncounter(paperTwo(), data.history).length}/200 câu chưa có trong lịch sử làm bài.</p>${b('second', 'Làm đề 02', 'btn', '', 'flag', data.active ? 'disabled' : '')}</section>
 <section class="panel section"><h2>Đề luyện 03 · 200 câu mới</h2><p class="helper">45 phút Nghe · 75 phút Đọc. Bộ câu hỏi và âm thanh biên soạn riêng, không lấy từ đề cũ. Giọng đọc tổng hợp; Phần 1 dùng hình minh họa thay ảnh chụp. Đây là đề luyện, không phải đề chính thức.</p><p class="helper">${firstEncounter(paperThreeIds(), data.history).length}/200 câu chưa có trong lịch sử làm bài.</p>${b('third', 'Làm đề 03', 'btn', '', 'flag', data.active ? 'disabled' : '')}</section>
 ${setGrid(stages, data, profile().path)}<div class="dashboard-bottom"><section class="panel"><div class="widget-head"><h2>${glyph('repeat')}Câu sai trong đề</h2>${a('exams/mistakes', 'Mở sổ', '', '')}</div><p class="helper">${n ? n + ' câu đang cần ôn. Làm đúng lại để đưa câu ra khỏi sổ.' : 'Câu trả lời sai sẽ được lưu ở đây cùng đáp án và lời giải.'}</p></section><section class="panel"><div class="widget-head"><h2>${glyph('chart')}Lịch sử làm đề</h2>${a('exams/history', 'Xem lịch sử', 'subtle-link')}</div>${data.history.length ? historyRow(data.history[0]) : '<p class="helper">Kết quả từng lần luyện sẽ xuất hiện sau khi cậu nộp bài.</p>'}</section></div>`;
}
function paperIds() {
  if (paper === 3) return paperThreeIds();
  if (paper === 2) return paperTwo();
  return [...baseBank.keys()];
}
function selectedIds() {
  return paperIds().filter((id) => partChoice.has(bank.get(id).g.part));
}
function partPage() {
  return (
    top('Chọn Part để luyện', 'Các câu cùng một hội thoại hoặc văn bản luôn đi cùng nhau.') +
    `<section class="panel"><div class="modes">${[1, 2, 3].map((n) => b('paper', 'Đề 0' + n, 'btn ' + (paper === n ? 'primary' : ''), n, '', `aria-pressed="${n === paper}"`)).join('')}</div>
 <div class="part-checks">${parts
   .slice(1)
   .map((name, i) => {
     const p = i + 1;
     return `<label class="part-check"><input type="checkbox" data-ex-part="${p}" ${partChoice.has(p) ? 'checked' : ''}><span><b>Part ${p} · ${name}</b><small>${paperIds().filter((id) => bank.get(id).g.part === p).length} câu</small></span></label>`;
   })
   .join(
     '',
   )}</div><div class="exam-config"><label>Giới hạn thời gian <select id="exam-limit">${[0, 5, 10, 15, 20, 30, 45, 60, 75, 120].map((v) => `<option value="${v}" ${v === timeChoice ? 'selected' : ''}>${v ? v + ' phút' : 'Không giới hạn'}</option>`).join('')}</select></label><div><span id="chosen-count">${selectedIds().length} câu đã chọn</span> ${b('custom', 'Bắt đầu luyện', 'btn primary', '', 'play', data.active || !partChoice.size ? 'disabled' : '')}</div></div>${data.active ? a('exams/run', 'Tiếp tục bài đang làm', 'subtle-link') : ''}</section>`
  );
}
function promptPane(item, review = false) {
  const g = item.g;
  if (g.part <= 4)
    return `<div class="exam-source">${g.image ? `<img class="exam-photo" src="${esc(g.image)}" alt="${esc(g.alt)}">` : ''}${groupAudio(g)}${review ? `<details><summary>Xem lời thoại</summary><p lang="en">${esc(g.stimulus)}</p></details>` : ''}</div>`;
  return g.stimulus
    ? `<section class="exam-source"><h3>Văn bản</h3><p lang="en">${esc(g.stimulus)}</p></section>`
    : '';
}
function confirmBox(a) {
  const listening = a.mode === 'full' && a.section === 'listening';
  const scope = sectionIds(a, bank),
    remaining = scope.filter((id) => a.answers[id] === undefined).length;
  return `<div class="exam-confirm" role="group" aria-label="Xác nhận nộp"><b>${listening ? 'Nộp phần Listening và chuyển sang Reading?' : 'Nộp bài luyện này?'}</b><p>${remaining ? 'Còn ' + remaining + ' câu chưa chọn đáp án. ' : 'Đã trả lời đủ. '}${listening ? 'Khi sang phần Reading, các đáp án Listening sẽ được khóa.' : 'Sau khi nộp, cậu có thể xem đáp án và giải thích.'}</p><div class="actions">${b('back', 'Tiếp tục làm')}${b('confirm', listening ? 'Chuyển sang Reading' : 'Xác nhận nộp', 'btn primary')}</div></div>`;
}
function run() {
  const a0 = data.active;
  if (!a0) return hub();
  const allowed = sectionIds(a0, bank),
    id = a0.ids[a0.pos],
    item = bank.get(id),
    { g, q } = item;
  const at = allowed.indexOf(id);
  return `<div class="exam-run-head"><div>${prevNav()}<h1>${esc(a0.title)}</h1><p>${a0.section === 'mixed' ? 'Buổi luyện' : a0.section === 'listening' ? 'Phần Listening' : 'Phần Reading'} · Đã trả lời ${nums(a0)}/${a0.ids.length}</p></div><div class="timer">${glyph('clock')}<strong id="exam-clock">${clock(a0.deadline ? a0.deadline - Date.now() : Date.now() - a0.start)}</strong><small>${a0.deadline ? 'Còn lại' : 'Đã làm'}</small></div></div><div class="exam-layout"><section class="panel exam-question"><div class="row-between"><span class="word-type">${g.audio ? 'Nghe chi tiết' : 'Part ' + g.part + ' · ' + parts[g.part]}</span>${b('flag', a0.flags[id] ? 'Đã đánh dấu' : 'Đánh dấu', 'btn flag-btn ' + (a0.flags[id] ? 'marked' : ''), '', 'flag', `aria-pressed="${!!a0.flags[id]}"`)}</div>${promptPane(item)}<p class="question-number">Câu ${Number(a0.pos) + 1} / ${a0.ids.length}</p><h2 lang="en">${esc(q.prompt)}</h2><div class="choices" role="group" aria-label="Chọn đáp án">${questionOrder(
    a0,
    item,
  )
    .map(
      (j, pos) =>
        `<button data-ex="choose" data-val="${j}" class="choice ${a0.answers[id] === j ? 'selected' : ''}" aria-pressed="${a0.answers[id] === j}"><b>${String.fromCharCode(65 + pos)}</b><span lang="en">${g.part <= 2 ? 'Phương án ' + String.fromCharCode(65 + j) : esc(q.choices[j])}</span></button>`,
    )
    .join(
      '',
    )}</div><div class="actions exam-actions">${b('prev', 'Câu trước', 'btn', '', '', at === 0 ? 'disabled' : '')}${at === allowed.length - 1 ? b('submit', a0.section === 'listening' ? 'Kết thúc Listening' : 'Nộp bài', 'btn primary') : b('next', 'Câu tiếp theo', 'btn primary')}</div></section><aside class="panel navigator"><div class="widget-head"><h2>Bảng câu hỏi</h2></div><div class="map-legend"><span>Đã chọn</span><span>Đánh dấu</span></div><div class="number-map">${allowed
    .map((x) => {
      const pos = a0.ids.indexOf(x);
      return b(
        'jump',
        String(pos + 1),
        'map-num ' +
          (a0.answers[x] !== undefined ? 'answered ' : '') +
          (a0.flags[x] ? 'marked ' : '') +
          (pos === a0.pos ? 'current' : ''),
        pos,
        '',
        `aria-label="Đến câu ${pos + 1}"`,
      );
    })
    .join(
      '',
    )}</div>${b('submit', a0.section === 'listening' ? 'Nộp phần Listening' : 'Nộp bài', 'btn submit', '', 'check')}<small>Bài làm được lưu tự động.</small></aside></div>${pending === 'submit' ? confirmBox(a0) : ''}`;
}
function reviewCard(item, answer, flagged = false, attempt) {
  const order = questionOrder(attempt, item);
  const { g, q, id } = item,
    correct = answerFor(attempt, item);
  const text = [g.stimulus, q.prompt, ...q.choices].join(' ').toLowerCase();
  const vs = words
    .map((w, i) => ({ w, i }))
    .filter(({ w }) =>
      (' ' + text.replace(/[^a-z -]/g, ' ') + ' ').includes(' ' + w.word.toLowerCase() + ' '),
    )
    .slice(0, 3);
  return `<article class="exam-review-card"><div class="row-between"><span class="word-type">${g.audio ? 'Part ' + g.part + ' · Nghe' : 'Part ' + g.part} · ${esc(q.tag)}</span>${flagged ? glyph('flag') : ''}</div><details><summary lang="en">${esc(q.prompt)} <span class="reader-label">· ${esc(g.title)}</span></summary>${promptPane(item, true)}<ol type="A" class="review-options">${order.map((i) => `<li class="${i === correct ? 'right' : i === answer ? 'miss' : ''}">${esc(q.choices[i])} ${i === correct ? '✓' : ''}</li>`).join('')}</ol></details><p class="review-answer">Cậu chọn <b>${answer === undefined ? 'bỏ trống' : String.fromCharCode(65 + order.indexOf(answer))}</b> · Đáp án <b>${String.fromCharCode(65 + order.indexOf(correct))}</b></p><p>${correct === q.answer ? esc(q.explanation) : 'Đáp án của lượt này khác lời giải hiện tại.'}</p>${vs.length ? `<div class="vocab-chips">Tra từ ${vs.map(({ w, i }) => a('word/' + i, w.word, 'word-type')).join(' ')}</div>` : ''}<label class="exam-note">Ghi chú của bạn<input data-ex-note="${esc(id)}" value="${esc(data.notes[id] || '')}" maxlength="1000" placeholder="Ghi lại điều dễ nhầm…"></label></article>`;
}
function reviewList(ids, renderItem) {
  const pageSize = 8,
    last = Math.max(0, Math.ceil(ids.length / pageSize) - 1);
  detailPage = Math.min(detailPage, last);
  return `<div class="review-list">${
    ids
      .slice(detailPage * pageSize, (detailPage + 1) * pageSize)
      .map(renderItem)
      .join('') || '<p class="helper">Chưa có câu trong mục này.</p>'
  }</div>${last ? `<div class="pagination">${b('review-page', 'Trang trước', 'btn', detailPage - 1, '', detailPage === 0 ? 'disabled' : '')}<span>${detailPage + 1} / ${last + 1}</span>${b('review-page', 'Trang sau', 'btn', detailPage + 1, '', detailPage === last ? 'disabled' : '')}</div>` : ''}`;
}
function reviewIds(a) {
  return a.ids.filter(
    (id) =>
      (!partFilter || bank.get(id).g.part === partFilter) &&
      (tab === 'all' || (tab === 'flag' ? a.flags[id] : outcome(a, bank.get(id)) === tab)),
  );
}
function result(id) {
  const a0 = data.history.find((x) => x.id === id);
  if (!a0) return history();
  const fresh = firstEncounter(a0.ids, data.history, a0);
  const freshCorrect = fresh.filter((id) => a0.answers[id] === answerFor(a0, bank.get(id))).length;
  const breakdown =
    a0.mode === 'full'
      ? `<section class="panel section"><h2 class="small-title">Câu gặp lần đầu</h2>
   <p>${fresh.length ? `Đúng <b>${freshCorrect}/${fresh.length}</b> câu mới · ${a0.ids.length - fresh.length} câu đã gặp.` : 'Bạn đã gặp toàn bộ câu hỏi trong các lượt trước.'}</p>
   <small>Dựa trên các bài đã nộp trước lượt này trong lịch sử hiện có. Câu bỏ trống cũng được tính là đã gặp.</small></section>`
      : '';
  const s = summarize(a0, bank);
  const filtered = reviewIds(a0);
  const partTabs = `<div class="actions">${[0, ...Object.keys(s.byPart).map(Number)].map((p) => b('by-part', p ? 'Part ' + p + ' · ' + s.byPart[p].correct + '/' + Object.values(s.byPart[p]).reduce((a, b) => a + b, 0) : 'Mọi phần', 'btn ' + (partFilter === p ? 'primary' : ''), p, '', `aria-pressed="${partFilter === p}"`)).join('')}</div>`;
  return (
    top('Kết quả làm bài', a0.title + ' · ' + date(a0.end)) +
    `<div class="result-metrics">${[
      [recordedScore(a0, s.correct) + '/' + a0.ids.length, 'Số câu đúng'],
      [s.wrong, 'Trả lời sai'],
      [s.blank, 'Bỏ trống'],
      [clock(a0.end - a0.start), 'Thời gian làm'],
    ]
      .map(([v, l]) => `<div class="panel metric"><b>${v}</b><span>${l}</span></div>`)
      .join(
        '',
      )}</div>${breakdown}${collection.exams.has(a0.mode) ? nextStep(a0, s) : ''}<section class="panel section"><h2 class="small-title">Kết quả từng phần</h2><div class="part-scores">${Object.entries(
      s.byPart,
    )
      .map(([p, d]) => {
        const n = d.correct + d.wrong + d.blank;
        return `<div><span>${p === '4' && collection.exams.has(a0.mode) ? 'Nghe chi tiết' : 'Part ' + p + ' · ' + parts[p]}</span><progress max="${n}" value="${d.correct}" aria-label="Tỷ lệ đúng Part ${p}"></progress><b>${d.correct}/${n}</b></div>`;
      })
      .join(
        '',
      )}</div><small data-exam-status="${esc(a0.id)}">${!a0.answerKey && recordedScore(a0, s.correct) !== s.correct ? 'Giữ điểm đã lưu. Phần chữa và số câu sai tham chiếu đáp án hiện hành vì lượt này không có bản khóa cũ.' : a0.verified ? 'Đã đối chiếu với đáp án trên máy chủ.' : 'Kết quả đã lưu; chưa xác minh độc lập trên máy chủ.'}</small></section><section class="panel section"><div class="widget-head"><h2>Chữa từng câu</h2>${a('exams/mistakes', 'Câu sai trong đề', 'subtle-link', 'repeat')}</div>${partTabs}<div class="tabs">${Object.entries(
      labels,
    )
      .map(([key, label]) => b('filter', label, 'tab ' + (tab === key ? 'chosen' : ''), key))
      .join(
        '',
      )}</div><div class="actions">${b('practice-filter', 'Luyện lại ' + filtered.length + ' câu đang lọc', 'btn primary', a0.id, 'repeat', data.active || !filtered.length ? 'disabled' : '')}</div>${reviewList(filtered, (id) => reviewCard(bank.get(id), a0.answers[id], a0.flags[id], a0))}</section>`
  );
}
function mistakes(scope) {
  const selection = mistakesFor(data.mistakes, bank, scope);
  const { ids, retry, counts, label } = selection;
  const periods = examWeeks(data.history, bank, selection.key);
  return (
    top(
      'Câu sai trong đề TOEIC',
      'Gồm các câu trả lời sai khi nộp đề. Nghe gồm Part 1–4, Đọc gồm Part 5–7.',
    ) +
    a('today/toeic/book', 'Mở sổ ôn của buổi học', 'subtle-link', 'book') +
    reviewHeader(selection, periods) +
    `<section class="panel section"><div class="widget-head"><h2>${label} · ${ids.length} câu cần sửa</h2>
      ${ids.length ? b('retry-wrong', 'Luyện lại ' + retry.length + ' câu', 'btn primary', '', 'repeat', data.active ? 'disabled' : '') : ''}</div>
      ${ids.length > retry.length ? '<p class="helper">Mỗi lượt gồm 20 câu sai gần nhất trong nhóm đã chọn.</p>' : ''}
      ${!ids.length ? (counts.all ? '<p class="helper">Nhóm này đã hết câu cần sửa.</p>' + a('exams/mistakes', 'Xem tất cả câu cần sửa', 'subtle-link') : '<p class="helper">Bạn không còn câu sai cần ôn. Để làm lại câu bỏ trống, hãy mở kết quả của từng đề.</p>' + a('exams/history', 'Xem lịch sử làm đề', 'subtle-link')) : ''}
      ${data.active ? a('exams/run', 'Tiếp tục bài đang làm', 'subtle-link') : ''}${
        ids.length
          ? reviewList(ids, (id) =>
              reviewCard(
                bank.get(id),
                data.mistakes[id].answer,
                false,
                data.history.find((a) => a.end === data.mistakes[id].last && a.ids.includes(id)),
              ),
            )
          : ''
      }</section>`
  );
}
function history(requested = 0) {
  const pageSize = 20,
    last = Math.max(0, Math.ceil(data.history.length / pageSize) - 1);
  const page = Math.max(
    0,
    Math.min(last, Number.isSafeInteger(Number(requested)) ? Number(requested) : 0),
  );
  const rows = data.history.slice(page * pageSize, (page + 1) * pageSize);
  const links = last
    ? `<div class="pagination">${page ? a('exams/history/' + (page - 1), 'Trang trước') : ''}
   <span>${page + 1} / ${last + 1}</span>${page < last ? a('exams/history/' + (page + 1), 'Trang sau') : ''}</div>`
    : '';
  return (
    top('Lịch sử làm đề', 'Kết quả từng lần nộp bài, kèm đáp án, lời giải và thống kê theo Part.') +
    `<section class="panel">${rows.map(historyRow).join('') || '<p class="helper">Cậu chưa nộp bài luyện nào.</p>'}${links}</section>`
  );
}
export function examPage(route) {
  if (!bank) {
    loadBank();
    return `<div class="panel empty">${loadError ? esc(loadError) + ' ' + b('reload', 'Thử lại') : 'Đang mở phòng luyện đề…'}</div>`;
  }
  syncTime();
  switch (route[1]) {
    case 'set':
      return collection.exams.has(route[2]) ? setPage(collection.exams.get(route[2]), data) : hub();
    case 'run':
      return run();
    case 'parts':
      return partPage();
    case 'history':
      return history(route[2]);
    case 'mistakes':
      return mistakes(route[2]);
    case 'result':
      return result(route[2]);
    default:
      return hub();
  }
}
export function examPromo() {
  return `<section class="exam-promo"><div>${sprite('reading', 47)}<div><h2>Phòng luyện đề</h2><p>12 đề theo trình độ, đề 200 câu và sổ câu sai.</p></div></div>${a('exams', 'Vào luyện đề', 'btn', 'flag')}</section>`;
}
function updateRun() {
  const old = document.querySelector('.exam-source audio'),
    src = old?.getAttribute('src'),
    time = old?.currentTime,
    playing = old && !old.paused;
  redraw();
  const el = document.querySelector('.exam-source audio');
  if (el && el.getAttribute('src') === src && time > 0) {
    el.currentTime = time;
    if (playing) el.play().catch(() => {});
  }
}
document.addEventListener('change', (e) => {
  if (e.target.matches('[data-ex-part]')) {
    const p = Number(e.target.dataset.exPart);
    if (e.target.checked) partChoice.add(p);
    else partChoice.delete(p);
    redraw();
  }
  if (e.target.id === 'exam-limit') timeChoice = Number(e.target.value);
});
document.addEventListener('input', (e) => {
  if (e.target.matches('[data-ex-note]')) {
    data.notes[e.target.dataset.exNote] = e.target.value;
    write();
  }
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-ex]');
  if (!el || el.disabled) return;
  const cmd = el.dataset.ex,
    v = el.dataset.val;
  if (cmd === 'reload') {
    loadError = '';
    redraw();
    return;
  }
  if (!bank) return;
  if (syncTime()) {
    redraw();
    return;
  }
  const a0 = data.active;
  if (cmd === 'resume-draft') {
    const drafts = data.drafts || [],
      next = drafts.find((draft) => draft.id === v);
    if (!next) return;
    data.drafts = drafts.filter((draft) => draft.id !== v);
    if (data.active) data.drafts.push(data.active);
    if (!data.drafts.length) delete data.drafts;
    data.active = next;
    write();
    pending = '';
    location.hash = 'exams/run';
    return;
  }
  if (cmd === 'set') {
    const set = collection.exams.get(v);
    if (set) return start(set.ids, set.title, set.id, v === 'placement' ? 12 : 15);
  }
  if (cmd === 'mini')
    return start(miniIds(groups, baseBank, data.mini), 'Đề rút gọn ' + (data.mini + 1), 'mini', 20);
  if (cmd === 'second') return start(paperTwo(), 'Đề luyện 02', 'full', 45);
  if (cmd === 'third') return start(paperThreeIds(), 'Đề luyện 03', 'full', 45);
  if (cmd === 'full') return start([...baseBank.keys()], 'Đề tổng hợp 01', 'full', 45);
  if (cmd === 'paper') {
    paper = Number(v);
    redraw();
    return;
  }
  if (cmd === 'by-part') {
    partFilter = Number(v);
    detailPage = 0;
    redraw();
    return;
  }
  if (cmd === 'practice-filter') {
    const previous = data.history.find((a) => a.id === v);
    if (previous)
      return start(
        reviewIds(previous),
        'Ôn ' + (partFilter ? 'Part ' + partFilter + ' · ' : '') + labels[tab],
        'retry',
        0,
      );
    return;
  }
  if (cmd === 'custom')
    return start(
      selectedIds(),
      'Đề 0' + paper + ' · Luyện Part ' + [...partChoice].sort().join(', '),
      'custom',
      timeChoice,
    );
  if (cmd === 'retry-wrong') {
    const { retry, label } = mistakesFor(data.mistakes, bank, strip()[2]);
    return start(retry, 'Ôn câu sai trong đề · ' + label, 'retry', 0);
  }
  if (cmd === 'filter') {
    tab = v;
    detailPage = 0;
    redraw();
    return;
  }
  if (cmd === 'review-page') {
    detailPage = Math.max(0, Number(v));
    redraw();
    document.querySelector('.review-list')?.scrollIntoView({ block: 'start' });
    return;
  }
  if (!a0) return;
  const id = a0.ids[a0.pos];
  if (cmd === 'choose') {
    a0.answers[id] = Number(v);
    write();
    document.querySelectorAll('[data-ex="choose"]').forEach((o) => {
      const selected = o.dataset.val === v;
      o.classList.toggle('selected', selected);
      o.setAttribute('aria-pressed', String(selected));
    });
    document.querySelector('.map-num.current')?.classList.add('answered');
    const sub = document.querySelector('.exam-run-head p');
    if (sub)
      sub.textContent = sub.textContent.replace(
        /Đã trả lời.*/,
        'Đã trả lời ' + nums(a0) + '/' + a0.ids.length,
      );
    return;
  }
  if (cmd === 'flag') {
    a0.flags[id] = !a0.flags[id];
    write();
    const marked = a0.flags[id];
    el.classList.toggle('marked', marked);
    el.setAttribute('aria-pressed', String(marked));
    el.innerHTML = glyph('flag') + (marked ? 'Đã đánh dấu' : 'Đánh dấu');
    document.querySelector('.map-num.current')?.classList.toggle('marked', marked);
    return;
  }
  if (cmd === 'submit') {
    pending = 'submit';
    updateRun();
    document.querySelector('.exam-confirm')?.scrollIntoView({ block: 'center' });
    return;
  }
  if (cmd === 'back') {
    pending = '';
    updateRun();
    return;
  }
  if (cmd === 'confirm') {
    if (a0.section === 'listening') {
      moveToReading(a0, bank, Date.now());
      pending = '';
      write();
      redraw();
      window.scrollTo(0, 0);
    } else {
      finish(a0);
      location.hash = 'exams/result/' + a0.id;
    }
    return;
  }
  const allowed = sectionIds(a0, bank),
    idx = allowed.indexOf(id);
  let next =
    cmd === 'jump'
      ? a0.ids[Number(v)]
      : cmd === 'prev'
        ? allowed[idx - 1]
        : cmd === 'next'
          ? allowed[idx + 1]
          : undefined;
  if (next && allowed.includes(next)) {
    a0.pos = a0.ids.indexOf(next);
    pending = '';
    write();
    updateRun();
    window.scrollTo(0, 0);
  }
});
