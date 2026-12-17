import { chapters } from './phrases.mjs';
const select = document.querySelector('select'),
  article = document.querySelector('article');
for (const s of Object.values(chapters))
  select.add(
    new Option(s.track.toUpperCase() + ' · ' + s.level.toUpperCase() + ' · ' + s.title, s.level),
  );
let i = 0;
function draw() {
  const { items, locale } = chapters[select.value],
    q = items[i];
  article.innerHTML = `<small>Thẻ ${i + 1}/4</small><h2>${q.vi}</h2><div hidden><h2>${q.text}</h2><p>${q.reading || ''}</p><p>${q.why}</p></div><button>Lật thẻ</button><button>Nghe mẫu</button><button>Thẻ sau →</button><p role="status"></p>`;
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
  i = 0;
  draw();
};
draw();
