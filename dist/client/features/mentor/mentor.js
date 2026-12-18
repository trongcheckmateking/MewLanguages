import { mountMembership } from '../access/membership.js';
import { mountInbox } from '../../report.js';
import {
  profile,
  readDoc,
  saveDoc,
  learnerHeader,
  signedIn,
  aiEnabled,
  flush,
} from '../account/account.js';
import { dayKey, esc, icon, toast } from '../../ui.js';
import { packs } from '../../packs.mjs';
import { choose, courses } from '../../course.mjs';
import { tracks, options, focusNames, markDay } from './mentor-model.mjs';
import { personalPlan, planContext } from './mentor-practice.mjs';
import { mountPractice } from './mentor-drill.js';

const learningDocs = () =>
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
      'aptis',
      'curriculum',
    ].map((k) => [k, readDoc(k)]),
  );
const stamp = (value) =>
  new Date(value * 1000).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
async function loadInfo(path) {
  const res = await fetch('/api/' + path + '/overview', {
    cache: 'no-store',
    headers: learnerHeader(),
  });
  if (!res.ok) throw Error('overview');
  return res.json();
}
function exampleOf(route, plan, docs) {
  const [, , key, no] = route;
  const current = plan.lastError;
  const explicit =
    Object.hasOwn(packs, key) && packs[key].track === plan.t && /^\d+$/.test(no || '');
  const id = explicit ? key : current?.id || plan.id,
    index = explicit ? Number(no) : (current?.idx ?? 0);
  const p = packs[id],
    q = p?.questions[index];
  if (!q) return null;
  const run = docs.journey?.runs?.[id],
    pos = run?.order.indexOf(index);
  const answer = run?.votes[pos];
  return { id, index, p, q, answer, explicit };
}
const detail = (q, a) => (q.piece ? a : q.answers[a]);
const numberOf = (v, title) => `<div class="stat-cell"><b>${esc(v)}</b><span>${title}</span></div>`;
const face = `<span class="coach-face"><img src="/assets/mew.svg" width="43" height="43" alt=""><i></i></span>`;
const goalOptions = (values, selected, labels) =>
  values
    .map(
      (k) => `<option value="${k}" ${k === selected ? 'selected' : ''}>${esc(labels[k])}</option>`,
    )
    .join('');
const taskIcon = ['zap', 'book', 'target'];
function taskSection(plan) {
  const count = plan.tasks.filter((v) => v.checked).length;
  return `<div class="agenda-top"><h2>Lịch hôm nay</h2><span>${count}/3 việc</span></div>
   <progress max="3" value="${count}" aria-label="Số việc đã đánh dấu"></progress>
   <div class="agenda-items">${plan.tasks
     .map(
       (task, i) => `<div class="agenda-item ${task.checked ? 'is-done' : ''}">
    <button class="day-check" aria-label="Đánh dấu ${esc(task.title)}" aria-pressed="${task.checked}" data-day-item="${i}">${task.checked ? icon('check') : i + 1}</button>
    <a href="#${esc(task.url)}"><small>${icon(taskIcon[i])} ${task.minutes} phút</small><h3>${esc(task.title)}</h3>
    <p>${esc(task.detail)}</p></a><a class="go-task" aria-label="Mở ${esc(task.title)}" href="#${esc(task.url)}">${icon('arrow')}</a>
   </div>`,
     )
     .join('')}</div>
   <p class="mentor-helper">${count === 3 ? 'Đã xong hôm nay. Bạn có thể luyện thêm hoặc quay lại vào ngày mai.' : 'Chạm số thứ tự để đánh dấu việc đã làm.'}</p>`;
}
function guideView(plan, example, question) {
  const answered = example?.answer != null;
  let msg = plan.remedial,
    action = plan.tasks.find((x) => !x.checked) || plan.tasks[0];
  if (question === 'apply') {
    msg = plan.advice;
    action = plan.practice || action;
  }
  if (question === 'why' && answered) {
    const { p, id, index, q, answer } = example;
    return `<div class="solution"><small>${esc(p.label)} · ${q.piece ? 'Thế' : 'Câu'} ${index + 1}</small>
    <h3>${esc(q.piece ? q.text + ' trắng ở ' + q.from : q.text)}</h3>
    ${q.reading ? '<small>' + esc(q.reading) + '</small>' : ''}
    <p>${esc(q.ask)}</p><p>Bạn chọn <b>${esc(detail(q, answer))}</b> · Đáp án <b>${esc(detail(q, q.right))}</b></p>
    <p>${esc(q.why)}</p><a class="textlink" href="#sprint/${id}">Quay lại bài luyện ${icon('arrow')}</a></div>`;
  }
  if (question === 'next') {
    msg = plan.tasks.every((x) => x.checked)
      ? 'Bạn đã đánh dấu đủ ba việc. Muốn học thêm, hãy tự giải thích lại một câu bạn từng làm sai.'
      : action.detail;
  }
  return `<p>${esc(msg)}</p><a class="textlink" href="#${esc(action.url)}">${esc(action.title)} ${icon('arrow')}</a>`;
}
const quotaText = (ai) =>
  ai.enabled
    ? 'Còn tối đa ' +
      ai.remaining +
      ' / ' +
      ai.limit +
      ' lượt hôm nay · Đặt lại lúc 07:00 giờ Việt Nam'
    : 'Chưa bật API trên máy chủ';
export function mentorView(plan, example, topic) {
  const { t, label, current, minutes } = plan;
  const levels = t === 'chess' ? [] : courses[t].levels;
  const questions = [
    ['focus', 'Nên ôn gì?'],
    ['apply', t === 'chess' ? 'Cách chọn nước' : 'Cách luyện'],
    ['next', 'Bài tiếp theo'],
  ];
  if (example?.answer != null) questions.unshift(['why', 'Giải thích câu này']);
  return `<header class="mentor-title"><div>${face}<div><h1>Gia sư Mew</h1><p>${tracks[t]} · ${esc(label)} · ${minutes} phút hôm nay</p></div></div><a href="#home" class="textlink">Đổi môn</a></header>
 <section class="mentor-band mentor-suggestion">
    <div><span class="eyebrow">${icon('spark')} ${plan.next ? 'Việc tiếp theo · ' + plan.next.minutes + ' phút' : 'Đã xong lịch hôm nay'}</span>
    <h2>${esc((plan.next || plan.tasks[0]).title)}</h2>
    <div class="actions"><a class="btn primary" href="#${esc((plan.next || plan.tasks[0]).url)}">${icon('play')} ${plan.next ? 'Vào bài học' : 'Luyện thêm'}</a>
    <button class="mentor-jump" data-to-practice>Thử nhanh 2 câu ${icon('arrow')}</button></div>
    <p>${esc(plan.remedial)}</p></div>
    <div class="mentor-stat"><strong>${plan.attempted ? plan.attempted - plan.missed + '/' + plan.attempted : '—'}</strong><small>Câu đúng · Học nhanh</small></div>
 </section>
 <div class="mentor-grid"><div class="mentor-col">
   <section class="panel goal-edit"><h2>Kế hoạch của tôi</h2><div class="mentor-controls">
   ${
     levels.length
       ? `<label>Trình độ<select data-pref="level">${goalOptions(
           levels.map((l) => l.id),
           plan.level,
           Object.fromEntries(levels.map((l) => [l.id, l.name])),
         )}</select></label>`
       : ''
   }
   <label>Ưu tiên<select data-pref="focus">${goalOptions(options(t), current.focus, focusNames)}</select></label>
   <label>Mỗi ngày<select data-pref="minutes">${goalOptions([15, 30, 45], minutes, { 15: '15 phút', 30: '30 phút', 45: '45 phút' })}</select></label>
   </div>
   <div class="mentor-evidence">
    ${plan.facts?.length ? `<dl>${plan.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '<p class="mentor-helper">Bạn có thể bắt đầu ngay hoặc làm bài xếp lớp để nhận gợi ý sát hơn.</p>'}
    <div class="actions"><a class="textlink" href="#goals/${t}">${plan.target ? 'Xem lịch học' : 'Đặt mục tiêu'}</a>
    <a class="textlink" href="#checkup/${t}">${plan.hasPlacement ? 'Xếp lớp lại' : 'Thử xếp lớp'}</a>
    <a class="textlink" href="#curriculum/${t}/${esc(plan.band)}">Học theo mốc</a></div>
   </div></section>
   <section class="panel agenda">${taskSection(plan)}</section>
   ${t === 'chess' ? '' : `<a class="panel practice-link" href="#sentences/${plan.level}">${icon('headphone')}<span><b>Nghe và ghép câu</b><small>${plan.sentenceInfo.count}/4 câu đã học · ${plan.sentenceInfo.due.length} cần ôn</small></span></a>`}
   ${t === 'chess' ? '' : `<a class="panel practice-link" href="#talk/${t}/${plan.level}/chat">${icon('chat')}<span><b>Trò chuyện với Mew</b><small>Nhập chữ, nói hoặc tự thu âm · không cần AI</small></span></a><a class="panel practice-link" href="#talk/${t}/${plan.level}">${icon('chat')}<span><b>Đối thoại và phát âm</b><small>Hội thoại có mẫu, thu âm và nghe lại</small></span></a>`}
 </div><div class="mentor-col">
   <section class="panel mentor-recall" data-practice aria-label="Thử nhanh 2 câu"></section>
   <section class="panel mentor-ask"><h2>${icon('chat')} Hỏi Mew</h2>
    <div class="mentor-prompts">${questions.map(([id, name]) => `<button data-tip="${id}" aria-pressed="${id === topic}">${name}</button>`).join('')}</div>
    <div class="mentor-reply" aria-live="polite">${guideView(plan, example, topic)}</div>
    ${
      aiEnabled()
        ? `<form class="ai-chat">
      <label>Đặt câu hỏi cho AI<textarea name="question" rows="3" maxlength="600" required placeholder="Bạn muốn hiểu rõ điểm nào?"></textarea></label>
      <label class="ai-opt"><input type="checkbox" name="stats"> Chia sẻ số câu đã làm và số câu sai ở mốc này</label>
      <label class="ai-opt"><input type="checkbox" name="plan"> Gửi thời lượng ${minutes} phút, mốc và dạng luyện tiếp theo để AI gợi ý bài tập</label>
      ${example?.answer != null ? '<label class="ai-opt"><input type="checkbox" name="example"> Kèm câu học nhanh đang xem và lời giải mẫu</label>' : ''}
      <p class="mentor-helper">Khi gửi, OpenAI nhận câu hỏi, môn, trình độ, ưu tiên và các mục bạn chọn. Không nhập thông tin riêng tư. Dùng chung lượt với chấm bài.</p>
      <button type="submit" class="btn primary">Gửi cho AI</button>
      <small data-budget></small>
     </form><div class="ai-answer" role="status"></div>`
        : `<p class="mentor-helper">Các gợi ý trên dựa vào bài học và kết quả của bạn. ${signedIn() ? 'Hỏi đáp AI chưa được bật.' : 'Đăng nhập để đồng bộ kế hoạch.'}</p>`
    }
   </section>
   <section class="panel mentor-notes"><h2>Ghi chú cho lần sau</h2>
     <label><textarea data-note maxlength="180" rows="3" aria-label="Ghi chú cá nhân" placeholder="Ví dụ, ôn lại những câu mình hay nhầm.">${esc(current.note)}</textarea></label>
     <div><small>${signedIn() ? 'Tự lưu theo tài khoản' : 'Lưu trên thiết bị'} · Không gửi AI</small><button class="textlink" data-note-clear>Xóa</button></div>
   </section>
 </div></div>`;
}

export function mountMentor(root, route, log = () => {}) {
  const t = Object.hasOwn(tracks, route[1]) ? route[1] : profile().track;
  let plan,
    example,
    topic,
    aiResult = '',
    draft = '',
    practiceState;
  const get = (s) => root.querySelector(s);
  const save = (memory) => saveDoc('mentor', { ...readDoc('mentor'), [t]: memory });
  async function budget() {
    if (!aiEnabled()) return;
    const slot = get('[data-budget]');
    try {
      const { ai } = await loadInfo('account');
      if (!slot?.isConnected) return;
      slot.textContent = quotaText(ai);
      if (!ai.remaining) get('.ai-chat button').disabled = true;
    } catch {
      if (slot) slot.textContent = 'Chưa cập nhật được hạn mức.';
    }
  }
  function render() {
    const docs = learningDocs(),
      p = profile();
    const explicit =
      Object.hasOwn(packs, route[2]) && packs[route[2]].track === t ? packs[route[2]] : null;
    const level = explicit?.level || get('[data-pref="level"]')?.value;
    let selected = p;
    if (t !== 'chess') {
      const trackLevel = t === 'toeic' ? p.path : p.levels[t];
      selected = choose(p, t, level || trackLevel);
    }
    const fresh = personalPlan(t, selected, docs, dayKey());
    const previous =
      plan?.band === fresh.band &&
      plan.day === fresh.day &&
      JSON.stringify(plan.cards) === JSON.stringify(fresh.cards)
        ? practiceState?.()
        : null;
    plan = fresh;
    example = exampleOf(route, plan, docs);
    if (!topic || (topic === 'why' && example?.answer == null))
      topic = example?.answer != null ? 'why' : 'focus';
    root.innerHTML = mentorView(plan, example, topic);
    practiceState = mountPractice(get('[data-practice]'), plan, previous, log);
    if (aiEnabled()) {
      get('.ai-chat textarea').value = draft;
      get('.ai-answer').textContent = aiResult;
      budget();
    }
  }
  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.hasAttribute('data-note'))
      save({ ...(readDoc('mentor')?.[t] || plan.current), note: el.value });
    if (el.name === 'question') draft = el.value;
  });
  root.addEventListener('change', (e) => {
    const { pref } = e.target.dataset,
      value = e.target.value;
    if (!pref) return;
    if (pref === 'minutes') saveDoc('plan', { ...profile(), minutes: Number(value) });
    if (pref === 'focus') save({ ...(readDoc('mentor')?.[t] || plan.current), focus: value });
    const goals = readDoc('goals');
    if (goals?.[t] && ['minutes', 'focus'].includes(pref)) {
      saveDoc('goals', {
        ...goals,
        [t]: { ...goals[t], [pref]: pref === 'minutes' ? Number(value) : value, at: Date.now() },
      });
    }
    if (pref === 'level') {
      saveDoc('plan', choose(profile(), t, value));
      if (route.length > 2) {
        location.hash = 'mentor/' + t;
        return;
      }
    }
    aiResult = '';
    topic = null;
    render();
    get('[data-pref="' + pref + '"]')?.focus({ preventScroll: true });
  });
  root.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const { dayItem, tip } = button.dataset;
    if (button.hasAttribute('data-to-practice')) {
      const panel = get('[data-practice]');
      panel.querySelector('.mentor-question,.mentor-finish')?.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start' });
    } else if (tip) {
      topic = tip;
      get('.mentor-reply').innerHTML = guideView(plan, example, tip);
      root
        .querySelectorAll('[data-tip]')
        .forEach((b) => b.setAttribute('aria-pressed', b === button));
    } else if (dayItem !== undefined) {
      if (plan.day === dayKey())
        save(markDay(readDoc('mentor')?.[t] || plan.current, plan.day, plan.tasks[+dayItem].url));
      render();
      get('[data-day-item="' + dayItem + '"]')?.focus({ preventScroll: true });
    } else if (button.hasAttribute('data-note-clear')) {
      get('[data-note]').value = '';
      save({ ...(readDoc('mentor')?.[t] || plan.current), note: '' });
    }
  });
  root.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target,
      btn = form.querySelector('button'),
      output = get('.ai-answer');
    if (btn.disabled || !draft.trim()) return;
    const data = {
      consent: true,
      track: t,
      level: plan.level,
      focus: plan.current.focus,
      question: draft.trim(),
    };
    if (form.elements.stats.checked)
      data.stats = { attempted: plan.attempted, missed: plan.missed };
    if (form.elements.plan.checked) data.plan = planContext(plan);
    if (form.elements.example?.checked && example?.answer != null)
      data.example = { id: example.id, index: example.index };
    btn.disabled = true;
    output.textContent = 'Mew đang soạn câu trả lời…';
    try {
      const resp = await fetch('/api/mentor', {
        method: 'POST',
        headers: { ...learnerHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!form.isConnected) return;
      if (!resp.ok)
        throw Error(
          resp.status === 429
            ? 'Hết lượt hôm nay hoặc đang có yêu cầu khác.'
            : resp.status === 503
              ? 'Chưa bật AI trên máy chủ.'
              : 'Chưa nhận được câu trả lời. Hãy thử lại sau.',
        );
      const result = await resp.json();
      aiResult = result.answer;
      output.textContent = aiResult;
    } catch (err) {
      output.textContent = err instanceof TypeError ? 'Kiểm tra kết nối và thử lại.' : err.message;
    } finally {
      if (form.isConnected) {
        btn.disabled = false;
        budget();
      }
    }
  });
  render();
  if (example?.explicit && topic === 'why')
    get('.mentor-reply')?.scrollIntoView({ block: 'center' });
}

export async function mountOverview(root) {
  const link = `<a class="textlink" href="#account">Hồ sơ học tập ${icon('arrow')}</a>`;
  root.innerHTML = `<header class="mentor-title"><div>${face}<h1>Tổng quan tài khoản</h1></div>${link}</header>
 <div class="overview-content" role="status">Đang tải tiến độ…</div>`;
  const slot = root.querySelector('.overview-content');
  if (!signedIn()) {
    slot.innerHTML =
      '<section class="panel"><h2>Học thử</h2><p class="helper">Đăng nhập để lưu bài, xem dữ liệu đồng bộ và hạn mức AI trên tài khoản.</p><a class="btn primary" href="#login">Đăng nhập</a> <a class="btn" href="#transfer">Chuyển tiến độ</a></section>';
    return;
  }
  try {
    if (!(await flush())) throw Error('sync');
    const info = await loadInfo('account');
    if (!root.isConnected) return;
    slot.innerHTML = `<section class="panel"><h2>Tiến độ đã đồng bộ</h2><div class="stat-grid">
    ${numberOf(info.groups, 'Nhóm dữ liệu') + numberOf((info.bytes / 1024).toFixed(1) + ' KB', 'Tiến độ đã lưu') + numberOf(info.ai.used, 'Lượt AI hôm nay')}</div>
    <p class="helper">${info.updated ? 'Lưu lần cuối lúc ' + esc(stamp(info.updated)) : 'Bạn chưa có bài học đã lưu.'}</p>
    <p class="helper">${esc(quotaText(info.ai))}. Bản thu được lưu trên thiết bị. Bản sao tiến độ không gồm âm thanh.</p>
    ${info.code && !info.membership ? `<details><summary>Mã tài khoản MEW</summary><p class="helper">Chỉ chia sẻ mã với người hỗ trợ của MEW.</p><code class="account-code">${esc(info.code)}</code></details>` : ''}
    <div class="actions"><button class="btn" data-account="export">${icon('download')} Tải bản sao</button><a class="btn" href="#transfer">Chuyển tiến độ</a></div>
   </section><div data-membership></div><div data-admin></div>`;
    mountMembership(slot.querySelector('[data-membership]'), info);
    if (!info.admin && !info.editor) return;
    slot
      .querySelector('[data-admin]')
      .insertAdjacentHTML(
        'beforebegin',
        `<div class="actions">${info.admin ? '<a href="#users" class="btn primary">Quản lý người dùng</a>' : ''}<a href="#admin" class="btn">Quản trị học liệu</a></div>`,
      );
    if (!info.admin) return;
    const inbox = document.createElement('section');
    inbox.className = 'panel report-inbox';
    slot.append(inbox);
    mountInbox(inbox);
    const a = await loadInfo('admin').catch(() => null);
    if (!a) {
      slot.querySelector('[data-admin]').textContent = 'Chưa tải được thống kê quản trị.';
      return;
    }
    slot.querySelector('[data-admin]').innerHTML =
      `<section class="panel"><h2>Tổng quan quản trị</h2><p class="helper">Số liệu tổng hợp của môi trường hiện tại</p><div class="stat-grid">
    ${numberOf(a.learners, 'Tài khoản') + numberOf(a.active, 'Có lưu bài · 7 ngày') + numberOf(a.reports, 'Góp ý · 7 ngày') + numberOf(a.calls + '/' + a.global, 'Lượt AI hôm nay') + numberOf(a.backups, 'Bản sao gần nhất') + numberOf(a.plans, 'Có mục tiêu') + numberOf(a.rooms, 'Phòng chưa kết thúc') + numberOf(a.games, 'Ván tính Elo')}</div></section>`;
  } catch {
    slot.textContent = 'Chưa tải được thống kê. Kiểm tra đồng bộ và tải lại trang.';
  }
}
