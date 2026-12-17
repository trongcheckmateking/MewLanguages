import { esc, icon, dayKey } from './ui.js';
import { pendingDrafts, examSummary, goalSummary, timeLeft } from './return-point.js';
import { focusNames } from './features/mentor/mentor-model.mjs';
function otherWork(rows) {
  if (!rows.length) return '';
  const links = rows
    .map(
      (row) => `<a class="pending-link" href="#${esc(row.href)}">
    <span>${icon(row.href.startsWith('talk/') ? 'chat' : row.href.startsWith('exams/') ? 'flag' : 'target')}</span>
    <div><b>${esc(row.title)}</b><small>${esc(row.detail)}</small></div>${icon('arrow')}</a>`,
    )
    .join('');
  const label = rows.some((r) => r.done)
    ? rows.every((r) => r.done)
      ? 'Kết quả đầu vào'
      : 'Bài đang dở và kết quả'
    : 'Bài đang dở';
  if (rows.length === 1)
    return `<section class="pending-study" aria-label="${label}">${links}</section>`;
  return `<details class="pending-study"><summary>${icon('history')}${label} <span>${rows.length}</span></summary><div>${links}</div></details>`;
}
export function studyCard(
  p,
  goals,
  active,
  step,
  last,
  legacy,
  chinese,
  level,
  now = Date.now(),
  store,
  diagnostics,
) {
  const exam = examSummary(active, now),
    rows = store ? pendingDrafts(p, goals, store, diagnostics) : [];
  const draft = rows.find((row) => row.selected);
  const scheduled = goalSummary(goals, step?.track || p.track, dayKey());
  const draftFirst = draft && (!step || draft.at >= step.time || last?.done);
  const examFirst =
    !!exam &&
    (!!exam.until || (!draftFirst && (!last || last.done || step?.route === 'exams/run')));
  const hero = examFirst
    ? exam
    : draftFirst
      ? draft
      : last
        ? { ...last, href: 'resume/0', t: step.track }
        : legacy
          ? { title: 'Ôn tập từ vựng', detail: level, href: chinese.url, t: 'hsk' }
          : null;
  const greeting = p.name ? 'Chào ' + p.name + '!' : 'Hôm nay học gì?';
  const current = hero === exam && !!exam;
  const others = rows.filter((row) => row !== hero);
  if (exam && !current)
    others.unshift({
      ...exam,
      detail: exam.detail + ' · ' + exam.progress + '/' + exam.count + ' câu',
    });
  const caption = current
    ? exam.expired
      ? 'Đã hết thời gian làm bài.'
      : 'Đã trả lời ' +
        exam.progress +
        '/' +
        exam.count +
        ' câu' +
        (exam.until ? ' · Đồng hồ vẫn chạy.' : '')
    : hero === draft && draft
      ? 'Tiếp tục từ bản nháp trong thẻ này.'
      : hero?.done
        ? 'Xem lại cách giải hoặc luyện lại câu sai.'
        : hero
          ? legacy
            ? chinese.title
            : 'Quay lại bài gần nhất của bạn.'
          : 'Khởi động với một bài học ngắn theo chủ đề.';
  const clock =
    current && exam.until && !exam.expired
      ? `<time class="exam-counter" data-home-clock>${timeLeft(exam.until - now)}</time>`
      : '';
  const bar = current
    ? `<progress class="exam-count-bar" value="${exam.progress}" max="${exam.count}" aria-label="Số câu đã trả lời"></progress>`
    : '';
  const action = current
    ? exam.expired
      ? 'Xem kết quả'
      : 'Tiếp tục đề'
    : hero
      ? hero.done
        ? 'Xem kết quả'
        : 'Học tiếp'
      : 'Học nhanh';
  const copy = `<div class="hero-copy"><p class="hero-kicker">${icon(current ? 'clock' : hero ? 'route' : 'clock')}${esc(hero?.detail || '5 phút cùng Mew')} ${clock}</p>
  <h1>${esc(hero?.title || greeting)}</h1><p>${esc(caption)}</p>${bar}
  <a class="hero-play" href="#${esc(hero?.href || 'quick')}">${icon('play')}${action}</a></div>`;
  const strip = scheduled
    ? `<section class="study-strip">
   <a class="study-link" href="#goals/${scheduled.t}"><i class="study-mark">${icon('calendar')}</i>
   <span><strong>${scheduled.schedule} · ${esc(scheduled.title)}</strong>
   <small>${scheduled.minutes} phút mỗi buổi${goals[scheduled.t].focus === 'auto' ? '' : ' · ' + focusNames[goals[scheduled.t].focus]} · Xem lịch</small></span></a>
   <a class="btn" href="#goals">Mọi mục tiêu</a></section>`
    : `<a class="ac-banner" href="#goals"><span>${icon('target')}<strong>Bắt đầu từ đâu?</strong></span><span>Chọn trình độ hoặc kiểm tra nhanh</span></a>`;
  return { copy, strip, hero, paused: otherWork(others), focus: hero?.t || p.track };
}
