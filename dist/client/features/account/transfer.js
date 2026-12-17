import {
  snapshot,
  signedIn,
  flush,
  learnerHeader,
  downloadProgress,
  transferable,
} from './account.js';
import { esc, icon } from '../../ui.js';
import { packs } from '../../packs.mjs';
import { byId } from '../../modules.mjs';
import { supplement } from '../exams/paper-two.mjs';
import { paperThreeGroups } from '../exams/paper-three/index.mjs';
import { practiceBank, paths } from '../../course.mjs';
import { indexBank } from '../exams/exam-engine.mjs';
import {
  labels,
  parseExport,
  previewChanges,
  chosen,
  toImport,
  fileLimit,
  equal,
} from './transfer-model.mjs';

const artwork = `<svg class="tr-illustration" viewBox="0 0 204 136" aria-hidden="true">
  <defs><linearGradient id="tr-folder" x2=".3" y2="1"><stop stop-color="#8ff1cb"/><stop offset="1" stop-color="#3ab78f"/></linearGradient>
  <linearGradient id="tr-sheet" x2="1" y2=".2"><stop stop-color="#ffe7ac"/><stop offset="1" stop-color="#fffbea"/></linearGradient></defs>
  <ellipse cx="100" cy="126" rx="71" ry="6" fill="currentColor" opacity=".12"/>
  <g fill="none" stroke="currentColor" opacity=".48" stroke-width="1.5" stroke-dasharray="3 5"><path d="M16 85Q0 42 53 47T126 12Q180-2 190 67T165 94"/></g>
  <g stroke="#123f3c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
   <path d="M34 54q-2-9 8-9h40l9 10h62q7 0 6 8l-6 54H40Z" fill="#269572"/>
   <g class="tr-float">
    <g transform="rotate(-10 91 65)"><rect x="54" y="20" width="69" height="76" rx="8" fill="url(#tr-sheet)"/>
    <path d="M68 35h31m-31 9h19m-19 9h25" fill="none" stroke="#c49b63" stroke-width="3"/></g>
    <g transform="rotate(10 124 52)"><rect x="95" y="22" width="62" height="72" rx="8" fill="#dcf6f3"/>
    <path d="M108 34h37m-37 9h13" stroke="#73b4b0" stroke-width="3"/></g>
    <path d="M70 75 72 49q0-5 5-3l12 8q10-3 18 0l13-8q5-2 5 3l2 26q2 13-28 13T70 75" fill="#fff7df"/>
    <path d="M85 64v4m27-4v4m-20 2q4 5 7 0 4 5 7 0" fill="none" stroke-width="2.6"/>
    <path d="M77 70h4m36 0h4" stroke="#ffad93" stroke-width="3"/>
   </g>
   <path d="M31 77q-2-6 6-6h36l11 8h76q8 0 6 7l-8 32q-1 6-8 6H47q-6 0-8-7Z" fill="url(#tr-folder)"/>
   <rect x="48" y="88" width="34" height="9" rx="3" fill="#e3fff0" stroke-width="1.4"/>
   <path d="M75 78c-1-15 17-13 16 1q0 9-8 8t-8-9m34 1c-1-13 15-14 15 0 0 10-15 10-15 0Z" fill="#fff7df"/>
   <circle cx="155" cy="106" r="20" fill="#153e3b"/><path d="M146 106h18m-7-7 7 7-7 7" fill="none" stroke="#b3fbdc" stroke-width="3"/>
  </g>
  <path fill="#edc877" d="m30 21 3 9 8 3-8 2-3 9-2-9-9-2 9-3ZM171 38l3 6 6 3-6 2-3 7-2-7-6-2 6-3Z"/>
 </svg>`;

const trim = (s, n = 72) => (String(s).length > n ? String(s).slice(0, n) + '…' : String(s));
const n = (obj) => Object.keys(obj || {}).length;
const total = (a) => Object.values(a || {}).filter((x) => x === true).length;
const modeName = { keep: 'Giữ hiện tại', merge: 'Hợp nhất', replace: 'Dùng bản nhập' };
const hints = {
  curriculum: 'Giữ điểm cao nhất và lượt học gần nhất ở từng mốc.',
  workshop: 'Giữ lần trả lời gần nhất ở phiên bản mới nhất của từng câu. Lưu tối đa 1.000 câu.',
  rewards:
    'Gộp nhiệm vụ cùng ngày. Giữ trang phục đang sở hữu trước rồi thêm món đủ xu, ưu tiên tùy chọn mới hơn.',
  diagnostics: 'Giữ bài đầu vào hoàn tất gần nhất của từng môn, gồm các lựa chọn để xem lại.',
  goals: 'Giữ thiết lập mới nhất và các lần kiểm tra đi kèm cho từng môn.',
  sentences: 'Giữ lần học mới hơn của từng câu và lượt kiểm tra gần nhất theo từng cấp.',
  chess: 'Giữ ván hiện tại. Chọn Dùng bản nhập nếu bạn muốn chuyển sang ván trong tệp.',
  mentor: 'Gộp các việc đã đánh dấu trong 31 ngày học gần nhất. Giữ ghi chú hiện tại.',
  plan: 'Giữ mục tiêu và thời lượng hiện tại. Bổ sung cấp độ còn thiếu.',
  study: 'Gộp từ và ngày đã học. Giữ lịch ôn và bản nháp đang có.',
  languages: 'Giữ điểm tốt nhất, bổ sung câu còn thiếu và ưu tiên bản nháp hiện tại.',
  practice: 'Giữ điểm cao hơn và bài nói, viết đang soạn.',
  basics: 'Gộp các mục đã học, giữ câu tự viết hiện tại.',
  hsk: 'Gộp từ đã lưu, giữ lịch ôn hiện tại. Không cộng hai lần số từ cùng ngày.',
  hsklab: 'Giữ số lỗi ít nhất, số lần viết cao nhất và năm lượt thi gần nhất mỗi cấp.',
  aptis: 'Gộp dấu trang và bài đã thuộc, ưu tiên bài viết và kết quả đang có.',
  journey:
    'Giữ lượt gần nhất, điểm tốt nhất, tiến độ Giải cứu Mew mới hơn theo từng mốc và tối đa 16 hoạt động.',
  exams:
    'Gộp câu trả lời của cùng lượt, cùng phần và cùng hạn giờ. Nếu là hai lượt dở khác nhau, giữ cả hai; ưu tiên mở bài hiện tại.',
  feedback: 'Chọn nhận xét có thời điểm chấm gần hơn cho từng bài.',
  dictation: 'Giữ bản nháp hiện tại và lượt đối chiếu gần nhất.',
};
export function describe(kind, d) {
  if (!d) return 'Chưa có';
  switch (kind) {
    case 'curriculum':
      return Object.keys(d).length + ' mốc';
    case 'workshop':
      return Object.keys(d).length + ' câu';
    case 'rewards':
      return Object.keys(d.claims).length + ' ngày nhận xu · ' + d.owned.length + ' món';
    case 'diagnostics':
      return Object.keys(d).length + ' kết quả';
    case 'goals':
      return Object.keys(d).length + ' mục tiêu';
    case 'sentences':
      return Object.values(d).reduce((n, g) => n + Object.keys(g.cards).length, 0) + ' câu đã học';
    case 'chess':
      return (
        d.moves.length +
        ' lượt đi · ' +
        { duo: 'Hai người', easy: 'Máy dễ', coach: 'Máy tập trung' }[d.mode]
      );
    case 'mentor':
      return n(d) + ' mục tiêu · ' + Object.values(d).filter((x) => x.note).length + ' ghi chú';
    case 'plan':
      return [
        d.name,
        d.track === 'toeic' || !d.track
          ? 'TOEIC ' + (paths[d.path]?.range || '')
          : d.track.toUpperCase() + ' ' + (d.levels?.[d.track] || '').toUpperCase(),
        d.minutes + ' phút/ngày',
      ]
        .filter(Boolean)
        .join(' · ');
    case 'study':
      return n(d.words) + ' từ · ' + n(d.lessons) + ' bài · ' + n(d.days) + ' ngày';
    case 'exams':
      return (
        d.history.length +
        ' lượt thi' +
        (d.active || d.drafts?.length
          ? ' · ' + (Number(Boolean(d.active)) + (d.drafts?.length ?? 0)) + ' bài dở'
          : '') +
        ' · ' +
        n(d.notes) +
        ' ghi chú'
      );
    case 'languages':
      return n(d) + ' bài · ' + Object.values(d).filter((r) => r.done).length + ' bài đã thực hành';
    case 'practice':
      return n(d) + ' bài · ' + Object.values(d).filter((r) => r.text).length + ' bài có nội dung';
    case 'hsk':
      return n(d.cards) + ' thẻ · ' + n(d.pins) + ' từ đã lưu · ' + n(d.heard) + ' câu nghe';
    case 'hsklab':
      return n(d.written) + ' chữ · ' + Object.values(d.history || {}).flat().length + ' lượt thi';
    case 'basics':
    case 'aptis':
      return (
        total(d) +
        ' mục đã đánh dấu · ' +
        Object.values(d).filter((s) => typeof s === 'string' && s).length +
        ' bản viết'
      );
    case 'journey':
      return n(d.runs) + ' lượt luyện · ' + d.pins.length + ' bài đã lưu';
    case 'feedback':
      return n(d) + ' nhận xét';
    case 'dictation':
      return n(d) - (d.settings ? 1 : 0) + ' bài nghe chép';
  }
}

function compareRow(row) {
  const { kind, before, source } = row,
    output = chosen(row);
  const lines = [
    ['Hiện tại', before],
    ['Bản nhập', source],
    ['Sau khi nhập', output],
  ];
  const fields = [];
  if (kind === 'languages') {
    for (const [id, r] of Object.entries(source)) {
      if (equal(r, before?.[id])) continue;
      const title = byId.get(id)?.title || id;
      if (r.best !== undefined)
        fields.push([title, (d) => (d?.[id]?.best == null ? '—' : d[id].best + '/7')]);
      if (r.draft && r.draft !== before?.[id]?.draft)
        fields.push(['Bản nháp · ' + title, (d) => trim(d?.[id]?.draft || '—')]);
    }
  }
  if (kind === 'practice' || kind === 'journey') {
    const items = kind === 'practice' ? source : source.runs;
    for (const [k, r] of Object.entries(items)) {
      const read = (d) => (kind === 'practice' ? d?.[k] : d?.runs?.[k]);
      const prior = read(before);
      if (equal(r, prior)) continue;
      const name =
        kind === 'practice' ? byId.get(k.split('.')[0])?.title || k : packs[k]?.title || k;
      if (r.best != null)
        fields.push([
          name,
          (d) =>
            read(d)?.best == null
              ? '—'
              : read(d).best +
                '/' +
                (kind === 'practice' ? r.answers.length : packs[k].questions.length),
        ]);
      if (r.text && r.text !== prior?.text)
        fields.push(['Bản nháp · ' + name, (d) => trim(read(d)?.text || '—')]);
    }
  }
  const extract = {
    study: (x) => x?.drafts,
    hsk: (x) => x?.sentences,
    exams: (x) => x?.notes,
    aptis: (x) => x,
    basics: (x) => x,
  }[kind];
  if (extract) {
    for (const [k, v] of Object.entries(extract(source) || {})) {
      if (typeof v !== 'string' || !v || v === extract(before)?.[k]) continue;
      fields.push(['Nội dung · ' + trim(k, 45), (d) => trim(extract(d)?.[k] || '—')]);
      if (fields.length >= 3) break;
    }
  }
  return `<div class="tr-matrix">${lines.map(([label, d]) => `<div><small>${label}</small><span>${esc(describe(kind, d))}</span></div>`).join('')}</div>
   ${fields
     .slice(0, 3)
     .map(
       ([title, get]) =>
         `<div class="tr-field"><b>${esc(title)}</b><div class="tr-matrix">${lines.map(([label, d]) => `<div><small>${label}</small>${esc(get(d))}</div>`).join('')}</div></div>`,
     )
     .join('')}
   <p class="tr-rule">${row.mode === 'merge' ? hints[kind] : row.mode === 'replace' ? 'Toàn bộ nhóm này sẽ lấy theo bản nhập. Các mục chỉ có trong nhóm hiện tại sẽ bị thay thế.' : 'Nhóm này sẽ không thay đổi.'}</p>`;
}
function rowHTML(row, i) {
  const { kind, same, before, invalid, mode, tooLarge } = row;
  const label = labels[kind];
  if (invalid || same)
    return `<div class="tr-static"><strong>${label}</strong><span>${invalid ? 'Không hợp lệ · Bỏ qua' : 'Trùng khớp'}</span></div>`;
  const modes = before ? ['merge', 'keep', 'replace'] : ['merge', 'keep'];
  return `<div class="tr-row" data-row="${i}">
  <div class="tr-row-top"><strong>${label}</strong>
    <select aria-label="Cách nhập ${label}" data-choice="${i}">${modes.map((k) => `<option value="${k}" ${mode === k ? 'selected' : ''} ${k === 'merge' && tooLarge ? 'disabled' : ''}>${!before && k === 'merge' ? 'Thêm mới' : modeName[k]}</option>`).join('')}</select>
  </div>
  ${tooLarge ? '<p class="tr-warning">Sau khi gộp, nhóm này vượt giới hạn lưu trữ. Hãy giữ hiện tại hoặc chọn dùng bản nhập.</p>' : ''}
  <div data-compare>${compareRow(row)}</div>
 </div>`;
}
function example() {
  return {
    before: {
      plan: { name: 'An', minutes: 30, path: 't200', track: 'toeic' },
      languages: { c11: { best: 4, draft: 'The results suggest a link.' } },
      hsk: { pins: { 1: true, 2: true }, cards: { 1: [1, 2000] } },
    },
    incoming: {
      plan: { name: 'An', minutes: 15, path: 't0', track: 'toeic' },
      languages: {
        c11: { best: 6, draft: 'The findings suggest a link.' },
        a21: { best: 5, done: true },
      },
      hsk: { pins: { 2: true, 3: true, 4: true }, heard: { 10001: true } },
      journey: { pins: ['pieces', 'office'], runs: {}, recent: [] },
    },
  };
}

const actions = (key, label, cls = 'btn', g = '') =>
  `<button type="button" class="${cls}" data-action="${key}">${g ? icon(g) : ''}${label}</button>`;
const oldSources = { legacy: 'Dữ liệu cũ trên máy', guest: 'Buổi học thử trong tab này' };
const progress = (stage) =>
  `<ol class="tr-steps">${['Chọn nguồn', 'So sánh', 'Xác nhận'].map((s, i) => `<li ${stage === i ? 'aria-current="step"' : ''} class="${stage > i ? 'tr-done' : ''}"><span>${stage > i ? icon('check') : i + 1}</span>${s}</li>`).join('')}</ol>`;

async function call(path = '', body) {
  const result = await fetch('/api/transfers' + path, {
    method: body ? 'POST' : 'GET',
    cache: 'no-store',
    headers: { ...learnerHeader(), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (result.status === 409)
    throw Error(
      'Có thay đổi mới từ thiết bị khác. Tải lại trang và xem lại tiến độ trước khi tiếp tục.',
    );
  if ([401, 403].includes(result.status)) throw Error('Tài khoản vừa thay đổi. Hãy đăng nhập lại.');
  if (!result.ok)
    throw Error('Chưa thể xử lý yêu cầu. Tải lại trang để kiểm tra bản sao trước khi thử lại.');
  return result.json();
}
async function contextFor(source, { catalog, words, clips }) {
  const load = async (name) => {
    const resp = await fetch('/data/' + name + '.json');
    if (!resp.ok) throw Error('Chưa tải được học liệu để kiểm tra bản sao. Hãy thử lại.');
    return resp.json();
  };
  const ctx = {};
  if (source.hsklab) ctx.hanzi = new Set(await load('hanzi/chars'));
  if (source.exams)
    ctx.bank = indexBank([
      ...supplement,
      ...paperThreeGroups,
      ...(await load('exam')),
      ...practiceBank(catalog, words, clips).groups,
    ]);
  return ctx;
}
export function openTransfer(root, context) {
  const signed = signedIn();
  let reading,
    backup = null,
    rows = [],
    stage = 0,
    filename = '',
    demo = false,
    busy = false,
    base,
    loaded = !signed;
  const key = 'mew-transfer-notice:' + learnerHeader()['X-Mochi-Learner'];
  const get = (selector) => root.querySelector(selector);
  const content = () => get('.tr-content');
  const showError = (message) => {
    const node = get('[role="alert"]');
    node.textContent = message;
    if (message) node.scrollIntoView({ block: 'nearest' });
  };
  root.innerHTML = `<a class="tr-back" href="#account">${icon('arrow')} Hồ sơ học tập</a>
  <header><h1>Chuyển tiến độ</h1><p>Tiếp tục từ những bài đã học trên bản MEW trước.</p></header>
  <div role="status" class="tr-notice"></div>
  <div class="tr-content" tabindex="-1"></div>
  <p role="alert" class="tr-warning"></p>
  <div class="tr-restore"></div>`;
  try {
    const action = sessionStorage.getItem(key);
    if (action === 'import' || action === 'undo') {
      get('.tr-notice').innerHTML =
        icon('check') +
        (action === 'undo'
          ? 'Đã khôi phục tiến độ trước lần nhập.'
          : 'Đã nhập tiến độ và tạo bản sao tự động.') +
        ' <a href="#home">Về trang chủ</a>';
      sessionStorage.removeItem(key);
    }
  } catch {}
  function start() {
    stage = 0;
    rows = [];
    demo = false;
    base = null;
    filename = '';
    const sources = Object.entries(transferable()).filter(([, docs]) => n(docs));
    content().innerHTML =
      progress(0) +
      `<section class="tr-box tr-choose">
     <div class="tr-drop">${artwork}
       <h2>Chọn bản sao của bạn</h2><p>Kéo tệp JSON vào đây hoặc chọn tệp trên thiết bị.</p>
       <input type="file" accept="application/json,.json" hidden aria-label="Tệp tiến độ MEW">
       ${actions('file', 'Chọn tệp JSON', 'btn primary', 'upload')}
       <small>JSON · Tối đa 16 MB</small>
     </div>
     <div class="tr-private">${icon('shield')}<p>Tệp được đọc trên thiết bị. Chỉ những nhóm bạn xác nhận mới được gửi lên tài khoản.</p></div>
    </section>
    ${sources.length ? `<div class="tr-options">${sources.map(([name]) => actions(name, oldSources[name], 'btn', 'history')).join('')}</div>` : ''}
    <div class="tr-below">
     <div><h2>Chưa có bản sao?</h2><p>Trong bản MEW cũ, vào <b>Hồ sơ học tập</b>, chọn <b>Tải bản sao</b> rồi mở lại trang này. Bản thu âm vẫn ở trên thiết bị.</p>
      ${actions('download', 'Tải tiến độ hiện tại', 'textlink', 'download')}</div>
     <div><h2>Xem cách hợp nhất</h2><p>Thử so sánh điểm Aptis, từ HSK và bài đã lưu bằng dữ liệu mẫu.</p>
      ${actions('example', 'Thử với dữ liệu mẫu', 'textlink', 'play')}</div>
    </div>`;
    drawBackup();
  }
  function drawBackup() {
    const box = get('.tr-restore');
    box.innerHTML = '';
    if (!backup || stage !== 0) return;
    const when = new Date(backup.created * 1000).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    box.innerHTML = `<section class="tr-box"><h2>${icon('history')} Bản sao trước lần nhập gần nhất</h2>
     <p>${esc(when)} · ${backup.kinds.map((k) => esc(labels[k])).join(' · ')}</p>
     <p>${backup.canUndo ? 'Bạn có thể đưa các nhóm vừa nhập về trạng thái trước khi chuyển.' : 'Một nhóm đã có bài mới. MEW đã khóa hoàn tác để giữ tiến độ của bạn.'}</p>
     <div class="tr-options">${backup.canUndo ? actions('undo', 'Hoàn tác lần nhập') : ''}
     ${backup.hasData ? actions('download-old', 'Tải bản sao trước đó', 'textlink', 'download') : ''}</div></section>`;
  }
  function compare() {
    stage = 1;
    get('.tr-notice').innerHTML = '';
    drawBackup();
    content().innerHTML =
      progress(1) +
      `<div class="tr-box"><div class="tr-head"><span><b>${esc(trim(filename, 86))}</b>
     <small>${demo ? 'Dữ liệu mẫu · Tách biệt với tiến độ của bạn' : 'Xem trước trên thiết bị'}</small></span>
     ${actions('cancel', 'Chọn lại', 'textlink')}</div>${rows.map(rowHTML).join('')}
     <div class="tr-summary" aria-live="polite"></div></div>`;
    refresh();
  }
  function refresh() {
    const list = toImport(rows),
      invalid = rows.filter((r) => r.invalid).length;
    get('.tr-summary').innerHTML =
      `<span>${invalid ? invalid + ' nhóm bị bỏ qua. ' : ''}${list.length ? list.length + ' / ' + rows.length + ' nhóm sẽ thay đổi.' : 'Không có thay đổi nào.'}</span>
    ${list.length ? (demo || signed ? actions('review', 'Xem lại', 'btn primary', 'arrow') : '<a href="#login" class="btn primary">Đăng nhập để nhập bài</a>') : ''}`;
  }
  function review() {
    stage = 2;
    const list = toImport(rows),
      replaced = list.filter((r) => r.mode === 'replace');
    content().innerHTML =
      progress(2) +
      `<section class="tr-box">
    <h2>${demo ? 'Xác nhận trên dữ liệu mẫu' : 'Kiểm tra lần cuối'}</h2>
    <p>${esc(trim(filename, 86))} · ${list.length} nhóm sẽ thay đổi.</p>
    <ul class="tr-checklist">${list.map((r) => `<li><b>${labels[r.kind]}</b><span>${r.before ? modeName[r.mode] : 'Thêm mới'}</span></li>`).join('')}</ul>
    ${replaced.length ? '<p class="tr-warning">Nhóm chọn “Dùng bản nhập” sẽ được thay toàn bộ, kể cả các mục chỉ có trên tài khoản.</p>' : ''}
    ${
      demo
        ? '<p>Thao tác này chỉ mô phỏng việc nhập. Bài học thật của bạn sẽ giữ nguyên.</p>'
        : `<p>MEW sẽ sao lưu các nhóm được chọn. ${backup ? 'Bản sao tự động trước đó sẽ được thay thế. ' : ''}Bạn có thể hoàn tác cho đến khi học thêm trong các nhóm đã nhập hoặc nhập lần khác.</p>
    ${backup?.hasData ? actions('download-old', 'Tải bản sao trước đó', 'textlink', 'download') : ''}
    <label class="tr-consent"><input type="checkbox" data-consent>Đây là dữ liệu của mình. Mình đồng ý áp dụng các thay đổi trên.</label>`
    }
    <div class="tr-options">${actions('back', 'Quay lại')}${actions('import', demo ? 'Nhập thử' : 'Xác nhận nhập', 'btn primary', 'check')}</div></section>`;
    if (!demo) get('[data-action="import"]').disabled = true;
  }
  function undoPreview() {
    stage = 3;
    drawBackup();
    content().innerHTML = `<section class="tr-box"><h2>Hoàn tác lần nhập gần nhất?</h2><p>Khôi phục các nhóm sau về trước khi nhập. Các mục mới thêm trong lần nhập sẽ được gỡ. Nhóm khác vẫn giữ nguyên.</p>
    <ul class="tr-checklist">${backup.kinds.map((k) => `<li>${esc(labels[k])}</li>`).join('')}</ul>
    <div class="tr-options">${actions('cancel', 'Hủy')}${actions('restore', 'Xác nhận hoàn tác', 'btn primary', 'history')}</div></section>`;
  }
  function focus() {
    content().inert = false;
    content().focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  }
  async function preview(source, label, sample) {
    demo = !!sample;
    if (!demo && signed && !(await flush()))
      throw Error('Hãy đồng bộ các bài đang học trước khi nhập.');
    base = demo ? { data: sample } : snapshot();
    const parsed = parseExport(typeof source === 'string' ? source : JSON.stringify(source));
    rows = previewChanges(base.data, parsed, await contextFor(parsed, context));
    filename = label;
    compare();
    focus();
  }
  async function apply(restore) {
    if (!signed || !loaded || demo || !root.isConnected) return;
    if (!(await flush())) throw Error('Hãy đồng bộ tiến độ đang học rồi thử lại.');
    const body = {};
    if (restore) {
      if (stage !== 3 || !backup?.canUndo) return;
      body.id = backup.id;
    } else {
      if (stage !== 2 || !get('[data-consent]')?.checked) return;
      const current = snapshot(),
        list = toImport(rows);
      if (!list.length) return;
      body.changes = {};
      body.previous = backup?.id ?? null;
      for (const row of list) {
        const kind = row.kind;
        if (
          current.revisions[kind] !== base.revisions[kind] ||
          !equal(current.data[kind], base.data[kind])
        )
          throw Error('Bài học vừa thay đổi. Hãy chọn lại tệp để xem tiến độ mới.');
        body.changes[kind] = { revision: base.revisions[kind] || 0, data: chosen(row) };
      }
    }
    if (!root.isConnected) return;
    const notice = get('.tr-notice');
    notice.textContent = restore ? 'Đang khôi phục tiến độ…' : 'Đang sao lưu và nhập tiến độ…';
    try {
      await call(restore ? '/undo' : '', body);
    } finally {
      notice.textContent = '';
    }
    try {
      sessionStorage.setItem(key, restore ? 'undo' : 'import');
    } catch {}
    location.reload();
  }
  async function guarded(fn) {
    if (busy) return;
    busy = true;
    showError('');
    root.setAttribute('aria-busy', 'true');
    content().inert = true;
    try {
      await fn();
    } catch (e) {
      showError(
        e instanceof TypeError
          ? 'Mất kết nối. Tải lại trang để kiểm tra trạng thái trước khi thử lại.'
          : e.message,
      );
    } finally {
      busy = false;
      root.removeAttribute('aria-busy');
      content().inert = false;
    }
  }
  function filePreview(file) {
    if (!file) return;
    return guarded(async () => {
      if (file.size > fileLimit) throw Error('Chọn tệp JSON nhỏ hơn hoặc bằng 16 MB.');
      await preview(await file.text(), file.name);
    });
  }
  root.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (!stage) get('.tr-drop').classList.add('tr-highlight');
  });
  root.addEventListener('dragleave', () => get('.tr-drop')?.classList.remove('tr-highlight'));
  root.addEventListener('drop', (e) => {
    e.preventDefault();
    if (stage) return;
    get('.tr-drop').classList.remove('tr-highlight');
    if (e.dataTransfer.files.length !== 1) return showError('Chọn một tệp JSON mỗi lần.');
    filePreview(e.dataTransfer.files[0]);
  });
  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.type === 'file') {
      const file = el.files[0];
      el.value = '';
      return filePreview(file);
    }
    if (el.hasAttribute('data-consent')) get('[data-action="import"]').disabled = !el.checked;
    if (el.hasAttribute('data-choice')) {
      const row = rows[Number(el.dataset.choice)];
      row.mode = el.value;
      el.closest('.tr-row').querySelector('[data-compare]').innerHTML = compareRow(row);
      refresh();
    }
  });
  root.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action || busy) return;
    if (action === 'file') {
      get('input[type=file]').click();
      return;
    }
    if (action === 'download') {
      downloadProgress();
      return;
    }
    return guarded(async () => {
      switch (action) {
        case 'example': {
          const ex = example();
          return preview(ex.incoming, 'Bản sao minh họa của An', ex.before);
        }
        case 'guest':
        case 'legacy':
          return preview(transferable()[action], oldSources[action]);
        case 'review':
          if (!demo && signed && !loaded) await readBackup();
          review();
          break;
        case 'back':
          compare();
          break;
        case 'cancel':
          start();
          break;
        case 'undo':
          undoPreview();
          break;
        case 'restore':
          return apply(true);
        case 'download-old': {
          const { docs } = await call('?backup=' + encodeURIComponent(backup.id));
          if (!n(docs))
            throw Error('Các nhóm vừa thêm đều trống trước khi nhập. Không có bài cũ để tải.');
          downloadProgress(docs, 'mew-truoc-khi-nhap.json');
          return;
        }
        case 'import':
          if (!demo) return apply(false);
          content().innerHTML = `<section class="tr-box"><h2>${icon('check')} Đã nhập thử ${toImport(rows).length} nhóm</h2>
          <p>Dữ liệu của bạn vẫn giữ nguyên. Chọn “Hoàn tác thử” để xem lại bản mẫu ban đầu.</p>
          <ul class="tr-checklist">${toImport(rows)
            .map(
              (r) =>
                `<li><b>${labels[r.kind]}</b><span>${esc(describe(r.kind, chosen(r)))}</span></li>`,
            )
            .join('')}</ul>
          <div class="tr-options">${actions('demo-undo', 'Hoàn tác thử', 'btn', 'history')}${actions('cancel', 'Chọn bản sao của tôi', 'btn primary')}</div></section>`;
          break;
        case 'demo-undo':
          content().innerHTML = `<section class="tr-box"><h2>Đã khôi phục bản mẫu</h2><p>Các nhóm học đã trở lại như trước khi nhập thử.</p>
           <ul class="tr-checklist">${rows.map((r) => `<li><b>${labels[r.kind]}</b><span>${esc(describe(r.kind, r.before))}</span></li>`).join('')}</ul>
           ${actions('cancel', 'Quay lại chọn tệp', 'btn primary')}</section>`;
          break;
      }
      focus();
    });
  });
  async function readBackup() {
    reading ??= call().finally(() => {
      reading = null;
    });
    const status = await reading;
    backup = status.backup;
    loaded = true;
    drawBackup();
  }
  start();
  if (signed)
    return readBackup().catch(() =>
      showError('Chưa tải được bản sao tự động. Kiểm tra kết nối rồi tải lại trang.'),
    );
}
