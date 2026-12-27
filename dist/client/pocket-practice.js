import { partFive } from './features/daily/part-five.mjs';
import { names, alternatives, cue, directions } from './aptis-cues.mjs';
import { keyData } from './key-data.mjs';
import { chapters } from './phrases.mjs';
const select = document.querySelector('select'),
  article = document.querySelector('article');
for (const [level, name] of Object.entries({
  t0: '0–200',
  t200: '200–400',
  t400: '400–600',
  t600: '600–800',
  t800: '800–990',
}))
  select.add(new Option('TOEIC Part 5 · ' + name, 'part/' + level));
for (const [g, title] of Object.entries(names))
  select.add(new Option('Aptis · ' + title, 'key/' + g));
for (const s of Object.values(chapters).filter((x) => x.track !== 'aptis'))
  select.add(
    new Option(s.track.toUpperCase() + ' · ' + s.level.toUpperCase() + ' · ' + s.title, s.level),
  );
let i = 0,
  score = 0;
function quiz(mode, id) {
  const items = mode === 'key' ? keyData[id] : partFive.filter((c) => c.level === id);
  const key = mode === 'key' ? cue(id, i) : null;
  const c = items[i];
  const question = key ? key.prompt : c.ask;
  const options = key ? alternatives(id, i) : [...c.choices];
  if (!key) {
    for (let j = options.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [options[j], options[k]] = [options[k], options[j]];
    }
  }
  const right = key ? key.answer : c.choices[c.right];
  article.innerHTML = `<small>Câu ${i + 1}/${items.length} · Đúng <span data-count>${score}</span></small><p data-note></p><h2></h2><div class="picks"></div><p role="status"></p><button data-advance hidden>${i + 1 < items.length ? 'Câu tiếp theo' : 'Xem kết quả'}</button>`;
  article.querySelector('h2').textContent = question;
  article.querySelector('[data-note]').textContent = key
    ? 'Thẻ tham khảo · ' + directions[id] + (id === 'speakers' ? ' Nữ nói trước.' : '')
    : 'Chọn từ hoặc cụm từ đúng.';
  const next = article.querySelector('[data-advance]');
  for (const value of options) {
    const b = document.createElement('button');
    b.textContent = value;
    b.onclick = () => {
      if (!next.hidden) return;
      const hit = value === right;
      if (hit) {
        score++;
        article.querySelector('[data-count]').textContent = String(score);
      }
      for (const item of article.querySelectorAll('.picks button')) {
        item.disabled = true;
        if (item.textContent === right) item.className = 'hit';
      }
      if (!hit) b.className = 'miss';
      article.querySelector('[role=status]').textContent =
        (hit ? 'Chính xác. ' : 'Đáp án là ' + right + '. ') +
        (key ? 'Key ' + key.code + ' · ' + key.tip : c.why);
      next.hidden = false;
      next.focus();
    };
    article.querySelector('.picks').append(b);
  }
  next.onclick = () => {
    if (++i < items.length) draw();
    else {
      article.innerHTML = `<h2>${score}/${items.length} câu đúng</h2><button>Làm lại</button>`;
      article.querySelector('button').onclick = () => {
        i = score = 0;
        draw();
      };
    }
  };
}
function draw() {
  if (select.value.includes('/')) return quiz(...select.value.split('/'));
  const { items, locale } = chapters[select.value],
    q = items[i];
  article.innerHTML = `<small>Thẻ ${i + 1}/4</small><h2>${q.vi}</h2><div hidden><h2>${q.text}</h2><p>${q.reading || ''}</p><p>${q.why}</p></div><button>Lật thẻ</button><button>Nghe mẫu</button><button>Thẻ sau</button><p role="status"></p>`;
  const [show, hear, next] = article.querySelectorAll('button');
  show.onclick = () => {
    article.querySelector('div').hidden = false;
    show.hidden = true;
  };
  hear.onclick = () => {
    const synth = window.speechSynthesis,
      voice = synth
        ?.getVoices()
        .find((v) => v.localService && v.lang.startsWith(locale.slice(0, 2)));
    if (!voice) {
      article.querySelector('[role]').textContent =
        'Thiết bị cần giọng đọc ngoại tuyến cho ngôn ngữ này.';
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(q.text);
    u.voice = voice;
    u.lang = locale;
    synth.speak(u);
  };
  next.onclick = () => {
    i = (i + 1) % items.length;
    draw();
  };
}
select.onchange = () => {
  score = 0;
  i = 0;
  draw();
};
draw();
