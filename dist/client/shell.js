import { dailyLink } from './features/daily/home.js';
import { keyStart } from './aptis-start.js';
import { storyRibbon } from './features/stories/story-link.js';
import { dayBoard, courseTools, communityLink } from './design.js';
import { studyCard } from './home-study.js';
import { buildNavigation, pocketItems } from './room-nav.js';
import { hskHome, hskContinuation } from './hsk.js';
import { beginnerPath } from './intro.js';
import { languageInfo, languageOf } from './targets.mjs';
import { icon, esc, dayKey } from './ui.js';
import { mascot, chessScape } from './scenes.js';
import { historyList } from './quick.js';
import { journey, recentInfo } from './journey.js';
import { sessionInfo, isLevel } from './sentence-model.mjs';
import { packs } from './packs.mjs';
import { tabStore, authLabel, profile, signedIn, readDoc } from './features/account/account.js';
import { courses, levelOf, choose } from './course.mjs';
import { currentTitle, resumeLanguage } from './languages.js';
import { print } from './postcards.js';

const $ = (s) => document.querySelector(s);
const mobile = matchMedia('(max-width: 800px)');

function menuState(open) {
  const expanded = mobile.matches ? open : !document.documentElement.classList.contains('compact');
  for (const button of document.querySelectorAll('[data-menu].quiet')) {
    button.setAttribute('aria-controls', 'sidebar');
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute(
      'aria-label',
      expanded ? (mobile.matches ? 'Đóng thanh bên' : 'Thu gọn thanh bên') : 'Mở thanh bên',
    );
  }
}
function drawer(open) {
  const restore = mobile.matches && !open && document.body.classList.contains('drawer');
  document.body.classList.toggle('drawer', open);
  $('#sidebar').inert = mobile.matches && !open;
  $('.workspace').inert = mobile.matches && open;
  menuState(open);
  if (open) $('#sidebar [data-menu]').focus();
  else if (restore) $('#toolbar [data-menu]').focus({ preventScroll: true });
}
mobile.addEventListener('change', () => drawer(false));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('#room-finder')?.open) return;
  if (document.body.classList.contains('drawer')) drawer(false);
  $('#switcher details')?.removeAttribute('open');
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-menu]')) {
    if (mobile.matches) drawer(!document.body.classList.contains('drawer'));
    else {
      document.documentElement.classList.toggle('compact');
      menuState(false);
    }
  }
  if (e.target.closest('a') && document.body.classList.contains('drawer')) drawer(false);
  if (!e.target.closest('#switcher') || e.target.closest('a'))
    $('#switcher details')?.removeAttribute('open');
});
export function navigation(page, tab, focus, part) {
  // Keep the breadcrumb aligned with a direct link even when the learner's
  // default level is different. Navigation itself must never update the plan.
  const p = profile();
  const current = page === 'curriculum' && part ? choose(p, tab, part) : p;
  return buildNavigation(page, tab, current, focus, part);
}
const railContent = new WeakMap();
export function shell([page, tab, part], streak) {
  const card = page === 'home' ? homeCard() : undefined;
  const focus = card?.focus || journey().recent[0]?.track || profile().track;
  const { side, top, nav, subject } = navigation(page, tab, focus, part);
  document.body.dataset.page = page;
  const rail = $('#nav'),
    openGroups = Array.from(
      rail.querySelectorAll?.('details[open]') || [],
      (d) => d.dataset.menuGroup,
    );
  if (railContent.get(rail) !== side) {
    rail.innerHTML = side;
    railContent.set(rail, side);
    for (const group of rail.querySelectorAll?.('[data-menu-group]') || [])
      if (openGroups.includes(group.dataset.menuGroup)) group.open = true;
    const current = rail.querySelector?.('[aria-current]');
    if (current && rail.clientHeight) {
      const row = current.getBoundingClientRect(),
        box = rail.getBoundingClientRect();
      if (row.top < box.top || row.bottom > box.bottom)
        rail.scrollTop += row.top - box.top - rail.clientHeight * 0.55;
    } else if (!current) rail.scrollTop = 0;
  }
  const pocket = $('#pocket');
  if (pocket) {
    const routes = pocketItems(page, tab, profile(), focus);
    const isCurrent = (url) =>
      page === 'today'
        ? url === 'today/' + tab + (['book', 'stats'].includes(part) ? '/' + part : '')
        : url.split('/')[0] === (page === 'workshop' ? 'curriculum' : page);
    pocket.innerHTML = routes
      .map(
        ([url, g, title]) =>
          `<a href="#${url}" ${isCurrent(url) ? 'aria-current="page"' : ''}>${icon(g)}<span>${title}</span></a>`,
      )
      .join('');
    pocket.hidden =
      (page === 'today' && part === 'run') ||
      [
        'exams',
        'dictation',
        'lesson',
        'drill',
        'quiz',
        'transfer',
        'login',
        'checkup',
        'arena',
        'endgame',
      ].includes(page);
  }
  $('#base').innerHTML =
    nav(['report', 'chat', 'Góp ý']) +
    nav(['settings', 'sliders', 'Cài đặt']) +
    nav(['account', 'user', signedIn() ? authLabel() : 'Hồ sơ học tập']) +
    (signedIn()
      ? ''
      : '<a class="signin" href="#login" title="Đăng nhập">' +
        icon('user') +
        '<span>Đăng nhập</span></a>');
  document.querySelectorAll('[data-menu].quiet').forEach((el) => (el.innerHTML = icon('sidebar')));
  $('#switcher').innerHTML = top;
  const progressUrl = !subject ? 'activity' : subject === 'chess' ? 'chess' : 'progress';
  const search = ['login', 'checkup'].includes(page)
    ? ''
    : '<button type="button" class="quiet room-search" data-find-room aria-label="Tìm chức năng" aria-keyshortcuts="Control+k Meta+k" title="Tìm chức năng (Ctrl K)">' +
      icon('search') +
      '</button>';
  $('#activity').innerHTML =
    `${search}<a href="#${progressUrl}"  class="streak-count" title="Chuỗi ngày học">${icon('fire')} ${streak} ngày</a><a href="#settings" aria-label="Tùy chỉnh giao diện" class="quiet">${icon('sliders')}</a><a href="#account" class="hub-profile" aria-label="Tài khoản của bạn">${profile().name ? esc(Array.from(profile().name.trim())[0]?.toUpperCase()) : icon('user')}</a>`;
  document.body.classList.toggle('auth-screen', page === 'login' && !signedIn());
  drawer(false);
  return card;
}
function continuation(pathway, weeklyCard, p) {
  const t = p.track,
    info = t === 'toeic' ? pathway.resume() : resumeLanguage(p);
  const pc = info.total
    ? Math.min(info.done < info.total ? 99 : 100, Math.round((info.done / info.total) * 100))
    : 0;
  return `<div class="today-grid"><section class="panel resume"><div class="row-between"><h2>${icon('route')} Tiến độ bài học</h2><a href="#plan" class="textlink">Lộ trình</a></div>
 <h3>${currentTitle(p)}</h3><p>${esc(info.title)}</p><div class="progress-line"><progress value="${info.done}" max="${info.total}" aria-label="Tiến độ"></progress>${t === 'jlpt' || t === 'aptis' ? info.done + '/' + info.total + ' bài' : pc + '%'}</div>
 <div class="actions"><a href="#${esc(info.url)}" class="btn primary">${icon('play')}${info.action || (pc === 100 ? 'Xem lại' : info.done ? 'Học tiếp' : 'Bắt đầu học')}</a>
 ${t === 'toeic' ? '<a href="#exams/set/placement" class="btn">Nghe và Đọc · 12 phút</a>' : ''}</div></section>${weeklyCard()}</div>`;
}
function homeCard() {
  const p = profile(),
    d = journey(),
    step = d.recent[0],
    last = step ? recentInfo(step, d) : null;
  const level = currentTitle(p);
  const chinese = p.track === 'hsk' ? hskContinuation(p.levels.hsk) : null;
  const legacy = !last && chinese && (chinese.done || readDoc('hsklab')?.pending?.[p.levels.hsk]);
  const active = readDoc('exams')?.active;
  const goals = readDoc('goals') || {};
  return studyCard(
    p,
    goals,
    active,
    step,
    last,
    legacy,
    chinese,
    level,
    Date.now(),
    tabStore(),
    readDoc('diagnostics'),
  );
}
export function dashboard(pathway, weeklyCard, card = homeCard()) {
  const { copy, strip, hero, focus, paused } = card,
    p = profile();
  const d = journey(),
    step = d.recent[0],
    level = currentTitle(p);
  const preferred =
    hero?.level || (hero?.href === 'resume/0' && step?.track === focus ? step.level : null);
  const practiceLevel = isLevel(preferred)
    ? preferred
    : levelOf(p, focus === 'chess' ? p.track : focus);
  const studyInfo = sessionInfo(practiceLevel, readDoc('sentences')?.[practiceLevel], dayKey());
  const activity =
    focus === 'chess'
      ? ['board/italian', 'chess', 'Học khai cuộc', 'Tự đi hoặc xem từng nước']
      : [
          'sentences/' + practiceLevel,
          'headphone',
          'Nghe và ghép câu',
          (focus === 'hsk' ? '' : courses[focus].title + ' · ') +
            courses[focus].levels.find((v) => v.id === practiceLevel)?.name +
            ' · ' +
            (studyInfo.due.length
              ? studyInfo.due.length + ' câu cần ôn'
              : studyInfo.count + '/4 câu đã học'),
        ];
  const tiles = [
    ['learn/en', 'Tiếng Anh', 'TOEIC · Aptis'],
    ['learn/zh', 'Tiếng Trung', 'HSK 1–9'],
    ['learn/ja', 'Tiếng Nhật', 'JLPT N5–N1'],
    ['chess', 'Cờ vua', 'Luyện thế · Đấu máy'],
  ];
  return `<div class="mew-hub">
 <div class="study-stage"><section class="journey-hero">${mascot()}${copy}</section>${dayBoard()}</div>
 ${dailyLink(focus, p.minutes)}
 ${paused}${strip}
 <div class="hub-section"><h2>Chọn môn học</h2></div>
 <nav class="key-direct" aria-label="Chọn kỳ thi tiếng Anh">
 <a href="#plan/toeic">${icon('route')}<span><b>TOEIC</b><small>Lộ trình 0–990</small></span></a>
 <a href="#keys">${icon('cards')}<span><b>Aptis Key</b><small>Ôn 4 kỹ năng</small></span></a>
 </nav>
 <div class="subject-grid">${tiles
   .map(
     (
       [url, title, label],
       i,
     ) => `<a class="subject-tile landscape-${i}" href="#${url}" aria-label="${title} · ${label}">
 <div class="tile-art">${i === 3 ? chessScape() : print(i)}</div>
 <div class="tile-label"><h3>${title}${icon('arrow')}</h3><p>${label}</p></div></a>`,
   )
   .join('')}</div>
 ${focus === 'chess' || focus === 'aptis' ? '' : storyRibbon(focus, practiceLevel)}
 ${focus === 'aptis' ? keyStart() : courseTools(focus, activity)}
 ${communityLink()}
 <div class="hub-bottom">${weeklyCard()}<section class="panel latest">
 <div class="widget-head"><h2>${icon('clock')}Gần đây</h2>${d.recent.length ? '<a href="#activity" class="textlink">Xem tất cả</a>' : ''}</div>
 ${
   d.recent.length
     ? historyList(2)
     : `<div class="nothing"><p>${hero ? 'Bài học gần nhất của bạn đã sẵn sàng.' : 'Bắt đầu một bài để lưu lại vị trí đang học.'}</p>
 ${p.track === 'aptis' ? '<a class="textlink" href="#keys">Ôn Aptis Key</a>' : readDoc('plan') ? `<a href="#plan/${p.track}" class="textlink">${esc(level)} · Xem lộ trình</a>` : '<a href="#quick" class="textlink">Xem các bài học nhanh</a>'}</div>`
 }
 </section></div>
 </div>`;
}
export function languageHome(pathway, weeklyCard) {
  const p = profile(),
    t = p.track,
    lang = languageOf(t),
    info = languageInfo[lang];
  if (t === 'hsk') return hskHome(p.levels.hsk);
  const shortcuts =
    t === 'toeic'
      ? [
          ['vocab', 'cards', 'Từ vựng', '600 từ theo chủ đề'],
          ['skills', 'book', 'Bốn kỹ năng', '48 bài tình huống'],
          ['exams', 'flag', 'Luyện đề', 'Đề ngắn và đề 200 câu'],
        ]
      : [
          [
            'skills',
            'book',
            'Luyện kỹ năng',
            t === 'jlpt' ? 'Kana, Kanji, ngữ pháp, đọc và nghe' : 'Nghe, đọc và ngữ pháp',
          ],
          ['vocab', 'cards', 'Từ vựng', 'Nghe từ và đặt câu'],
          t === 'aptis'
            ? ['keys', 'list', 'Key Aptis', 'Luyện chọn đáp án và tra cứu 408 key']
            : ['exams', 'flag', 'Kiểm tra', '7 câu mỗi bài'],
        ];
  return `<section class="postcard language-banner c${info.art} room-cover">${print(info.art)}<span lang="${lang}">${info.native}</span><h1>${info.title}</h1>
 <div><a class="room-start" href="#start/${lang}">${icon('play')} ${{ zh: 'Bắt đầu với Pinyin', ja: 'Bắt đầu với Hiragana', en: 'Bắt đầu với ABC' }[lang]}</a>${info.tracks.map((k) => `<a href="#${k === 'aptis' ? 'keys' : 'plan/' + k}">${k === 'aptis' ? 'Aptis Key' : courses[k].title}</a>`).join('')}</div></section>
 ${courseTools(t)}
 ${t === 'aptis' ? keyStart() : ''}
 ${continuation(pathway, weeklyCard, p)}
 ${levelOf(p) === courses[t].levels[0].id ? beginnerPath(lang) : `<details class="foundation-review"><summary>Ôn lại ${lang === 'ja' ? 'Kana' : 'bảng chữ cái'}, âm và câu cơ bản</summary>${beginnerPath(lang)}</details>`}
 ${storyRibbon(t, levelOf(p))}
 <div class="room-title"><h2>Lộ trình luyện thi</h2><a href="#home" class="textlink">Đổi ngôn ngữ</a></div>
 <section class="path-options">${info.tracks.map((k) => `<a href="#${k === 'aptis' ? 'keys' : 'plan/' + k}" class="panel"><b>${k === 'aptis' ? 'Aptis Key' : courses[k].title}</b><span>${{ toeic: '0 đến 990 · 5 khoảng điểm', aptis: 'Reading · Listening · Speaking · Writing', hsk: 'HSK 1 đến 6 và nhóm 7–9', jlpt: 'N5 đến N1' }[k]}</span><small>${k === 'aptis' ? 'Mở kho key' : currentTitle(p, k).split(' · ').pop() + ' · Mở lộ trình'}</small></a>`).join('')}
 <a class="panel tutor-link" href="#coach"><b>${icon('target')} Luyện theo mục tiêu</b><span>${lang === 'en' ? 'Nói, viết và từ vựng theo cấp A1–C1' : 'Nói, viết và đặt câu theo cấp đang học'}</span><small>Chọn kỹ năng và nhận gợi ý</small></a></section>
 <section class="quick"><h2>Luyện nhanh</h2><div>${shortcuts.map(([url, g, title, desc]) => `<a href="#${url}"><i>${icon(g)}</i><span><b>${title}</b><small>${desc}</small></span></a>`).join('')}</div></section>
 <div class="actions section"><a class="btn" href="#sentences/${levelOf(p)}">${icon('headphone')} Nghe và ghép câu</a>${Object.entries(
   packs,
 )
   .filter(
     ([, v]) =>
       v.track !== 'aptis' && info.tracks.includes(v.track) && v.level === levelOf(p, v.track),
   )
   .map(
     ([key, v]) => `<a class="btn" href="#sprint/${key}">${icon('zap')}${v.label} · ${v.title}</a>`,
   )
   .join('')}</div>`;
}
