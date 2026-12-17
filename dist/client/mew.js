import { tracks, units } from './mew-content.mjs';
import { esc, icon, toast } from './ui.js';
import { recordBlock, stopVoice } from './media.js';
import { voiceDB } from './features/account/account.js';

const prefsKey = 'mew-preferences-v1';
const draftKey = () => 'mew-original-drafts-v1:' + voiceDB();
let voice = null;
const themeOptions = { system: 'Theo thiết bị', light: 'Sáng', dark: 'Tối' };
const colorOptions = {
  neutral: 'Trung tính',
  teal: 'Xanh ngọc',
  blue: 'Xanh dương',
  purple: 'Tím',
  pink: 'Hồng',
  orange: 'Cam',
};
const own = (object, key) => Object.hasOwn(object, key);
const recall = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? f;
  } catch {
    return f;
  }
};
const store = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const routeLink = (route, text, variant = 'btn') =>
  `<a class="${variant}" href="#${route}">${esc(text)}</a>`;
const head = (label, title, sub) =>
  `<div class="mew-heading"><span class="mew-kicker">${esc(label)}</span><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>`;
export function setPalette() {
  const p = recall(prefsKey, {});
  document.documentElement.dataset.theme = own(themeOptions, p.theme) ? p.theme : 'dark';
  document.documentElement.dataset.accent = own(colorOptions, p.accent) ? p.accent : 'teal';
}
export function settingsPage() {
  const p = recall(prefsKey, {});
  const field = (title, name, opts, fallback) =>
    `<label>${title}<select data-mew-pref="${name}">${Object.entries(opts)
      .map(
        ([v, t]) =>
          `<option value="${v}" ${(p[name] || fallback) === v ? 'selected' : ''}>${t}</option>`,
      )
      .join('')}</select></label>`;
  return (
    head('Cá nhân hóa', 'Cài đặt', 'Thay đổi giao diện trên trình duyệt này.') +
    `<section class="panel mew-settings"><a class="btn" href="#offline">Học ngoại tuyến và nhắc giờ</a>${field('Giao diện', 'theme', themeOptions, 'dark')}${field('Màu nhấn', 'accent', colorOptions, 'teal')}<a class="btn" href="#account">Hồ sơ và dữ liệu</a><a class="btn" href="#overview">Tổng quan tài khoản</a><a class="btn" href="#transfer">Chuyển tiến độ</a><a class="btn" href="#plan">Chọn lộ trình</a></section>`
  );
}
export function courseHub(onHome = false) {
  const heading = onHome
    ? '<div class="section-head"><h2>Khóa học trên Mew</h2></div>'
    : head(
        'Không gian học',
        'Chọn mục tiêu của bạn',
        'Chọn TOEIC, Aptis, HSK hoặc JLPT để mở lộ trình đang học.',
      );
  return (
    heading +
    `<div class="mew-course-grid">${[['toeic', 'TOEIC', 'Tiếng Anh', '5 khoảng điểm · Bài luyện 4 kỹ năng', 'sky'], ...Object.entries(tracks).map(([k, t]) => [k, t.title, t.language, 'Lộ trình và bài luyện tự soạn', t.color])].map(([key, label, lang, sub, tint]) => `<a class="mew-course panel ${tint}" href="#courses/${key}"><span class="mew-kicker">${lang}</span><h2>${label}</h2><p>${sub}</p></a>`).join('')}</div>`
  );
}
function quiz(kind, q) {
  const listen = kind === 'listening';
  const title = { listening: 'Nghe', reading: 'Đọc', core: 'Ngữ pháp và từ vựng' }[kind];
  const passage = listen
    ? `<button class="btn" data-mew-voice>${icon('volume')} Nghe đề</button><details><summary>Xem lời thoại</summary><p>${esc(q.text)}</p></details>`
    : `<p class="mew-passage">${esc(q.text)}</p>`;
  return `<fieldset class="panel mew-quiz" data-mew-quiz="${kind}"><legend>${title}</legend>${passage}<p class="mew-question">${esc(q.q)}</p>${q.options.map((v, i) => `<label class="choice"><input type="radio" name="mew-${kind}" value="${i}"><span>${esc(v)}</span></label>`).join('')}<button class="btn" data-mew-check>Kiểm tra</button><p class="mew-feedback" role="status"></p></fieldset>`;
}
export function mewCourse(key, level) {
  if (!own(tracks, key) || !own(units, key + '/' + level)) return courseHub();
  const back = routeLink('plan/' + key, 'Quay lại lộ trình', 'btn mew-back');
  const l = tracks[key].levels.find((x) => x.id === level),
    u = units[key + '/' + level];
  const draft = recall(draftKey(), {})[key + '/' + level] || '';
  return (
    back +
    head(l.name, u.title, 'Bài luyện tự soạn. Không phải đề thi hay đáp án chính thức.') +
    (u.words
      ? `<section class="panel mew-word-list"><h2>Từ trong bài</h2>${u.words.map(([w, phon, mean], i) => `<div><b>${esc(w)}</b><span>${esc(phon)} · ${esc(mean)}</span><button class="btn" data-mew-voice="${i}">Nghe từ</button></div>`).join('')}</section>`
      : '') +
    `<div class="mew-exercises">${quiz('listening', u.listening)}${quiz('reading', u.reading)}${u.core ? quiz('core', u.core) : ''}
 ${u.speaking ? `<section class="panel"><h2>Nói</h2><p class="helper">${esc(u.speaking)}</p>${recordBlock('mew-aptis-' + level)}</section>` : ''}
 <section class="panel"><h2>Viết câu trả lời</h2><label class="helper" for="mew-draft">${esc(u.writing)}</label><textarea id="mew-draft" maxlength="3500" rows="4">${esc(draft)}</textarea><button class="btn" data-mew-draft>Lưu bản nháp</button><p class="helper">Bản nháp của bài bổ sung được lưu trên trình duyệt này.</p></section></div>`
  );
}
export function bindMew() {
  setPalette();
  document.addEventListener('change', (e) => {
    const key = e.target.dataset.mewPref;
    if (key !== 'theme' && key !== 'accent') return;
    const opts = key === 'theme' ? themeOptions : colorOptions;
    if (!own(opts, e.target.value)) return;
    if (store(prefsKey, { ...recall(prefsKey, {}), [key]: e.target.value })) setPalette();
    else toast('Không lưu được cài đặt.');
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mew-check],[data-mew-voice],[data-mew-draft]');
    if (!b) return;
    const [route, track, level] = location.hash.slice(1).split('/');
    const key = track + '/' + level,
      u = units[key];
    if (route !== 'courses' || !u) return;
    if (b.hasAttribute('data-mew-check')) {
      const q = b.closest('[data-mew-quiz]'),
        value = q.querySelector(':checked')?.value,
        output = q.querySelector('.mew-feedback');
      const data = u[q.dataset.mewQuiz];
      output.textContent =
        value === undefined
          ? 'Chọn một đáp án trước.'
          : (Number(value) === data.answer ? 'Đúng. ' : 'Chưa đúng. ') + data.why;
    } else if (b.hasAttribute('data-mew-draft')) {
      const field = document.querySelector('#mew-draft');
      toast(
        store(draftKey(), { ...recall(draftKey(), {}), [key]: field.value })
          ? 'Đã lưu bản nháp.'
          : 'Không lưu được bản nháp.',
      );
    } else {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        toast('Thiết bị chưa có giọng đọc. Cậu có thể xem lời thoại.');
        return;
      }
      const same = voice === b;
      stopVoice();
      voice = null;
      if (same) return;
      const text =
        b.dataset.mewVoice === '' ? u.listening.text : u.words?.[Number(b.dataset.mewVoice)]?.[0];
      if (!text) return;
      const line = new SpeechSynthesisUtterance(text);
      line.lang = u.lang;
      line.rate = 0.88;
      line.onend = () => {
        if (voice === b) voice = null;
      };
      line.onerror = () => {
        if (voice === b) {
          voice = null;
          toast('Chưa phát được. Hãy kiểm tra giọng đọc trên thiết bị.');
        }
      };
      voice = b;
      speechSynthesis.speak(line);
    }
  });
  window.addEventListener('hashchange', () => {
    voice = null;
  });
}
