import { keyStart } from './aptis-start.js';
import { tips, drills, skillName, tipPath, spoken, letters } from './aptis-guides.mjs';
import { solutions, solutionNote, rowLabels } from './aptis-solutions.mjs';
import { cue, cardUrl } from './aptis-cues.mjs';
import {
  bindOrderBoard,
  moveSentence,
  orderBoard,
  orderResult,
  shuffledOrder,
} from './aptis-order.js';
import { esc, icon, toast } from './ui.js';
import { readDoc, saveDoc } from './features/account/account.js';
import { exercise, gradeExercise, groups, lengths, sequence, series } from './aptis-practice.mjs';
import { recordBlock, stopVoice } from './media.js';

const memo = () => readDoc('aptis') || {};
const save = (id, value) => saveDoc('aptis', { ...memo(), [id]: value });
const external = (page, label) =>
  `<a class="ak-ext" target="_blank" rel="noopener noreferrer" href="https://aptis.aixstores.com/${page}.html">${label} <svg viewBox="0 0 18 18" width="13" height="13" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M3 15 15 3M4 3h11v11"/></svg></a>`;
const ids = Object.keys(groups);
const groupIds = { listening: ids.slice(0, 4), reading: ids.slice(4, 8), grammar: ['grammar'] };
const skill = (g) =>
  groupIds.listening.includes(g) ? 'listening' : g === 'grammar' ? 'grammar' : 'reading';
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
export function hub() {
  const saved = selectedList('saved').length,
    wrong = selectedList('wrong').length;
  const cards = [
    [
      'Reading',
      'book',
      '#3179f5',
      [
        ['keys/reading', 'Học theo dạng câu'],
        ['keys/order/1', 'Xếp câu Reading 2–3', 'list'],
        ['keys/read', 'Luyện theo bộ', 'cards'],
        ['keys/tips/reading', 'Mẹo đọc', 'target'],
      ],
    ],
    [
      'Listening',
      'headphone',
      '#ed5363',
      [
        ['keys/listening', 'Học theo dạng câu'],
        ['keys/listen', 'Luyện theo bộ', 'cards'],
        ['keys/tips/listening', 'Mẹo nghe', 'target'],
      ],
    ],
    [
      'Speaking',
      'mic',
      '#0daec5',
      [
        ['keys/speaking', 'Luyện nói 4 phần', 'mic'],
        ['studio', '40 chủ đề', 'cards'],
        ['keys/tips/speaking', 'Mẹo nói', 'target'],
      ],
    ],
    [
      'Writing',
      'edit',
      '#219b6f',
      [
        ['studio', 'Luyện viết thư', 'edit'],
        ['keys/tips/writing', 'Mẹo viết', 'target'],
      ],
    ],
    [
      'Grammar',
      'book',
      '#8166ed',
      [
        ['keys/grammar/1', 'Luyện ngữ pháp'],
        ['keys/solutions', 'Giải 10 bộ Grammar', 'cards'],
        ['keys/tips/grammar', 'Mẹo chọn từ', 'target'],
      ],
    ],
    [
      'Ôn tập',
      'repeat',
      '#326be8',
      [
        ['keys/memo', 'Học thuộc 408 key', 'cards'],
        ['keys/tips', 'Tất cả mẹo', 'target'],
        ['keys/wrong', 'Câu sai · ' + wrong, 'repeat'],
        ['keys/saved', 'Đã lưu · ' + saved, 'bookmark'],
        ['keys/bank', 'Tra cứu 408 key', 'search'],
      ],
    ],
  ];
  const next = all.find((x) => result(x) === undefined) || all[0];
  return `<div class="ak-home">
 <div class="page-head"><div><h1>Key Aptis</h1><p>Chọn đáp án, kiểm tra từng câu và ôn lại chỗ sai.</p></div>
 <a class="btn primary" href="#keys/${next[0]}/${next[1] + 1}">${icon('play')} ${next === all[0] ? 'Bắt đầu nghe' : 'Học tiếp'} · ${next[1] + 1}</a></div>
 ${keyStart()}<div class="ak-grid">${cards.map(([name, glyph, color, actions]) => `<section style="--tile:${color}"><h2><i>${icon(glyph)}</i>${name}</h2>${actions.map((a) => route(...a)).join('')}</section>`).join('')}</div>
 <div class="ak-note">${icon('headphone')}<div><b>299 bài nghe · 109 mục đọc · 28 câu ngữ pháp</b><p>Mew biên soạn lời thoại, giọng tổng hợp và bài luyện theo mã tham khảo. Để nghe bản thu hoặc xem đề gốc, mở ${external('home', 'Aptis Free')}.</p></div></div></div>`;
}
const model = (
  label,
  text,
) => `<details class="ak-example"><summary>${label} · ${text.trim().split(/\s+/).length} từ</summary><p lang="en">${esc(text)}</p>
 <button type="button" class="btn" data-voice="en-GB" data-text="${esc(text)}">${icon('volume')} Nghe mẫu</button></details>`;
const grammarLink = () => route('keys/solutions', '10 bộ Grammar · Lời giải gợi ý', 'list');
function solutionPage(n) {
  const list = heading('Giải Grammar & Vocabulary', solutionNote, '/tips/grammar', 'Mẹo Grammar');
  if (!/^(?:[1-9]|10)$/.test(n))
    return (
      list +
      `<div class="ak-list">${solutions.map(({ title, label }, i) => route('keys/solutions/' + (i + 1), label + ' · ' + title, 'book')).join('')}${external('grammar_bode', 'Danh sách bài trên Aptis Free')}</div>`
    );
  const i = Number(n) - 1,
    { label, title, rows, source, notes } = solutions[i];
  return (
    heading(label + ' · ' + title, solutionNote, '/solutions', '10 bộ Grammar') +
    `<div class="ak-list">
 <div class="actions">${external(source, 'Mở đề tự luyện gốc')}<a class="textlink" href="#keys/tips/grammar">Xem mẹo ngữ pháp</a></div>
 <section class="panel"><h2>Ngữ pháp</h2><p>Thử trả lời trước rồi mở từng nhóm để so đáp án.</p>
 ${rows
   .map(
     (
       row,
       j,
     ) => `${j === 5 ? '</section><section class="panel"><h2>Từ vựng</h2><p>Mỗi câu gồm năm ô, tính từ trên xuống.</p>' : ''}
 <details class="ak-sol"><summary>Câu ${rowLabels[j]}</summary><ol start="${j < 5 ? j * 5 + 1 : 1}">${row.map((word) => `<li>${esc(word)}</li>`).join('')}</ol></details>`,
   )
   .join('')}</section>
 <section class="panel"><h2>Điểm dễ nhầm</h2>${notes.map((s) => `<p>${esc(s)}</p>`).join('')}</section>
 <div class="actions">${i ? `<a class="btn" href="#keys/solutions/${i}">‹ Bộ trước</a>` : ''}${i < 9 ? `<a class="btn primary" href="#keys/solutions/${i + 2}">Bộ sau ›</a>` : '<a class="btn primary" href="#keys/solutions">Tất cả các bộ</a>'}</div></div>`
  );
}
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
   ['grammar', 'Grammar · 9 nhóm quy tắc', 'list'],
 ]
   .map(([k, label, g]) => route('keys/tips/' + k, label, g))
   .join('')}
 ${grammarLink()}${route('keys/memo', 'Học thuộc 408 key', 'cards')}</div>`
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
    `<div class="ak-list">${k === 'grammar' ? grammarLink() : ''}${tips[k]
      .map(([label, note], i) => {
        const g = groupIds[k]?.[i],
          path =
            k === 'writing'
              ? 'studio'
              : k === 'speaking'
                ? 'keys/speak/' + (i + 1)
                : k === 'grammar'
                  ? 'keys/grammar/1'
                  : 'keys/' + g + '/1';
        return `<section class="panel"><h2>${esc(label)}</h2><p>${esc(note)}</p><p>${esc(drills[k][i])}</p>
  ${g === 'speakers' || g === 'headings' ? anchors(g) : ''}
  ${k === 'speaking' ? model('Bài nói mẫu · Part ' + (i + 1), spoken[i]) : ''}
  ${k === 'writing' && i >= 2 ? `<p><b>Book Club</b> · Đề xuất mời tác giả nào và chọn chủ đề gì cho buổi giao lưu của câu lạc bộ?</p>${model(i === 2 ? 'Email cho bạn' : 'Email cho quản lý', letters[i - 2])}` : ''}
  <div class="actions"><a class="textlink" href="#${path}">Luyện ngay →</a>${g && k !== 'grammar' ? `<a class="textlink" href="${cardUrl(g, 0)}">Ôn bằng thẻ</a>` : ''}</div></section>`;
      })
      .join('')}${external(tipPath[k], 'Mở hướng dẫn trên Aptis Free')}</div>`
  );
}
function speaking(part) {
  const prompts = [
    'Tell me about the place where you study. What do you like about it?',
    'Picture a family having a picnic by a lake on a warm day. Describe what each person is doing. Where do you usually go at weekends?',
    'Imagine a busy restaurant and a quiet kitchen at home. Compare these two places. Which would you prefer for a birthday dinner, and why?',
    'Tell me about a time when you had to change your plans. How did you feel? Why is it important to be flexible?',
  ];
  if (part) {
    const prompt = esc(prompts[part - 1]);
    return (
      heading('Speaking · Part ' + part, 'Bài luyện bằng lời gợi cảnh.', '/speaking', 'Speaking') +
      `<div class="ak-list"><section class="panel"><p lang="en">${prompt}</p>
  <button class="btn" data-voice="en-GB" data-text="${prompt}">${icon('volume')} Nghe đề</button>
  <p>${tips.speaking[part - 1][1]}</p>${model('Bài nói mẫu · Part ' + part, spoken[part - 1])}${external('speaking_question' + part, 'Xem đề và bài mẫu gốc · Part ' + part)}${recordBlock('aptis-speak-' + part)}</section>
  ${route('keys/speak/' + ((part % 4) + 1), 'Part ' + ((part % 4) + 1), 'mic')}</div>`
    );
  }
  return (
    heading('Speaking', 'Bốn bài luyện bằng lời gợi cảnh. Bản thu được giữ trên thiết bị.') +
    `<div class="ak-list">${prompts.map((p, i) => `<section class="panel"><h2>Part ${i + 1}</h2><p lang="en">${p}</p><button class="btn" data-voice="en-GB" data-text="${esc(p)}">${icon('volume')} Nghe đề</button> <a class="textlink" href="#keys/speak/${i + 1}">Thu âm →</a> <p>${external('speaking_question' + (i + 1), 'Xem bài mẫu Aptis Free · Part ' + (i + 1))}</p></section>`).join('')}${external('speaking_question', 'Đề Speaking gốc')}</div>`
  );
}
function shelf(k) {
  const source = k === 'reading' ? 'reading_question' : 'listening_question';
  return (
    heading(
      skillName[k],
      'Chọn một dạng để luyện. Bạn có thể nhập số bất kỳ để nhảy tới câu cần học.',
    ) +
    `<div class="ak-list">${groupIds[k]
      .map((g) => {
        const items = sequence(g),
          n = items.findIndex((x) => result(x) === undefined);
        return `<a class="panel" href="#keys/${g}/${n + 1 || 1}"><h2>${groups[g][0]} <span>→</span></h2><p>${groups[g][1]} · ${lengths[g]} mục</p>${progress(items)}</a>`;
      })
      .join('')}${external(source, 'Các dạng bài trên Aptis Free')}</div>`
  );
}
function sets(mode) {
  const listen = mode === 'listen',
    name = listen ? 'Listening' : 'Reading';
  return (
    heading(
      name + ' · Luyện theo bộ',
      listen
        ? 'Mỗi bộ gồm 14 câu ngắn, 2 bài ghép và 2 bài nghe dài. Một số bài ghép được ôn lại giữa các bộ.'
        : 'Mỗi bộ gồm 5 bài luyện từ điền từ đến ghép tiêu đề.',
    ) +
    `<div class="ak-sets">${Array.from({ length: series[mode] }, (_, i) => {
      const list = sequence(mode, i + 1),
        n = list.findIndex((x) => result(x) === undefined);
      return `<a class="panel" href="#keys/${mode}/${i + 1}/${n + 1 || 1}"><h2>Bộ ${String(i + 1).padStart(2, '0')} <span>→</span></h2>${progress(list)}</a>`;
    }).join(
      '',
    )}</div>${external(listen ? 'listening_bode' : 'reading_bode', 'Bộ đề tại Aptis Free')}`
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
  if (mode === 'listening' || mode === 'reading') return shelf(mode);
  if (Object.hasOwn(series, mode) && !n) return sets(mode);
  if (mode === 'wrong' || mode === 'saved') return review(mode);
  if (mode === 'speaking') return speaking();
  if (mode === 'speak' && /^[1-4]$/.test(n)) return speaking(Number(n));
  if (mode === 'solutions') return solutionPage(n);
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
function questionRows(q, picks, checked) {
  return q.questions
    .map(({ question, choices, code }, j) => {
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
 <div class="ak-source"><span>Giọng Mew · <span id="ak-plays">Nghe không giới hạn</span></span>${external(groups[x.group][2], 'Bài gốc')}</div>`;
}
function feedback(q, x) {
  const report = gradeExercise(q, x.picks);
  if (q.order) return orderResult(q, report);
  return `<div class="ak-feedback ${report.perfect ? 'yes' : 'no'}"><b>${report.perfect ? 'Chính xác!' : q.questions.length === 1 ? 'Chưa đúng' : 'Đúng ' + report.correct + '/' + q.questions.length + ' ý'}   ·   Key ${esc(report.key)}</b>
 ${q.clue ? `<p>${esc(q.clue)}</p>` : ''}${!report.perfect ? '<p>Đã thêm vào mục Ôn câu sai. Chọn lại đúng tất cả để hoàn thành.</p>' : ''}</div>`;
}
function actions(q, x) {
  return `<div class="ak-answers">${q.order ? orderBoard(q, x) : questionRows(q, x.picks, x.checked)}</div>
 <div id="ak-feedback" role="status" tabindex="-1">${x.checked ? feedback(q, x) : ''}</div>
 <div class="ak-aids">
 ${x.group === 'grammar' ? '' : `<a class="textlink" href="#keys/memo/${x.group}/${x.i + 1}">Ôn bằng thẻ · ${groups[x.group][0]}</a>`}
 ${['pairs', 'long'].includes(x.group) ? '<p class="helper">Aptis Free có đảo đáp án. Chữ cái chỉ đúng với thứ tự trên bài Mew này. Dùng thẻ để nhớ theo nghĩa.</p>' : ''}
 ${q.lines ? `<details><summary>${icon('book')} Xem lời thoại</summary>${q.lines.map(([v, line]) => `<p lang="en">${x.group === 'speakers' ? `<strong>${v === 'slt' ? 'Nữ' : 'Nam'} · </strong>` : ''}${esc(line)}</p>`).join('')}</details>` : ''}
 <details><summary>${icon('target')} Mẹo làm bài</summary><p>${tips[skill(x.group)][groupIds[skill(x.group)].indexOf(x.group)][1]}</p></details>
 </div>
 <div class="ak-buttons"><button class="btn" data-move="-1" ${x.pos <= 1 ? 'disabled' : ''}>‹ Trước</button>
 ${x.checked ? `<button class="btn" data-again>${icon('repeat')} Làm lại</button>` : `<button class="btn primary" data-grade>Kiểm tra</button>`}
 <button class="btn ${x.checked ? 'primary' : ''}" data-move="1">${x.from ? 'Danh sách' : x.pos === x.list.length ? 'Tổng kết' : 'Tiếp ›'}</button></div>`;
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
  return `<div class="ak-quiz" id="ak-quiz">
 <div class="ak-bar"><a class="ak-back" href="#keys">‹ Key Aptis</a>
 ${parent ? `<a href="#keys/${parent}">${text}</a> · ` : ''}<strong>${name}</strong>
 <button data-mark aria-label="Lưu câu này" aria-pressed="${!!memo()[key]}">${icon('bookmark')}<span>${memo()[key] ? 'Đã lưu' : 'Lưu'}</span></button></div>
 <section class="panel ak-paper">
 <div class="ak-top"><form id="ak-jump"><label for="ak-num">${set || q.order ? 'Bài' : 'Câu'}</label><input id="ak-num" name="number" type="number" inputmode="numeric" min="1" max="${list.length}" value="${pos}" required><span>/ ${list.length}</span><button aria-label="Tới câu đã nhập" title="Tới câu đã nhập">→</button></form>
 <details class="ak-index"><summary>${icon('grid')} Danh sách</summary><div>${list.map((item, j) => `<a class="${result(item) === true ? 'yes' : result(item) === false ? 'no' : ''}" href="${x.prefix}${j + 1}" ${pos === j + 1 ? 'aria-current="step"' : ''}>${j + 1}</a>`).join('')}</div></details></div>
 <div class="ak-line"><i style="width:${(100 * pos) / list.length}%"></i></div>
 ${g === 'speakers' ? `<div class="ak-switch"><button data-first="f" aria-pressed="${!male}">Nữ nói trước</button><button data-first="m" aria-pressed="${male}">Nam nói trước</button></div>` : ''}
 ${q.audio ? audio(q, x) : `<div class="ak-source"><span>${q.order ? 'Bài luyện Mew · ' + esc(groups[g][0]) + ' · ' + (i + 1) : q.memory ? 'Luyện nhớ mã · Mở bài gốc để đọc đầy đủ' : 'Bài luyện Mew'}</span>${external(path, 'Bài gốc')}</div>`}
 ${q.title ? `<h1>${esc(q.title)}</h1>` : ''}
 ${q.questions.length > 1 ? `<p class="ak-task">${q.order ? 'Sắp xếp 5 câu sau thành một đoạn văn có nghĩa.' : task}${g === 'pairs' ? ' · Hai phương án không dùng' : ''}${q.memory ? ' · Mỗi mã dùng một lần' : ''}</p>` : ''}
 ${q.passage ? `<section class="ak-passage" lang="en">${q.passage.map((p) => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
 <div id="ak-work">${actions(q, x)}</div>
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
  twice = false,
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
  stop();
  mountOrder();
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
    if (other >= 0 && other !== index) {
      x.picks[other] = '';
      const old = document.querySelector('input[name="option-' + other + '"]:checked');
      if (old) old.checked = false;
      toast('Đã chuyển lựa chọn từ ý ' + (other + 1) + ' sang ý ' + (index + 1) + '.');
    }
  }
  x.picks[index] = el.value;
  remember(x);
  document.querySelector('#ak-feedback').textContent = '';
  if (instant && !document.querySelector('.ak-question:not(:has(input:checked))'))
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
