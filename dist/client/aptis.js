import { memoryPage, keyRound } from './aptis-recall.js';
import { cue, shuffledLetters, cardUrl } from './aptis-cues.mjs';
import { hub, lab } from './aptis-lab.js';
import { keyData, swapVoice } from './key-data.mjs';
import { esc, fold, icon, toast } from './ui.js';
import { readDoc, saveDoc } from './features/account/account.js';
import { recordBlock } from './media.js';
import { modules } from './modules.mjs';
const sources = {
  short: [
    'Listening 1–13',
    'listening_question1_13',
    'Tìm theo số câu trong kho. Mở một dòng để xem nghĩa gợi nhớ và vị trí đáp án.',
  ],
  pairs: [
    'Listening 14',
    'listening_question14',
    'Bốn ý theo thứ tự người nói. Aptis Free có đảo lựa chọn. Mã A–F ở đây chỉ áp dụng cho bài Mew.',
  ],
  speakers: [
    'Listening 15',
    'listening_meo_cau15_method2',
    '1 là nam, 2 là nữ, 0 là cả hai. Chọn giọng mở đầu đúng với phiên bản đang nghe.',
  ],
  long: [
    'Listening 16–17',
    'listening_question16_17',
    'Mỗi đoạn có hai ý. Aptis Free có đảo lựa chọn. Mã A–C ở đây chỉ áp dụng cho bài Mew.',
  ],
  gaps: [
    'Reading 1',
    'reading_question1',
    'Đọc mã từ trái qua phải theo năm chỗ trống. A, B, C là vị trí từ trên xuống.',
  ],
  order: [
    'Reading 2–3',
    'reading_question2',
    'Mỗi cụm là chữ đầu của tối đa năm từ đầu câu. Tách từ ở dấu nháy đơn. Ví dụ “We met at the park” thành WMATP.',
  ],
  people: [
    'Reading 4',
    'reading_question4',
    'Ghép bảy ý với bốn người A–D theo thứ tự trên trang luyện.',
  ],
  headings: [
    'Reading 5',
    'reading_question5',
    'Bảy cụm là chữ đầu của tối đa năm từ đầu mỗi tiêu đề theo thứ tự đúng. Dùng ý tiếng Việt để kiểm tra lại.',
  ],
};
const external = (page, name) =>
  `<a class="subtle-link" target="_blank" rel="noopener noreferrer" href="https://aptis.aixstores.com/${page}.html">${name}</a>`;
const memo = () => readDoc('aptis') || {};
const save = (id, value) => saveDoc('aptis', { ...memo(), [id]: value });
let selected = 'short',
  search = '',
  male = false,
  review = false;
function rows() {
  const group = keyData[selected];
  const visible = group
    .map(([meaning, k, extra], i) => {
      const key = male && selected === 'speakers' ? swapVoice(k) : k;
      const info = cue(selected, i, male);
      const id = selected + '-' + i,
        number = String(i + 1).padStart(3, '0'),
        starred = !!memo()[id];
      if (review && !starred) return '';
      const q = fold(search.trim());
      if (
        q &&
        !(/^\d+$/.test(q) && selected !== 'speakers'
          ? Number(q) === i + 1
          : fold(
              [number, meaning, key, extra, ...info.terms, ...info.translations].join(' '),
            ).includes(q))
      )
        return '';
      return `<div class="ref-row"><button data-star="${id}" aria-pressed="${starred}" aria-label="Đánh dấu mục ${i + 1}">${icon('bookmark')}</button>
      <details><summary><span>${number}</span> ${esc(selected === 'short' ? 'Câu nghe ' + (i + 1) : meaning)}</summary>
      <p>${shuffledLetters(selected) ? '<small>Vị trí trong bài Mew </small>' : ''}<b>${esc(key)}</b> ${esc(selected === 'short' ? meaning : extra || '')}</p>
      ${!['order', 'people'].includes(selected) ? `<p lang="en">${esc(info.terms.join(' · '))}</p>` : ''}
      ${selected === 'long' ? `<p>${esc(info.translations.join(' · '))}</p>` : ''}
      <a class="textlink" href="${cardUrl(selected, i)}">Ôn bằng thẻ</a></details><a class="ak-launch" href="#keys/${selected}/${i + 1}">Luyện câu này</a></div>`;
    })
    .filter(Boolean);
  return (
    `<small>${visible.length}/${group.length} mục</small>` +
    (visible.join('') || '<p>Chưa có mục phù hợp. Hãy đổi từ khóa hoặc bộ lọc.</p>')
  );
}
export function checkReference(group, number, reply, maleFirst = false) {
  if (!Object.hasOwn(keyData, group) || !Number.isInteger(number) || !keyData[group][number - 1])
    return null;
  const [label, raw, hint] = keyData[group][number - 1];
  const key = group === 'speakers' && maleFirst ? swapVoice(raw) : raw;
  const clean = (x) => x.toUpperCase().replace(/[.,/\s\-–·→]+/g, '');
  if (typeof reply !== 'string' || !clean(reply)) return null;
  return {
    correct: clean(reply) === clean(key),
    key,
    clue: group === 'short' ? label : [label, hint].filter(Boolean).join(' · '),
  };
}
const examples = {
  short: 'A, B hoặc C',
  pairs: '4 chữ cái A–F',
  speakers: '4 số 0, 1 hoặc 2',
  long: '2 chữ cái A–C',
  gaps: '5 chữ cái A–C',
  order: '5 cụm chữ đầu',
  people: '7 chữ cái A–D',
  headings: '7 cụm chữ đầu',
};
function sheet() {
  const [title, path, note] = sources[selected];
  return `<div class="row-between"><h2>${title}</h2><a class="btn primary" href="#keys/${selected}/1">${selected === 'order' ? 'Luyện xếp câu' : 'Luyện chọn đáp án'}</a>${external(path, 'Mở bài trên Aptis Free')}</div><p class="helper">${note}</p>
    ${selected === 'speakers' ? `<div class="modes"><button data-speaker="0" aria-pressed="${!male}">Nữ nói trước</button><button data-speaker="1" aria-pressed="${male}">Nam nói trước</button></div>` : ''}
    <div class="actions"><a class="textlink" href="${cardUrl(selected, 0)}">Học thuộc nhóm này</a></div>
    <form id="check-key">
      <label>Mục số<input name="number" type="number" min="1" max="${keyData[selected].length}" value="1" inputmode="numeric" required></label>
      <label>${shuffledLetters(selected) ? 'Mã trong bài Mew' : 'Đáp án của bạn'}<input name="reply" type="text" autocomplete="off" spellcheck="false" maxlength="100" placeholder="${examples[selected]}" required></label>
      <button class="btn primary" type="submit">Đối chiếu</button>
      <output aria-live="polite"></output>
    </form>
    <div class="actions ref-tools"><label class="search">${icon('search')}<input type="search" id="ref-search" value="${esc(search)}" aria-label="Tìm key" placeholder="Tìm số câu, chủ đề hoặc mã…"></label>
    <button class="btn" data-saved aria-pressed="${review}">${icon('bookmark')}Đã lưu</button>
    <button class="btn" data-reveal>Hiện đáp án</button></div><div id="ref-list">${rows()}</div>`;
}
export function references(mode, n, sub) {
  if (mode === 'round') return keyRound();
  if (mode === 'memo') return memoryPage(n, sub);
  if (mode && mode !== 'bank') return lab(mode, n, sub);
  const inner = bank();
  if (mode === 'bank') return '<a class="ak-back" href="#keys">‹ Key Aptis</a>' + inner;
  return (
    hub() +
    '<details class="ak-bank"><summary>Tra cứu nhanh 408 key</summary>' +
    inner +
    '</details>'
  );
}
function bank() {
  return `<div class="page-head"><div><h2>Tra cứu đáp án</h2><p>Mở một dòng để xem key hoặc chọn Luyện câu này. Tìm được bằng từ khóa tiếng Anh lẫn tiếng Việt.</p></div><a class="btn" href="#keys/memo">Học thuộc và tải key</a></div>
  <section id="ref"><div class="modes">${Object.entries(sources)
    .map(
      ([k, [name]]) => `<button data-ref="${k}" aria-pressed="${selected === k}">${name}</button>`,
    )
    .join('')}</div>
  <p class="helper">Mã và gợi ý Mew tổng hợp từ bài luyện miễn phí của ${external('home', 'Aptis Free')}. Mở nguồn để nghe và đọc đề. Kiểm tra lại nếu thứ tự lựa chọn thay đổi. Chỉ dùng để tự luyện.</p>
  <div id="ref-sheet" class="panel">${sheet()}</div></section>
  <section class="section"><h2>Luyện thêm trên Aptis Free</h2><div class="actions ref-tools">${[
    ['grammar_bode', 'Đề ngữ pháp'],
    ['grammar_meo', 'Ôn ngữ pháp'],
    ['speaking_question', 'Speaking 1–4'],
    ['writing_bode', 'Writing'],
    ['mock_test', 'Thi thử'],
  ]
    .map((pair) => external(...pair))
    .join('')}</div></section>
  <section class="section stack"><h2>Đáp án bài luyện của Mew</h2>${modules
    .filter((u) => u.track === 'aptis')
    .map(
      (u) =>
        `<details class="panel"><summary>${u.level.toUpperCase()} · ${esc(u.title)}</summary><ol>${u.questions.map((q) => `<li>${esc(q.label)}<p><b>${esc(q.choices[q.answer])}</b> · ${esc(q.why)}</p></li>`).join('')}</ol><a class="btn" href="#quiz/${u.id}">Luyện bài này</a></details>`,
    )
    .join('')}</section>`;
}
const clubs = `Art:display work from first-time painters
Beautiful homes:redesign a shared garden
Book:choose a novel for beginners
Business:invite a small business owner
Car:arrange a safe driving course
Cinema:introduce subtitles at every screening
College:organise a campus tour
Community:restore an old playground
Computer:hold a laptop repair session
Cooking:create a vegetarian menu
Debate:allow the audience to vote
English:launch a pronunciation group
Film:make a documentary about the area
Fitness Power:replace morning classes with weekend sessions
Food:reduce food waste at events
Garden:start a seed exchange
Healthy:arrange a talk on sleep
Home living:share tips on saving electricity
Language:run an exchange evening
Language II:pair beginners with experienced members
Movie:replace the monthly screening with an online event
Museum:offer audio guides in several languages
Music:perform in a public square
Nature:organise a river clean-up
Outdoor:postpone a camping trip
Photography:collect portraits of local workers
Reading:start a book swap
Science:host a robotics challenge
Social:give newcomers free membership for a month
Sports:hire an additional coach
Technology:lend tablets to new students
Television:record a short news programme
Travel:plan a budget weekend trip
Travel II:cancel the summer tour
Walking:change the route to include hills
Writing:publish a monthly newsletter
Fashion:host a second-hand clothing fair
English II:introduce a no-translation day
English III:run a storytelling competition
Nature II:limit visitor numbers in a local park`
  .split('\n')
  .map((x) => x.split(':'));
export function studio(raw) {
  const i = clubs[raw] && /^\d+$/.test(raw) ? Number(raw) : 0;
  const [name, proposal] = clubs[i],
    id = 'club-' + i;
  const prompt = `The ${name} Club plans to ${proposal}. What is your opinion? Suggest a practical change and explain who would benefit.`;
  const saved = memo()[id] || '';
  return `<div class="page-head"><div><h1>Aptis · Câu lạc bộ</h1><p>40 tình huống nói và viết do Mew biên soạn.</p></div><a href="#keys" class="btn">Key Aptis</a></div>
  <div class="learn-layout"><section class="panel unit-form"><label for="club">Chủ đề</label>
  <select id="club">${clubs.map(([s], j) => `<option value="${j}" ${i === j ? 'selected' : ''}>${j + 1}. ${s}</option>`).join('')}</select>
  <div class="actions">${external('writingkey' + String(Number(i) + 1).padStart(3, '0'), 'Đề và bài mẫu gốc · ' + name)} ${external('writing_meo', 'Mẫu thư Aptis Free')}</div>
  <p class="helper">Tình huống luyện riêng của Mew</p><p class="passage" lang="en">${esc(prompt)}</p>
  <button class="btn" data-voice="en-GB" data-text="${esc(prompt)}">${icon('volume')} Nghe tình huống</button>
  <label for="club-note">Viết thư gửi ban tổ chức</label><textarea rows="9" lang="en" maxlength="2500" id="club-note" data-note="${id}">${esc(saved)}</textarea>
  <small><span id="club-count">${saved.match(/\S+/g)?.length || 0}</span> từ · Tự lưu bản nháp</small>
  <div class="actions"><button class="btn" data-read="club-note" data-voice="en-GB">Nghe bài viết</button><a class="btn primary" href="#studio/${(i + 1) % clubs.length}">Chủ đề kế tiếp</a></div></section>
  <aside class="stack"><section class="panel unit-form"><h2>Nói trước khi viết</h2><p>Trình bày ý kiến trong 45 giây. Nghe lại và kiểm tra xem bạn đã nêu lý do và ví dụ chưa.</p>${recordBlock(id)}</section>
  <section class="panel unit-form"><h2>Tự kiểm tra</h2><p>Viết 120–150 từ. Mở đầu lịch sự, phản hồi đề xuất, nêu lựa chọn khác và giải thích lợi ích.</p>
  <details><summary>Gợi ý mở đầu</summary><p lang="en">Dear Club Coordinator,</p><p lang="en">Thank you for sharing the proposed changes. I am writing to suggest an alternative that would help our members…</p></details></section></aside></div>`;
}
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'check-key') return;
  e.preventDefault();
  const form = e.target,
    number = Number(form.elements.number.value);
  const result = checkReference(selected, number, form.elements.reply.value, male);
  const out = form.querySelector('output');
  if (!result) {
    out.textContent = 'Nhập số mục và đáp án để đối chiếu.';
    return;
  }
  const id = selected + '-' + (number - 1);
  out.innerHTML = `<strong>${result.correct ? 'Đúng' : 'Chưa đúng'} · ${esc(result.key)}</strong> ${esc(result.clue)}
    <button type="button" class="btn" data-star="${id}" aria-pressed="${!!memo()[id]}">${icon('bookmark')} Ôn lại</button>`;
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.form?.id === 'check-key') el.form.querySelector('output').textContent = '';
  if (el.id === 'ref-search') {
    search = el.value;
    updateList();
  }
  if (el.id === 'club-note') {
    save(el.dataset.note, el.value);
    document.querySelector('#club-count').textContent = el.value.match(/\S+/g)?.length || 0;
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'club') location.hash = 'studio/' + e.target.value;
});
function updateList() {
  document.querySelector('#ref-list').innerHTML = rows();
  document.querySelector('[data-reveal]').textContent = 'Hiện đáp án';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#ref button');
  if (!b) return;
  const data = b.dataset;
  if (data.ref) {
    selected = data.ref;
    search = '';
    review = false;
    document.querySelectorAll('[data-ref]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  } else if (data.speaker) male = data.speaker === '1';
  else if (data.star) {
    const yes = !memo()[data.star];
    save(data.star, yes);
    document.querySelectorAll('[data-star]').forEach((x) => {
      if (x.dataset.star === data.star) x.setAttribute('aria-pressed', yes);
    });
    if (review) updateList();
    toast(yes ? 'Đã lưu vào nhóm ôn lại.' : 'Đã bỏ đánh dấu.');
    return;
  } else if ('saved' in data) review = !review;
  else if ('reveal' in data) {
    const open = b.textContent === 'Hiện đáp án';
    document.querySelectorAll('#ref-list details').forEach((el) => (el.open = open));
    b.textContent = open ? 'Ẩn đáp án' : 'Hiện đáp án';
    return;
  } else return;
  document.querySelector('#ref-sheet').innerHTML = sheet();
});
