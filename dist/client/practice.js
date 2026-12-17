import { courses } from './course.mjs';
import { byId } from './modules.mjs';
import { questionsFor, checkDrill, optionsFor, kanaRows } from './drills.mjs';
import { forLevel, focusSkills, levelName, targetFor, checklist } from './targets.mjs';
import { aiEnabled, signedIn, readDoc, saveDoc } from './features/account/account.js';
import { gradeSubmission, aiGrade, audioData, feedbackMarkup, storeFeedback } from './feedback.js';
import { esc, icon, toast } from './ui.js';
import { recordBlock, hasClip } from './media.js';

const data = () => readDoc('practice') || {};
const save = (key, value) => saveDoc('practice', { ...data(), [key]: value });
const label = (key, t) =>
  ({
    kana: 'Hiragana và Katakana',
    script: t === 'hsk' ? 'Chữ Hán và Pinyin' : 'Kanji và cách đọc',
    listening: 'Nghe hiểu',
    reading: 'Đọc hiểu',
    grammar: 'Ngữ pháp',
    ...focusSkills,
  })[key];
const icons = {
  kana: 'grid',
  script: 'edit',
  grammar: 'list',
  listening: 'headphone',
  reading: 'book',
  speaking: 'mic',
  writing: 'edit',
  vocab: 'cards',
};
const nav = (path, title, on = false) =>
  `<a href="#${path}" ${on ? 'aria-current="page"' : ''}>${esc(title)}</a>`;
const audio = (u, text, name) =>
  `<button type="button" class="btn" aria-label="${esc(name || 'Nghe phát âm')}" data-voice="${u.locale}" data-text="${esc(text)}">${icon('volume')}${name}</button>`;
const source = (
  u,
) => `<p lang="${u.locale}" class="passage">${esc(u.source)}</p>${audio(u, u.source, 'Nghe đoạn mẫu')}
 <details><summary>${u.reading ? 'Cách đọc và bản dịch' : 'Xem bản dịch'}</summary><p>${esc(u.reading)}</p><p>${esc(u.meaning)}</p></details>`;
const back = '<a href="#skills" class="textlink">Luyện kỹ năng</a>';
const description = (t) =>
  t === 'jlpt'
    ? 'Tập trung vào chữ, từ vựng, ngữ pháp, đọc và nghe. Nói và viết giúp luyện giao tiếp ngoài bài thi JLPT.'
    : t === 'hsk'
      ? 'Nghe âm và nhận mặt chữ trước khi đọc đoạn văn. Luyện thêm viết và nói để chủ động dùng từ.'
      : 'Ôn từng kỹ năng và phần ngữ pháp, từ vựng. Chọn chủ đề theo trình độ hiện tại.';
function skillCards(u) {
  const keys = [...optionsFor(u.track), 'vocab', 'speaking', 'writing'];
  return `<div class="skill-deck">${keys
    .map((k) => {
      const open = Object.hasOwn(focusSkills, k),
        n = questionsFor(u.id, k).length;
      const state = data()[u.id + '.' + k + (k === 'vocab' ? '.0' : '')];
      const done =
        k === 'vocab'
          ? u.words.filter((w, i) => data()[u.id + '.vocab.' + i]?.done).length + '/5 từ đã luyện'
          : open
            ? state?.done
              ? 'Đã luyện'
              : k === 'speaking'
                ? 'Thu âm và nghe lại'
                : 'Viết theo tình huống'
            : state
              ? 'Tốt nhất ' + state.best + '/' + n
              : n + ' câu hỏi';
      return `<a href="#${open ? 'coach' : 'drill'}/${u.id}/${k}" class="panel"><i>${icon(icons[k])}</i><span><b>${label(k, u.track)}</b><small>${done}</small></span></a>`;
    })
    .join('')}</div>`;
}
export function skillsPage(p, here) {
  const t = p.track;
  return `<div class="page-head"><div><h1>Luyện kỹ năng · ${levelName(here[0])}</h1><p>${description(t)}</p></div><a class="btn" href="#plan">Đổi cấp độ</a></div>
 ${here.map((u) => `<section class="skill-group"><h2>${esc(u.title)}</h2>${skillCards(u)}</section>`).join('')}
 ${t === 'aptis' ? '<div class="actions section"><a class="btn" href="#studio">40 chủ đề nói và viết</a><a class="btn" href="#keys">Key Aptis</a></div>' : ''}
 <h2 class="section">Bài học tổng hợp</h2>`;
}
export function practiceSummary(track) {
  const rows = Object.entries(data()).filter(
    ([k, r]) => byId.get(k.split('.')[0])?.track === track && (r.answers || r.done),
  );
  if (!rows.length) return '';
  return `<details class="panel practice-log"><summary>Đã luyện ${rows.length} hoạt động · Xem lại</summary>${rows
    .map(([key, r]) => {
      const [id, k, i] = key.split('.'),
        u = byId.get(id);
      const dest =
        (r.answers ? 'drill/' : 'coach/') + key.replaceAll('.', '/') + (r.answers ? '/result' : '');
      return `<a class="track-row" href="#${dest}"><span>${levelName(u)} · ${esc(u.title)} · ${label(k, u.track)} ${i ? esc(u.words[i][0]) : ''}</span><b>${r.answers ? r.best + '/' + r.answers.length : 'Xem lại'}</b></a>`;
    })
    .join('')}</details>`;
}
export function drillPage(u, k, mode) {
  const items = questionsFor(u.id, k);
  if (!items.length) return back;
  const key = u.id + '.' + k,
    answers = mode === 'result' ? data()[key]?.answers : null;
  const report = answers && checkDrill(u.id, k, answers);
  const script = k === 'script',
    kana = k === 'kana',
    listen = k === 'listening';
  const guide = script
    ? `<details class="panel"><summary>Xem bảng từ và nghe cách đọc</summary>${u.words.map(([term, vi, r]) => `<div class="track-row"><b>${term}</b><span>${r} · ${vi}</span>${audio(u, term, 'Nghe')}</div>`).join('')}</details>`
    : kana
      ? `<details class="panel"><summary>Bảng 46 cặp chữ · Chọn để nghe</summary><div class="kana-grid">${kanaRows.map(([h, kat, r]) => `<button type="button" data-voice="ja-JP" data-text="${h}">${h} ${kat}<small>${r}</small></button>`).join('')}</div></details>`
      : k === 'reading' || (report && listen)
        ? `<section class="panel unit-form">${source(u)}</section>`
        : '';
  return `<div class="crumb">${back}</div><div class="page-head"><div><h1>${label(k, u.track)} · ${levelName(u)}</h1>
 <p>${kana ? 'Ghép từng chữ với cách viết tương ứng.' : esc(u.title)} · ${report ? report.correct + '/' + items.length + ' câu đúng' : items.length + ' câu'}</p></div></div>
 <form id="practice-quiz" class="stack" data-id="${u.id}" data-skill="${k}">${guide}
 ${items
   .map(
     (
       q,
       i,
     ) => `<fieldset class="panel question-unit"><legend>Câu ${i + 1}</legend><b>${esc(q.label)}</b>
 ${q.sound ? audio(u, q.sound, i === 2 ? 'Nghe đoạn văn' : 'Nghe từ') : ''}
 ${q.choices.map((x, j) => `<label class="${report ? (j === q.answer ? 'right' : j === answers[i] ? 'miss' : '') : ''}"><input required type="radio" name="q${i}" value="${j}" ${report ? 'disabled' : ''} ${answers?.[i] === j ? 'checked' : ''}>${esc(x)}</label>`).join('')}
 ${report ? `<p>${answers[i] === q.answer ? 'Đúng' : 'Cần ôn'} · ${esc(q.why)}</p>` : ''}</fieldset>`,
   )
   .join('')}
 <div class="actions">${report ? `<a class="btn primary" href="#drill/${u.id}/${k}">Làm lại</a>${back}` : '<button type="submit" class="btn primary">Chấm bài</button>'}</div></form>`;
}

export function coachPage(p, id, kind, sub) {
  const t = p.track === 'toeic' ? 'aptis' : p.track;
  const level = p.track === 'toeic' ? 'a2' : p.levels[t];
  const choices = forLevel(t, level),
    u = choices.find((x) => x.id === id) || choices[0];
  const k = Object.hasOwn(focusSkills, kind) ? kind : 'speaking',
    n = k === 'vocab' && /^[0-4]$/.test(sub) ? Number(sub) : 0;
  const task = targetFor(u.id, k, n),
    speech = k === 'speaking',
    key = task.key;
  const saved = data()[key] || {},
    last = readDoc('feedback')?.['coach:' + key],
    title = focusSkills[k] + ' · ' + task.target;
  const levels = courses[t].levels
    .map((l) => nav('coach/' + forLevel(t, l.id)[0].id + '/' + k, l.name, level === l.id))
    .join('');
  const terms = u.words
    .map(
      ([w, vi, r], i) =>
        `<div class="coach-word">${audio(u, w, '')}<div>${nav('coach/' + u.id + '/vocab/' + i, w, k === 'vocab' && n === i)}<small>${esc(r ? r + ' · ' + vi : vi)}</small></div></div>`,
    )
    .join('');
  return `<div class="page-head"><div><h1>Luyện theo mục tiêu</h1><p>${courses[t].language} · ${t === 'aptis' ? 'Chọn cấp độ tiếng Anh từ A1 đến C1.' : 'Chọn cấp độ và kỹ năng cần cải thiện.'}</p></div></div>
 <section class="goal-nav"><div class="modes" aria-label="Cấp độ">${levels}</div>
 <div class="modes" aria-label="Kỹ năng">${Object.entries(focusSkills)
   .map(([a, name]) => nav('coach/' + u.id + '/' + a, name, k === a))
   .join('')}</div>
 ${choices.length > 1 ? `<div class="modes" aria-label="Chủ đề">${choices.map((a) => nav('coach/' + a.id + '/' + k, a.title, a.id === u.id)).join('')}</div>` : ''}</section>
 <div class="learn-layout"><section class="panel unit-form coach" data-coach="${key}">
 <h2>${title}</h2><p class="goal">${esc(task.goal)}</p><p class="brief">${esc(task.prompt)}</p>
 ${k === 'vocab' ? `<div class="modes">${u.words.map(([word], i) => nav('coach/' + u.id + '/vocab/' + i, word, i === n)).join('')}</div>` : ''}
 <div class="prompt-frame"><small>Khung câu gợi ý</small><p lang="${u.locale}">${esc(task.frame)}</p></div>
 ${speech ? recordBlock('coach-' + key) : ''}
 <label for="coach-input">${speech ? 'Lời bạn đã nói · dùng để tự kiểm tra' : 'Bài của bạn'}</label>
 <textarea id="coach-input" maxlength="3000" lang="${u.locale}" rows="${speech ? 3 : 6}" placeholder="${speech ? 'Gõ lời đã nói để xem gợi ý về nội dung…' : 'Viết câu trả lời của bạn…'}">${esc(saved.text)}</textarea>
 <div class="row-between"><small id="coach-count">${count(task, saved.text || '')}</small><button class="btn" data-read="coach-input" data-voice="${u.locale}">${icon('volume')} Nghe lại câu</button></div>
 <div class="actions"><button class="btn" data-tutor="check">Tự kiểm tra</button><button class="btn primary" data-tutor="done">${saved.done ? 'Đã luyện' : 'Hoàn thành'}</button></div>
 <div id="coach-hints" aria-live="polite"></div>
 <div class="coach-ai"><h3>${icon('target')} Nhận xét AI · ${task.target}</h3>
 ${
   aiEnabled()
     ? `<p>Chọn chấm để gửi ${speech ? 'bản thu âm' : 'bài viết'} và yêu cầu bài đến OpenAI. Mỗi lần gửi dùng một lượt.</p><button class="btn primary" data-tutor="ai">Chấm bằng AI</button>`
     : `<p>${!signedIn() ? '<a class="textlink" href="#login">Đăng nhập</a> để lưu tiến độ. ' : ''}${readiness()}${speech ? ' Tự kiểm tra chỉ xem lời bạn nhập, chưa đánh giá phát âm.' : ''}</p>`
 }
 <div id="coach-feedback">${feedbackMarkup(last)}</div></div><small id="coach-status" role="status"></small></section>
 <aside class="stack"><section class="panel unit-form"><h2>Từ vựng · ${task.target}</h2><small>Chọn từ để tập đặt câu.</small>${terms}</section>
 <section class="panel unit-form"><h2>Nghe và tham khảo</h2>${source(u)}<a href="#unit/${u.id}" class="textlink">Học bài “${esc(u.title)}”</a></section></aside></div>`;
}
const readiness = () =>
  signedIn()
    ? 'Chấm AI chưa được bật. Bạn vẫn có thể dùng gợi ý và tự kiểm tra.'
    : 'Chấm AI cần tài khoản và dịch vụ đã được bật.';
function count(task, text) {
  const { size, measure } = checklist(task, text);
  return size + ' ' + measure + ' · Tự lưu bản nháp';
}
function taskFrom(box) {
  const [id, kind, n] = box.dataset.coach.split('.');
  return targetFor(id, kind, Number(n || 0));
}
export function setupPractice({ log }) {
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (form.id !== 'practice-quiz') return;
    e.preventDefault();
    const { id, skill } = form.dataset,
      key = id + '.' + skill,
      answers = Array.from(new FormData(form).values(), Number);
    const submit = form.querySelector('[type=submit]');
    if (!submit || submit.disabled) return;
    submit.disabled = true;
    let result;
    try {
      result = await gradeSubmission({ kind: 'drill', id, skill, answers });
    } catch {
      result = checkDrill(id, skill, answers);
      toast('Đã đối chiếu bằng đáp án trên thiết bị.');
    }
    if (!result) {
      submit.disabled = false;
      return;
    }
    save(key, { answers, best: Math.max(data()[key]?.best || 0, result.correct) });
    log('drill:' + key);
    if (form.isConnected) location.hash = 'drill/' + id + '/' + skill + '/result';
  });
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'coach-input') return;
    const box = e.target.closest('[data-coach]'),
      task = taskFrom(box);
    save(task.key, { text: e.target.value, done: false });
    box.querySelector('#coach-count').textContent = count(task, e.target.value);
    box.querySelector('#coach-hints').textContent = '';
    box.querySelector('[data-tutor=done]').textContent = 'Hoàn thành';
  });
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-tutor]');
    if (!btn || btn.disabled) return;
    const action = btn.dataset.tutor,
      box = btn.closest('[data-coach]'),
      task = taskFrom(box);
    const { kind, unit, word, key } = task,
      speech = kind === 'speaking',
      clip = 'coach-' + key;
    const msg = box.querySelector('#coach-status'),
      field = box.querySelector('#coach-input'),
      text = field.value.trim();
    if (!text && (!speech || action === 'check')) {
      toast(speech ? 'Nhập lại lời bạn đã nói để tự kiểm tra.' : 'Hãy nhập câu trả lời trước.');
      field.focus();
      return;
    }
    if (action === 'check') {
      const { checks } = checklist(task, text);
      box.querySelector('#coach-hints').innerHTML =
        `<div class="hints"><b>Gợi ý theo nội dung đã nhập</b>${checks.map((r) => `<p>${r.pass ? 'Đạt' : 'Xem lại'} · ${esc(r.label)}</p>`).join('')}<small>Kiểm tra từ khóa và hình thức. Cách diễn đạt khác vẫn có thể đúng.${speech ? ' Chưa đánh giá phát âm.' : ''}</small></div>`;
      return;
    }
    if (action === 'done') {
      if (speech && !(await hasClip(clip))) {
        toast('Thu âm và dừng ghi trước khi hoàn thành.');
        return;
      }
      if (!box.isConnected) return;
      save(key, { text: field.value, done: true });
      log('coach:' + key);
      btn.textContent = 'Đã luyện';
      toast('Đã lưu buổi luyện ' + task.target + '.');
      return;
    }
    if (action !== 'ai' || !aiEnabled()) return;
    btn.disabled = true;
    msg.textContent = 'Đang nhận xét theo mục tiêu ' + task.target + '…';
    try {
      const submission = speech ? { audio: await audioData(clip) } : { text };
      const result = await aiGrade({ unit, kind, word, ...submission });
      const entry = { ...result, at: Date.now() };
      const stored = storeFeedback('coach:' + key, entry);
      if (box.isConnected) {
        box.querySelector('#coach-feedback').innerHTML = feedbackMarkup(entry);
        msg.textContent = '';
      } else if (stored) toast('Đã lưu nhận xét trong bài luyện ' + task.target + '.');
    } catch (err) {
      msg.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
}
