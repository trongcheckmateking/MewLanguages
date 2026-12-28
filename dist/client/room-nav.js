import { courses, levelOf } from './course.mjs';
import { languageInfo, languageOf } from './targets.mjs';
import { packs } from './packs.mjs';
import { esc, icon, fold } from './ui.js';

const campus = [
  'home',
  'community',
  'admin',
  'quick',
  'pet',
  'today',
  'dictionary',
  'offline',
  'saved',
  'activity',
  'account',
  'login',
  'settings',
  'transfer',
  'overview',
  'report',
];
const scoped = ['curriculum', 'workshop', 'goals', 'checkup', 'talk', 'arena', 'mentor', 'stories'];
export function subjectOf(page, tab, p) {
  if (['keys', 'studio', 'compare'].includes(page)) return 'aptis';
  if (campus.includes(page) || (page === 'goals' && !tab)) return null;
  if (['chess', 'board', 'endgame'].includes(page)) return 'chess';
  if (scoped.includes(page) && (tab === 'chess' || Object.hasOwn(courses, tab))) return tab;
  if (page === 'sprint' && Object.hasOwn(packs, tab)) return packs[tab].track;
  return p.track;
}
export function pocketItems(page, tab, p, recent) {
  if (page === 'today') {
    const target = 'today/' + (tab === 'chess' || Object.hasOwn(courses, tab) ? tab : p.track);
    return [
      ['home', 'home', 'Trang chủ'],
      [target, 'clock', 'Hôm nay'],
      [target + '/book', 'book', 'Sổ ôn'],
      [target + '/stats', 'chart', 'Phân tích'],
    ];
  }
  const course = subjectOf(page, tab, p),
    t = course || recent || p.track;
  if (course === 'aptis')
    return [
      ['home', 'home', 'Trang chủ'],
      ['keys', 'book', 'Aptis Key'],
      ['keys/round', 'repeat', 'Ôn key'],
      ['account', 'user', 'Hồ sơ'],
    ];
  if (course === 'chess')
    return [
      ['home', 'home', 'Trang chủ'],
      ['chess', 'book', 'Bài học'],
      ['board', 'chess', 'Bàn cờ'],
      ['account', 'user', 'Hồ sơ'],
    ];
  const secondary = !course
    ? ['quick', 'zap', 'Học nhanh']
    : ['curriculum/' + course, 'book', 'Bài học'];
  return [
    ['home', 'home', 'Trang chủ'],
    secondary,
    ['mentor/' + t, 'chat', 'Gia sư'],
    ['account', 'user', 'Hồ sơ'],
  ];
}
function selected(page, tab, p, part) {
  if (page === 'workshop') return 'curriculum/' + subjectOf(page, tab, p);
  if (page === 'studio') return 'keys/writing';
  if (page === 'keys' && tab === 'topics' && part)
    return part.startsWith('w') ? 'keys/writing' : 'keys/speaking';
  if (page === 'keys' && tab) return 'keys/' + (tab === 'speak' ? 'speaking' : tab);
  if (page === 'chess' && tab) return 'chess/' + tab;
  if (page === 'board' && tab) return 'board/italian';
  if (page === 'hsk') {
    const sub = {
      home: 'home',
      study: 'vocab',
      quiz: 'vocab',
      ear: 'vocab',
      pinyin: 'vocab',
      listen: 'listen',
      sentence: 'listen',
      pattern: 'grammar',
      saved: 'review',
    };
    return tab === 'home' ? 'learn/zh' : 'hsk/' + (Object.hasOwn(sub, tab) ? sub[tab] : tab);
  }
  if (page === 'vocab' && p.track === 'hsk') return 'hsk/vocab';
  if (['learn', 'start'].includes(page)) return page + '/' + languageOf(p.track);
  if (page === 'sentences' || page === 'sprint') return page + '/' + tab;
  if (page === 'exams' && tab === 'toeic') return 'exams';
  if (page === 'plan' && ['aptis', 'toeic'].includes(tab)) return 'plan/' + tab;
  if (scoped.includes(page) || page === 'endgame') {
    const course = subjectOf(page, tab, p);
    return course ? page + '/' + course : page;
  }
  return (
    {
      word: 'vocab',
      review: 'vocab',
      lesson: 'skills',
      skill: 'skills',
      drill: 'skills',
      unit: 'skills',
      quiz: 'exams',
      courses: 'plan',
    }[page] || page
  );
}
const nameFor = { en: 'ABC và ghép âm', zh: 'Pinyin và ghép chữ', ja: 'Kana và ghép chữ' };
const basics = [['home', 'home', 'Trang chủ']];
const personal = [
  ['today', 'clock', 'Buổi học hôm nay'],
  ['dictionary', 'book', 'Tra từ'],
  ['goals', 'target', 'Mục tiêu'],
  ['quick', 'zap', 'Học nhanh'],
  ['mentor', 'chat', 'Gia sư Mew'],
  ['saved', 'bookmark', 'Bài đã lưu'],
  ['activity', 'history', 'Lịch sử học'],
  ['pet', 'fire', 'Mew và XP'],
  ['community', 'people', 'Cộng đồng'],
  ['offline', 'download', 'Học ngoại tuyến'],
];
const other = {
  admin: 'Quản trị',
  settings: 'Cài đặt',
  account: 'Hồ sơ',
  transfer: 'Chuyển tiến độ',
  login: 'Đăng nhập',
  report: 'Góp ý',
  overview: 'Tổng quan tài khoản',
};
const navIcon = (g) =>
  g === 'people'
    ? '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 6 0 0 1 14 0M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6"/></svg>'
    : icon(g);
const homeOf = (t) => (t === 'chess' ? 'chess' : 'learn/' + languageOf(t));
function sections(t, p) {
  const chess = t === 'chess',
    lang = languageOf(t),
    chinese = t === 'hsk',
    aptis = t === 'aptis';
  const fast = Object.entries(packs)
    .filter(([, v]) => v.track === t)
    .map(([id, v]) => [
      'sprint/' + id,
      'zap',
      (chess ? '' : v.label.split(' · ').at(-1) + ' · ') + v.title,
    ]);
  if (chess)
    return [
      [
        'Bài học',
        'book',
        [
          ['goals/chess', 'target', 'Mục tiêu'],
          ['today/chess', 'clock', 'Buổi học hôm nay'],
          ['chess/book', 'book', 'Sách cờ vua'],
          ['chess/squares', 'book', 'Làm quen bàn cờ'],
          ['chess/rook', 'chess', 'Cách đi và bắt quân'],
          ['chess/escape', 'flag', 'Luật trong ván đấu'],
          ['chess/italian', 'book', 'Khai cuộc'],
          ['chess/fork', 'target', 'Trung cuộc'],
          ['chess/opposition', 'chess', 'Tàn cuộc'],
          ['chess/underpromotion', 'target', 'Tính sâu và phân tích'],
          ['board/italian', 'book', 'Học khai cuộc'],
          ['endgame/chess', 'chess', 'Luyện tàn cuộc'],
          ...fast,
        ],
      ],
      [
        'Thi đấu',
        'flag',
        [
          ['arena/chess', 'user', 'Đấu trực tuyến'],
          ['checkup/chess', 'target', 'Kiểm tra đầu vào'],
        ],
      ],
    ];
  fast.unshift(['stories/' + t, 'spark', 'Giải cứu Mew']);
  const content = [
    ['start/' + lang, 'grid', nameFor[lang]],
    ['plan', 'route', 'Lộ trình'],
    ['goals/' + t, 'target', 'Mục tiêu'],
    chinese ? ['hsk/vocab', 'cards', 'Từ vựng HSK'] : ['vocab', 'cards', 'Từ vựng'],
  ];
  if (chinese) content.push(['hsk/roots', 'grid', 'Bộ thủ'], ['hsk/grammar', 'book', 'Ngữ pháp']);
  const skills = [
    ['skills', 'book', 'Luyện kỹ năng'],
    ['sentences/' + levelOf(p, t), 'headphone', 'Nghe và ghép câu'],
    ['talk/' + t, 'mic', 'Đối thoại và phát âm'],
    ['coach', 'target', 'Luyện theo mục tiêu'],
  ];
  if (chinese)
    skills.push(['hsk/write', 'edit', 'Viết chữ Hán'], ['hsk/listen', 'headphone', 'Nghe chép']);
  if (t === 'toeic') skills.push(['dictation', 'headphone', 'Chép chính tả']);
  if (aptis) skills.push(['studio', 'mic', 'Nói và viết Aptis']);
  const review = [
    ['checkup/' + t, 'target', t === 'toeic' ? 'Đọc và ngữ pháp · 10 câu' : 'Kiểm tra đầu vào'],
    ['exams', 'flag', 'Luyện đề'],
    ['arena/' + t, 'user', 'Phòng hai người'],
  ];
  if (chinese)
    review.push(
      ['hsk/check', 'target', 'Kiểm tra nhanh'],
      ['hsk/review', 'repeat', 'Ôn tập và từ đã lưu'],
    );
  if (aptis) content.unshift(['keys', 'list', 'Key Aptis'], ['keys/round', 'repeat', 'Ôn 8 key']);
  if (!chess) review.push(['today/' + t, 'clock', 'Buổi học hôm nay']);
  if (t === 'toeic') review.push(['exams/mistakes', 'repeat', 'Sổ câu sai TOEIC']);
  return [
    ['Kiến thức', 'grid', content],
    ['Kỹ năng', 'headphone', skills],
    ['Thi và ôn tập', 'flag', review],
    ['Học nhanh', 'zap', fast],
  ];
}
export function buildNavigation(page, tab, p, focus = p.track, part) {
  const t = subjectOf(page, tab, p),
    chess = t === 'chess';
  const active =
    page === 'exams' && tab === 'mistakes' ? 'exams/mistakes' : selected(page, tab, p, part);
  const entries = [];
  const nav = ([key, g, name]) =>
    `<a href="#${key}" data-glyph="${g}" aria-label="${esc(name)}" title="${esc(name)}" ${active === key ? 'class="on" aria-current="page"' : ''}>${navIcon(g)}<span>${esc(name)}</span></a>`;
  const row = (v, group = '') => {
    entries.push([...v, group]);
    return nav(v);
  };
  const section = ([name, g, items], i) =>
    items.length
      ? `<details class="room-nav-group" data-menu-group="${t}-${i}" ${items.some((v) => v[0] === active) ? 'open' : ''}><summary aria-label="${name}" title="${name}">${icon(g)}<span>${name}</span><i aria-hidden="true"></i></summary><div>${items.map((v) => row(v, name)).join('')}</div></details>`
      : '';
  const primary = basics.slice();
  if (t === 'aptis') {
    const title = 'Aptis Key';
    const side =
      [
        ...primary,
        ['plan/toeic', 'route', 'TOEIC'],
        ['keys', 'list', title],
        ['keys/reading', 'book', 'Reading'],
        ['keys/listening', 'headphone', 'Listening'],
        ['keys/speaking', 'mic', 'Speaking'],
        ['keys/writing', 'edit', 'Writing'],
        ['keys/topics', 'list', 'Chỉ mục Nói và Viết'],
      ]
        .map((v) => row(v))
        .join('') +
      '<div class="room-nav-label">Ôn key</div>' +
      [
        ['keys/round', 'repeat', 'Ôn 8 key'],
        ['keys/bank', 'search', 'Tra cứu'],
        ['compare', 'list', 'Sổ đối chiếu'],
        ['today/aptis', 'clock', 'Buổi học hôm nay'],
        ['keys/saved', 'bookmark', 'Đã lưu'],
        ['keys/wrong', 'history', 'Cần ôn'],
        ['keys/tips', 'target', 'Mẹo nhớ'],
      ]
        .map((v) => row(v))
        .join('');
    return {
      side,
      top: `<a class="where" href="#keys">${icon('book')}<span>${title}</span></a>`,
      nav,
      entries,
      subject: t,
    };
  }
  let title;
  if (!t) {
    primary.push(['plan/toeic', 'route', 'TOEIC'], ['keys', 'cards', 'Aptis Key']);
    primary.push(...personal.map((v) => (v[0] === 'mentor' ? ['mentor/' + focus, v[1], v[2]] : v)));
    title = primary.find(([k]) => k === page)?.[2] || other[page] || 'MEW';
  } else {
    title = chess ? 'Cờ vua' : languageInfo[languageOf(t)].title;
    primary.push(
      [homeOf(t), chess ? 'chess' : 'globe', title],
      ...(chess ? [] : [['curriculum/' + t, 'book', 'Chương trình học']]),
      ['mentor/' + t, 'chat', 'Gia sư Mew'],
    );
    primary.push(chess ? ['board', 'chess', 'Bàn cờ tập luyện'] : ['progress', 'chart', 'Tiến độ']);
  }
  let side = primary.map((v) => row(v)).join('');
  if (t) {
    side += '<div class="room-nav-label">Học và luyện</div>' + sections(t, p).map(section).join('');
    if (languageOf(t) === 'en' && !chess) {
      side +=
        '<div class="room-nav-label">Chứng chỉ</div>' +
        ['toeic', 'aptis']
          .map((k) =>
            row(
              [
                k === 'aptis' ? 'keys' : 'plan/' + k,
                'route',
                k === 'aptis' ? 'Aptis Key' : courses[k].title,
              ],
              'Chứng chỉ',
            ),
          )
          .join('');
    }
  }
  const detail =
    t && !chess
      ? (t === 'hsk' ? '' : courses[t].title + ' · ') +
        courses[t].levels.find((x) => x.id === levelOf(p, t))?.name
      : '';
  const top = t
    ? `<a class="where" href="#${homeOf(t)}">${icon(chess ? 'chess' : 'globe')}<span>${esc(title)}</span>${detail ? '<small>' + esc(detail) + '</small>' : ''}</a>`
    : `<span class="hub-where">${esc(title)}</span>`;
  return { side, top, nav, entries, subject: t };
}
export function findLinks(entries, query) {
  const tokens = fold(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter(([key, , name, group]) => {
    const haystack = fold([key, name, group].join(' '));
    return tokens.every((token) => haystack.includes(token));
  });
}
export function bindFinder() {
  const rail = document.getElementById('nav');
  rail.addEventListener('click', (e) => {
    const summary = e.target.closest('.room-nav-group summary');
    if (!summary) return;
    requestAnimationFrame(() => {
      const group = summary.closest('details');
      if (!group?.open || !group.isConnected) return;
      const bounds = rail.getBoundingClientRect(),
        rect = group.getBoundingClientRect();
      const delta = Math.min(rect.top - bounds.top, rect.bottom - bounds.bottom + 6);
      if (delta > 0)
        rail.scrollBy({
          top: delta,
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    });
  });
  const modal = document.getElementById('room-finder');
  if (!modal) return;
  const input = modal.querySelector('input'),
    results = modal.querySelector('[data-matches]');
  let items = [];
  function refresh() {
    const list = findLinks(items, input.value);
    results.innerHTML =
      list
        .map(
          ([id, g, name, group]) =>
            `<a href="#${id}">${navIcon(g)}<span>${esc(name)}</span><small>${esc(group)}</small></a>`,
        )
        .join('') || '<p>Không thấy mục phù hợp. Thử một từ ngắn hơn.</p>';
    modal.querySelector('[role=status]').textContent = list.length + ' mục';
  }
  function open() {
    const trigger = document.querySelector('[data-find-room]');
    if (!trigger || modal.open) return;
    items = [...document.querySelectorAll('#nav a,#base a')].map((a) => [
      a.hash.slice(1),
      a.dataset.glyph || 'book',
      a.title,
      a.closest('details')?.querySelector('summary span').textContent || '',
    ]);
    input.value = '';
    refresh();
    modal.showModal();
    input.focus();
  }
  input.oninput = refresh;
  modal.onclick = (e) => {
    if (e.target === modal || e.target.closest('a,[data-dismiss]')) modal.close();
  };
  modal.onkeydown = (e) => {
    if (e.key === 'Enter' && e.target === input) {
      e.preventDefault();
      results.querySelector('a')?.click();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || e.target.closest('[data-dismiss]')) return;
    const controls = [input, ...results.querySelectorAll('a')];
    e.preventDefault();
    controls[
      (controls.indexOf(e.target) + (e.key === 'ArrowUp' ? -1 : 1) + controls.length) %
        controls.length
    ].focus();
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-find-room]')) open();
  });
  document.addEventListener('keydown', (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === 'k' &&
      document.querySelector('[data-find-room]')
    ) {
      e.preventDefault();
      open();
    }
  });
  window.addEventListener('hashchange', () => {
    if (modal.open) modal.close();
  });
}
