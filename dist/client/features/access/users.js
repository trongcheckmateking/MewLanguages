import { learnerHeader, signedIn } from '../account/account.js';
import { esc, icon } from '../../ui.js';

const date = (seconds) =>
  seconds
    ? new Date(seconds * 1000).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
    : 'Chưa ghi nhận';
const roles = {
  owner: 'Quản trị',
  editor: 'Biên tập',
  reviewer: 'Kiểm duyệt',
  learner: 'Học viên',
};
const providers = { google: 'Google', email: 'Email', chatgpt: 'ChatGPT' };
const labels = { suspend: 'Tạm khóa', resume: 'Mở lại', grant: 'Cấp Plus', revoke: 'Thu hồi Plus' };
const reasons = {
  security: 'Bảo vệ tài khoản',
  request: 'Yêu cầu của học viên',
  abuse: 'Vi phạm quy định',
  resolved: 'Đã xử lý',
};
const badge = (u) =>
  `<span class="user-state ${u.suspended ? 'paused' : ''}">${u.suspended ? 'Tạm khóa' : 'Đang mở'}</span>`;
const number = (n) => Number(n || 0).toLocaleString('vi-VN');
const metric = (n, title) => `<div><strong>${number(n)}</strong><span>${title}</span></div>`;
const back = `<a class="btn" href="#overview">Tổng quan</a>`;
const empty = `<section class="panel"><h2>Quản lý người dùng</h2><p>Chỉ chủ quản trị được mở danh sách này.</p>${back}</section>`;
export function renderDirectory(data) {
  return (
    data.items
      .map(
        (u, i) => `<button type="button" class="account-row" data-detail="${i}">
 <span class="user-main"><strong>${esc(u.hint || roles[u.role])}</strong><small>${esc(u.code.slice(0, 8))} · ${providers[u.provider] || 'Chưa rõ'}</small></span>
 <span class="user-tier">${u.role === 'learner' ? (u.plus ? 'MEW Plus' : 'Miễn phí') : roles[u.role]}</span>
 <span class="user-recent"><small>Lần mở gần nhất</small>${date(u.seen)}</span>
 ${badge(u)} ${icon('arrow')}</button>`,
      )
      .join('') ||
    '<p class="helper">Không tìm thấy tài khoản phù hợp. Thử bỏ bộ lọc hoặc nhập phần đầu của mã.</p>'
  );
}
export function renderDetails({ user: u, stats, events, plans }) {
  const edit = u.role === 'learner';
  return `<div class="user-title"><h2>${esc(u.hint || roles[u.role])}</h2>${badge(u)}</div>
 <code>${esc(u.code)}</code>
 <p class="helper">${roles[u.role]} · ${providers[u.provider] || 'Chưa rõ phương thức'} · Tham gia ${date(u.createdAt)}</p>
 <div class="user-metrics">${metric(stats.groups, 'Nhóm tiến độ') + metric(stats.attempts, 'Lượt thi') + metric(stats.calls, 'Lượt AI hôm nay')}</div>
 <p class="helper">Lưu bài gần nhất · ${date(stats.updated)}</p>
 ${
   edit
     ? `<section class="user-actions">
 <h3>Quyền truy cập</h3>
 ${u.suspended ? '<p>Mở lại để học viên đăng nhập và tiếp tục học.</p>' : `<label>Lý do tạm khóa<select name="reason"><option value="security">Bảo vệ tài khoản</option><option value="request">Yêu cầu của học viên</option><option value="abuse">Vi phạm quy định</option></select></label><p class="helper">Tạm dừng truy cập dữ liệu học. Tiến độ vẫn được giữ lại.</p>`}
 <button class="btn" data-change="${u.suspended ? 'resume' : 'suspend'}">${u.suspended ? 'Mở lại tài khoản' : 'Tạm khóa tài khoản'}</button></section>
 ${
   plans
     ? `<section class="user-actions"><h3>${u.plus ? 'MEW Plus đến ' + date(u.expiresAt) : 'Gói miễn phí'}</h3>
 ${u.plus ? '' : '<label>Thời hạn (ngày)<input name="days" type="number" min="1" max="365" required value="30"></label>'}
 <button class="btn" data-change="${u.plus ? 'revoke' : 'grant'}">${u.plus ? 'Thu hồi Plus' : 'Cấp MEW Plus'}</button></section>`
     : ''
 }`
     : '<p class="helper">Tài khoản có vai trò quản trị hoặc biên tập được bảo vệ.</p>'
 }
 <section class="user-actions"><h3>Lịch sử quản trị</h3>
 ${events.map((e) => `<p>${labels[e.action]} ${e.reason ? '· ' + reasons[e.reason] : ''}<br><small>${date(e.at)}</small></p>`).join('') || '<p class="helper">Chưa có thay đổi.</p>'}</section>`;
}
export async function mountUsers(root) {
  if (!signedIn()) {
    root.innerHTML = empty;
    return;
  }
  const headers = { ...learnerHeader(), 'Content-Type': 'application/json' };
  root.innerHTML = `<section class="user-directory"><header class="user-title"><div><h1>Người dùng</h1><p class="helper">Tài khoản đã mở MEW trên máy chủ này</p></div>${back}</header>
 <div class="panel user-metrics" data-totals></div>
 <form class="user-find"><input name="q" aria-label="Tìm mã tài khoản" placeholder="Nhập mã hoặc phần đầu của mã" maxlength="36" autocomplete="off" pattern="[a-fA-F0-9\\-]{0,36}">
 <select aria-label="Trạng thái" name="filter"><option value="all">Tất cả</option><option value="active">Đang mở</option><option value="suspended">Tạm khóa</option></select>
 <button class="btn primary">Tìm</button><button type="button" class="btn" data-clear>Đặt lại</button></form>
 <p role="status" aria-live="polite"></p>
 <div class="user-split"><section class="panel"><div data-list></div><div class="actions" data-pages></div></section>
 <aside data-focus class="panel" tabindex="-1"><h2>Chi tiết tài khoản</h2><p class="helper">Chọn một người để xem trạng thái, lượt thi và lịch sử quản trị.</p></aside></div></section>`;
  const find = (s) => root.querySelector(s);
  const form = find('form'),
    list = find('[data-list]'),
    focus = find('[data-focus]'),
    pages = find('[data-pages]'),
    status = find('[role=status]');
  const blank = focus.innerHTML;
  let busy = false,
    results = [],
    applied = { q: '', filter: 'all', offset: 0 },
    selected = null;
  async function call(payload, endpoint = 'users') {
    const res = await fetch('/api/admin/' + endpoint, {
      method: 'POST',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }
  async function task(fn) {
    if (busy) return;
    busy = true;
    root.setAttribute('aria-busy', 'true');
    status.textContent = 'Đang tải…';
    try {
      await fn();
    } catch (e) {
      if (['401', '403'].includes(e.message)) {
        root.innerHTML = empty;
        return;
      }
      if (e.message === '409') {
        focus.innerHTML = blank;
        selected = null;
        status.textContent = 'Dữ liệu đã thay đổi. Mở lại chi tiết để kiểm tra trước khi tiếp tục.';
      } else
        status.textContent = 'Chưa xác nhận được kết quả. Bấm Tìm để tải lại trước khi thử tiếp.';
    } finally {
      busy = false;
      root.removeAttribute('aria-busy');
    }
  }
  async function load(args, keep = false) {
    const data = await call({ action: 'list', ...args });
    applied = args;
    if (!keep) {
      selected = null;
      focus.innerHTML = blank;
    }
    if (data.plans && !form.elements.filter.querySelector('[value=plus]'))
      form.elements.filter.add(new Option('MEW Plus', 'plus'));
    find('[data-totals]').innerHTML =
      metric(data.totals.total, 'Tài khoản') +
      metric(data.totals.recent, 'Mở app trong 7 ngày') +
      metric(data.totals.suspended, 'Đang tạm khóa');
    results = data.items;
    list.innerHTML = renderDirectory(data);
    pages.innerHTML = `<button class="btn" data-page="${data.offset - 20}" ${data.offset ? '' : 'disabled'}>Trước</button>
  <small>Trang ${data.offset / 20 + 1}</small><button class="btn" data-page="${data.next}" ${data.next === null ? 'disabled' : ''}>Sau</button>`;
    status.textContent = results.length + ' tài khoản trên trang này';
  }
  async function detail(code) {
    const data = await call({ action: 'detail', code });
    selected = data.user;
    focus.innerHTML = renderDetails(data);
    for (const btn of list.querySelectorAll('[data-detail]'))
      btn.setAttribute('aria-pressed', String(results[btn.dataset.detail].code === code));
    status.textContent = '';
    focus.focus({ preventScroll: true });
    if (window.innerWidth <= 1150) focus.scrollIntoView({ block: 'start' });
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    task(() =>
      load({ q: form.elements.q.value.trim(), filter: form.elements.filter.value, offset: 0 }),
    );
  };
  find('[data-clear]').onclick = () => {
    if (!busy) {
      form.reset();
      form.requestSubmit();
    }
  };
  pages.onclick = (e) => {
    const button = e.target.closest('[data-page]');
    if (button && !button.disabled)
      task(() => load({ ...applied, offset: Number(button.dataset.page) }));
  };
  list.onclick = (e) => {
    const btn = e.target.closest('[data-detail]');
    if (btn) task(() => detail(results[btn.dataset.detail].code));
  };
  focus.onclick = (e) => {
    const action = e.target.closest('[data-change]')?.dataset.change;
    if (!action || busy || !selected) return;
    const { code, revision, planRevision } = selected;
    const days = focus.querySelector('[name=days]');
    if (action === 'grant' && !days.reportValidity()) return;
    const duration = action === 'grant' ? ' trong ' + days.value + ' ngày' : '';
    if (!window.confirm(labels[action] + duration + ' cho tài khoản ' + code + '?')) return;
    task(async () => {
      if (action === 'suspend' || action === 'resume') {
        await call({
          action,
          code,
          revision,
          reason: action === 'resume' ? 'resolved' : focus.querySelector('[name=reason]').value,
        });
      } else {
        await call(
          {
            action,
            namespace: code,
            revision: planRevision,
            ...(action === 'grant' ? { days: Number(days.value) } : {}),
          },
          'membership',
        );
      }
      await load(applied, true);
      await detail(code);
      status.textContent = 'Đã cập nhật tài khoản.';
    });
  };
  await task(() => load(applied));
}
