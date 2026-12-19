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
function indexList(p) {
  return `<section class="at-index"><label>Tìm trong ${entries[p].length} mục
 <input type="search" data-at-search placeholder="Nhập chủ đề hoặc số bài…" autocomplete="off"></label>
 <div class="at-cards at-rows">${entries[p]
   .map(
     (t) => `<div class="at-row" data-at-tile>
 <a href="${topicLink(t)}"><span>${pad(t.index)}</span><strong>${esc(t.title)}</strong><small data-at-badge>${hasFile(t) ? 'Có tệp' : ''}</small></a>
 ${t.phrase ? `<details><summary>Gợi ý</summary><p lang="en">${esc(t.phrase)}</p><button class="btn" data-voice="en-GB" data-text="${esc(t.phrase)}">${icon('volume')} Nghe cụm từ</button></details>` : `<a href="#studio/${t.index - 1}">Thư mẫu</a>`}</div>`,
   )
   .join('')}</div>
 <p data-at-empty hidden>Chưa có mục khớp. Thử đổi từ khóa.</p></section>`;
}
function training(t) {
  if (t.k < 4)
    return `<section class="panel at-practice"><h3>Tự nói theo chủ đề</h3><p>${t.tip}</p>
 <div class="key-phrase"><small>CỤM GỢI NHỚ · MEW</small><h2 lang="en">${esc(t.phrase)}</h2>
 <button class="btn" data-voice="en-GB" data-text="${esc(t.phrase)}">${icon('volume')} Nghe cụm từ · giọng máy</button></div>
 ${recordBlock('aptis-topic-' + t.id)}
 <p class="helper">${t.fields.join(' · ')}</p>
 <a class="textlink" href="#keys/speak/${t.k + 1}">Xem bài minh họa MEW cho Part ${t.k + 1}</a></section>`;
  return `<section class="panel at-practice"><h3>${captions[t.k]}</h3><p>${t.tip}</p>
 ${t.fields
   .map((label, j) => {
     const key = t.id + '-' + (j + 1),
       value = drafts.get(key) || '';
     return `<label class="at-answer">${label}<textarea data-at-draft="${key}" maxlength="4000" lang="en" rows="${[2, 4, 3, 6][t.k - 4]}">${esc(value)}</textarea>
 <small>${wordCount(value)} từ</small></label>`;
   })
   .join('')}
 <p class="helper">Bản nháp ở đây chỉ giữ trong thẻ này đến khi tải lại. Bản nháp email trong phòng Writing vẫn được lưu riêng.</p>
 <a class="textlink" href="#studio/${t.index - 1}">Mở hai thư mẫu MEW của câu lạc bộ này →</a></section>`;
}
const wordCount = (s) => s.match(/\S+/g)?.length || 0;
function topic(t) {
  const set = entries[t.part],
    prev = set[t.index - 2],
    next = set[t.index],
    mapped = tipIndexes(t);
  return `<div data-at-material>${personal(t)}</div>
 ${training(t)}
 ${mapped.length ? `<p class="helper">Mẹo Part 2 tương ứng số ${mapped.join(' và ')}. ${t.index === 1 ? 'Hai mục đầu có cùng câu hỏi phụ.' : t.index === 27 ? 'Mục mẹo 28 bị trống câu phụ đầu tiên. Chủ đề tặng quà theo bộ luyện 27.' : ''}</p>` : ''}
 <nav class="at-navigate">${prev ? `<a href="${topicLink(prev)}">← Bài trước</a>` : ''}<a href="${locationFor(t.part)}">Danh sách</a>
 ${next ? `<a href="${topicLink(next)}">Bài tiếp →</a>` : ''}</nav>`;
}
export function topicPage(raw, num) {
  scope();
  const p = Object.hasOwn(entries, raw) ? raw : 's1',
    t = topicFor(raw, num),
    isSpeaking = p[0] === 's';
  const partLinks = parts
    .filter((x) => x[0] === p[0])
    .map((v) => {
      const label = `${v[1]} · ${captions[parts.indexOf(v)]}`;
      if (t && !isSpeaking && p !== v)
        return `<a class="at-chip" href="${topicLink(entries[v][t.index - 1])}">${label}</a>`;
      return chip(v, label, p === v);
    })
    .join('');
  return `<section class="key-house at-topic" data-at-part="${p}" data-at-num="${t?.index || 0}">
 <a class="ak-back" href="${t ? locationFor(p) : '#keys'}">${t ? 'Danh sách Part ' + p[1] : 'Aptis Key'}</a>
 <div><small>${skill(p).toUpperCase()} · PART ${p[1]} ${t ? ' · ' + pad(t.index) + ' / ' + entries[p].length : ''}</small>
 <h1>${esc(t ? t.title : captions[parts.indexOf(p)])}</h1>
 <p class="helper">${t ? 'Mã bài ' + t.id + ' · ' : ''}Chủ đề Aptis Free · Bài luyện và gợi ý do MEW soạn.</p></div>
 <nav class="at-parts">${partLinks}</nav>
 ${t ? topic(t) : indexList(p)}
 ${picker((t || entries[p][0]).id)}
 </section>`;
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
  if (!root) return;
  const p = root.dataset.atPart,
    t = topicFor(p, root.dataset.atNum);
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
          : !fold([item.id, item.title, item.phrase].join(' ')).includes(query);
        if (!a.hidden) shown++;
      });
      root.querySelector('[data-at-empty]').hidden = !!shown;
    }
  };
}
