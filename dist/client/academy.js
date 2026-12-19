import { hasStudyDay } from './features/study-progress/calendar.mjs';
import {
  tabStore,
  profile,
  signedIn,
  readDoc,
  saveDoc,
  localMode,
  keptOnDevice,
  keepPlacement,
} from './features/account/account.js';
import { icon, esc, dayKey, toast } from './ui.js';
import { tracks, focusNames, options, emptyMemory } from './features/mentor/mentor-model.mjs';
import { personalPlan as dailyPlan } from './features/mentor/mentor-practice.mjs';
import { choose, levelOf, canChoose } from './course.mjs';
import { placement, weekly, terms } from './placement.mjs';
import {
  stages,
  stageIndex,
  validTrack,
  goalLevel,
  label,
  diagnosticAdvice,
  scoreSet,
  validGoals,
  validDiagnostics,
  schedule,
} from './goals-model.mjs';
import { checkSlot, readyCheck } from './return-point.js';
import { stopVoice } from './media.js';

const week = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const methods = {
  mixed: 'Kết hợp',
  listen: 'Nghe trước',
  read: 'Đọc trước',
  apply: 'Thực hành trước',
};
const weakLabel = {
  vocab: 'Từ vựng',
  listen: 'Nghe hiểu',
  context: 'Hiểu ngữ cảnh',
  chess: 'Tư duy cờ',
};
const link = (url, title, strong = false) =>
  `<a class="btn ${strong ? 'primary' : ''}" href="#${url}">${title}</a>`;
const list = (pairs, value) =>
  pairs
    .map(([k, n]) => `<option value="${k}" ${k === value ? 'selected' : ''}>${n}</option>`)
    .join('');
const docs = () =>
  Object.fromEntries(
    [
      'study',
      'languages',
      'feedback',
      'mentor',
      'journey',
      'hsk',
      'exams',
      'chess',
      'sentences',
      'goals',
      'diagnostics',
      'curriculum',
      'aptis',
    ].map((k) => [k, readDoc(k)]),
  );
const resultFor = (t) => {
  const r = readDoc('diagnostics')?.[t];
  return r && validDiagnostics({ [t]: r }) ? r : null;
};
const entryName = (t) =>
  t === 'toeic' ? 'Đọc và ngữ pháp · 10 câu, không tính giờ' : 'Kiểm tra đầu vào';
const goals = () => readDoc('goals') || {};
const header = (title, sub = 'MEW') => `<header><small>${sub}</small><h1>${title}</h1></header>`;
const routeHome = (t) =>
  t === 'chess' ? 'chess' : 'learn/' + (t === 'hsk' ? 'zh' : t === 'jlpt' ? 'ja' : 'en');
const getLevel = (t) => (t === 'chess' ? 'ch0' : levelOf(profile(), t));

function card(t) {
  if (t === 'aptis')
    return `<a class="panel ac-subject" href="#keys">${icon('book')}<span><b>Aptis Key</b><small>Reading · Listening · Speaking · Writing</small></span>${icon('arrow')}</a>`;
  const g = goals()[t];
  return `<a class="panel ac-subject" href="#goals/${t}">${icon(t === 'chess' ? 'chess' : 'target')}<span><b>${tracks[t]}</b><small>${g ? label(t, g.start) + ' → ' + (t === 'toeic' ? g.target : label(t, g.target)) + ' · ' + g.minutes + ' phút' : 'Tạo lịch học riêng'}</small></span><strong>→</strong></a>`;
}
function standard(t) {
  const start = getLevel(t);
  return {
    start,
    target: t === 'toeic' ? Math.max(650, Number(start.slice(1)) + 100) : stages(t).at(-1).id,
    days: [1, 2, 3, 4, 5],
    minutes: profile().minutes,
    by: '',
    method: 'mixed',
    focus: readDoc('mentor')?.[t]?.focus || 'auto',
    round: 0,
    reports: [],
    at: 0,
  };
}
function persist(t, v, apply = false) {
  const data = { ...goals(), [t]: { ...v, at: Date.now() } };
  if (!validGoals(data)) {
    toast('Hãy chọn ngày học và mục tiêu bằng hoặc cao hơn mốc bắt đầu.');
    return false;
  }
  saveDoc('goals', data);
  if (apply) {
    const p = profile(),
      d = readDoc('mentor') || {};
    saveDoc('plan', { ...(t === 'chess' ? p : choose(p, t, v.start)), minutes: v.minutes });
    saveDoc('mentor', { ...d, [t]: { ...(d[t] || emptyMemory()), focus: v.focus } });
  }
  return true;
}
function goalForm(el, t, g) {
  const chess = t === 'chess',
    levels = stages(t).map((x) => [x.id, x.name]);
  el.innerHTML =
    header('Lập lịch cho riêng bạn', tracks[t]) +
    `<div class="ac-split">
 <form class="panel ac-form">
 <label>Hiện tại<select name="start">${list(levels, g.start)}</select></label>
 <label>Mục tiêu ${t === 'toeic' ? 'Nghe + Đọc<input required name="target" type="number" min="10" max="990" step="5" value="' + g.target + '">' : '<select name="target">' + list(levels, g.target) + '</select>'}</label>
 <label>Ngày dự kiến · tùy chọn<input type="date" name="by" min="${dayKey()}" value="${g.by}"></label>
 <label>Thời gian mỗi buổi<select name="minutes">${list(
   [15, 30, 45].map((n) => [n, n + ' phút']),
   g.minutes,
 )}</select></label>
 <label>Muốn cải thiện<select name="focus">${list(
   options(t).map((k) => [k, focusNames[k]]),
   g.focus,
 )}</select></label>
 <label>Thích học theo cách<select name="method">${list(
   Object.entries(methods).filter(([k]) => !chess || ['mixed', 'apply'].includes(k)),
   g.method,
 )}</select></label>
 <fieldset><legend>Ngày học trong tuần</legend><div class="ac-week">${[1, 2, 3, 4, 5, 6, 0].map((n) => `<label><input name="days" type="checkbox" value="${n}" ${g.days.includes(n) ? 'checked' : ''}><span>${week[n]}</span></label>`).join('')}</div></fieldset>
 <div class="actions"><button class="btn primary">Lưu lịch học</button>${link(goals()[t] ? 'goals/' + t : routeHome(t), 'Bỏ qua')}</div></form>
 <aside class="panel ac-tint">${icon('chart')}<h2>Chưa rõ trình độ?</h2><p>Thử ${stages(t).length * 2} câu trước khi điền. Mew gợi ý điểm bắt đầu, bạn quyết định có áp dụng hay không.</p>${link('checkup/' + t, resultFor(t) ? 'Xem lại · ' + entryName(t) : entryName(t))}
 <p>${signedIn() ? 'Lưu theo tài khoản của bạn.' : 'Đăng nhập để đồng bộ giữa các thiết bị.'} Bạn vẫn có thể học ngay khi bỏ qua khảo sát.</p></aside></div>`;
  el.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const form = new FormData(e.target),
      v = { ...g, ...Object.fromEntries(form) };
    v.minutes = +v.minutes;
    v.days = form.getAll('days').map(Number);
    if (t === 'toeic') v.target = +v.target;
    if (persist(t, v, true)) {
      if (location.hash === '#goals/' + t) showPlan(el, t);
      else location.hash = 'goals/' + t;
    }
  };
}
function showPlan(el, t) {
  const g = goals()[t],
    today = dayKey(),
    { week: calendar, sessions, days } = schedule(g, today),
    chess = t === 'chess';
  const p = { ...(chess ? profile() : choose(profile(), t, g.start)), minutes: g.minutes },
    d = docs();
  d.mentor = { ...d.mentor, [t]: { ...(d.mentor?.[t] || emptyMemory()), focus: g.focus } };
  const tasks = dailyPlan(t, p, d, today).tasks;
  const last = g.reports.find((r) => r.kind === 'weekly' && r.stage === g.start);
  const next = stages(t)[stageIndex(t, g.start) + 1],
    promote =
      last &&
      last.score / last.count >= 0.8 &&
      next &&
      stageIndex(t, next.id) <= stageIndex(t, goalLevel(t, g.target));
  const main = chess
    ? g.start === 'ch2'
      ? 'endgame/chess'
      : g.start === 'ch1'
        ? 'sprint/capture'
        : g.method === 'apply'
          ? 'board'
          : tasks[0].url
    : last?.weak === 'listen' || g.method === 'listen'
      ? 'sentences/' + g.start
      : g.method === 'apply'
        ? 'talk/' + t
        : g.method === 'read'
          ? 'vocab'
          : tasks[0].url;
  const active = (k) => hasStudyDay(d.study?.days?.[k], t) || !!d.mentor[t].days?.[k]?.length;
  el.innerHTML =
    header(
      label(t, g.start) + ' → ' + (t === 'toeic' ? g.target : label(t, g.target)),
      tracks[t] + ' · ' + g.minutes + ' phút mỗi buổi',
    ) +
    `<section class="panel ac-tint">
 <div class="ac-line"><h2>${!days ? 'Đến lúc đặt lịch mới' : calendar[0].on ? 'Hôm nay học gì?' : 'Hôm nay bạn có thể nghỉ'}</h2>${link('goals/' + t + '/edit', 'Sửa lịch')}</div>
 <p>${sessions} buổi ${g.by ? 'đến ' + g.by.split('-').reverse().join('/') : 'trong 4 tuần tới'} · ${sessions * g.minutes} phút dự kiến · ${focusNames[g.focus]}</p>
 <div class="ac-week">${calendar
   .map((v) => {
     const done = active(v.day);
     return `<div class="${v.on ? 'ac-on' : ''}" aria-label="${v.day} · ${done ? 'Đã học' : 'Chưa học'}"><small>${week[v.wd]}</small><b>${done ? '✓' : v.day.slice(8)}</b></div>`;
   })
   .join('')}</div>
 <div class="actions">${link(main, 'Bắt đầu buổi học', true)}${link('checkup/' + t + '/weekly', 'Ôn và kiểm tra tuần')}${link('mentor/' + t, 'Gặp gia sư')}</div></section>
 <div class="ac-split"><section class="panel"><h2>Ba việc cho buổi này</h2>${tasks.map((q) => `<a class="ac-task" href="#${q.url}"><b>${q.checked ? '✓ ' : ''}${esc(q.title)} · ${q.minutes} phút</b><small>${esc(q.detail)}</small></a>`).join('')}
 <div class="actions">${link(chess ? 'endgame/chess' : 'talk/' + t, chess ? 'Tàn cuộc' : 'Nói và viết')}${link('arena/' + t, 'Phòng hai người')}</div></section>
 <section class="panel"><h2>Kiểm tra gần đây</h2>${
   g.reports.length
     ? g.reports
         .slice(0, 5)
         .map(
           (r) =>
             `<p>${r.day.slice(5)} · ${r.kind === 'check' ? 'Đầu vào' : label(t, r.stage)} <b>${r.score}/${r.count}</b>${r.weak ? '<small>Ôn thêm · ' + weakLabel[r.weak] + '</small>' : ''}</p>`,
         )
         .join('')
     : '<p>Hãy làm bài đầu tiên để biết phần cần ôn.</p>'
 }
 ${promote ? `<button class="btn primary" data-next>Thử mốc ${next.name}</button>` : ''} ${link('checkup/' + t, resultFor(t) ? 'Xem lại · ' + entryName(t) : entryName(t))}</section></div>`;
  const activate = () => persist(t, g, true);
  el.querySelectorAll('a:not([href^="#goals/"]):not([href^="#checkup/"])').forEach((a) =>
    a.addEventListener('click', activate),
  );
  const up = el.querySelector('[data-next]');
  if (up)
    up.onclick = () => {
      if (persist(t, { ...g, start: next.id }, true)) showPlan(el, t);
    };
}
async function checkup(el, t, isWeek, log, words, restart = false, requested = null) {
  const current = goals()[t] || standard(t);
  const l = !goals()[t] && requested && canChoose(t, requested) ? requested : current.start;
  const g = l === current.start ? current : { ...current, start: l };
  const han =
    t === 'hsk' && isWeek
      ? await (await fetch('/data/hsk/v' + (l === '7-9' ? 7 : l) + '.json')).json()
      : [];
  const slot = checkSlot(tabStore(), t, isWeek, l),
    v = slot.read(),
    valid = readyCheck(v, g, isWeek);
  const last = !isWeek && !restart && resultFor(t);
  const draft = valid && (!last || v.at > last.at);
  const seed = draft ? v.seed : (last?.seed ?? Math.floor(Math.random() * 3));
  const qs = isWeek ? weekly(t, l, g.round, terms(t, l, words, han), g.method) : placement(t, seed);
  const resume =
    draft &&
    v.votes.length <= qs.length &&
    v.votes.every((choice, i) => choice < qs[i].answers.length);
  const votes = resume ? v.votes : last ? [...last.votes] : [],
    title = isWeek ? 'Kiểm tra tuần' : entryName(t),
    locale = t === 'jlpt' ? 'ja-JP' : t === 'hsk' ? 'zh-CN' : 'en-US';
  let saved = resume || !!last;
  const writeResult = () => slot.put({ level: l, round: g.round, method: g.method, seed, votes });
  if (v && !resume) slot.remove();
  const draw = () => {
    const i = votes.length,
      q = qs[i];
    if (!q) return finish(false);
    el.innerHTML =
      header(title, tracks[t] + ' · Câu ' + (i + 1) + ' / ' + qs.length) +
      `<section class="panel ac-question"><progress value="${i}" max="${qs.length}" aria-label="Tiến độ làm bài"></progress>
    <h2 tabindex="-1" data-ask>${esc(q.ask)}</h2>${q.sound ? `<button class="btn" data-voice="${locale}" data-text="${esc(q.sound)}">${icon('volume')} Nghe từ</button><details><summary>Không có giọng đọc?</summary>${esc(q.sound)}</details>` : ''}
    ${q.answers.map((a, j) => `<button class="ac-choice" data-pick="${j}"><strong>${'ABCD'[j]}</strong>${esc(a)}</button>`).join('')}
    <div class="ac-line"><button class="btn" data-pick="-1">Chưa biết</button>${link('goals/' + t, saved ? 'Tạm dừng' : 'Thoát')}</div>
    ${i ? `<div class="tab-save"><span>${saved ? 'Đã lưu tạm trong thẻ này hôm nay.' : 'Không thể lưu tạm trên trình duyệt này.'}</span><button data-restart>Làm lại từ đầu</button></div>` : ''}</section>`;
    if (i) {
      el.querySelector('[data-restart]').onclick = () => {
        if (!confirm('Xóa lựa chọn của lượt này để làm lại?')) return;
        stopVoice();
        slot.remove();
        votes.length = 0;
        saved = false;
        draw();
      };
      el.querySelector('[data-ask]').focus({ preventScroll: true });
    }
    for (const b of el.querySelectorAll('[data-pick]'))
      b.onclick = () => {
        stopVoice();
        votes.push(Number(b.dataset.pick));
        if (votes.length < qs.length) saved = writeResult();
        if (votes.length === qs.length) return finish(true);
        draw();
      };
  };
  function finish(first) {
    if (isWeek) slot.remove();
    const previous = !first && !resume && last;
    if (!isWeek && !previous) {
      const entry = {
        version: 1,
        at: Date.now(),
        day: v?.votes.length === qs.length && !first ? v.day : dayKey(),
        level: l,
        seed,
        votes: [...votes],
      };
      saved = saveDoc('diagnostics', { ...readDoc('diagnostics'), [t]: entry });
      if (saved) slot.remove();
      else writeResult();
    }
    const report = {
      ...scoreSet(qs, votes),
      day: previous ? previous.day : dayKey(),
      stage: previous ? previous.level : l,
      kind: isWeek ? 'weekly' : 'check',
    };
    const advice = isWeek ? { id: l } : diagnosticAdvice(t, qs, votes);
    let proposal = advice.id;
    const updated = {
      ...g,
      round: g.round + Number(isWeek),
      reports: [report, ...g.reports].slice(0, 24),
    };
    if (first && (isWeek || goals()[t])) persist(t, updated);
    if (first) log((isWeek ? 'weekly-' : 'check-') + t);
    const deviceOption = !signedIn() && !localMode();
    const info = signedIn()
      ? 'Mở lại trong tài khoản sau khi đồng bộ.'
      : !saved
        ? 'Trình duyệt chặn lưu. Hãy tải bản sao trong Hồ sơ.'
        : localMode()
          ? 'Đã lưu trên trình duyệt này.'
          : 'Kết quả của khách được giữ trong thẻ này.';
    const miss = qs.find((q, i) => q.level === proposal && votes[i] !== q.right);
    el.innerHTML =
      header(report.score + ' / ' + report.count + ' câu đúng', tracks[t] + ' · ' + title) +
      `<section class="panel ac-tint">
    <h2>${isWeek ? (report.weak ? 'Ôn thêm · ' + weakLabel[report.weak] : 'Bạn đã làm đúng cả lượt') : 'Nên bắt đầu ở ' + label(t, proposal)}</h2>
    ${
      !isWeek
        ? `<div class="placement-meter" aria-label="Kết quả theo từng mốc">${stages(t)
            .map((s) => {
              const batch = qs.map((q, i) => ({ q, i })).filter((x) => x.q.level === s.id);
              const right = batch.filter((x) => x.q.right === votes[x.i]).length;
              return `<button type="button" class="placement-level" aria-controls="answer-${batch[0].i}" data-jump="${batch[0].i}" data-mastered="${right === batch.length}"><span>${esc(s.name)}</span><strong>${right}/${batch.length}</strong></button>`;
            })
            .join(
              '',
            )}</div><small>Chọn một mốc để xem lại đáp án. Mỗi mốc chỉ có hai câu để tham khảo.</small>`
        : ''
    }
    <p>Kết quả luyện tập chỉ để định hướng, không quy đổi thành điểm thi.${t === 'toeic' && !isWeek ? ' Bài gồm 10 câu đọc và ngữ pháp, chưa kiểm tra kỹ năng nghe.' : ''}</p>
    ${!isWeek && t === 'toeic' ? link('exams/set/placement', 'Kiểm tra Nghe và Đọc · 12 phút') : ''}
    ${advice.verify ? `<div data-verify><p>Bạn ${advice.skipped ? 'bỏ qua' : 'trả lời sai'} một câu ở ${label(t, advice.verify)} và làm đúng các mốc sau. Mew đề xuất thử thấp hơn mốc cao nhất một bậc. Kiểm tra lại 3 câu trước khi chọn lịch.</p><button class="btn" data-proof>Kiểm tra thêm 3 câu</button></div>` : ''}
    ${!isWeek && t !== 'chess' ? link('stories/' + t + '/' + proposal, 'Học thử một tình huống') : ''}
    ${!isWeek && miss ? `<p>Bạn có thể bắt đầu bằng câu <span>${esc(miss.ask)}</span></p>` : ''}
    ${
      !isWeek
        ? `<p>${esc(report.day)} · ${info}</p>
    ${deviceOption ? `<label class="keep-placement"><input type="checkbox" data-keep ${keptOnDevice() ? 'checked' : ''}> Giữ kết quả đầu vào trên thiết bị này để mở lại ở thẻ khác</label><small>Chỉ bật trên thiết bị cá nhân. Bỏ chọn để xóa bản lưu trên máy của khách.</small>` : ''}
    <p>Mức đang học · ${esc(label(t, getLevel(t)))}. Chỉ đổi sau khi bạn lưu lịch.</p>`
        : ''
    }
    <div class="actions">${isWeek ? link('goals/' + t, 'Xem lịch học', true) : `<button class="btn primary" data-apply ${advice.verify ? 'disabled' : ''}>Dùng gợi ý để lập lịch</button>`}${!isWeek ? link('goals/' + t + '/edit', 'Tự chọn mốc') + '<button class="btn" data-new-check>Làm lượt mới</button>' : ''}${link(routeHome(t), 'Về môn học')}</div></section>
    <h2>Xem lại đáp án</h2>${qs.map((q, i) => `<details class="panel" id="answer-${i}"><summary>${votes[i] === q.right ? '✓' : '✗'} ${esc(q.sound || q.ask)}</summary><p>Bạn chọn · ${esc(q.answers[votes[i]] || 'Chưa biết')}</p><b>${esc(q.answers[q.right])}</b><p>${esc(q.why)}</p></details>`).join('')}`;
    if (!isWeek) {
      if (advice.verify)
        el.querySelector('[data-proof]').onclick = async () => {
          const box = el.querySelector('[data-verify]');
          const { chapters } = await import('./phrases.mjs');
          const { optionOrder } = await import('./features/exams/exam-engine.mjs');
          const rows = chapters[advice.verify].items;
          const order = optionOrder(crypto.randomUUID(), rows.length);
          let index = 0,
            score = 0;
          const ask = () => {
            const picks = [0, 1, 2].map((n) => rows[order[(index + n) % order.length]]);
            box.innerHTML =
              `<h3 tabindex="-1">${index + 1}/3 · ${esc(picks[0].text)}</h3>` +
              optionOrder(crypto.randomUUID(), 3)
                .map(
                  (k) =>
                    `<button class="ac-choice" data-proof-choice="${k}">${esc(picks[k].vi)}</button>`,
                )
                .join('');
            box.querySelector('h3').focus();
            for (const b of box.querySelectorAll('button'))
              b.onclick = () => {
                const ok = Number(b.dataset.proofChoice) === 0;
                score += Number(ok);
                index++;
                box.innerHTML = `<p role="status">${ok ? 'Đúng' : 'Cần ôn'} · ${esc(picks[0].vi)}. ${esc(picks[0].why)}</p><button class="btn">${index < 3 ? 'Câu tiếp theo' : 'Xem gợi ý'}</button>`;
                box.querySelector('button').focus();
                box.querySelector('button').onclick = () => {
                  if (index < 3) return ask();
                  if (score < 2) proposal = advice.verify;
                  el.querySelector('h2').textContent = 'Nên bắt đầu ở ' + label(t, proposal);
                  el.querySelector('[data-apply]').disabled = false;
                  el.querySelector('a[href^="#stories/"]').href = '#stories/' + t + '/' + proposal;
                  box.innerHTML = `<p role="status">Đúng ${score}/3 câu bổ sung. ${score < 2 ? 'Ôn lại phần nền trước khi tăng độ khó.' : 'Bạn có thể thử mốc cao hơn.'} Kết quả bổ sung chỉ áp dụng cho lần lập lịch này.</p>`;
                };
              };
          };
          ask();
        };
      for (const jump of el.querySelectorAll('[data-jump]'))
        jump.onclick = (e) => {
          e.preventDefault();
          const item = el.querySelector('#answer-' + jump.dataset.jump);
          item.open = true;
          item.querySelector('summary').focus();
          item.scrollIntoView({ block: 'center' });
        };
      if (deviceOption)
        el.querySelector('[data-keep]').onchange = (e) => {
          const input = e.target;
          if (!keepPlacement(input.checked)) {
            input.checked = !input.checked;
            toast('Trình duyệt không cho thay đổi lưu trữ.');
          } else
            toast(
              input.checked
                ? 'Đã giữ kết quả trên thiết bị này.'
                : 'Chỉ giữ kết quả trong thẻ này.',
            );
        };
      el.querySelector('[data-new-check]').onclick = () => {
        slot.remove();
        checkup(el, t, false, log, words, true);
      };
      el.querySelector('[data-apply]').onclick = () => {
        if (stageIndex(t, proposal) > stageIndex(t, goalLevel(t, g.target))) {
          toast('Mốc gợi ý cao hơn mục tiêu hiện tại. Mew giữ nguyên mục tiêu của bạn.');
          goalForm(el, t, { ...current, reports: goals()[t]?.reports || updated.reports });
          return;
        }
        goalForm(el, t, { ...g, reports: goals()[t]?.reports || updated.reports, start: proposal });
      };
    }
  }
  if (el.isConnected) draw();
}
export async function mountAcademy(root, [page, id, mode, topic], log, words) {
  root.innerHTML = '<div class="academy"></div>';
  const el = root.firstElementChild,
    t = validTrack(id) ? id : profile().track;
  if (page === 'stories')
    return (await import('./features/stories/stories.js')).mountStories(
      el,
      t === 'chess' ? profile().track : t,
      mode,
      log,
    );
  if (page === 'goals' && !validTrack(id)) {
    el.innerHTML =
      header('Bạn muốn học gì?', 'Lịch học cá nhân') +
      `<p>Chọn môn để đặt đích đến và ngày học. Bạn có thể tự chọn trình độ hoặc thử một bài ngắn.</p><div class="ac-grid">${Object.keys(tracks).map(card).join('')}</div><div class="actions">${link('home', 'Bỏ qua')}${link('pet', 'Mew và XP')}${link('transfer', 'Chuyển tiến độ cũ')}</div>`;
  } else if (page === 'goals') {
    if (goals()[t] && mode !== 'edit') showPlan(el, t);
    else goalForm(el, t, goals()[t] || standard(t));
  } else if (page === 'checkup')
    return checkup(
      el,
      t,
      mode === 'weekly',
      log,
      words,
      false,
      ['entry', 'weekly'].includes(mode) ? topic : null,
    );
  else if (page === 'talk' && t !== 'chess')
    return (await import('./features/speaking/dialogue.js')).dialogue(el, t, log, topic);
  else if (page === 'offline') return (await import('./pocket.js')).pocket(el);
  else
    return (await import('./arena.js')).arena(
      el,
      page === 'endgame' ? 'chess' : t,
      log,
      page === 'endgame',
    );
}
