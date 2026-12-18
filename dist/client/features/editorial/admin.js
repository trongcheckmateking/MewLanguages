import { learnerHeader, signedIn } from '../account/account.js';
import { icon, esc } from '../../ui.js';
import { stages, label } from '../../goals-model.mjs';
import { tracks } from '../mentor/mentor-model.mjs';
import { actionText, stageText, maxLengths, checkEditorial } from './admin-model.mjs';

const letters = 'ABCD';
const courses = Object.keys(tracks);
const time = (seconds) =>
  new Date(seconds * 1000).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const taught = (q) => tracks[q.track] + ' · ' + label(q.track, q.level);
const option = (id, title, selected) =>
  `<option value="${esc(id)}" ${selected === id ? 'selected' : ''}>${esc(title)}</option>`;
const tracksFor = (track) => courses.map((t) => option(t, tracks[t], track)).join('');
const levelsFor = (track, level) =>
  track
    ? stages(track)
        .map((l) => option(l.id, l.name, level))
        .join('')
    : '';
const button = (name, title, primary = false, extra = '') =>
  `<button type="button" class="btn${primary ? ' primary' : ''}" data-cms="${name}" ${extra}>${title}</button>`;
const badge = (item) =>
  `<span class="cms-status" data-stage="${item.status}">${stageText[item.status]}</span>`;
const back = () => button('list', '‹ Danh sách');
const alertBox = '<div class="cms-notice" role="status" tabindex="-1"></div>';
const pageNav = (
  offset,
  next,
  size,
) => `<div class="cms-row">${offset ? button('page', 'Trang trước', false, 'data-offset="' + (offset - size) + '"') : ''}
 <small>Trang ${1 + offset / size}</small>${next != null ? button('page', 'Trang sau', false, 'data-offset="' + next + '"') : ''}</div>`;
const errors = {
  conflict: 'Người khác đã cập nhật bản này. Sao chép phần đang sửa trước khi mở bản mới nhất.',
  duplicate: 'Đã có câu hỏi với cùng nội dung ở môn và mốc này.',
  unchanged: 'Bạn chưa thay đổi nội dung.',
  transition: 'Trạng thái câu hỏi đã thay đổi. Mở bản mới nhất để kiểm tra.',
  payload: 'Dữ liệu chưa hợp lệ. Kiểm tra câu hỏi, đáp án, lời giải và nguồn.',
  size: 'Nội dung vượt giới hạn. Hãy rút gọn trước khi lưu.',
  network: 'Không nhận được phản hồi. Kiểm tra kết nối và mở lại danh sách để xác nhận thay đổi.',
};

export function editorPreview(q) {
  const { value, error } = checkEditorial(q);
  const hint = error ? `<p class="cms-guide">${esc(error)}</p>` : '';
  if (!value && !q?.prompt?.trim()) return hint;
  const { prompt, choices, answer, explanation } = value || q;
  const marked = !!choices[answer]?.trim();
  const reason = explanation?.trim()
    ? `<p><strong>${marked ? 'Vì sao chọn ' + letters[answer] + '?' : 'Giải thích'}</strong> ${esc(explanation)}</p>`
    : '';
  const options = choices
    .map((text, i) =>
      text.trim()
        ? `<li ${i === answer ? 'class="is-answer"' : ''}>
   <b>${letters[i]}</b><span>${esc(text)}</span>${i === answer ? '<small>✓ Đúng</small>' : ''}</li>`
        : '',
    )
    .join('');
  return `<strong class="cms-prompt">${esc(prompt)}</strong>
   ${options ? '<ol class="cms-choices">' + options + '</ol>' : ''}${reason}${hint}`;
}

function metrics({ metrics: m, coverage }) {
  const levels = courses.flatMap((t) => stages(t).map((l) => ({ track: t, level: l.id })));
  const count = (slot) =>
    coverage.find((x) => x.track === slot.track && x.level === slot.level)?.total || 0;
  const missing = levels.filter((slot) => !count(slot));
  const stats = [
    [m.drafts, 'Bản nháp'],
    [m.waiting, 'Chờ duyệt'],
    [m.visible, 'Câu đang mở'],
    [levels.length - missing.length + '/' + levels.length, 'Mốc có câu hỏi'],
  ];
  return `<section class="cms-metrics" aria-label="Tình trạng biên tập">${stats
    .map(
      ([value, caption]) => `<div>
   <b>${value}</b><span>${caption}</span></div>`,
    )
    .join('')}</section>
 <details class="panel cms-ops"><summary>${icon('chart')} Theo dõi chất lượng · ${m.overdue} câu chờ hơn 7 ngày · ${m.issues} góp ý học liệu chưa xử lý</summary>
 <div class="cms-stack">
   <p>Hôm nay theo UTC, dịch vụ AI ghi nhận ${m.failed} lượt lỗi trên ${m.calls} lượt gọi. ${m.failed ? 'Kiểm tra dịch vụ và hạn mức trong trang tổng quan.' : ''}</p>
   <div class="cms-row"><a class="btn" href="#overview">Xem góp ý và tổng quan</a>${button('queue', 'Mở hàng chờ duyệt')}</div>
   <h3>Độ phủ câu hỏi bổ sung</h3>
   <small>Chọn một mốc để xem hoặc thêm câu. Chỉ đếm câu đã xuất bản qua trang này.</small>
   <div class="cms-coverage">${courses
     .map(
       (t) => `<div><strong>${tracks[t]}</strong><div class="cms-row">
      ${levels
        .filter((x) => x.track === t)
        .map(
          (x) =>
            `<button class="btn" data-cms="coverage" data-track="${t}" data-band="${x.level}">${esc(label(t, x.level))} · ${count(x)}</button>`,
        )
        .join('')}
   </div></div>`,
     )
     .join('')}</div>
 </div></details>`;
}

function library(data, filter) {
  const { track, level, status, offset } = filter;
  return `<div class="cms-row cms-spread"><div><small>QUẢN TRỊ · MEW</small>
 <h1 tabindex="-1">Biên tập câu hỏi</h1></div>${button('add', '＋ Soạn câu hỏi', true)}</div>
 ${alertBox}${metrics(data)}
 <section class="panel cms-stack">
  <div class="cms-row cms-spread"><h2>Kho câu hỏi bổ sung</h2>${button('list', icon('repeat') + ' Làm mới')}</div>
  <div class="cms-fields">
   <label>Môn học<select data-filter="track">${option('', 'Tất cả môn', track)}${tracksFor(track)}</select></label>
   <label>Mốc học<select data-filter="level" ${!track ? 'disabled' : ''}>${option('', 'Mọi mốc', level)}${levelsFor(track, level)}</select></label>
   <label>Bản mới nhất<select data-filter="status">${option('', 'Mọi trạng thái', status)}${Object.entries(
     stageText,
   )
     .map(([k, v]) => option(k, v, status))
     .join('')}</select></label>
  </div>
  <div class="cms-list">${
    data.items
      .map(
        (item) => `<button class="cms-entry" data-cms="open" data-item="${item.id}">
   <span><small>${esc(taught(item.question))} · v${item.version} · ${time(item.updatedAt)}</small>
    <strong>${esc(item.question.prompt)}</strong>
    ${item.liveVersion && item.status !== 'published' ? `<small>Học viên đang thấy v${item.liveVersion}</small>` : ''}</span>
   ${badge(item)}${icon('arrow')}</button>`,
      )
      .join('') ||
    `<p class="cms-guide">Chưa có câu phù hợp. ${offset ? 'Thử về trang trước.' : 'Soạn một câu mới hoặc đổi bộ lọc.'}</p>`
  }</div>
   ${offset || data.nextOffset != null ? pageNav(offset, data.nextOffset, 12) : ''}
 </section>`;
}

function editing(item, filter, prior) {
  const track = filter.track || 'toeic';
  const q = prior ||
    item?.question || { track, level: filter.level || stages(track)[0].id, choices: [] };
  return `<div class="cms-row cms-spread">${back()}<small>${item ? 'Đang sửa v' + item.version : 'Bản nháp mới'}</small></div>
 <h1 tabindex="-1">${prior ? 'Khôi phục nội dung cũ' : item ? 'Sửa câu hỏi' : 'Soạn câu hỏi'}</h1>
 <div class="cms-editor">
 <form class="panel cms-stack" autocomplete="off">
  ${
    item
      ? `<h2>${esc(taught(q))}</h2><p>Bản sửa sẽ cần duyệt lại. ${item.liveVersion ? 'Bản đã đăng vẫn mở cho học viên.' : ''}</p>`
      : `<div class="cms-fields two"><label>Môn học<select name="track">${tracksFor(q.track)}</select></label>
     <label>Mốc học<select name="level">${levelsFor(q.track, q.level)}</select></label></div>`
  }
  <label>Câu hỏi<textarea required rows="3" name="prompt" maxlength="${maxLengths.prompt}" placeholder="Viết một tình huống hoặc câu hỏi rõ ràng">${esc(q.prompt)}</textarea></label>
  <fieldset class="cms-stack"><legend>Chọn một đáp án đúng</legend>
   ${Array.from(
     letters,
     (letter, i) => `<div class="cms-option">
      <label><input type="radio" name="answer" value="${i}" aria-label="Chọn ${letter} làm đáp án đúng" ${q.answer === i ? 'checked' : ''} required>${letter}</label>
      <input aria-label="Phương án ${letter}" name="choice${i}" maxlength="${maxLengths.choice}" value="${esc(q.choices[i])}" placeholder="${i === 3 ? 'Tùy chọn' : 'Phương án ' + letter}" ${i !== 3 ? 'required' : ''}>
    </div>`,
   ).join('')}
  </fieldset>
  <label>Giải thích<textarea name="explanation" rows="3" required maxlength="${maxLengths.explanation}" placeholder="Giúp học viên nhận ra dấu hiệu chọn đáp án">${esc(q.explanation)}</textarea></label>
  <label>Nguồn và quyền sử dụng <input name="source" required maxlength="${maxLengths.source}" value="${esc(q.source)}" placeholder="Ví dụ, MEW tự soạn"></label>
  <small>Nguồn dành cho biên tập viên. Tránh đưa thông tin cá nhân, mật khẩu hay khóa API vào câu hỏi.</small>
  ${alertBox}<div class="cms-row"><button class="btn primary" type="submit">Lưu bản nháp</button>${item ? button('open', 'Hủy sửa', '', `data-item="${item.id}"`) : ''}</div>
 </form>
 <aside class="panel cms-stack"><h2>Xem trước</h2><div class="cms-stack" data-preview>${editorPreview(q)}</div></aside>
 </div>`;
}

function inspect(data, offset) {
  const { current: c } = data,
    q = c.question;
  return `<div class="cms-row cms-spread">${back()}${badge(c)}</div>
 <h1 tabindex="-1">${esc(taught(q))} · v${c.version}</h1>
 <div class="cms-editor">
  <section class="panel cms-stack">${editorPreview(q)}
    <small>Nguồn nội bộ · ${esc(q.source)}</small>
    ${button('edit', 'Sửa thành bản nháp')}
  </section>
  <section class="panel cms-stack">
    <h2>${c.liveVersion ? 'Đang mở v' + c.liveVersion : 'Chưa công khai'}</h2>
    ${c.liveVersion ? `<a class="textlink" href="#workshop/${q.track}/${q.level}">Mở lớp học ${icon('arrow')}</a>` : ''}
    ${
      c.status === 'draft'
        ? `<label class="cms-check"><input type="checkbox" data-confirm>Đã kiểm tra mốc, đáp án, lời giải và quyền sử dụng.</label>
     ${button('review', 'Gửi duyệt', true, 'disabled')}`
        : c.status === 'review'
          ? `<p>Khi xuất bản, bản này sẽ mở công khai cho học viên.</p>${button('publish', 'Xuất bản v' + (c.version + 1), true)}`
          : ''
    }
    ${c.liveVersion ? button('unpublish', 'Gỡ khỏi lớp') : ''}
    ${alertBox}
  </section>
 </div>
 <section class="panel cms-stack"><h2>${icon('history')} Nhật ký phiên bản</h2>
 ${data.items
   .map(
     (row) => `<details class="cms-rev">
   <summary>v${row.version} · ${actionText[row.action]} · ${time(row.changedAt)}</summary>
   <div class="cms-stack">${editorPreview(row.question)}<small>Nguồn nội bộ · ${esc(row.question.source)}</small>
    ${row.version < c.version ? button('restore', 'Dùng làm bản nháp', false, `data-version="${row.version}"`) : ''}</div>
 </details>`,
   )
   .join('')}
 ${offset || data.nextOffset != null ? pageNav(offset, data.nextOffset, 10) : ''}
 </section>`;
}

function questionInput(form, item) {
  const values = new FormData(form);
  const choices = Array.from(letters, (_, i) => values.get('choice' + i));
  if (!choices[3].trim()) choices.pop();
  return {
    track: item?.track || values.get('track'),
    level: item?.level || values.get('level'),
    choices,
    answer: values.has('answer') ? Number(values.get('answer')) : null,
    prompt: values.get('prompt'),
    explanation: values.get('explanation'),
    source: values.get('source'),
  };
}

export function mountAdmin(root) {
  if (!root.isConnected) return;
  const wrap = document.createElement('div');
  wrap.className = 'cms-stack cms-root';
  root.replaceChildren(wrap);
  const filter = { track: '', level: '', status: '', offset: 0 };
  let selected = null,
    snapshot = null,
    start = 0,
    busy = false,
    dirty = false;
  const screen = (html) => {
    dirty = false;
    wrap.innerHTML = html;
    wrap.querySelector('h1')?.focus({ preventScroll: true });
  };
  const deny = (login) =>
    screen(`<section class="panel cms-stack"><h1 tabindex="-1">Quản trị học liệu</h1>
  <p>${login ? 'Đăng nhập bằng tài khoản quản trị để biên tập câu hỏi.' : 'Chỉ quản trị viên được phân quyền trên máy chủ mới có thể mở trang này.'}</p>
  <div class="cms-row">${login ? '<a class="btn primary" href="#login">Đăng nhập</a>' : ''}<a class="btn" href="#home">Trang chủ</a></div></section>`);
  if (!signedIn()) return deny(true);
  async function api(payload, params) {
    const res = await fetch('/api/admin/content' + (params ? '?' + params : ''), {
      method: payload ? 'POST' : 'GET',
      headers: { ...learnerHeader(), ...(payload ? { 'Content-Type': 'application/json' } : {}) },
      body: payload ? JSON.stringify(payload) : undefined,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    const result = await res.json().catch(() => null);
    if (!res.ok || !result) throw { status: res.status, code: result?.error };
    return result;
  }
  function notice(msg, reload = false) {
    const slot = wrap.querySelector('.cms-notice');
    if (!slot) return;
    slot.textContent = msg;
    if (reload) slot.insertAdjacentHTML('beforeend', button('refresh', 'Mở bản mới nhất'));
    slot.focus();
  }
  async function show(id = null, offset = 0, message = '') {
    if (busy) return;
    busy = true;
    selected = id;
    start = offset;
    const params = new URLSearchParams(
      id ? { id, offset } : Object.fromEntries(Object.entries(filter).filter(([, v]) => v !== '')),
    );
    screen('<p role="status">Đang tải kho học liệu…</p>');
    try {
      const data = await api(null, params);
      if (!wrap.isConnected) return;
      snapshot = data;
      screen(id ? inspect(data, start) : library(data, filter));
      const rights = data.rights;
      if (rights && wrap.querySelectorAll) {
        for (const el of wrap.querySelectorAll('[data-cms]')) {
          const name = el.dataset.cms;
          if (
            (!rights.edit && ['edit', 'review', 'restore', 'add'].includes(name)) ||
            (name === 'publish' && !rights.publish) ||
            (name === 'unpublish' && !rights.publish && !rights.owner)
          )
            el.remove();
        }
        if (!rights.edit) wrap.querySelector('[data-confirm]')?.closest('label')?.remove();
        if (rights.split)
          wrap
            .querySelector('h1')
            ?.insertAdjacentHTML(
              'afterend',
              rights.publish
                ? '<p class="helper">Bạn phụ trách duyệt và xuất bản.</p>'
                : '<p class="helper">Người duyệt độc lập sẽ xuất bản sau khi bạn gửi bài.</p>',
            );
      }
      if (message) notice(message);
    } catch (error) {
      if (error.status === 401 || error.status === 403) return deny(error.status === 401);
      screen(`<section class="panel cms-stack"><h1 tabindex="-1">Chưa mở được kho câu hỏi</h1>
      <p>Kiểm tra kết nối và cấu hình cơ sở dữ liệu.</p><div class="cms-row">${button('refresh', 'Thử lại')}${back()}</div></section>`);
    } finally {
      busy = false;
    }
  }
  async function submit(payload) {
    if (busy) return;
    busy = true;
    const fields = [...wrap.querySelectorAll('button:not(:disabled),textarea,input,select')];
    fields.forEach((el) => (el.disabled = true));
    notice('Đang lưu phiên bản…');
    let update;
    try {
      update = await api(payload);
    } catch (error) {
      if (error.status === 401 || error.status === 403) return deny(error.status === 401);
      fields.forEach((el) => (el.disabled = false));
      notice(
        errors[error.code] || errors.network,
        selected && ['conflict', 'transition'].includes(error.code),
      );
      return;
    } finally {
      busy = false;
    }
    if (wrap.isConnected)
      await show(update.id, 0, actionText[payload.action] + ' thành công · v' + update.version);
  }
  wrap.onchange = (e) => {
    const el = e.target;
    if (el.dataset.filter) {
      filter[el.dataset.filter] = el.value;
      if (el.dataset.filter === 'track') filter.level = '';
      filter.offset = 0;
      show();
    } else if (el.name === 'track') {
      el.form.elements.level.innerHTML = levelsFor(el.value, '');
      wrap.querySelector('[data-preview]').innerHTML = editorPreview(questionInput(el.form));
    } else if (el.matches('[data-confirm]')) {
      wrap.querySelector('[data-cms="review"]').disabled = !el.checked;
    }
  };
  wrap.oninput = (e) => {
    const form = e.target.form;
    if (form) dirty = true;
    if (form)
      wrap.querySelector('[data-preview]').innerHTML = editorPreview(
        questionInput(form, selected ? snapshot.current : null),
      );
  };
  wrap.onsubmit = (e) => {
    e.preventDefault();
    const current = selected ? snapshot.current : null;
    const { value, error } = checkEditorial(questionInput(e.target, current));
    if (error) return notice(error);
    return submit(
      current
        ? { action: 'save', id: current.id, version: current.version, question: value }
        : { action: 'create', question: value },
    );
  };
  wrap.onclick = (e) => {
    const el = e.target.closest('[data-cms]');
    if (!el || busy || el.disabled) return;
    const { cms: cmd, item, version, offset, track, band } = el.dataset;
    if (
      dirty &&
      ['list', 'open', 'refresh'].includes(cmd) &&
      !confirm('Rời trình soạn và bỏ phần đang sửa chưa lưu?')
    )
      return;
    if (cmd === 'list') return show();
    if (cmd === 'refresh') return show(selected);
    if (cmd === 'open') return show(item);
    if (cmd === 'page') {
      if (selected) return show(selected, Number(offset));
      filter.offset = Number(offset);
      return show();
    }
    if (cmd === 'queue' || cmd === 'coverage') {
      Object.assign(filter, {
        track: track || '',
        level: band || '',
        offset: 0,
        status: cmd === 'queue' ? 'review' : '',
      });
      return show();
    }
    if (cmd === 'add') return screen(editing(null, filter));
    if (!selected) return;
    const current = snapshot.current;
    if (cmd === 'edit') return screen(editing(current, filter));
    if (cmd === 'restore')
      return screen(
        editing(
          current,
          filter,
          snapshot.items.find((x) => x.version === Number(version)).question,
        ),
      );
    if (cmd === 'publish' && !confirm('Xuất bản câu hỏi này cho mọi học viên?')) return;
    if (
      cmd === 'unpublish' &&
      !confirm('Ngừng hiển thị câu hỏi cho học viên? Lịch sử phiên bản vẫn được giữ.')
    )
      return;
    if (['review', 'publish', 'unpublish'].includes(cmd)) {
      return submit({
        action: cmd,
        id: current.id,
        version: current.version,
        ...(cmd === 'review' ? { confirmed: true } : {}),
      });
    }
  };
  return show();
}
