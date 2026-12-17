import { esc, icon, skills, dayKey, sprite } from './ui.js';
import { profile, saveDoc, readDoc } from './features/account/account.js';

import { paths, course, progressFor, quota } from './course.mjs';

export function setupPaths({ catalog, words, lessons, state, render }) {
  const stages = catalog.stages;
  const history = () => readDoc('exams')?.history || [];
  const progress = (s) => progressFor(s, stages.indexOf(s), words, state, history());
  const current = () => course(stages, profile().path).map(progress);
  const due = () => words.findIndex((w) => state.reviews[w.word.toLowerCase()]?.due <= dayKey());
  function next(p) {
    if (p.remaining.length) return ['word/' + p.remaining[0] + '/plan', 'Học từ tiếp theo'];
    const skill = Object.keys(skills).find((k) => !state.lessons[k + '-' + p.idx]);
    if (skill) return ['lesson/' + skill + '/' + p.idx, 'Luyện ' + skills[skill].vi.toLowerCase()];
    return ['exams/set/' + p.stage.id, 'Làm đề chặng'];
  }
  const button = (url, text, kind = 'btn') => `<a href="#${url}" class="${kind}">${esc(text)}</a>`;
  const pathLink = (p) => 'plan/' + p.stage.id;
  function summary() {
    const all = current(),
      active = all.find((p) => p.done < 55);
    const minutes = profile().minutes;
    const total = all.length * 55,
      done = all.reduce((n, p) => n + p.done, 0);
    const learned = Object.keys(state.days[dayKey()] || {}).filter((key) =>
      key.startsWith('word:'),
    ).length;
    const review = due();
    const action =
      review >= 0
        ? ['review/' + review, 'Ôn từ đến hạn']
        : active
          ? next(active)
          : ['exams', 'Vào phòng đề'];
    return `<section class="path-summary panel">
      <div><span class="path-caption">${icon('route')} Lộ trình ${paths[profile().path].range} · ${minutes} phút/ngày</span>
      <h2>${active ? esc(active.stage.title) : 'Hoàn thành các chặng'}</h2>
      <p>${learned}/${quota(minutes)} từ hôm nay · ${all.filter((p) => p.done === 55).length}/${all.length} chặng đã hoàn thành</p>
      <div class="route-percent"><progress value="${done}" max="${total}"></progress>${Math.round((done / total) * 100)}%</div></div>
      <div class="actions">${button(...action, 'btn primary')}${button(active ? pathLink(active) : 'plan', active ? 'Chi tiết chặng' : 'Xem lộ trình')}</div>
    </section>`;
  }
  function stageDetail(p) {
    const { stage, idx } = p;
    const lessonRows = Object.entries(skills)
      .map(
        ([key, skill]) => `<a class="path-task" href="#lesson/${key}/${idx}">
      ${sprite(key, 38)}<div><b>${skill.vi}</b><p>${esc(lessons[key][idx].title)}</p></div>
      <span>${state.lessons[key + '-' + idx] ? 'Đã làm' : 'Mở bài'}</span></a>`,
      )
      .join('');
    return `<div class="crumb">${button('plan', 'Tất cả chặng')}</div>
      <div class="page-head"><div><h1>${esc(stage.title)}</h1><p>${50 - p.remaining.length}/50 từ · ${p.lessons}/4 kỹ năng · ${p.passed ? 'Đã đạt bài kiểm tra' : 'Mục tiêu 8/12 câu đúng'}</p></div></div>
      <div class="learn-layout"><div class="stack">
      <section class="panel path-focus"><h2 class="small-title">${icon('book')} ${esc(stage.focus)}</h2><p>${esc(stage.tip)}</p>
      <div class="context"><div lang="en">${esc(stage.sample)}</div><p>${esc(stage.meaning)}</p>
      <button class="btn" data-say="${esc(stage.sample)}">${icon('volume')}Nghe ví dụ</button></div></section>
      <section class="panel"><h2 class="small-title">Thực hành 4 kỹ năng</h2>${lessonRows}</section></div>
      <aside class="stack"><section class="panel"><h2 class="small-title">Học từ theo ngữ cảnh</h2>
      <p class="helper">Nghe câu mẫu rồi viết câu của bạn. Hôm nay hãy thử ${quota(profile().minutes)} từ.</p>
      ${stage.topics
        .map((t) => {
          const open = p.remaining.filter((i) => Math.floor(i / 25) === t);
          return `<a class="path-task" href="#word/${open[0] ?? t * 25}/plan"><b>${esc(words[t * 25].topic)}</b><span>${25 - open.length}/25 từ</span></a>`;
        })
        .join(
          '',
        )}<div class="actions">${button('dictation/vocab/' + (p.remaining[0] ?? stage.topics[0] * 25), 'Chép chính tả')}</div></section>
      <section class="panel peach"><h2 class="small-title">Kiểm tra cuối chặng</h2>
      <p class="helper">12 câu · 15 phút. Hoàn thành 50 từ, 4 bài kỹ năng và đạt 8/12 câu để hoàn tất chặng.</p>
      ${p.exam ? button('exams/result/' + encodeURIComponent(p.exam.id), 'Xem lần gần nhất · ' + p.exam.score + '/12', 'subtle-link') : ''}
      <div class="actions">${button('exams/set/' + stage.id, p.exam ? 'Luyện lại' : 'Mở đề', 'btn primary')}</div></section></aside></div>`;
  }
  function plan(id) {
    const stage = stages.find((s) => s.id === id);
    if (stage) return stageDetail(progress(stage));
    const placement = history().find((e) => e.mode === 'placement');
    return `<div class="page-head"><div><h1>TOEIC · ${paths[profile().path].range}</h1><p>Mục tiêu điểm dành cho Nghe và Đọc. Luyện Nói và Viết song song trong từng chặng.</p></div>
    ${button(placement ? 'exams/result/' + encodeURIComponent(placement.id) : 'exams/set/placement', placement ? 'Kết quả Nghe và Đọc' : 'Nghe và Đọc · 12 phút')}</div>

    <div class="pace"><strong>Thời gian mỗi ngày</strong><div>${[15, 30, 45].map((n) => `<button class="tab ${n === profile().minutes ? 'chosen' : ''}" data-pace="${n}" aria-pressed="${n === profile().minutes}">${n} phút</button>`).join('')}</div></div>
    ${summary()}
    <section class="section"><div class="section-head"><h2>Các chặng học</h2>${button('exams', 'Tất cả đề', 'subtle-link')}</div>
    <div class="path-list">${current()
      .map(
        (p) => `<a class="path-stop" href="#${pathLink(p)}">
      <span class="route-pin ${p.done === 55 ? 'complete' : ''}">${p.done === 55 ? icon('check') : p.idx + 1}</span>
      <div><h3>${esc(p.stage.title)}</h3><p>${esc(p.stage.focus)}</p></div>
      <div><small>${50 - p.remaining.length}/50 từ · ${p.lessons}/4 kỹ năng · ${p.passed ? 'Đạt' : p.exam ? 'Ôn lại' : 'Chưa thi'}</small>
      <progress value="${p.done}" max="55"></progress></div></a>`,
      )
      .join('')}
    </div></section><section class="panel section"><h2 class="small-title">Tự kiểm tra sau lộ trình</h2><p class="helper">Làm đề tổng hợp đủ 120 phút. Xem tỷ lệ đúng từng Part và luyện lại các câu sai. Mốc 0 là điểm bắt đầu cho người mới học.</p>${button('exams', 'Mở phòng luyện đề')}</section>`;
  }
  function nextInPath(i) {
    const stage = stages.find((s) => s.topics.includes(Math.floor(i / 25)));
    const p = progress(stage);
    const count = Object.keys(state.days[dayKey()] || {}).filter((k) =>
      k.startsWith('word:'),
    ).length;
    if (!p.remaining.length || count % quota(profile().minutes) === 0) return pathLink(p);
    return 'word/' + p.remaining[0] + '/plan';
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-path],[data-pace]');
    if (!button) return;
    const { path, pace } = button.dataset;
    saveDoc('plan', {
      ...profile(),
      ...(path ? { path, track: 'toeic' } : { minutes: Number(pace) }),
    });
    if (location.hash !== '#plan') location.hash = 'plan';
    else render();
  });
  function resume() {
    const list = current(),
      active = list.find((p) => p.done < 55);
    return {
      title: active?.stage.title || 'Đã xong các chặng',
      url: active ? next(active)[0] : 'plan',
      done: list.reduce((n, p) => n + p.done, 0),
      total: list.length * 55,
    };
  }
  return { plan, summary, nextInPath, resume };
}
