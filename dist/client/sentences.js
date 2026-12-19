import { readDoc, saveDoc, profile, learnerHeader, aiEnabled } from './features/account/account.js';
import { levelOf, courses } from './course.mjs';
import { icon, esc, dayKey } from './ui.js';
import { print } from './postcards.js';
import { recordBlock, mountRecorder, leaveMedia } from './media.js';
import { chapters } from './phrases.mjs';
import {
  isLevel,
  sessionInfo,
  freshSet,
  shuffle,
  correct,
  firstDiff,
  submitOrder,
} from './sentence-model.mjs';

const voice = (q, c, slow = false) =>
  `<button class="btn" data-voice="${c.locale}" data-text="${esc(q.text)}" data-slow="${slow}">${icon(slow ? 'clock' : 'volume')}${slow ? 'Nghe chậm' : 'Nghe câu'}</button>`;
const route = (l) => '#sentences/' + l;
const label = (c) =>
  courses[c.track].title + ' · ' + courses[c.track].levels.find((x) => x.id === c.level).name;
const word = (q) => esc(q.word.split(' · ')[0]);
const status = (card, day) =>
  !card
    ? 'Chưa học'
    : !card.stage
      ? 'Cần luyện lại'
      : card.due <= day
        ? 'Đến hạn ôn'
        : 'Ôn ngày ' + card.due.split('-').reverse().join('/');
function chapterView(c, g, info) {
  const art = c.track === 'jlpt' ? 2 : c.track === 'hsk' ? 1 : 0,
    href = route(c.level),
    n = c.items.length;
  return `<div class="line-hero art-${art}">
   <div class="line-art">${print(art)}</div>
   <div class="line-caption"><span>${icon('headphone')} ${esc(label(c))}</span><h1>${esc(c.title)}</h1>
     <p>Nghe mẫu, ghép câu rồi thu âm để tự so sánh.</p>
     <a class="btn primary" href="${href}/${info.next}">${icon('play')} ${info.due.length ? 'Ôn ' + info.due.length + ' câu' : info.count === n ? 'Luyện lại' : info.count ? 'Học tiếp' : 'Bắt đầu học'}</a>
   </div></div>
 <nav class="pack-filter mentor-prompts line-levels" aria-label="Chọn cấp độ">${courses[c.track].levels.map((l) => `<a href="${route(l.id)}" ${c.level === l.id ? 'aria-current="page"' : ''}>${esc(l.name)}</a>`).join('')}</nav>
 <div class="line-layout"><section class="panel"><div class="agenda-top"><h2>Từ vựng trong câu</h2><small>${info.count}/${n} đã học</small></div>
   <progress aria-label="Câu đã học" max="${n}" value="${info.count}"></progress>
   ${c.items
     .map(
       (
         q,
         i,
       ) => `<div class="line-item"><button class="round" aria-label="Nghe ${word(q)}" data-voice="${c.locale}" data-text="${word(q)}">${icon('volume')}</button>
    <a href="${href}/${i}"><b>${esc(q.word)}</b><small>${esc(q.vi)}</small></a><span>${status(g.cards[i], dayKey())}</span></div>`,
     )
     .join('')}</section>
   <aside class="line-side"><section class="panel"><h2>${icon('flag')} Kiểm tra cuối bài</h2>
    <p>${info.exam === 'result' ? 'Lần gần nhất bạn ghép đúng ' + info.score + '/' + n + ' câu.' : info.exam === 'resume' ? 'Đã nộp ' + info.pending + '/' + n + ' câu.' : 'Ghép 4 câu đúng thứ tự trong bản đọc. Xem lời giải sau khi nộp cả bài.'}</p>
    <a class="btn" href="${href}/test">${{ result: 'Xem kết quả', resume: 'Làm tiếp', start: 'Làm bài kiểm tra' }[info.exam]}</a></section>
    <section class="panel"><h2>${icon('chat')} Gia sư Mew</h2><p>${info.due.length ? 'Ôn các câu đã đến hạn hoặc cần trợ giúp trước khi sang bài tiếp.' : info.independent === n ? 'Hãy thử chỉ nghe và nhắc lại cả câu trước khi nhìn các cụm từ.' : 'Đọc to từ mới rồi thử dùng nó trong một câu của riêng bạn.'}</p>
    <a href="#mentor/${c.track}" class="textlink">Mở lịch học</a></section></aside></div>`;
}
function testResult(c, g, info) {
  const wrong = g.exam.orders.findIndex((v) => !correct(v)),
    n = c.items.length;
  return `<section class="panel line-score"><small>Kiểm tra ghép câu · ${esc(label(c))}</small><h1>${info.score}/${n} câu đúng</h1>
 <p>${wrong < 0 ? 'Bạn đã ghép đúng cả bài. Hãy thử đọc lại không nhìn văn bản.' : 'Mở từng câu để đối chiếu với mẫu. Luyện lại sẽ giữ nguyên điểm bài kiểm tra.'}</p>
 <div class="actions">${wrong < 0 ? '' : `<a class="btn primary" href="${route(c.level)}/${wrong}">Sửa câu sai đầu tiên</a>`}<button class="btn" data-line="repeat">Thi lại</button></div></section>
 ${c.items
   .map((q, i) => {
     const v = g.exam.orders[i],
       ok = correct(v);
     return `<details class="answer-card" ${ok ? '' : 'open'}><summary>${ok ? 'Đúng' : 'Cần ôn'} · ${esc(q.vi)}</summary>
   ${ok ? '' : '<p>Bạn ghép · ' + esc(v.map((j) => q.parts[j]).join(c.gap)) + '</p>'}<p><b lang="${c.locale}">${esc(q.text)}</b></p>
   <p>${esc(q.why)}</p><div class="actions">${voice(q, c)}<a class="btn" href="${route(c.level)}/${i}">Luyện câu ${i + 1}</a></div></details>`;
   })
   .join('')}`;
}
export function mountSentences(root, routeParts, log) {
  const [, requested, step] = routeParts;
  const level = isLevel(requested) ? requested : levelOf(profile()),
    c = chapters[level],
    href = route(level);
  const test = step === 'test',
    n = c.items.length;
  let data = readDoc('sentences')?.[level] || freshSet();
  let idx = test ? data.exam?.orders.length || 0 : /^[0-3]$/.test(step || '') ? Number(step) : -1;
  let tiles, chosen, help, submitted, tip;
  const reset = () => {
    chosen = [];
    help = false;
    submitted = false;
    tip = '';
    tiles = shuffle(c.items[idx]?.parts.length || 4);
  };
  function save(next) {
    data = next;
    saveDoc('sentences', { ...readDoc('sentences'), [level]: data });
  }
  function draw() {
    const info = sessionInfo(level, data, dayKey()),
      q = c.items[idx];
    const returnLink = `<div class="line-back"><a class="textlink" href="${href}">${icon('book')} Ghép câu · ${esc(label(c))}</a><span>${test ? 'Kiểm tra' : 'Luyện tập'}${q ? ' · ' + (idx + 1) + '/' + n : ''}</span></div>`;
    if (!q) {
      root.innerHTML =
        idx < 0 ? chapterView(c, data, info) : returnLink + testResult(c, data, info);
      return;
    }
    const wrong = firstDiff(chosen),
      ready = chosen.length === q.parts.length;
    const tile = (j, i, remove) =>
      `<button class="line-tile ${submitted ? (i === j ? 'right' : 'miss') : ''}" lang="${c.locale}" data-${remove ? 'drop' : 'take'}="${remove ? i : j}" aria-label="${remove ? 'Bỏ' : 'Chọn'} ${esc(q.parts[j])}" ${submitted || (!remove && chosen.includes(j)) ? 'disabled' : ''}>${esc(q.parts[j])}</button>`;
    root.innerHTML =
      returnLink +
      `<div class="line-exercise">
    <section class="panel">
     <div class="line-progress" aria-label="Câu ${idx + 1} trên ${n}">${c.items.map((_, k) => `<i class="${k === idx ? 'active' : test ? (k < idx ? 'past' : '') : data.cards[k] ? 'past' : ''}"></i>`).join('')}</div>
     <div class="line-question" data-tutor-idx="${idx}" data-tutor-test="${test}"><small>${test ? 'Ghép theo đúng câu bạn nghe' : esc(q.word)}</small><h1>${esc(q.vi)}</h1>
     <div class="actions">${voice(q, c)}${voice(q, c, true)}</div></div>
     <div class="line-slots" aria-live="polite">${chosen.length ? chosen.map((j, i) => tile(j, i, true)).join('') : '<span>Chạm vào các cụm từ theo thứ tự</span>'}</div>
     ${
       submitted
         ? ''
         : `<div class="line-pool">${tiles.map((j, i) => tile(j, i, false)).join('')}</div>
     <small class="line-note" role="status">${tip || 'Ghép theo câu mẫu. Chạm lại vào một cụm đã chọn để bỏ ra.'}</small>
     <div class="actions line-submit"><button class="btn" data-line="clear" ${chosen.length ? '' : 'disabled'}>Xóa hết</button>
     ${test ? '' : '<button class="btn" data-line="hint">Gợi ý</button>'}
     <button class="btn primary" data-line="check" ${ready ? '' : 'disabled'}>${test ? (idx === n - 1 ? 'Nộp và xem điểm' : 'Nộp câu') : 'Kiểm tra'}</button></div>`
     }
    </section>
    ${
      !submitted
        ? ''
        : `<section class="panel line-solution">
      <h2 tabindex="-1" data-solution>${wrong === -1 ? (help ? 'Đúng với gợi ý' : 'Ghép đúng rồi!') : 'So sánh với câu mẫu'}</h2>
      <p>${wrong < 0 ? '' : `Ở vị trí ${wrong + 1}, bạn đặt “${esc(q.parts[chosen[wrong]])}”. Trong câu mẫu là “${esc(q.parts[wrong])}”.`}</p>
      <h3 lang="${c.locale}">${esc(q.text)}</h3>${q.reading ? '<small>' + esc(q.reading) + '</small>' : ''}
      <p>${esc(q.why)}</p><small>${status(data.cards[idx], dayKey())} · Đọc theo mẫu rồi nghe lại bản thu.</small>
      ${recordBlock('sentences-' + level + '-' + idx)}
      ${aiEnabled() ? `<div class="line-ai"><small>Gửi câu mẫu và thứ tự bạn ghép tới OpenAI, dùng một lượt AI. Không gửi bản thu.</small><button class="btn" data-line="ai">Hỏi AI cách dùng trong câu khác</button><p role="status"></p></div>` : ''}
      <div class="actions"><button class="btn" data-line="retry">Ghép lại</button>
       <a class="btn primary" href="${href}${idx < n - 1 ? '/' + (idx + 1) : ''}">${idx === n - 1 ? 'Về bài học' : 'Câu tiếp theo'}</a></div>
    </section>`
    }
   </div>`;
    if (submitted) {
      mountRecorder();
      const focus = root.querySelector('[data-solution]');
      focus.focus({ preventScroll: true });
      focus.scrollIntoView({ block: 'center' });
    }
  }
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const { line, take, drop } = b.dataset;
    if (line === 'ai' && submitted) {
      const slot = b.nextElementSibling;
      b.disabled = true;
      slot.textContent = 'Đang tạo ví dụ…';
      try {
        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { ...learnerHeader(), 'content-type': 'application/json' },
          body: JSON.stringify({
            track: c.track,
            level,
            focus: 'vocab',
            question: 'Giải thích cách ghép và cho mình một ví dụ tương tự ở cùng trình độ.',
            consent: true,
            sentence: { index: idx, order: chosen },
          }),
        });
        if (!res.ok)
          throw Error(
            res.status === 429
              ? 'Đã hết lượt hoặc đang có yêu cầu khác.'
              : 'Chưa có phản hồi. Hãy thử lại sau.',
          );
        slot.textContent = (await res.json()).answer;
      } catch (error) {
        slot.textContent =
          error instanceof TypeError ? 'Kiểm tra lại kết nối mạng.' : error.message;
        b.disabled = false;
      }
      return;
    }
    if (line === 'repeat' && idx === n) {
      save({ ...data, exam: { orders: [], at: Date.now() } });
      idx = 0;
      reset();
    } else if (line === 'retry' && submitted) {
      leaveMedia();
      reset();
    } else if (submitted || !c.items[idx]) return;
    else if (take !== undefined && !chosen.includes(+take)) {
      chosen.push(+take);
      tip = '';
    } else if (drop !== undefined) {
      chosen.splice(+drop, 1);
      tip = '';
    } else if (line === 'clear') {
      chosen = [];
      tip = '';
    } else if (line === 'hint' && !test) {
      const i = firstDiff(chosen),
        pos = i === -1 ? chosen.length : i;
      if (pos >= tiles.length) tip = 'Đủ bốn cụm rồi. Hãy kiểm tra câu.';
      else {
        chosen = [...chosen.slice(0, pos), pos];
        help = true;
        tip = 'Mew đã ghép đến cụm ' + (pos + 1) + '. Câu có gợi ý sẽ được đưa vào lượt ôn.';
      }
    } else if (line === 'check' && chosen.length === tiles.length) {
      const next = submitOrder(data, level, idx, chosen, help, test, dayKey());
      if (next === data) return;
      save(next);
      log('sentences:' + level + ':' + idx);
      if (test) {
        idx++;
        reset();
        leaveMedia();
        window.scrollTo({ top: 0 });
      } else submitted = true;
    } else return;
    draw();
    if (!submitted && c.items[idx])
      root
        .querySelector('[data-line="check"]:not(:disabled),[data-take]:not(:disabled)')
        ?.focus({ preventScroll: true });
  });
  reset();
  draw();
}
