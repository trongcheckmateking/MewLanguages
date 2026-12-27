import { dayKey, esc, icon } from '../../ui.js';
import { readDoc } from '../account/account.js';
import { recap } from './store.js';
import { subjects, currentRun, dueItems, summary } from './schedule.mjs';
export function preferredTrack(d, day, focus) {
  const recent = Object.keys(d.runs)
    .filter((t) => d.runs[t].day === day)
    .sort((a, b) => d.runs[b].at - d.runs[a].at);
  return recent.find((t) => currentRun(d, t, day)) || recent[0] || focus;
}
export function dailyLink(focus, minutes) {
  const day = dayKey(),
    d = recap(),
    t = preferredTrack(d, day, focus);
  const run = currentRun(d, t, day),
    due = dueItems(d, t, day).length;
  const stats = summary(d, t);
  const mins = run?.minutes || readDoc('goals')?.[t]?.minutes || minutes;
  const action = run ? 'Học tiếp · ' + run.picks.length + '/' + run.ids.length : 'Buổi học hôm nay';
  const target = run ? 'today/' + t + '/run' : 'today/' + t;
  const desc = due
    ? due + ' câu đến hạn'
    : stats.total
      ? 'Ôn đúng lịch · Luyện câu mới'
      : 'Luyện theo trình độ của bạn';
  return `<nav class="daily-entry" aria-label="Buổi học cá nhân">
  <a href="#${target}"><i>${icon('play')}</i><span><strong>${action}</strong><small>${esc(subjects[t])} · ${mins} phút</small></span></a>
  <a href="#today/${t}/book"><i>${icon('book')}</i><span><strong>Sổ ôn tập</strong><small>${stats.errors ? stats.errors + ' câu cần sửa' : desc}</small></span></a>
  <a href="#today/${t}/stats"><i>${icon('chart')}</i><span><strong>Phân tích</strong><small>${stats.tries ? stats.hits + '/' + stats.tries + ' lượt trả lời đúng' : 'Xem 7 ngày gần đây'}</small></span></a>
  </nav>`;
}
