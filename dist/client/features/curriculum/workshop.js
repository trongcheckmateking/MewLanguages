import { profile, readDoc, saveDoc } from '../account/account.js';
import { esc, icon } from '../../ui.js';
import { tracks } from '../mentor/mentor-model.mjs';
import { levelOf } from '../../course.mjs';
import { validTrack, label } from '../../goals-model.mjs';
import { checkEditorial, inCourse } from '../editorial/admin-model.mjs';
import { caseStudy, sceneBoard } from '../../workshop-examples.mjs';
import { validPage, workQueue, saveResponse } from './workshop-model.mjs';
import { optionOrder } from '../exams/exam-engine.mjs';
import { stopVoice } from '../../media.js';

const button = (key, text, primary = false) =>
  `<button class="btn${primary ? ' primary' : ''}" type="button" data-work="${key}">${text}</button>`;
const pieces = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
function diagram(level, second) {
  return (
    '<div class="work-board" aria-hidden="true">' +
    sceneBoard(level, second)
      .board.map((p, i) => {
        const cell = (Math.floor(i / 8) + i) % 2 ? 'dark' : 'light',
          side = p === p.toUpperCase() ? 'white' : 'black';
        return `<span class="${cell} ${side}">${pieces[p.toUpperCase()] || ''}${i % 8 === 0 ? '<b>' + (8 - i / 8) + '</b>' : ''}${i >= 56 ? '<i>' + 'abcdefgh'[i % 8] + '</i>' : ''}</span>`;
      })
      .join('') +
    '</div>'
  );
}
export function mountWorkshop(root, [, track, requested], log) {
  if (!validTrack(track)) track = profile().track;
  const level = inCourse(track, requested)
    ? requested
    : track === 'chess'
      ? readDoc('goals')?.chess?.start || 'ch0'
      : levelOf(profile(), track);
  const sample = caseStudy(track, level),
    language = { toeic: 'en-US', aptis: 'en-GB', hsk: 'zh-CN', jlpt: 'ja-JP' }[track];
  const back = `<a class="btn" href="#curriculum/${track}/${level}">Bài theo mốc</a>`;
  root.innerHTML = `<section class="workroom">
   <nav>${back}<span>${tracks[track]} · ${esc(label(track, level))}</span></nav>
   <h1>Bài từ giáo viên</h1>
   <div class="work-tools" aria-live="polite"></div>
   <div class="work-stage"></div></section>`;
  const area = root.querySelector('.work-stage'),
    tools = root.querySelector('.work-tools');
  let remote = null,
    offset = 0,
    retryAt = 0,
    loading = false,
    failed = false,
    local = true,
    queue = [],
    pos = 0,
    picked = null,
    missed = [],
    seed,
    review = false;
  const rows = () => readDoc('workshop') || {};
  const items = () => (local ? sample.items : remote.items);
  function toolbar() {
    const text = loading
      ? 'Đang tìm bài mới…'
      : failed
        ? 'Chưa tải được bài mới. Bạn vẫn có thể luyện bộ MEW.'
        : remote?.items.length
          ? ''
          : 'Mốc này chưa có bài mới từ giáo viên.';
    tools.innerHTML = `${text ? '<small>' + text + '</small>' : ''}${failed ? button('retry', 'Tải lại') : ''}${!loading && remote?.items.length ? button(local ? 'teacher' : 'built', local ? 'Mở bài đã đăng · ' + remote.items.length + ' câu' : 'Mở bộ luyện MEW') : ''}`;
  }
  async function load(start, open = false) {
    if (loading) return;
    loading = true;
    retryAt = start;
    failed = false;
    toolbar();
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(
        '/api/content?' + new URLSearchParams({ track, level, offset: start }),
        { cache: 'no-store', signal: controller.signal },
      );
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!validPage(data, track, level, start, checkEditorial)) throw Error();
      if (!root.isConnected) return;
      if (!data.items.length && start > 0) {
        // A withdrawal can remove the last page while a learner is on it.
        remote.nextOffset = null;
        area.querySelector('[data-work="more"]')?.remove();
        return;
      }
      remote = data;
      offset = start;
      if (open && data.items.length) startSet(false, true);
      else if (!local && !data.items.length) startSet(true, true);
    } catch {
      failed = true;
    } finally {
      clearTimeout(timer);
      loading = false;
      if (root.isConnected) toolbar();
    }
  }
  function startSet(built, focus = false, mode = 'continue') {
    stopVoice();
    local = built;
    const all = items(),
      { fresh, mistakes } = workQueue(all, rows());
    review = mode === 'missed' || (mode === 'continue' && !fresh.length && mistakes.length > 0);
    queue = review ? mistakes : mode === 'continue' && fresh.length ? fresh : all;
    seed = crypto.randomUUID();
    pos = 0;
    picked = null;
    missed = [];
    toolbar();
    show(focus);
  }
  function show(focus = true) {
    const q = queue[pos],
      checked = picked !== null;
    if (!q) {
      const { mistakes } = workQueue(items(), rows());
      const count = queue.length - missed.length;
      area.innerHTML = `<section class="panel"><small>${review ? 'Đã ôn lại' : 'Hoàn thành lượt luyện'}</small>
       <h2 tabindex="-1">Bạn trả lời đúng ${count}/${queue.length} câu trong lượt này.</h2>
       <p>${mistakes.length ? 'Còn ' + mistakes.length + ' câu trong bộ này cần ôn.' : 'Bạn đã xử lý hết câu sai của bộ này.'}</p>
       <div class="actions">${mistakes.length ? button('missed', 'Ôn câu sai', true) : ''}${button('again', 'Làm lại cả bộ')}
       ${!local && remote.nextOffset !== null ? button('more', 'Bộ tiếp theo', true) : ''}
       <a class="btn" href="#mentor/${track}">Gặp gia sư</a><a class="btn" href="#pet">Xem nhiệm vụ</a></div></section>`;
      area.querySelector('h2').focus();
      return;
    }
    const correct = checked && picked === q.answer;
    const context = local
      ? `<aside><h2>${esc(sample.title)}</h2>
      <p lang="${language || 'vi'}">${esc(sample.context)}</p>
      ${language ? `<button type="button" class="btn" data-voice="${language}" data-text="${esc(sample.context)}">${icon('volume')} Nghe đoạn văn</button>` : diagram(level, q === sample.items[1])}</aside>`
      : '';
    const options = optionOrder(seed + q.id, q.choices.length)
      .map((j, index) => {
        const state = !checked ? '' : j === q.answer ? 'right' : picked === j ? 'wrong' : '';
        const flag = state === 'right' ? ' · Đúng' : state === 'wrong' ? ' · Bạn chọn' : '';
        return `<button type="button" data-pick="${j}" class="${state}" ${checked ? 'disabled' : ''}><b>${'ABCD'[index]}</b><span>${esc(q.choices[j])}${flag}</span></button>`;
      })
      .join('');
    area.innerHTML = `<div class="work-meta"><strong>${review ? 'Ôn câu sai' : local ? 'Bộ luyện MEW' : 'Bài đã đăng · Bộ ' + (offset / 20 + 1)}</strong>
     <span>${pos + 1} / ${queue.length}</span></div>
     <progress value="${pos + Number(checked)}" max="${queue.length}" aria-label="Số câu đã trả lời"></progress>
     <div class="work-pair ${local ? 'with-scene' : ''}">${context}
     <section class="panel"><h2 tabindex="-1" id="work-question">${esc(q.prompt)}</h2>
     <div class="work-options" role="group" aria-labelledby="work-question">${options}</div>
     ${
       checked
         ? `<div class="work-explain" tabindex="-1"><strong>${correct ? 'Chính xác!' : 'Đáp án đúng là ' + esc(q.choices[q.answer])}</strong><p>${esc(q.explanation)}</p></div>
     ${button('next', pos + 1 === queue.length ? 'Xem kết quả' : 'Câu tiếp theo', true)}`
         : ''
     }</section></div>`;
    if (focus) area.querySelector(checked ? '.work-explain' : '#work-question').focus();
  }
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !root.isConnected) return;
    if (b.dataset.pick !== undefined && picked === null && queue[pos]) {
      const q = queue[pos];
      picked = Number(b.dataset.pick);
      if (picked !== q.answer) missed.push(q);
      saveDoc('workshop', saveResponse(rows(), q, picked));
      if (pos + 1 === queue.length) log('workshop-' + track + '-' + level);
      show();
      return;
    }
    if (loading && retryAt > 0) return;
    switch (b.dataset.work) {
      case 'built':
        startSet(true, true);
        break;
      case 'teacher':
        if (!loading && remote?.items.length) startSet(false, true);
        break;
      case 'retry':
        load(retryAt, retryAt > 0);
        break;
      case 'more':
        if (remote?.nextOffset != null) load(remote.nextOffset, true);
        break;
      case 'missed':
        startSet(local, true, 'missed');
        break;
      case 'again':
        startSet(local, true, 'all');
        break;
      case 'next':
        if (picked !== null) {
          stopVoice();
          picked = null;
          pos++;
          show();
        }
        break;
    }
  };
  startSet(true);
  load(0);
}
