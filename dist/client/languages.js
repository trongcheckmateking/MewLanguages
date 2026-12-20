import { keyStart, references, studio } from './aptis-start.js';
import { storyRibbon } from './features/stories/story-link.js';
import { hskPage, hskOverview } from './hsk.js';
import { languageOf, languageInfo } from './targets.mjs';
import { skillsPage, drillPage, coachPage, practiceSummary } from './practice.js';
import { courses, levelOf, choose, canChoose } from './course.mjs';
import { optionOrder } from './features/exams/exam-engine.mjs';
import { modules, byId, gradeModule } from './modules.mjs';
import { toeicBands, units } from './mew-content.mjs';
import { readDoc, saveDoc, profile } from './features/account/account.js';
import { esc, icon, toast, fold } from './ui.js';
import { speak, recordBlock } from './media.js';
import { gradeSubmission } from './feedback.js';
import { introPage } from './intro.js';

const row = (u) => readDoc('languages')?.[u.id] || {};
const update = (u, patch) =>
  saveDoc('languages', { ...readDoc('languages'), [u.id]: { ...row(u), ...patch } });
const completed = (u) => row(u).done && row(u).best >= 5;
const group = (t, l) => modules.filter((u) => u.track === t && (!l || l === u.level));
const voice = (u, text, label = 'Nghe', slow = false) =>
  `<button class="btn" data-voice="${u.locale}" data-text="${esc(text)}" data-slow="${slow}" aria-label="${esc(label || 'Nghe phát âm')}" type="button">${icon('volume')}${label}</button>`;
const link = (href, title, strong = false) =>
  `<a class="btn${strong ? ' primary' : ''}" href="#${href}">${esc(title)}</a>`;
const title = (heading, desc) =>
  `<div class="page-head"><div><h1>${esc(heading)}</h1><p>${esc(desc)}</p></div></div>`;
const levelName = (t, l) => courses[t].levels.find((x) => x.id === l).name;
export const currentTitle = (p, t = p.track) =>
  (t === 'hsk' ? 'Tiếng Trung' : courses[t].title) + ' · ' + levelName(t, levelOf(p, t));
export function resumeLanguage(p) {
  const all = group(p.track, levelOf(p)),
    now = all.find((u) => !completed(u));
  return {
    title: now?.title || 'Đã học xong các bài hiện có',
    url: now ? (row(now).done ? 'quiz/' : 'unit/') + now.id : 'plan',
    done: all.filter(completed).length,
    total: all.length,
  };
}
function plan(pathway, t, l, here) {
  const track = courses[t],
    index = track.levels.findIndex((x) => x.id === l),
    next = track.levels[index + 1];
  const tabs = `<section class="pick"><div class="modes">${Object.entries(courses)
    .filter(([key]) => languageOf(key) === languageOf(t))
    .map(
      ([k, x]) =>
        `<a href="#${k === 'aptis' ? 'keys' : 'plan/' + k}" ${k === t ? 'aria-current="page"' : ''}>${k === 'aptis' ? 'Aptis Key' : x.title}</a>`,
    )
    .join('')}</div>
 <p class="helper">${track.intro || toeicBands[index].focus + '.' + (toeicBands[index].extension ? ' Đây là phần luyện mở rộng. Hãy làm thêm đề mới để đánh giá trình độ.' : '')}</p>
 <a class="textlink" href="#start/${languageOf(t)}">Học từ đầu · ${{ en: 'ABC và IPA', zh: 'Pinyin và thanh điệu', ja: 'Hiragana và Katakana' }[languageOf(t)]}</a>
 ${t === 'toeic' ? `<nav class="toeic-tools" aria-label="Học TOEIC"><a href="#vocab">${icon('cards')}Từ vựng</a><a href="#skills">${icon('book')}Bốn kỹ năng</a><a href="#exams/toeic">${icon('flag')}Luyện đề</a></nav>` : ''}
 <div class="levels modes">${track.levels.map((x) => `<button data-level="${x.id}" aria-pressed="${l === x.id}"><b>${x.name}</b><span>${t === 'toeic' ? x.goal : group(t, x.id).length + ' bài'}</span></button>`).join('')}</div></section>`;
  const extra = units[t + '/' + l];
  const body =
    t === 'toeic'
      ? pathway.plan() +
        (here.length
          ? '<section class="section"><h2>Bài nâng cao</h2>' + list(here) + '</section>'
          : '')
      : title(
          currentTitle(profile()),
          track.levels[index].goal +
            ' Hoàn thành bài luyện và đạt ít nhất 5/7 câu mỗi lần kiểm tra.',
        ) +
        list(here) +
        `<div class="actions section">${extra ? link('courses/' + t + '/' + l, 'Bài bổ sung · ' + extra.title) : ''}${link('skills', 'Luyện từng kỹ năng', true) + link('coach', 'Luyện theo mục tiêu') + link('vocab', 'Sổ từ')}${link('exams', 'Tất cả bài kiểm tra')}${t === 'aptis' ? link('keys', 'Key Aptis') + link('studio', '40 chủ đề nói và viết') : ''}</div>`;
  return (
    tabs +
    (t === 'aptis' ? keyStart() : '') +
    storyRibbon(t, l, true) +
    body +
    `<div class="actions section">${next ? `<button class="btn" data-level="${next.id}">Chuyển sang ${next.name}</button>` : link('progress', 'Xem tiến độ')}${link('home', 'Đổi ngôn ngữ')}${track.source ? `<a class="subtle-link" href="${track.source}" target="_blank" rel="noopener">Thông tin kỳ thi</a>` : ''}</div>`
  );
}
function list(items, exam = false) {
  return `<div class="path-list">${items
    .map(
      (
        u,
        i,
      ) => `<a class="path-stop" href="#${exam ? 'quiz' : 'unit'}/${u.id}"><i class="route-pin ${completed(u) ? 'complete' : ''}">${completed(u) ? icon('check') : i + 1}</i><div><h3>${levelName(u.track, u.level)} · ${esc(u.title)}</h3>
 <p>${exam ? '7 câu · Từ vựng, nghe, đọc và ngữ pháp' : esc(u.focus)}</p></div><strong class="status-text">${row(u).last ? 'Cao nhất ' + (row(u).best ?? gradeModule(u.id, row(u).last)?.correct ?? 0) + '/7' : row(u).done ? 'Đã luyện' : exam ? 'Làm bài' : 'Học ngay'}</strong></a>`,
    )
    .join('')}</div>`;
}
function vocab(t, requested) {
  const level =
    requested === 'all' ? null : canChoose(t, requested) ? requested : levelOf(profile(), t);
  const levels = [...courses[t].levels, { id: 'all', name: 'Tất cả' }];
  const rows = group(t, level).flatMap((u) =>
    u.words.map(
      ([w, vi, r], i) =>
        `<div class="word-unit" data-search="${esc(fold([w, vi, r, levelName(t, u.level)].join(' ')))}">${voice(u, w, '')}<a href="#unit/${u.id}/${i}"><b lang="${u.locale}">${esc(w)}</b> ${esc(r)}<small>${esc(vi)}</small></a><a class="textlink vocab-coach" href="#coach/${u.id}/vocab/${i}" aria-label="Đặt câu với ${esc(w)}">Đặt câu</a></div>`,
    ),
  );
  return (
    title(
      'Sổ từ · ' + courses[t].title,
      rows.length + ' từ và cụm từ. Chọn một từ để xem ngữ cảnh và đặt câu.',
    ) +
    `<div class="modes vocab-levels">${levels.map((x) => `<a href="#vocab/${x.id}" ${(level || 'all') === x.id ? 'aria-current="page"' : ''}>${x.name}</a>`).join('')}</div><section class="panel"><label class="search">${icon('search')}<input type="search" id="unit-search" placeholder="Tìm từ, cách đọc, nghĩa hoặc cấp độ…" aria-label="Tìm trong sổ từ"></label><p id="no-words" hidden>Không tìm thấy từ phù hợp.</p>${rows.join('')}</section>`
  );
}
function passage(u) {
  return `<div class="unit-form"><p class="passage" lang="${u.locale}">${esc(u.source)}</p><div class="actions">${voice(u, u.source, 'Nghe mẫu')}${voice(u, u.source, 'Nghe chậm', true)}</div>
 <details><summary>${u.reading ? 'Cách đọc và bản dịch' : 'Xem bản dịch'}</summary>${u.reading ? '<p>' + esc(u.reading) + '</p>' : ''}<p>${esc(u.meaning)}</p></details></div>`;
}
function lesson(u, idx) {
  const i = /^[0-4]$/.test(idx) ? Number(idx) : 0;
  const state = row(u),
    [word, meaning, reading] = u.words[i];
  return `<div class="crumb">${link('plan', currentTitle(profile()))}</div>${title(u.title, u.focus)}
 <div class="learn-layout words-first"> <aside class="stack"><section class="panel unit-form"><h2>1. Từ trong bài</h2>
 <div class="modes">${u.words.map(([w], n) => `<a href="#unit/${u.id}/${n}" ${i === n ? 'aria-current="true"' : ''}>${esc(w)}${state.sentences?.[n]?.trim() ? icon('check') : ''}</a>`).join('')}</div>
 <div class="row-between"><h3 lang="${u.locale}">${esc(word)}</h3>${voice(u, word, '')}</div>
 <p>${reading ? esc(reading) + ' · ' : ''}${esc(meaning)}</p><label for="unit-sentence">Đặt câu với “${esc(word)}”</label>
 <textarea rows="3" maxlength="350" id="unit-sentence" data-unit="${u.id}" data-index="${i}" lang="${u.locale}" placeholder="Câu của bạn…">${esc(state.sentences?.[i])}</textarea>
 <div class="actions"><button class="btn" data-read="unit-sentence" data-voice="${u.locale}">${icon('volume')} Nghe lại</button>${link('unit/' + u.id + '/' + ((i + 1) % 5), 'Từ tiếp theo')}</div>
 <small>Câu của bạn được lưu khi nhập.</small></section></aside>
 <div class="stack"><section class="panel"><h2>2. Nghe và đọc</h2>${passage(u)}</section>
 <section class="panel unit-form"><h2>3. Luyện nói và viết</h2><p>${esc(u.task)}</p>${recordBlock('lang-' + u.id)}
 <label for="unit-draft">Bài viết của bạn</label><textarea id="unit-draft" data-unit="${u.id}" rows="5" maxlength="3000" lang="${u.locale}" placeholder="Viết câu trả lời…">${esc(state.draft)}</textarea>
 <div class="actions"><button class="btn" data-read="unit-draft" data-voice="${u.locale}">${icon('volume')} Nghe bài viết</button><button class="btn primary" data-complete="${u.id}">Lưu và kiểm tra</button></div>
 <small>Bản nháp tự lưu.</small>${u.track === 'toeic' ? '' : link('coach/' + u.id + '/speaking', 'Luyện nói theo mục tiêu') + link('coach/' + u.id + '/writing', 'Luyện viết theo mục tiêu')}</section>${link('quiz/' + u.id, 'Làm kiểm tra 7 câu')}</div></div>`;
}
function quiz(u, show) {
  const state = row(u),
    report = show && gradeModule(u.id, state.last);
  const seed = report ? state.order : state.pending ? state.draftOrder : crypto.randomUUID();
  return `<div class="crumb">${link('unit/' + u.id, 'Ôn bài')}${link('plan', currentTitle(profile()))}</div>${title(u.title, report ? 'Kết quả gần nhất · ' + report.correct + '/7 câu đúng' : 'Chọn một đáp án cho mỗi câu. Mục tiêu 5/7 câu đúng.')}
 <form id="unit-quiz" data-order="${esc(seed || '')}" data-id="${u.id}" class="stack">${u.questions
   .map(({ label, choices, sound, why, answer }, i) => {
     const r = report?.checks?.[i],
       pass = state.last?.[i] === answer;
     return `${i === 5 ? '<section class="panel">' + passage(u) + '</section>' : ''}<fieldset class="panel question-unit"><legend>Câu ${i + 1}</legend><b>${esc(label)}</b>${sound ? voice(u, sound, 'Nghe từ') : ''}
 ${optionOrder(seed && seed + u.id + i, choices.length)
   .map(
     (j) =>
       `<label class="${r && j === answer ? 'right' : r && state.last[i] === j ? 'miss' : ''}"><input type="radio" name="q${i}" value="${j}" required ${r ? 'disabled' : ''} ${(r ? state.last : state.pending)?.[i] === j ? 'checked' : ''}>${esc(choices[j])}</label>`,
   )
   .join('')}
 ${r ? `<p><strong>${pass ? 'Đúng' : 'Chưa đúng'} · ${esc(choices[answer])}</strong> — ${esc(why)}</p>` : ''}</fieldset>`;
   })
   .join(
     '',
   )}<div class="actions">${report ? link('quiz/' + u.id, 'Làm lại', true) + link('plan', 'Về lộ trình') : '<button type="submit" class="btn primary">Nộp bài</button>'}</div></form>`;
}
import { chapters } from './phrases.mjs';
import { packs } from './packs.mjs';
export function syncTrack([page, id, num, part]) {
  const p = profile(),
    u = ['unit', 'quiz', 'drill', 'coach'].includes(page) ? byId.get(id) : null;
  if (page === 'sentences' && Object.hasOwn(chapters, id)) {
    const { track } = chapters[id];
    if (p.track !== track || levelOf(p) !== id) saveDoc('plan', choose(p, track, id));
    return;
  }
  const key = page === 'sprint' ? id : page === 'mentor' ? num : null;
  const pack =
    Object.hasOwn(packs, key) && (page === 'sprint' || packs[key].track === id) ? packs[key] : null;
  if (pack && pack.track !== 'chess') {
    if (p.track !== pack.track || pack.level !== levelOf(p))
      saveDoc('plan', choose(p, pack.track, pack.level));
    return;
  }
  if (page === 'checkup') return; // Checking or resuming placement must not change the active curriculum.
  if (
    ['mentor', 'goals', 'talk', 'arena', 'stories', 'curriculum', 'workshop'].includes(page) &&
    Object.hasOwn(courses, id)
  ) {
    const requested = page === 'talk' ? num : null;
    const level = canChoose(id, requested) ? requested : levelOf(p, id);
    if (p.track !== id || level !== levelOf(p, id)) saveDoc('plan', choose(p, id, level));
    return;
  }
  if ((page === 'learn' || page === 'start') && Object.hasOwn(languageInfo, id)) {
    const options = languageInfo[id].tracks;
    // The English landing page always exposes TOEIC. Aptis has its own #keys route.
    if (p.track !== options[0]) saveDoc('plan', choose(p, options[0]));
    return;
  }
  const toeic =
    ['dictation', 'word', 'review', 'skill', 'lesson'].includes(page) ||
    (page === 'exams' && id) ||
    (page === 'plan' && /^s\d\d$/.test(id));
  const track =
    page === 'hsk'
      ? 'hsk'
      : u?.track ||
        (['plan', 'courses'].includes(page) && Object.hasOwn(courses, id)
          ? id
          : ['keys', 'studio'].includes(page)
            ? 'aptis'
            : toeic
              ? 'toeic'
              : null);
  if (!track) return;
  const level =
    page === 'hsk' && canChoose('hsk', num)
      ? num
      : u?.level || (page === 'courses' && canChoose(track, num) ? num : levelOf(p, track));
  if (p.track !== track || level !== levelOf(p)) saveDoc('plan', choose(p, track, level));
}
export function languages([page, id, index, sub], pathway) {
  const p = profile(),
    t = p.track,
    l = levelOf(p),
    name = courses[t].title,
    here = group(t, l);
  if (t === 'hsk' && (page === 'hsk' || page === 'vocab'))
    return hskPage(page === 'vocab' ? 'vocab' : id, l, sub);
  if (page === 'start') return introPage(languageOf(t), index, sub);
  if (page === 'coach') return coachPage(p, id, index, sub);
  if (page === 'drill' && byId.has(id)) return drillPage(byId.get(id), index, sub);
  if (page === 'unit' && byId.has(id)) return lesson(byId.get(id), index);
  if (page === 'quiz' && byId.has(id)) return quiz(byId.get(id), index === 'result');
  if (page === 'keys') return references(id, index, sub);
  if (page === 'studio') return studio(id);
  if (
    page === 'plan' ||
    (page === 'courses' && Object.hasOwn(courses, id) && !units[id + '/' + index])
  ) {
    if (t === 'toeic' && /^s\d\d$/.test(id)) return pathway.plan(id);
    return (t === 'hsk' ? hskOverview(l) : '') + plan(pathway, t, l, here);
  }
  if (t === 'toeic') return null;
  if (page === 'vocab') return vocab(t, id);
  const all = group(t);
  if (page === 'skills') return skillsPage(p, here) + list(here);
  if (page === 'progress')
    return (
      (t === 'hsk' ? hskOverview(l) : '') +
      practiceSummary(t) +
      title(
        'Tiến độ · ' + name,
        all.filter(completed).length +
          '/' +
          all.length +
          ' bài hoàn tất. Cần hoàn thành phần thực hành và đạt 5/7 câu đúng.',
      ) +
      `<section class="panel">${all.map((u) => `<div class="track-row"><a href="#unit/${u.id}"><b>${levelName(t, u.level)} · ${esc(u.title)}</b><p>${row(u).done ? 'Đã luyện' : 'Chưa hoàn thành bài luyện'} · ${row(u).best !== undefined ? 'Tốt nhất ' + row(u).best + '/7' : 'Chưa kiểm tra'}</p></a>${link('quiz/' + u.id + (row(u).last ? '/result' : ''), row(u).last ? 'Xem kết quả' : 'Làm bài')}</div>`).join('')}</section>`
    );
  if (page === 'exams')
    return (
      title('Kiểm tra · ' + name, 'Luyện theo cấp độ. Điểm dùng để theo dõi việc tự học.') +
      list(all, page === 'exams') +
      (t === 'aptis'
        ? '<div class="actions section">' +
          link('keys', 'Key Aptis') +
          link('studio', '40 chủ đề nói và viết') +
          '</div>'
        : '')
    );
  return null;
}
export function setupLanguages({ log, route }) {
  document.addEventListener('change', (e) => {
    const form = e.target.form;
    if (form?.id !== 'unit-quiz' || e.target.type !== 'radio') return;
    const data = new FormData(form);
    const pending = Array.from({ length: 7 }, (_, i) =>
      data.has('q' + i) ? Number(data.get('q' + i)) : null,
    );
    update(byId.get(form.dataset.id), { pending, draftOrder: form.dataset.order });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-level],[data-voice],[data-complete]');
    if (!b) return;
    if (b.dataset.level) {
      const p = profile();
      saveDoc('plan', choose(p, p.track, b.dataset.level));
      if (location.hash === '#plan') route();
      else location.hash = 'plan';
    }
    if (b.dataset.voice)
      speak(
        b.dataset.read ? document.getElementById(b.dataset.read).value : b.dataset.text,
        b,
        b.dataset.slow === 'true',
        b.dataset.voice,
        b.dataset.hskAudio,
      );
    if (b.dataset.complete) {
      const u = byId.get(b.dataset.complete);
      if (!row(u).draft?.trim()) {
        toast('Viết câu trả lời trước khi hoàn thành bài luyện.');
        document.querySelector('#unit-draft').focus();
        return;
      }
      update(u, { done: true });
      log('practice:' + u.id);
      location.hash = 'quiz/' + u.id;
    }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'unit-search') {
      const q = fold(el.value.trim());
      let count = 0;
      document.querySelectorAll('[data-search]').forEach((a) => {
        a.hidden = !a.dataset.search.includes(q);
        if (!a.hidden) count++;
      });
      document.querySelector('#no-words').hidden = count > 0;
    }
    if (el.dataset.unit) {
      const u = byId.get(el.dataset.unit);
      update(
        u,
        el.id === 'unit-draft'
          ? { draft: el.value, done: false }
          : { sentences: { ...row(u).sentences, [el.dataset.index]: el.value } },
      );
    }
  });
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (form.id !== 'unit-quiz') return;
    e.preventDefault();
    const u = byId.get(form.dataset.id);
    const answers = Array.from(new FormData(form).values(), Number),
      b = form.querySelector('[type=submit]');
    if (b.disabled) return;
    b.disabled = true;
    let result;
    try {
      result = await gradeSubmission({ kind: 'unit', id: u.id, answers });
    } catch {
      result = gradeModule(u.id, answers);
      toast('Đã chấm bằng đáp án trên thiết bị.');
    }
    if (!result) {
      b.disabled = false;
      return;
    }
    update(u, {
      order: form.dataset.order,
      draftOrder: undefined,
      pending: undefined,
      best: Math.max(row(u).best || 0, result.correct),
      last: answers,
    });
    log('quiz:' + u.id);
    if (form.isConnected) location.hash = 'quiz/' + u.id + '/result';
  });
}
