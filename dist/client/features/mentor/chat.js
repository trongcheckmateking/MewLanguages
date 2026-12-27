import { aiEnabled, learnerHeader, profile, signedIn, voiceDB } from '../account/account.js';
import { levelOf } from '../../course.mjs';
import { subjectOf } from '../../room-nav.js';
import { icon } from '../../ui.js';
import { tutorMediaBusy } from '../../media.js';
import { lessonContext } from './lesson-context.js';
import { aiMessage, localAnswer, reminderClock } from './chat-model.mjs';

const quietPages = new Set([
  'login',
  'account',
  'admin',
  'users',
  'transfer',
  'report',
  'mentor',
  'settings',
  'community',
  'checkup',
  'arena',
  'exams',
  'board',
  'offline',
  'overview',
  'compare',
]);
const studyPages = new Set([
  'keys',
  'studio',
  'start',
  'lesson',
  'word',
  'review',
  'sentences',
  'unit',
  'chess',
  'hsk',
  'drill',
  'stories',
  'sprint',
]);
const mascot = '<img src="/assets/mew.svg" width="32" height="32" alt="">';
const optionKey = 'mew.tutor.questions';
let instance, owner;

export const suspendChat = () => instance?.pause();

export function syncChat(route, words, lessons) {
  if (owner !== voiceDB()) {
    instance?.destroy();
    instance = undefined;
    owner = voiceDB();
  }
  if (quietPages.has(route[0]) || route.includes('test')) {
    instance?.pause();
    return;
  }
  instance ??= create();
  instance.sync(route, words, lessons);
}

function create() {
  const root = document.createElement('div');
  root.id = 'mew-assistant';
  root.innerHTML = `<aside id="mew-chat" aria-label="Trò chuyện với Gia sư Mew" hidden>
 <header>${mascot}<div><b>Gia sư Mew</b><small data-topic></small></div>
 <button type="button" data-clear title="Xóa trò chuyện" aria-label="Xóa trò chuyện">${icon('repeat')}</button>
 <button type="button" data-close title="Thu gọn" aria-label="Thu gọn Gia sư">×</button></header>
 <div class="mc-log" tabindex="0" role="log" aria-label="Tin nhắn" aria-live="polite" aria-relevant="additions"></div>
 <div class="mc-tools"><button data-help>Gợi ý</button><button data-example>Ví dụ</button><button data-quiz>Đố mình</button></div>
 <form><textarea rows="1" required maxlength="600" placeholder="Hỏi Mew về bài này…" aria-label="Hỏi Gia sư Mew"></textarea><button type="submit" aria-label="Gửi tin nhắn">${icon('arrow')}</button></form>
 <footer><label><input type="checkbox" data-remind>Câu hỏi nhẹ</label><label data-ai-label><input type="checkbox" data-ai>Hỏi AI</label><small data-mode></small></footer>
 </aside>
 <div class="mc-alert" aria-live="polite" hidden><button data-accept><small>Mew · Đố nhanh</small><span></span></button><button aria-label="Bỏ qua câu hỏi" data-dismiss>×</button></div>
 <button data-launch title="Gia sư Mew" aria-label="Gia sư Mew" aria-expanded="false" aria-controls="mew-chat">${mascot}</button>`;
  document.body.append(root);
  const get = (s) => root.querySelector(s),
    launch = get('[data-launch]'),
    panel = get('aside'),
    notice = get('.mc-alert'),
    log = get('.mc-log'),
    form = get('form'),
    input = get('textarea'),
    ai = get('[data-ai]'),
    remind = get('[data-remind]'),
    main = document.querySelector('#main');
  let current,
    track,
    level,
    route,
    words,
    lessons,
    key = '',
    turns = [],
    pending,
    timer,
    hideTimer,
    clock = reminderClock(),
    lastAction = Date.now();
  const events = new AbortController();
  try {
    remind.checked = localStorage.getItem(optionKey) !== 'off';
  } catch {
    remind.checked = true;
  }
  const hide = () => {
    clearTimeout(hideTimer);
    notice.hidden = true;
  };
  const scroll = () => {
    log.scrollTop = log.scrollHeight;
  };
  function add(text, kind = 'bot') {
    const line = document.createElement('div');
    line.className = 'mc-' + kind;
    line.textContent = text;
    log.append(line);
    while (log.childElementCount > 36) log.firstElementChild.remove();
    scroll();
    return line;
  }
  function cancel() {
    pending?.abort();
    pending = null;
    form.querySelector('button').disabled = false;
    get('.mc-wait')?.remove();
  }
  function mode() {
    if (!aiEnabled()) ai.checked = false;
    get('[data-ai-label]').hidden = !aiEnabled();
    get('[data-mode]').textContent = ai.checked
      ? 'Gửi câu hỏi, chủ đề bài và tối đa 2 lượt AI gần nhất tới OpenAI.'
      : aiEnabled()
        ? 'Gợi ý trên máy. Bật AI để hỏi tự do.'
        : signedIn()
          ? 'Gợi ý trên máy · AI chưa được bật.'
          : 'Gợi ý trên máy · Đăng nhập để dùng AI khi có hỗ trợ.';
  }
  function intro() {
    add('Mình đang cùng bạn học “' + current.title + '”. Bạn muốn xem ví dụ hay thử một câu đố?');
  }
  function refresh() {
    if (root.hidden || !route) return;
    const page = route[0];
    const blocked = !!main.querySelector(
      '[data-tutor-test="true"],[data-clock][aria-pressed="true"]',
    );
    if (blocked) {
      if (pending) cancel();
      if (!panel.hidden) close(false);
      hide();
      launch.hidden = true;
      return;
    }
    if (panel.hidden) launch.hidden = false;
    const next = lessonContext(route, track, words, lessons, main);
    const nextKey = JSON.stringify([track, level, route, next.title, next.detail]);
    if (key === nextKey) {
      current = next;
      return;
    }
    hide();
    cancel();
    turns = [];
    current = next;
    key = nextKey;
    get('[data-topic]').textContent = next.title;
    get('[data-topic]').title = next.title;
    if (log.childElementCount) {
      if (log.lastElementChild.classList.contains('mc-change')) log.lastElementChild.remove();
      add('Đang học · ' + next.title, 'change');
    }
    if (!studyPages.has(page)) clock.reset();
  }
  function askQuiz() {
    const { q, answers, right, why } = current.quiz;
    const line = add(q),
      options = document.createElement('div');
    options.className = 'mc-options';
    answers.forEach((a, i) => {
      const b = document.createElement('button');
      b.textContent = a;
      b.onclick = () => {
        if (i === right) {
          for (const el of options.children) el.disabled = true;
          b.classList.add('mc-correct');
          add('Đúng rồi! ' + why);
        } else {
          b.disabled = true;
          add('Chưa đúng rồi. ' + why + ' Thử chọn lại nhé.');
        }
      };
      options.append(b);
    });
    line.append(options);
    scroll();
  }
  function open(quiz = false) {
    refresh();
    if (launch.hidden) return;
    hide();
    mode();
    panel.hidden = false;
    launch.hidden = true;
    launch.setAttribute('aria-expanded', 'true');
    if (quiz) askQuiz();
    else if (!log.childElementCount) intro();
    scroll();
    (quiz ? log.lastElementChild.querySelector('button') : input).focus({ preventScroll: true });
  }
  function close(focus = true) {
    panel.hidden = true;
    launch.hidden = false;
    launch.setAttribute('aria-expanded', 'false');
    if (focus) launch.focus({ preventScroll: true });
  }
  function reset() {
    cancel();
    turns = [];
    log.replaceChildren();
    input.value = '';
    input.style.height = '';
    intro();
  }
  launch.onclick = () => open();
  get('[data-close]').onclick = () => close();
  get('[data-clear]').onclick = reset;
  get('[data-accept]').onclick = () => open(true);
  get('[data-dismiss]').onclick = () => {
    hide();
    launch.focus({ preventScroll: true });
  };
  get('[data-help]').onclick = () => {
    refresh();
    add('Gợi ý bài này', 'me');
    add(current.guide);
  };
  get('[data-example]').onclick = () => {
    refresh();
    add('Cho mình ví dụ', 'me');
    add(current.example);
  };
  get('[data-quiz]').onclick = () => {
    refresh();
    askQuiz();
  };
  ai.onchange = () => {
    if (!ai.checked) {
      cancel();
      turns = [];
    }
    mode();
  };
  remind.onchange = () => {
    hide();
    clock.reset();
    try {
      localStorage.setItem(optionKey, remind.checked ? 'on' : 'off');
    } catch {
      /* Tab only */
    }
  };
  input.oninput = () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 105) + 'px';
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  };
  root.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      hide();
      close();
    }
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    refresh();
    const value = input.value.trim();
    if (!value || pending || panel.hidden) return;
    add(value, 'me');
    input.value = '';
    input.style.height = '';
    const local = /(?:part|phần|câu)\s*\d+/i.test(value)
      ? null
      : localAnswer(value, current, words);
    if (!ai.checked || !aiEnabled()) {
      mode();
      if (local) return typeof local === 'string' ? add(local) : askQuiz();
      const job = new AbortController();
      pending = job;
      const waiting = add('Mew đang tra bài…', 'wait');
      const timeout = setTimeout(() => {
        if (job === pending) {
          cancel();
          add('Không tải được học liệu. Thử lại sau nhé.');
        }
      }, 12000);
      try {
        const { studySearch } = await import('./study-search.mjs');
        const result = await studySearch(value, track, level, words);
        if (job === pending)
          add(
            result ||
              'Mình chưa tìm thấy trong học liệu. Thử tra một từ, hỏi “mẹo Speaking Part 2 Aptis” hoặc chọn “Đố mình”.' +
                (aiEnabled() ? ' Bật Hỏi AI để đặt câu hỏi tự do.' : ''),
          );
      } catch {
        if (job === pending)
          add('Mình chưa mở được học liệu. Bạn vẫn có thể dùng các nút gợi ý trong bài.');
      } finally {
        clearTimeout(timeout);
        waiting.remove();
        if (job === pending) cancel();
      }
      return;
    }
    const controller = new AbortController();
    pending = controller;
    form.querySelector('button').disabled = true;
    const status = add('Mew đang trả lời…', 'wait');
    const timeout = setTimeout(() => controller.abort(), 42000);
    try {
      const response = await fetch('/api/mentor', {
        method: 'POST',
        headers: { ...learnerHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify(aiMessage(track, level, current, value, turns)),
        signal: controller.signal,
      });
      if (!response.ok) throw Error(String(response.status));
      const result = await response.json();
      if (!result.answer) throw Error('empty');
      if (controller !== pending || owner !== voiceDB()) return;
      turns = [...turns, { ask: value, reply: result.answer }].slice(-2);
      status.remove();
      add(result.answer, 'answer');
    } catch (error) {
      if (controller !== pending) return;
      status.remove();
      add(
        error.message === '429'
          ? 'AI đang bận hoặc đã hết lượt hôm nay.'
          : 'Mew chưa kết nối được với AI. Bạn có thể gửi lại sau.',
      );
      if (typeof local === 'string') add('Gợi ý trên máy\n' + local);
      else if (local) askQuiz();
      else if (!input.value) input.value = value;
    } finally {
      clearTimeout(timeout);
      if (controller === pending) cancel();
    }
  };
  function busy() {
    return (
      !panel.hidden ||
      !remind.checked ||
      launch.hidden ||
      document.hidden ||
      !document.hasFocus() ||
      Date.now() - lastAction > 120000 ||
      !studyPages.has(route[0]) ||
      tutorMediaBusy() ||
      document.activeElement?.matches('textarea,input,select,[contenteditable="true"]') ||
      !!document.querySelector(
        'body.drawer,dialog[open],.recording,.playing,[aria-modal="true"]:not([hidden])',
      ) ||
      Array.from(main.querySelectorAll('video,audio')).some((el) => !el.paused)
    );
  }
  function tick() {
    if (root.hidden) return;
    if (owner !== voiceDB()) {
      pause();
      return;
    }
    if (!document.hidden) refresh();
    const ready = !busy();
    if (!ready) hide();
    const quiz = current?.quiz;
    if (quiz && clock.tick(Date.now(), track + quiz.q, ready)) {
      get('[data-accept] span').textContent = quiz.q;
      notice.hidden = false;
      hideTimer = setTimeout(hide, 22000);
    }
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    hide();
    close(false);
    root.hidden = true;
    cancel();
    clock.reset();
  }
  for (const event of ['pointerdown', 'keydown', 'scroll', 'focusin', 'play', 'visibilitychange']) {
    document.addEventListener(
      event,
      () => {
        if (event !== 'play' && event !== 'visibilitychange') lastAction = Date.now();
        if (event === 'visibilitychange') clock.reset();
        if (
          !notice.hidden &&
          !notice.contains(document.activeElement) &&
          (event === 'play' || event === 'visibilitychange' || busy())
        )
          hide();
      },
      { capture: true, passive: true, signal: events.signal },
    );
  }
  return {
    sync(next, wordList, exercises) {
      route = next;
      words = wordList;
      lessons = exercises;
      const p = profile();
      const subject =
        route[0] === 'today' && ['toeic', 'aptis', 'hsk', 'jlpt', 'chess'].includes(route[1])
          ? route[1]
          : subjectOf(route[0], route[1], p) || p.track;
      if (track && track !== subject) {
        log.replaceChildren();
        input.value = '';
        input.style.height = '';
        ai.checked = false;
        clock.reset();
      }
      track = subject;
      level = track === 'chess' ? 'basic' : levelOf(p, track);
      root.hidden = false;
      mode();
      refresh();
      if (!panel.hidden && !log.childElementCount) intro();
      timer ??= setInterval(tick, 2000);
    },
    pause,
    destroy() {
      pause();
      events.abort();
      root.remove();
    },
  };
}
