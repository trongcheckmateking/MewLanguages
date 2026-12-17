import { readDoc, profile } from './features/account/account.js';
import { courses, levelOf } from './course.mjs';
import { scoreSize } from './features/curriculum/curriculum-model.mjs';
import { label, stages } from './goals-model.mjs';
import { rewardSummary } from './features/rewards/rewards-model.mjs';
import { dayKey, icon, esc } from './ui.js';

// Landing screens only need summaries. Leave exercises and interactive views lazy.
export function dayBoard(
  days = readDoc('study')?.days,
  today = dayKey(),
  rewards = readDoc('rewards'),
) {
  const { completed, goal, quests, todayXp, level, coins, ready } = rewardSummary(
    days,
    today,
    rewards,
  );
  const pending = quests.find((q) => !q.done);
  const task = !pending
    ? 'Đã xong cả ba nhiệm vụ!'
    : pending.id === 'start'
      ? 'Hoàn thành một hoạt động'
      : pending.id === 'challenge'
        ? 'Hoàn thành một thử thách'
        : `Thêm ${pending.target - pending.current} hoạt động khác`;
  const action = ready ? `Nhận ${ready} phần thưởng` : pending ? 'Xem nhiệm vụ' : 'Ghé thăm Mew';
  const progress = Math.round((100 * completed) / goal);
  return `<a class="day-board${ready ? ' day-claim' : ''}" href="#pet">
   <div class="day-heading"><h2>Nhiệm vụ hôm nay</h2><span>${todayXp} XP</span></div>
   <div class="day-center">
     <span class="day-meter">
       <svg viewBox="0 0 64 64" aria-hidden="true">
         <circle cx="32" cy="32" r="28"/>
         ${progress ? `<circle class="day-fill" cx="32" cy="32" r="28" pathLength="100" stroke-dasharray="${progress} 100"/>` : ''}
       </svg>
       <b>${completed}/${goal}</b>
     </span>
     <div><strong>${task}</strong><small>Mew cấp ${level} · ${coins} xu</small></div>
   </div>
   <span class="day-action">${action}${icon('arrow')}</span>
 </a>`;
}

// Keep the room in the learner's current course. A paused round at another
// level can still be resumed directly from the dashboard.
export function courseState(track, p, goal, curriculum = {}, resume = false) {
  const level = track === 'chess' ? goal?.start || 'ch0' : levelOf(p, track);
  const paused =
    resume &&
    stages(track)
      .filter((l) => curriculum?.[l.id]?.run)
      .sort((a, b) => curriculum[b.id].at - curriculum[a.id].at)[0];
  const id = paused?.id || level,
    row = curriculum?.[id],
    run = row?.run;
  const title =
    (track === 'hsk' ? '' : (track === 'chess' ? 'Cờ vua' : courses[track].title) + ' · ') +
    label(track, id);
  const status = run
    ? `Đã trả lời ${run.answers.length}/${run.review ? row.wrong.length : scoreSize} câu`
    : row?.wrong?.length
      ? `Ôn ${row.wrong.length} câu sai`
      : row?.attempts
        ? `Tốt nhất ${row.best}/${scoreSize}`
        : `${scoreSize} câu luyện tập`;
  return { title, status, href: 'curriculum/' + track + (paused ? '/' + id : ''), paused: !!run };
}

function link([url, g, title, detail]) {
  return `<a href="#${esc(url)}"><span class="launch-symbol">${icon(g)}</span>
   <span><b>${esc(title)}</b><small>${esc(detail)}</small></span>${icon('arrow')}</a>`;
}

export function courseTools(track, activity) {
  const goals = readDoc('goals')?.[track],
    p = profile();
  const { title, status, paused, href } = courseState(
    track,
    p,
    goals,
    readDoc('curriculum'),
    !!activity,
  );
  const entries = [
    [
      href,
      'book',
      activity && paused ? 'Tiếp tục bài học' : 'Chương trình học',
      title + ' · ' + status,
    ],
    [
      'mentor/' + track,
      'chat',
      'Gia sư Mew',
      `Gợi ý cho ${goals?.minutes || p.minutes} phút hôm nay`,
    ],
  ];
  if (activity) entries.push(activity);
  return `<nav class="launch-row${activity ? ' launch-three' : ''}" aria-label="${activity ? 'Luyện tập hôm nay' : 'Bài học và gia sư'}">${entries.map(link).join('')}</nav>`;
}

export function communityLink() {
  return `<a class="club-invite" href="#community">
   <svg viewBox="0 0 72 52" fill="none" aria-hidden="true">
     <path d="M35 36h14l9 8v-8a9 9 0 0 0 9-9v-5a9 9 0 0 0-9-9H35a9 9 0 0 0-9 9v5a9 9 0 0 0 9 9Z" fill="var(--surface)" stroke="currentColor" stroke-width="2.6"/>
     <path d="M14 32v9l12-9h11a9 9 0 0 0 9-9v-9a9 9 0 0 0-9-9H13a9 9 0 0 0-9 9v9a9 9 0 0 0 10 9Z" fill="currentColor"/>
     <path d="M15 17v1m20-1v1m-14 2c1 4 7 4 8 0" stroke="var(--surface)" stroke-width="3" stroke-linecap="round"/>
   </svg>
   <span><b>Cộng đồng Mew</b><small>Tạo nhóm học riêng và chinh phục mục tiêu tuần cùng bạn bè.</small></span>
   <span class="club-more">Vào cộng đồng ${icon('arrow')}</span>
 </a>`;
}
