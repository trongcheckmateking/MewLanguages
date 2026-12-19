import { profile, saveDoc, tabStore } from '../account/account.js';
import { esc, icon, dayKey } from '../../ui.js';
import { levelOf, courses, canChoose } from '../../course.mjs';
import { journey } from '../../journey.js';
import { checkpoint } from '../../journey.mjs';
import { stories } from './story-content.mjs';
import { cat } from './story-art.js';
import {
  chunks,
  shuffledIndices,
  storyResult,
  startStory,
  dueStory,
  reviewDay,
  storyMove,
} from './story-model.mjs';
import { stopVoice, leaveMedia, mountRecorder, recordBlock } from '../../media.js';

export function mountStories(el, t, requested, log) {
  if (!el.isConnected) return;
  const course = courses[t],
    levels = course.levels,
    book = () => journey().stories || {};
  const due = levels.find((l) => dueStory(book()[l.id], dayKey()));
  const level = canChoose(t, requested) ? requested : due?.id || levelOf(profile(), t);
  const s = stories[level],
    route = 'stories/' + t + '/' + level,
    store = tabStore(),
    key = 'story-' + level;
  const index = levels.findIndex((l) => l.id === level);
  if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
  let row = book()[level] || startStory(),
    order = [],
    built = [],
    feedback = '',
    won = false,
    error = -1;
  const audio = (text, label = 'Nghe mẫu', slow = false) =>
    `<button class="btn" data-voice="${s.locale}" data-text="${esc(text)}" data-slow="${slow}">${icon('volume')} ${label}</button>`;
  const read = (text) => (text ? `<small>${esc(text)}</small>` : '');
  function advance(action) {
    row = storyMove(row, action, dayKey());
    const d = journey();
    saveDoc(
      'journey',
      checkpoint(
        { ...d, stories: { ...d.stories, [level]: row } },
        { route, track: t, level, time: row.at },
      ),
    );
    if (action === 'pass' && row.step === 3) log(key);
  }
  function reset() {
    won = false;
    error = -1;
    feedback = '';
    built = [];
    order = row.step === 1 ? chunks(s.words) : shuffledIndices(3);
    render('h2');
  }
  function success() {
    const next = levels[index + 1];
    const review = dueStory(row, dayKey())
      ? 'Đã đến ngày ôn'
      : 'Hẹn ôn ngày ' + reviewDay(row).split('-').reverse().join('/');
    return `<h2 tabindex="-1">Đã giải cứu Mew!</h2>
    <p>${esc(s.punch)}</p><div class="tale-stamp">✓ ${review}</div>
    <h3 lang="${s.locale}">${esc(s.example)}</h3>${read(s.extraReading)}
    <div class="actions">${audio(s.example, 'Nghe lại')}<button class="btn" data-act="replay">Chơi lại</button></div>
    <label>${esc(s.create)}<textarea id="tale-note" rows="2" lang="${s.locale}" maxlength="380" placeholder="Tự thử thêm một câu…">${esc(store.get(key)?.text || '')}</textarea></label>
    <small data-draft>Bài tự luyện tùy chọn, lưu nháp trong thẻ này. Mew chưa chấm câu tự viết.</small>
    <div class="actions"><button class="btn" data-voice="${s.locale}" data-read="tale-note">${icon('volume')} Nghe câu của mình</button></div>
    <details><summary>Luyện nói và nghe lại bản thu</summary>${recordBlock(key)}</details>
    <div class="actions">${next ? `<a class="btn primary" href="#stories/${t}/${next.id}">Tập sau · ${esc(next.name)} ${icon('arrow')}</a>` : ''}<a class="btn" href="#plan/${t}">Về lộ trình</a></div>`;
  }
  function task() {
    const phase = row.step,
      transfer = phase === 2;
    const question = [
      'Mew nên nói câu nào?',
      'Nghe và ghép lại câu mẫu',
      'Đổi tình huống, bạn điền gì?',
    ][phase];
    const choices = transfer ? s.options : s.choices;
    const tiles = (ids, remove) =>
      ids
        .map(
          (i) =>
            `<button lang="${s.locale}" data-${remove ? 'undo' : 'tile'}="${i}" ${won ? 'disabled' : ''} aria-label="${remove ? 'Bỏ' : 'Thêm'} ${esc(s.words[i])}">${esc(s.words[i])}</button>`,
        )
        .join('');
    const words = `<div class="actions">${audio(s.sentence)}${audio(s.sentence, 'Nghe chậm', true)}</div>
     <p>${esc(s.translation)} Chạm vào cụm đã ghép để trả lại.</p>
     <div class="tale-tiles built" aria-live="polite">${tiles(built, true) || 'Chọn từng cụm bên dưới…'}</div>
     <div class="tale-tiles">${tiles(
       order.filter((i) => !built.includes(i)),
       false,
     )}</div>
     ${won ? '' : `<div class="actions"><button class="btn primary" data-act="check" ${built.length === order.length ? '' : 'disabled'}>Kiểm tra</button><button class="btn" data-act="clear">Ghép lại</button></div>`}`;
    return `<h2 tabindex="-1">${question}</h2>
    ${transfer ? `<p>${esc(s.context)}</p><h3 lang="${s.locale}">${esc(s.before)}___${esc(s.after)}</h3>` : ''}
    ${phase === 1 ? words : `<div class="tale-pick">${order.map((id, i) => `<button data-choice="${id}" class="${won && id === 0 ? 'good' : id === error ? 'retry' : ''}" ${won ? 'disabled' : ''}><b>${'ABC'[i]}</b><span lang="${s.locale}">${esc(choices[id])}</span></button>`).join('')}</div>`}
    <div tabindex="-1" role="status" class="tale-feedback ${won ? 'good' : ''}">${feedback ? `<strong>${won ? 'Chuẩn rồi!' : 'Thử lại nhé'}</strong> ${esc(feedback)}` : ''}
    ${
      won
        ? `<h3 lang="${s.locale}">${esc(transfer ? s.example : s.sentence)}</h3>${read(transfer ? s.extraReading : s.reading)}
    <div class="actions">${audio(transfer ? s.example : s.sentence, 'Nghe lại')}<button class="btn primary" data-act="next">${['Ghép câu', 'Thử tình huống mới', 'Nhận dấu hoàn thành'][phase]} ${icon('arrow')}</button></div>`
        : ''
    }</div>`;
  }
  function render(focus) {
    const done = row.step === 3,
      map = book(),
      count = levels.filter((l) => map[l.id]?.last).length;
    el.innerHTML = `<header class="tale-head" data-story-level="${level}"><div><small>GIẢI CỨU MEW · ${count}/${levels.length} dấu</small><h1>${esc(s.title)}</h1></div>
    <select aria-label="Chọn tập theo trình độ">${levels.map((l) => `<option value="${l.id}" ${l.id === level ? 'selected' : ''}>${esc(course.title)} · ${esc(l.name)} ${dueStory(map[l.id], dayKey()) ? '· Đến hạn' : map[l.id]?.last ? '✓' : ''}</option>`).join('')}</select></header>
    <div class="tale-meter">${['Chọn câu', 'Ghép lại', 'Ứng biến'].map((title, i) => `<span class="${i <= row.step ? 'lit' : ''}" ${row.step === i ? 'aria-current="step"' : ''}>${i < row.step ? '✓' : i + 1} ${title}</span>`).join('')}</div>
    <div class="tale-grid"><section class="tale-scene">${cat(s.art, won || done ? 'win' : feedback ? 'oops' : 'ask')}
     <div><strong>${esc(s.goal)}</strong><p>${esc(s.setup)}</p></div>
     ${row.step < 2 || done ? `<div class="tale-gloss"><div><b lang="${s.locale}">${esc(s.term)}</b> · ${esc(s.meaning)}${read(s.sound)}</div>${audio(s.term, 'Nghe')}</div>` : ''}
    </section><section class="panel tale-task">${done ? success() : task()}</section></div>`;
    el.querySelector('select').onchange = (e) =>
      (location.hash = 'stories/' + t + '/' + e.target.value);
    if (done) {
      mountRecorder();
      el.querySelector('textarea').oninput = (e) => {
        if (!store.put(key, { text: e.target.value }))
          el.querySelector('[data-draft]').textContent = 'Trình duyệt không lưu được bản nháp.';
      };
    }
    if (focus) el.querySelector(focus)?.focus();
  }
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !el.contains(b)) return;
    const { act, choice, tile, undo } = b.dataset;
    if (act === 'replay') {
      leaveMedia();
      advance('replay');
      return reset();
    }
    if (act === 'next' && won) {
      stopVoice();
      advance('pass');
      return reset();
    }
    if (won || row.step === 3) return;
    if (tile !== undefined || undo !== undefined || act === 'clear') {
      if (act === 'clear') built = [];
      else if (tile !== undefined) built.push(+tile);
      else built = built.filter((i) => i !== +undo);
      feedback = '';
      return render(built.length === order.length ? '[data-act="check"]' : '[data-tile]');
    }
    if (act !== 'check' && choice === undefined) return;
    won = storyResult(s, row.step, row.step === 1 ? built : +choice);
    if (won) feedback = row.step === 2 ? s.hint : s.translation;
    else {
      advance('retry');
      error = Number(choice ?? -1);
      const i = built.findIndex((v, k) => v !== k);
      feedback =
        row.step === 0
          ? s.reasons[error]
          : row.step === 1
            ? 'Ở vị trí ' + (i + 1) + ', hãy thử “' + s.words[i] + '”.'
            : s.hint;
    }
    render(won ? '[data-act="next"]' : '.tale-feedback');
  };
  reset();
}
