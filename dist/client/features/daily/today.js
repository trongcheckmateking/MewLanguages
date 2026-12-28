import {
  profile,
  readDoc,
  tabStore,
  signedIn,
  localMode,
  recapStatus,
} from '../account/account.js';
import { dayKey, esc, toast } from '../../ui.js';
import { matchBook, topicStats } from './review.mjs';
import { slotLimit, subjects, answer, beginRun, currentRun, dueItems } from './schedule.mjs';
import { band, deck, ready, earlierErrors, insight } from './deck.mjs';
import { top, extraLinks, planner, analytics, bookRow, question, result } from './views.js';
import { bindGuide, guideFor } from './guide.js';
import { preferredTrack } from './home.js';
import { persist, recap, saveNote } from './store.js';
import { focusClock } from './timer.mjs';

function book(root, ctx, tag, setList) {
  const { t, run, doc, day, bank } = ctx;
  let filter = 'all',
    limit = 12;
  const rows = Object.entries(doc.items)
    .filter(([id]) => bank.has(id))
    .sort(
      ([, a], [, b]) =>
        Number(a.stage !== 0) - Number(b.stage !== 0) || a.due.localeCompare(b.due) || b.at - a.at,
    );
  const filters = {
    all: 'Tất cả',
    wrong: 'Cần sửa · ' + rows.filter(([, r]) => r.stage === 0).length,
    due: 'Đến hạn',
    fixed: 'Đã sửa',
    notes: 'Ghi chú',
  };
  const topics = topicStats(bank, doc);
  root.innerHTML = `<div class="dy-between"><h1>Sổ ôn buổi học · ${subjects[t]}</h1>
   ${run ? `<a class="btn" href="#today/${t}/run">Học tiếp</a>` : dueItems(doc, t, day).some((k) => bank.has(k)) ? '<button class="btn primary" data-begin="due">Ôn câu đến hạn</button>' : ''}</div>
   <p class="dy-muted">Gồm các câu trong buổi học và Học nhanh. Các mốc ôn sau khi trả lời đúng là 1, 3, 7, 14 và 30 ngày. Trả lời sai sẽ đưa câu về hôm nay.</p>
   ${t === 'toeic' ? '<a class="textlink" href="#exams/mistakes">Xem riêng câu sai trong đề TOEIC</a>' : ''}
   <div class="dy-pills" role="group" aria-label="Lọc sổ ôn">${Object.entries(filters)
     .map(([k, v]) => `<button data-filter="${k}" aria-pressed="${k === 'all'}">${v}</button>`)
     .join('')}</div>
   <div class="dy-book-tools"><input type="search" class="dy-search" placeholder="Tìm câu hỏi hoặc ghi chú" aria-label="Tìm trong sổ ôn">
   <select aria-label="Lọc theo chủ đề"><option value="">Tất cả chủ đề</option>${topics.map(({ tag: name, total }) => `<option value="${esc(name)}" ${tag === encodeURIComponent(name) ? 'selected' : ''}>${esc(name)} (${total})</option>`).join('')}</select></div>
   <div class="dy-between dy-matches"><p class="dy-muted" data-total role="status"></p>${run ? '' : '<button class="btn" data-begin="filtered" hidden></button>'}</div><div data-rows></div>`;
  const search = root.querySelector('input'),
    topic = root.querySelector('select');
  const find = () => matchBook(rows, bank, recap(), day, filter, topic.value, search.value);
  const subset = (matching) => matching.slice(0, slotLimit(ctx.minutes)).map(([id]) => id);
  setList(() => subset(find()));
  function list() {
    const current = recap(),
      matching = find();
    const start = root.querySelector('[data-begin="filtered"]');
    if (start) {
      start.hidden = !matching.length;
      start.textContent = 'Luyện ' + subset(matching).length + ' câu này';
    }
    root.querySelector('[data-total]').textContent = matching.length + ' câu';
    root.querySelector('[data-rows]').innerHTML = matching.length
      ? matching
          .slice(0, limit)
          .map(([id]) => bookRow(bank.get(id), current, day))
          .join('') +
        (matching.length > limit ? '<button class="btn" data-more>Xem thêm</button>' : '')
      : `<section class="dy-panel"><h2>${!rows.length ? 'Sổ của bạn đang trống' : 'Chưa có câu phù hợp'}</h2><p>Trả lời một câu để xem lại lời giải và ngày ôn tại đây.</p><a class="btn" href="#today/${t}">Mở buổi học</a></section>`;
  }
  topic.onchange = search.oninput = () => {
    limit = 12;
    list();
  };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.filter) {
      filter = b.dataset.filter;
      root
        .querySelectorAll('[data-filter]')
        .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      limit = 12;
      list();
    } else if (b?.hasAttribute('data-more')) {
      const old = limit;
      limit += 12;
      list();
      root.querySelectorAll('.dy-row>summary')[old]?.focus();
    }
  };
  list();
}
export async function mountToday(root, route, log) {
  const p = profile(),
    first = recap();
  const t = Object.hasOwn(subjects, route[1]) ? route[1] : preferredTrack(first, dayKey(), p.track);
  const level = band(t, p),
    bank = await deck(t);
  if (!root.isConnected) return;
  const day = dayKey(),
    store = tabStore();
  const docs = Object.fromEntries(
    ['goals', 'study', 'aptis', 'journey', 'languages', 'exams'].map((k) => [k, readDoc(k)]),
  );
  let minutes = docs.goals?.[t]?.minutes || p.minutes;
  if (![15, 30, 45].includes(minutes)) minutes = 30;
  const url = '#today/' + t + '/run';
  const wrap = (s) => `<div class="dy">${s}</div>`;
  const guest = !signedIn() && !localMode();
  let response = null,
    filtered = () => [];
  const pending = () => {
    const r = currentRun(recap(), t, day);
    return ready(r, bank) ? r : null;
  };
  const earlier = () =>
    earlierErrors(bank, recap(), docs.journey, docs.languages, docs.aptis, level);
  const context = () => ({
    t,
    level,
    minutes,
    day,
    doc: recap(),
    bank,
    docs,
    earlier: earlier(),
    guest,
    run: pending(),
  });
  function show() {
    const ctx = context();
    const mode = ['stats', 'book'].includes(route[2]) ? route[2] : '';
    if (route[2] === 'run') {
      const r = ctx.doc.runs[t];
      if (ready(r, bank) && r.day === day) {
        if (response === null && r.picks.length === r.ids.length) {
          root.innerHTML = wrap(result({ ...ctx, run: r }) + extraLinks(t, docs));
          root.querySelector('h1')?.focus();
          return;
        }
        const index = response ?? r.picks.length;
        const card = bank.get(r.ids[index]);
        root.innerHTML = wrap(question(card, r, ctx.doc, day, index, guideFor(card)));
        bindGuide(root.querySelector('[data-daily-question]'), card, response !== null);
        focusClock(root.querySelector('.dy-clock'), r, store);
        const point = root.querySelector(response === null ? 'h1' : '[data-feedback]');
        point.focus({ preventScroll: true });
        if (response !== null) {
          if (response + 1 < r.picks.length) window.scrollTo(0, 0);
          else point.scrollIntoView({ block: 'nearest' });
        } else window.scrollTo(0, 0);
        return;
      }
    }
    const plan = beginRun(ctx.doc, bank, t, level, day, minutes, Date.now(), [], ctx.earlier);
    const body =
      mode === 'stats'
        ? analytics(ctx)
        : mode === 'book'
          ? '<div data-book></div>'
          : planner({ ...ctx, plan });
    root.innerHTML = wrap(top(t, mode) + body + extraLinks(t, docs, mode));
    const currentTab = root.querySelector('.dy-subjects [aria-current]');
    if (currentTab) {
      const bar = currentTab.parentElement;
      const shift = currentTab.getBoundingClientRect().left - bar.getBoundingClientRect().left;
      if (shift + currentTab.offsetWidth > bar.clientWidth)
        bar.scrollLeft = shift - (bar.clientWidth - currentTab.offsetWidth) / 2;
    }
    if (mode === 'book')
      book(
        root.querySelector('[data-book]'),
        ctx,
        route[3],
        (readFiltered) => (filtered = readFiltered),
      );
  }
  root.oninput = (e) => {
    const id = e.target.dataset.note;
    if (!id || !bank.has(id)) return;
    saveNote(id, e.target.value);
    const editor = e.target.closest('.dy-note');
    editor.querySelector('[data-length]').textContent = e.target.value.length + '/240';
    const status = editor.querySelector('[data-note-status]');
    status.setAttribute('data-recap-status', '');
    if (status.textContent !== recapStatus()) status.textContent = recapStatus();
  };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-add-note')) {
      const note = b.closest('.dy-question').querySelector('.dy-note');
      note.open = true;
      const input = note.querySelector('textarea');
      input.focus({ preventScroll: true });
      input.scrollIntoView({ block: 'center' });
      return;
    }
    if (b.hasAttribute('data-note-done')) {
      const note = b.closest('.dy-note');
      note.open = false;
      (
        note.closest('.dy-question')?.querySelector('[data-forward]') ||
        note.querySelector('summary')
      ).focus({ preventScroll: true });
      return;
    }
    const { minutes: mins, begin, select } = b.dataset;
    if (
      !mins &&
      !begin &&
      select === undefined &&
      !b.hasAttribute('data-forward') &&
      !b.hasAttribute('data-previous')
    )
      return;
    if (dayKey() !== day) {
      if (location.hash === '#today/' + t) location.reload();
      else location.replace('#today/' + t);
      toast('Đã sang ngày mới. Mở lại buổi học hôm nay.');
      return;
    }
    if (mins) {
      minutes = Number(mins);
      show();
      root.querySelector('[data-minutes="' + minutes + '"]')?.focus({ preventScroll: true });
      return;
    }
    if (begin) {
      const doc = recap(),
        r = doc.runs[t];
      if (!pending()) {
        let only = [],
          duration = minutes;
        if (begin === 'filtered') {
          only = filtered();
          if (!only.length) {
            show();
            return;
          }
        }
        if (begin === 'grammar') {
          only = [...bank.values()]
            .filter((c) => c.level === level && c.id.startsWith('toeic:p-'))
            .map((c) => c.id);
          duration = 30;
        }
        if (begin === 'due') only = dueItems(doc, t, day);
        if (begin === 'target') {
          const group = insight(doc, bank, t);
          if (group) only = group.next ? [group.next, ...group.ids] : group.ids;
        }
        if (begin === 'retry' && ready(r, bank)) {
          only = r.ids.filter((id, i) => bank.get(id).right !== r.picks[i]);
          duration = r.minutes;
        }
        const next = beginRun(doc, bank, t, level, day, duration, Date.now(), only, earlier());
        if (!next) return;
        persist({ ...doc, runs: { ...doc.runs, [t]: next } });
      }
      response = null;
      if (location.hash === url) show();
      else location.hash = url;
      return;
    }
    if (b.hasAttribute('data-previous')) {
      const position = response ?? recap().runs[t].picks.length;
      if (position > 0) {
        response = position - 1;
        show();
      }
      return;
    }
    if (b.hasAttribute('data-forward')) {
      response =
        response !== null && response + 1 < recap().runs[t].picks.length ? response + 1 : null;
      show();
      return;
    }
    if (select === undefined || response !== null) return;
    const doc = recap(),
      r = pending();
    if (!r) return;
    const id = r.ids[r.picks.length],
      card = bank.get(id);
    const next = answer(doc, card, Number(select), day, Date.now());
    if (doc === next) return;
    response = r.picks.length;
    persist(next);
    log('daily:' + id);
    show();
  };
  show();
}
