import { entries, captions } from './features/aptis/catalog.mjs';
import { topicPage, mountTopics } from './features/aptis/topics.js';
import { tips, drills, skillName, spoken, letters } from './aptis-guides.mjs';
import { cue, cardUrl } from './aptis-cues.mjs';
import {
  bindOrderBoard,
  moveSentence,
  orderBoard,
  orderResult,
  shuffledOrder,
} from './aptis-order.js';
import { esc, icon, toast, fold } from './ui.js';
import { readDoc, saveDoc } from './features/account/account.js';
import { exercise, gradeExercise, groups, lengths, sequence, series } from './aptis-practice.mjs';
import { recordBlock, stopVoice } from './media.js';

const memo = () => readDoc('aptis') || {};
const save = (id, value) => saveDoc('aptis', { ...memo(), [id]: value });
const ids = Object.keys(groups).filter((g) => g !== 'grammar');
const groupIds = { listening: ids.slice(0, 4), reading: ids.slice(4, 8) };
const skill = (g) => (groupIds.listening.includes(g) ? 'listening' : 'reading');
const heading = (title, note = '', back = '', label = 'Key Aptis') =>
  `<div class="ak-heading"><a class="ak-back" href="#keys${back}">‹  ${label}</a><h1>${title}</h1>${note ? `<p>${note}</p>` : ''}</div>`;
const route = (path, text, glyph = 'list') =>
  `<a class="ak-route" href="#${path}">${icon(glyph)}<span>${text}</span><b aria-hidden="true">›</b></a>`;
const all = ids.flatMap((g) => sequence(g));
const idOf = ([group, i]) => group + '-' + i;
const result = (item) => memo()['result-' + idOf(item)];
const selectedList = (mode) =>
  all.filter((item) => (mode === 'wrong' ? result(item) === false : !!memo()[idOf(item)]));
const totals = (items) => ({
  done: items.filter((x) => typeof result(x) === 'boolean').length,
  right: items.filter((x) => result(x) === true).length,
});
const progress = (items) => {
  const { done, right } = totals(items);
  return `<div class="ak-progress"><progress max="${items.length}" value="${right}"></progress><small>${right}/${items.length} đúng${done > right ? ' · ' + (done - right) + ' cần ôn' : ''}</small></div>`;
};
const lanes = [
  ['reading', 'book', 'Reading', '109 key', 'Điền từ, xếp câu, ghép ý và tiêu đề'],
  ['listening', 'headphone', 'Listening', '299 key', 'Nghe từ khóa, ghép người nói và ý chính'],
  ['speaking', 'mic', 'Speaking', '144 mục', 'Nghe cụm từ, xem gợi ý và thu âm theo chủ đề'],
  ['writing', 'edit', 'Writing', '40 chủ đề', 'Luyện từng phần theo câu lạc bộ, đối chiếu thư mẫu'],
];

const pathFor = (k) => '#keys/' + k;
const labels = {
  writing: ['Thông tin', 'Đoạn văn', 'Trò chuyện', 'Hai email'],
  reading: ['Điền từ', 'Xếp câu', 'Ghép ý', 'Tiêu đề'],
  listening: ['Câu ngắn', 'Ghép giọng', 'Ý kiến', 'Bài dài'],
};
function partUrl(k, i) {
  return groupIds[k] ? '#keys/' + k + '/' + (i + 1) : '#keys/topics/' + k[0] + (i + 1);
}
export function keyNavigation([page, tab, n]) {
  const g = tab === 'memo' ? n : tab;
  const current =
    page === 'studio'
      ? 'writing'
      : tab === 'topics'
        ? n?.startsWith('w')
          ? 'writing'
          : 'speaking'
        : tab === 'tips'
          ? n
          : ids.includes(g)
            ? skill(g)
            : { read: 'reading', listen: 'listening', speak: 'speaking' }[tab] || tab;
  return `<nav class="key-tabs" aria-label="Kỹ năng Aptis">${lanes.map(([k, g, label]) => `<a href="${pathFor(k)}" ${k === current ? 'aria-current="page"' : ''}>${icon(g)}${label}</a>`).join('')}</nav>`;
}
function lane([k, g, label, count]) {
  const items = groupIds[k]?.flatMap((g) => sequence(g));
  return `<article class="lane-${k}">
 <a class="skill-head" href="${pathFor(k)}"><div><span>${icon(g)}</span><h2>${label}</h2><small>${count}</small></div></a>
 <div class="ap-links"><a href="${pathFor(k)}">${k === 'writing' ? 'Học câu lạc bộ' : 'Học theo câu hỏi'}</a>
 ${items ? `<a href="#keys/${k === 'reading' ? 'read' : 'listen'}">Học theo bộ đề</a>` : ''}
 <a href="#keys/tips/${k}">${k === 'writing' ? 'Mẹo viết thư' : 'Mẹo học hay'}</a></div>
 <details><summary>Danh sách theo phần</summary>
 <nav class="skill-parts" aria-label="${label} theo phần">${[0, 1, 2, 3].map((i) => `<a href="${partUrl(k, i)}"><b>${items ? groups[groupIds[k][i]][0].split(' ')[1] : 'Part ' + (i + 1)}</b><span>${labels[k]?.[i] || captions[i]}</span></a>`).join('')}</nav>
 ${items ? progress(items) : ''}</details></article>`;
}
export function hub() {
  return `<section class="key-house key-hub"><header class="key-title"><div><small>TIẾNG ANH</small><h1>Aptis Key</h1></div>
 <a class="btn" href="#keys/bank">${icon('search')} Tra nhanh 408 key</a></header>
 <div class="key-lanes">${lanes.map(lane).join('')}
 <article><h2>${icon('repeat')} Ôn tập</h2><div class="ap-links"><a href="#keys/round">Ôn nhanh 8 key</a><a href="#keys/wrong">Cần ôn · ${selectedList('wrong').length}</a><a href="#keys/saved">Đã lưu · ${selectedList('saved').length}</a></div></article>
 <article><h2>${icon('cards')} Ghi nhớ</h2><div class="ap-links"><a href="#keys/memo">Thẻ nhớ và bản tải</a><a href="#keys/tips">Mẹo nhớ key</a><a href="#studio">Luyện viết hai thư</a></div></article>
 </div><p class="helper">MEW tóm tắt mã và ý từ bộ tự luyện Aptis Free. Đề luyện, tranh và bài mẫu do MEW soạn. Âm thanh dùng giọng máy.</p></section>`;
}
const model = (
  label,
  text,
) => `<details class="ak-example"><summary>${label} · ${text.trim().split(/\s+/).length} từ</summary><p lang="en">${esc(text)}</p>
 <button type="button" class="btn" data-voice="en-GB" data-text="${esc(text)}">${icon('volume')} Nghe mẫu</button></details>`;
function guideIndex() {
  return (
    heading(
      'Mẹo học Aptis',
      'Chọn dạng bài để xem cách làm, thử nhớ lại rồi đối chiếu với ví dụ.',
    ) +
    `<div class="ak-list">
 ${[
   ['listening', 'Listening · 17 mẹo nhớ giọng nói', 'headphone'],
   ['reading', 'Reading · 11 câu chuyện nhớ tiêu đề', 'book'],
   ['speaking', 'Speaking · 4 khung nói và bài mẫu', 'mic'],
   ['writing', 'Writing · Hai email cho cùng một đề', 'edit'],
 ]
   .map(([k, label, g]) => route('keys/tips/' + k, label, g))
   .join('')}
 ${route('keys/memo', 'Học thuộc 408 key', 'cards')}</div>`
  );
}
function anchors(g) {
  const people = g === 'speakers';
  return `<div class="ak-mnemonics"><h3>${people ? '17 chủ đề · Chữ và số' : '11 chủ đề · Kể theo bảy ý'}</h3>
 ${sequence(g)
   .map(([, j]) => {
     const c = cue(g, j);
     const roles = (item) =>
       item.terms.map((t) => t[0].toUpperCase()).join(' · ') + ' (' + item.code + ')';
     return `<details class="ak-example"><summary>${j + 1}. ${esc(c.title)}</summary>
  ${people ? `<p>Nữ trước · <b>${roles(c)}</b><br>Nam trước · <b>${roles(cue(g, j, true))}</b></p>` : `<p lang="en"><b>${esc(c.terms.join(' → '))}</b></p><p>${esc(c.translations.join(' → '))}</p>`}
  <p>${esc(c.tip)}</p><a class="textlink" href="${cardUrl(g, j)}">Thử nhớ lại →</a></details>`;
   })
   .join('')}</div>`;
}
function guide(k) {
  return (
    heading(
      'Mẹo ' + skillName[k],
      'Mew biên soạn mẹo và ví dụ luyện tập. Luôn đối chiếu với nội dung đề đang làm.',
      '/tips',
      'Tất cả mẹo',
    ) +
    `<div class="ak-list">${tips[k]
      .map(([label, note], i) => {
        const g = groupIds[k]?.[i],
          path =
            k === 'writing'
              ? 'studio'
              : k === 'speaking'
                ? 'keys/speak/' + (i + 1)
                : 'keys/' + g + '/1';
        return `<section class="panel"><h2>${esc(label)}</h2><p>${esc(note)}</p><p>${esc(drills[k][i])}</p>
  ${g === 'speakers' || g === 'headings' ? anchors(g) : ''}
  ${k === 'speaking' ? model('Bài nói mẫu MEW · Part ' + (i + 1), spoken[i]) : ''}
  ${k === 'writing' && i >= 2 ? `<p><b>Book Club</b> · Đề xuất mời tác giả nào và chọn chủ đề gì cho buổi giao lưu của câu lạc bộ?</p>${model(i === 2 ? 'Email cho bạn' : 'Email cho quản lý', letters[i - 2])}` : ''}
  <div class="actions"><a class="textlink" href="#${path}">Luyện ngay →</a>${g ? `<a class="textlink" href="${cardUrl(g, 0)}">Ôn bằng thẻ</a>` : ''}</div></section>`;
      })
      .join('')}</div>`
  );
}
function speaking(part) {
  const hooks = [
    'Nơi học → góc yêu thích → lý do',
    'Bối cảnh → từng người → cuối tuần của mình',
    'Điểm chung → khác biệt → lựa chọn và lý do',
    'Kế hoạch ban đầu → thay đổi → cảm xúc → bài học',
  ];
  const prompts = [
    'Tell me about the place where you study. What do you like about it?',
    'Picture a family having a picnic by a lake on a warm day. Describe what each person is doing. Where do you usually go at weekends?',
    'Imagine a busy restaurant and a quiet kitchen at home. Compare these two places. Which would you prefer for a birthday dinner, and why?',
    'Tell me about a time when you had to change your plans. How did you feel? Why is it important to be flexible?',
  ];
  if (part) {
    const prompt = esc(prompts[part - 1]);
    return (
      heading('Speaking · Part ' + part, 'Key ý · Mẫu MEW', '/speaking', 'Speaking') +
      `<div class="ak-list"><section class="panel"><h2>${hooks[part - 1]}</h2><p lang="en">${prompt}</p>
  <button class="btn" data-voice="en-GB" data-text="${prompt}">${icon('volume')} Nghe đề</button>
  <p>${tips.speaking[part - 1][1]}</p>${model('Bài nói mẫu MEW · Part ' + part, spoken[part - 1])}${recordBlock('aptis-speak-' + part)}</section>
  ${route('keys/speak/' + ((part % 4) + 1), 'Part ' + ((part % 4) + 1), 'mic')}</div>`
    );
  }

  return `<section class="key-house key-speech">
  <div class="key-title"><div><a class="ak-back" href="#keys">Aptis Key</a><h1>Speaking</h1></div><small>144 MỤC · 4 PHẦN</small></div>
  <div class="speech-parts">${prompts.map((_, i) => `<article><a href="#keys/topics/s${i + 1}${i === 1 || i === 2 ? '/1' : ''}"><small>PART ${i + 1}</small><div><h2>${captions[i]}</h2><span>${entries['s' + (i + 1)].length} mục</span></div></a><a class="btn" href="#keys/speak/${i + 1}">${icon('mic')} Bài mẫu</a></article>`).join('')}</div>
  <div class="key-title"><p class="helper">Bản thu chỉ lưu trên thiết bị này. Bài mẫu do MEW soạn.</p><a class="textlink" href="#keys/tips/speaking">Mẹo Speaking</a></div></section>`;
}
function shelf(k, raw) {
  const gs = groupIds[k],
    active = gs[Number(raw) - 1] || gs[0],
    list = gs.flatMap((g) => sequence(g));
  return `<section class="key-house key-shelf">
 <div class="key-title"><div><a class="ak-back" href="#keys">Aptis Key</a><h1>${skillName[k]}</h1></div><div class="actions"><a class="btn" href="#keys/tips/${k}">Mẹo nhớ</a><a class="btn" href="#keys/${k === 'listening' ? 'listen' : 'read'}">Ôn theo bộ</a></div></div>
 ${!raw ? `<div class="ap-options ap-select">${gs.map((g, i) => `<article><a href="#keys/${g}/1"><b>${k === 'reading' ? 'Part' : 'Question'} ${groups[g][0].split(' ')[1]}</b> ${labels[k][i]}</a><a href="${partUrl(k, i)}">Danh sách ${lengths[g]} bài →</a></article>`).join('')}</div>` : ''}
<nav ${!raw ? 'hidden' : ''} class="part-select"  aria-label="Dạng bài ${skillName[k]}">${gs.map((g, i) => `<a href="${partUrl(k, i)}" ${g === active ? 'aria-current="page"' : ''}><small>Câu ${groups[g][0].split(' ')[1]}</small><b>${labels[k][i]}</b></a>`).join('')}</nav>
 ${gs
   .map((g) => {
     const items = sequence(g),
       next = (items.find((item) => result(item) !== true) || items[0])[1];
     const picked = items.filter((item) => memo()[idOf(item)]).length;
     return `<article class="panel key-part" ${raw && g === active ? '' : 'hidden'}>
 <div class="key-title"><div><small>${items.length} KEY</small><h2>${groups[g][1]}</h2></div>
 <div class="actions"><a class="btn" href="${cardUrl(g, next)}">${icon('cards')} Thẻ nhớ</a>
 <a class="btn primary" href="#keys/${g}/${next + 1}">${g === 'order' ? 'Xếp câu' : 'Làm bài'} ${next + 1}</a></div></div>
 ${progress(items)}
 <div class="number-filter"><div role="group" aria-label="Lọc key"><button data-filter-key="all" aria-pressed="true">Tất cả</button><button data-filter-key="miss" aria-pressed="false">Cần ôn · ${items.filter((x) => result(x) === false).length}</button><button data-filter-key="saved" aria-pressed="false">Đã lưu · ${picked}</button></div>
 <label>${icon('search')}<input type="search" data-find-key placeholder="Số hoặc chủ đề" aria-label="Tìm trong dạng bài"></label></div>
 <div class="key-numbers">${items
   .map((item, j) => {
     const title = esc(cue(g, j).title);
     return `<a class="${result(item) === true ? 'yes' : result(item) === false ? 'no' : ''}" ${memo()[idOf(item)] ? 'data-pinned' : ''} href="#keys/${g}/${j + 1}" aria-label="Bài ${j + 1} · ${title}" title="${title}">${j + 1}</a>`;
   })
   .join('')}</div>
 <p role="status" data-no-keys hidden>Chưa có key phù hợp với bộ lọc này.</p>
 </article>`;
   })
   .join('')}
 <p class="helper">${list.length} key · ${raw ? 'Màu xanh là bài đã làm đúng, màu đỏ là bài cần ôn.' : 'Chọn dạng để vào bài đầu tiên hoặc mở danh sách để chọn số bài.'}</p></section>`;
}
function bindShelf() {
  const root = document.querySelector('.key-shelf .key-part:not([hidden])');
  if (!root) return;
  const input = root.querySelector('[data-find-key]'),
    filters = root.querySelectorAll('[data-filter-key]');
  let selected = 'all';
  function update() {
    const text = fold(input.value.trim());
    let count = 0;
    for (const a of root.querySelectorAll('.key-numbers a')) {
      const hit =
        selected === 'all' ||
        (selected === 'miss' ? a.classList.contains('no') : a.hasAttribute('data-pinned'));
      a.hidden = !(
        hit &&
        (/^\d+$/.test(text) ? Number(text) === Number(a.textContent) : fold(a.title).includes(text))
      );
      if (!a.hidden) count++;
    }
    root.querySelector('[data-no-keys]').hidden = !!count;
  }
  input.oninput = update;
  for (const b of filters)
    b.onclick = () => {
      selected = b.dataset.filterKey;
      for (const el of filters) el.setAttribute('aria-pressed', String(el === b));
      update();
    };
}
function sets(mode) {
  const listen = mode === 'listen',
    name = listen ? 'Listening' : 'Reading';
  return (
    heading(
      name + ' · Luyện theo bộ',
      listen
        ? 'Mỗi bộ gồm 14 câu ngắn, 2 bài ghép và 2 bài nghe dài. Một số bài ghép được ôn lại giữa các bộ.'
        : 'Mỗi bộ gồm 5 bài luyện. Bộ 12–14 dùng lại bài ghép tiêu đề của bộ 1–3 để ôn.',
    ) +
    `<div class="ak-sets">${Array.from({ length: series[mode] }, (_, i) => {
      const list = sequence(mode, i + 1),
        n = list.findIndex((x) => result(x) === undefined);
      return `<a class="panel" href="#keys/${mode}/${i + 1}/${n + 1 || 1}"><h2>Bộ ${String(i + 1).padStart(2, '0')} <span>→</span></h2>${progress(list)}</a>`;
    }).join('')}</div>`
  );
}
function review(mode) {
  const items = selectedList(mode);
  return (
    heading(mode === 'wrong' ? 'Ôn câu sai' : 'Câu đã lưu', items.length + ' mục') +
    `<div class="ak-list">${items.map(([g, i]) => route('keys/' + g + '/' + (i + 1) + '/' + mode, groups[g][0] + ' · Mục ' + (i + 1), 'repeat')).join('') || '<p>Chưa có câu nào trong danh sách này.</p>' + route('keys/short/1', 'Bắt đầu nghe', 'headphone')}</div>`
  );
}
let current = null,
  speed = 1,
  volume = 1,
  instant = false;
const sessions = new Map();
const memoKey = (x) => x.prefix + x.pos + (x.male ? '/m' : '');

export function lab(mode, n, sub) {
  if (['grammar', 'solutions'].includes(mode) || (mode === 'tips' && n === 'grammar')) return hub();
  if (mode === 'listening' || mode === 'reading') return shelf(mode, n);
  if (Object.hasOwn(series, mode) && !n) return sets(mode);
  if (mode === 'wrong' || mode === 'saved') return review(mode);
  if (mode === 'writing') return topicPage('w1', null, true);
  if (mode === 'topics') return topicPage(n, sub);
  if (mode === 'speaking') return speaking();
  if (mode === 'speak' && /^[1-4]$/.test(n)) return speaking(Number(n));

  if (mode === 'tips' && !n) return guideIndex();
  if (mode === 'tips' && Object.hasOwn(tips, n)) return guide(n);
  const isSet = Object.hasOwn(series, mode);
  const set = isSet ? Number(n) : 0,
    list = sequence(mode, set);
  const pos = Number((isSet ? sub : n) || 1);
  if (!Number.isInteger(pos) || !list[pos - 1]) return hub();
  const [group, i] = list[pos - 1];
  const from = !isSet && ['saved', 'wrong'].includes(sub) ? sub : null;
  current = {
    list,
    mode,
    group,
    i,
    pos,
    set,
    from,
    male: false,
    prefix: '#keys/' + mode + '/' + (isSet ? set + '/' : ''),
  };
  const s = sessions.get(memoKey(current));
  if (s && !from) Object.assign(current, s);
  else {
    current.checked = false;
    current.picks = group === 'order' ? shuffledOrder(exercise(group, i).questions) : [];
    if (group === 'order') remember(current);
  }
  return quiz(current);
}
function questionRows(q, picks, checked, group) {
  return q.questions
    .map(({ question, choices, code }, j) => {
      if (group === 'pairs') {
        const state = picks[j] === code ? 'yes' : 'no';
        return `<label class="ap-pick ${checked ? state : ''}">${esc(question.replace('Speaker', 'Person'))}
 <select data-pick="${j}" ${checked ? 'disabled' : ''}><option value="">Chọn đáp án</option>${choices.map(([id, label]) => `<option value="${esc(id)}" ${picks[j] === id ? 'selected' : ''}>${esc(id)}. ${esc(label)}</option>`).join('')}</select>
 ${checked ? `<strong>${state === 'yes' ? '✓ Đúng' : '✕ ' + esc(code)}</strong>` : ''}</label>`;
      }
      const wide = choices.some(([, label]) => label.length > 10);
      return `<fieldset class="ak-question ${q.questions.length === 1 ? 'single' : wide ? 'wide' : 'compact'}" ${checked ? 'disabled' : ''}>
  <legend>${q.questions.length > 1 ? `<span>${j + 1}.</span> ` : ''}${esc(question)}</legend>
  <div>${choices
    .map(([id, label]) => {
      const picked = picks[j] === id;
      const verdict = checked ? (id === code ? 'yes' : picked ? 'no' : '') : '';
      return `<label class="ak-choice ${verdict}"><input type="radio" name="option-${j}" data-pick="${j}" value="${esc(id)}" ${picked ? 'checked' : ''}><span>${label === id ? '' : `<b>${id}.</b> `}${esc(label)}</span>${verdict ? `<strong aria-label="${verdict === 'yes' ? 'Đáp án đúng' : 'Đáp án sai'}">${verdict === 'yes' ? '✓' : '×'}</strong>` : ''}</label>`;
    })
    .join('')}</div></fieldset>`;
    })
    .join('');
}
function audio(q, x) {
  return `<div class="ak-player">
 <audio controls preload="metadata" aria-label="Bài nghe số ${x.i + 1}" src="${q.audio}"></audio>
 <select data-rate aria-label="Tốc độ nghe">${[0.65, 0.8, 1, 1.15, 1.3].map((rate) => `<option value="${rate}" ${rate === speed ? 'selected' : ''}>${rate}×</option>`).join('')}</select>
 <button data-replay aria-label="Nghe lại từ đầu" title="Nghe lại từ đầu">${icon('repeat')}</button></div>
 <div class="ak-source"><span>Giọng Mew · <span id="ak-plays">Nghe không giới hạn</span></span></div>`;
}
function feedback(q, x) {
  const report = gradeExercise(q, x.picks);
  if (q.order) return orderResult(q, report);
  return `<div class="ak-feedback ${report.perfect ? 'yes' : 'no'}"><b>${report.perfect ? 'Chính xác!' : q.questions.length === 1 ? 'Chưa đúng' : 'Đúng ' + report.correct + '/' + q.questions.length + ' ý'}   ·   Key ${esc(report.key)}</b>
 ${q.clue ? `<p>${esc(q.clue)}</p>` : ''}${!report.perfect ? '<p>Đã thêm vào mục Ôn câu sai. Chọn lại đúng tất cả để hoàn thành.</p>' : ''}</div>`;
}
function actions(q, x) {
  return `<div class="ak-answers">${q.order ? orderBoard(q, x) : questionRows(q, x.picks, x.checked, x.group)}</div>
 <div id="ak-feedback" role="status" tabindex="-1">${x.checked ? feedback(q, x) : ''}</div>
 <div class="ak-buttons"><button class="btn" data-move="-1" ${x.pos <= 1 ? 'disabled' : ''}>Trước</button>
 ${x.checked ? `<button class="btn" data-again>${icon('repeat')} Làm lại</button>` : `<button class="btn primary" data-grade>Kiểm tra</button>`}
 <button class="btn ${x.checked ? 'primary' : ''}" data-move="1">${x.from ? 'Danh sách' : x.pos === x.list.length ? 'Tổng kết' : 'Tiếp'}</button></div>
 <div class="ak-aids">
 ${x.group === 'grammar' ? '' : `<a class="textlink" href="#keys/memo/${x.group}/${x.i + 1}">Ôn bằng thẻ · ${groups[x.group][0]}</a>`}
 ${['pairs', 'long'].includes(x.group) ? '<p class="helper">Aptis Free có đảo đáp án. Chữ cái chỉ đúng với thứ tự trên bài Mew này. Dùng thẻ để nhớ theo nghĩa.</p>' : ''}
 ${q.lines ? `<details><summary>${icon('book')} Xem lời thoại</summary>${q.lines.map(([v, line]) => `<p lang="en">${x.group === 'speakers' ? `<strong>${v === 'slt' ? 'Nữ' : 'Nam'} · </strong>` : ''}${esc(line)}</p>`).join('')}</details>` : ''}
 <details><summary>${icon('target')} Mẹo làm bài</summary><p>${tips[skill(x.group)][groupIds[skill(x.group)].indexOf(x.group)][1]}</p></details>
 </div>
`;
}
function quiz(x) {
  const { group: g, pos, i, set, list, mode, from, male } = x;
  const [name, task, path] = groups[g],
    key = idOf([g, i]);
  const q = exercise(g, i, male);
  const parent = from || (set ? mode : skill(g) === 'grammar' ? '' : skill(g));
  const text = from
    ? from === 'wrong'
      ? 'Ôn câu sai'
      : 'Câu đã lưu'
    : set
      ? 'Bộ ' + set
      : skillName[skill(g)];
  return `<div class="ak-quiz" id="ak-quiz" data-study-group="${g}" data-study-index="${i}" data-study-male="${!!male}">
 <div class="ak-bar"><a class="ak-back" href="#keys">‹ Key Aptis</a>
 ${parent ? `<a href="#keys/${parent}">${text}</a> · ` : ''}<strong>${name}</strong>
 <button data-mark aria-label="Lưu câu này" aria-pressed="${!!memo()[key]}">${icon('bookmark')}<span>${memo()[key] ? 'Đã lưu' : 'Lưu'}</span></button></div>
 <section class="panel ak-paper">
 <div class="ak-top"><form id="ak-jump"><label for="ak-num">${set || q.order ? 'Bài' : 'Câu'}</label><input id="ak-num" name="number" type="number" inputmode="numeric" min="1" max="${list.length}" value="${pos}" required><span>/ ${list.length}</span><button aria-label="Tới câu đã nhập" title="Tới câu đã nhập">→</button></form>
 <details class="ak-index"><summary>${icon('grid')} Danh sách</summary><div>${list.map((item, j) => `<a class="${result(item) === true ? 'yes' : result(item) === false ? 'no' : ''}" href="${x.prefix}${j + 1}" ${pos === j + 1 ? 'aria-current="step"' : ''}>${j + 1}</a>`).join('')}</div></details></div>
 <div class="ak-line"><i style="width:${(100 * pos) / list.length}%"></i></div>
 ${g === 'speakers' ? `<div class="ak-switch"><button data-first="f" aria-pressed="${!male}">Nữ nói trước</button><button data-first="m" aria-pressed="${male}">Nam nói trước</button></div>` : ''}
 ${q.audio ? audio(q, x) : `<div class="ak-source"><span>${q.order ? 'Bài luyện Mew · ' + esc(groups[g][0]) + ' · ' + (i + 1) : q.memory ? 'Luyện nhớ mã theo thứ tự' : 'Bài luyện Mew'}</span></div>`}
 ${q.title ? `<h1>${esc(q.title)}</h1>` : ''}
 ${q.questions.length > 1 ? `<p class="ak-task">${q.order ? 'Sắp xếp 5 câu sau thành một đoạn văn có nghĩa.' : task}${g === 'pairs' ? ' · Hai phương án không dùng' : ''}${q.memory ? ' · Mỗi mã dùng một lần' : ''}</p>` : ''}
 ${q.passage ? `<section class="ak-passage" lang="en">${q.passage.map((p) => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
 <div id="ak-work">${actions(q, x)}</div>
 <details class="key-hint" data-show-key><summary>Xem key và mẹo nhớ</summary><div></div></details>
 <div class="ak-settings">${q.order ? '<span class="ao-shortcut">Alt + ↑ / ↓ để di chuyển câu</span>' : `<label><input type="checkbox" data-instant ${instant ? 'checked' : ''}> Chấm ngay khi chọn đủ</label>`}
 ${q.audio ? `<label><input type="checkbox" data-twice ${twice ? 'checked' : ''}> Nghe tối đa 2 lượt</label>` : ''}
 <button type="button" data-clock>${icon('clock')} <span>Hẹn giờ ${minutes(x)} phút</span></button></div></section>
 <div class="ak-progress-foot">${progress(list)}</div>
 </div>`;
}
function summary(x) {
  const { right, done } = totals(x.list);
  const missed = x.list.filter((item) => result(item) === false),
    pending = x.list.findIndex((item) => result(item) === undefined);
  return (
    heading('Tổng kết', x.set ? 'Bộ ' + x.set : groups[x.group][0]) +
    `<section class="ak-list"><div class="panel"><h2>Đúng ${right}/${x.list.length} mục</h2>
 <p>${done - right} mục cần ôn · ${x.list.length - done} mục chưa kiểm tra. Tính theo kết quả gần nhất.</p>
 ${pending >= 0 ? `<a class="btn primary" href="${x.prefix}${pending + 1}">Làm tiếp</a>` : ''}
 <button class="btn" data-restart>Luyện lại từ đầu</button></div>
 ${missed.map(([g, i]) => route('keys/' + g + '/' + (i + 1) + '/wrong', groups[g][0] + ' · Mục ' + (i + 1), 'repeat')).join('')}</section>`
  );
}
function remember(x) {
  sessions.set(memoKey(x), { checked: x.checked, picks: [...x.picks] });
}
function mountOrder() {
  const board = document.querySelector('.ao-board');
  if (!board) return;
  const x = current;
  bindOrderBoard(board, (from, to, swap) => {
    if (!board.isConnected || x !== current || x.checked) return;
    x.picks = moveSentence(x.picks, from, to, swap);
    remember(x);
    const q = exercise(x.group, x.i);
    board.outerHTML = orderBoard(q, x);
    mountOrder();
  });
}
function redrawWork(x) {
  const q = exercise(x.group, x.i, x.male);
  document.querySelector('#ak-work').innerHTML = actions(q, x);
  mountOrder();
  document.querySelector('.ak-progress-foot').innerHTML = progress(x.list);
  const badge = document.querySelector('.ak-index [aria-current]');
  if (badge)
    badge.className = result([x.group, x.i]) === false ? 'no' : result([x.group, x.i]) ? 'yes' : '';
}
let player,
  twice = true,
  alarm,
  deadline = 0,
  clockPrefix = '';
const minutes = (x) => (skill(x.group) === 'reading' ? 35 : 40);
const counts = new Map();
function tick() {
  const label = document.querySelector('[data-clock] span');
  if (!label) return;
  const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  if (deadline && left === 0) {
    deadline = 0;
    clearInterval(alarm);
    toast('Hết giờ luyện. Hãy kiểm tra các câu còn lại trước khi xem tổng kết.');
  }
  label.parentNode.setAttribute('aria-pressed', String(!!left));
  label.textContent = left
    ? String(Math.floor(left / 60)).padStart(2, '0') +
      ':' +
      String(left % 60).padStart(2, '0') +
      ' · Dừng'
    : 'Hẹn giờ ' + minutes(current) + ' phút';
}
function stop() {
  clearInterval(alarm);
  if (player) {
    player.pause();
    player = null;
  }
}
export function mountLab() {
  bindShelf();
  mountTopics();
  stop();
  mountOrder();
  const hint = document.querySelector('[data-show-key]');
  if (hint && current) {
    const { group, i, male } = current;
    hint.ontoggle = () => {
      if (!hint.open) return;
      const c = cue(group, i, male);
      hint.querySelector('div').innerHTML =
        `<h3>${esc(c.answer)}</h3><p>${esc(c.tip)}</p><div class="actions"><button class="btn" data-voice="en-GB" data-text="${esc(c.voice)}">${icon('volume')} Nghe key</button><a class="textlink" href="${cardUrl(group, i)}">Thử nhớ lại →</a></div>`;
    };
  }
  if (!document.querySelector('[data-clock]')) {
    deadline = 0;
    return;
  }
  if (clockPrefix !== current.prefix) deadline = 0;
  if (deadline) {
    tick();
    alarm = setInterval(tick, 1000);
  }
  const el = document.querySelector('#ak-quiz audio');
  if (!el) return;
  player = el;
  el.defaultPlaybackRate = el.playbackRate = speed;
  el.volume = volume;
  const key = memoKey(current),
    note = document.querySelector('#ak-plays');
  const replay = document.querySelector('[data-replay]');
  let started = false;
  const update = () => {
    const plays = counts.get(key) || 0;
    const locked = twice && plays >= 2;
    note.textContent = twice
      ? 'Còn ' + Math.max(0, 2 - plays) + '/2 lượt'
      : plays
        ? 'Đã nghe ' + plays + ' lượt'
        : 'Nghe không giới hạn';
    replay.disabled = locked;
    el.controls = !(locked && !started);
    if (!el.controls) note.textContent = 'Hết lượt · bỏ giới hạn để nghe tiếp';
  };
  document.querySelector('[data-twice]').onchange = (e) => {
    twice = e.target.checked;
    if (twice) counts.set(key, started ? 1 : 0);
    update();
  };
  el.onplaying = () => {
    if (started) return;
    const plays = counts.get(key) || 0;
    if (twice && plays >= 2) {
      el.pause();
      update();
      return;
    }
    started = true;
    counts.set(key, plays + 1);
    update();
  };
  el.onended = () => {
    started = false;
    update();
  };
  replay.onclick = () => {
    if (started && !el.paused) el.pause();
    started = false;
    el.currentTime = 0;
    el.play().catch(() => toast('Hãy mở lời thoại nếu âm thanh chưa tải được.'));
  };
  update();
  el.onvolumechange = () => {
    volume = el.volume;
  };
  el.onratechange = () => {
    if (el.playbackRate > 0 && el.playbackRate <= 2) speed = el.playbackRate;
  };
  el.onerror = () => {
    note.textContent = 'Không tải được âm thanh. Hãy mở lời thoại bên dưới.';
  };
}
window.addEventListener('pagehide', stop);
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'ak-jump') return;
  e.preventDefault();
  location.hash = current.prefix + Number(e.target.elements.number.value);
});
document.addEventListener('change', (e) => {
  const el = e.target,
    x = current;
  if (!x || !el.closest('#ak-quiz')) return;
  if (el.matches('[data-instant]')) {
    instant = el.checked;
    return;
  }
  if (el.matches('[data-rate]') && player) {
    speed = Number(el.value);
    player.playbackRate = speed;
    return;
  }
  if (!el.matches('[data-pick]') || x.checked) return;
  const index = Number(el.dataset.pick);
  if (['pairs', 'headings'].includes(x.group)) {
    const other = x.picks.indexOf(el.value);
    if (el.value && other >= 0 && other !== index) {
      x.picks[other] = '';
      const old = document.querySelector('input[name="option-' + other + '"]:checked');
      if (old) old.checked = false;
      const previous = document.querySelector('select[data-pick="' + other + '"]');
      if (previous) previous.value = '';
      toast('Đã chuyển lựa chọn từ ý ' + (other + 1) + ' sang ý ' + (index + 1) + '.');
    }
  }
  x.picks[index] = el.value;
  remember(x);
  document.querySelector('#ak-feedback').textContent = '';
  if (instant && exercise(x.group, x.i, x.male).questions.every((_, i) => x.picks[i]))
    document.querySelector('[data-grade]').click();
});
document.addEventListener('click', (e) => {
  const button = e.target.closest('#ak-quiz button'),
    x = current;
  if (!button || !x) return;
  const d = button.dataset;
  if ('clock' in d) {
    clearInterval(alarm);
    deadline = deadline ? 0 : Date.now() + minutes(x) * 60000;
    clockPrefix = x.prefix;
    tick();
    if (deadline) alarm = setInterval(tick, 1000);
  } else if ('mark' in d) {
    const id = idOf([x.group, x.i]),
      value = !memo()[id];
    save(id, value);
    button.setAttribute('aria-pressed', String(value));
    button.querySelector('span').textContent = value ? 'Đã lưu' : 'Lưu';
  } else if (d.first) {
    x.male = d.first === 'm';
    x.picks = [];
    x.checked = false;
    Object.assign(x, sessions.get(memoKey(x)));
    document.querySelector('#ak-quiz').outerHTML = quiz(x);
    mountLab();
  } else if ('grade' in d) {
    const q = exercise(x.group, x.i, x.male);
    const missing = q.questions.findIndex((_, j) => !x.picks[j]);
    if (missing !== -1) {
      document.querySelector('#ak-feedback').textContent =
        q.questions.length === 1
          ? 'Hãy chọn một đáp án.'
          : 'Chọn đáp án cho ý ' + (missing + 1) + '.';
      document.querySelector('[data-pick="' + missing + '"]').focus();
      return;
    }
    x.checked = true;
    remember(x);
    save('result-' + idOf([x.group, x.i]), gradeExercise(q, x.picks).perfect);
    document
      .querySelector('#ak-quiz')
      .dispatchEvent(
        new CustomEvent('mew-aptis-graded', { bubbles: true, detail: idOf([x.group, x.i]) }),
      );
    redrawWork(x);
    document.querySelector('#ak-feedback').focus();
  } else if ('again' in d || 'mix' in d || 'fixOrder' in d) {
    x.checked = false;
    if (x.group === 'order') {
      stopVoice();
      if (!('fixOrder' in d)) x.picks = shuffledOrder(exercise('order', x.i).questions, x.picks);
    } else x.picks = [];
    remember(x);
    redrawWork(x);
    if ('mix' in d) {
      document.querySelector('[data-mix]').focus({ preventScroll: true });
      document.querySelector('#ao-status').textContent =
        'Đã trộn lại 5 câu. Chạm hai câu để đổi chỗ.';
      return;
    }
    if (player) {
      player.pause();
      player.currentTime = 0;
      counts.delete(memoKey(x));
      mountLab();
    }
    document.querySelector('#ak-quiz').scrollIntoView();
  } else if ('move' in d) {
    if (x.from && d.move === '1') {
      location.hash = '#keys/' + x.from;
      return;
    }
    const n = x.pos + Number(d.move);
    if (n <= x.list.length) location.hash = x.prefix + n;
    else {
      stop();
      document.querySelector('#ak-quiz').innerHTML = summary(x);
      window.scrollTo(0, 0);
    }
  } else if ('restart' in d) {
    for (const map of [sessions, counts])
      for (const k of map.keys()) if (k.startsWith(x.prefix)) map.delete(k);
    deadline = 0;
    if (location.hash === x.prefix + '1') {
      document.querySelector('#ak-quiz').outerHTML = lab(x.mode, x.set || 1, 1);
      mountLab();
    } else location.hash = x.prefix + 1;
  }
});
