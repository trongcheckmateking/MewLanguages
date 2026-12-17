import { learnerHeader, signedIn } from './features/account/account.js';
import { icon, esc } from './ui.js';

const names = { bug: 'Báo lỗi', lesson: 'Góp ý học liệu', idea: 'Đề xuất tính năng' };
const states = { new: 'Đã tiếp nhận', working: 'Đang xử lý', resolved: 'Đã xử lý' };
let elapsed;
export const bootCompleted = () => {
  elapsed = Math.min(Math.round(performance.now()), 600000);
};

export function reportView() {
  return `<div class="narrow"><div class="page-head"><div><h1>Góp ý cho MEW</h1><p>Cho Mew biết bạn gặp khó khăn ở bước nào. Tránh đính kèm thông tin cá nhân.</p></div></div>
 <form id="alpha-report" class="panel">
 <label>Chủ đề<select name="category">${Object.entries(names)
   .map(([key, name]) => `<option value="${key}">${name}</option>`)
   .join('')}</select></label>
 <label>Nội dung<textarea name="message" rows="5" required minlength="5" maxlength="1000" placeholder="Mình đang ở bài nào? Điều gì đã xảy ra?"></textarea></label>
 ${signedIn() ? `<label class="metrics-opt"><input type="checkbox" name="speed">Đính kèm thời gian mở ứng dụng (${elapsed ?? 0} ms)</label>` : ''}
 <button type="submit" class="btn primary">${icon('chat')}${signedIn() ? 'Gửi góp ý' : 'Sao chép nội dung'}</button>
 <p role="status" class="helper">${signedIn() ? 'Quản trị viên MEW có thể đọc và cập nhật trạng thái góp ý này.' : 'Cần đăng nhập để gửi góp ý. Bạn có thể sao chép nội dung trước.'}</p></form>
 ${signedIn() ? '<section class="report-history" id="my-reports"><h2>Góp ý gần nhất của bạn</h2><div></div></section>' : ''}</div>`;
}
export async function loadReports() {
  const target = document.querySelector('#my-reports div');
  if (!target) return;
  try {
    const response = await fetch('/api/reports', { cache: 'no-store', headers: learnerHeader() });
    if (!response.ok) throw Error();
    const { reports } = await response.json();
    target.innerHTML =
      reports
        .map(
          (r) =>
            `<article class="panel"><b>${esc(names[r.category])}</b><small>${new Date(r.created_at * 1000).toLocaleString('vi-VN')}${r.elapsed_ms != null ? ' · ' + r.elapsed_ms + ' ms' : ''}</small><div class="ticket-state">${states[r.status] || states.new}${r.changed_at ? ' · ' + new Date(r.changed_at * 1000).toLocaleDateString('vi-VN') : ''}</div><p>${esc(r.content)}</p></article>`,
        )
        .join('') || '<p class="helper">Bạn chưa gửi góp ý nào.</p>';
  } catch {
    target.textContent = 'Chưa tải được lịch sử góp ý. Thử mở lại trang này.';
  }
}
export function bindReports() {
  let pending;
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (form.id !== 'alpha-report') return;
    e.preventDefault();
    const status = form.querySelector('[role=status]'),
      btn = form.querySelector('button');
    if (btn.disabled) return;
    const content = form.elements.message.value.trim(),
      category = form.elements.category.value;
    if (content.length < 5) {
      status.textContent = 'Nhập ít nhất 5 ký tự.';
      return;
    }
    if (!signedIn()) {
      try {
        await navigator.clipboard.writeText(names[category] + ' · ' + content);
        status.textContent = 'Đã sao chép.';
      } catch {
        form.elements.message.select();
        status.textContent = 'Hãy chọn Sao chép trên thiết bị.';
      }
      return;
    }
    const data = { content, category, elapsed_ms: form.elements.speed.checked ? elapsed : null };
    const key = JSON.stringify(data);
    if (key !== pending?.key) pending = { key, ticket: crypto.randomUUID() };
    btn.disabled = true;
    status.textContent = 'Đang gửi…';
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { ...learnerHeader(), 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, ticket: pending.ticket }),
      });
      if (res.status === 429) {
        status.textContent = 'Bạn đã gửi đủ 20 góp ý trong 24 giờ. Hãy thử lại sau.';
        return;
      }
      if (!res.ok) throw Error();
      pending = null;
      if (form.elements.message.value.trim() === content) form.reset();
      status.textContent = 'Đã nhận góp ý của bạn. Cảm ơn bạn!';
      if (form.isConnected) await loadReports();
    } catch {
      status.textContent = 'Chưa gửi được góp ý. Giữ nội dung và thử lại.';
    } finally {
      btn.disabled = false;
    }
  });
}
export function mountInbox(root) {
  const stateOptions = (current) =>
    Object.entries(states)
      .map(
        ([id, name]) =>
          `<option value="${id}" ${id === current ? 'selected' : ''}>${name}</option>`,
      )
      .join('');
  root.innerHTML = `<div class="ticket-head"><h2>Hộp thư góp ý</h2><label>Trạng thái <select data-state>${stateOptions('new')}</select></label></div>
  <small role="status"></small><div data-inbox></div><button class="btn" data-older hidden>Xem thêm</button>`;
  const list = root.querySelector('[data-inbox]'),
    note = root.querySelector('[role="status"]'),
    filter = root.querySelector('[data-state]'),
    more = root.querySelector('[data-older]');
  let cursor = null,
    rows = [],
    version = 0;
  function render() {
    list.innerHTML = rows
      .map(
        (r, i) => `<article><div class="ticket-head"><b>${esc(names[r.category])}</b>
    <small>${new Date(r.created_at * 1000).toLocaleString('vi-VN')}${r.elapsed_ms != null ? ' · ' + r.elapsed_ms + ' ms' : ''}</small></div>
   <p>${esc(r.content)}</p><div class="actions"><select aria-label="Trạng thái góp ý ${i + 1}">${stateOptions(r.status)}</select>
   <button class="btn" data-ticket="${i}">Cập nhật</button></div></article>`,
      )
      .join('');
    more.hidden = cursor === null;
  }
  async function load(append = false, message = '') {
    const batch = ++version;
    if (!append) {
      rows = [];
      cursor = null;
      render();
    }
    note.textContent = 'Đang tải góp ý…';
    more.disabled = true;
    try {
      const res = await fetch(
        '/api/admin/reports?status=' + filter.value + (append ? '&before=' + cursor : ''),
        { headers: learnerHeader(), cache: 'no-store' },
      );
      if (!res.ok) throw Error();
      const data = await res.json();
      if (batch !== version || !root.isConnected) return;
      rows.push(...data.reports);
      cursor = data.next;
      render();
      note.textContent =
        message +
        (rows.length
          ? 'Đang hiển thị ' + rows.length + ' góp ý.'
          : 'Không có góp ý nào ở trạng thái này.');
    } catch {
      if (batch === version) note.textContent = 'Không tải được góp ý. Thử mở lại trang.';
    } finally {
      if (batch === version) more.disabled = false;
    }
  }
  filter.addEventListener('change', () => load());
  more.addEventListener('click', () => load(true));
  list.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-ticket]');
    if (!b || b.disabled || filter.disabled) return;
    const { ticket, id, revision, status: old } = rows[+b.dataset.ticket],
      status = b.previousElementSibling.value;
    if (status === old) {
      note.textContent = 'Chọn trạng thái mới trước khi cập nhật.';
      return;
    }
    b.disabled = filter.disabled = more.disabled = true;
    try {
      const r = await fetch('/api/admin/reports', {
        method: 'POST',
        headers: { ...learnerHeader(), 'content-type': 'application/json' },
        body: JSON.stringify({ ticket, id, revision, status }),
      });
      if (r.status === 409) return await load(false, 'Góp ý vừa thay đổi. Đã tải lại. ');
      if (!r.ok) throw Error();
      await load(false, 'Đã cập nhật. ');
    } catch {
      note.textContent = 'Chưa xác nhận được thay đổi. Mở lại hộp thư để kiểm tra.';
    } finally {
      b.disabled = filter.disabled = more.disabled = false;
    }
  });
  load();
}
