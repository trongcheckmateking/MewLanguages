import { scene } from './scene.mjs';
import { practiceFor } from './answers.mjs';
import { captions, parts, entries, topicFor, topicLink, tipIndexes } from './catalog.mjs';
import { allowedTypes, prepareFiles } from './materials.mjs';
import { recordBlock, stopVoice } from '../../media.js';
import { esc, fold, icon } from '../../ui.js';
import { voiceDB } from '../account/account.js';

let owner = null,
  materials = new Map(),
  drafts = new Map(),
  urls = [];
function scope() {
  const current = voiceDB();
  if (owner !== current) {
    materials = new Map();
    drafts = new Map();
    owner = current;
  }
}
function release() {
  for (const u of urls) URL.revokeObjectURL(u);
  urls = [];
}
const get = (t, slot, type = 'text') => materials.get(t.id + '/' + slot + '/' + type);
const hasFile = (t) => [...materials.keys()].some((k) => k.startsWith(t.id + '/'));
const pad = (n) => String(n).padStart(2, '0');
const locationFor = (p) => '#keys/topics/' + p;
const skill = (p) => (p[0] === 's' ? 'Speaking' : 'Writing');
const chip = (p, label, active = false) =>
  `<a class="at-chip" href="${locationFor(p)}" ${active ? 'aria-current="page"' : ''}>${label}</a>`;
export function catalogLinks(s) {
  return `<div class="at-parts">${parts
    .filter((p) => p.startsWith(s))
    .map((p) => chip(p, 'Part ' + p[1] + ' · ' + entries[p].length))
    .join('')}</div>`;
}
export function writingLinks(i) {
  return `<section class="at-club"><small>LUYỆN THEO TỪNG PHẦN</small><div class="at-parts">${parts
    .slice(4)
    .map(
      (p) =>
        `<a href="${topicLink(entries[p][i])}" class="at-chip">${p[1]} · ${captions[parts.indexOf(p)]}</a>`,
    )
    .join('')}</div></section>`;
}
function picker(id) {
  return `<details class="at-import"><summary>${icon('book')} Tài liệu riêng · <span data-file-count>${materials.size}</span> tệp</summary>
 <p>Chọn bản mẫu, mẹo, ảnh hoặc giọng đọc bạn được phép sử dụng. Tệp chỉ mở trong bộ nhớ của thẻ này. Tải lại trang sẽ đóng tệp. MEW không đưa tệp lên máy chủ.</p>
 <p>Đặt tên theo mã bài. Ví dụ với <b>${id}</b></p>
 <ul>
 <li>Đề và mẹo dùng <code>${id}-prompt.txt</code>, <code>${id}-tip.txt</code>.</li>
 <li>Mẫu thứ nhất dùng <code>${id}-1.txt</code> và <code>${id}-1.mp3</code>. Đổi số cuối cho các ô tiếp theo.</li>
 <li>Ảnh Part 2–3 dùng <code>s2-01-img1.jpg</code> hoặc cặp <code>s3-01-img1.jpg</code>, <code>s3-01-img2.jpg</code>.</li>
 </ul>
 <p>Chọn nhiều bài cùng lúc. Giới hạn mỗi tệp là 64 KB với TXT, 6 MB với ảnh và 20 MB với âm thanh.</p>
 <div class="actions"><label class="btn">Chọn tệp <input type="file" multiple data-private-files accept="${allowedTypes}"></label>
 <button class="btn" data-release-files>Gỡ tệp khỏi thẻ</button></div>
 <p role="status" data-file-status></p></details>`;
}
function personal(t) {
  const text = (n, heading) =>
    get(t, n)
      ? `<section><b>${heading}</b><p class="at-verbatim">${esc(get(t, n))}</p></section>`
      : '';
  const pictures = ['img1', 'img2']
    .map((n, i) => (get(t, n, 'image') ? `<img data-local="${n}" alt="Ảnh riêng ${i + 1}">` : ''))
    .join('');
  const slots = t.fields
    .map((field, i) => {
      const n = i + 1;
      if (!get(t, n) && !get(t, n, 'audio')) return '';
      return `<details class="key-hint"><summary>${n} · ${field} · Tệp riêng</summary>
  ${get(t, n) ? `<p class="at-verbatim" lang="en">${esc(get(t, n))}</p>` : ''}
  ${get(t, n, 'audio') ? `<audio data-local="${n}" aria-label="Âm thanh riêng · ${field}" preload="none" controls></audio>` : ''}</details>`;
    })
    .join('');
  if (!slots && !pictures && !get(t, 'prompt') && !get(t, 'tip')) return '';
  return `<article class="panel at-personal"><small>TÀI LIỆU RIÊNG · ${t.id}</small>${text('prompt', 'Đề bài')}<div class="at-pics">${pictures}</div>${slots}${text('tip', 'Mẹo của bạn')}</article>`;
}

const hear = (text, label = 'Nghe đề') =>
  `<button class="btn" data-voice="en-GB" data-text="${esc(text)}">${icon('volume')} ${label}</button>`;
function reveal(t, i) {
  return `<button type="button" class="ap-reveal" data-answer="${t.index}" data-model="${i}" aria-haspopup="dialog" aria-label="Xem đáp án ${i + 1} · ${esc(t.title)}">Xem đáp án${t.k === 0 ? ' ' + (i + 1) : ''}</button>`;
}
const wordCount = (s) => s.match(/\S+/g)?.length || 0;
function indexList(p) {
  const writing = p.startsWith('w'),
    two = p === 's1',
    list = two || p === 's4';
  return `<section class="at-index"><label>Tìm trong ${entries[p].length} ${writing ? 'câu lạc bộ' : 'chủ đề'}
<input type="search" data-at-search placeholder="Nhập từ khóa hoặc số bài…" autocomplete="off"></label>
${
  list
    ? `<table class="ap-table ${two ? 'ap-double' : ''}"><thead><tr><th>STT</th><th>Tên câu hỏi</th><th>Đáp án${two ? ' 1' : ''}</th>${two ? '<th>Đáp án 2</th>' : ''}</tr></thead><tbody>
${entries[p].map((t) => `<tr data-at-tile><td>${pad(t.index)}</td><td><a href="${topicLink(t)}"><b lang="en">${esc(practiceFor(t).questions[0].question)}</b><span>${esc(t.title)} · Luyện nói →</span><small data-at-badge>${hasFile(t) ? 'Có tệp' : ''}</small></a></td><td>${reveal(t, 0)}</td>${two ? `<td>${reveal(t, 1)}</td>` : ''}</tr>`).join('')}</tbody></table>`
    : `<div class="ap-options">${entries[p].map((t) => `<a data-at-tile href="${topicLink(t)}"><small>${pad(t.index)}</small>${esc(t.title)}<small data-at-badge>${hasFile(t) ? 'Có tệp' : ''}</small></a>`).join('')}</div>`
}
<p data-at-empty hidden>Chưa có mục khớp. Thử đổi từ khóa.</p></section>`;
}
function field(t, q, i) {
  const key = t.id + '-' + (i + 1),
    value = drafts.get(key) || '';
  const attrs = `data-at-draft="${key}" lang="en" placeholder="Viết câu trả lời…"`;
  return `<div class="ap-field"><label><b lang="en">${i + 1}. ${esc(q.question)}</b>
${t.k === 4 ? `<input type="text" ${attrs} maxlength="180" value="${esc(value)}">` : `<textarea ${attrs} maxlength="4000" rows="${[0, 4, 4, 7][t.k - 4]}">${esc(value)}</textarea>`}
<small>${wordCount(value)} từ</small> <small>· Mục tiêu ${q.range.join('–')}</small></label>${reveal(t, i)}</div>`;
}
function training(t) {
  const { questions, intro, pictures } = practiceFor(t);
  return `<section class="ap-train">
 ${intro ? `<p class="ap-instruction" lang="${t.k === 3 ? 'vi' : 'en'}">${esc(intro)}</p>` : ''}
 ${pictures ? `<div class="ap-scenes">${pictures.map((id, i) => scene(id, 'Tranh ' + (i + 1) + ' · ' + esc(t.title))).join('')}</div>` : ''}
 ${
   t.k < 4
     ? `<table class="ap-table"><thead><tr><th>STT</th><th>Câu hỏi</th><th>Đáp án</th></tr></thead><tbody>
 ${questions
   .slice(0, t.k === 0 ? 1 : 3)
   .map(
     (q, i) =>
       `<tr><td>${i + 1}</td><td lang="en">${esc(q.question)}<div>${hear(q.question)}</div></td><td>${reveal(t, i)} ${t.k === 0 ? reveal(t, 1) : ''}</td></tr>`,
   )
   .join('')}</tbody></table>`
     : questions.map((q, j) => field(t, q, j)).join('')
 }
 </section>`;
}
function topic(t) {
  const speak = t.k < 4,
    group = speak ? entries[t.part] : parts.slice(4).map((p) => entries[p][t.index - 1]),
    idx = speak ? t.index - 1 : t.k - 4;
  const prev = group[idx - 1],
    next = group[idx + 1],
    mapped = tipIndexes(t);
  return `<div data-at-material>${personal(t)}</div>${training(t)}
 <nav class="ap-controls"><a class="btn" href="${prev ? topicLink(prev) : speak ? locationFor(t.part) : '#keys/writing'}">← Back</a>
 <a class="textlink" href="${speak ? locationFor(t.part) : '#keys/writing'}">${speak ? 'Danh sách' : 'Đổi CLB'}</a>
 <a class="btn primary" href="${next ? topicLink(next) : speak ? locationFor(t.part) : '#keys/writing'}">${next ? 'Next →' : 'Hoàn tất ✓'}</a></nav>
 <details class="key-hint"><summary>${icon('target')} Mẹo ghi nhớ · ${captions[t.k]}</summary>
 <p>${t.tip}</p>${speak ? `<strong lang="en">${esc(t.phrase)}</strong> ${hear(t.phrase, 'Nghe cụm từ')}` : ''}
 ${mapped.length ? `<p>Mẹo Part 2 tương ứng số ${mapped.join(' và ')}. ${t.index === 1 ? 'Hai mục đầu có cùng câu hỏi phụ.' : t.index === 27 ? 'Mục mẹo 28 · Khi kể về một món quà, hãy nói rõ ai tặng, tặng khi nào và vì sao món quà đáng nhớ.' : ''}</p>` : ''}
 <a class="textlink" href="#keys/tips/${speak ? 'speaking' : 'writing'}">Xem các mẹo khác →</a></details>
 ${speak ? recordBlock('aptis-topic-' + t.id) : `<p class="helper">Bản nháp được giữ trong thẻ đến khi tải lại trang. <a class="textlink" href="#studio/${t.index - 1}">Mở phòng luyện hai thư →</a></p>`}`;
}
export function topicPage(raw, num, clubs = false) {
  scope();
  const p = Object.hasOwn(entries, raw) ? raw : 's1',
    t = topicFor(raw, num),
    talk = p[0] === 's';
  const links = parts
    .filter((x) => x[0] === p[0])
    .map((v) => {
      const label = `Part ${v[1]} · ${captions[parts.indexOf(v)]}`;
      return t && !talk && p !== v
        ? `<a class="at-chip" href="${topicLink(entries[v][t.index - 1])}">${label}</a>`
        : chip(v, label, p === v);
    })
    .join('');
  return `<section class="key-house at-topic" data-at-part="${p}" data-at-num="${t?.index || 0}">
 <div class="key-title"><a class="ak-back" href="${t ? (talk ? locationFor(p) : '#keys/writing') : talk ? '#keys/speaking' : '#keys'}">${t ? (talk ? 'Danh sách Part ' + p[1] : 'Câu lạc bộ') : talk ? 'Speaking' : 'Aptis Key'}</a>
 ${t ? `<button type="button" class="btn ap-timer" data-ap-clock aria-pressed="false">${icon('clock')} <span>Bấm giờ · ${talk ? 12 : 50}:00</span></button>` : ''}</div>
 <header><small>${skill(p)} ${clubs ? '· 40 BỘ ĐỀ' : talk ? '· PART ' + p[1] : '· PART ' + p[1] + (t ? ' · BỘ ĐỀ #' + String(t.index).padStart(3, '0') : '')}</small>
 <h1>${t ? `Question ${talk ? t.index : p[1]} of ${talk ? entries[p].length : 4} · ${esc(t.title)}` : clubs ? 'Học câu lạc bộ' : captions[parts.indexOf(p)]}</h1></header>
 ${clubs ? '' : `<nav class="at-parts">${links}</nav>`}
 ${t ? topic(t) : indexList(p)}
 <p class="helper">${t ? 'Mã bài ' + t.id + ' · ' : ''}Chủ đề Aptis Free · Đề luyện, tranh và mẫu do MEW soạn.</p>
 ${picker((t || entries[p][0]).id)}
 <dialog class="ap-dialog" aria-labelledby="ap-heading"></dialog>
 </section>`;
}
let ticker,
  deadline = 0,
  session = '';
function mountPractice(root, t, p) {
  clearInterval(ticker);
  const id = t ? owner + '/' + (t.k < 4 ? p : 'club-' + t.index) : '';
  if (id !== session) {
    deadline = 0;
    session = id;
  }
  if (!root) return;
  const dialog = root.querySelector('dialog');
  dialog.onclose = () => {
    stopVoice();
    dialog.replaceChildren();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest('[data-dismiss]')) dialog.close();
  };
  for (const b of root.querySelectorAll('[data-answer]'))
    b.onclick = () => {
      const entry = topicFor(p, b.dataset.answer),
        i = Number(b.dataset.model);
      const { question, answer, range } = practiceFor(entry).questions[i];
      root.querySelectorAll('audio').forEach((a) => a.pause());
      stopVoice();
      dialog.innerHTML = `<article><div class="key-title"><small>MẪU MEW · ${entry.fields[i]}${range ? ' · ' + wordCount(answer) + ' từ' : ''}</small><button type="button" class="btn" data-dismiss aria-label="Đóng">✕</button></div>
<h2 lang="en" id="ap-heading">${esc(question)}</h2>
<p class="at-verbatim" lang="en">${esc(answer)}</p>
<div class="actions">${hear(answer, 'Nghe mẫu · giọng máy')}${entry.k < 4 ? `<button class="btn" data-voice="en-GB" data-text="${esc(answer)}" data-slow="true">${icon('clock')} Nghe chậm</button>` : ''} ${!t ? `<a class="btn primary" href="${topicLink(entry)}">Tự nói →</a>` : `<button class="btn" data-dismiss>Quay lại</button>`}</div></article>`;
      dialog.showModal();
    };
  if (!t) return;
  const btn = root.querySelector('[data-ap-clock]'),
    mins = t.k < 4 ? 12 : 50;
  function tick() {
    const left = Math.ceil((deadline - Date.now()) / 1000),
      expired = deadline && left <= 0;
    if (expired) {
      deadline = 0;
      clearInterval(ticker);
    }
    btn.setAttribute('aria-pressed', String(!!deadline));
    btn.querySelector('span').textContent = deadline
      ? `Còn ${pad(Math.floor(left / 60))}:${pad(left % 60)} · Dừng`
      : expired
        ? 'Hết giờ · Làm lại'
        : 'Bấm giờ · ' + mins + ':00';
  }
  if (deadline) {
    ticker = setInterval(tick, 1000);
    tick();
  }
  btn.onclick = () => {
    clearInterval(ticker);
    deadline = deadline ? 0 : Date.now() + mins * 60000;
    if (deadline) ticker = setInterval(tick, 1000);
    tick();
  };
}
function attach(root, t) {
  if (!t) return;
  for (const el of root.querySelectorAll('[data-local]')) {
    const audio = el.tagName === 'AUDIO',
      blob = get(t, el.dataset.local, audio ? 'audio' : 'image');
    if (!blob) continue;
    const url = URL.createObjectURL(blob);
    urls.push(url);
    el.addEventListener('error', () => {
      el.replaceWith(document.createTextNode('Không đọc được tệp. Kiểm tra định dạng.'));
    });
    if (audio)
      el.addEventListener('play', () => {
        stopVoice();
        for (const a of root.querySelectorAll('audio')) if (a !== el) a.pause();
      });
    el.src = url;
  }
}
export function mountTopics() {
  release();
  scope();
  const root = document.querySelector('.at-topic');
  if (!root) return mountPractice(null);
  const p = root.dataset.atPart,
    t = topicFor(p, root.dataset.atNum);
  mountPractice(root, t, p);
  attach(root, t);
  const input = root.querySelector('[data-private-files]'),
    message = root.querySelector('[data-file-status]'),
    clear = root.querySelector('[data-release-files]');
  const refresh = () => {
    release();
    root.querySelector('[data-file-count]').textContent = String(materials.size);
    if (t) {
      root.querySelector('[data-at-material]').innerHTML = personal(t);
      attach(root, t);
    } else
      root.querySelectorAll('[data-at-badge]').forEach((tag, i) => {
        tag.textContent = hasFile(entries[p][i]) ? 'Có tệp' : '';
      });
  };
  input.onchange = async () => {
    if (!input.files.length) return;
    const context = owner;
    input.disabled = clear.disabled = true;
    try {
      const additions = await prepareFiles([...input.files], materials);
      if (!root.isConnected || context !== voiceDB()) return;
      for (const [key, value] of additions) materials.set(key, value);
      refresh();
      message.textContent = `Đã mở ${additions.size} tệp trong thẻ này.${t && !hasFile(t) ? ' Mở bài theo mã tệp để xem.' : ''}`;
    } catch (err) {
      message.textContent = err.message;
    } finally {
      input.value = '';
      input.disabled = clear.disabled = false;
    }
  };
  clear.onclick = () => {
    materials.clear();
    refresh();
    message.textContent = 'Đã gỡ các tệp trong bộ nhớ của thẻ. Tệp trên máy vẫn còn.';
  };
  root.oninput = (e) => {
    if (e.target.hasAttribute('data-at-draft')) {
      drafts.set(e.target.dataset.atDraft, e.target.value);
      e.target.nextElementSibling.textContent = wordCount(e.target.value) + ' từ';
    }
    if (e.target.hasAttribute('data-at-search')) {
      const query = fold(e.target.value).trim();
      let shown = 0;
      root.querySelectorAll('[data-at-tile]').forEach((a, i) => {
        const item = entries[p][i];
        a.hidden = /^\d+$/.test(query)
          ? item.index !== Number(query)
          : !fold(
              [item.id, item.title, item.phrase, practiceFor(item).questions[0].question].join(' '),
            ).includes(query);
        if (!a.hidden) shown++;
      });
      root.querySelector('[data-at-empty]').hidden = !!shown;
    }
  };
}
