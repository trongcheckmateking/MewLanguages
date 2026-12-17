import { esc, icon } from './ui.js';
import { readDoc, saveDoc } from './features/account/account.js';
import { recordBlock, speak, stopVoice } from './media.js';
import { languageInfo } from './targets.mjs';
import { charts } from './intro-sounds.mjs';
import { lessons, topics } from './intro-words.mjs';

const locale = { zh: 'zh-CN', ja: 'ja-JP', en: 'en-GB' };
const stages = ['sound', 'mix', 'word', 'sentence'];
const stagesFor = (lang) => [
  {
    zh: 'Pinyin',
    ja: 'Bảng Kana',
    en: 'ABC & IPA',
  }[lang],
  lang === 'zh' ? 'Ghép âm và chữ' : lang === 'ja' ? 'Ghép chữ' : 'Ghép âm',
  'Từ vựng',
  'Ghép câu',
];
const art = {
  zh: ['拼', 'm + a + 1', '妈', '我爱妈妈。'],
  ja: ['あ', 'ね + こ', 'ねこ', 'ねこが好き。'],
  en: ['Aa', 'c + a + t', 'cat', 'I have a cat.'],
};
const refs = {
  zh: [
    ['Yangdexin · Luyện phát âm', 'https://www.youtube.com/watch?v=RDb12NKX0wk'],
    ['SenMandarin · Nghe Pinyin', 'https://www.senmandarin.com/pinyin/'],
  ],
  ja: [
    ['Irodori · Bài nhập môn', 'https://www.irodori.jpf.go.jp/en/starter/pdf.html'],
    ['Tofugu · Hiragana', 'https://www.tofugu.com/japanese/learn-hiragana/'],
  ],
  en: [
    [
      'British Council · Nghe A1',
      'https://learnenglish.britishcouncil.org/free-resources/listening/a1',
    ],
    [
      'Bảng phiên âm Anh–Anh',
      'https://www.teachingenglish.org.uk/sites/teacheng/files/PhonemicCharts.pdf',
    ],
  ],
};
const store = () => readDoc('basics') || {};
const save = (k, v) => saveDoc('basics', { ...store(), [k]: v });
const mark = (lang, stage, i) => lang + '-' + stage + '-' + i;
const done = (lang, stage, i) => store()[mark(lang, stage, i)] === true;
const chartDone = (lang, g, i) => done(lang, 'sound', g + '-' + i);
const count = (lang, stage) => lessons[lang].filter((_, i) => done(lang, stage, i)).length;
const chartCount = (lang) =>
  charts[lang].reduce((n, g, s) => n + g.tiles.filter((_, i) => chartDone(lang, s, i)).length, 0);
const size = (lang) => charts[lang].reduce((n, g) => n + g.tiles.length, 0);
const nextWord = (lang, stage) =>
  Math.max(
    0,
    lessons[lang].findIndex((_, i) => !done(lang, stage, i)),
  );
const url = (lang, stage = 'sound', i = 0) => '#start/' + lang + '/' + stage + '/' + i;
const volume = (lang, text, label = 'Nghe mẫu', slow = false) =>
  `<button class="btn" type="button" data-voice="${locale[lang]}" data-slow="${slow}" data-text="${esc(text)}">${icon('volume')} ${label}</button>`;
const go = (href, title) => `<a class="btn primary" href="${href}">${title}</a>`;
const int = (s, length) => (/^(0|[1-9]\d?)$/.test(s) && Number(s) < length ? Number(s) : 0);
export function beginnerPath(lang) {
  const descriptions = {
    en: ['26 chữ cái và 44 âm', 'Từ chữ đến âm', 'Nghe và chọn nghĩa', 'Nói câu đầu tiên'],
    zh: ['Thanh mẫu, vần và thanh', 'Pinyin và chữ Hán', 'Nghe và chọn nghĩa', 'Nói câu đầu tiên'],
    ja: [
      'Hiragana và Katakana',
      'Âm ghép, nhịp và Kanji',
      'Nghe và chọn nghĩa',
      'Nói câu đầu tiên',
    ],
  }[lang];
  const n = lessons[lang].length,
    totals = [size(lang), n, n, n],
    scores = stages.map((k, i) => (i === 0 ? chartCount(lang) : count(lang, k)));
  return `<section class="found-path lang-${lang}"><div class="room-title"><h2>Học từ đầu</h2><a href="${url(lang, 'word', nextWord(lang, 'word'))}" class="textlink">${scores[2]}/${n} bài từ vựng</a></div>
 <div class="found-grid">${stages
   .map(
     (
       stage,
       i,
     ) => `<a href="${url(lang, stage, i === 0 ? 0 : nextWord(lang, stage))}" class="found-stop">
 <span class="found-number">${scores[i] === totals[i] ? icon('check') : '0' + (i + 1)}</span><span class="found-glyph" lang="${lang}">${art[lang][i]}</span>
 <b>${stagesFor(lang)[i]}</b><span class="found-desc">${descriptions[i]}</span>
 <progress value="${scores[i]}" max="${totals[i]}" aria-label="${stagesFor(lang)[i]}"></progress></a>`,
   )
   .join('')}</div></section>`;
}

function nav(lang, stage, i) {
  const names = stagesFor(lang);
  const compact = {
    zh: ['Pinyin', 'Ghép âm'],
    ja: ['Kana', 'Ghép chữ'],
    en: ['ABC & IPA', 'Ghép âm'],
  }[lang];
  return `<div class="found-top"><a href="#learn/${lang}">${icon('globe')} ${languageInfo[lang].title}</a><a href="#plan">Lộ trình thi</a></div>
 <nav class="found-nav" aria-label="Bốn bước nhập môn">${stages.map((key, j) => `<a href="${url(lang, key, key === 'sound' ? 0 : i)}" ${key === stage ? 'aria-current="step"' : ''}><i>${j + 1}</i><span>${compact[j] || names[j]}</span></a>`).join('')}</nav>`;
}
const curves = ['M6 11H87', 'M6 42Q45 36 87 8', 'M6 35Q36 80 87 13', 'M6 9L87 53', 'M23 30L54 36'];
function toneCurve(i) {
  return `<svg class="found-curve" viewBox="0 0 94 64" aria-hidden="true"><path d="M2 10H92 M2 32H92 M2 54H92" stroke="currentColor" stroke-dasharray="3 4" opacity=".3"/><path d="${curves[i]}" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
}
const detail = (lang, g, i) => {
  const tile = charts[lang][g].tiles[i],
    saved = chartDone(lang, g, i);
  const { reading, symbol, voice, sample, meaning, parallel, hint } = tile;
  const showSymbol = voice && voice !== sample;
  return `<div class="found-face"><div lang="${lang}" class="found-big ${symbol.length > 5 ? 'long' : ''}">${esc(symbol)}</div>
 <strong>${esc(reading)}${parallel ? ' · ' + esc(parallel) : ''}</strong>
 ${lang === 'zh' && g === 2 ? toneCurve(i) : ''}
 </div>
 <div class="found-example"><b lang="${lang}">${esc(sample)}</b><span>${esc(meaning)}</span></div>
 <div class="found-actions">${showSymbol ? volume(lang, voice, lang === 'en' ? 'Tên chữ' : 'Nghe âm') : ''}${volume(lang, sample, showSymbol ? 'Nghe ví dụ' : 'Nghe mẫu')}${!showSymbol ? volume(lang, sample, 'Nghe chậm', true) : ''}</div>
 <p class="found-tip">${esc(hint)}</p>
 <div class="found-actions"><button type="button" class="btn ${saved ? '' : 'primary'}" data-know aria-pressed="${saved}">${icon('check')} ${saved ? 'Đã nhớ' : 'Đánh dấu đã nhớ'}</button>
 <button type="button" class="btn" data-letter-next>Tiếp theo</button></div>`;
};
function chart(lang, g) {
  const { title, tip, tiles } = charts[lang][g];
  const layout =
    lang === 'ja' && g <= 2
      ? 'kana'
      : lang === 'ja' && g === 3
        ? 'blends'
        : lang === 'zh' && g === 2
          ? 'tones'
          : '';
  const index = Math.max(
    0,
    tiles.findIndex((_, i) => !chartDone(lang, g, i)),
  );
  return `<section class="found-chart" data-section="${g}" data-active="${index}">
 <div class="found-heading"><h1>${{ zh: 'Làm quen với Pinyin', ja: 'Làm quen với Kana', en: 'Chữ cái và phát âm' }[lang]}</h1>
 <span id="found-n">${chartCount(lang)}/${size(lang)} đã nhớ</span></div>
 <div class="found-tabs">${charts[lang].map((c, j) => `<a href="${url(lang, 'sound', j)}" ${j === g ? 'aria-current="page"' : ''}>${esc(c.title)}</a>`).join('')}</div>
 <p class="found-lead">${esc(tip)}</p>
 <div class="found-layout">
 <div class="found-alphabet"><div class="found-grid-letters ${layout}" role="group" aria-label="${esc(title)}">
 ${layout === 'kana' ? ['a', 'i', 'u', 'e', 'o'].map((t) => `<span>${t}</span>`).join('') : ''}
 ${tiles
   .map(
     (
       t,
       i,
     ) => `<button type="button" class="found-tile ${chartDone(lang, g, i) ? 'known' : ''}" data-letter="${i}" aria-pressed="${index === i}" ${layout === 'kana' ? `style="grid-column:${t.col}"` : ''}>
 ${layout === 'tones' ? toneCurve(i) : ''}<b lang="${lang}" class="${t.symbol.length > 4 ? 'long' : ''}">${esc(t.symbol)}</b>
 ${t.dual ? `<span lang="ja">${esc(t.parallel)}</span>` : ''}<small>${esc(t.reading)}</small></button>`,
   )
   .join('')}
 </div></div>
 <aside class="found-detail panel" aria-live="polite">${detail(lang, g, index)}</aside></div>
 <div class="found-bottom"><span>Chọn một ô để nghe. Giọng đọc phụ thuộc vào ngôn ngữ đã cài trên thiết bị.</span>${go(url(lang, 'mix', nextWord(lang, 'mix')), 'Luyện ghép ngay')}</div></section>`;
}
function pickLetter(root, i, play = true) {
  const lang = root.dataset.lang,
    board = root.querySelector('.found-chart'),
    g = Number(board.dataset.section);
  const tile = charts[lang][g].tiles[i];
  board.dataset.active = i;
  board.querySelectorAll('[data-letter]').forEach((b, n) => {
    b.setAttribute('aria-pressed', String(i === n));
    b.classList.toggle('known', chartDone(lang, g, n));
  });
  const outside = board.querySelector('.found-detail');
  outside.innerHTML = detail(lang, g, i);
  board.querySelector('#found-n').textContent = chartCount(lang) + '/' + size(lang) + ' đã nhớ';
  if (play)
    speak(tile.voice || tile.sample, outside.querySelector('[data-voice]'), false, locale[lang]);
}
function choiceNav(lang, stage, i) {
  return `<div class="found-picker"><span>Bài ${i + 1}/${lessons[lang].length}</span><label>Chọn bài
 <select data-found-picker aria-label="Chọn bài nhập môn">${topics[lang]
   .map(
     (topic, j) =>
       `<optgroup label="${topic}">${lessons[lang]
         .slice(j * 6, j * 6 + 6)
         .map(
           ({ word, meaning }, n) =>
             `<option value="${j * 6 + n}" ${j * 6 + n === i ? 'selected' : ''}>${j * 6 + n + 1}. ${stage === 'word' ? esc(word) : esc(meaning)}${done(lang, stage, j * 6 + n) ? ' ✓' : ''}</option>`,
         )
         .join('')}</optgroup>`,
   )
   .join('')}</select></label></div>`;
}
export function scramble(parts, random = Math.random) {
  const order = parts.map((_, n) => n);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((n, i) => parts[n] === parts[i])) order.push(order.shift());
  return order;
}
export function blocksFor(lang, stage, row) {
  const mix = stage === 'mix',
    parts = mix ? row.parts : row.chunks;
  const tones = mix && lang === 'zh' && /^[1-4]$/.test(parts.at(-1));
  const pieces = tones ? parts.slice(0, -1) : parts.slice();
  // With two identical pieces (木 + 木) the learner also needs a distractor.
  if (mix && new Set(pieces).size === 1) pieces.push('日');
  const bank = tones ? [...pieces, '1', '2', '3', '4'] : pieces;
  return { parts, bank, tones, pieces };
}
const assemble = (lang, stage, row) => {
  const { pieces, tones, parts } = blocksFor(lang, stage, row);
  const task =
    stage === 'sentence'
      ? 'Xếp các cụm từ thành câu đúng với nghĩa bên trên.'
      : tones
        ? 'Chọn phần đầu và vần, sau đó chọn đường thanh phù hợp.'
        : pieces.length > parts.length
          ? 'Chọn hai bộ phận tạo nên chữ này. Có một thẻ thừa.'
          : 'Chọn các phần theo đúng thứ tự để tạo từ.';
  return `<div class="found-build">
 <div class="found-instruction">${task}</div>
 <div class="found-slots" data-slots aria-live="polite"><span>Chạm vào các thẻ bên dưới</span></div>
 <div class="found-bank" lang="${lang}">${scramble(pieces)
   .map((n) => `<button class="found-chip" data-block="${n}">${esc(pieces[n])}</button>`)
   .join('')}</div>
 ${tones ? `<div class="found-tones" role="group" aria-label="Chọn thanh điệu">${[0, 1, 2, 3].map((n) => `<button class="found-chip" data-block="${pieces.length + n}" data-tone disabled>${toneCurve(n)}Thanh ${n + 1}</button>`).join('')}</div>` : ''}
 <div class="found-actions"><button class="btn" data-clear>${icon('repeat')} Xếp lại</button><button class="btn primary" data-evaluate disabled>Kiểm tra</button></div>
 </div>`;
};
function wordQuiz(lang, i) {
  const list = lessons[lang],
    choices = [i, (i + 5) % list.length, (i + 11) % list.length];
  for (let j = choices.length - 1; j > 0; j--) {
    const n = Math.floor(Math.random() * (j + 1));
    [choices[j], choices[n]] = [choices[n], choices[j]];
  }
  return `<div class="found-test"><p>Chọn nghĩa của từ vừa nghe.</p>
 ${choices.map((n) => `<button type="button" data-meaning="${n}">${esc(list[n].meaning)}</button>`).join('')}</div>`;
}
function task(lang, stage, i) {
  const row = lessons[lang][i],
    mix = stage === 'mix',
    word = stage === 'word';
  const prompt = mix ? row.reading : word ? row.word : row.translation;
  const text = mix || word ? row.word : row.sentence;
  return `<section class="found-lesson">
 ${choiceNav(lang, stage, i)}
 <div class="found-study panel">
 <div class="found-hero">
 <span>${topics[lang][Math.floor(i / 6)]}</span>
 <h1 lang="${word ? lang : 'vi'}" class="${stage === 'sentence' ? 'sentence' : ''}">${esc(prompt)}</h1>
 ${word ? `<p>${esc(row.reading)}</p>` : mix ? `<p>${esc(row.meaning)}</p>` : `<p>Từ cần dùng · <b lang="${lang}">${esc(row.word)}</b></p>`}
 <div class="found-actions">${volume(lang, text, stage === 'sentence' ? 'Nghe câu' : 'Nghe từ')}${volume(lang, text, 'Nghe chậm', true)}</div></div>
 ${word ? wordQuiz(lang, i) : assemble(lang, stage, row)}
 <div id="found-answer" role="status" tabindex="-1"></div></div>
 ${
   stage !== 'sentence'
     ? `<details class="found-hints panel"><summary>Cách đọc và ghép</summary><p>${esc(row.note)}</p></details>`
     : `<div class="panel found-apply"><h2>Thử nói và viết câu của bạn</h2>
 <p>Dùng <b lang="${lang}">${esc(row.word)}</b> trong một tình huống khác. Ghi âm rồi nghe lại để so với câu mẫu.</p>
 ${recordBlock('basics-' + lang + '-' + i)}
 <label for="found-draft">Câu của bạn · Tự lưu</label><textarea id="found-draft" rows="2" maxlength="350" lang="${lang}" placeholder="Viết một câu ngắn…">${esc(store()[mark(lang, 'draft', i)] || '')}</textarea>
 <button class="btn" data-read="found-draft" data-voice="${locale[lang]}">${icon('volume')} Nghe câu vừa viết</button></div>`
 }
 <div class="found-bottom">${i > 0 ? `<a href="${url(lang, stage, i - 1)}" class="btn">Bài trước</a>` : '<span></span>'}
 ${i < lessons[lang].length - 1 ? `<a class="btn" href="${url(lang, stage, i + 1)}">Bài kế tiếp</a>` : '<a class="btn" href="#plan">Mở lộ trình</a>'}</div>
 </section>`;
}
function result(lang, stage, i) {
  const row = lessons[lang][i],
    last = stage === 'sentence',
    mix = stage === 'mix';
  const next = last
    ? i === lessons[lang].length - 1
      ? '#plan'
      : url(lang, 'mix', i + 1)
    : url(lang, mix ? 'word' : 'sentence', i);
  const label = last
    ? i === lessons[lang].length - 1
      ? 'Mở lộ trình thi'
      : 'Ghép từ tiếp theo'
    : mix
      ? 'Học nghĩa của từ'
      : 'Dùng từ trong câu';
  return `<div class="found-right"><b>${icon('check')} Chính xác</b>
 <p lang="${lang}">${esc(last ? row.sentence : row.word)}</p>
 <p>${esc(last ? row.phonetic : row.reading)} · ${esc(last ? row.translation : row.meaning)}</p>
 ${last ? '' : `<p>${esc(row.note)}</p>`}<div class="found-actions">${go(next, label)}${volume(lang, last ? row.sentence : row.word, 'Nghe lại')}</div></div>`;
}
export function introPage(lang, rawStage, index) {
  const stage = stages.includes(rawStage) ? rawStage : 'sound';
  const sound = stage === 'sound',
    n = int(index, sound ? charts[lang].length : lessons[lang].length);
  return `<div class="found lang-${lang}" id="found" data-lang="${lang}" data-stage="${stage}" data-item="${n}">
 ${nav(lang, stage, sound ? nextWord(lang, 'mix') : n)}
 ${sound ? chart(lang, n) : task(lang, stage, n)}
 <details class="found-links"><summary>Học thêm với nguồn tham khảo</summary>
 ${refs[lang].map(([label, href]) => `<a class="textlink" target="_blank" rel="noopener noreferrer" href="${href}">${label}</a>`).join('')}</details></div>`;
}
export function setupIntro(log) {
  document.addEventListener('change', (e) => {
    const root = e.target.closest('#found');
    if (root && e.target.matches('[data-found-picker]'))
      location.hash = url(root.dataset.lang, root.dataset.stage, e.target.value);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'found-draft') return;
    const { lang, item } = e.target.closest('#found').dataset;
    save(mark(lang, 'draft', item), e.target.value);
  });
  document.addEventListener('click', (e) => {
    const button = e.target.closest('#found button');
    if (!button || button.disabled) return;
    const root = button.closest('#found'),
      { lang, stage, item } = root.dataset,
      i = Number(item),
      d = button.dataset;
    if (stage === 'sound') {
      const board = root.querySelector('.found-chart'),
        n = Number(board.dataset.active);
      if ('letter' in d) pickLetter(root, Number(d.letter));
      if ('letterNext' in d || 'know' in d) {
        const tiles = charts[lang][i].tiles;
        if ('know' in d) {
          const k = mark(lang, 'sound', i + '-' + n),
            value = !store()[k];
          save(k, value);
          pickLetter(root, n, false);
          if (value) log('chart:' + lang + ':' + i);
        } else {
          const next = (n + 1) % tiles.length;
          pickLetter(root, next);
          board.querySelector('[data-letter="' + next + '"]').scrollIntoView({ block: 'nearest' });
        }
      }
      return;
    }
    const { parts, pieces, bank, tones } = blocksFor(lang, stage, lessons[lang][i]);
    const isTone = (n) => tones && n >= pieces.length;
    const label = (n) => esc(isTone(n) ? 'Thanh ' + bank[n] : bank[n]);
    const feedback = root.querySelector('#found-answer');
    const chosen = () =>
      Array.from(root.querySelectorAll('[data-remove]'), (b) => Number(b.dataset.remove));
    const update = (selected) => {
      feedback.textContent = '';
      const full = selected.length === parts.length;
      root.querySelector('[data-evaluate]').disabled = !full;
      root.querySelectorAll('[data-block]').forEach((b) => {
        const n = Number(b.dataset.block);
        b.disabled = selected.includes(n) || (isTone(n) ? selected.length < pieces.length : full);
      });
      root.querySelector('[data-slots]').innerHTML = selected.length
        ? selected
            .map(
              (n) =>
                `<button class="found-chip" data-remove="${n}" aria-label="Bỏ ${label(n)}">${label(n)}</button>`,
            )
            .join('')
        : '<span>Chạm vào các thẻ bên dưới</span>';
    };
    if ('block' in d) {
      const n = Number(d.block);
      update([...chosen().filter((k) => !isTone(k)), n]);
      return;
    }
    if ('remove' in d) {
      const n = Number(d.remove);
      update(chosen().filter((k) => k !== n && !isTone(k)));
      return;
    }
    if ('clear' in d) {
      update([]);
      return;
    }
    if (!('meaning' in d || 'evaluate' in d)) return;
    const picked = chosen();
    const correct =
      stage === 'word'
        ? Number(d.meaning) === i
        : parts.length === picked.length && picked.every((n, k) => bank[n] === parts[k]);
    if (!correct) {
      if (stage === 'word') {
        button.classList.add('miss');
        button.disabled = true;
        feedback.innerHTML =
          '<p class="found-try">Chưa đúng. Nghe lại từ rồi chọn một nghĩa khác.</p>';
      } else {
        const mismatch = picked.findIndex((n, k) => bank[n] !== parts[k]);
        feedback.innerHTML =
          tones && mismatch === parts.length - 1
            ? '<p class="found-try">Âm đầu và vần đã đúng. Nghe lại rồi chọn đường thanh khác.</p>'
            : `<p class="found-try">Xem lại từ vị trí ${mismatch + 1}. Chạm một thẻ đã xếp để trả lại.</p>`;
      }
      return;
    }
    stopVoice();
    save(mark(lang, stage, i), true);
    log('basics:' + lang + ':' + stage + ':' + i);
    root
      .querySelectorAll('.found-build button,.found-test button')
      .forEach((b) => (b.disabled = true));
    if (stage === 'word') button.classList.add('hit');
    const opt = root.querySelector('[data-found-picker] option:checked');
    if (opt && !opt.textContent.endsWith('✓')) opt.textContent += ' ✓';
    feedback.innerHTML = result(lang, stage, i);
    feedback.focus({ preventScroll: true });
    feedback.scrollIntoView({ block: 'nearest' });
  });
}
