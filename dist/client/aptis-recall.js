import { readDoc, saveDoc } from './features/account/account.js';
import { esc, icon, dayKey } from './ui.js';
import { stopVoice } from './media.js';
import { keyData } from './key-data.mjs';
import { names, directions, cue, cardUrl, shuffledLetters, alternatives } from './aptis-cues.mjs';

const keys = Object.keys(names),
  notes = () => readDoc('aptis') || {};
const mark = (g, i) => 'recall-' + g + '-' + i;
const ids = keys.flatMap((g) => keyData[g].map((_, i) => [g, i]));
const result = (g, i) => notes()[mark(g, i)];
const chosen = (count) => String(count).padStart(2, '0');
const sum = () => ids.filter(([g, i]) => result(g, i) === true).length;
const misses = () => ids.filter(([g, i]) => result(g, i) === false);
const resume = (g) =>
  Math.max(
    0,
    keyData[g].findIndex((_, i) => result(g, i) !== true),
  );

const download = () =>
  `<a class="btn" href="/assets/Mew-Aptis-408-key.txt" download="Mew-Aptis-408-key.txt">${icon('cards')} Tải 408 key (.txt)</a>`;
const back = `<a class="ak-back" href="#keys">‹ Key Aptis</a>`;
const sourceNote =
  'Mew tóm tắt ý và mã theo bộ tự luyện Aptis Free. Đọc nội dung trước khi chọn vì phiên bản và thứ tự phương án có thể thay đổi.';
let male = false;
function recap() {
  const done = sum(),
    wrong = misses(),
    next = ids.find(([g, i]) => result(g, i) !== true) || ids[0];
  return `<div class="mem-wrap">${back}
 <div class="page-head"><div><h1>Học thuộc key</h1><p>Nhẩm đáp án, chọn một thẻ rồi nghe lại từ khóa.</p></div><div class="actions"><a class="btn" href="#keys/tips">${icon('target')} Mẹo và bài mẫu</a>${download()}<a class="textlink" target="_blank" rel="noopener" href="/assets/Mew-Aptis-408-key.txt">Xem bản chữ</a></div></div>
 <section class="panel mem-overview"><div><strong>${done} / ${ids.length} mục đã nhớ</strong><progress aria-label="Số mục đã nhớ" max="${ids.length}" value="${done}"></progress></div>
 <div class="actions"><a class="btn primary" href="${cardUrl(...next)}">${done ? 'Học tiếp' : 'Bắt đầu'}</a>${wrong.length ? `<a class="btn" href="${cardUrl(...wrong[0])}">Ôn lại ${wrong.length} mục sai</a>` : ''}</div></section>
 ${[keys.slice(0, 4), keys.slice(4)]
   .map(
     (deck, j) => `<h2>${j ? 'Reading' : 'Listening'}</h2>
 <div class="mem-groups">${deck
   .map((g) => {
     const size = keyData[g].length,
       score = keyData[g].filter((_, i) => result(g, i) === true).length;
     return `<a href="${cardUrl(g, resume(g))}" class="panel"><div><b>${names[g]}</b><span>${score}/${size}</span></div><p>${directions[g]}</p></a>`;
   })
   .join('')}</div>`,
   )
   .join('')}
 <p class="helper">${sourceNote}</p><a class="textlink" href="#keys/bank">Mở bảng tra cứu</a></div>`;
}
function answer(c, show) {
  const { g, i, code, terms, translations, tip, voice } = c;
  const shortCode = shuffledLetters(g)
    ? 'Ghi nhớ theo ý'
    : g === 'speakers'
      ? (male ? 'Nam' : 'Nữ') + ' trước · ' + code
      : 'Key · ' + code;
  const wrong = misses(),
    nextWrong = wrong.find(([type, n]) => type !== g || n !== i);
  return `<div class="mem-explain" tabindex="-1">
 <div class="mem-head"><strong>${show === 'check' ? 'Chính xác' : show === 'miss' ? 'Đã thêm vào nhóm cần ôn' : 'Đáp án'}</strong><span>${esc(shortCode)}</span></div>
 ${!['order', 'people'].includes(g) ? `<ol>${terms.map((s, n) => `<li><b lang="en">${esc(s)}</b> ${translations[n] ? `<span>${esc(translations[n])}</span>` : ''}</li>`).join('')}</ol>` : ''}
 <p>${esc(tip)}</p><p><a class="textlink" href="#keys/tips/${keys.indexOf(g) < 4 ? 'listening' : 'reading'}">Mẹo theo dạng bài →</a></p>
 <div class="actions"><button type="button" class="btn" data-voice="en-GB" data-text="${esc(voice)}">${icon('volume')} Nghe ${g === 'people' || g === 'order' ? 'mã' : 'từ khóa'}</button>
 <button class="btn" data-try-card>Thử lại</button>
 ${nextWrong ? `<a class="btn" href="${cardUrl(...nextWrong)}">Ôn mục sai tiếp theo</a>` : ''}</div></div>`;
}
export function memoryPage(g, number) {
  if (!Object.hasOwn(names, g)) return recap();
  const i =
    /^[1-9]\d{0,2}$/.test(number) && Number(number) <= keyData[g].length ? Number(number) - 1 : 0;
  const c = cue(g, i, male),
    size = keyData[g].length;
  const prompt =
    g === 'gaps'
      ? 'Chọn ba từ còn thiếu'
      : g === 'speakers'
        ? 'Chọn mã khi ' + (male ? 'nam' : 'nữ') + ' nói trước'
        : g === 'short'
          ? 'Chọn từ khóa tiếng Anh'
          : 'Chọn đúng thứ tự';
  const status = result(g, i);
  return `<div class="mem-wrap mem-single" id="aptis-card" data-kind="${g}" data-index="${i}">
 <div class="mem-head"><a class="ak-back" href="#keys/memo">‹ Học thuộc key</a><span>${names[g]} · ${i + 1}/${size}</span></div>
 <div class="mem-pick"><label>Nhóm<select data-mem-kind>${keys.map((k) => `<option value="${k}" ${k === g ? 'selected' : ''}>${names[k]}</option>`).join('')}</select></label>
 <label>Mục<select data-mem-index>${keyData[g].map(([label], n) => `<option value="${n}" ${n === i ? 'selected' : ''}>${chosen(n + 1)}${g === 'short' || g === 'gaps' ? '' : ' · ' + esc(label)}${result(g, n) === true ? ' ✓' : result(g, n) === false ? ' · ôn' : ''}</option>`).join('')}</select></label></div>
 <section class="panel mem-card">
 ${g === 'speakers' ? `<div class="modes"><button data-mem-voice="0" aria-pressed="${!male}">Nữ trước</button><button data-mem-voice="1" aria-pressed="${male}">Nam trước</button></div>` : ''}
 <p>${prompt}</p><h1>${esc(c.prompt)}</h1>
 <div class="mem-picks">${alternatives(g, i, male)
   .map(
     (s, n) =>
       `<button type="button" data-choice="${n}"><span aria-hidden="true">${n + 1}</span><b>${esc(s)}</b></button>`,
   )
   .join('')}</div>
 <div class="mem-head"><button class="btn" data-peek>Xem key</button><span data-memory-status>${status === true ? 'Đã nhớ' : status === false ? 'Cần ôn' : 'Chưa học'}</span></div>
 <div data-memory-answer aria-live="polite"></div></section>
 <div class="mem-head mem-bottom">${i ? `<a class="btn" href="${cardUrl(g, i - 1)}">Trước</a>` : '<span></span>'}
 <a class="textlink" href="#keys/${g}/${i + 1}">Bài luyện Mew</a>
 ${i + 1 < size ? `<a class="btn primary" href="${cardUrl(g, i + 1)}">Tiếp</a>` : '<a class="btn primary" href="#keys/memo">Chọn nhóm</a>'}</div>
 <p class="helper">${directions[g]}</p>
 </div>`;
}
document.addEventListener('change', (e) => {
  const b = e.target,
    root = b.closest('#aptis-card');
  if (!root) return;
  if (b.matches('[data-mem-kind]')) location.hash = cardUrl(b.value, resume(b.value));
  if (b.matches('[data-mem-index]')) location.hash = cardUrl(root.dataset.kind, Number(b.value));
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const root = b.closest('#aptis-card');
  if (!root) return;
  if (b.hasAttribute('data-next-round') || b.hasAttribute('data-new-round')) {
    stopVoice();
    if (run) run.pos++;
    root.outerHTML = keyRound(b.hasAttribute('data-new-round'));
    document.querySelector('#aptis-card h1')?.focus();
    return;
  }
  const circuit = root.hasAttribute('data-circuit');
  const g = root.dataset.kind,
    i = Number(root.dataset.index);
  if ('memVoice' in b.dataset || 'tryCard' in b.dataset) {
    if ('memVoice' in b.dataset) male = b.dataset.memVoice === '1';
    stopVoice();
    root.outerHTML = memoryPage(g, String(i + 1));
    document.querySelector('#aptis-card h1')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (!('choice' in b.dataset || 'peek' in b.dataset)) return;
  const c = cue(g, i, male),
    peek = 'peek' in b.dataset;
  const choices = Array.from(root.querySelectorAll('[data-choice]'));
  const correct = choices.find((btn) => btn.querySelector('b').textContent === c.answer);
  if (!correct) return;
  for (const btn of choices) btn.disabled = true;
  correct.classList.add('mem-ok');
  root.querySelector('[data-peek]').disabled = true;
  const right = correct === b;
  if (!peek) {
    if (!right) b.classList.add('mem-no');
    saveDoc('aptis', { ...notes(), [mark(g, i)]: right });
    const label = root.querySelector('[data-mem-index] option:checked');
    if (label)
      label.textContent = label.textContent.replace(/ (?:✓|· ôn)$/, '') + (right ? ' ✓' : ' · ôn');
    root.querySelector('[data-memory-status]').textContent = right ? 'Đã nhớ' : 'Cần ôn';
  }
  const box = root.querySelector('[data-memory-answer]');
  box.innerHTML = answer(c, peek ? 'peek' : right ? 'check' : 'miss');
  if (circuit) {
    run.results.push(right && !peek);
    if (peek) run.peeked = true;
    if (!run.peeked && run.results.length === run.list.length)
      root.dispatchEvent(new Event('mew-aptis-round', { bubbles: true }));
    box.querySelector('[data-try-card]').outerHTML =
      `<button class="btn primary" data-next-round>${run.pos === run.list.length - 1 ? 'Xem kết quả' : 'Key tiếp theo'}</button>`;
  }
  box.firstElementChild.focus({ preventScroll: true });
  box.scrollIntoView({ block: 'nearest' });
});
// One card per format. A miss in that format has priority over unseen material.
export function keyCircuit(book, day) {
  const offset = Math.floor(Date.parse(day) / 86400000);
  return keys.map((g) => {
    const state = (i) => book[mark(g, i)];
    const pool = keyData[g].map((_, i) => i);
    const pick =
      pool.find((i) => state(i) === false) ??
      pool.find((i) => state(i) !== true) ??
      pool[offset % pool.length];
    return [g, pick];
  });
}
let run = null;
export function keyRound(restart = true) {
  if (restart || !run)
    run = { list: keyCircuit(notes(), dayKey()), pos: 0, results: [], peeked: false };
  const { list, pos, results } = run;
  if (pos === list.length)
    return `<section id="aptis-card" class="panel"><h1>Đã nhớ ${results.filter(Boolean).length}/${list.length} key</h1>
 <p>Câu xem trước đáp án chưa được tính đúng. Thử dùng từng key trong bài của Mew.</p>
 ${list.map(([g, i], k) => `<a class="ak-route" href="#keys/${g}/${i + 1}">${results[k] ? '✓' : 'Ôn lại'} · ${names[g]} · ${i + 1} ${icon('arrow')}</a>`).join('')}
 <div class="actions"><button class="btn primary" data-new-round>Ôn vòng mới</button><a class="btn" href="#keys">Kho key</a><a class="btn" href="#pet">Xem nhiệm vụ</a></div></section>`;
  const [g, i] = list[pos],
    c = cue(g, i, false);
  male = false;
  return `<section class="panel mem-card" id="aptis-card" data-circuit data-kind="${g}" data-index="${i}">
 <div class="mem-head"><a href="#keys">‹ Key Aptis</a><b>${pos + 1}/${list.length} · ${names[g]}</b></div>
 <progress value="${pos}" max="${list.length}" aria-label="Tiến độ ôn key"></progress>
 <p>${esc(directions[g])}${g === 'speakers' ? ' Nữ nói trước.' : ''}</p>
 <h1 tabindex="-1">${esc(c.prompt)}</h1><div class="mem-picks">${alternatives(g, i, false)
   .map((v, n) => `<button data-choice="${n}"><span>${n + 1}</span><b>${esc(v)}</b></button>`)
   .join('')}</div>
 <div class="mem-head"><button class="btn" data-peek>Xem key</button><span data-memory-status></span></div>
 <div data-memory-answer aria-live="polite"></div></section>`;
}
