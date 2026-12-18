import { learnerHeader } from '../account/account.js';
import { esc } from '../../ui.js';
const planText = (state) =>
  state.plus
    ? 'MEW Plus đến ' + new Date(state.expiresAt * 1000).toLocaleString('vi-VN')
    : 'Miễn phí';
const button = (name, label) =>
  `<button class="btn" type="button" data-access="${name}">${label}</button>`;
export function mountMembership(target, info) {
  if (!target || (!info.membership && !info.voice)) return;
  const state = info.membership;
  const headers = learnerHeader();
  target.innerHTML = `${
    state
      ? `<section class="panel"><h2>Gói học · ${esc(planText(state))}</h2>
 <p class="helper">Học cơ bản và lưu tiến độ luôn miễn phí. ${info.ai.enabled ? 'Hạn mức cá nhân là ' + Number(info.ai.limit) + ' lượt AI mỗi ngày, theo ngân sách chung.' : 'AI chưa bật trên máy chủ này.'} Không tự gia hạn.</p>
 <details><summary>Mã tài khoản của bạn</summary><p class="helper">Chỉ gửi mã này cho quản trị viên khi cần hỗ trợ cấp gói.</p>
 <code>${esc(state.code)}</code></details>
 ${
   info.admin
     ? `<details data-grants><summary>Quản lý quyền học viên</summary>
 <form class="account-form"><label>Mã tài khoản<input required autocomplete="off" maxlength="36" name="code"></label>
 <button class="btn">Kiểm tra gói</button><div data-plan></div><p role="status"></p></form></details>`
     : ''
 }</section>`
      : ''
  }
 ${
   info.voice
     ? `<section class="panel" data-voice><h2>Bản thu riêng tư</h2>
 <p class="helper">3 ô lưu trên máy chủ, tối đa 4 MB mỗi ô. Bạn có thể nghe, tải hoặc xóa sau khi hết hạn. ${state?.plus ? 'Chọn một bài luyện đã thu trên máy này để sao lưu.' : 'Cần MEW Plus để lưu bản thu mới.'}</p>
 <div class="account-form"><label>Ô trên máy chủ<select name="slot"><option>1</option><option>2</option><option>3</option></select></label>
 <div class="actions">${button('listen', 'Mở bản thu')}</div><div data-audio></div>
 ${state?.plus ? '<label>Bài trên máy này<select name="clip"><option value="">Chọn bản thu…</option></select></label>' + button('preview', 'Nghe trước khi gửi') : ''}
 <label class="cms-check"><input type="checkbox" name="confirm"> Tôi đã kiểm tra đúng ô. Bản trên thiết bị được giữ nguyên.</label>
 <div class="actions">${state?.plus ? button('send', 'Lưu lên máy chủ') : ''}${button('remove', 'Xóa trên máy chủ')}</div>
 <p role="status"></p></div></section>`
     : ''
 }`;
  const form = target.querySelector('[data-grants] form');
  if (form) mountGrants(form, headers);
  if (info.voice) mountVoice(target.querySelector('[data-voice]'), headers);
}

function mountGrants(form, headers) {
  const code = form.elements.code,
    status = form.querySelector('[role=status]'),
    panel = form.querySelector('[data-plan]');
  code.oninput = () => {
    panel.replaceChildren();
    status.textContent = '';
  };
  async function request(change) {
    const namespace = code.value.trim();
    code.disabled = true;
    form.querySelector('button').disabled = true;
    panel.replaceChildren();
    status.textContent = 'Đang kiểm tra…';
    try {
      const response = await fetch('/api/admin/membership', {
        method: 'POST',
        signal: AbortSignal.timeout(12000),
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ namespace, ...change }),
      });
      if (!response.ok) {
        status.textContent =
          response.status === 409
            ? 'Gói đã thay đổi. Kiểm tra lại trước khi tiếp tục.'
            : response.status === 404
              ? 'Không tìm thấy tài khoản.'
              : 'Không thể thực hiện. Hãy kiểm tra lại mã và quyền.';
        return;
      }
      const plan = await response.json();
      status.textContent =
        (change.action === 'lookup' ? 'Gói hiện tại · ' : 'Đã cập nhật · ') + planText(plan);
      panel.innerHTML = `${plan.plus ? '' : '<label>Số ngày<input type="number" min="1" max="365" value="30" name="days"></label>'}
   <label class="cms-check"><input name="confirmed" type="checkbox"> Đã kiểm tra đúng người nhận</label>${button('change', plan.plus ? 'Thu hồi Plus' : 'Cấp MEW Plus')}`;
      panel.querySelector('button').onclick = () => {
        if (code.value.trim() !== namespace || !form.elements.confirmed.checked) {
          status.textContent = 'Hãy xác nhận đúng tài khoản.';
          return;
        }
        if (!form.reportValidity()) return;
        request({
          revision: plan.revision,
          ...(plan.plus
            ? { action: 'revoke' }
            : { action: 'grant', days: Number(form.elements.days.value) }),
        });
      };
    } catch {
      status.textContent = 'Mất kết nối. Kiểm tra gói trước khi thử lại.';
    } finally {
      code.disabled = false;
      form.querySelector('button').disabled = false;
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    request({ action: 'lookup' });
  };
}

function mountVoice(root, headers) {
  const slot = root.querySelector('[name=slot]'),
    clip = root.querySelector('[name=clip]'),
    consent = root.querySelector('[name=confirm]'),
    status = root.querySelector('[role=status]'),
    audio = root.querySelector('[data-audio]');
  let address;
  function release() {
    if (address) URL.revokeObjectURL(address);
    address = null;
    audio.replaceChildren();
    consent.checked = false;
    status.textContent = '';
  }
  window.addEventListener('hashchange', release, { once: true });
  window.addEventListener('pagehide', release, { once: true });
  function available() {
    if (!clip) return;
    for (const key of ['send', 'preview'])
      root.querySelector('[data-access="' + key + '"]').disabled = !clip.value;
  }
  slot.onchange = release;
  if (clip) {
    available();
    clip.onchange = () => {
      release();
      available();
    };
    import('../../media.js')
      .then(async (media) => {
        const names = await media.listClipKeys();
        for (const name of names) clip.add(new Option(name, name));
        if (!names.length) clip.options[0].textContent = 'Chưa có bài thu trên thiết bị';
      })
      .catch(() => {
        status.textContent = 'Chưa mở được bản thu trên thiết bị.';
      });
  }
  root.onclick = async (e) => {
    const action = e.target.closest('[data-access]')?.dataset.access;
    if (!action) return;
    const write = action === 'send' || action === 'remove';
    if (write && !consent.checked) {
      status.textContent = 'Hãy xác nhận trước khi thay đổi bản trên máy chủ.';
      return;
    }
    if (
      write &&
      !window.confirm(
        action === 'remove'
          ? 'Xóa bản thu ở ô ' + slot.value + ' trên máy chủ?'
          : 'Gửi bản thu này lên máy chủ và thay thế nội dung trong ô ' + slot.value + '?',
      )
    )
      return;
    release();
    const controls = root.querySelectorAll('select,button,input');
    controls.forEach((el) => (el.disabled = true));
    try {
      status.textContent = 'Đang xử lý…';
      let blob;
      if (action === 'send' || action === 'preview') {
        const media = await import('../../media.js');
        blob = clip.value && (await media.readClip(clip.value));
        if (!blob) {
          status.textContent = 'Chọn một bản thu trước.';
          return;
        }
        if (action === 'send' && blob.size > 4194304) {
          status.textContent = 'Bản thu vượt quá 4 MB.';
          return;
        }
      }
      if (action !== 'preview') {
        const response = await fetch('/api/account/voice/' + slot.value, {
          method: action === 'send' ? 'PUT' : action === 'remove' ? 'DELETE' : 'GET',
          headers: write ? { ...headers, 'X-Mew-Voice': 'confirmed' } : headers,
          body: blob,
          signal: AbortSignal.timeout(25000),
          cache: 'no-store',
        });
        if (!response.ok) {
          status.textContent =
            {
              404: 'Ô này chưa có bản thu.',
              403: 'Kiểm tra gói học và đăng nhập lại.',
              413: 'Dung lượng không hợp lệ.',
              415: 'Chỉ nhận WebM, MP4 hoặc Ogg.',
            }[response.status] || 'Chưa kết nối được kho bản thu.';
          return;
        }
        if (write) {
          status.textContent = action === 'send' ? 'Đã lưu bản thu.' : 'Đã xóa bản trên máy chủ.';
          return;
        }
        blob = await response.blob();
      }
      if (!root.isConnected) return;
      address = URL.createObjectURL(blob);
      const player = document.createElement('audio');
      player.controls = true;
      player.src = address;
      player.style.maxWidth = '100%';
      const link = document.createElement('a');
      link.className = 'btn';
      link.textContent = 'Tải về';
      link.href = address;
      link.download =
        'mew-' +
        slot.value +
        '.' +
        ({ 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' }[blob.type.split(';')[0]] || 'webm');
      audio.append(player, link);
      status.textContent =
        action === 'preview' ? 'Bản trên thiết bị' : 'Bản trên máy chủ · Ô ' + slot.value;
    } catch {
      status.textContent = 'Không thể mở bản thu. Hãy thử lại.';
    } finally {
      controls.forEach((el) => (el.disabled = false));
      available();
    }
  };
}
